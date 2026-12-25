
const nodemailer = require('nodemailer');

// Create Gmail SMTP transporter
const createTransporter = () => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    throw new Error('SMTP configuration is missing');
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
};

// Reuse transporter
let transporter = null;

const getTransporter = async () => {
  if (!transporter) {
    transporter = createTransporter();
  }

  return transporter;
};

// Escape dynamic values used in HTML emails
const escapeHtml = (value) => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

// Get sender address
const getSender = () => {
  return process.env.FROM_EMAIL ||
    `Campus Connect <${process.env.SMTP_USER}>`;
};

// Send email with OTP
const sendOTPEmail = async (
  email,
  otp,
  type = 'verification'
) => {
  const isPasswordReset = type === 'password_reset';

  const subject = isPasswordReset
    ? 'Password Reset OTP - Campus Connect'
    : 'Email Verification OTP - Campus Connect';

  const purpose = isPasswordReset
    ? 'password reset'
    : 'email verification';

  const html = `
    <div style="font-family: Arial, sans-serif;
                max-width: 600px; margin: 0 auto;">

      <h2 style="color: #4F46E5;">
        Campus Connect
      </h2>

      <p>Hello,</p>

      <p>Your OTP for ${purpose} is:</p>

      <div style="background: #F3F4F6;
                  padding: 20px;
                  text-align: center;
                  margin: 20px 0;">

        <h1 style="color: #4F46E5;
                   font-size: 36px;
                   letter-spacing: 8px;
                   margin: 0;">
          ${escapeHtml(otp)}
        </h1>

      </div>

      <p>This OTP will expire in 5 minutes.</p>

      <p>Do not share this OTP with anyone.</p>

      <p>
        If you didn't request this,
        please ignore this email.
      </p>

      <hr style="border: none;
                 border-top: 1px solid #E5E7EB;
                 margin: 20px 0;">

      <p style="color: #6B7280; font-size: 12px;">
        This is an automated email from Campus Connect -
        University Events and Club Management Platform.
      </p>

    </div>
  `;

  const text =
    `Your Campus Connect OTP is: ${otp}. ` +
    `This OTP will expire in 5 minutes. ` +
    `Do not share this OTP with anyone.`;

  try {
    const transport = await getTransporter();

    const info = await transport.sendMail({
      from: getSender(),
      to: email,
      subject,
      text,
      html
    });

    console.log('OTP email sent successfully');

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error(
      'OTP email delivery failed:',
      error.code || error.name
    );

    return {
      success: false,
      error: 'Unable to send OTP email'
    };
  }
};

// Send account approval notification
const sendApprovalEmail = async (
  email,
  name,
  status,
  role
) => {
  const safeName = escapeHtml(name);
  const safeRole = escapeHtml(role);
  const safeStatus = escapeHtml(status);

  const frontendUrl =
    process.env.FRONTEND_URL || 'http://localhost:5173';

  const loginUrl = escapeHtml(
    `${frontendUrl.replace(/\/+$/, '')}/login`
  );

  const subject = status === 'approved'
    ? 'Account Approved - Campus Connect'
    : 'Account Update - Campus Connect';

  const html = status === 'approved'
    ? `
      <div style="font-family: Arial, sans-serif;
                  max-width: 600px; margin: 0 auto;">

        <h2 style="color: #10B981;">
          Account Approved!
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          Your ${safeRole} account has been
          <strong>approved</strong>
          by the administrator.
        </p>

        <p>
          You can now log in and start using Campus Connect.
        </p>

        <a href="${loginUrl}"
           style="display: inline-block;
                  background: #4F46E5;
                  color: white;
                  padding: 12px 24px;
                  text-decoration: none;
                  border-radius: 6px;
                  margin: 20px 0;">
          Login Now
        </a>

      </div>
    `
    : `
      <div style="font-family: Arial, sans-serif;
                  max-width: 600px; margin: 0 auto;">

        <h2 style="color: #EF4444;">
          Account Status Update
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          Your ${safeRole} account status is
          <strong>${safeStatus}</strong>.
        </p>

        <p>
          If you have any questions,
          please contact the administrator.
        </p>

      </div>
    `;

  try {
    const transport = await getTransporter();

    const info = await transport.sendMail({
      from: getSender(),
      to: email,
      subject,
      html
    });

    console.log('Account status email sent successfully');

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error(
      'Approval email delivery failed:',
      error.code || error.name
    );

    return {
      success: false,
      error: 'Unable to send account status email'
    };
  }
};

// Send event notification
const sendEventEmail = async (
  email,
  name,
  eventTitle,
  type = 'registration'
) => {
  const safeName = escapeHtml(name);
  const safeEventTitle = escapeHtml(eventTitle);

  const subjects = {
    registration: 'Event Registration Confirmed - Campus Connect',
    reminder: 'Event Reminder - Campus Connect',
    cancellation: 'Event Cancelled - Campus Connect'
  };

  const templates = {
    registration: `
      <div style="font-family: Arial, sans-serif;
                  max-width: 600px; margin: 0 auto;">

        <h2 style="color: #4F46E5;">
          Registration Confirmed!
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          You have successfully registered for
          <strong>${safeEventTitle}</strong>.
        </p>

        <p>
          Your QR ticket is available in your dashboard.
        </p>

        <p>Thank you for using Campus Connect!</p>

      </div>
    `,

    reminder: `
      <div style="font-family: Arial, sans-serif;
                  max-width: 600px; margin: 0 auto;">

        <h2 style="color: #F59E0B;">
          Event Reminder
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          This is a reminder for
          <strong>${safeEventTitle}</strong>
          happening soon.
        </p>

        <p>Don't forget to bring your QR ticket!</p>

      </div>
    `,

    cancellation: `
      <div style="font-family: Arial, sans-serif;
                  max-width: 600px; margin: 0 auto;">

        <h2 style="color: #EF4444;">
          Event Cancelled
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          We regret to inform you that
          <strong>${safeEventTitle}</strong>
          has been cancelled.
        </p>

        <p>
          Please check your registration and refund
          status in your dashboard.
        </p>

      </div>
    `
  };

  // Validate notification type
  if (!Object.prototype.hasOwnProperty.call(subjects, type)) {
    return {
      success: false,
      error: 'Invalid event notification type'
    };
  }

  try {
    const transport = await getTransporter();

    const info = await transport.sendMail({
      from: getSender(),
      to: email,
      subject: subjects[type],
      html: templates[type]
    });

    console.log('Event notification sent successfully');

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error(
      'Event email delivery failed:',
      error.code || error.name
    );

    return {
      success: false,
      error: 'Unable to send event notification'
    };
  }
};

module.exports = {
  sendOTPEmail,
  sendApprovalEmail,
  sendEventEmail
};
