const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory User Database
const usersDb = new Map();

// Seed default demo user
usersDb.set("alex.morgan@globalportal.io", {
  name: "Alex Morgan",
  email: "alex.morgan@globalportal.io",
  password: "password123",
  mobile: "+1 (555) 019-2834",
  createdAt: new Date().toISOString()
});

const activeSessions = new Map();
const otpStore = new Map();
const resetTokenStore = new Map(); // { token -> { email, expiresAt } }

let mailTransporter = null;
let isRealSmtp = false;

// Initialize Nodemailer Transporter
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
      console.log(`[SMTP] Initialized Gmail SMTP for ${process.env.GMAIL_USER} (Real Inbox Delivery Active)`);
    } else if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      mailTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      isRealSmtp = true;
      console.log(`[SMTP] Initialized Custom SMTP Server (${process.env.SMTP_HOST})`);
    } else {
      const testAccount = await nodemailer.createTestAccount();
      mailTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      isRealSmtp = false;
      console.log(`[SMTP] Test Mode Active (Ethereal Mailer)`);
    }
  } catch (err) {
    console.warn('[SMTP INIT WARNING]', err.message);
  }
}

initMailer();

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    isRealSmtp,
    smtpUser: process.env.GMAIL_USER || process.env.SMTP_USER || 'Ethereal Test Account',
    usersCount: usersDb.size,
    timestamp: new Date().toISOString()
  });
});

// User Registration Endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, mobile = '' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, Email, and Password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (usersDb.has(normalizedEmail)) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists. Please log in.' });
    }

    const newUser = {
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      mobile: mobile.trim() || '+1 (555) 019-2834',
      createdAt: new Date().toISOString()
    };

    usersDb.set(normalizedEmail, newUser);

    const token = 'SESS-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    activeSessions.set(token, normalizedEmail);

    console.log(`[USER REGISTERED] Name: ${newUser.name} | Email: ${newUser.email}`);

    res.json({
      success: true,
      token,
      user: {
        name: newUser.name,
        email: newUser.email,
        mobile: newUser.mobile
      },
      message: 'Account registered successfully!'
    });

  } catch (err) {
    console.error('[REGISTER ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to register account.' });
  }
});

// User Login Endpoint
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = usersDb.get(normalizedEmail);

    if (!user || user.password !== password) {
      return res.status(400).json({ success: false, error: 'Invalid email or password.' });
    }

    const token = 'SESS-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    activeSessions.set(token, normalizedEmail);

    console.log(`[USER LOGIN] Email: ${user.email}`);

    res.json({
      success: true,
      token,
      user: {
        name: user.name,
        email: user.email,
        mobile: user.mobile
      },
      message: 'Logged in successfully!'
    });

  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    res.status(500).json({ success: false, error: 'Login failed.' });
  }
});

