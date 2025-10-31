const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  if (process.env.NODE_ENV === 'development') {
    // For development, log to console
    return null;
  }

  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email utility
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    
    if (!transporter) {
      // Development fallback - log to console
      console.log('\n=== EMAIL NOTIFICATION ===');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${html.replace(/<[^>]*>/g, '')}`);
      console.log('========================\n');
      return { success: true, message: 'Email logged to console (development mode)' };
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}: ${result.messageId}`);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('Email sending failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Email templates
const getLeaveSubmittedTemplate = (leave, employee) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #555; }
        .status { padding: 5px 10px; border-radius: 4px; display: inline-block; }
        .status-pending { background: #fff3cd; color: #856404; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>🏢 Leave Request Submitted</h2>
        </div>
        <div class="content">
          <p>Hello,</p>
          <p>A new leave request has been submitted:</p>
          
          <div class="info-row">
            <span class="label">Employee:</span> ${employee.name} (${employee.email})
          </div>
          <div class="info-row">
            <span class="label">Department:</span> ${employee.department}
          </div>
          <div class="info-row">
            <span class="label">Leave Type:</span> ${leave.leaveType}
          </div>
          <div class="info-row">
            <span class="label">Start Date:</span> ${new Date(leave.startDate).toLocaleDateString()}
          </div>
          <div class="info-row">
            <span class="label">End Date:</span> ${new Date(leave.endDate).toLocaleDateString()}
          </div>
          <div class="info-row">
            <span class="label">Duration:</span> ${Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1} days
          </div>
          <div class="info-row">
            <span class="label">Status:</span> <span class="status status-pending">Pending</span>
          </div>
          <div class="info-row">
            <span class="label">Reason:</span> ${leave.reason}
          </div>
          
          <p>Please review and take appropriate action.</p>
          <p>Best regards,<br>HR Leave Tracker System</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getLeaveStatusUpdateTemplate = (leave, employee, status) => {
  const statusColor = status === 'Approved' ? '#28a745' : '#dc3545';
  const statusBg = status === 'Approved' ? '#d4edda' : '#f8d7da';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #555; }
        .status { padding: 5px 10px; border-radius: 4px; display: inline-block; color: ${statusColor}; background: ${statusBg}; }
        .highlight { background: ${statusBg}; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid ${statusColor}; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>📋 Leave Request ${status}</h2>
        </div>
        <div class="content">
          <p>Hello ${employee.name},</p>
          
          <div class="highlight">
            <strong>Your leave request has been ${status.toLowerCase()}.</strong>
          </div>
          
          <p><strong>Leave Details:</strong></p>
          <div class="info-row">
            <span class="label">Leave Type:</span> ${leave.leaveType}
          </div>
          <div class="info-row">
            <span class="label">Start Date:</span> ${new Date(leave.startDate).toLocaleDateString()}
          </div>
          <div class="info-row">
            <span class="label">End Date:</span> ${new Date(leave.endDate).toLocaleDateString()}
          </div>
          <div class="info-row">
            <span class="label">Duration:</span> ${Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1} days
          </div>
          <div class="info-row">
            <span class="label">Status:</span> <span class="status">${status}</span>
          </div>
          <div class="info-row">
            <span class="label">Reason:</span> ${leave.reason}
          </div>
          
          ${status === 'Approved' ? 
            '<p>🎉 Enjoy your time off!</p>' : 
            '<p>If you have any questions about this decision, please contact HR.</p>'
          }
          
          <p>Best regards,<br>HR Leave Tracker System</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
  sendEmail,
  getLeaveSubmittedTemplate,
  getLeaveStatusUpdateTemplate
};