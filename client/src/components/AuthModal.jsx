import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, LogIn, UserPlus, Eye, EyeOff, Loader2, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', t, onLoginSuccess, onRegisterSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'forgot-otp' | 'forgot-done'

  // Auth fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot-password fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetRequestId, setResetRequestId] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!isOpen) return null;

  const resetAll = () => {
    setMode('login');
    setName(''); setEmail(''); setPassword(''); setMobile('');
    setForgotEmail(''); setResetRequestId(''); setResetOtp(''); setNewPassword('');
    setError(''); setInfo('');
  };

  // ─── Step 1: Login / Register submit ─────────────────────────────────────────
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');
    setIsLoading(true);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = mode === 'login'
      ? { email, password }
      : { name, email, password, mobile };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        if (mode === 'login') onLoginSuccess(data.user, data.token);
        else onRegisterSuccess(data.user, data.token);
        onClose();
      } else {
        setError(data.error || 'Authentication failed.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Could not connect to authentication server.');
    }
  };

  // ─── Step 2: Request reset OTP ────────────────────────────────────────────────
  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');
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
          // Fake success – email not registered, but we don't reveal that
          setInfo('If that email is registered, a reset code has been sent.');
        }
      } else {
        setError(data.error || 'Failed to send reset email.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Could not connect to server. Try again.');
    }
  };

  // ─── Step 3: Verify OTP and set new password ──────────────────────────────────
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');

    if (newPassword.length < 6) {
      return setError('New password must be at least 6 characters.');
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId: resetRequestId, otp: resetOtp, newPassword })
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        setMode('forgot-done');
      } else {
        setError(data.error || 'Verification failed.');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Could not connect to server. Try again.');
    }
  };

  // ─── Input style helper ────────────────────────────────────────────────────────
  const inputStyle = {
    width: '100%',
    padding: '12px 14px 12px 38px',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '10px',
    color: '#f8fafc',
    outline: 'none',
    fontSize: '0.9rem',
    boxSizing: 'border-box'
  };

  // ─── Shared header close button ────────────────────────────────────────────────
  const CloseBtn = () => (
    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}>
      <X style={{ width: 20, height: 20 }} />
    </button>
  );

  // ─── Error / Info banners ──────────────────────────────────────────────────────
  const ErrorBanner = () => error ? (
    <div style={{
      background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)',
      color: '#fda4af', padding: '10px 14px', borderRadius: '10px',
      fontSize: '0.85rem', marginBottom: '16px'
    }}>{error}</div>
  ) : null;

  const InfoBanner = () => info ? (
    <div style={{
      background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.35)',
      color: '#a5b4fc', padding: '10px 14px', borderRadius: '10px',
      fontSize: '0.85rem', marginBottom: '16px'
    }}>{info}</div>
  ) : null;

  // ─── Tab bar (login / register) ────────────────────────────────────────────────
  const AuthTabs = () => (
    <div style={{ display: 'flex', background: '#1e293b', padding: '4px', borderRadius: '12px', marginBottom: '24px' }}>
      {[
        { value: 'login', label: t.btnLogin, Icon: LogIn },
        { value: 'register', label: t.btnRegister, Icon: UserPlus }
      ].map(({ value, label, Icon }) => (
        <button key={value} type="button"
          onClick={() => { setMode(value); setError(''); setInfo(''); }}
          style={{
            flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
            background: mode === value ? 'var(--accent-primary)' : 'transparent',
            color: mode === value ? '#fff' : '#94a3b8',
            fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            transition: 'all 0.2s ease'
          }}>
          <Icon style={{ width: 16, height: 16 }} />{label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">

        {/* ═══════════════════ LOGIN / REGISTER ═══════════════════ */}
        {(mode === 'login' || mode === 'register') && (<>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: '#f8fafc', margin: 0 }}>
                {mode === 'login' ? t.authTitleLogin : t.authTitleRegister}
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, marginTop: '4px' }}>{t.authSubtitle}</p>
            </div>
            <CloseBtn />
          </div>

          <AuthTabs />
          <ErrorBanner /><InfoBanner />

          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {mode === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>{t.labelFullName}</label>
                <div style={{ position: 'relative' }}>
                  <User style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                  <input type="text" required placeholder="e.g. John Doe" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
                </div>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>{t.labelEmail}</label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                <input type="email" required placeholder="your.email@gmail.com" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>{t.labelPassword}</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required placeholder="••••••••" value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: '40px' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                  {showPassword ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>{t.labelMobile}</label>
                <div style={{ position: 'relative' }}>
                  <Phone style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                  <input type="text" placeholder="+1 (555) 019-2834" value={mobile} onChange={e => setMobile(e.target.value)} style={inputStyle} />
                </div>
              </div>
            )}

            {/* Forgot Password link – only in login mode */}
            {mode === 'login' && (
              <div style={{ textAlign: 'right', marginTop: '-8px' }}>
                <button type="button"
                  onClick={() => { setMode('forgot'); setError(''); setInfo(''); }}
                  style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: '0.82rem', textDecoration: 'underline' }}>
                  Forgot Password?
                </button>
              </div>
            )}

            <button type="submit" disabled={isLoading} className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '6px' }}>
              {isLoading
                ? <><Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> Processing...</>
                : (mode === 'login' ? t.btnSubmitLogin : t.btnSubmitRegister)
              }
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setInfo(''); }}
              style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: '0.85rem' }}>
              {mode === 'login' ? t.switchAuthToRegister : t.switchAuthToLogin}
            </button>
          </div>
        </>)}

        {/* ═══════════════════ FORGOT – STEP 1: ENTER EMAIL ═══════════════════ */}
        {mode === 'forgot' && (<>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" onClick={() => { setMode('login'); setError(''); setInfo(''); }}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}>
                <ArrowLeft style={{ width: 20, height: 20 }} />
              </button>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', margin: 0 }}>Reset Password</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, marginTop: '3px' }}>
                  Enter your registered email to receive a reset code.
                </p>
              </div>
            </div>
            <CloseBtn />
          </div>

          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: 'rgba(244,114,182,0.15)',
              border: '2px solid rgba(244,114,182,0.4)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto'
            }}>
              <KeyRound style={{ width: 26, height: 26, color: '#f472b6' }} />
            </div>
          </div>

          <ErrorBanner /><InfoBanner />

          <form onSubmit={handleForgotRequest} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>Registered Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                <input type="email" required placeholder="your.email@gmail.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#db2777,#9333ea)' }}>
              {isLoading
                ? <><Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> Sending Code...</>
                : 'Send Reset Code'
              }
            </button>
          </form>
        </>)}

        {/* ═══════════════════ FORGOT – STEP 2: ENTER OTP + NEW PASSWORD ═══════════════════ */}
        {mode === 'forgot-otp' && (<>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" onClick={() => { setMode('forgot'); setError(''); setInfo(''); }}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}>
                <ArrowLeft style={{ width: 20, height: 20 }} />
              </button>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', margin: 0 }}>Set New Password</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, marginTop: '3px' }}>
                  Enter the code from your email and choose a new password.
                </p>
              </div>
            </div>
            <CloseBtn />
          </div>

          <div style={{
            background: 'rgba(244,114,182,0.08)', border: '1px solid rgba(244,114,182,0.25)',
            borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
            color: '#f9a8d4', fontSize: '0.83rem', lineHeight: 1.5
          }}>
            📧 A 6-digit reset code was sent to <strong>{forgotEmail}</strong>. Check your inbox (and Spam folder).
          </div>

          <ErrorBanner />

          <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>6-Digit Reset Code</label>
              <div style={{ position: 'relative' }}>
                <KeyRound style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                <input type="text" required maxLength={6} placeholder="e.g. 837291" value={resetOtp}
                  onChange={e => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ ...inputStyle, letterSpacing: '6px', fontWeight: 700, fontSize: '1.1rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 500 }}>New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#64748b' }} />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required placeholder="Min. 6 characters" value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: '40px' }}
                />
                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                  {showNewPassword ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading || resetOtp.length < 6 || newPassword.length < 6}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#db2777,#9333ea)', opacity: (resetOtp.length < 6 || newPassword.length < 6) ? 0.5 : 1 }}>
              {isLoading
                ? <><Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> Verifying...</>
                : 'Reset Password'
              }
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <button type="button" onClick={() => { setError(''); setResetOtp(''); handleForgotRequest({ preventDefault: () => {} }); }}
              style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: '0.82rem' }}>
              Didn't receive the code? Resend
            </button>
          </div>
        </>)}

        {/* ═══════════════════ FORGOT – STEP 3: SUCCESS ═══════════════════ */}
        {mode === 'forgot-done' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: 'rgba(34,197,94,0.15)',
              border: '2px solid rgba(34,197,94,0.4)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto 20px'
            }}>
              <CheckCircle2 style={{ width: 32, height: 32, color: '#4ade80' }} />
            </div>
            <h3 style={{ color: '#4ade80', margin: '0 0 10px 0', fontSize: '1.25rem' }}>Password Reset!</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6, margin: '0 0 28px 0' }}>
              Your password has been successfully updated.<br />You can now log in with your new password.
            </p>
            <button className="btn-primary" onClick={resetAll}
              style={{ width: '100%', justifyContent: 'center' }}>
              <LogIn style={{ width: 18, height: 18 }} /> Go to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
