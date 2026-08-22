const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { parseClientInfo } = require('./utils/userAgentParser');
const { checkMobileAccessWindow } = require('./utils/timeGuard');
const {
  sendLoginOtpEmail,
  sendLanguageSwitchOtpEmail,
  sendPasswordResetEmail,
  getSmtpStatus
} = require('./utils/mailer');
const {
  findUserByEmail,
  createUser,
  updateUserPassword,
  updateUserLanguage,
  recordLoginEvent,
  getLoginHistory,
  getSecurityStats
} = require('./data/database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory OTP session stores (ephemeral with expiration)
const loginOtpStore = new Map();     // loginRequestId -> { otp, email, clientInfo, expiresAt, attempts }
const languageOtpStore = new Map();  // switchRequestId -> { otp, email, targetLang, expiresAt, attempts }
const resetTokenStore = new Map();   // resetRequestId -> { otp, email, expiresAt, attempts }
const activeSessions = new Map();    // token -> userEmail

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken() {
  return 'SESS-' + Date.now() + '-' + Math.random().toString(36).substring(2, 12);
}

// ── 1. System Health & Client Detection Endpoint ───────────────────────────────
app.get('/api/health', (req, res) => {
  const smtp = getSmtpStatus();
  res.json({
    status: 'online',
    service: 'Global Sentinel Backend',
    isRealSmtp: smtp.isRealSmtp,
    senderEmail: smtp.senderEmail,
    etherealUser: smtp.etherealUser,
    serverTime: new Date().toISOString()
  });
});

app.get('/api/security/detect-client', (req, res) => {
  const clientInfo = parseClientInfo(req);
  const mobileWindow = checkMobileAccessWindow(req);
  res.json({
    success: true,
    clientInfo,
    mobileWindow,
    serverTime: new Date().toISOString()
  });
});

// ── 2. User Registration ───────────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, mobile = '', preferredLanguage = 'en' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, Email, and Password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists. Please log in.' });
    }

    const clientInfo = parseClientInfo(req);

    const newUser = createUser({
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      mobile: mobile.trim(),
      preferredLanguage
    });

    const token = generateToken();
    activeSessions.set(token, normalizedEmail);

    // Record registration in history
    recordLoginEvent({
      userEmail: normalizedEmail,
      browser: clientInfo.browser,
      os: clientInfo.os,
      deviceCategory: clientInfo.deviceCategory,
      ipAddress: clientInfo.ip,
      status: 'SUCCESS_REGISTRATION',
      reason: `Account created & initial session initiated from ${clientInfo.browser}`
    });

    console.log(`[REGISTER] User ${newUser.email} created on ${clientInfo.browser} (${clientInfo.deviceCategory})`);

    res.json({
      success: true,
      token,
      user: {
        name: newUser.name,
        email: newUser.email,
        mobile: newUser.mobile,
        preferredLanguage: newUser.preferredLanguage,
        createdAt: newUser.createdAt
      },
      clientInfo,
      message: 'Account successfully registered!'
    });
  } catch (err) {
    console.error('[REGISTER ERROR]', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to register account.' });
  }
});

