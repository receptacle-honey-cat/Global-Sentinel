import React from 'react';
import { ShieldCheck, Mail, History, CheckCircle2, User, Lock } from 'lucide-react';
import { LANGUAGES } from '../translations';

export default function SecuritySection({ currentLang, t, securityLogs, user }) {
  return (
    <div style={{ maxWidth: '1280px', margin: '32px auto 60px auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
      
      {/* Grid for Rules & Profile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        
        {/* Card 1: Email OTP Security Policy */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock style={{ width: 20, height: 20, color: '#818cf8' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f8fafc' }}>{t.ruleHeaderTitle}</h3>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>Real-time Email Verification Security Rule</p>
            </div>
          </div>

          <div style={{
            background: 'rgba(6, 182, 212, 0.06)',
            borderLeft: '4px solid #38bdf8',
            borderRadius: '0 10px 10px 0',
            padding: '16px'
          }}>
            <h4 style={{ margin: '0 0 6px 0', fontSize: '0.92rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail style={{ width: 16, height: 16 }} /> Direct Email Inbox OTP Rule
            </h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5 }}>
              {t.ruleDesc}
            </p>
          </div>
        </div>

        {/* Card 2: User Account Profile */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User style={{ width: 20, height: 20, color: '#34d399' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f8fafc' }}>{t.navProfile}</h3>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>Active Session Profile</p>
            </div>
          </div>

          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Full Name:</span>
                <strong style={{ fontSize: '0.85rem', color: '#f8fafc' }}>{user.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Registered Email Inbox:</span>
                <strong style={{ fontSize: '0.85rem', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>{user.email}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Mobile Line:</span>
                <strong style={{ fontSize: '0.85rem', color: '#c084fc', fontFamily: 'var(--font-mono)' }}>{user.mobile}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Authentication:</span>
                <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Active & Verified</span>
              </div>
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
              <p>{t.guestNotice}</p>
            </div>
          )}
        </div>

      </div>

      {/* Security Audit Table */}
      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <History style={{ width: 22, height: 22, color: '#38bdf8' }} />
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#f8fafc' }}>{t.logHeader}</h3>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>Historical verified language change logs</p>
            </div>
          </div>
          <span className="badge badge-email" style={{ fontSize: '0.7rem' }}>
            {securityLogs.length} Verified Events
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#64748b', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px 16px' }}>{t.logColTime}</th>
                <th style={{ padding: '12px 16px' }}>{t.logColUser}</th>
                <th style={{ padding: '12px 16px' }}>{t.logColTarget}</th>
                <th style={{ padding: '12px 16px' }}>{t.logColChannel}</th>
                <th style={{ padding: '12px 16px' }}>{t.logColStatus}</th>
              </tr>
            </thead>
            <tbody>
              {securityLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                    No verified language change events yet. Select a language to test!
                  </td>
                </tr>
              ) : (
                securityLogs.map((log) => {
                  const langObj = LANGUAGES.find(l => l.code === log.targetLang) || { flag: '🌐', name: log.targetLang };

                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                        {log.timestamp}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                        {log.userEmail}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '1.1rem' }}>{langObj.flag}</span>
                          <strong style={{ color: '#f8fafc' }}>{langObj.native || langObj.name}</strong>
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className="badge badge-email" style={{ fontSize: '0.65rem' }}>
                          <Mail style={{ width: 10, height: 10 }} /> Direct Email OTP
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                          <CheckCircle2 style={{ width: 10, height: 10 }} /> {t.logStatusVerified}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
