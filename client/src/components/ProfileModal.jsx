import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Globe,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Monitor,
  Radio,
  Clock,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertOctagon,
  KeyRound,
  History,
  Layers,
  Sparkles
} from 'lucide-react';

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  t,
  clientContext,
  initialTab = 'history',
  simulationHeaders
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'profile' | 'history' | 'security'
  const [historyLogs, setHistoryLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      fetchLoginHistory();
    }
  }, [isOpen, initialTab, user]);

  const fetchLoginHistory = async () => {
    if (!user) return;
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`/api/auth/history?email=${encodeURIComponent(user.email)}&limit=100`, {
        headers: { ...simulationHeaders }
      });
      const data = await res.json();
      if (data.success) {
        setHistoryLogs(data.history || []);
        setStats(data.stats || null);
      }
    } catch (err) {
      console.error('[FETCH HISTORY ERROR]', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  if (!isOpen || !user) return null;

  // Filter logs by search query and status filter
  const filteredLogs = historyLogs.filter((log) => {
    const matchesSearch =
      (log.browser && log.browser.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.ipAddress && log.ipAddress.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.os && log.os.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.reason && log.reason.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.status && log.status.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'SUCCESS') return log.status.startsWith('SUCCESS');
    if (statusFilter === 'CHROME') return log.status === 'SUCCESS_CHROME_2FA';
    if (statusFilter === 'EDGE') return log.status === 'SUCCESS_MICROSOFT_DIRECT';
    if (statusFilter === 'BLOCKED') return log.status.startsWith('BLOCKED');
    return true;
  });

  // Export functions
  const handleExportCsv = () => {
    if (!filteredLogs.length) return;
    const headers = ['ID', 'Timestamp', 'Status', 'Browser', 'OS', 'Device', 'IP Address', 'Reason'];
    const rows = filteredLogs.map((l) => [
      l.id,
      new Date(l.timestamp).toLocaleString(),
      l.status,
      `"${l.browser}"`,
      `"${l.os}"`,
      l.deviceCategory,
      l.ipAddress,
      `"${l.reason.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `globalauth_login_history_${user.email.split('@')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJson = () => {
    if (!filteredLogs.length) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(filteredLogs, null, 2))}`;
    const link = document.createElement('a');
    link.setAttribute('href', jsonString);
    link.setAttribute('download', `globalauth_login_history_${user.email.split('@')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUCCESS_CHROME_2FA':
        return (
          <span className="badge-chrome">
            <ShieldCheck style={{ width: 12, height: 12 }} /> Chrome 2FA Verified
          </span>
        );
      case 'SUCCESS_MICROSOFT_DIRECT':
        return (
          <span className="badge-edge">
            <ShieldCheck style={{ width: 12, height: 12 }} /> Microsoft Direct
          </span>
        );
      case 'SUCCESS_STANDARD':
      case 'SUCCESS_REGISTRATION':
        return (
          <span className="badge-edge">
            <CheckCircle2 style={{ width: 12, height: 12 }} /> Successful Login
          </span>
        );
      case 'BLOCKED_MOBILE_TIME':
        return (
          <span className="badge-blocked">
            <AlertOctagon style={{ width: 12, height: 12 }} /> Blocked: Mobile Window
          </span>
        );
      case 'FAILED_PASSWORD':
        return (
          <span className="badge-blocked">
            <X style={{ width: 12, height: 12 }} /> Failed Password
          </span>
        );
      case 'CHROME_OTP_PENDING':
        return (
          <span className="badge-warning">
            <Clock style={{ width: 12, height: 12 }} /> OTP Pending
          </span>
        );
      default:
        return (
          <span className="badge-warning">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-wide" onClick={(e) => e.stopPropagation()} style={{ padding: '28px', maxWidth: '1000px' }}>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #0284c7 0%, #3b82f6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <History style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                {t.profileTitle}
              </h2>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {t.profileSubtitle}
              </p>
            </div>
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
            <X style={{ width: 22, height: 22 }} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '22px',
          paddingBottom: '10px'
        }}>
          <button
            onClick={() => setActiveTab('history')}
            style={{
              background: activeTab === 'history' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
              border: activeTab === 'history' ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
              color: activeTab === 'history' ? '#38bdf8' : '#94a3b8',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <History style={{ width: 16, height: 16 }} />
            <span>{t.tabHistory}</span>
            <span style={{
              background: activeTab === 'history' ? '#38bdf8' : 'rgba(255, 255, 255, 0.1)',
              color: activeTab === 'history' ? '#070a13' : '#94a3b8',
              fontSize: '0.7rem',
              padding: '1px 6px',
              borderRadius: '10px',
              fontWeight: 700
            }}>
              {historyLogs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            style={{
              background: activeTab === 'profile' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
              border: activeTab === 'profile' ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
              color: activeTab === 'profile' ? '#38bdf8' : '#94a3b8',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <User style={{ width: 16, height: 16 }} />
            <span>{t.tabProfile}</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            style={{
              background: activeTab === 'security' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
              border: activeTab === 'security' ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
              color: activeTab === 'security' ? '#38bdf8' : '#94a3b8',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Layers style={{ width: 16, height: 16 }} />
            <span>{t.tabSecurity}</span>
          </button>
        </div>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* TAB 1: LOGIN HISTORY & TRANSPARENCY                                 */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {activeTab === 'history' && (
          <div>
            {/* Quick Stats Bar */}
            {stats && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '10px',
                marginBottom: '18px'
              }}>
                <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Total Recorded Sessions</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>{stats.totalSessions}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '10px', padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.72rem', color: '#38bdf8' }}>Chrome 2FA Logins</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8' }}>{stats.chrome2faLogins}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '10px', padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.72rem', color: '#34d399' }}>Microsoft Direct Logins</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>{stats.microsoftDirectLogins}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: '10px', padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.72rem', color: '#fb7185' }}>Blocked Mobile Attempts</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fb7185' }}>{stats.blockedAttempts}</div>
                </div>
              </div>
            )}

            {/* Filter & Search Toolbar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '14px'
            }}>
              {/* Filter Tabs */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {[
                  { id: 'ALL', label: t.filterAll },
                  { id: 'CHROME', label: t.filterChrome },
                  { id: 'EDGE', label: t.filterEdge },
                  { id: 'BLOCKED', label: t.filterBlocked }
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => setStatusFilter(btn.id)}
                    style={{
                      background: statusFilter === btn.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                      border: statusFilter === btn.id ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: statusFilter === btn.id ? '#38bdf8' : '#94a3b8',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Search & Export */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#64748b' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="input-field"
                    style={{ padding: '6px 12px 6px 30px', fontSize: '0.8rem', width: '200px' }}
                  />
                </div>

                <button
                  onClick={handleExportCsv}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  title="Export to CSV"
                >
                  <Download style={{ width: 12, height: 12 }} />
                  <span>CSV</span>
                </button>

                <button
                  onClick={handleExportJson}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  title="Export to JSON"
                >
                  <Download style={{ width: 12, height: 12 }} />
                  <span>JSON</span>
                </button>
              </div>
            </div>

            {/* History Table */}
            <div style={{
              background: '#070a13',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(15, 23, 42, 0.9)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', position: 'sticky', top: 0, zIndex: 10 }}>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colTimestamp}</th>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colStatus}</th>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colBrowser}</th>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colDevice}</th>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colIp}</th>
                      <th style={{ padding: '10px 14px', color: '#94a3b8', fontWeight: 600 }}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                          {t.noHistory}
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((log, idx) => (
                        <tr
                          key={log.id || idx}
                          style={{
                            borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                            transition: 'background 0.15s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(15, 23, 42, 0.6)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <td style={{ padding: '10px 14px', color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                            <div style={{ fontWeight: 600 }}>{new Date(log.timestamp).toLocaleDateString()}</div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{new Date(log.timestamp).toLocaleTimeString()}</div>
                          </td>
                          <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                            {getStatusBadge(log.status)}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#f1f5f9' }}>
                            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Globe style={{ width: 13, height: 13, color: '#38bdf8' }} />
                              <span>{log.browser}</span>
                            </div>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              {log.deviceCategory === 'mobile' ? (
                                <Smartphone style={{ width: 13, height: 13, color: '#fbbf24' }} />
                              ) : (
                                <Monitor style={{ width: 13, height: 13, color: '#38bdf8' }} />
                              )}
                              <span>{log.os}</span>
                            </div>
                          </td>
                          <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', color: '#38bdf8', whiteSpace: 'nowrap' }}>
                            {log.ipAddress}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#94a3b8', fontSize: '0.78rem' }}>
                            {log.reason}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* TAB 2: USER PROFILE OVERVIEW                                       */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>

            {/* User Account Info */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '14px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                <div style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.4rem',
                  color: '#ffffff',
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.3)'
                }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>{user.name}</h3>
                  <span className="badge-edge" style={{ fontSize: '0.7rem' }}>
                    <ShieldCheck style={{ width: 11, height: 11 }} /> Active Verified Account
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8' }}>{t.userEmail}:</span>
                  <strong style={{ color: '#f8fafc' }}>{user.email}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8' }}>Mobile Contact:</span>
                  <strong style={{ color: '#f8fafc' }}>{user.mobile || 'Not set'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '8px' }}>
                  <span style={{ color: '#94a3b8' }}>{t.userPreferredLang}:</span>
                  <strong style={{ color: '#38bdf8' }}>{user.preferredLanguage?.toUpperCase() || 'EN'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>{t.userRegistered}:</span>
                  <strong style={{ color: '#94a3b8' }}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Member'}</strong>
                </div>
              </div>
            </div>

            {/* Active Session Telemetry */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '14px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Radio style={{ width: 16, height: 16, color: '#38bdf8' }} />
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
                  {t.activeSessionCard}
                </h4>
              </div>

              {clientContext ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: '#94a3b8' }}>Browser Engine:</span>
                    <strong style={{ color: '#38bdf8' }}>{clientContext.browser}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: '#94a3b8' }}>Platform / OS:</span>
                    <strong style={{ color: '#f8fafc' }}>{clientContext.os}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: '#94a3b8' }}>Device Category:</span>
                    <strong style={{ color: '#fbbf24', textTransform: 'uppercase' }}>{clientContext.deviceCategory}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: '#94a3b8' }}>IP Address:</span>
                    <strong style={{ fontFamily: 'var(--font-mono)', color: '#34d399' }}>{clientContext.ip}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#94a3b8' }}>Enforced Policy:</span>
                    <strong style={{ color: clientContext.isChrome ? '#38bdf8' : (clientContext.isMicrosoft ? '#34d399' : '#f59e0b') }}>
                      {clientContext.isChrome ? 'Chrome 2FA OTP Mandatory' : (clientContext.isMicrosoft ? 'Microsoft Direct Bypass' : 'Standard')}
                    </strong>
                  </div>
                </div>
              ) : (
                <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading active session telemetry...</div>
              )}
            </div>

          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* TAB 3: ACTIVE SECURITY POLICY DOCUMENTATION                        */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        {activeTab === 'security' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <ShieldAlert style={{ width: 18, height: 18, color: '#38bdf8' }} />
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>Google Chrome 2FA</h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                Chrome browsers trigger an automatic 6-digit OTP sent to the user's registered email inbox. Access is blocked until the code is validated.
              </p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <ShieldCheck style={{ width: 18, height: 18, color: '#34d399' }} />
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>Microsoft Browser Bypass</h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                Microsoft Edge and IE browser sessions authenticate directly with password credentials without requiring additional OTP challenges.
              </p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Smartphone style={{ width: 18, height: 18, color: '#fbbf24' }} />
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>Mobile 10 AM – 1 PM Gate</h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                Mobile logins are restricted to the 10:00 AM – 1:00 PM time window. Attempts outside this period are immediately rejected and logged.
              </p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(168, 85, 247, 0.2)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Globe style={{ width: 18, height: 18, color: '#c084fc' }} />
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>Language Change OTP</h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                Switching interface languages dispatches an OTP directly to the registered Gmail inbox (not shown on web) to prevent unauthorized profile manipulation.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
