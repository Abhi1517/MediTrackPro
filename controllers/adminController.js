const User = require('../models/User');
const RegistrationRequest = require('../models/RegistrationRequest');
const MedicalRecord = require('../models/MedicalRecord');
const { sendApprovalEmail, sendRejectionEmail } = require('../services/emailService');

/**
 * @desc    Get all pending registration requests
 * @route   GET admin/registration-requests
 * @access  Private/Admin
 */
exports.getPendingRequests = async (req, res) => {
    try {
        const requests = await RegistrationRequest.find({ requestStatus: 'submitted' })
            .sort({ submittedAt: -1 })
            .select('-password');

        res.json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        console.error('Error fetching pending requests:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching registration requests',
            error: error.message
        });
    }
};

/**
 * @desc    Approve a registration request and create user account
 * @route   PUT admin/approve-request/:id
 * @access  Private/Admin
 */
exports.approveRequest = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request ID format'
            });
        }

        const request = await RegistrationRequest.findById(id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Registration request not found'
            });
        }

        if (request.requestStatus !== 'submitted') {
            return res.status(400).json({
                success: false,
                message: `Request has already been ${request.requestStatus}`
            });
        }

        const existingUser = await User.findOne({ email: request.email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered as a user'
            });
        }

        // Create user account from request
        const user = new User({
            name: request.name,
            email: request.email,
            password: request.password,
            role: 'doctor',
            status: 'approved',
            specialization: request.specialization,
            licenseNumber: request.licenseNumber,
            phone: request.phone,
            address: request.address,
            hospitalId: admin.hospitalId || "default-hospital"
        });

        await user.save();
        console.log('✅ User account created from request:', request.email);

        // Update registration request status
        request.requestStatus = 'approved';
        request.reviewedAt = new Date();
        request.reviewedBy = req.user.userId;
        await request.save();

        // Send approval email
        const emailResult = await sendApprovalEmail(request.name, request.email);
        if (!emailResult.success) {
            console.warn('Email notification failed but account was created');
        }

        res.json({
            success: true,
            message: 'Doctor approved successfully! Account created and email sent.',
            data: user
        });
    } catch (error) {
        console.error('Error approving request:', error);
        res.status(500).json({
            success: false,
            message: 'Error approving registration request',
            error: error.message
        });
    }
};

/**
 * @desc    Reject a registration request and delete it
 * @route   DELETE admin/reject-request/:id
 * @access  Private/Admin
 */
exports.rejectRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request ID format'
            });
        }

        const request = await RegistrationRequest.findById(id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Registration request not found'
            });
        }

        if (request.requestStatus !== 'submitted') {
            return res.status(400).json({
                success: false,
                message: `Request has already been ${request.requestStatus}`
            });
        }

        const doctorEmail = request.email;
        const doctorName = request.name;

        // Send rejection email
        const emailResult = await sendRejectionEmail(doctorName, doctorEmail, reason);
        if (!emailResult.success) {
            console.warn('Email notification failed but request will be deleted');
        }

        // Delete the registration request
        await RegistrationRequest.findByIdAndDelete(id);
        console.log('✅ Registration request rejected and deleted:', doctorEmail);

        res.json({
            success: true,
            message: 'Registration request rejected and deleted. Email notification sent.',
            email: doctorEmail
        });
    } catch (error) {
        console.error('Error rejecting request:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting registration request',
            error: error.message
        });
    }
};

/**
 * @desc    Get pending doctors (User-based approval)
 * @route   GET admin/pending-doctors
 * @access  Private/Admin
 */
exports.getPendingDoctors = async (req, res) => {
    try {
        const pendingDoctors = await User.find({
            role: 'doctor',
            status: 'pending'
        }).select('-password');

        res.json({
            success: true,
            count: pendingDoctors.length,
            data: pendingDoctors
        });
    } catch (error) {
        console.error('Error fetching pending doctors:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching pending doctors',
            error: error.message
        });
    }
};

/**
 * @desc    Get all doctors
 * @route   GET admin/all-doctors
 * @access  Private/Admin
 */
