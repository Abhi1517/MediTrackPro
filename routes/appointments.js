const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const { logAudit } = require('../middleware/auditLog');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

const router = express.Router();

// helper to attach hospitalId from logged-in user
const getHospitalId = (req) => {
    // assume user object contains hospitalId
    return req.user.hospitalId || null;
};

// @route   GET appointments
// @desc    Get appointments (alias for GET /my)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let hospitalId = getHospitalId(req);
        if (!hospitalId) {
            const reqUser = await User.findById(req.user.userId).select('hospitalId');
            hospitalId = reqUser ? reqUser.hospitalId : null;
        }

        let query = {};
        if (hospitalId) query.hospitalId = hospitalId;

        if (req.user.role === 'patient') {
            query.patientId = req.user.userId;
        } else if (req.user.role === 'doctor') {
            query.doctorId = req.user.userId;
        }

        const data = await Appointment.find(query)
            .populate('patientId', 'name email patientId')
            .populate('doctorId', 'name email specialization')
            .sort({ date: -1 });

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST appointments
// @desc    Book an appointment (patient or receptionist)
// @access  Private
router.post('/', [auth, [
    body('doctorId').notEmpty().withMessage('Doctor is required'),
    body('date').isISO8601().toDate().withMessage('Valid date is required'),
    body('timeSlot').notEmpty().withMessage('Time slot is required')
]], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    try {
        let hospitalId = getHospitalId(req);
        if (!hospitalId) {
            const reqUser = await User.findById(req.user.userId).select('hospitalId');
            hospitalId = reqUser ? reqUser.hospitalId : null;
        }

        const { doctorId, date, timeSlot, reason, consultationFee, patientId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({ message: 'Invalid doctor ID' });
        }

        let patient = req.user.role === 'patient' ? req.user.userId : patientId;

        if (req.user.role === 'patient' && patientId && patientId !== req.user.userId) {
            return res.status(400).json({ message: 'Patients can only book appointments for themselves' });
        }

        if (!patient) return res.status(400).json({ success: false, message: 'Patient ID required' });

        if (patientId && !mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const slotStart = new Date(date);
        const slotEnd = new Date(new Date(date).getTime() + 30 * 60000);

        const existing = await Appointment.findOne({
            doctorId,
            date: { $gte: slotStart, $lt: slotEnd },
            status: { $in: ['pending', 'confirmed'] }
        });

        if (existing) {
            return res.status(400).json({
                message: 'Selected time slot is already booked for this doctor. Please choose another time.'
            });
        }

        const patientConflict = await Appointment.findOne({
            patientId: patient,
            date: { $gte: slotStart, $lt: slotEnd },
            status: { $in: ['pending', 'confirmed'] }
        });

        if (patientConflict) {
            return res.status(400).json({
                message: 'You already have an appointment at this time.'
            });
        }

        const appt = new Appointment({
            hospitalId,
            patientId: patient,
            doctorId,
            date,
            timeSlot,
            reason,
            consultationFee
        });

        await appt.save();

        await appt.populate('patientId', 'name email patientId');
        await appt.populate('doctorId', 'name email specialization');

        await logAudit(req, 'CREATE_APPOINTMENT', 'Appointment', appt._id, { doctorId, patientId: patient, reason, consultationFee }, 201, null);

        res.status(201).json(appt);
    } catch (error) {
        console.error(error);
        await logAudit(req, 'CREATE_APPOINTMENT', 'Appointment', null, { details: 'Failed to create appointment' }, 500, error.message);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

// @route   GET appointments/my
// @desc    Get own appointments or for doctor/admin
// @access  Private
router.get('/my', auth, async (req, res) => {
    try {
        let hospitalId = getHospitalId(req);
        if (!hospitalId) {
            const reqUser = await User.findById(req.user.userId).select('hospitalId');
            hospitalId = reqUser ? reqUser.hospitalId : null;
        }
        const user = await User.findById(req.user.userId);

        let filter = { hospitalId };

        if (user.role === 'patient') filter.patientId = user._id;
        else if (user.role === 'doctor') filter.doctorId = user._id;
        // admin/receptionist see all within hospital

        const appts = await Appointment.find(filter)
            .populate('patientId', 'name patientId')
            .populate('doctorId', 'name specialization')
            .sort({ date: 1, timeSlot: 1 });

        res.json(appts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT appointments/:id
// @desc    Update appointment status (doctor/admin)
// @access  Private
router.put('/:id', [auth, [
    body('status').isIn(['pending', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status')
]], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const user = await User.findById(req.user.userId);
        if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const appt = await Appointment.findById(req.params.id);
        if (!appt) return res.status(404).json({ message: 'Appointment not found' });

        // doctor only update their own appointments
        if (user.role === 'doctor' && appt.doctorId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        appt.status = req.body.status;
        await appt.save();

        await logAudit(req, 'UPDATE_APPOINTMENT', 'Appointment', appt._id, { status: req.body.status }, 200, null);

        res.json(appt);
    } catch (error) {
        console.error(error);
        await logAudit(req, 'UPDATE_APPOINTMENT', 'Appointment', req.params.id, { details: 'Failed to update status' }, 500, error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE appointments/:id
// @desc    Delete appointment (admin, receptionist, patient cancels own)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        if (!req.params.id || !mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid appointment ID' });
        }

        const user = await User.findById(req.user.userId);
        const appt = await Appointment.findById(req.params.id);
        if (!appt) return res.status(404).json({ message: 'Appointment not found' });

        if (user.role === 'patient' && appt.patientId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (user.role === 'doctor' && appt.doctorId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }
        // admin and receptionist can delete any

        await appt.remove();

        await logAudit(req, 'DELETE_APPOINTMENT', 'Appointment', req.params.id, { patientId: appt.patientId }, 200, null);

        res.json({ message: 'Appointment deleted' });
    } catch (error) {
        console.error(error);
        await logAudit(req, 'DELETE_APPOINTMENT', 'Appointment', req.params.id, { details: 'Failed to delete' }, 500, error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
