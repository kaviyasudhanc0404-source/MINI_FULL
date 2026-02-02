import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let emailTransporter: any = null;

// Initialize email transporter
const setupEmailTransporter = async () => {
  if (!env.emailHost || !env.emailPort || !env.emailUser || !env.emailPass) {
    console.error('Email service not configured. Please set EMAIL_HOST, EMAIL_PORT, EMAIL_SECURE, EMAIL_USER, EMAIL_PASS in .env');
    return null;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.emailUser,
        pass: env.emailPass
      }
    });

    try {
      await transporter.verify();
      console.log('✅ Email service initialized successfully');
    } catch (verifyErr: any) {
      console.warn('⚠️  Email service verify failed, proceeding anyway:', verifyErr?.message || verifyErr);
    }
    
    return transporter;
  } catch (error) {
    console.error('❌ Email service setup failed:', error);
    return null;
  }
};

// Initialize transporter on module load
(async () => {
  emailTransporter = await setupEmailTransporter();
})();

interface NotificationEmailOptions {
  to: string;
  recipientName: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
}

export const sendNotificationEmail = async (options: NotificationEmailOptions): Promise<boolean> => {
  if (!emailTransporter) {
    console.warn('Email transporter not initialized, attempting to set up...');
    emailTransporter = await setupEmailTransporter();
    if (!emailTransporter) {
      console.error('Failed to send email: transporter not available');
      return false;
    }
  }

  const { to, recipientName, title, message, type } = options;

  // Determine email styling based on notification type
  const typeColors = {
    info: { bg: '#EFF6FF', border: '#3B82F6', icon: 'ℹ️' },
    warning: { bg: '#FFFBEB', border: '#F59E0B', icon: '⚠️' },
    alert: { bg: '#FEF2F2', border: '#EF4444', icon: '🚨' },
    success: { bg: '#F0FDF4', border: '#10B981', icon: '✅' }
  };

  const colors = typeColors[type] || typeColors.info;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 30px 20px;
          text-align: center;
          color: white;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }
        .notification-badge {
          display: inline-block;
          background: ${colors.bg};
          border-left: 4px solid ${colors.border};
          padding: 20px;
          margin: 30px 20px;
          border-radius: 8px;
        }
        .notification-title {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 10px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .notification-message {
          color: #4b5563;
          font-size: 16px;
          margin: 0;
          white-space: pre-wrap;
        }
        .greeting {
          padding: 0 20px;
          color: #6b7280;
          font-size: 16px;
        }
        .footer {
          background: #f9fafb;
          padding: 20px;
          text-align: center;
          color: #6b7280;
          font-size: 14px;
          border-top: 1px solid #e5e7eb;
        }
        .footer a {
          color: #667eea;
          text-decoration: none;
        }
        .button {
          display: inline-block;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 12px 30px;
          margin: 20px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏥 CareAI Notification</h1>
        </div>
        
        <div class="greeting">
          <p>Hello <strong>${recipientName}</strong>,</p>
          <p>You have received a new notification from CareAI Healthcare Management System:</p>
        </div>

        <div class="notification-badge">
          <div class="notification-title">
            <span>${colors.icon}</span>
            <span>${title}</span>
          </div>
          <p class="notification-message">${message}</p>
        </div>

        <div style="text-align: center; padding: 20px;">
          <a href="${env.frontendUrl || 'http://localhost:5173'}" class="button">
            View in Dashboard
          </a>
        </div>

        <div class="footer">
          <p>This is an automated notification from CareAI Healthcare Management System.</p>
          <p>If you have any questions, please contact our support team.</p>
          <p style="margin-top: 15px;">
            <a href="${env.frontendUrl || 'http://localhost:5173'}">Visit CareAI</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await emailTransporter.sendMail({
      from: `"CareAI Notifications" <${env.emailUser}>`,
      to,
      subject: `[CareAI] ${title}`,
      text: `${title}\n\n${message}\n\nThis is a notification from CareAI Healthcare Management System.`,
      html: htmlContent
    });

    console.log(`✅ Notification email sent to ${to}`);
    return true;
  } catch (error: any) {
    console.error(`❌ Failed to send notification email to ${to}:`, error?.message || error);
    return false;
  }
};

export const sendBulkNotificationEmails = async (
  recipients: { email: string; name: string }[],
  title: string,
  message: string,
  type: 'info' | 'warning' | 'alert' | 'success'
): Promise<{ success: number; failed: number }> => {
  let success = 0;
  let failed = 0;

  for (const recipient of recipients) {
    const result = await sendNotificationEmail({
      to: recipient.email,
      recipientName: recipient.name,
      title,
      message,
      type
    });

    if (result) {
      success++;
    } else {
      failed++;
    }

    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return { success, failed };
};