// Request Language Switch Email OTP Endpoint
app.post('/api/otp/request-switch', async (req, res) => {
  try {
    const { email, targetLang } = req.body;

    if (!email || !targetLang) {
      return res.status(400).json({ success: false, error: 'Registered user email and targetLang are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const otp = generateOtp();
    const requestId = 'REQ-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins TTL

    otpStore.set(requestId, {
      otp,
      email: normalizedEmail,
      targetLang,
      expiresAt,
      attempts: 0
    });

    let previewUrl = null;

    const langNames = {
      en: 'English',
      es: 'Spanish (Español)',
      hi: 'Hindi (हिंदी)',
      pt: 'Portuguese (Português)',
      zh: 'Chinese (中文)',
      fr: 'French (Français)'
    };
    const targetName = langNames[targetLang] || targetLang.toUpperCase();
    const senderEmail = process.env.GMAIL_USER || 'no-reply@globalportal.io';

    const mailOptions = {
      from: `"GlobalAuth Portal Security" <${senderEmail}>`,
      replyTo: senderEmail,
      to: normalizedEmail,
      subject: `Your Verification Code: ${otp} - GlobalAuth Portal (${targetName})`,
      text: `Hello,\n\nYour 6-digit verification code to switch the website language to ${targetName} is: ${otp}\n\nThis code expires in 5 minutes. Do not share this code with anyone.`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 28px; border-radius: 14px; max-width: 540px; margin: auto; border: 1px solid #334155;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #6366f1; margin: 0;">🌐 GlobalAuth Portal</h2>
            <p style="color: #94a3b8; font-size: 14px;">Security Verification Request</p>
          </div>
          <div style="background: #1e293b; padding: 24px; border-radius: 10px; text-align: center; border: 1px solid #475569;">
            <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 15px;">Hello,</p>
            <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5;">
              You requested to switch the website language to <strong>${targetName}</strong>. Use the 6-digit verification code below to authorize the change:
            </p>
            <div style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #38bdf8; background: #0f172a; padding: 16px 24px; border-radius: 8px; display: inline-block; margin: 20px 0; border: 1px dashed #38bdf8;">
              ${otp}
            </div>
            <p style="color: #94a3b8; font-size: 13px; margin: 10px 0 0 0;">
              This code is valid for 5 minutes. If you did not request this language switch, please ignore this email.
            </p>
          </div>
          <div style="text-align: center; margin-top: 24px; color: #64748b; font-size: 12px;">
            © 2026 GlobalAuth Security Subsystem. Sent to ${normalizedEmail}
          </div>
        </div>
      `
    };

    if (mailTransporter) {
      try {
        const info = await mailTransporter.sendMail(mailOptions);
        if (!isRealSmtp) {
          previewUrl = nodemailer.getTestMessageUrl(info);
        }
        console.log(`====================================================`);
        console.log(`✉️ [EMAIL OTP DISPATCH SUCCESS]`);
        console.log(`   - Sender: ${senderEmail}`);
        console.log(`   - Recipient To: ${normalizedEmail}`);
        console.log(`   - Target Language: ${targetName}`);
        console.log(`   - Secret OTP Code: ${otp}`);
        console.log(`   - SMTP Accepted: ${JSON.stringify(info.accepted)}`);
        if (previewUrl) console.log(`   - Ethereal Web Inbox Link: ${previewUrl}`);
        console.log(`====================================================`);
      } catch (sendErr) {
        console.error(`❌ [EMAIL SEND FAILED for ${normalizedEmail}]`, sendErr.message);
        return res.status(500).json({
          success: false,
          error: `Failed to deliver email to ${normalizedEmail}. Error: ${sendErr.message}`
        });
      }
    }

    return res.json({
      success: true,
      requestId,
      email: normalizedEmail,
      targetLang,
      isRealSmtp,
      previewUrl,
      message: `A 6-digit OTP code has been sent directly to ${normalizedEmail}.`
    });

  } catch (err) {
    console.error('[REQUEST OTP ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to send verification email.' });
  }
});

// Verify OTP Endpoint
app.post('/api/otp/verify-switch', (req, res) => {
  try {
    const { requestId, otp, targetLang } = req.body;

    if (!requestId || !otp) {
      return res.status(400).json({ success: false, error: 'requestId and OTP code are required.' });
    }

    const record = otpStore.get(requestId);

    if (!record) {
      return res.status(400).json({ success: false, error: 'Invalid or expired verification session. Please request a new code.' });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(requestId);
      return res.status(400).json({ success: false, error: 'The verification code has expired. Please request a new code.' });
    }

    record.attempts += 1;

    if (record.otp.trim() !== otp.trim()) {
      if (record.attempts >= 4) {
        otpStore.delete(requestId);
        return res.status(400).json({ success: false, error: 'Maximum attempts reached. Verification session terminated.' });
      }
      return res.status(400).json({ success: false, error: `Incorrect verification code. ${4 - record.attempts} attempts remaining.` });
    }

    otpStore.delete(requestId);
    console.log(`✅ [OTP VERIFIED MATCH] Language switch to '${record.targetLang}' confirmed for ${record.email}`);

    return res.json({
      success: true,
      verified: true,
      email: record.email,
      targetLang: record.targetLang,
      timestamp: new Date().toISOString(),
      message: `OTP verified! Switched to ${record.targetLang.toUpperCase()}.`
    });

  } catch (err) {
    console.error('[VERIFY OTP ERROR]', err);
    res.status(500).json({ success: false, error: 'Error during OTP verification.' });
  }
});

// ── Forgot Password: Send reset OTP to user's registered email ──────────────
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'Email is required.' });

    const normalizedEmail = email.trim().toLowerCase();
    const user = usersDb.get(normalizedEmail);

    // Always respond success to prevent user-enumeration attacks,
    // but only actually send the email when the user exists.
    if (user) {
      const otp = generateOtp();
      const requestId = 'RST-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10-minute TTL

      resetTokenStore.set(requestId, { email: normalizedEmail, otp, expiresAt, attempts: 0 });

      const senderEmail = process.env.GMAIL_USER || 'no-reply@globalportal.io';
      const mailOptions = {
        from: `"GlobalAuth Portal Security" <${senderEmail}>`,
        replyTo: senderEmail,
        to: normalizedEmail,
        subject: `Password Reset Code: ${otp} – GlobalAuth Portal`,
        text: `Hello ${user.name},\n\nYour password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request a password reset, please ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 28px; border-radius: 14px; max-width: 540px; margin: auto; border: 1px solid #334155;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h2 style="color: #6366f1; margin: 0;">🔑 GlobalAuth Portal</h2>
              <p style="color: #94a3b8; font-size: 14px;">Password Reset Request</p>
            </div>
            <div style="background: #1e293b; padding: 24px; border-radius: 10px; text-align: center; border: 1px solid #475569;">
              <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 15px;">Hello, <strong>${user.name}</strong></p>
              <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5;">
                We received a request to reset the password for your account.
                Use the 6-digit code below to proceed. It expires in <strong>10 minutes</strong>.
              </p>
              <div style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #f472b6; background: #0f172a; padding: 16px 24px; border-radius: 8px; display: inline-block; margin: 20px 0; border: 1px dashed #f472b6;">
                ${otp}
              </div>
              <p style="color: #94a3b8; font-size: 13px; margin: 10px 0 0 0;">
                If you did not request a password reset, you can safely ignore this email.
              </p>
            </div>
            <div style="text-align: center; margin-top: 24px; color: #64748b; font-size: 12px;">
              © 2026 GlobalAuth Security Subsystem. Sent to ${normalizedEmail}
            </div>
          </div>
        `
      };

      if (mailTransporter) {
        try {
          const info = await mailTransporter.sendMail(mailOptions);
          console.log(`🔑 [PASSWORD RESET OTP SENT] → ${normalizedEmail} | OTP: ${otp}`);
          if (!isRealSmtp) console.log('   Preview:', nodemailer.getTestMessageUrl(info));
        } catch (sendErr) {
          console.error('[RESET EMAIL SEND FAILED]', sendErr.message);
          return res.status(500).json({ success: false, error: 'Failed to send reset email. Please try again.' });
        }
      }

      return res.json({ success: true, requestId, message: `A reset code has been sent to ${normalizedEmail}.` });
    } else {
      // User not found – fake success to prevent enumeration
      return res.json({ success: true, requestId: null, message: `If this email is registered, a reset code has been sent.` });
    }
  } catch (err) {
    console.error('[FORGOT PASSWORD ERROR]', err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

// ── Reset Password: Verify OTP then update password ───────────────────────────
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { requestId, otp, newPassword } = req.body;

    if (!requestId || !otp || !newPassword) {
      return res.status(400).json({ success: false, error: 'requestId, OTP, and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
    }

    const record = resetTokenStore.get(requestId);
    if (!record) {
      return res.status(400).json({ success: false, error: 'Invalid or expired reset session. Please start over.' });
    }

    if (Date.now() > record.expiresAt) {
      resetTokenStore.delete(requestId);
      return res.status(400).json({ success: false, error: 'Reset code has expired. Please request a new one.' });
    }

    record.attempts += 1;
    if (record.otp.trim() !== otp.trim()) {
      if (record.attempts >= 4) {
        resetTokenStore.delete(requestId);
        return res.status(400).json({ success: false, error: 'Maximum attempts reached. Please request a new code.' });
      }
      return res.status(400).json({ success: false, error: `Incorrect code. ${4 - record.attempts} attempts remaining.` });
    }

    // Code is correct – update the password
    const user = usersDb.get(record.email);
    if (!user) {
      resetTokenStore.delete(requestId);
      return res.status(400).json({ success: false, error: 'Account not found.' });
    }

    user.password = newPassword;
    usersDb.set(record.email, user);
    resetTokenStore.delete(requestId);

    console.log(`✅ [PASSWORD RESET SUCCESS] Account: ${record.email}`);

    return res.json({ success: true, message: 'Password has been reset successfully. Please log in with your new password.' });
  } catch (err) {
    console.error('[RESET PASSWORD ERROR]', err);
    res.status(500).json({ success: false, error: 'Server error during password reset.' });
  }
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 GlobalAuth Server running on port ${PORT}`);
  console.log(`📧 SMTP Status: ${isRealSmtp ? 'REAL GMAIL / SMTP DELIVERY ACTIVE' : 'ETHEREAL TEST SMTP'}`);
  console.log(`====================================================`);
});
