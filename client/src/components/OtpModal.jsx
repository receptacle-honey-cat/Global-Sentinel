import React, { useState, useEffect, useRef } from 'react';
import { Mail, ShieldAlert, X, ArrowRight, Loader2, ExternalLink, RefreshCw, CheckCircle2, Info } from 'lucide-react';
import { LANGUAGES } from '../translations';

export default function OtpModal({ isOpen, onClose, pendingLang, otpSession, t, onVerifyOtp, onResendOtp, isVerifying, errorMessage }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins
  const inputRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  const targetLangObj = LANGUAGES.find(l => l.code === pendingLang) || LANGUAGES[0];

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setTimeLeft(300);
      setTimeout(() => {
        if (inputRefs[0].current) inputRefs[0].current.focus();
      }, 150);
    }
  }, [isOpen, otpSession]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen || !otpSession) return null;

  const handleDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    if (value && index < 5 && inputRefs[index + 1].current) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0 && inputRefs[index - 1].current) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      const pastedDigits = pasteData.split('');
      setDigits(pastedDigits);
      if (inputRefs[5].current) inputRefs[5].current.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length === 6) {
      onVerifyOtp(code);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'rgba(6, 182, 212, 0.15)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              <Mail style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', margin: 0 }}>{t.otpModalTitle}</h3>
              <span className="badge badge-email" style={{ marginTop: '4px', fontSize: '0.65rem' }}>
                {otpSession.isRealSmtp ? 'REAL GMAIL INBOX DELIVERY' : 'TEST SMTP MAIL MODE'}
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
          >
            <X style={{ width: 20, height: 20 }} />
          </button>
        </div>

        {/* Target Language Switch Summary */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '12px 16px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Target Language:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>{targetLangObj.flag}</span>
            <span style={{ fontWeight: 700, color: '#f8fafc' }}>{targetLangObj.native} ({targetLangObj.name})</span>
          </div>
        </div>

        {/* Subtitle & Recipient Email Box */}
        <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '8px', lineHeight: 1.5 }}>
          {t.otpModalSubtitle}
        </p>
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '8px',
          padding: '10px 14px',
          fontSize: '0.88rem',
          color: '#38bdf8',
          fontFamily: 'var(--font-mono)',
          fontWeight: 600,
          marginBottom: '16px',
          wordBreak: 'break-all',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Mail style={{ width: 16, height: 16, flexShrink: 0 }} />
          <span>{otpSession.email}</span>
        </div>

        {/* Delivery Status Explanation Alert */}
        {otpSession.isRealSmtp ? (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '16px',
            fontSize: '0.82rem',
            color: '#34d399',
            lineHeight: 1.4,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <CheckCircle2 style={{ width: 16, height: 16, flexShrink: 0, marginTop: '2px' }} />
            <span>
              OTP dispatched via real Gmail SMTP to <strong>{otpSession.email}</strong>. Please refresh your Gmail inbox & check Spam folder.
            </span>
          </div>
        ) : (
          <div style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#7dd3fc', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Info style={{ width: 14, height: 14 }} />
              <span><strong>Test Email Mode Active:</strong> Click below to open test mail inbox:</span>
            </div>
            {otpSession.previewUrl && (
              <a 
                href={otpSession.previewUrl} 
                target="_blank" 
                rel="noreferrer"
                style={{
                  fontSize: '0.85rem',
                  color: '#fff',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
                }}
              >
                📬 Open Ethereal Test Inbox <ExternalLink style={{ width: 14, height: 14 }} />
              </a>
            )}
          </div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#fda4af',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert style={{ width: 16, height: 16, flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* OTP Input Form */}
        <form onSubmit={handleSubmit}>
          <div className="otp-digit-container">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={inputRefs[idx]}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="otp-digit-input"
              />
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>{t.otpExpiringIn} <strong style={{ color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>{formatTime(timeLeft)}</strong></span>
            <button
              type="button"
              onClick={onResendOtp}
              style={{
                background: 'none',
                border: 'none',
                color: '#818cf8',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RefreshCw style={{ width: 12, height: 12 }} /> {t.btnResendOtp}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {t.btnCancel}
            </button>

            <button
              type="submit"
              disabled={digits.join('').length < 6 || isVerifying}
              className="btn-primary"
              style={{
                flex: 2,
                justifyContent: 'center',
                opacity: digits.join('').length < 6 || isVerifying ? 0.6 : 1,
                cursor: digits.join('').length < 6 || isVerifying ? 'not-allowed' : 'pointer'
              }}
            >
              {isVerifying ? (
                <>
                  <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                  Verifying...
                </>
              ) : (
                <>
                  {t.btnVerifyAndSwitch} <ArrowRight style={{ width: 18, height: 18 }} />
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