// ── 3. User Login with Environment-Based Authentication ───────────────────────
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clientInfo = parseClientInfo(req);
    const user = findUserByEmail(normalizedEmail);

    // ── Credential Validation ──
    if (!user || user.password !== password) {
      recordLoginEvent({
        userEmail: normalizedEmail,
        browser: clientInfo.browser,
        os: clientInfo.os,
        deviceCategory: clientInfo.deviceCategory,
        ipAddress: clientInfo.ip,
        status: 'FAILED_PASSWORD',
        reason: 'Failed login attempt: Invalid email or password'
      });

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    // ── Mobile Device Time-Window Constraint (10:00 AM – 1:00 PM) ──
    if (clientInfo.deviceCategory === 'mobile') {
      const windowCheck = checkMobileAccessWindow(req);

      if (!windowCheck.isWithinWindow) {
        recordLoginEvent({
          userEmail: normalizedEmail,
          browser: clientInfo.browser,
          os: clientInfo.os,
          deviceCategory: clientInfo.deviceCategory,
          ipAddress: clientInfo.ip,
          status: 'BLOCKED_MOBILE_TIME',
          reason: `Access Blocked: Mobile login attempted at ${windowCheck.currentTime} (Allowed only between 10:00 AM and 1:00 PM)`
        });

        console.log(`⛔ [MOBILE BLOCKED] User ${normalizedEmail} blocked at ${windowCheck.currentTime} (Outside 10:00 AM - 1:00 PM)`);

        return res.status(403).json({
          success: false,
          isMobileBlocked: true,
          error: `Mobile Access Restricted: Mobile logins are strictly allowed between 10:00 AM and 1:00 PM only. Your attempt at ${windowCheck.currentTime} was blocked.`,
          clientInfo,
          windowCheck
        });
      }
    }

    // ── Browser-Specific Authentication Branching ──
    // Policy A: Microsoft Browser (Edge / IE) -> Direct login without OTP
    if (clientInfo.isMicrosoft) {
      const token = generateToken();
      activeSessions.set(token, normalizedEmail);

      recordLoginEvent({
        userEmail: normalizedEmail,
        browser: clientInfo.browser,
        os: clientInfo.os,
        deviceCategory: clientInfo.deviceCategory,
        ipAddress: clientInfo.ip,
        status: 'SUCCESS_MICROSOFT_DIRECT',
        reason: 'Direct login granted (Microsoft browser security policy)'
      });

      console.log(`✅ [MICROSOFT DIRECT LOGIN] ${normalizedEmail} via ${clientInfo.browser}`);

      return res.json({
        success: true,
        requireOtp: false,
        token,
        user: {
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          preferredLanguage: user.preferredLanguage,
          createdAt: user.createdAt
        },
        clientInfo,
        message: 'Welcome! Microsoft browser verified - Direct password login granted.'
      });
    }

    // Policy B: Google Chrome -> Requires 2FA OTP sent to registered email inbox
    if (clientInfo.isChrome) {
      const otp = generateOtp();
      const loginRequestId = 'LOGREQ-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

      loginOtpStore.set(loginRequestId, {
        otp,
        email: normalizedEmail,
        clientInfo,
        expiresAt,
        attempts: 0
      });

      recordLoginEvent({
        userEmail: normalizedEmail,
        browser: clientInfo.browser,
        os: clientInfo.os,
        deviceCategory: clientInfo.deviceCategory,
        ipAddress: clientInfo.ip,
        status: 'CHROME_OTP_PENDING',
        reason: 'Google Chrome 2FA required: One-Time Password sent to registered email'
      });

      // Dispatch Email OTP
      const mailResult = await sendLoginOtpEmail({
        email: normalizedEmail,
        otp,
        clientInfo
      });

      console.log(`🔐 [CHROME 2FA REQUIRED] OTP sent to ${normalizedEmail} for ${clientInfo.browser}`);

      return res.json({
        success: true,
        requireOtp: true,
        loginRequestId,
        email: normalizedEmail,
        clientInfo,
        previewUrl: mailResult.previewUrl,
        isRealSmtp: mailResult.isRealSmtp,
        message: `Google Chrome detected. A 6-digit verification code has been dispatched to your email inbox.`
      });
    }

    // Policy C: Other standard desktop browsers (Firefox / Safari / Opera)
    const token = generateToken();
    activeSessions.set(token, normalizedEmail);

    recordLoginEvent({
      userEmail: normalizedEmail,
      browser: clientInfo.browser,
      os: clientInfo.os,
      deviceCategory: clientInfo.deviceCategory,
      ipAddress: clientInfo.ip,
      status: 'SUCCESS_STANDARD',
      reason: `Standard browser login authorized (${clientInfo.browser})`
    });

    return res.json({
      success: true,
      requireOtp: false,
      token,
      user: {
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        preferredLanguage: user.preferredLanguage,
        createdAt: user.createdAt
      },
      clientInfo,
      message: 'Login successful!'
    });

  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    res.status(500).json({ success: false, error: 'Internal login error. Please try again.' });
  }
});

