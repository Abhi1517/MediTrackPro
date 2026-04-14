const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user info to request
 * 
 * Token can be provided via:
 * 1. Authorization header: "Authorization: Bearer <token>"
 * 2. Custom header: "X-Auth-Token: <token>"
 */
module.exports = async (req, res, next) => {
  // CORS headers for protected routes
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Auth-Token');

  try {
    // Extract token from headers
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.headers['x-auth-token']) {
      token = req.headers['x-auth-token'];
    }

    // ===== Check if token exists =====
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided.',
      });
    }

    // ===== Verify token =====
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
          code: 'TOKEN_EXPIRED',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid or malformed token',
        code: 'INVALID_TOKEN',
      });
    }

    // ===== Enrich user data from database =====
    try {
      const user = await User.findById(decoded.userId).select(
        'name email role patientId hospitalId status'
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found. Token may be invalid.',
        });
      }

      // ===== Check if account is active =====
      if (user.role === 'doctor' && user.status !== 'approved') {
        return res.status(403).json({
          success: false,
          message: 'Your doctor account is not yet approved by the admin.',
        });
      }

      // ===== Attach complete user object to request =====
      req.user = {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        patientId: user.patientId || null,
        hospitalId: user.hospitalId || null,
        status: user.status,
      };

      next();
    } catch (dbError) {
      console.error('Database error in auth middleware:', dbError);
      return res.status(500).json({
        success: false,
        message: 'Server error during authentication',
      });
    }
  } catch (error) {
    console.error('Unexpected error in auth middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
    });
  }
};