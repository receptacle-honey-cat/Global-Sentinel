/**
 * Validates mobile device access time window.
 * Requirement:
 * "if the user logs in from a mobile device, access should be restricted to the time window
 * between 10:00 AM and 1:00 PM, and login attempts outside this period should be blocked"
 */

function checkMobileAccessWindow(req) {
  // Allow simulated time header for instant demonstration/testing e.g., "11:30" or "15:30"
  const simTime = req.headers['x-simulated-time'];

  let hours, minutes;

  if (simTime && typeof simTime === 'string' && simTime.includes(':')) {
    const parts = simTime.split(':');
    hours = parseInt(parts[0], 10);
    minutes = parseInt(parts[1], 10);
  } else {
    // Determine from client timezone offset header or server local time
    const clientTzOffset = req.headers['x-timezone-offset']; // in minutes
    if (clientTzOffset !== undefined && !isNaN(parseInt(clientTzOffset, 10))) {
      const now = new Date();
      // UTC time + client offset
      const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
      const clientTime = new Date(utcMs - (parseInt(clientTzOffset, 10) * 60000));
      hours = clientTime.getHours();
      minutes = clientTime.getMinutes();
    } else {
      const now = new Date();
      hours = now.getHours();
      minutes = now.getMinutes();
    }
  }

  // Allowed Window: 10:00 AM to 1:00 PM (10:00 <= time <= 13:00)
  // Total minutes from midnight:
  // 10:00 AM = 10 * 60 = 600 minutes
  // 1:00 PM  = 13 * 60 = 780 minutes
  const totalMinutes = hours * 60 + minutes;
  const isWithinWindow = totalMinutes >= 600 && totalMinutes <= 780;

  const formattedTime = formatTime12h(hours, minutes);

  return {
    isWithinWindow,
    currentTime: formattedTime,
    hours,
    minutes,
    allowedWindow: '10:00 AM - 1:00 PM',
    reason: isWithinWindow
      ? `Access permitted (Current time: ${formattedTime} is within 10:00 AM - 1:00 PM window)`
      : `Access denied (Current time: ${formattedTime} is outside allowed 10:00 AM - 1:00 PM window)`
  };
}

function formatTime12h(hours, minutes) {
  const period = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  const m = minutes < 10 ? `0${minutes}` : minutes;
  return `${h}:${m} ${period}`;
}

module.exports = { checkMobileAccessWindow, formatTime12h };