// ── 4. Verify Chrome 2FA Login OTP ───────────────────────────────────────────
app.post('/api/auth/verify-login-otp', (req, res) => {
  try {
    const { loginRequestId, otp } = req.body;

    if (!loginRequestId || !otp) {
      return res.status(400).json({ success: false, error: 'Login session ID and OTP code are required.' });
    }

    const session = loginOtpStore.get(loginRequestId);
    if (!session) {
      return res.status(400).json({ success: false, error: 'Invalid or expired login session. Please log in again.' });
    }

    if (Date.now() > session.expiresAt) {
      loginOtpStore.delete(loginRequestId);
      return res.status(400).json({ success: false, error: 'Verification code expired. Please log in again.' });
    }

    session.attempts += 1;

    if (session.otp.trim() !== otp.trim()) {
      if (session.attempts >= 4) {
        loginOtpStore.delete(loginRequestId);
        return res.status(400).json({ success: false, error: 'Maximum attempts exceeded. Please restart login.' });
      }
      return res.status(400).json({
        success: false,
        error: `Incorrect verification code. ${4 - session.attempts} attempts remaining.`
      });
    }

    // OTP Verified successfully!
    loginOtpStore.delete(loginRequestId);

    const user = findUserByEmail(session.email);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User account not found.' });
    }

    const token = generateToken();
    activeSessions.set(token, user.email);

    // Record verified login event
    recordLoginEvent({
      userEmail: user.email,
      browser: session.clientInfo.browser,
      os: session.clientInfo.os,
      deviceCategory: session.clientInfo.deviceCategory,
      ipAddress: session.clientInfo.ip,
      status: 'SUCCESS_CHROME_2FA',
      reason: 'Identity confirmed via Email OTP verification (Google Chrome 2FA)'
    });

    console.log(`✅ [CHROME 2FA VERIFIED] User ${user.email} logged in successfully.`);

    return res.json({
      success: true,
      token,
      user: {
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        preferredLanguage: user.preferredLanguage,
        createdAt: user.createdAt
      },
      clientInfo: session.clientInfo,
      message: 'Identity verified! Logged in successfully.'
    });

  } catch (err) {
    console.error('[VERIFY LOGIN OTP ERROR]', err);
    res.status(500).json({ success: false, error: 'Error verifying login code.' });
  }
});

// ── 5. User Login History & Security Analytics ────────────────────────────────
app.get('/api/auth/history', (req, res) => {
  try {
    const email = req.query.email;
    const limit = parseInt(req.query.limit || '50', 10);
    const history = getLoginHistory(email, limit);
    const stats = getSecurityStats(email);

    res.json({
      success: true,
      history,
      stats
    });
  } catch (err) {
    console.error('[HISTORY ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve login history.' });
  }
});

// ── 6. Request Language Switch Email OTP ──────────────────────────────────────
const LANGUAGE_NAMES = {
  en: 'English',
  es: 'Spanish (Español)',
  hi: 'Hindi (हिंदी)',
  fr: 'French (Français)',
  pt: 'Portuguese (Português)',
  zh: 'Chinese (中文)',
  de: 'German (Deutsch)',
  ar: 'Arabic (العربية)',
  ja: 'Japanese (日本語)',
  ru: 'Russian (Русский)'
};

app.post('/api/otp/request-switch', async (req, res) => {
  try {
    const { email, targetLang } = req.body;

    if (!email || !targetLang) {
      return res.status(400).json({ success: false, error: 'Registered user email and targetLang are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Registered user account not found.' });
    }

    const otp = generateOtp();
    const requestId = 'SWREQ-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

    languageOtpStore.set(requestId, {
      otp,
      email: normalizedEmail,
      targetLang,
      expiresAt,
      attempts: 0
    });

    const targetLangName = LANGUAGE_NAMES[targetLang] || targetLang.toUpperCase();

    const mailResult = await sendLanguageSwitchOtpEmail({
      email: normalizedEmail,
      otp,
      targetLangName
    });

    console.log(`🌐 [LANGUAGE SWITCH OTP SENT] To: ${normalizedEmail} for ${targetLangName}`);

    return res.json({
      success: true,
      requestId,
      email: normalizedEmail,
      targetLang,
      targetLangName,
      isRealSmtp: mailResult.isRealSmtp,
      previewUrl: mailResult.previewUrl,
      message: `A 6-digit confirmation code has been sent directly to ${normalizedEmail}.`
    });

  } catch (err) {
    console.error('[REQUEST LANGUAGE OTP ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to send language verification email.' });
  }
});

