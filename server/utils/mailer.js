const nodemailer = require('nodemailer');

let mailTransporter = null;
let isRealSmtp = false;
let etherealAccount = null;

async function initMailer() {
  try {
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASS) {
      mailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASS
        }
      });
      isRealSmtp = true;
      console.log(`[SMTP] Initialized Real Gmail SMTP for ${process.env.GMAIL_USER}`);
    } else if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      mailTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      isRealSmtp = true;
      console.log(`[SMTP] Initialized Custom SMTP Server (${process.env.SMTP_HOST})`);
    } else {
      etherealAccount = await nodemailer.createTestAccount();
      mailTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: etherealAccount.user,
          pass: etherealAccount.pass
        }
      });
      isRealSmtp = false;
      console.log(`[SMTP] Test Mode Active (Ethereal Mailer: ${etherealAccount.user})`);
    }
  } catch (err) {
    console.warn('[SMTP INIT WARNING]', err.message);
  }
}

initMailer();

function getSender() {
  return process.env.GMAIL_USER || process.env.SMTP_USER || 'security@globalportal.io';
}

/**
 * Send Chrome 2FA Login OTP Email
 */
async function sendLoginOtpEmail({ email, otp, clientInfo }) {
  const sender = getSender();
  const mailOptions = {
    from: `"Global Sentinel Security" <${sender}>`,
    to: email,
    subject: `🔐 Login Verification Code: ${otp} (Google Chrome 2FA)`,
    text: `Hello,\n\nA login attempt from Google Chrome was detected for your account.\n\nYour 6-digit verification code is: ${otp}\n\nDevice: ${clientInfo.deviceCategory.toUpperCase()} (${clientInfo.os})\nBrowser: ${clientInfo.browser}\nIP Address: ${clientInfo.ip}\n\nThis code expires in 5 minutes.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f8fafc; padding: 32px 20px; border-radius: 16px; max-width: 520px; margin: auto; border: 1px solid #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background: rgba(59, 130, 246, 0.15); border: 1px solid #3b82f6; padding: 10px 16px; border-radius: 100px; color: #60a5fa; font-weight: 600; font-size: 13px; margin-bottom: 12px;">
            🛡️ Chrome 2-Step Identity Verification
          </div>
          <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700;">Global Sentinel</h2>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 6px;">Adaptive Security Protocol</p>
        </div>

        <div style="background: #131d31; padding: 24px; border-radius: 12px; border: 1px solid #233554;">
          <p style="margin: 0 0 12px 0; color: #e2e8f0; font-size: 15px;">Hello,</p>
          <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5; margin: 0 0 16px 0;">
            A login attempt to your account was detected via <strong>Google Chrome</strong>. Under our adaptive environment policy, Chrome sessions require two-factor email verification.
          </p>

          <!-- OTP Box -->
          <div style="text-align: center; margin: 24px 0;">
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; display: block; margin-bottom: 8px;">Your One-Time Login Code</span>
            <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #38bdf8; background: #070d19; padding: 16px 28px; border-radius: 10px; display: inline-block; border: 1px solid #38bdf8; box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);">
              ${otp}
            </div>
            <p style="color: #f59e0b; font-size: 12px; margin-top: 8px;">⏱️ Valid for 5 minutes only</p>
          </div>

          <!-- Session Metadata Table -->
          <div style="background: #0b1120; border-radius: 8px; padding: 14px 18px; margin-top: 16px; border: 1px solid #1e293b; font-size: 12px; color: #94a3b8;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span>🌐 Browser:</span>
              <strong style="color: #e2e8f0;">${clientInfo.browser}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span>💻 Platform / OS:</span>
              <strong style="color: #e2e8f0;">${clientInfo.os} (${clientInfo.deviceCategory})</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>📍 Client IP:</span>
              <strong style="color: #38bdf8;">${clientInfo.ip}</strong>
            </div>
          </div>
        </div>

        <div style="text-align: center; margin-top: 24px; color: #64748b; font-size: 12px;">
          If you did not initiate this login attempt, please secure your password immediately.<br>
          © 2026 Global Sentinel Security Systems. Sent to ${email}
        </div>
      </div>
    `
  };

  let previewUrl = null;
  if (mailTransporter) {
    const info = await mailTransporter.sendMail(mailOptions);
    if (!isRealSmtp) {
      previewUrl = nodemailer.getTestMessageUrl(info);
    }
    console.log(`✉️ [CHROME LOGIN OTP DISPATCHED] To: ${email} | Code: ${otp} | Preview: ${previewUrl || 'Real Inbox'}`);
  }

  return { isRealSmtp, previewUrl };
}

/**
 * Send Language Switch Verification OTP Email
 */
