# 🌐 GlobalAuth Portal

A **secure, multilingual web portal** built as an internship project. Users can register, log in, and switch between **6 languages** — each switch is protected by a real OTP sent to their registered email inbox.

---

## ✨ Features

- 🔐 **User Registration & Login** — email + password authentication
- 🌍 **6 Language Support** — English, Spanish, Hindi, Portuguese, Chinese, French
- 📧 **OTP Email Verification** — language switching is secured by a 6-digit OTP delivered to the user's real Gmail inbox
- 🔑 **Forgot Password Flow** — request a reset code via email, verify it, and set a new password
- 💎 **Premium Dark UI** — glassmorphism design with smooth animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Email | Nodemailer (Gmail SMTP) |
| Styling | Vanilla CSS |

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/receptacle-honey-cat/GlobalAuth-Portal.git
cd GlobalAuth-Portal
```

### 2. Set up the backend
```bash
cd server
npm install
```

Create a `.env` file inside `/server` (use `.env.example` as a template):
```
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASS=your_16_char_app_password
PORT=5000
```

> ⚠️ You need a [Gmail App Password](https://myaccount.google.com/apppasswords) (not your regular Gmail password).

Start the server:
```bash
node server.js
```

### 3. Set up the frontend
```bash
cd ../client
npm install
npm run dev
```

The app will be available at **http://localhost:3000**

---

## 📁 Project Structure

```
GlobalAuth-Portal/
├── client/              # React + Vite frontend
│   └── src/
│       ├── components/  # AuthModal, Navbar, OtpModal, etc.
│       ├── App.jsx
│       └── translations.js
├── server/              # Express backend
│   ├── server.js        # API routes (auth, OTP, reset)
│   ├── .env.example     # Environment variable template
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🔒 Security Notes

- OTPs expire after **5 minutes** (10 minutes for password reset)
- Maximum **4 attempts** per OTP session
- `.env` is excluded from version control — never commit real credentials

---

*Built with ❤️ as an internship project.*
