const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    hospitalId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hospital',
        required: true,
        index: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            'LOGIN',
            'LOGOUT',
            'CREATE_USER',
            'UPDATE_USER',
            'DELETE_USER',
            'CREATE_APPOINTMENT',
            'UPDATE_APPOINTMENT',
            'DELETE_APPOINTMENT',
            'CREATE_INVOICE',
            'UPDATE_INVOICE',
            'DELETE_INVOICE',
            'CREATE_LAB_TEST',
            'UPDATE_LAB_TEST',
            'DELETE_LAB_TEST',
            'UPLOAD_ATTACHMENT',
            'CREATE_RECORD',
            'UPDATE_RECORD',
            'DELETE_RECORD',
            'APPROVE_DOCTOR',
            'REJECT_DOCTOR',
            'PAYMENT_SUCCESS',
            'PAYMENT_FAILED',
            'OTHER'
        ]
    },
    resource: {
        type: String,
        required: true
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId
    },
    details: {
        type: mongoose.Schema.Types.Mixed
    },
    ipAddress: {
        type: String
    },
    userAgent: {
        type: String
    },
    statusCode: {
        type: Number
    },
    error: {
        type: String
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    }
}, { timestamps: false });

// Composite indices for common queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ hospitalId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ resource: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
