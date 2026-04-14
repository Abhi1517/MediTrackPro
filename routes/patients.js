const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET patients
// @desc    Get all patients (for doctors, admin, receptionist)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
      return res.status(403).json({ message: 'Access denied. Only medical staff can view patient list.' });
    }

    const patients = await User.find({ role: 'patient' })
      .select('-password')
      .sort({ name: 1 });

    res.json(patients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET patients/search/:query
// @desc    Search patients by name or patient ID
// @access  Private (Doctor, admin, receptionist)
// NOTE: This route MUST come before /:id route to be matched first
router.get('/search/:query', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
      return res.status(403).json({ message: 'Access denied. Only medical staff can search patients.' });
    }

    const { query } = req.params;

    const patients = await User.find({
      role: 'patient',
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { patientId: { $regex: query, $options: 'i' } }
      ]
    }).select('-password').limit(10);

    res.json(patients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET patients/by-patient-id/:patientId
// @desc    Get patient by Patient ID (for doctors)
// @access  Private (Doctor only)
// NOTE: This route MUST come before /:id route to be matched first
router.get('/by-patient-id/:patientId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied. Only doctors can access patient records.' });
    }

    const { patientId } = req.params;

    const patient = await User.findOne({ patientId, role: 'patient' }).select('-password');
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get patient's medical records count
    const recordsCount = await MedicalRecord.countDocuments({ patientId: patient._id });

    res.json({
      ...patient.toObject(),
      recordsCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET patients/:id
// @desc    Get patient profile
// @access  Private
// NOTE: This generic route comes AFTER specific routes (/search, /by-patient-id)
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    // Check authorization
    if (user.role === 'patient' && user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const patient = await User.findById(id).select('-password');
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get patient's medical records count
    const recordsCount = await MedicalRecord.countDocuments({ patientId: id });

    res.json({
      ...patient.toObject(),
      recordsCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT patients/:id
// @desc    Update patient profile
// @access  Private
router.put('/:id', [auth, [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please include a valid email'),
  body('phone').optional().notEmpty().withMessage('Phone cannot be empty'),
  body('bloodGroup').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood group'),
  body('gender').optional().isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    // Check authorization
    if (user.role === 'patient' && user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, phone, address, bloodGroup, emergencyContact, dateOfBirth, gender } = req.body;

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    const updatedPatient = await User.findByIdAndUpdate(
      id,
      {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(address && { address }),
        ...(bloodGroup && { bloodGroup }),
        ...(emergencyContact && { emergencyContact }),
        ...(dateOfBirth && { dateOfBirth }),
        ...(gender && { gender })
      },
      { new: true }
    ).select('-password');

    if (!updatedPatient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(updatedPatient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;