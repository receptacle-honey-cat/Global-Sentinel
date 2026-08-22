const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');

// Clean initial database state: no hardcoded users, open registration for all members
const defaultDb = {
  users: [],
  loginHistory: []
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
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const newUser = {
    name: userData.name.trim(),
    email: normalized,
    password: userData.password,
    mobile: userData.mobile || '',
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
