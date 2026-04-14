/**
 * OTP Authentication Controller
 * Handles Forgot Password, OTP Verification, and Password Reset
 */

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { sendOTPEmail } = require('../services/otpEmailService');

/**
 * @desc    Generate and send OTP to email
 * @route   POST auth/forgot-password
 * @access  Public
 */
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an email address'
            });
        }

        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User with this email does not exist'
            });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(`📧 Generated OTP for ${email}: ${otp}`);

        // Hash OTP before saving
        const hashedOTP = await bcrypt.hash(otp, 10);

        // Set OTP expiry to 10 minutes from now
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Save hashed OTP and expiry to database
        user.resetOTP = hashedOTP;
        user.otpExpiry = otpExpiry;
        await user.save();

        console.log(`✅ OTP saved for user: ${user.name} (${email})`);

        // Send OTP via email
        const emailResult = await sendOTPEmail(user.email, user.name, otp);

        if (!emailResult.success) {
            // Clear OTP if email fails
            user.resetOTP = null;
            user.otpExpiry = null;
            await user.save();

            return res.status(500).json({
                success: false,
                message: 'Failed to send OTP email. Please try again.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'OTP sent to your email. Valid for 10 minutes.',
            email: email // Return email for next step
        });
    } catch (error) {
        console.error('Forgot Password Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing forgot password request',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Verify OTP
 * @route   POST auth/verify-otp
 * @access  Public
 */
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        // Validate inputs
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and OTP'
            });
        }

        // Validate OTP format (should be 6 digits)
        if (otp.length !== 6 || isNaN(otp)) {
            return res.status(400).json({
                success: false,
                message: 'OTP must be a 6-digit number'
            });
        }

        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if OTP exists
        if (!user.resetOTP) {
            return res.status(400).json({
                success: false,
                message: 'No OTP request found. Please use Forgot Password first.'
            });
        }

        // Check if OTP has expired
        if (new Date() > user.otpExpiry) {
            user.resetOTP = null;
            user.otpExpiry = null;
            await user.save();

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new one.'
            });
        }

        // Compare OTP with hashed OTP
        const isOTPValid = await bcrypt.compare(otp, user.resetOTP);

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP. Please try again.'
            });
        }

        // OTP is valid - return success (don't clear OTP yet)
        res.status(200).json({
            success: true,
            message: 'OTP verified successfully. Proceed to reset password.',
            email: email
        });
    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error verifying OTP',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Reset password after OTP verification
 * @route   POST auth/reset-password
 * @access  Public
 */
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword, confirmPassword } = req.body;

        // Validate inputs
        if (!email || !otp || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate password length
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Check if passwords match
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Validate OTP again
        if (!user.resetOTP) {
            return res.status(400).json({
                success: false,
                message: 'No OTP request found'
            });
        }

        // Check if OTP has expired
        if (new Date() > user.otpExpiry) {
            user.resetOTP = null;
            user.otpExpiry = null;
            await user.save();

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new one.'
            });
        }

        // Verify OTP
        const isOTPValid = await bcrypt.compare(otp, user.resetOTP);

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP. Password reset failed.'
            });
        }

        // Update password (will be hashed by pre-save hook)
        user.password = newPassword;

        // Clear OTP and expiry
        user.resetOTP = null;
        user.otpExpiry = null;

        // Save user (password will be hashed automatically)
        await user.save();

        console.log(`✅ Password reset successfully for: ${user.name}`);

        res.status(200).json({
            success: true,
            message: 'Password reset successfully! You can now login with your new password.'
        });
    } catch (error) {
        console.error('Reset Password Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error resetting password',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Clear expired OTPs (optional - for maintenance)
 * @route   POST auth/clear-expired-otps
 * @access  Private/Admin
 */
exports.clearExpiredOTPs = async (req, res) => {
    try {
        const result = await User.updateMany(
            { otpExpiry: { $lt: new Date() } },
            { $set: { resetOTP: null, otpExpiry: null } }
        );

        res.status(200).json({
            success: true,
            message: 'Expired OTPs cleared',
            clearedCount: result.modifiedCount
        });
    } catch (error) {
        console.error('Clear OTP Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error clearing expired OTPs'
        });
    }
};
