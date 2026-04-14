/**
 * OTP Email Service
 * Sends OTP emails via Gmail SMTP
 */

const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

const isEmailDisabled = process.env.NODE_ENV === 'test' || !process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD;


/**
 * Send OTP email to user
 * @param {String} userEmail - Recipient email
 * @param {String} userName - Recipient name
 * @param {String} otp - 6-digit OTP code
 * @returns {Object} - Success status
 */
const sendOTPEmail = async (userEmail, userName, otp) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: '🔐 Meditrack - Your Password Reset OTP',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; color: white; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">🔐 Password Reset Request</h1>
            <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Your security is our priority</p>
          </div>
          
          <!-- Body -->
          <div style="background-color: #f9f9f9; padding: 40px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
            <p style="color: #333; font-size: 16px; margin: 0 0 20px 0;">Hi ${userName},</p>
            
            <p style="color: #555; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">
              We received a request to reset your Meditrack password. If you didn't request this, please ignore this email.
            </p>
            
            <!-- OTP Box -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 2px;">Your OTP Code</p>
              <p style="color: white; font-size: 36px; font-weight: bold; margin: 0; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                ${otp}
              </p>
            </div>
            
            <!-- Info -->
            <div style="background-color: #e3f2fd; padding: 20px; border-radius: 8px; margin: 30px 0; border-left: 4px solid #2196f3;">
              <p style="margin: 0; color: #1565c0; font-size: 14px;">
                <strong>⏱️ Valid for 10 minutes only</strong><br>
                <span style="font-size: 13px;">Enter this code in the password reset form to proceed.</span>
              </p>
            </div>
            
            <!-- Instructions -->
            <h3 style="color: #333; margin-top: 30px; margin-bottom: 15px; font-size: 16px;">How to Reset Your Password:</h3>
            <ol style="color: #555; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
              <li>Go to the Forgot Password page</li>
              <li>Enter your email: <strong>${userEmail}</strong></li>
              <li>Enter the OTP code shown above</li>
              <li>Create your new password</li>
              <li>Login with your new password</li>
            </ol>
            
            <!-- Security Warning -->
            <div style="background-color: #fff3e0; padding: 20px; border-radius: 8px; margin: 30px 0; border-left: 4px solid #ff9800;">
              <p style="margin: 0; color: #e65100; font-size: 13px;">
                <strong>🔒 Security Tip:</strong> Never share this OTP with anyone. Meditrack staff will never ask for your OTP or password.
              </p>
            </div>
            
            <!-- Footer -->
            <p style="color: #999; font-size: 12px; margin-top: 40px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px;">
              Meditrack Team<br>
              <small>This is an automated message. Please do not reply to this email.</small><br>
              <small>Sent to: ${userEmail}</small>
            </p>
          </div>
        </div>
      `
        };

        if (isEmailDisabled) {
            console.log('✅ OTP email skipped (test mode or no credentials)', userEmail);
            return { success: true, debug: 'test-mode-skip' };
        }

        await transporter.sendMail(mailOptions);
        console.log('✅ OTP email sent to:', userEmail);
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending OTP email:', error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Verify email connection (optional - for testing)
 */
const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log('✅ Email service is configured correctly');
        return { success: true };
    } catch (error) {
        console.error('❌ Email configuration error:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendOTPEmail,
    verifyEmailConnection,
    transporter
};
