const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads/medical-images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for local file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-randomnumber-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const filename = `medical-${uniqueSuffix}${extension}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   GET records
// @desc    Get current user's medical records
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    let filter = {};
    if (user.role === 'patient') {
      filter.patientId = req.user.userId;
    } else if (user.role === 'doctor') {
      filter.doctorId = req.user.userId;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.recordType) {
      filter.recordType = req.query.recordType;
    }

    const records = await MedicalRecord.find(filter)
      .populate('patientId', 'name email patientId')
      .populate('doctorId', 'name email specialization')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST records
// @desc    Create a new medical record
// @access  Private (Doctor only)
router.post('/', [auth, upload.array('images', 5)], [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('disease').notEmpty().withMessage('Disease is required'),
  body('diagnosis').notEmpty().withMessage('Diagnosis is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is a doctor
    const doctor = await User.findById(req.user.userId);
    if (doctor.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied. Only doctors can create records.' });
    }

    // Check if patient exists
    const patient = await User.findById(req.body.patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const { patientId, disease, diagnosis, treatment, medications, symptoms, notes, recordType, followUpDate } = req.body;

    // Handle image uploads - store locally
    let images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        images.push({
          url: `/uploads/medical-images/${file.filename}`,
          filename: file.filename,
          originalName: file.originalname,
          description: file.originalname
        });
      });
    }

    const record = new MedicalRecord({
      patientId,
      doctorId: req.user.userId,
      disease,
      diagnosis,
      treatment,
      medications: medications ? JSON.parse(medications) : [],
      symptoms: symptoms ? JSON.parse(symptoms) : [],
      notes,
      images,
      recordType,
      followUpDate
    });

    await record.save();
    await record.populate([
      { path: 'patientId', select: 'name email patientId' },
      { path: 'doctorId', select: 'name email patientId' }
    ]);

    res.status(201).json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET records/patient/:patientId
// @desc    Get all records for a patient
// @access  Private
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const { patientId } = req.params;

    // Check authorization
    if (user.role === 'patient' && user._id.toString() !== patientId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    // Doctors can view any patient's records - no additional check needed

    const records = await MedicalRecord.find({ patientId })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name patientId')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET records/by-patient-id/:patientIdString
// @desc    Get all records for a patient by their Patient ID string (e.g., MED000001)
// @access  Private (Doctor only)
router.get('/by-patient-id/:patientIdString', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied. Only doctors can access patient records.' });
    }

    const { patientIdString } = req.params;

    // First find the patient by their patientId string
    const patient = await User.findOne({ patientId: patientIdString, role: 'patient' });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Then get their medical records
    const records = await MedicalRecord.find({ patientId: patient._id })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name patientId bloodGroup emergencyContact')
      .sort({ createdAt: -1 });

    res.json({
      patient: {
        _id: patient._id,
        name: patient.name,
        patientId: patient.patientId,
        bloodGroup: patient.bloodGroup,
        emergencyContact: patient.emergencyContact,
        dateOfBirth: patient.dateOfBirth,
        phone: patient.phone,
        email: patient.email
      },
      records
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET records/:id
// @desc    Get a specific record
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid record ID' });
    }

    const record = await MedicalRecord.findById(req.params.id)
      .populate('patientId', 'name patientId bloodGroup emergencyContact')
      .populate('doctorId', 'name specialization');

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    const user = await User.findById(req.user.userId);

    // Check authorization
    if (user.role === 'patient' && record.patientId._id.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT records/:id
// @desc    Update a record
// @access  Private (Doctor only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid record ID' });
    }

    const user = await User.findById(req.user.userId);
    if (user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied. Only doctors can update records.' });
    }

    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    const updatableFields = ['disease', 'diagnosis', 'treatment', 'medications', 'symptoms', 'notes', 'recordType', 'status', 'followUpDate'];
    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) {
        record[field] = req.body[field];
      }
    });

    await record.save();

    res.json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


// @route   DELETE records/:id
// @desc    Delete a record
// @access  Private (Doctor only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied. Only doctors can delete records.' });
    }

    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    // Delete images from local storage
    if (record.images && record.images.length > 0) {
      record.images.forEach(image => {
        if (image.filename) {
          const imagePath = path.join(uploadsDir, image.filename);
          fs.unlink(imagePath, (err) => {
            if (err) {
              console.error('Error deleting image file:', err);
            }
          });
        }
      });
    }

    await MedicalRecord.findByIdAndDelete(req.params.id);
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;