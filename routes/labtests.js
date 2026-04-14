const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const { logAudit } = require('../middleware/auditLog');
const LabTest = require('../models/LabTest');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

/* ================================
   Ensure Upload Directory Exists
================================ */
const uploadDir = path.join(__dirname, '..', 'uploads', 'lab-results');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/* ================================
   Multer Configuration
================================ */
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const safeName = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        cb(null, safeName);
    }
});

const allowedMime = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'text/plain'
];

const fileFilter = (req, file, cb) => {
    if (allowedMime.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'), false);
};

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter
});

/* ================================
   Helper
================================ */
const getHospitalId = (req) => req.user?.hospitalId || null;

/* ================================
   CREATE LAB TEST
================================ */
router.post(
    '/',
    [
        auth,
        body('patientId').notEmpty().withMessage('Patient is required'),
        body('testType').notEmpty().withMessage('Test type is required'),
        body('cost').optional().isNumeric()
    ],
    async (req, res) => {

        const errs = validationResult(req);
        if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });

        try {

            const user = await User.findById(req.user.userId);

            if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
                return res.status(403).json({ message: 'Access denied' });
            }

            const hospitalId = getHospitalId(req);

            if (!hospitalId) {
                return res.status(400).json({
                    message: 'Hospital ID missing from token'
                });
            }

            const labTest = new LabTest({
                hospitalId,
                patientId: req.body.patientId,
                createdBy: user._id,
                doctorId: user.role === 'doctor' ? user._id : undefined,
                testType: req.body.testType,
                cost: req.body.cost,
                notes: req.body.notes,
                status: 'pending'
            });

            await labTest.save();

            await logAudit(
                req,
                'CREATE_LAB_TEST',
                'LabTest',
                labTest._id,
                { patientId: req.body.patientId, testType: req.body.testType },
                201,
                null
            );

            res.status(201).json(labTest);

        } catch (err) {

            console.error(err);

            res.status(500).json({ message: 'Server error' });

        }
    }
);

/* ================================
   GET MY LAB TESTS (for current user)
================================ */
router.get('/', auth, async (req, res) => {
  try {
    const hospitalId = getHospitalId(req);

    let query = {};
    if (hospitalId) query.hospitalId = hospitalId;

    // Patients see their own tests, doctors see tests they created
    if (req.user.role === 'patient') {
      query.patientId = req.user.userId;
    } else if (req.user.role === 'doctor') {
      query.doctorId = req.user.userId;
    }

    const data = await LabTest.find(query)
      .populate('patientId', 'name email patientId')
      .populate('doctorId', 'name email specialization')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ================================
   GET LAB TESTS BY PATIENT
================================ */
router.get('/:patientId', auth, async (req, res) => {

    try {

        const user = await User.findById(req.user.userId);
        const hospitalId = getHospitalId(req);

        let filter = { hospitalId };

        if (req.params.patientId !== 'all') {
            filter.patientId = req.params.patientId;
        } else {
            if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }

        if (user.role === 'patient') {
            if (user._id.toString() !== req.params.patientId) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }

        const tests = await LabTest.find(filter).sort({ createdAt: -1 });

        res.json(tests);

    } catch (err) {

        console.error(err);
        res.status(500).json({ message: 'Server error' });

    }
});

/* ================================
   GET SINGLE LAB TEST
================================ */
router.get('/single/:id', auth, async (req, res) => {

    try {

        const user = await User.findById(req.user.userId);

        const test = await LabTest.findById(req.params.id)
            .populate('patientId')
            .populate('createdBy')
            .populate('doctorId');

        if (!test) {
            return res.status(404).json({ message: 'Lab test not found' });
        }

        if (user.role === 'patient' &&
            test.patientId._id.toString() !== user._id.toString()) {

            return res.status(403).json({ message: 'Access denied' });

        }

        res.json(test);

    } catch (err) {

        console.error(err);
        res.status(500).json({ message: 'Server error' });

    }
});

/* ================================
   UPDATE LAB TEST
================================ */
router.put(
    '/:id',
    [
        auth,
        body('status').optional().isIn(['pending', 'in-progress', 'completed', 'cancelled']),
        body('results').optional().isString()
    ],
    async (req, res) => {

        const errs = validationResult(req);
        if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });

        try {

            const user = await User.findById(req.user.userId);

            if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
                return res.status(403).json({ message: 'Access denied' });
            }

            const test = await LabTest.findById(req.params.id);

            if (!test) return res.status(404).json({ message: 'Lab test not found' });

            if (req.body.status) test.status = req.body.status;

            if (req.body.results) {

                test.results = {
                    resultText: req.body.results,
                    completedAt: new Date(),
                    attachments: test.results?.attachments || []
                };

                test.status = 'completed';

            }

            await test.save();

            res.json(test);

        } catch (err) {

            console.error(err);
            res.status(500).json({ message: 'Server error' });

        }
    }
);

/* ================================
   UPLOAD ATTACHMENTS
================================ */
router.post(
    '/:id/attachments',
    auth,
    upload.array('attachments', 10),
    async (req, res) => {

        try {

            const user = await User.findById(req.user.userId);

            if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
                return res.status(403).json({ message: 'Access denied' });
            }

            const test = await LabTest.findById(req.params.id);

            if (!test) return res.status(404).json({ message: 'Lab test not found' });

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'No files uploaded' });
            }

            if (!test.results) {
                test.results = {
                    resultText: '',
                    attachments: [],
                    completedAt: null
                };
            }

            req.files.forEach(file => {
                test.results.attachments.push(`/uploads/lab-results/${file.filename}`);
            });

            test.results.completedAt = new Date();
            test.status = 'completed';

            await test.save();

            res.json(test);

        } catch (err) {

            console.error(err);
            res.status(500).json({ message: 'Server error' });

        }
    }
);

/* ================================
   DELETE LAB TEST (ADMIN)
================================ */
router.delete('/:id', auth, async (req, res) => {

    try {

        const user = await User.findById(req.user.userId);

        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const test = await LabTest.findById(req.params.id);

        if (!test) return res.status(404).json({ message: 'Lab test not found' });

        await test.deleteOne();

        res.json({ message: 'Deleted successfully' });

    } catch (err) {

        console.error(err);
        res.status(500).json({ message: 'Server error' });

    }
});

module.exports = router;