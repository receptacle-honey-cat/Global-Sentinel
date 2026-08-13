import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SecuritySection from './components/SecuritySection';
import OtpModal from './components/OtpModal';
import AuthModal from './components/AuthModal';
import { TRANSLATIONS } from './translations';
import { CheckCircle, ShieldAlert } from 'lucide-react';

export default function App() {
  const [currentLang, setCurrentLang] = useState('en');
  const [user, setUser] = useState(null); // { name, email, mobile }
  const [token, setToken] = useState(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const [pendingLang, setPendingLang] = useState(null);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [otpSession, setOtpSession] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const [securityLogs, setSecurityLogs] = useState([]);

  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLoginSuccess = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    triggerToast(`${t.alertLoginSuccess} ${userData.email}`);
  };

  const handleRegisterSuccess = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    triggerToast(`${t.alertRegisterSuccess} ${userData.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    triggerToast('Logged out of session.');
  };

  // Language Switch Trigger
  const handleRequestSwitch = async (targetLangCode) => {
    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      triggerToast(t.alertPleaseLogin);
      return;
    }

    setPendingLang(targetLangCode);
    setErrorMessage('');

    try {
      const res = await fetch('/api/otp/request-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          targetLang: targetLangCode
        })
      });

      const data = await res.json();

      if (data.success) {
        setOtpSession(data);
        setIsOtpModalOpen(true);
      } else {
        alert('Failed to request OTP: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('[REQUEST OTP ERROR]', err);
      alert('Error connecting to authentication server.');
    }
  };

  // Verify OTP submission
  const handleVerifyOtp = async (code) => {
    if (!otpSession) return;
    setIsVerifying(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/otp/verify-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: otpSession.requestId,
          otp: code,
          targetLang: pendingLang
        })
      });

      const data = await res.json();
      setIsVerifying(false);

      if (data.success && data.verified) {
        // Apply Language Switch!
        setCurrentLang(pendingLang);
        setIsOtpModalOpen(false);
        setOtpSession(null);

        // Add to audit log
        const newLog = {
          id: 'LOG-' + Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          userEmail: user.email,
          targetLang: pendingLang,
          channel: 'email',
          verified: true
        };
        setSecurityLogs(prev => [newLog, ...prev]);

        const langNames = {
          en: 'English',
          es: 'Español (Spanish)',
          hi: 'हिंदी (Hindi)',
          pt: 'Português (Portuguese)',
          zh: '中文 (Chinese)',
          fr: 'Français (French)'
        };

        triggerToast(`${t.alertSwitchSuccess} ${langNames[pendingLang] || pendingLang.toUpperCase()}!`);
      } else {
        setErrorMessage(data.error || t.alertInvalidOtp);
      }
    } catch (err) {
      setIsVerifying(false);
      console.error('[VERIFY OTP ERROR]', err);
      setErrorMessage('Server connection error. Please try again.');
    }
  };

  const handleResendOtp = async () => {
    if (pendingLang && user) {
      await handleRequestSwitch(pendingLang);
      triggerToast('A new OTP verification code has been sent to your email inbox.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          color: '#fff',
          padding: '12px 24px',
          borderRadius: '30px',
          boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontFamily: 'var(--font-heading)',
          fontWeight: 600,
          fontSize: '0.95rem',
          animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}>
          <CheckCircle style={{ width: 20, height: 20 }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        currentLang={currentLang}
        t={t}
        onSelectLanguage={handleRequestSwitch}
        user={user}
        onOpenAuth={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
        onLogout={handleLogout}
      />

      {/* Hero Section */}
      <Hero
        currentLang={currentLang}
        t={t}
        onOpenLangPicker={() => handleRequestSwitch(currentLang === 'fr' ? 'en' : 'fr')}
        user={user}
        onOpenAuth={() => { setAuthMode('register'); setIsAuthModalOpen(true); }}
      />

      {/* Security Rules & Audit Section */}
      <SecuritySection
        currentLang={currentLang}
        t={t}
        securityLogs={securityLogs}
        user={user}
      />

      {/* Login & Register Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
        t={t}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />

      {/* Email OTP Verification Modal */}
      <OtpModal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        pendingLang={pendingLang}
        otpSession={otpSession}
        t={t}
        onVerifyOtp={handleVerifyOtp}
        onResendOtp={handleResendOtp}
        isVerifying={isVerifying}
        errorMessage={errorMessage}
      />

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(15, 23, 42, 0.8)',
        padding: '24px',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.8rem'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <span>© 2026 GlobalAuth User Portal. Multilingual Internship Project.</span>
          <span>Security Protocol: Direct Email Inbox OTP Verification on Language Switch</span>
        </div>
      </footer>

    </div>
  );
}
