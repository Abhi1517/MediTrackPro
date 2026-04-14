const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');
const auth = require('../middleware/auth');

const router = express.Router();


// GET all doctors
router.get('/', auth, async (req, res) => {
  try {

    const doctors = await User.find({ role: 'doctor' })
      .select('-password')
      .sort({ name: 1 });

    res.json(doctors);

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: 'Server error' });

  }
});


// GET doctor profile
router.get('/:id', auth, async (req, res) => {
  try {

    const { id } = req.params;

    const doctor = await User.findById(id).select('-password');

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const patientsCount = await MedicalRecord
      .distinct('patientId', { doctorId: id })
      .then(ids => ids.length);

    res.json({
      ...doctor.toObject(),
      patientsCount
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: 'Server error' });

  }
});


// UPDATE doctor profile
router.put('/:id', [
  auth,
  body('name').optional().notEmpty(),
  body('email').optional().isEmail(),
  body('phone').optional().notEmpty(),
  body('specialization').optional().notEmpty()
], async (req, res) => {

  try {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const {
      name,
      email,
      phone,
      address,
      specialization,
      licenseNumber
    } = req.body;

    if (email) {

      const existingUser = await User.findOne({
        email,
        _id: { $ne: id }
      });

      if (existingUser) {
        return res.status(400).json({
          message: 'Email already in use'
        });
      }

    }

    const updatedDoctor = await User.findByIdAndUpdate(
      id,
      {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(address && { address }),
        ...(specialization && { specialization }),
        ...(licenseNumber && { licenseNumber })
      },
      { new: true }
    ).select('-password');

    if (!updatedDoctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(updatedDoctor);

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: 'Server error' });

  }

});


// GET doctor patients
router.get('/:id/patients', auth, async (req, res) => {

  try {

    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const patientIds = await MedicalRecord.distinct(
      'patientId',
      { doctorId: id }
    );

    const patients = await User.find({
      _id: { $in: patientIds },
      role: 'patient'
    }).select('-password');

    const patientsWithLastVisit = await Promise.all(

      patients.map(async (patient) => {

        const lastRecord = await MedicalRecord.findOne({
          patientId: patient._id,
          doctorId: id
        }).sort({ createdAt: -1 });

        return {
          ...patient.toObject(),
          lastVisit: lastRecord ? lastRecord.createdAt : null
        };

      })

    );

    res.json(patientsWithLastVisit);

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: 'Server error' });

  }

});


// GET doctor records
router.get('/:id/records', auth, async (req, res) => {

  try {

    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const records = await MedicalRecord.find({ doctorId: id })
      .populate('patientId', 'name patientId')
      .sort({ createdAt: -1 });

    res.json(records);

  } catch (error) {

    console.error(error);

    res.status(500).json({ message: 'Server error' });

  }

});


// APPROVE DOCTOR (ADMIN)
const RegistrationRequest = require('../models/RegistrationRequest');

router.put('/approve/:id', auth, async (req, res) => {
  try {

    const admin = await User.findById(req.user.userId);

    if (!admin || admin.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied: Admin only'
      });
    }

    const request = await RegistrationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: 'Registration request not found'
      });
    }

    if (request.requestStatus !== 'submitted') {
      return res.status(400).json({
        message: 'Request already processed'
      });
    }

    // create doctor in User collection
    const newDoctor = new User({
      name: request.name,
      email: request.email,
      password: request.password,
      role: 'doctor',
      specialization: request.specialization,
      licenseNumber: request.licenseNumber,
      status: 'approved'
    });

    await newDoctor.save();

    request.requestStatus = 'approved';
    await request.save();

    res.json({
      message: 'Doctor approved successfully',
      doctor: newDoctor
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });

  }
});
module.exports = router;
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OWIxOTc4ZjlhOTBkODVmYWM3Y2M4YjkiLCJyb2xlIjoiZG9jdG9yIiwiaG9zcGl0YWxJZCI6bnVsbCwiaWF0IjoxNzczMzI0NTE3LCJleHAiOjE3NzMzMjgxMTd9.IAmeJWLhlTpQWdupyUITEx-RlfKKevuDSg0E9xxs--A
// 69b1978f9a90d85fac7cc8b9