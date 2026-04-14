/**
 * Email Service for sending notifications
 * Requires nodemailer package and email credentials in .env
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

/**
 * Send approval email to doctor
 */
const sendApprovalEmail = async (doctorName, doctorEmail) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: doctorEmail,
            subject: '✅ Your Meditrack Registration is Approved!',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; color: white; text-align: center; border-radius: 10px 10px 0 0;">
            <h1>Welcome to Meditrack!</h1>
            <p>Your Registration has been Approved</p>
          </div>
          
          <div style="background-color: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333;">Hello ${doctorName},</h2>
            
            <p style="color: #555; font-size: 16px; line-height: 1.6;">
              Great news! Your registration request has been <strong>approved by the admin</strong>. 
              You can now login to Meditrack and start managing your patients' medical records.
            </p>
            
            <div style="background-color: #e8f5e9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50;">
              <p style="margin: 0; color: #2e7d32;">
                <strong>✅ Your account is now active!</strong>
              </p>
            </div>
            
            <h3 style="color: #333; margin-top: 30px;">Next Steps:</h3>
            <ol style="color: #555; font-size: 15px; line-height: 1.8;">
              <li>Visit: <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" style="color: #667eea;">Meditrack Login</a></li>
              <li>Use your email: <strong>${doctorEmail}</strong></li>
              <li>Use the password you created during registration</li>
              <li>Start uploading and managing patient records</li>
            </ol>
            
            <div style="background-color: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
              <p style="margin: 0; color: #e65100;">
                <strong>Need Help?</strong> Contact admin at support@meditrack.com
              </p>
            </div>
            
            <p style="color: #999; font-size: 14px; margin-top: 30px; text-align: center;">
              Meditrack Team<br>
              <small>This email was sent to ${doctorEmail}</small>
            </p>
          </div>
        </div>
      `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Approval email sent to:', doctorEmail);
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending approval email:', error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Send rejection email to doctor
 */
const sendRejectionEmail = async (doctorName, doctorEmail, reason = '') => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: doctorEmail,
            subject: '❌ Meditrack Registration Status Update',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%); padding: 30px; color: white; text-align: center; border-radius: 10px 10px 0 0;">
            <h1>Registration Status Update</h1>
            <p>Your application needs review</p>
          </div>
          
          <div style="background-color: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333;">Hello ${doctorName},</h2>
            
            <p style="color: #555; font-size: 16px; line-height: 1.6;">
              Thank you for your interest in joining Meditrack. After careful review, 
              we are unable to approve your registration request at this time.
            </p>
            
            ${reason ? `
              <div style="background-color: #ffebee; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f44336;">
                <p style="margin: 0; color: #c62828;">
                  <strong>Reason:</strong> ${reason}
                </p>
              </div>
            ` : ''}
            
            <h3 style="color: #333; margin-top: 30px;">What you can do:</h3>
            <ul style="color: #555; font-size: 15px; line-height: 1.8;">
              <li>Review the feedback provided above</li>
              <li>Update your information if needed</li>
              <li>Submit a new registration request with correct details</li>
              <li>Contact our support team if you have questions</li>
            </ul>
            
            <div style="background-color: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <p style="margin: 0; color: #1565c0;">
                <strong>Questions?</strong> Contact: support@meditrack.com
              </p>
            </div>
            
            <p style="color: #999; font-size: 14px; margin-top: 30px; text-align: center;">
              Meditrack Team<br>
              <small>This email was sent to ${doctorEmail}</small>
            </p>
          </div>
        </div>
      `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Rejection email sent to:', doctorEmail);
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending rejection email:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendApprovalEmail,
    sendRejectionEmail,
    transporter
};
