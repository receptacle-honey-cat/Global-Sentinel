import React, { useState } from 'react';
import { Globe, ShieldCheck, Mail, ChevronDown, CheckCircle2, User, LogIn, LogOut } from 'lucide-react';
import { LANGUAGES } from '../translations';

export default function Navbar({ currentLang, t, onSelectLanguage, user, onOpenAuth, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const activeLangObj = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  const handleSelect = (langCode) => {
    setIsOpen(false);
    if (langCode !== currentLang) {
      onSelectLanguage(langCode);
    }
  };

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '16px 32px', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ 
            width: '42px', 
            height: '42px', 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)'
          }}>
            <Globe style={{ color: '#fff', width: '24px', height: '24px' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#f8fafc', letterSpacing: '-0.02em' }}>
              {t.brandName}
            </h1>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>
              {t.brandTagline}
            </p>
          </div>
        </div>

        {/* User Auth & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* Security Status */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            background: 'rgba(16, 185, 129, 0.1)', 
            border: '1px solid rgba(16, 185, 129, 0.3)',
            padding: '6px 14px',
            borderRadius: '20px'
          }}>
            <div className="pulse-indicator" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#34d399' }}>
              {t.securityStatus}
            </span>
          </div>

          {/* User Account / Auth Section */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px', 
                padding: '6px 14px', 
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User style={{ width: '16px', height: '16px', color: '#fff' }} />
                </div>
                <div style={{ fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: 700, color: '#f8fafc', display: 'block' }}>{user.name}</span>
                  <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>{user.email}</span>
                </div>
              </div>

              <button
                onClick={onLogout}
                className="btn-secondary"
                style={{ padding: '8px 14px', fontSize: '0.8rem', color: '#fda4af', borderColor: 'rgba(244, 63, 94, 0.3)' }}
              >
                <LogOut style={{ width: 14, height: 14 }} />
                {t.btnLogout}
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuth} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
              <LogIn style={{ width: 16, height: 16 }} />
              {t.btnLogin} / {t.btnRegister}
            </button>
          )}

          {/* Language Selector Dropdown */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            >
              <span style={{ fontSize: '1.2rem' }}>{activeLangObj.flag}</span>
              <span style={{ fontWeight: 600 }}>{activeLangObj.native}</span>
              <ChevronDown style={{ width: '16px', height: '16px', transition: 'transform 0.2s ease', transform: isOpen ? 'rotate(180deg)' : 'none' }} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '300px',
                background: '#0f172a',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '16px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                overflow: 'hidden',
                zIndex: 100,
                padding: '8px'
              }}>
                <div style={{ padding: '8px 12px', borderBottom: '1px solid #1e293b', marginBottom: '6px' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                    Select Preferred Language (6 Supported)
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {LANGUAGES.map((lang) => {
                    const isSelected = lang.code === currentLang;

                    return (
                      <button
                        key={lang.code}
                        onClick={() => handleSelect(lang.code)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                          border: isSelected ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
                          cursor: 'pointer',
                          color: '#f8fafc',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.3rem' }}>{lang.flag}</span>
                          <div>
                            <div style={{ fontWeight: isSelected ? 700 : 500, fontSize: '0.9rem' }}>
                              {lang.native} <span style={{ color: '#64748b', fontSize: '0.8rem' }}>({lang.name})</span>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#38bdf8' }}>
                              Requires Email Inbox OTP
                            </div>
                          </div>
                        </div>

                        {isSelected && <CheckCircle2 style={{ width: 16, height: 16, color: '#34d399' }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
