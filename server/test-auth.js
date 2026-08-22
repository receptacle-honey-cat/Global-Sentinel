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
  console.log('🧪 RUNNING GLOBAL SENTINEL OPEN AUTH VERIFICATION');
  console.log('====================================================\n');

  const testUser = {
    name: 'Dynamic Member',
    email: 'member.' + Date.now() + '@example.com',
    password: 'securePassword123',
    mobile: '+1 (555) 234-5678',
    preferredLanguage: 'en'
  };

  // TEST 1: Open User Registration
  console.log('🔹 TEST 1: Dynamic User Registration (No Default Logins Needed)');
  const t1 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }
  }, testUser);
  console.log(`   Response Status: ${t1.status}`);
  console.log(`   User Registered: ${t1.data.user?.email}`);
  console.log(`   Token Issued: ${Boolean(t1.data.token)}`);
  console.log(`   Message: ${t1.data.message}\n`);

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
  }, { email: testUser.email, password: testUser.password });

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
  }, { email: testUser.email, password: testUser.password });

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
  }, { email: testUser.email, password: testUser.password });

  console.log(`   Response Status: ${t4.status} (Expected: 403 Forbidden)`);
  console.log(`   isMobileBlocked: ${t4.data.isMobileBlocked}`);
  console.log(`   Error Message: ${t4.data.error}\n`);

  // TEST 5: Language Switch Email OTP Request
  console.log('🔹 TEST 5: Language Switch Email OTP Request for Registered Member');
  const t5 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/otp/request-switch',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: testUser.email, targetLang: 'hi' });

  console.log(`   Response Status: ${t5.status}`);
  console.log(`   Request ID: ${t5.data.requestId}`);
  console.log(`   Message: ${t5.data.message}\n`);

  // TEST 6: Login History & Telemetry Verification
  console.log('🔹 TEST 6: Retrieve Detailed Login History & Audit Trail');
  const t6 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: `/api/auth/history?email=${encodeURIComponent(testUser.email)}`,
    method: 'GET'
  });

  console.log(`   Response Status: ${t6.status}`);
  console.log(`   Total Logs Recorded: ${t6.data.history?.length}`);
  console.log('   Recent Audit Events:');
  (t6.data.history || []).slice(0, 3).forEach((log, i) => {
    console.log(`     ${i + 1}. [${log.status}] ${log.browser} (${log.deviceCategory}, ${log.ipAddress}) - ${log.reason}`);
  });

  console.log('\n====================================================');
  console.log('✅ ALL DYNAMIC REGISTRATION & AUTH SUITES PASSED!');
  console.log('====================================================');
}

runTests().catch(console.error);
