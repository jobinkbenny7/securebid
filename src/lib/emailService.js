// src/lib/emailService.js
import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Send registration confirmation email
 */
export async function sendRegistrationEmail(userEmail, userName, userType) {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"SecureBid" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '✅ Registration Successful - SecureBid',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .logo { font-size: 32px; font-weight: bold; margin-bottom: 10px; }
            .status-badge { background: #fbbf24; color: #78350f; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin: 20px 0; }
            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🔨 SecureBid</div>
              <h1>Welcome to SecureBid!</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName}! 👋</h2>
              <p>Thank you for registering with SecureBid as a <strong>${userType}</strong>.</p>
              
              <div class="status-badge">⏳ Pending Admin Approval</div>
              
              <div class="info-box">
                <h3>📋 What's Next?</h3>
                <ul>
                  <li>Our admin team is reviewing your registration</li>
                  <li>We'll verify your government ID document</li>
                  <li>You'll receive an email once your account is approved</li>
                  <li>This process typically takes 24-48 hours</li>
                </ul>
              </div>

              <div class="info-box">
                <h3>📧 Your Registration Details</h3>
                <p><strong>Email:</strong> ${userEmail}</p>
                <p><strong>Account Type:</strong> ${userType.charAt(0).toUpperCase() + userType.slice(1)}</p>
                <p><strong>Status:</strong> Pending Verification</p>
              </div>

              <p><strong>Important:</strong> Please do not share your login credentials with anyone. SecureBid staff will never ask for your password.</p>

              <div class="footer">
                <p>Need help? Contact us at support@securebid.com</p>
                <p>&copy; 2026 SecureBid. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Registration email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending registration email:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send account approval email
 */
export async function sendApprovalEmail(userEmail, userName, userType) {
  try {
    const transporter = createTransporter();
    const loginUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/login`;

    const mailOptions = {
      from: `"SecureBid" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '🎉 Account Approved - Welcome to SecureBid!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .logo { font-size: 32px; font-weight: bold; margin-bottom: 10px; }
            .status-badge { background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin: 20px 0; }
            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .button { background: #10b981; color: white; padding: 14px 40px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; font-weight: bold; }
            .celebration { font-size: 48px; text-align: center; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🔨 SecureBid</div>
              <h1>Congratulations!</h1>
            </div>
            <div class="content">
              <div class="celebration">🎉 🎊 ✨</div>
              
              <h2>Great News, ${userName}!</h2>
              <p>Your SecureBid account has been <strong>approved</strong>! You can now access all features of our platform.</p>
              
              <div class="status-badge">✅ Account Activated</div>
              
              <div class="info-box">
                <h3>🚀 Get Started Now</h3>
                ${userType === 'bidder' ? `
                  <ul>
                    <li>Browse live auctions</li>
                    <li>Place bids on items you love</li>
                    <li>Track your bidding history</li>
                    <li>Win amazing deals!</li>
                  </ul>
                ` : `
                  <ul>
                    <li>Create your first listing</li>
                    <li>Set starting prices and auction duration</li>
                    <li>Manage your inventory</li>
                    <li>Track your sales and revenue</li>
                  </ul>
                `}
              </div>

              <div style="text-align: center;">
                <a href="${loginUrl}" class="button">Login to Your Account</a>
              </div>

              <div class="info-box">
                <h3>📧 Your Account Details</h3>
                <p><strong>Email:</strong> ${userEmail}</p>
                <p><strong>Account Type:</strong> ${userType.charAt(0).toUpperCase() + userType.slice(1)}</p>
                <p><strong>Status:</strong> ✅ Active</p>
              </div>

              <p><strong>Security Tip:</strong> Keep your password secure and enable two-factor authentication for added security.</p>

              <div class="footer">
                <p>Need assistance? We're here to help at support@securebid.com</p>
                <p>&copy; 2026 SecureBid. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Approval email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending approval email:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send account ban notification email
 */
export async function sendBanEmail(userEmail, userName, banReason) {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"SecureBid" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '🚫 Account Suspended - SecureBid',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #7c3aed 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .logo { font-size: 32px; font-weight: bold; margin-bottom: 10px; }
            .status-badge { background: #dc2626; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin: 20px 0; }
            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626; }
            .reason-box { background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .warning { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🔨 SecureBid</div>
              <h1>Account Suspended</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>We regret to inform you that your SecureBid account has been <strong>suspended</strong>.</p>
              
              <div class="status-badge">🚫 Account Banned</div>
              
              ${banReason ? `
                <div class="reason-box">
                  <h3>📝 Reason for Suspension:</h3>
                  <p><strong>${banReason}</strong></p>
                </div>
              ` : ''}

              <div class="warning">
                <h3>⚠️ Important Information</h3>
                <ul>
                  <li>You can no longer access your account</li>
                  <li>You cannot create new accounts with this email</li>
                  <li>All your listings and bids have been suspended</li>
                </ul>
              </div>

              <div class="info-box">
                <h3>📧 Need to Appeal?</h3>
                <p>If you believe this suspension was made in error, please contact our support team:</p>
                <p><strong>Email:</strong> support@securebid.com</p>
                <p><strong>Reference:</strong> Account: ${userEmail}</p>
                <p>Include your full name and explain why you're appealing the suspension.</p>
              </div>

              <p><strong>Note:</strong> Attempting to create new accounts or circumvent this ban may result in permanent suspension and legal action.</p>

              <div class="footer">
                <p>SecureBid Support Team</p>
                <p>&copy; 2026 SecureBid. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Ban email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending ban email:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send registration rejection email
 */
export async function sendRejectionEmail(userEmail, userName, rejectionReason) {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"SecureBid" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '❌ Registration Update - SecureBid',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .logo { font-size: 32px; font-weight: bold; margin-bottom: 10px; }
            .status-badge { background: #ef4444; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin: 20px 0; }
            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444; }
            .reason-box { background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .button { background: #667eea; color: white; padding: 14px 40px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🔨 SecureBid</div>
              <h1>Registration Update</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Thank you for your interest in SecureBid. After careful review, we regret to inform you that we are unable to approve your registration at this time.</p>
              
              <div class="status-badge">❌ Registration Not Approved</div>
              
              ${rejectionReason ? `
                <div class="reason-box">
                  <h3>📝 Reason for Rejection:</h3>
                  <p>${rejectionReason}</p>
                </div>
              ` : ''}

              <div class="info-box">
                <h3>🔄 What You Can Do</h3>
                <ul>
                  <li>Review the rejection reason above (if provided)</li>
                  <li>Ensure your government ID is clear and valid</li>
                  <li>Verify all registration information is accurate</li>
                  <li>You may register again with corrected information</li>
                </ul>
              </div>

              <div style="text-align: center;">
                <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/register" class="button">Register Again</a>
              </div>

              <p><strong>Need Help?</strong> If you believe this is an error or have questions, please contact our support team at support@securebid.com</p>

              <div class="footer">
                <p>We're here to help: support@securebid.com</p>
                <p>&copy; 2026 SecureBid. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Rejection email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending rejection email:', error);
    return { success: false, error: error.message };
  }
}