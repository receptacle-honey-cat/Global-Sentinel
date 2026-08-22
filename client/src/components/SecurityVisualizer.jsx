import React from 'react';
import {
  Monitor,
  Smartphone,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Globe,
  Radio,
  Sliders,
  RotateCcw,
  Sparkles,
  Info,
  Laptop
} from 'lucide-react';

export default function SecurityVisualizer({
  clientContext,
  simulation,
  onUpdateSimulation,
  onResetSimulation,
  t,
  isOpen,
  onClose
}) {
  if (!clientContext) return null;

  const { browser, os, deviceCategory, ip, isChrome, isMicrosoft } = clientContext;
  const mobileWindow = clientContext.mobileWindow || { isWithinWindow: true, currentTime: '11:00 AM' };

  const effectiveDevice = simulation.device || (deviceCategory === 'mobile' ? 'mobile' : 'desktop');
  const isMobile = effectiveDevice === 'mobile';

  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto 30px auto',
      padding: '0 24px'
    }}>
      {/* ── Main Live Telemetry Grid ── */}
      <div className="glass-panel" style={{ padding: '20px 24px', position: 'relative', overflow: 'hidden' }}>
        
        {/* Glow Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 12px #10b981',
              animation: 'pulse 2s infinite'
            }}></div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.2px' }}>
              {t.liveTelemetry} & Session Context
            </h3>
            <span style={{
              background: 'rgba(56, 189, 248, 0.12)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              padding: '2px 8px',
              borderRadius: '100px',
              fontSize: '0.72rem',
              fontWeight: 600
            }}>
              Active Security Guard
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Simulated Mode:
            </span>
            <span style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: (simulation.browser || simulation.device || simulation.time) ? '#38bdf8' : '#10b981'
            }}>
              {(simulation.browser || simulation.device || simulation.time) ? 'OVERRIDE ACTIVE' : 'REAL HARDWARE'}
            </span>
          </div>
        </div>

        {/* 4 Telemetry Metrics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '14px'
        }}>

          {/* Metric 1: Browser & Policy */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                {t.detectedBrowser}
              </span>
              <Globe style={{ width: 16, height: 16, color: '#38bdf8' }} />
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
              {browser}
            </div>
            <div>
              {isChrome ? (
                <span className="badge-chrome">
                  <ShieldAlert style={{ width: 12, height: 12 }} /> Chrome 2FA OTP Active
                </span>
              ) : isMicrosoft ? (
                <span className="badge-edge">
                  <ShieldCheck style={{ width: 12, height: 12 }} /> Microsoft Direct Bypass
                </span>
              ) : (
                <span className="badge-warning">
                  <ShieldCheck style={{ width: 12, height: 12 }} /> Standard Policy
                </span>
              )}
            </div>
          </div>

          {/* Metric 2: OS & Device Category */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                {t.detectedCategory} / OS
              </span>
              {isMobile ? (
                <Smartphone style={{ width: 16, height: 16, color: '#f59e0b' }} />
              ) : (
                <Monitor style={{ width: 16, height: 16, color: '#38bdf8' }} />
              )}
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
              {os || 'Windows 11'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                background: isMobile ? 'rgba(245, 158, 11, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                color: isMobile ? '#fbbf24' : '#38bdf8',
                border: `1px solid ${isMobile ? 'rgba(245, 158, 11, 0.3)' : 'rgba(56, 189, 248, 0.3)'}`,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase'
              }}>
                {effectiveDevice.toUpperCase()}
              </span>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                {isMobile ? '10 AM - 1 PM Window Active' : '24/7 Desktop Access'}
              </span>
            </div>
          </div>

          {/* Metric 3: Client IP Address */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                {t.detectedIp}
              </span>
              <Radio style={{ width: 16, height: 16, color: '#10b981' }} />
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#38bdf8', marginBottom: '6px' }}>
              {ip}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              Logged into session telemetry
            </div>
          </div>

          {/* Metric 4: Mobile Window Status */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '14px 16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                {t.detectedTime} & Mobile Gate
              </span>
              <Clock style={{ width: 16, height: 16, color: mobileWindow.isWithinWindow ? '#10b981' : '#f43f5e' }} />
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
              {mobileWindow.currentTime}
            </div>
            <div>
              {mobileWindow.isWithinWindow ? (
                <span className="badge-edge" title="Allowed 10:00 AM - 1:00 PM">
                  <ShieldCheck style={{ width: 12, height: 12 }} /> 10am-1pm: Window Open
                </span>
              ) : (
                <span className="badge-blocked" title="Mobile login attempts will be blocked">
                  <ShieldAlert style={{ width: 12, height: 12 }} /> Window Closed (Mobile Blocked)
                </span>
              )}
            </div>
          </div>

        </div>

        {/* ── Interactive Simulation Drawer ── */}
        {isOpen && (
          <div style={{
            marginTop: '20px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            background: 'rgba(7, 10, 19, 0.6)',
            borderRadius: '14px',
            padding: '18px',
            border: '1px dashed rgba(56, 189, 248, 0.3)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sliders style={{ width: 18, height: 18, color: '#38bdf8' }} />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>
                    {t.simTitle}
                  </h4>
                </div>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                  {t.simSubtitle}
                </p>
              </div>

              <button
                onClick={onResetSimulation}
                className="btn-secondary"
                style={{ fontSize: '0.75rem', padding: '6px 12px' }}
              >
                <RotateCcw style={{ width: 14, height: 14 }} />
                <span>{t.simReset}</span>
              </button>
            </div>

            {/* Simulation Controls Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '14px'
            }}>

              {/* Control 1: Browser Simulator */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  {t.simBrowserLabel}
                </label>
                <select
                  value={simulation.browser || ''}
                  onChange={(e) => onUpdateSimulation({ browser: e.target.value || null })}
                  className="input-field"
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <option value="">{t.simReal}</option>
                  <option value="chrome">{t.simChrome}</option>
                  <option value="edge">{t.simEdge}</option>
                  <option value="firefox">{t.simFirefox}</option>
                </select>
                <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                  • Chrome triggers 2FA Email OTP on login<br />
                  • Microsoft Edge allows direct login bypass
                </div>
              </div>

              {/* Control 2: Device Simulator */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  {t.simDeviceLabel}
                </label>
                <select
                  value={simulation.device || ''}
                  onChange={(e) => onUpdateSimulation({ device: e.target.value || null })}
                  className="input-field"
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <option value="">{t.simReal}</option>
                  <option value="desktop">{t.simDesktop}</option>
                  <option value="mobile">{t.simMobile}</option>
                </select>
                <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                  • Mobile devices require login within 10:00 AM – 1:00 PM
                </div>
              </div>

              {/* Control 3: Time Window Simulator */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  {t.simTimeLabel}
                </label>
                <select
                  value={simulation.time || ''}
                  onChange={(e) => onUpdateSimulation({ time: e.target.value || null })}
                  className="input-field"
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <option value="">{t.simTimeReal}</option>
                  <option value="11:30">{t.simTimeInside}</option>
                  <option value="15:45">{t.simTimeOutside}</option>
                </select>
                <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                  • 11:30 AM = Access Granted (10am-1pm)<br />
                  • 3:45 PM = Access Blocked for Mobile
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
