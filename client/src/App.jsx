import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SecurityVisualizer from './components/SecurityVisualizer';
import SecuritySection from './components/SecuritySection';
import AuthModal from './components/AuthModal';
import OtpModal from './components/OtpModal';
import ProfileModal from './components/ProfileModal';
import { TRANSLATIONS } from './translations';
import { CheckCircle, AlertCircle, Shield, Globe } from 'lucide-react';

export default function App() {
  // Active Language State
  const [currentLang, setCurrentLang] = useState('en');

  // User Auth State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globalauth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('globalauth_token') || null);

  // Client Detection & Simulator State
  const [clientContext, setClientContext] = useState(null);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [simulation, setSimulation] = useState({
    browser: null, // 'chrome' | 'edge' | 'firefox' | null
    device: null,  // 'desktop' | 'mobile' | null
    time: null,    // '11:30' | '15:45' | null
    ip: null
  });

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileInitialTab, setProfileInitialTab] = useState('history');

  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingLang, setPendingLang] = useState(null);
  const [otpSession, setOtpSession] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpErrorMessage, setOtpErrorMessage] = useState('');

  // Toast State
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: '' }

  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  // Build simulation headers for backend requests
  const getSimulationHeaders = () => {
    const headers = {
      'x-timezone-offset': new Date().getTimezoneOffset().toString()
    };
    if (simulation.browser) headers['x-simulated-browser'] = simulation.browser;
    if (simulation.device) headers['x-simulated-device'] = simulation.device;
    if (simulation.time) headers['x-simulated-time'] = simulation.time;
    if (simulation.ip) headers['x-simulated-ip'] = simulation.ip;
    return headers;
  };

  // Fetch client telemetry & mobile gate status from backend
  const fetchClientTelemetry = async () => {
    try {
      const headers = getSimulationHeaders();
      const res = await fetch('/api/security/detect-client', { headers });
      const data = await res.json();
      if (data.success) {
        setClientContext({
          ...data.clientInfo,
          mobileWindow: data.mobileWindow
        });
      }
    } catch (err) {
      console.warn('[TELEMETRY FETCH WARNING]', err.message);
    }
  };

  useEffect(() => {
    fetchClientTelemetry();
  }, [simulation]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const handleLoginSuccess = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    try {
      localStorage.setItem('globalauth_user', JSON.stringify(userData));
      localStorage.setItem('globalauth_token', authToken);
    } catch (e) {}

    if (userData.preferredLanguage && TRANSLATIONS[userData.preferredLanguage]) {
      setCurrentLang(userData.preferredLanguage);
    }

    showToast(`${t.alertLoginSuccess} ${userData.name || userData.email}!`);
    fetchClientTelemetry();
  };

  const handleRegisterSuccess = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    try {
      localStorage.setItem('globalauth_user', JSON.stringify(userData));
      localStorage.setItem('globalauth_token', authToken);
    } catch (e) {}

    if (userData.preferredLanguage && TRANSLATIONS[userData.preferredLanguage]) {
      setCurrentLang(userData.preferredLanguage);
    }

    showToast(`${t.alertRegisterSuccess} ${userData.name}!`);
    fetchClientTelemetry();
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem('globalauth_user');
      localStorage.removeItem('globalauth_token');
    } catch (e) {}
    showToast(t.alertLogout, 'info');
  };

  // ── Language Switch Trigger (Requires Email OTP) ───────────────────────────
  const handleRequestLanguageSwitch = async (targetLangCode) => {
    if (!user) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      showToast(t.alertPleaseLogin, 'error');
      return;
    }

    setPendingLang(targetLangCode);
    setOtpErrorMessage('');

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...getSimulationHeaders()
      };

      const res = await fetch('/api/otp/request-switch', {
        method: 'POST',
        headers,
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
        showToast(data.error || 'Failed to send language verification email.', 'error');
      }
    } catch (err) {
      console.error('[REQUEST LANGUAGE OTP ERROR]', err);
      showToast('Error connecting to security server.', 'error');
    }
  };

  // ── Verify Language Switch OTP Code ─────────────────────────────────────────
  const handleVerifyLanguageOtp = async (code) => {
    if (!otpSession) return;
    setIsVerifying(true);
    setOtpErrorMessage('');

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...getSimulationHeaders()
      };

      const res = await fetch('/api/otp/verify-switch', {
        method: 'POST',
        headers,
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

        // Update local user object
        if (user) {
          const updated = { ...user, preferredLanguage: pendingLang };
          setUser(updated);
          localStorage.setItem('globalauth_user', JSON.stringify(updated));
        }

        const langNames = {
          en: 'English',
          es: 'Español (Spanish)',
          hi: 'हिंदी (Hindi)',
          fr: 'Français (French)',
          pt: 'Português (Portuguese)',
          zh: '中文 (Chinese)',
          de: 'Deutsch (German)',
          ar: 'العربية (Arabic)'
        };

        showToast(`${t.alertSwitchSuccess} ${langNames[pendingLang] || pendingLang.toUpperCase()}!`, 'success');
      } else {
        setOtpErrorMessage(data.error || t.alertInvalidOtp);
      }
    } catch (err) {
      setIsVerifying(false);
      console.error('[VERIFY OTP ERROR]', err);
      setOtpErrorMessage('Server connection error during verification.');
    }
  };

  const handleResendLanguageOtp = async () => {
    if (pendingLang && user) {
      await handleRequestLanguageSwitch(pendingLang);
      showToast('A fresh OTP verification code has been dispatched to your email inbox.', 'info');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Floating Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: toast.type === 'error'
            ? 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)'
            : toast.type === 'info'
            ? 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)'
            : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '30px',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 600,
          fontSize: '0.92rem',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          animation: 'slideUp 0.25s ease forwards'
        }}>
          {toast.type === 'error' ? <AlertCircle style={{ width: 18, height: 18 }} /> : <CheckCircle style={{ width: 18, height: 18 }} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Sticky Navbar */}
      <Navbar
        currentLang={currentLang}
        t={t}
        onSelectLanguage={handleRequestLanguageSwitch}
        user={user}
        onOpenAuth={(mode) => { setAuthModalMode(mode); setIsAuthModalOpen(true); }}
        onLogout={handleLogout}
        onOpenProfile={(tab) => { setProfileInitialTab(tab); setIsProfileModalOpen(true); }}
        onToggleSimulator={() => setIsSimulatorOpen(!isSimulatorOpen)}
        isSimulatorActive={Boolean(simulation.browser || simulation.device || simulation.time)}
        clientContext={clientContext}
      />

      {/* Live Security Telemetry & Simulation Suite */}
      <SecurityVisualizer
        clientContext={clientContext}
        simulation={simulation}
        onUpdateSimulation={(updates) => setSimulation(prev => ({ ...prev, ...updates }))}
        onResetSimulation={() => setSimulation({ browser: null, device: null, time: null, ip: null })}
        t={t}
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />

      {/* Hero Section */}
      <Hero
        t={t}
        user={user}
        onOpenAuth={(mode) => { setAuthModalMode(mode); setIsAuthModalOpen(true); }}
        onOpenProfile={(tab) => { setProfileInitialTab(tab); setIsProfileModalOpen(true); }}
        onOpenLangPicker={() => handleRequestLanguageSwitch(currentLang === 'es' ? 'en' : 'es')}
        onToggleSimulator={() => setIsSimulatorOpen(true)}
      />

      {/* Architectural Security Protocols & Live Stream */}
      <SecuritySection
        t={t}
        user={user}
        onOpenLangPicker={() => handleRequestLanguageSwitch(currentLang === 'hi' ? 'en' : 'hi')}
        onOpenAuth={(mode) => { setAuthModalMode(mode); setIsAuthModalOpen(true); }}
      />

      {/* Auth Modal (Login / Register / Chrome 2FA / Mobile Blocked) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        t={t}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
        clientContext={clientContext}
        simulationHeaders={getSimulationHeaders()}
      />

      {/* Language Switch Email OTP Verification Modal */}
      <OtpModal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        pendingLang={pendingLang}
        otpSession={otpSession}
        t={t}
        onVerifyOtp={handleVerifyLanguageOtp}
        onResendOtp={handleResendLanguageOtp}
        isVerifying={isVerifying}
        errorMessage={otpErrorMessage}
      />

      {/* User Profile & Complete Interactive Login History */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={user}
        t={t}
        clientContext={clientContext}
        initialTab={profileInitialTab}
        simulationHeaders={getSimulationHeaders()}
      />

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(7, 10, 19, 0.9)',
        padding: '24px',
        fontSize: '0.8rem',
        color: '#64748b'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield style={{ width: 16, height: 16, color: '#38bdf8' }} />
            <span>Global Sentinel Adaptive Security Subsystem • Internship Project</span>
          </div>

          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
            <span>🔒 Chrome 2FA Email OTP</span>
            <span>⚡ Microsoft Direct Login</span>
            <span>📱 Mobile 10:00 AM – 1:00 PM Gate</span>
            <span>🌍 Email OTP Language Verification</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
