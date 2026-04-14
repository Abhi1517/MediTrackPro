const AuditLog = require('../models/AuditLog');

// Log audit action
const logAudit = async (req, action, resource, resourceId = null, details = null, statusCode = 200, error = null) => {
    try {
        const userId = req.user?.userId;
        const hospitalId = req.user?.hospitalId;

        if (!userId || !hospitalId) return; // Skip if no user context

        const auditEntry = new AuditLog({
            userId,
            hospitalId,
            action,
            resource,
            resourceId,
            details,
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.get('user-agent'),
            statusCode,
            error: error ? error.message || String(error) : null
        });

        await auditEntry.save();
    } catch (err) {
        console.error('Failed to log audit:', err);
        // Don't throw — audit logging is secondary
    }
};

module.exports = { logAudit };
