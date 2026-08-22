import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Globe,
  Lock,
  ArrowRight,
  Sliders,
  Sparkles,
  History,
  CheckCircle2
} from 'lucide-react';

export default function Hero({
  t,
  user,
  onOpenAuth,
  onOpenProfile,
  onOpenLangPicker,
  onToggleSimulator
}) {
  return (
    <section style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '40px 24px 30px 24px'
    }}>
      {/* Top Protocol Badge */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(56, 189, 248, 0.1)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          padding: '6px 16px',
          borderRadius: '100px',
          boxShadow: '0 0 20px rgba(56, 189, 248, 0.15)'
        }}>
          <Sparkles style={{ width: 14, height: 14, color: '#38bdf8' }} />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.3px' }}>
            {t.heroBadge}
          </span>
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div style={{ textAlign: 'center', maxWidth: '860px', margin: '0 auto 36px auto' }}>
        <h1 style={{
          fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-1px',
          color: '#ffffff',
          marginBottom: '18px'
        }}>
          {t.heroTitle}
        </h1>
        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.15rem)',
          color: '#94a3b8',
          lineHeight: 1.6,
          fontWeight: 400
        }}>
          {t.heroSubtitle}
        </p>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          marginTop: '28px'
        }}>
          {user ? (
            <>
              <button
                onClick={() => onOpenProfile('history')}
                className="btn-primary"
                style={{ padding: '14px 28px', fontSize: '1rem' }}
              >
                <History style={{ width: 18, height: 18 }} />
                <span>{t.heroCtaProfile}</span>
              </button>

              <button
                onClick={onOpenLangPicker}
                className="btn-emerald"
                style={{ padding: '14px 24px', fontSize: '0.95rem' }}
              >
                <Globe style={{ width: 18, height: 18 }} />
                <span>Test Language Switch OTP</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth('login')}
                className="btn-primary"
                style={{ padding: '14px 28px', fontSize: '1rem' }}
              >
                <span>{t.heroCtaLogin}</span>
                <ArrowRight style={{ width: 18, height: 18 }} />
              </button>

              <button
                onClick={() => onOpenAuth('register')}
                className="btn-secondary"
                style={{ padding: '14px 24px', fontSize: '0.95rem' }}
              >
                <span>{t.modalRegisterTitle}</span>
              </button>
            </>
          )}

          <button
            onClick={onToggleSimulator}
            className="btn-secondary"
            style={{ padding: '14px 22px', fontSize: '0.95rem' }}
          >
            <Sliders style={{ width: 18, height: 18, color: '#38bdf8' }} />
            <span>{t.heroCtaSimulator}</span>
          </button>
        </div>
      </div>

      {/* 4 Core Pillars Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '16px',
        marginTop: '10px'
      }}>

        {/* Card 1: Google Chrome 2FA */}
        <div className="glass-card-interactive" style={{ padding: '22px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(56, 189, 248, 0.15)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            color: '#38bdf8'
          }}>
            <ShieldAlert style={{ width: 22, height: 22 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
              {t.statChromePolicy}
            </h3>
            <span style={{ fontSize: '0.65rem', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>2FA REQ</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
            {t.statChromePolicyDesc}. Login is only granted after verifying the code from your Gmail inbox.
          </p>
        </div>

        {/* Card 2: Microsoft Direct Access */}
        <div className="glass-card-interactive" style={{ padding: '22px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            color: '#34d399'
          }}>
            <ShieldCheck style={{ width: 22, height: 22 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
              {t.statMicrosoftPolicy}
            </h3>
            <span style={{ fontSize: '0.65rem', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>BYPASS</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
            {t.statMicrosoftPolicyDesc}. Microsoft Edge / IE sessions are authenticated seamlessly without extra OTP steps.
          </p>
        </div>

        {/* Card 3: Mobile Time Window */}
        <div className="glass-card-interactive" style={{ padding: '22px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            color: '#fbbf24'
          }}>
            <Smartphone style={{ width: 22, height: 22 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
              {t.statMobilePolicy}
            </h3>
            <span style={{ fontSize: '0.65rem', background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>10AM - 1PM</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
            {t.statMobilePolicyDesc}. Mobile access is blocked outside this window and recorded as an unauthorized attempt.
          </p>
        </div>

        {/* Card 4: Language Switch OTP */}
        <div className="glass-card-interactive" style={{ padding: '22px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(168, 85, 247, 0.15)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            color: '#c084fc'
          }}>
            <Lock style={{ width: 22, height: 22 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
              {t.statLanguagePolicy}
            </h3>
            <span style={{ fontSize: '0.65rem', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>INBOX ONLY</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
            {t.statLanguagePolicyDesc}. Code is delivered directly to user email inbox (not shown in web UI) for authorization.
          </p>
        </div>

      </div>
    </section>
  );
}
