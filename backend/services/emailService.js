const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Check which environment variables the user set
    const emailUser = process.env.EMAIL_USER || process.env.GMAIL_EMAIL;
    const emailPass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;
    const isDummyEmail = emailUser === 'your-gmail@gmail.com' || !emailUser;
    
    if (!isDummyEmail && emailPass) {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass
        }
      });
      // Store the sender email for later use
      this.senderEmail = emailUser;
    } else {
      console.warn('⚠️ Email credentials not configured or using dummy values. Email functionality will be bypassed.');
      this.transporter = null;
    }
  }

  async sendAccessCodeEmail(email, accessCode, userName) {
    if (!this.transporter) {
      console.warn('⚠️ Email service not configured. Skipping email send.');
      console.log('\n=============================================');
      console.log(`🔐 DUMMY EMAIL INTERCEPT - ACCESS CODE`);
      console.log(`To: ${email}`);
      console.log(`Code: ${accessCode}`);
      console.log('=============================================\n');
      return true; // Return success to not break the flow
    }

    const mailOptions = {
      from: this.senderEmail,
      to: email,
      subject: '🚨 Security Alert - Access Code Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #dc3545; margin: 0;">🚨 Security Alert</h2>
            <p style="margin: 10px 0; color: #6c757d;">Access Code Reset Request</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #dee2e6;">
            <p>Dear <strong>${userName}</strong>,</p>
            
            <p>We received a request to reset your access code for the AI-Based Chemical Food Contamination Detection System.</p>
            
            <div style="background: #e9ecef; padding: 20px; text-align: center; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0; font-size: 14px; color: #6c757d;">Your Access Code:</p>
              <h1 style="margin: 0; font-size: 32px; letter-spacing: 8px; color: #007bff; font-weight: bold;">${accessCode}</h1>
            </div>
            
            <p><strong>Request Time:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Valid for:</strong> 5 minutes</p>
            
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; color: #856404;">
                <strong>⚠️ Security Warning:</strong> If this was not you, please ignore this email. Your account will remain secure.
              </p>
            </div>
            
            <p>Best regards,<br>AI Food Contamination Detection System Team</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 12px;">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Access code email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('Error sending access code email:', error);
      throw error;
    }
  }

  async sendSecurityAlert(email, alertType, details) {
    if (!this.transporter) {
      console.warn('Email service not configured. Skipping security alert email.');
      return true; // Return success to not break the flow
    }

    const mailOptions = {
      from: this.senderEmail,
      to: email,
      subject: `🚨 Security Alert - ${alertType}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #dc3545; margin: 0;">🚨 Security Alert</h2>
            <p style="margin: 10px 0; color: #6c757d;">${alertType}</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #dee2e6;">
            <p>We detected unusual activity on your account:</p>
            
            <div style="background: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; color: #721c24;">${details}</p>
            </div>
            
            <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            
            <p>If this was you, you can safely ignore this email. If you didn't perform this action, please contact our support team immediately.</p>
            
            <p>Best regards,<br>AI Food Contamination Detection System Team</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Security alert email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('Error sending security alert email:', error);
      throw error;
    }
  }

  async testConnection() {
    if (!this.transporter) {
      console.warn('Email service not configured');
      return false;
    }
    
    try {
      await this.transporter.verify();
      console.log('Email service is ready');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();
