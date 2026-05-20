// src/pages/DoctorDashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';

const API =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) ||
  'http://localhost:5000';

function getMediSyncUser() {
  try {
    const raw = localStorage.getItem('medisync_user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function getAuthHeader() {
  const u = getMediSyncUser();
  return u?.token ? { Authorization: `Bearer ${u.token}` } : {};
}

const STATUS_COLORS = {
  pending:   { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA', label: 'Pending'   },
  confirmed: { bg: '#F0FDF4', text: '#166534', border: '#BBF7D0', label: 'Confirmed' },
  cancelled: { bg: '#FFF1F2', text: '#9F1239', border: '#FECDD3', label: 'Cancelled' },
};

const TYPE_COLORS = {
  'Online':       { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  'In-Person':    { bg: '#F0FDF4', text: '#166534', border: '#BBF7D0' },
  'Consultation': { bg: '#FAF5FF', text: '#7E22CE', border: '#E9D5FF' },
};

// ── Notification Toast ──────────────────────────────────────────────────────
function NotificationToast({ notification, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div style={styles.toast}>
      <div style={styles.toastIcon}>🔔</div>
      <div style={styles.toastBody}>
        <p style={styles.toastTitle}>{notification.message}</p>
        {notification.appointment && (
          <p style={styles.toastSub}>
            {notification.appointment.time} -{' '}
            {new Date(notification.appointment.date).toLocaleDateString('en-PK', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </p>
        )}
      </div>
      <button onClick={onDismiss} style={styles.toastClose}>✕</button>
    </div>
  );
}

// ── Meeting Link Modal ──────────────────────────────────────────────────────
function MeetingLinkModal({ apptId, existingLink, onSave, onClose }) {
  const [link, setLink] = useState(existingLink || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    const trimmed = link.trim();
    if (!trimmed) { setError('Please enter a meeting link.'); return; }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('Link must start with http:// or https://');
      return;
    }
    setSaving(true);
    await onSave(apptId, trimmed);
    setSaving(false);
    onClose();
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <p style={styles.modalTitle}>🔗 Set Meeting Link</p>
          <button onClick={onClose} style={styles.modalClose}>✕</button>
        </div>
        <p style={styles.modalSub}>
          Paste a Google Meet, Zoom, or any video call link. It will be sent to the patient instantly.
        </p>
        <input
          type="url"
          value={link}
          onChange={e => { setLink(e.target.value); setError(''); }}
          placeholder="https://meet.google.com/abc-defg-hij"
          style={{ ...styles.linkInput, ...(error ? styles.linkInputError : {}) }}
          autoFocus
        />
        {error && <p style={styles.inputError}>{error}</p>}

        <div style={styles.quickFill}>
          <span style={styles.quickLabel}>Quick fill:</span>
          {[
            { label: '📹 Google Meet', prefix: 'https://meet.google.com/' },
            { label: '💻 Zoom',        prefix: 'https://zoom.us/j/'       },
            { label: '🟦 Teams',       prefix: 'https://teams.microsoft.com/l/meetup-join/' },
          ].map(q => (
            <button key={q.label} style={styles.quickBtn} onClick={() => setLink(q.prefix)}>
              {q.label}
            </button>
          ))}
        </div>

        <div style={styles.modalActions}>
          <button onClick={onClose} style={styles.modalCancel}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={styles.modalSave}>
            {saving ? 'Saving...' : '✅ Save & Notify Patient'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Appointment Card ────────────────────────────────────────────────────────
function AppointmentCard({ appt, onApprove, onDeny, onSetLink, isNew }) {
  const [loading, setLoading] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const sc = STATUS_COLORS[appt.status] || STATUS_COLORS.pending;
  const tc = TYPE_COLORS[appt.type] || TYPE_COLORS['In-Person'];
  const isOnline = appt.type === 'Online';

  const handle = async (action) => {
    setLoading(true);
    await action();
    setLoading(false);
  };

  return (
    <div style={{ ...styles.card, ...(isNew ? styles.cardNew : {}), ...(isOnline ? styles.cardOnline : {}) }}>
      {isNew && <span style={styles.newBadge}>NEW</span>}

      {/* Patient info */}
      <div style={styles.cardHeader}>
        <div style={styles.avatar}>
          {appt.patient?.name?.charAt(0).toUpperCase() || 'P'}
        </div>
        <div style={{ flex: 1 }}>
          <p style={styles.patientName}>{appt.patient?.name || 'Patient'}</p>
          <p style={styles.patientSub}>{appt.patient?.phone || appt.patient?.email || '-'}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span style={{ ...styles.statusBadge, background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}>
            {sc.label}
          </span>
          <span style={{ ...styles.typeBadge, background: tc.bg, color: tc.text, border: `1px solid ${tc.border}` }}>
            {isOnline ? '🌐' : '🏥'} {appt.type}
          </span>
        </div>
      </div>

      {/* Details */}
      <div style={styles.cardDetails}>
        <Detail icon="📅" text={new Date(appt.date).toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} />
        <Detail icon="🕐" text={appt.time} />
        {appt.reason && <Detail icon="📋" text={appt.reason} />}
      </div>

      {/* Pending actions */}
      {appt.status === 'pending' && (
        <div style={styles.actions}>
          <button
            disabled={loading}
            onClick={() => handle(() => onApprove(appt._id))}
            style={{ ...styles.btn, ...styles.btnApprove }}
          >
            {loading ? '...' : '✓ Approve'}
          </button>
          <button
            disabled={loading}
            onClick={() => handle(() => onDeny(appt._id))}
            style={{ ...styles.btn, ...styles.btnDeny }}
          >
            {loading ? '...' : '✕ Deny'}
          </button>
        </div>
      )}

      {/* Confirmed: meeting link section — shown for ALL confirmed, required for Online */}
      {appt.status === 'confirmed' && (
        <div style={styles.linkSection}>
          {isOnline && !appt.meetingLink && (
            <p style={styles.linkRequired}>⚠️ Meeting link required for online consultation</p>
          )}
          {appt.meetingLink ? (
            <div style={styles.linkRow}>
              <a
                href={appt.meetingLink}
                target="_blank"
                rel="noreferrer"
                style={styles.meetingLinkBtn}
              >
                🔗 Join Online Meeting
              </a>
              <button
                onClick={() => setShowLinkModal(true)}
                style={styles.editLinkBtn}
                title="Change link"
              >
                Edit
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLinkModal(true)}
              style={{ ...styles.addLinkBtn, ...(isOnline ? styles.addLinkBtnRequired : {}) }}
            >
              📎 Add Meeting Link {isOnline ? '(Required)' : '(Optional)'}
            </button>
          )}
        </div>
      )}

      {showLinkModal && (
        <MeetingLinkModal
          apptId={appt._id}
          existingLink={appt.meetingLink}
          onSave={onSetLink}
          onClose={() => setShowLinkModal(false)}
        />
      )}
    </div>
  );
}

function Detail({ icon, text }) {
  return (
    <span style={styles.detail}>
      <span>{icon}</span> {text}
    </span>
  );
}

// ── Main Dashboard ──────────────────────────────────────────────────────────
export default function DoctorDashboard() {
  const { socket } = useSocket();

  const [appointments, setAppointments]     = useState([]);
  const [newIds, setNewIds]                 = useState(new Set());
  const [toasts, setToasts]                 = useState([]);
  const [activeTab, setActiveTab]           = useState('all');
  const [loading, setLoading]               = useState(true);
  const [unreadCount, setUnreadCount]       = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [notifications, setNotifications]   = useState([]);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/appointments/doctor`, {
        headers: getAuthHeader(),
      });
      setAppointments(res.data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  useEffect(() => {
    if (!socket) return;

    const handleNew = (data) => {
      const appt = data.appointment;
      setAppointments(prev => {
        if (prev.find(a => a._id === appt._id)) return prev;
        return [appt, ...prev];
      });
      setNewIds(prev => new Set(prev).add(appt._id));
      setToasts(prev => [...prev, { id: Date.now(), ...data }]);
      setNotifications(prev => [{ id: Date.now(), ...data }, ...prev]);
      setUnreadCount(c => c + 1);
      setTimeout(() => {
        setNewIds(prev => { const s = new Set(prev); s.delete(appt._id); return s; });
      }, 10000);
    };

    const handleStatusUpdate = (data) => {
      const updated = data.appointment;
      setAppointments(prev => prev.map(a => a._id === updated._id ? { ...a, ...updated } : a));
      setNotifications(prev => [{ id: Date.now(), ...data }, ...prev]);
    };

    const handlePatientCancel = (data) => {
      const updated = data.appointment;
      setAppointments(prev => prev.map(a => a._id === updated._id ? { ...a, status: 'cancelled' } : a));
      setToasts(prev => [...prev, { id: Date.now(), ...data }]);
      setNotifications(prev => [{ id: Date.now(), ...data }, ...prev]);
      setUnreadCount(c => c + 1);
    };

    socket.on('new_appointment',                  handleNew);
    socket.on('appointment_status_updated',       handleStatusUpdate);
    socket.on('appointment_cancelled_by_patient', handlePatientCancel);

    return () => {
      socket.off('new_appointment',                  handleNew);
      socket.off('appointment_status_updated',       handleStatusUpdate);
      socket.off('appointment_cancelled_by_patient', handlePatientCancel);
    };
  }, [socket]);

  const handleApprove = async (id) => {
    try {
      const res = await axios.patch(
        `${API}/api/appointments/${id}/status`,
        { status: 'confirmed' },
        { headers: getAuthHeader() }
      );
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, ...res.data.appointment } : a));
    } catch (err) {
      alert('Failed to approve: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeny = async (id) => {
    try {
      await axios.patch(
        `${API}/api/appointments/${id}/status`,
        { status: 'cancelled' },
        { headers: getAuthHeader() }
      );
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'cancelled' } : a));
    } catch (err) {
      alert('Failed to deny: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSetLink = async (id, meetingLink) => {
    try {
      const res = await axios.patch(
        `${API}/api/appointments/${id}/status`,
        { status: 'confirmed', meetingLink },
        { headers: getAuthHeader() }
      );
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, ...res.data.appointment } : a));
      setToasts(prev => [...prev, {
        id: Date.now(),
        message: '✅ Meeting link saved! Patient has been notified.',
        appointment: res.data.appointment,
      }]);
    } catch (err) {
      alert('Failed to save link: ' + (err.response?.data?.message || err.message));
    }
  };

  const filtered = appointments.filter(a => {
    if (activeTab === 'all')       return true;
    if (activeTab === 'pending')   return a.status === 'pending';
    if (activeTab === 'confirmed') return a.status === 'confirmed';
    if (activeTab === 'cancelled') return a.status === 'cancelled';
    if (activeTab === 'online')    return a.type === 'Online';
    return true;
  });

  const pendingCount = appointments.filter(a => a.status === 'pending').length;
  const onlineCount  = appointments.filter(a => a.type === 'Online').length;

  return (
    <div style={styles.page}>

      <div style={styles.toastContainer}>
        {toasts.map((t) => (
          <NotificationToast
            key={t.id}
            notification={t}
            onDismiss={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
          />
        ))}
      </div>

      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Doctor Dashboard</h1>
          <p style={styles.subheading}>
            {appointments.length} total · {pendingCount} pending · {onlineCount} online
          </p>
        </div>

        <div style={styles.bellWrap}>
          <button
            style={styles.bellBtn}
            onClick={() => { setShowNotifPanel(p => !p); setUnreadCount(0); }}
          >
            🔔
            {unreadCount > 0 && <span style={styles.bellBadge}>{unreadCount}</span>}
          </button>

          {showNotifPanel && (
            <div style={styles.notifPanel}>
              <p style={styles.notifTitle}>Notifications</p>
              {notifications.length === 0 ? (
                <p style={styles.notifEmpty}>No notifications yet.</p>
              ) : (
                notifications.slice(0, 20).map(n => (
                  <div key={n.id} style={styles.notifItem}>
                    <p style={styles.notifMsg}>{n.message}</p>
                    <p style={styles.notifTime}>
                      {n.timestamp ? new Date(n.timestamp).toLocaleTimeString('en-PK') : ''}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div style={styles.tabs}>
        {[
          { key: 'all',       label: 'All'       },
          { key: 'pending',   label: 'Pending'   },
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'online',    label: '🌐 Online' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{ ...styles.tab, ...(activeTab === key ? styles.tabActive : {}) }}
          >
            {label}
            {key === 'pending' && pendingCount > 0 && (
              <span style={styles.tabBadge}>{pendingCount}</span>
            )}
            {key === 'online' && onlineCount > 0 && (
              <span style={styles.tabBadge}>{onlineCount}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={styles.loadingWrap}>
          <div style={styles.spinner} />
          <p>Loading appointments...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ fontSize: 48 }}>📭</p>
          <p>No {activeTab !== 'all' ? activeTab : ''} appointments found.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map(appt => (
            <AppointmentCard
              key={appt._id}
              appt={appt}
              onApprove={handleApprove}
              onDeny={handleDeny}
              onSetLink={handleSetLink}
              isNew={newIds.has(appt._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  page:             { fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: 1100, margin: '0 auto', position: 'relative' },
  header:           { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  heading:          { fontSize: 26, fontWeight: 700, margin: 0, color: '#0f172a' },
  subheading:       { fontSize: 14, color: '#64748b', margin: '4px 0 0' },

  bellWrap:         { position: 'relative' },
  bellBtn:          { background: '#f1f5f9', border: 'none', borderRadius: 12, padding: '10px 14px', fontSize: 20, cursor: 'pointer', position: 'relative' },
  bellBadge:        { position: 'absolute', top: 4, right: 4, background: '#ef4444', color: '#fff', borderRadius: '50%', fontSize: 10, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },

  notifPanel:       { position: 'absolute', right: 0, top: 52, width: 320, background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.15)', zIndex: 999, overflow: 'hidden' },
  notifTitle:       { fontWeight: 700, fontSize: 15, padding: '14px 16px 8px', borderBottom: '1px solid #f1f5f9', margin: 0 },
  notifEmpty:       { padding: 16, color: '#94a3b8', fontSize: 14 },
  notifItem:        { padding: '12px 16px', borderBottom: '1px solid #f8fafc' },
  notifMsg:         { margin: 0, fontSize: 13, color: '#1e293b' },
  notifTime:        { margin: '4px 0 0', fontSize: 11, color: '#94a3b8' },

  tabs:             { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  tab:              { padding: '8px 18px', borderRadius: 20, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontSize: 14, color: '#475569', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 },
  tabActive:        { background: '#0ea5e9', color: '#fff', border: '1px solid #0ea5e9' },
  tabBadge:         { background: '#ef4444', color: '#fff', borderRadius: 10, fontSize: 11, padding: '1px 7px', fontWeight: 700 },

  grid:             { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 },

  card:             { background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f1f5f9', position: 'relative' },
  cardNew:          { border: '2px solid #0ea5e9', boxShadow: '0 0 0 4px rgba(14,165,233,0.1)' },
  cardOnline:       { borderLeft: '4px solid #1D4ED8' },
  newBadge:         { position: 'absolute', top: -10, left: 16, background: '#0ea5e9', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 10, letterSpacing: 1 },

  cardHeader:       { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 },
  avatar:           { width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#6366f1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, flexShrink: 0 },
  patientName:      { margin: 0, fontWeight: 600, fontSize: 15, color: '#0f172a' },
  patientSub:       { margin: '2px 0 0', fontSize: 12, color: '#94a3b8' },
  statusBadge:      { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  typeBadge:        { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },

  cardDetails:      { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 },
  detail:           { fontSize: 13, color: '#475569', display: 'flex', alignItems: 'center', gap: 6 },

  actions:          { display: 'flex', gap: 10 },
  btn:              { flex: 1, padding: '10px 0', borderRadius: 12, border: 'none', fontWeight: 600, fontSize: 14, cursor: 'pointer' },
  btnApprove:       { background: '#f0fdf4', color: '#166534' },
  btnDeny:          { background: '#fff1f2', color: '#9f1239' },

  linkSection:      { marginTop: 12 },
  linkRequired:     { fontSize: 12, color: '#B45309', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, padding: '6px 10px', marginBottom: 8 },
  linkRow:          { display: 'flex', gap: 8, alignItems: 'center' },
  meetingLinkBtn:   { flex: 1, display: 'block', textAlign: 'center', padding: '10px 0', background: '#eff6ff', color: '#1d4ed8', borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: 'none', border: '1px solid #bfdbfe' },
  editLinkBtn:      { padding: '8px 14px', background: '#f1f5f9', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#475569', cursor: 'pointer' },
  addLinkBtn:       { width: '100%', padding: '10px 0', background: '#f0f9ff', color: '#0369a1', border: '2px dashed #bae6fd', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  addLinkBtnRequired:{ background: '#FFF7ED', color: '#C2410C', border: '2px dashed #FED7AA' },

  modalOverlay:     { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal:            { background: '#fff', borderRadius: 24, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' },
  modalHeader:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle:       { margin: 0, fontWeight: 700, fontSize: 18, color: '#0f172a' },
  modalClose:       { background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 14, color: '#64748b' },
  modalSub:         { fontSize: 13, color: '#64748b', margin: '0 0 16px' },
  linkInput:        { width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box', marginBottom: 4 },
  linkInputError:   { border: '1.5px solid #fca5a5' },
  inputError:       { fontSize: 12, color: '#ef4444', margin: '0 0 8px' },
  quickFill:        { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '12px 0 20px' },
  quickLabel:       { fontSize: 12, color: '#94a3b8', fontWeight: 500 },
  quickBtn:         { padding: '5px 12px', borderRadius: 20, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12, cursor: 'pointer', color: '#475569', fontWeight: 500 },
  modalActions:     { display: 'flex', gap: 10 },
  modalCancel:      { flex: 1, padding: '11px 0', borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer' },
  modalSave:        { flex: 2, padding: '11px 0', borderRadius: 12, border: 'none', background: '#0ea5e9', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' },

  loadingWrap:      { textAlign: 'center', padding: 60, color: '#94a3b8' },
  spinner:          { width: 36, height: 36, border: '3px solid #e2e8f0', borderTop: '3px solid #0ea5e9', borderRadius: '50%', margin: '0 auto 12px' },
  empty:            { textAlign: 'center', padding: 60, color: '#94a3b8' },

  toastContainer:   { position: 'fixed', top: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 360 },
  toast:            { background: '#0f172a', color: '#f8fafc', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.25)' },
  toastIcon:        { fontSize: 22, flexShrink: 0 },
  toastBody:        { flex: 1 },
  toastTitle:       { margin: 0, fontWeight: 600, fontSize: 14 },
  toastSub:         { margin: '4px 0 0', fontSize: 12, color: '#94a3b8' },
  toastClose:       { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 16, padding: 0 },
};