// ── 7. Verify Language Switch OTP ─────────────────────────────────────────────
app.post('/api/otp/verify-switch', (req, res) => {
  try {
    const { requestId, otp, targetLang } = req.body;

    if (!requestId || !otp) {
      return res.status(400).json({ success: false, error: 'requestId and OTP are required.' });
    }

    const record = languageOtpStore.get(requestId);
    if (!record) {
      return res.status(400).json({ success: false, error: 'Invalid or expired language update session. Please try again.' });
    }

    if (Date.now() > record.expiresAt) {
      languageOtpStore.delete(requestId);
      return res.status(400).json({ success: false, error: 'Verification code expired. Please request a new code.' });
    }

    record.attempts += 1;

    if (record.otp.trim() !== otp.trim()) {
      if (record.attempts >= 4) {
        languageOtpStore.delete(requestId);
        return res.status(400).json({ success: false, error: 'Maximum attempts reached. Please request a new code.' });
      }
      return res.status(400).json({
        success: false,
        error: `Incorrect verification code. ${4 - record.attempts} attempts remaining.`
      });
    }

    // Code matches!
    languageOtpStore.delete(requestId);
    const chosenLang = targetLang || record.targetLang;

    updateUserLanguage(record.email, chosenLang);

    console.log(`✅ [LANGUAGE SWITCH CONFIRMED] User ${record.email} updated language to ${chosenLang}`);

    return res.json({
      success: true,
      verified: true,
      email: record.email,
      targetLang: chosenLang,
      message: `Language successfully updated to ${(LANGUAGE_NAMES[chosenLang] || chosenLang).toUpperCase()}!`
    });

  } catch (err) {
    console.error('[VERIFY LANGUAGE OTP ERROR]', err);
    res.status(500).json({ success: false, error: 'Error during language verification.' });
  }
});

// ── 8. Forgot Password & Reset ────────────────────────────────────────────────
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'Email is required.' });

    const normalizedEmail = email.trim().toLowerCase();
    const user = findUserByEmail(normalizedEmail);

    if (user) {
      const otp = generateOtp();
      const requestId = 'RST-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 mins

      resetTokenStore.set(requestId, {
        email: normalizedEmail,
        otp,
        expiresAt,
        attempts: 0
      });

      const mailResult = await sendPasswordResetEmail({
        email: normalizedEmail,
        name: user.name,
        otp
      });

      return res.json({
        success: true,
        requestId,
        previewUrl: mailResult.previewUrl,
        message: `A password reset code has been sent to ${normalizedEmail}.`
      });
    } else {
      return res.json({
        success: true,
        requestId: null,
        message: 'If this email is registered, a password reset code has been dispatched.'
      });
    }
  } catch (err) {
    console.error('[FORGOT PASSWORD ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to process password reset.' });
  }
});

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
      return res.status(400).json({ success: false, error: 'Invalid or expired reset session.' });
    }

    if (Date.now() > record.expiresAt) {
      resetTokenStore.delete(requestId);
      return res.status(400).json({ success: false, error: 'Reset code expired. Please request a new one.' });
    }

    record.attempts += 1;
    if (record.otp.trim() !== otp.trim()) {
      if (record.attempts >= 4) {
        resetTokenStore.delete(requestId);
        return res.status(400).json({ success: false, error: 'Maximum attempts exceeded. Please try again.' });
      }
      return res.status(400).json({
        success: false,
        error: `Incorrect code. ${4 - record.attempts} attempts remaining.`
      });
    }

    const success = updateUserPassword(record.email, newPassword);
    resetTokenStore.delete(requestId);

    if (!success) {
      return res.status(404).json({ success: false, error: 'Account not found.' });
    }

    return res.json({
      success: true,
      message: 'Password successfully reset! You can now log in with your new password.'
    });

  } catch (err) {
    console.error('[RESET PASSWORD ERROR]', err);
    res.status(500).json({ success: false, error: 'Failed to reset password.' });
  }
});

app.listen(PORT, () => {
  const smtp = getSmtpStatus();
  console.log(`====================================================`);
  console.log(`🚀 GlobalAuth Sentinel Server running on http://localhost:${PORT}`);
  console.log(`📧 Mailer Status: ${smtp.isRealSmtp ? 'REAL GMAIL / SMTP INBOX ACTIVE (' + smtp.senderEmail + ')' : 'ETHEREAL TEST SMTP'}`);
  console.log(`🛡️ Mobile Time Restriction: 10:00 AM - 1:00 PM Active`);
  console.log(`🌐 Chrome 2FA & Microsoft Direct Login Policies Active`);
  console.log(`====================================================`);
});
