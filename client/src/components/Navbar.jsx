import React, { useState, useRef, useEffect } from 'react';
import { Shield, Globe, User, LogOut, Lock, ChevronDown, Check, Sparkles, Sliders, History } from 'lucide-react';
import { TRANSLATIONS } from '../translations';

export default function Navbar({
  currentLang,
  t,
  onSelectLanguage,
  user,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  onToggleSimulator,
  isSimulatorActive,
  clientContext
}) {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const langRef = useRef(null);
  const userRef = useRef(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸', native: 'English' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸', native: 'Español' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳', native: 'हिंदी' },
    { code: 'fr', name: 'French', flag: '🇫🇷', native: 'Français' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹', native: 'Português' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳', native: '中文' },
    { code: 'de', name: 'German', flag: '🇩🇪', native: 'Deutsch' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦', native: 'العربية' }
  ];

  const currentLangObj = languages.find(l => l.code === currentLang) || languages[0];

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      backgroundColor: 'rgba(7, 10, 19, 0.85)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '14px 24px'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>

        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div style={{
            background: 'linear-gradient(135deg, #0284c7 0%, #3b82f6 100%)',
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(56, 189, 248, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <Shield style={{ width: 22, height: 22, color: '#ffffff' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.5px', color: '#ffffff' }}>
                Global
              </span>
              <span style={{
                background: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 800,
                fontSize: '1.25rem'
              }}>
                SENTINEL
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 500, letterSpacing: '0.5px' }}>
              ADAPTIVE ENVIRONMENT SECURITY & MULTILINGUAL PORTAL
            </div>
          </div>
        </div>

        {/* Center / Context Status */}
        {clientContext && (
          <div style={{
            display: 'none',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(15, 23, 42, 0.8)',
            padding: '6px 14px',
            borderRadius: '100px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '0.8rem'
          }} className="md-flex-desktop">
            <span style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: clientContext.isChrome ? '#38bdf8' : (clientContext.isMicrosoft ? '#10b981' : '#f59e0b'),
              boxShadow: `0 0 8px ${clientContext.isChrome ? '#38bdf8' : '#10b981'}`
            }}></span>
            <span style={{ color: '#94a3b8' }}>Active Policy:</span>
            <strong style={{ color: '#f1f5f9' }}>
              {clientContext.isChrome ? 'Chrome (2FA OTP)' : (clientContext.isMicrosoft ? 'Microsoft (Direct Access)' : 'Standard Browser')}
            </strong>
          </div>
        )}

        {/* Right Nav Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

          {/* Simulator Toggle Button */}
          <button
            onClick={onToggleSimulator}
            style={{
              background: isSimulatorActive ? 'rgba(56, 189, 248, 0.15)' : 'rgba(30, 41, 59, 0.7)',
              border: `1px solid ${isSimulatorActive ? 'rgba(56, 189, 248, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
              color: isSimulatorActive ? '#38bdf8' : '#cbd5e1',
              padding: '8px 14px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            title="Test Chrome 2FA, Microsoft Edge direct bypass, and Mobile 10am-1pm restrictions"
          >
            <Sliders style={{ width: 16, height: 16 }} />
            <span>Simulator</span>
            {isSimulatorActive && (
              <span style={{
                background: '#38bdf8',
                color: '#070a13',
                fontSize: '0.65rem',
                fontWeight: 800,
                padding: '1px 5px',
                borderRadius: '6px'
              }}>ON</span>
            )}
          </button>

          {/* Language Selector with OTP Indicator */}
          <div style={{ position: 'relative' }} ref={langRef}>
            <button
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#f8fafc',
                padding: '8px 14px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              <span>{currentLangObj.flag}</span>
              <span>{currentLangObj.name}</span>
              <ChevronDown style={{ width: 14, height: 14, color: '#94a3b8' }} />
            </button>

            {/* Dropdown Menu */}
            {isLangDropdownOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '260px',
                background: '#0f172a',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '14px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(56, 189, 248, 0.1)',
                padding: '8px',
                zIndex: 200,
                animation: 'fadeIn 0.15s ease'
              }}>
                <div style={{
                  padding: '8px 12px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  marginBottom: '6px'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Select Portal Language
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Lock style={{ width: 11, height: 11 }} />
                    <span>Protected via Email Inbox OTP</span>
                  </div>
                </div>

                <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {languages.map((lang) => {
                    const isSelected = lang.code === currentLang;
                    return (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setIsLangDropdownOpen(false);
                          if (lang.code !== currentLang) {
                            onSelectLanguage(lang.code);
                          }
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          background: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                          border: isSelected ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          color: isSelected ? '#38bdf8' : '#e2e8f0',
                          cursor: 'pointer',
                          marginBottom: '2px',
                          transition: 'background 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'rgba(30, 41, 59, 0.7)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.2rem' }}>{lang.flag}</span>
                          <div>
                            <div style={{ fontSize: '0.88rem', fontWeight: isSelected ? 700 : 500 }}>
                              {lang.name}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                              {lang.native}
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <Check style={{ width: 16, height: 16, color: '#38bdf8' }} />
                        ) : (
                          <span style={{
                            fontSize: '0.65rem',
                            background: 'rgba(16, 185, 129, 0.15)',
                            color: '#34d399',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}>
                            <Lock style={{ width: 10, height: 10 }} /> OTP
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* User Auth State */}
          {user ? (
            <div style={{ position: 'relative' }} ref={userRef}>
              <button
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                style={{
                  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  color: '#ffffff',
                  padding: '6px 14px 6px 8px',
                  borderRadius: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    {user.name || user.email.split('@')[0]}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#38bdf8' }}>
                    Authenticated
                  </div>
                </div>
                <ChevronDown style={{ width: 14, height: 14, color: '#94a3b8' }} />
              </button>

              {/* User Dropdown Menu */}
              {isUserDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '250px',
                  background: '#0f172a',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '14px',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.7)',
                  padding: '8px',
                  zIndex: 200,
                  animation: 'fadeIn 0.15s ease'
                }}>
                  <div style={{
                    padding: '10px 12px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    marginBottom: '6px'
                  }}>
                    <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.9rem' }}>{user.name}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                  </div>

                  <button
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      onOpenProfile('profile');
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      color: '#e2e8f0',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(30, 41, 59, 0.7)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <User style={{ width: 16, height: 16, color: '#38bdf8' }} />
                    <span>{t.navProfile}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      onOpenProfile('history');
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      color: '#e2e8f0',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(30, 41, 59, 0.7)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <History style={{ width: 16, height: 16, color: '#10b981' }} />
                    <span>{t.navHistory}</span>
                  </button>

                  <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', marginTop: '6px', paddingTop: '6px' }}>
                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        onLogout();
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        color: '#f43f5e',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.88rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.12)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <LogOut style={{ width: 16, height: 16 }} />
                      <span>{t.navLogout}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => onOpenAuth('login')}
                className="btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 16px' }}
              >
                {t.navLogin}
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 16px' }}
              >
                <Sparkles style={{ width: 14, height: 14 }} />
                <span>{t.navRegister}</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </nav>
  );
}
