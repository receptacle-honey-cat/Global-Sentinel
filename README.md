# 🛡️ Global Sentinel – Adaptive Environment Security & Multilingual Portal

A comprehensive, full-stack cybersecurity web application built as an **internship project**. It implements **intelligent session telemetry capturing**, **browser-conditional authentication**, **mobile time-window constraints (10:00 AM – 1:00 PM)**, **live login history transparency**, and **email OTP-protected language switching**.

---

## 🎯 Key Project Features

### 1. 🔍 Granular Session Telemetry & Login Transparency
- Automatically captures the **Browser Type & Version** (Google Chrome, Microsoft Edge, Firefox, Safari, etc.).
- Automatically detects the **Operating System & Version** (Windows 11, macOS, Linux, Android, iOS).
- Classifies the **Device Category** (Desktop, Laptop, Mobile, Tablet).
- Records the **Client IP Address** for every login event.
- Saves all session attempts (Successful, 2FA Pending, Blocked, Failed) permanently in the database.
- Displays an interactive **Login History Dashboard** in the user profile with live filters, search, and CSV/JSON export.

### 2. 🔐 Conditional Browser Authentication
- **Google Chrome**: Requires mandatory **Two-Factor Authentication (2FA)** via a 6-digit OTP dispatched to the user's registered email inbox. The session is only created once verified.
- **Microsoft Browsers (Edge / IE)**: Authenticates **directly** via password without additional OTP friction based on verified environment trust.
- **Other Browsers**: Follow standard secure authentication.

### 3. 📱 Mobile Device Time Gate (10:00 AM – 1:00 PM)
- If a user logs in from a **Mobile Device** (smartphones, tablets), access is strictly restricted to the **10:00 AM – 1:00 PM** time window.
- Login attempts outside this period are **immediately blocked**, displaying a security violation alert and logging the incident in the audit trail.

### 4. 🌍 Language Switching Protected by Email OTP
- Supports **8 languages**: English, Spanish, Hindi, French, Portuguese, Chinese, German, Arabic.
- Changing the portal language sends a 6-digit confirmation code directly to the user's registered email inbox.
- **The OTP is never displayed on the website UI** (strictly inbox delivery).
- The language dynamically updates across the entire UI only after the user inputs the matching code from their email.

### 5. 🎛️ Live Environment Simulator (For Evaluator Testing)
- Built-in **Simulation Control Panel** allowing one-click toggles:
  - Simulate **Google Chrome** (triggers Email 2FA OTP).
  - Simulate **Microsoft Edge** (bypasses OTP directly).
  - Simulate **Mobile Device** with **11:30 AM** (Allowed) vs **3:45 PM** (Blocked).

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite, Tailwind CSS / Custom Cyber Glassmorphism, Lucide Icons |
| **Backend** | Node.js + Express REST API |
| **Telemetry & UA Parsing** | `ua-parser-js` |
| **Database** | Persistent JSON Database Engine (`server/data/database.json`) |
| **Email Delivery** | Nodemailer (Real Gmail SMTP / Ethereal fallback) |

---

## 🚀 Running the Project

### Prerequisites
- Node.js (v18 or higher)
- npm

### 1. Start the Backend Server
```bash
cd server
npm install
node server.js
```
The server will run on **http://localhost:5000**

### 2. Start the Frontend Application
```bash
cd ../client
npm install
npm run dev
```
The application will be accessible at **http://localhost:3000**

---

## 👤 Open User Registration & Sign In

Any new user can register and use the platform:
1. Click **"Create Account"** in the top navigation bar.
2. Enter your **Name**, **Email address**, **Password**, (optional Mobile number), and select your **Default Language**.
3. Click **"Register & Initialize Session"** to create your account and start your session immediately.
4. From then on, you can sign in anytime using your registered email and password.

---

## 🧪 Testing the Security Requirements

1. **Test Microsoft Edge Direct Login:**
   - Open the **Simulator** in the navbar.
   - Set **Simulate Browser** to `Microsoft Edge (Direct Login Bypass)`.
   - Log in. Notice that login succeeds immediately without an OTP prompt.

2. **Test Google Chrome 2FA OTP:**
   - Set **Simulate Browser** to `Google Chrome (Triggers 2FA OTP)`.
   - Log in. The system prompts for a 6-digit OTP sent to the registered email inbox.
   - Enter the code from your inbox to finalize login.

3. **Test Mobile Time Block (Outside 10 AM - 1 PM):**
   - Set **Simulate Device** to `Mobile Device`.
   - Set **Simulate Time Window** to `03:45 PM (Outside Allowed Window - Blocked)`.
   - Attempt login. The system immediately blocks access and logs the security violation.

4. **Test Mobile Access (Inside 10 AM - 1 PM):**
   - Set **Simulate Device** to `Mobile Device`.
   - Set **Simulate Time Window** to `11:30 AM (Inside Allowed Window)`.
   - Attempt login. Access is granted.

5. **Test Language Switch OTP:**
   - While logged in, click the Language Selector in the navbar and pick another language (e.g. Spanish or Hindi).
   - Check your registered email inbox for the 6-digit confirmation code.
   - Input the code in the verification modal to apply the language change.

6. **View Login History & Session Telemetry:**
   - Click the User Avatar in the navbar -> **Login History**.
   - Review all logged sessions containing Browser, OS, Device category, IP address, and Status.
   - Use the filter tabs or export the history as CSV/JSON.

---

## 🔒 Gmail SMTP Configuration (Optional)

To receive real emails in your personal Gmail inbox:
1. Open `server/.env` (copy from `.env.example`).
2. Add your Gmail address and 16-character [Google App Password](https://myaccount.google.com/apppasswords):
```env
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASS=your_16_char_app_password
PORT=5000
```
3. Restart `node server.js`.
