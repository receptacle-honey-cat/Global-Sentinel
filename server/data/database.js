const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');

// Default initial database state
const defaultDb = {
  users: [
    {
      name: "Alex Morgan",
      email: "alex.morgan@globalportal.io",
      password: "password123",
      mobile: "+1 (555) 019-2834",
      preferredLanguage: "en",
      createdAt: new Date().toISOString()
    }
  ],
  loginHistory: [
    {
      id: "LOG-INIT-001",
      userEmail: "alex.morgan@globalportal.io",
      browser: "Microsoft Edge 122.0",
      os: "Windows 11",
      deviceCategory: "desktop",
      ipAddress: "192.168.1.45",
      status: "SUCCESS_MICROSOFT_DIRECT",
      reason: "Direct login authorized (Microsoft Edge browser policy)",
      timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: "LOG-INIT-002",
      userEmail: "alex.morgan@globalportal.io",
      browser: "Google Chrome 124.0",
      os: "Windows 11",
      deviceCategory: "desktop",
      ipAddress: "192.168.1.45",
      status: "SUCCESS_CHROME_2FA",
      reason: "Identity verified via Email OTP (Google Chrome security policy)",
      timestamp: new Date(Date.now() - 3600000 * 12).toISOString()
    },
    {
      id: "LOG-INIT-003",
      userEmail: "alex.morgan@globalportal.io",
      browser: "Mobile Safari 17.2",
      os: "iOS 17.2",
      deviceCategory: "mobile",
      ipAddress: "103.21.144.92",
      status: "BLOCKED_MOBILE_TIME",
      reason: "Access Blocked: Mobile login attempted at 4:15 PM (Outside permitted 10:00 AM - 1:00 PM window)",
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
    }
  ]
};

function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), 'utf-8');
      return defaultDb;
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('[DB LOAD ERROR]', err.message);
    return defaultDb;
  }
}

function saveDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB SAVE ERROR]', err.message);
  }
}

// User methods
function findUserByEmail(email) {
  const db = loadDb();
  const normalized = email.trim().toLowerCase();
  return db.users.find(u => u.email.toLowerCase() === normalized) || null;
}

function createUser(userData) {
  const db = loadDb();
  const normalized = userData.email.trim().toLowerCase();
  const existing = db.users.find(u => u.email.toLowerCase() === normalized);
  if (existing) {
    throw new Error('User with this email already exists.');
  }

  const newUser = {
    name: userData.name.trim(),
    email: normalized,
    password: userData.password,
    mobile: userData.mobile || '+1 (555) 019-2834',
    preferredLanguage: userData.preferredLanguage || 'en',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDb(db);
  return newUser;
}

function updateUserPassword(email, newPassword) {
  const db = loadDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find(u => u.email.toLowerCase() === normalized);
  if (!user) return false;
  user.password = newPassword;
  saveDb(db);
  return true;
}

function updateUserLanguage(email, langCode) {
  const db = loadDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find(u => u.email.toLowerCase() === normalized);
  if (!user) return false;
  user.preferredLanguage = langCode;
  saveDb(db);
  return true;
}

// Login History Methods
function recordLoginEvent(eventData) {
  const db = loadDb();
  const record = {
    id: 'LOG-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    userEmail: eventData.userEmail ? eventData.userEmail.trim().toLowerCase() : 'unknown',
    browser: eventData.browser || 'Unknown Browser',
    os: eventData.os || 'Unknown OS',
    deviceCategory: eventData.deviceCategory || 'desktop',
    ipAddress: eventData.ipAddress || '127.0.0.1',
    status: eventData.status, // e.g. SUCCESS_MICROSOFT_DIRECT, SUCCESS_CHROME_2FA, BLOCKED_MOBILE_TIME, FAILED_PASSWORD
    reason: eventData.reason || '',
    timestamp: new Date().toISOString()
  };

  // Keep latest 200 logs
  db.loginHistory.unshift(record);
  if (db.loginHistory.length > 200) {
    db.loginHistory = db.loginHistory.slice(0, 200);
  }

  saveDb(db);
  return record;
}

function getLoginHistory(userEmail, limit = 50) {
  const db = loadDb();
  if (!userEmail) {
    return db.loginHistory.slice(0, limit);
  }
  const normalized = userEmail.trim().toLowerCase();
  return db.loginHistory
    .filter(log => log.userEmail.toLowerCase() === normalized)
    .slice(0, limit);
}

function getSecurityStats(userEmail) {
  const history = getLoginHistory(userEmail, 200);
  return {
    totalSessions: history.length,
    successfulLogins: history.filter(h => h.status.startsWith('SUCCESS')).length,
    chrome2faLogins: history.filter(h => h.status === 'SUCCESS_CHROME_2FA').length,
    microsoftDirectLogins: history.filter(h => h.status === 'SUCCESS_MICROSOFT_DIRECT').length,
    blockedAttempts: history.filter(h => h.status.startsWith('BLOCKED')).length,
    failedAttempts: history.filter(h => h.status.startsWith('FAILED')).length,
    lastLogin: history.find(h => h.status.startsWith('SUCCESS')) || null
  };
}

module.exports = {
  findUserByEmail,
  createUser,
  updateUserPassword,
  updateUserLanguage,
  recordLoginEvent,
  getLoginHistory,
  getSecurityStats
};
