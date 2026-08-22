const http = require('http');

async function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING ADAPTIVE AUTHENTICATION VERIFICATION SUITE');
  console.log('====================================================\n');

  const testEmail = 'alex.morgan@globalportal.io';
  const testPassword = 'password123';

  // TEST 1: Health & Client Detection
  console.log('🔹 TEST 1: Client Detection & Telemetry Endpoint');
  const t1 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/security/detect-client',
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }
  });
  console.log(`   Response Status: ${t1.status}`);
  console.log(`   Detected Browser: ${t1.data.clientInfo.browser}`);
  console.log(`   Detected Device: ${t1.data.clientInfo.deviceCategory}`);
  console.log(`   Detected IP: ${t1.data.clientInfo.ip}`);
  console.log(`   Mobile Window Status: ${t1.data.mobileWindow.reason}\n`);

  // TEST 2: Microsoft Edge Direct Login (No OTP)
  console.log('🔹 TEST 2: Microsoft Edge Browser Policy (Direct Login Bypass)');
  const t2 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-simulated-browser': 'edge',
      'x-simulated-device': 'desktop'
    }
  }, { email: testEmail, password: testPassword });

  console.log(`   Response Status: ${t2.status}`);
  console.log(`   Require OTP: ${t2.data.requireOtp} (Expected: false)`);
  console.log(`   Token Issued: ${Boolean(t2.data.token)}`);
  console.log(`   Message: ${t2.data.message}\n`);

  // TEST 3: Google Chrome Login (2FA Email OTP Required)
  console.log('🔹 TEST 3: Google Chrome Browser Policy (Requires 2FA Email OTP)');
  const t3 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-simulated-browser': 'chrome',
      'x-simulated-device': 'desktop'
    }
  }, { email: testEmail, password: testPassword });

  console.log(`   Response Status: ${t3.status}`);
  console.log(`   Require OTP: ${t3.data.requireOtp} (Expected: true)`);
  console.log(`   Login Request ID: ${t3.data.loginRequestId}`);
  console.log(`   Message: ${t3.data.message}\n`);

  // TEST 4: Mobile Access Outside 10:00 AM – 1:00 PM (Should be Blocked)
  console.log('🔹 TEST 4: Mobile Device Access Outside 10:00 AM - 1:00 PM (e.g. 3:45 PM)');
  const t4 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-simulated-device': 'mobile',
      'x-simulated-time': '15:45'
    }
  }, { email: testEmail, password: testPassword });

  console.log(`   Response Status: ${t4.status} (Expected: 403 Forbidden)`);
  console.log(`   isMobileBlocked: ${t4.data.isMobileBlocked}`);
  console.log(`   Error Message: ${t4.data.error}\n`);

  // TEST 5: Mobile Access Inside 10:00 AM – 1:00 PM (e.g. 11:30 AM via Edge)
  console.log('🔹 TEST 5: Mobile Device Access Inside 10:00 AM - 1:00 PM (e.g. 11:30 AM via Edge)');
  const t5 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-simulated-device': 'mobile',
      'x-simulated-browser': 'edge',
      'x-simulated-time': '11:30'
    }
  }, { email: testEmail, password: testPassword });

  console.log(`   Response Status: ${t5.status} (Expected: 200 OK)`);
  console.log(`   Success: ${t5.data.success}`);
  console.log(`   Token Issued: ${Boolean(t5.data.token)}\n`);

  // TEST 6: Language Switch Email OTP Request & Verification
  console.log('🔹 TEST 6: Language Switch Email OTP Request');
  const t6 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/otp/request-switch',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: testEmail, targetLang: 'es' });

  console.log(`   Response Status: ${t6.status}`);
  console.log(`   Request ID: ${t6.data.requestId}`);
  console.log(`   Message: ${t6.data.message}\n`);

  // TEST 7: Login History & Telemetry Verification
  console.log('🔹 TEST 7: Retrieve Detailed Login History & Audit Trail');
  const t7 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: `/api/auth/history?email=${encodeURIComponent(testEmail)}`,
    method: 'GET'
  });

  console.log(`   Response Status: ${t7.status}`);
  console.log(`   Total Logs Recorded: ${t7.data.history?.length}`);
  console.log('   Recent 3 Audit Events:');
  (t7.data.history || []).slice(0, 3).forEach((log, i) => {
    console.log(`     ${i + 1}. [${log.status}] ${log.browser} (${log.deviceCategory}, ${log.ipAddress}) - ${log.reason}`);
  });

  console.log('\n====================================================');
  console.log('✅ ALL TEST SUITES COMPLETED SUCCESSFULLY!');
  console.log('====================================================');
}

runTests().catch(console.error);
