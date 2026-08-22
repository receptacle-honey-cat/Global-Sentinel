import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Globe,
  Clock,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  AlertOctagon,
  ExternalLink
} from 'lucide-react';

export default function AuthModal({
  isOpen,
  onClose,
  initialMode = 'login',
  t,
  onLoginSuccess,
  onRegisterSuccess,
  clientContext,
  simulationHeaders
}) {
  const [mode, setMode] = useState(initialMode); 
  // 'login' | 'register' | 'chrome-otp' | 'mobile-blocked' | 'forgot' | 'forgot-otp' | 'forgot-done'

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredLang, setPreferredLang] = useState('en');
  const [showPassword, setShowPassword] = useState(false);

  // Chrome 2FA OTP state
  const [loginRequestId, setLoginRequestId] = useState('');
  const [loginOtpDigits, setLoginOtpDigits] = useState(['', '', '', '', '', '']);
  const [chromeOtpTimer, setChromeOtpTimer] = useState(300);
  const [previewUrl, setPreviewUrl] = useState(null);
  const otpInputRefs = useRef([]);

  // Mobile Blocked state
  const [blockedData, setBlockedData] = useState(null);

  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetRequestId, setResetRequestId] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Synchronize initial mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setInfo('');
    }
  }, [isOpen, initialMode]);

  // Chrome OTP countdown timer
  useEffect(() => {
    let timer;
    if (mode === 'chrome-otp' && chromeOtpTimer > 0) {
      timer = setInterval(() => setChromeOtpTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [mode, chromeOtpTimer]);

  if (!isOpen) return null;

  const resetAll = () => {
    setMode('login');
    setName('');
    setEmail('');
    setPassword('');
    setMobile('');
    setLoginRequestId('');
    setLoginOtpDigits(['', '', '', '', '', '']);
    setBlockedData(null);
    setForgotEmail('');
    setResetRequestId('');
    setResetOtp('');
    setNewPassword('');
    setError('');
    setInfo('');
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  // ── 1. Submit Login or Register ─────────────────────────────────────────────
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsLoading(true);

    const isLogin = mode === 'login';
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email, password }
      : { name, email, password, mobile, preferredLanguage: preferredLang };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...simulationHeaders
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      setIsLoading(false);

      // Handle Mobile 10 AM - 1 PM Block
      if (res.status === 403 || data.isMobileBlocked) {
        setBlockedData(data);
        setMode('mobile-blocked');
        return;
      }

      if (!res.ok || !data.success) {
        setError(data.error || 'Authentication failed. Please check credentials.');
        return;
      }

      // Handle Google Chrome 2FA OTP Requirement
      if (isLogin && data.requireOtp) {
        setLoginRequestId(data.loginRequestId);
        setPreviewUrl(data.previewUrl || null);
        setChromeOtpTimer(300);
        setLoginOtpDigits(['', '', '', '', '', '']);
        setMode('chrome-otp');
        return;
      }

      // Direct Login or Registration Success!
      if (isLogin) {
        onLoginSuccess(data.user, data.token);
      } else {
        onRegisterSuccess(data.user, data.token);
      }
      handleClose();

    } catch (err) {
      setIsLoading(false);
      console.error('[AUTH ERROR]', err);
      setError('Could not connect to authentication server. Please verify backend is active.');
    }
  };

  // ── 2. Handle Chrome 2FA OTP Inputs ─────────────────────────────────────────
  const handleOtpDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...loginOtpDigits];
    newDigits[index] = value.slice(-1);
    setLoginOtpDigits(newDigits);

    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !loginOtpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      const digits = pasted.split('');
      setLoginOtpDigits(digits);
      otpInputRefs.current[5]?.focus();
    }
  };

  const handleVerifyChromeOtp = async (e) => {
    e.preventDefault();
    const fullOtp = loginOtpDigits.join('');
    if (fullOtp.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/verify-login-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...simulationHeaders
        },
        body: JSON.stringify({
          loginRequestId,
          otp: fullOtp
        })
      });

      const data = await res.json();
      setIsLoading(false);

      if (data.success && data.token) {
        onLoginSuccess(data.user, data.token);
        handleClose();
      } else {
        setError(data.error || 'Invalid verification code. Please check your inbox.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Server connection error during OTP verification.');
    }
  };

  const handleResendChromeOtp = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...simulationHeaders
        },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      setIsLoading(false);
      if (data.success && data.loginRequestId) {
        setLoginRequestId(data.loginRequestId);
        setPreviewUrl(data.previewUrl || null);
        setChromeOtpTimer(300);
        setLoginOtpDigits(['', '', '', '', '', '']);
        setInfo('A new 6-digit verification code has been dispatched to your email.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Failed to resend verification code.');
    }
  };

  // ── 3. Forgot Password Flows ───────────────────────────────────────────────
  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        if (data.requestId) {
          setResetRequestId(data.requestId);
          setMode('forgot-otp');
          setInfo(`A 6-digit reset code has been sent to ${forgotEmail}. Check your inbox.`);
        } else {
          setInfo('If that email is registered, a reset code has been dispatched.');
        }
      } else {
        setError(data.error || 'Failed to send reset email.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Could not connect to server.');
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: resetRequestId,
          otp: resetOtp,
          newPassword
        })
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        setMode('forgot-done');
      } else {
        setError(data.error || 'Failed to reset password. Please check the code.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Error resetting password.');
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '32px' }}>

        {/* Modal Close Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              {mode === 'mobile-blocked' ? <AlertOctagon style={{ width: 18, height: 18, color: '#f43f5e' }} /> :
               mode === 'chrome-otp' ? <ShieldAlert style={{ width: 18, height: 18 }} /> :
               mode === 'register' ? <UserPlus style={{ width: 18, height: 18 }} /> :
               <LogIn style={{ width: 18, height: 18 }} />}
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {mode === 'mobile-blocked' ? 'Access Gate Blocked' :
               mode === 'chrome-otp' ? 'Chrome 2FA Verification' :
               mode === 'register' ? 'New User Onboarding' :
               mode.startsWith('forgot') ? 'Password Recovery' : 'Sentinel Authentication'}
            </span>
          </div>

          <button
            onClick={handleClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
          >
            <X style={{ width: 20, height: 20 }} />
          </button>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* VIEW A: GOOGLE CHROME 2FA OTP VERIFICATION                         */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {mode === 'chrome-otp' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8',
                marginBottom: '12px'
              }}>
                <ShieldAlert style={{ width: 28, height: 28 }} />
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
                {t.chrome2faTitle}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.4 }}>
                {t.chrome2faSubtitle}
              </p>
            </div>

            {/* Email Info Banner */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(56, 189, 248, 0.2)',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                {t.chrome2faInfo}
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                {email}
              </div>
            </div>

            {/* Error / Info messages */}
            {error && (
              <div style={{
                background: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fb7185',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}
            {info && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#34d399',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {info}
              </div>
            )}

            {/* 6 OTP Input Boxes */}
            <form onSubmit={handleVerifyChromeOtp}>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '10px',
                marginBottom: '22px'
              }}>
                {loginOtpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="otp-digit-input"
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                color: '#94a3b8',
                marginBottom: '22px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock style={{ width: 14, height: 14, color: '#f59e0b' }} />
                  <span>{t.chrome2faExpiresIn}: <strong style={{ color: '#f8fafc' }}>{formatTimer(chromeOtpTimer)}</strong></span>
                </div>

                <button
                  type="button"
                  onClick={handleResendChromeOtp}
                  disabled={isLoading}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#38bdf8',
                    cursor: 'pointer',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textDecoration: 'underline'
                  }}
                >
                  {t.chrome2faResendBtn}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '0.98rem' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck style={{ width: 18, height: 18 }} />
                    <span>{t.chrome2faVerifyBtn}</span>
                  </>
                )}
              </button>
            </form>

            {/* Test Mail Link if Ethereal */}
            {previewUrl && (
              <div style={{
                marginTop: '16px',
                textAlign: 'center',
                background: 'rgba(99, 102, 241, 0.1)',
                border: '1px dashed rgba(99, 102, 241, 0.4)',
                borderRadius: '8px',
                padding: '8px 12px'
              }}>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#818cf8', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', fontWeight: 600 }}
                >
                  <ExternalLink style={{ width: 12, height: 12 }} />
                  <span>[Dev Test Link] Open Ethereal Test Inbox</span>
                </a>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <ArrowLeft style={{ width: 14, height: 14 }} />
                <span>Back to Login</span>
              </button>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* VIEW B: MOBILE TIME RESTRICTION BLOCKED SCREEN                     */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {mode === 'mobile-blocked' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '20px',
                background: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f43f5e',
                marginBottom: '14px',
                boxShadow: '0 0 30px rgba(244, 63, 94, 0.25)'
              }}>
                <AlertOctagon style={{ width: 34, height: 34 }} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
                {t.mobileBlockTitle}
              </h2>
              <span className="badge-blocked" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                {t.mobileBlockSubtitle}
              </span>
            </div>

            {/* Violation Details Card */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: '14px',
              padding: '18px',
              marginBottom: '20px'
            }}>
              <p style={{ fontSize: '0.88rem', color: '#e2e8f0', lineHeight: 1.5, marginBottom: '14px' }}>
                {t.mobileBlockDesc}
              </p>

              <div style={{
                background: '#070a13',
                borderRadius: '10px',
                padding: '12px 16px',
                fontSize: '0.82rem',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ color: '#94a3b8' }}>{t.mobileBlockCurrent}</span>
                  <strong style={{ color: '#fb7185' }}>
                    {blockedData?.windowCheck?.currentTime || 'Outside Window'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Permitted Window:</span>
                  <strong style={{ color: '#34d399' }}>10:00 AM – 1:00 PM</strong>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5, marginBottom: '22px', textAlign: 'center' }}>
              {t.mobileBlockNote}
            </p>

            <button
              onClick={() => setMode('login')}
              className="btn-secondary"
              style={{ width: '100%', padding: '12px', fontSize: '0.92rem' }}
            >
              <ArrowLeft style={{ width: 16, height: 16 }} />
              <span>Back to Login & Simulator</span>
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* VIEW C: STANDARD LOGIN OR REGISTRATION                             */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {(mode === 'login' || mode === 'register') && (
          <div>
            {/* Header */}
            <div style={{ marginBottom: '22px' }}>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
                {mode === 'login' ? t.modalLoginTitle : t.modalRegisterTitle}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                {mode === 'login'
                  ? 'Enter your credentials. Adaptive environment security will evaluate your session.'
                  : 'Register a new account to test conditional browser authentication and email OTP.'}
              </p>
            </div>

            {/* Live Environment Preview Banner */}
            {clientContext && (
              <div style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.78rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Globe style={{ width: 14, height: 14, color: '#38bdf8' }} />
                  <span style={{ color: '#cbd5e1' }}>Detected: <strong>{clientContext.browser}</strong></span>
                </div>
                <div>
                  {clientContext.isChrome ? (
                    <span style={{ color: '#38bdf8', fontWeight: 700 }}>2FA OTP Req</span>
                  ) : clientContext.isMicrosoft ? (
                    <span style={{ color: '#34d399', fontWeight: 700 }}>Direct Bypass</span>
                  ) : (
                    <span style={{ color: '#fbbf24', fontWeight: 700 }}>Standard</span>
                  )}
                </div>
              </div>
            )}

            {/* Error / Info messages */}
            {error && (
              <div style={{
                background: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fb7185',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>

              {/* Name (Register only) */}
              {mode === 'register' && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                    {t.modalNameLabel}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="input-field"
                      style={{ paddingLeft: '40px' }}
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  {t.modalEmailLabel}
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="input-field"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              {/* Password */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1' }}>
                    {t.modalPasswordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#38bdf8',
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      {t.modalForgotLink}
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field"
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                  </button>
                </div>
              </div>

              {/* Register Extras: Mobile & Default Language */}
              {mode === 'register' && (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                      {t.modalMobileLabel}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Phone style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+1 (555) 019-2834"
                        className="input-field"
                        style={{ paddingLeft: '40px' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                      {t.modalLanguageLabel}
                    </label>
                    <select
                      value={preferredLang}
                      onChange={(e) => setPreferredLang(e.target.value)}
                      className="input-field"
                    >
                      <option value="en">English 🇺🇸</option>
                      <option value="es">Spanish (Español) 🇪🇸</option>
                      <option value="hi">Hindi (हिंदी) 🇮🇳</option>
                      <option value="fr">French (Français) 🇫🇷</option>
                      <option value="pt">Portuguese (Português) 🇵🇹</option>
                      <option value="zh">Chinese (中文) 🇨🇳</option>
                      <option value="de">German (Deutsch) 🇩🇪</option>
                      <option value="ar">Arabic (العربية) 🇸🇦</option>
                    </select>
                  </div>
                </>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '0.98rem', marginTop: '6px' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                    <span>Processing Authentication...</span>
                  </>
                ) : (
                  <>
                    {mode === 'login' ? <LogIn style={{ width: 18, height: 18 }} /> : <UserPlus style={{ width: 18, height: 18 }} />}
                    <span>{mode === 'login' ? t.modalLoginBtn : t.modalRegisterBtn}</span>
                  </>
                )}
              </button>

            </form>

            {/* Switch Mode Footer */}
            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#94a3b8' }}>
              {mode === 'login' ? (
                <>
                  <span>{t.modalNoAccount} </span>
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(''); }}
                    style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {t.modalSignUpLink}
                  </button>
                </>
              ) : (
                <>
                  <span>{t.modalHaveAccount} </span>
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(''); }}
                    style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {t.modalSignInLink}
                  </button>
                </>
              )}
            </div>

          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* VIEW D: FORGOT PASSWORD FLOWS                                      */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {mode === 'forgot' && (
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
              {t.modalForgotTitle}
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '18px' }}>
              Enter your registered email. We will send a 6-digit recovery code to your inbox.
            </p>

            {error && (
              <div style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleForgotRequest}>
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  {t.modalEmailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={isLoading} className="btn-primary" style={{ width: '100%', padding: '13px' }}>
                {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : t.modalForgotBtn}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{ background: 'transparent', border: 'none', color: '#64748b', fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Back to Login
              </button>
            </div>
          </div>
        )}

        {mode === 'forgot-otp' && (
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
              Enter Recovery Code
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '18px' }}>
              {info || `Enter the 6-digit code sent to ${forgotEmail} along with your new password.`}
            </p>

            {error && (
              <div style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleResetSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  6-Digit Reset Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="123456"
                  className="input-field"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', letterSpacing: '4px', textAlign: 'center' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  New Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={isLoading} className="btn-primary" style={{ width: '100%', padding: '13px' }}>
                {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : t.modalResetBtn}
              </button>
            </form>
          </div>
        )}

        {mode === 'forgot-done' && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <CheckCircle2 style={{ width: 48, height: 48, color: '#10b981', margin: '0 auto 12px auto' }} />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
              Password Reset Successfully!
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '20px' }}>
              You can now sign in using your new password.
            </p>
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className="btn-primary"
              style={{ width: '100%', padding: '13px' }}
            >
              Sign In Now
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
