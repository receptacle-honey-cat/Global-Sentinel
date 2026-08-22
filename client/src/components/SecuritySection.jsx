import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Globe,
  Radio,
  Clock,
  Lock,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function SecuritySection({
  t,
  securityLogs = [],
  user,
  onOpenLangPicker,
  onOpenAuth
}) {
  return (
    <section style={{
      maxWidth: '1280px',
      margin: '0 auto 60px auto',
      padding: '20px 24px'
    }}>
      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(56, 189, 248, 0.1)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          padding: '4px 14px',
          borderRadius: '100px',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: '#38bdf8',
          marginBottom: '12px'
        }}>
          <Layers style={{ width: 14, height: 14 }} />
          <span>Security Architecture Specification</span>
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginBottom: '10px' }}>
          {t.secTitle}
        </h2>
        <p style={{ fontSize: '0.95rem', color: '#94a3b8', maxWidth: '650px', margin: '0 auto' }}>
          {t.secSubtitle}
        </p>
      </div>

      {/* 4 Feature Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '36px'
      }}>
        {/* Feature 1 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'rgba(56, 189, 248, 0.15)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#38bdf8',
            marginBottom: '16px'
          }}>
            <Radio style={{ width: 22, height: 22 }} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
            {t.secFeature1Title}
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.6 }}>
            {t.secFeature1Desc}
          </p>
        </div>

        {/* Feature 2 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34d399',
            marginBottom: '16px'
          }}>
            <ShieldCheck style={{ width: 22, height: 22 }} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
            {t.secFeature2Title}
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.6 }}>
            {t.secFeature2Desc}
          </p>
        </div>

        {/* Feature 3 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fbbf24',
            marginBottom: '16px'
          }}>
            <Smartphone style={{ width: 22, height: 22 }} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
            {t.secFeature3Title}
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.6 }}>
            {t.secFeature3Desc}
          </p>
        </div>

        {/* Feature 4 */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'rgba(168, 85, 247, 0.15)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#c084fc',
            marginBottom: '16px'
          }}>
            <Globe style={{ width: 22, height: 22 }} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
            {t.secFeature4Title}
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.6 }}>
            {t.secFeature4Desc}
          </p>
        </div>
      </div>

      {/* Live Language Switch & Audit Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(2, 132, 199, 0.15) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.3)'
      }}>
        <div style={{ maxWidth: '650px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{
              background: '#10b981',
              width: 8,
              height: 8,
              borderRadius: '50%',
              boxShadow: '0 0 10px #10b981'
            }}></span>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Interactive Security Proof of Concept
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
            Ready to test Email OTP Language Authorization?
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
            Switch languages in the navbar or trigger a test below. An OTP will be dispatched to your registered email inbox to verify your identity.
          </p>
        </div>

        <div>
          {user ? (
            <button
              onClick={onOpenLangPicker}
              className="btn-emerald"
              style={{ padding: '12px 24px', fontSize: '0.95rem' }}
            >
              <Globe style={{ width: 18, height: 18 }} />
              <span>Change Language via OTP</span>
            </button>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="btn-primary"
              style={{ padding: '12px 24px', fontSize: '0.95rem' }}
            >
              <Lock style={{ width: 18, height: 18 }} />
              <span>Sign In to Test Features</span>
            </button>
          )}
        </div>
      </div>

    </section>
  );
}
