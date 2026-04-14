/**
 * Middleware to check if user is an admin
 * Should be used after auth middleware
 */
module.exports = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    if (req.user.role !== 'admin') {
        return res.status(401).json({ message: 'Access denied. Admin privileges required.' });
    }

    next();
};
