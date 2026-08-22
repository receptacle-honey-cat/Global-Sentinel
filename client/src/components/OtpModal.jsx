import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Lock,
  Globe,
  Mail,
  Clock,
  ShieldCheck,
  RotateCcw,
  Loader2,
  ExternalLink,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function OtpModal({
  isOpen,
  onClose,
  pendingLang,
  otpSession,
  t,
  onVerifyOtp,
  onResendOtp,
  isVerifying,
  errorMessage
}) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const inputRefs = useRef([]);

  const LANGUAGE_NAMES = {
    en: 'English 🇺🇸',
    es: 'Spanish (Español) 🇪🇸',
    hi: 'Hindi (हिंदी) 🇮🇳',
    fr: 'French (Français) 🇫🇷',
    pt: 'Portuguese (Português) 🇵🇹',
    zh: 'Chinese (中文) 🇨🇳',
    de: 'German (Deutsch) 🇩🇪',
    ar: 'Arabic (العربية) 🇸🇦'
  };

  const targetLangDisplay = LANGUAGE_NAMES[pendingLang] || pendingLang?.toUpperCase() || 'New Language';

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setTimeLeft(300);
      inputRefs.current[0]?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    let timer;
    if (isOpen && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  if (!isOpen) return null;

  const handleDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      const split = pasted.split('');
      setDigits(split);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fullOtp = digits.join('');
    if (fullOtp.length === 6) {
      onVerifyOtp(fullOtp);
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '32px' }}>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399'
            }}>
              <Globe style={{ width: 18, height: 18 }} />
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Language Update Authorization
            </span>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px'
            }}
          >
            <X style={{ width: 20, height: 20 }} />
          </button>
        </div>

        {/* Icon & Title */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: '16px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#10b981',
            marginBottom: '12px'
          }}>
            <Lock style={{ width: 26, height: 26 }} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
            {t.langOtpTitle}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.4 }}>
            {t.langOtpSubtitle}
          </p>
        </div>

        {/* Target Language Card */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          borderRadius: '12px',
          padding: '14px 18px',
          marginBottom: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.langOtpTarget}</span>
            <strong style={{ fontSize: '0.95rem', color: '#34d399' }}>{targetLangDisplay}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Delivery Inbox:</span>
            <strong style={{ fontSize: '0.85rem', color: '#38bdf8' }}>{otpSession?.email || 'Registered Email'}</strong>
          </div>
        </div>

        {/* Security Disclosure (Prompt Requirement: OTP is in inbox, not on website) */}
        <div style={{
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px dashed rgba(56, 189, 248, 0.3)',
          borderRadius: '10px',
          padding: '12px 14px',
          marginBottom: '20px',
          fontSize: '0.82rem',
          color: '#cbd5e1',
          lineHeight: 1.5,
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start'
        }}>
          <Mail style={{ width: 18, height: 18, color: '#38bdf8', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Check your Gmail / Email Inbox:</strong> A 6-digit one-time code has been sent. To uphold strict security, verification codes are delivered only to your private inbox and are never shown on this screen.
          </div>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#fb7185',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 6 Digit Input Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
            {digits.map((val, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={val}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="otp-digit-input"
                autoFocus={idx === 0}
              />
            ))}
          </div>

          {/* Countdown Timer & Resend */}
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
              <span>Valid for: <strong style={{ color: '#ffffff' }}>{formatTimer(timeLeft)}</strong></span>
            </div>

            <button
              type="button"
              onClick={onResendOtp}
              disabled={isVerifying}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#34d399',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RotateCcw style={{ width: 12, height: 12 }} />
              <span>{t.langOtpResendBtn}</span>
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isVerifying || digits.join('').length !== 6}
            className="btn-emerald"
            style={{ width: '100%', padding: '14px', fontSize: '0.98rem', justifyContent: 'center' }}
          >
            {isVerifying ? (
              <>
                <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                <span>Verifying Code...</span>
              </>
            ) : (
              <>
                <CheckCircle2 style={{ width: 18, height: 18 }} />
                <span>{t.langOtpVerifyBtn}</span>
              </>
            )}
          </button>
        </form>

        {/* Ethereal Test Link Fallback for Developer Inspection */}
        {otpSession?.previewUrl && (
          <div style={{
            marginTop: '16px',
            textAlign: 'center',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px dashed rgba(99, 102, 241, 0.4)',
            borderRadius: '8px',
            padding: '8px 12px'
          }}>
            <a
              href={otpSession.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#818cf8', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', fontWeight: 600 }}
            >
              <ExternalLink style={{ width: 12, height: 12 }} />
              <span>[Dev Test Link] Open Ethereal Test Inbox Preview</span>
            </a>
          </div>
        )}

      </div>
    </div>
  );
}
