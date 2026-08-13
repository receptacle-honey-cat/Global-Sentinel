import React from 'react';
import { Mail, Globe, CheckCircle, LogIn, UserCheck } from 'lucide-react';
import { LANGUAGES } from '../translations';

export default function Hero({ currentLang, t, onOpenLangPicker, user, onOpenAuth }) {
  const activeLangObj = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  return (
    <div style={{ maxWidth: '1280px', margin: '32px auto 0 auto', padding: '0 24px' }}>
      
      {/* Main Hero Card */}
      <div className="glass-panel" style={{ padding: '48px 40px', position: 'relative', overflow: 'hidden' }}>
        
        <div style={{
          position: 'absolute',
          top: '-80px',
          right: '-80px',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: '860px', position: 'relative', zIndex: 10 }}>
          
          {/* Active Language Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '6px 16px', borderRadius: '30px', marginBottom: '20px' }}>
            <span style={{ fontSize: '1.2rem' }}>{activeLangObj.flag}</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#a5b4fc' }}>
              {t.statActiveLang}: {activeLangObj.native} ({activeLangObj.name})
            </span>
            <CheckCircle style={{ width: 14, height: 14, color: '#34d399' }} />
          </div>

          <h2 style={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '16px', color: '#f8fafc' }}>
            {t.heroTitle}
          </h2>

          <p style={{ fontSize: '1.05rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '32px' }}>
            {t.heroSubtitle}
          </p>

          {/* Security Protocol Highlights Box */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(6, 182, 212, 0.15)', border: '1px solid rgba(6, 182, 212, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Mail style={{ width: 22, height: 22, color: '#38bdf8' }} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#38bdf8' }}>
                {t.heroRuleTitle}
              </h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                {t.heroRuleDesc}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <button onClick={onOpenLangPicker} className="btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              <Globe style={{ width: 20, height: 20 }} />
              {t.btnSwitchLanguage}
            </button>

            {!user && (
              <button onClick={onOpenAuth} className="btn-secondary" style={{ padding: '14px 24px', fontSize: '1rem' }}>
                <LogIn style={{ width: 20, height: 20 }} />
                {t.btnOpenAuth}
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Quick Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        marginTop: '24px'
      }}>
        
        {/* Stat 1: Registered User Email */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Mail style={{ width: 20, height: 20, color: '#38bdf8' }} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>{t.statUserEmail}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
            {user ? user.email : 'Not Logged In'}
          </div>
          <span className={`badge ${user ? 'badge-email' : 'badge-warning'}`} style={{ marginTop: '8px', fontSize: '0.65rem' }}>
            {user ? 'Target Email Inbox' : 'Login Required'}
          </span>
        </div>

        {/* Stat 2: Security Protocol */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Globe style={{ width: 20, height: 20, color: '#c084fc' }} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>{t.statSecurityProtocol}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
            {t.statSecurityProtocolVal}
          </div>
          <span className="badge badge-sms" style={{ marginTop: '8px', fontSize: '0.65rem' }}>
            6-Digit Email Code
          </span>
        </div>

        {/* Stat 3: Session Status */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <UserCheck style={{ width: 20, height: 20, color: '#34d399' }} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>{t.statAccountStatus}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
            {user ? user.name : 'Guest Visitor'}
          </div>
          <span className={`badge ${user ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: '8px', fontSize: '0.65rem' }}>
            {user ? t.statAccountStatusVal : 'Unauthenticated'}
          </span>
        </div>

      </div>

    </div>
  );
}