async function sendLanguageSwitchOtpEmail({ email, otp, targetLangName }) {
  const sender = getSender();
  const mailOptions = {
    from: `"Global Sentinel Security" <${sender}>`,
    to: email,
    subject: `🌐 Language Switch Verification Code: ${otp} (${targetLangName})`,
    text: `Hello,\n\nYou requested to change your portal language to ${targetLangName}.\n\nYour 6-digit confirmation OTP is: ${otp}\n\nThis code expires in 5 minutes. Enter this code on the website to confirm your language update.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f8fafc; padding: 32px 20px; border-radius: 16px; max-width: 520px; margin: auto; border: 1px solid #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; padding: 10px 16px; border-radius: 100px; color: #34d399; font-weight: 600; font-size: 13px; margin-bottom: 12px;">
            🌍 Multilingual Language Authorization
          </div>
          <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700;">Global Sentinel</h2>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 6px;">Secure Language Change Request</p>
        </div>

        <div style="background: #131d31; padding: 24px; border-radius: 12px; border: 1px solid #233554;">
          <p style="margin: 0 0 12px 0; color: #e2e8f0; font-size: 15px;">Hello,</p>
          <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5; margin: 0 0 16px 0;">
            A request was initiated on your account to update the active portal language to <strong>${targetLangName}</strong>.
            Please use the 6-digit verification code below to authorize this change:
          </p>

          <!-- OTP Box -->
          <div style="text-align: center; margin: 24px 0;">
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; display: block; margin-bottom: 8px;">Language Authorization Code</span>
            <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #34d399; background: #070d19; padding: 16px 28px; border-radius: 10px; display: inline-block; border: 1px solid #34d399; box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);">
              ${otp}
            </div>
            <p style="color: #f59e0b; font-size: 12px; margin-top: 8px;">⏱️ Valid for 5 minutes only</p>
          </div>

          <p style="color: #94a3b8; font-size: 13px; line-height: 1.4; margin: 16px 0 0 0; text-align: center;">
            🔒 For security reasons, this code was delivered directly to your registered inbox and is never shown in the website interface.
          </p>
        </div>

        <div style="text-align: center; margin-top: 24px; color: #64748b; font-size: 12px;">
          If you did not request this language switch, no action is needed.<br>
          © 2026 Global Sentinel Security Systems. Sent to ${email}
        </div>
      </div>
    `
  };

  let previewUrl = null;
  if (mailTransporter) {
    const info = await mailTransporter.sendMail(mailOptions);
    if (!isRealSmtp) {
      previewUrl = nodemailer.getTestMessageUrl(info);
    }
    console.log(`✉️ [LANGUAGE OTP DISPATCHED] To: ${email} | Target: ${targetLangName} | Code: ${otp} | Preview: ${previewUrl || 'Real Inbox'}`);
  }

  return { isRealSmtp, previewUrl };
}

/**
 * Send Password Reset OTP Email
 */
async function sendPasswordResetEmail({ email, name, otp }) {
  const sender = getSender();
  const mailOptions = {
    from: `"Global Sentinel Security" <${sender}>`,
    to: email,
    subject: `🔑 Password Reset Code: ${otp} - Global Sentinel Portal`,
    text: `Hello ${name},\n\nYour password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request a password reset, please ignore this email.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f8fafc; padding: 32px 20px; border-radius: 16px; max-width: 520px; margin: auto; border: 1px solid #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background: rgba(244, 114, 182, 0.15); border: 1px solid #f472b6; padding: 10px 16px; border-radius: 100px; color: #f472b6; font-weight: 600; font-size: 13px; margin-bottom: 12px;">
            🔑 Password Recovery Service
          </div>
          <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700;">Global Sentinel Portal</h2>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 6px;">Account Recovery Request</p>
        </div>

        <div style="background: #131d31; padding: 24px; border-radius: 12px; border: 1px solid #233554;">
          <p style="margin: 0 0 12px 0; color: #e2e8f0; font-size: 15px;">Hello <strong>${name}</strong>,</p>
          <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5; margin: 0 0 16px 0;">
            We received a request to reset your password. Use the 6-digit recovery code below:
          </p>

          <!-- OTP Box -->
          <div style="text-align: center; margin: 24px 0;">
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; display: block; margin-bottom: 8px;">Password Reset Code</span>
            <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #f472b6; background: #070d19; padding: 16px 28px; border-radius: 10px; display: inline-block; border: 1px solid #f472b6; box-shadow: 0 0 20px rgba(244, 114, 182, 0.2);">
              ${otp}
            </div>
            <p style="color: #f59e0b; font-size: 12px; margin-top: 8px;">⏱️ Valid for 10 minutes</p>
          </div>
        </div>

        <div style="text-align: center; margin-top: 24px; color: #64748b; font-size: 12px;">
          If you did not request this password reset, please disregard this email.<br>
          © 2026 Global Sentinel Security Systems. Sent to ${email}
        </div>
      </div>
    `
  };

  let previewUrl = null;
  if (mailTransporter) {
    const info = await mailTransporter.sendMail(mailOptions);
    if (!isRealSmtp) {
      previewUrl = nodemailer.getTestMessageUrl(info);
    }
    console.log(`🔑 [RESET OTP DISPATCHED] To: ${email} | Code: ${otp} | Preview: ${previewUrl || 'Real Inbox'}`);
  }

  return { isRealSmtp, previewUrl };
}

function getSmtpStatus() {
  return {
    isRealSmtp,
    senderEmail: getSender(),
    etherealUser: etherealAccount ? etherealAccount.user : null
  };
}

module.exports = {
  sendLoginOtpEmail,
  sendLanguageSwitchOtpEmail,
  sendPasswordResetEmail,
  getSmtpStatus
};