exports.getAllDoctors = async (req, res) => {
    try {
        const status = req.query.status;
        const query = { role: 'doctor' };

        if (status) {
            query.status = status;
        }

        const doctors = await User.find(query).select('-password');

        res.json({
            success: true,
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        console.error('Error fetching doctors:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching doctors',
            error: error.message
        });
    }
};

/**
 * @desc    Approve a doctor
 * @route   PUT admin/approve/:id
 * @access  Private/Admin
 */
exports.approveDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID format'
            });
        }

        const doctor = await User.findById(id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        if (doctor.role !== 'doctor') {
            return res.status(400).json({
                success: false,
                message: 'User is not a doctor'
            });
        }

        doctor.status = 'approved';
        await doctor.save();

        res.json({
            success: true,
            message: 'Doctor approved successfully',
            data: doctor
        });
    } catch (error) {
        console.error('Error approving doctor:', error);
        res.status(500).json({
            success: false,
            message: 'Error approving doctor',
            error: error.message
        });
    }
};

/**
 * @desc    Reject a doctor
 * @route   PUT admin/reject/:id
 * @access  Private/Admin
 */
exports.rejectDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid doctor ID format'
            });
        }

        const doctor = await User.findById(id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        if (doctor.role !== 'doctor') {
            return res.status(400).json({
                success: false,
                message: 'User is not a doctor'
            });
        }

        doctor.status = 'rejected';
        await doctor.save();

        res.json({
            success: true,
            message: 'Doctor rejected successfully',
            reason: reason || 'No reason provided',
            data: doctor
        });
    } catch (error) {
        console.error('Error rejecting doctor:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting doctor',
            error: error.message
        });
    }
};

/**
 * @desc    Get doctor statistics
 * @route   GET admin/doctor-stats
 * @access  Private/Admin
 */
exports.getDoctorStats = async (req, res) => {
    try {
        const specialization = req.query.specialization;

        const pipeline = [
            {
                $match: {
                    role: 'doctor',
                    status: 'approved'
                }
            },
            {
                $lookup: {
                    from: 'medicalrecords',
                    localField: '_id',
                    foreignField: 'doctorId',
                    as: 'records'
                }
            },
            {
                $group: {
                    _id: '$_id',
                    name: { $first: '$name' },
                    email: { $first: '$email' },
                    specialization: { $first: '$specialization' },
                    licenseNumber: { $first: '$licenseNumber' },
                    status: { $first: '$status' },
                    totalRecords: { $sum: 1 },
                    totalPatients: {
                        $size: {
                            $setUnion: ['$records.patientId', []]
                        }
                    },
                    registeredAt: { $first: '$createdAt' }
                }
            },
            {
                $sort: { totalPatients: -1 }
            }
        ];

        if (specialization) {
            pipeline[0].$match.specialization = new RegExp(specialization, 'i');
        }

        const stats = await User.aggregate(pipeline);

        res.json({
            success: true,
            count: stats.length,
            filter: specialization ? { specialization } : {},
            data: stats
        });
    } catch (error) {
        console.error('Error fetching doctor stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching doctor statistics',
            error: error.message
        });
    }
};

/**
 * @desc    Get specialization statistics
 * @route   GET admin/specializations
 * @access  Private/Admin
 */
exports.getSpecializations = async (req, res) => {
    try {
        const specializations = await User.aggregate([
            {
                $match: {
                    role: 'doctor'
                }
            },
            {
                $group: {
                    _id: '$specialization',
                    count: { $sum: 1 },
                    approvedCount: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'approved'] }, 1, 0]
                        }
                    },
                    pendingCount: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
                        }
                    },
                    rejectedCount: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0]
                        }
                    }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        res.json({
            success: true,
            count: specializations.length,
            data: specializations
        });
    } catch (error) {
        console.error('Error fetching specializations:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching specialization statistics',
            error: error.message
        });
    }
};

/**
 * @desc    Get admin dashboard summary
 * @route   GET admin/summary
 * @access  Private/Admin
 */
exports.getAdminSummary = async (req, res) => {
    try {
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const approvedDoctors = await User.countDocuments({
            role: 'doctor',
            status: 'approved'
        });
        const pendingDoctors = await User.countDocuments({
            role: 'doctor',
            status: 'pending'
        });
        const rejectedDoctors = await User.countDocuments({
            role: 'doctor',
            status: 'rejected'
        });

        const pendingRequests = await RegistrationRequest.countDocuments({
            requestStatus: 'submitted'
        });

        const totalRecords = await MedicalRecord.countDocuments();

        res.json({
            success: true,
            data: {
                totalPatients,
                totalDoctors,
                approvedDoctors,
                pendingDoctors,
                rejectedDoctors,
                pendingRequests,
                totalRecords
            }
        });
    } catch (error) {
        console.error('Error fetching admin summary:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching admin summary',
            error: error.message
        });
    }
};

