const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const adminController = require('../controllers/adminController');

const router = express.Router();

// All routes require authentication and admin role
router.use(auth);
router.use(isAdmin);

// Root admin route used by security tests
router.get('/', (req, res) => {
    res.json({ message: 'Admin API root' });
});

/**
 * REGISTRATION REQUEST ENDPOINTS (New Flow)
 */

/**
 * @route   GET admin/registration-requests
 * @desc    Get all pending registration requests
 * @access  Private/Admin
 */
router.get('/registration-requests', adminController.getPendingRequests);

/**
 * @route   PUT admin/approve-request/:id
 * @desc    Approve request and create user account
 * @access  Private/Admin
 */
router.put('/approve-request/:id', adminController.approveRequest);

/**
 * @route   DELETE admin/reject-request/:id
 * @desc    Reject request and delete it
 * @access  Private/Admin
 */
router.delete(
    '/reject-request/:id',
    [body('reason').optional().isString()],
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    },
    adminController.rejectRequest
);

/**
 * DOCTOR ENDPOINTS (Old Flow - for existing doctors with status)
 */

/**
 * @route   GET admin/pending-doctors
 * @desc    Get all pending doctors
 * @access  Private/Admin
 */
router.get('/pending-doctors', adminController.getPendingDoctors);

/**
 * @route   GET admin/all-doctors
 * @desc    Get all doctors with optional status filter
 * @access  Private/Admin
 */
router.get('/all-doctors', adminController.getAllDoctors);

/**
 * @route   PUT admin/approve/:id
 * @desc    Approve a doctor by ID
 * @access  Private/Admin
 */
router.put('/approve/:id', adminController.approveDoctor);

/**
 * @route   PUT admin/reject/:id
 * @desc    Reject a doctor by ID
 * @access  Private/Admin
 */
router.put(
    '/reject/:id',
    [body('reason').optional().isString()],
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    },
    adminController.rejectDoctor
);

/**
 * ANALYTICS ENDPOINTS
 */

/**
 * @route   GET admin/doctor-stats
 * @desc    Get doctor statistics with patient count
 * @access  Private/Admin
 */
router.get('/doctor-stats', adminController.getDoctorStats);

/**
 * @route   GET admin/specializations
 * @desc    Get specialization statistics
 * @access  Private/Admin
 */
router.get('/specializations', adminController.getSpecializations);

/**
 * @route   GET admin/summary
 * @desc    Get admin dashboard summary
 * @access  Private/Admin
 */
router.get('/summary', adminController.getAdminSummary);

/**
 * @route   POST admin/create-receptionist
 * @desc    Create a new receptionist account
 * @access  Private/Admin
 */
router.post('/create-receptionist', [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional().isString()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
        const { name, email, password, phone } = req.body;

        // Check if email already exists
        let user = await require('../models/User').findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // Create receptionist account
        user = new (require('../models/User'))({
            name,
            email,
            password,
            phone: phone || undefined,
            role: 'receptionist',
            status: 'approved',
            hospitalId: req.user.hospitalId || "default-hospital"
        });

        await user.save();

        res.status(201).json({
            success: true,
            message: 'Receptionist account created successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            }
        });
    } catch (error) {
        console.error('Error creating receptionist:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
