// src/pages/PatientPortal.jsx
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

const STATUS_META = {
  pending:   { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA', label: 'Pending'   },
  confirmed: { bg: '#F0FDF4', text: '#166534', border: '#BBF7D0', label: 'Confirmed' },
  cancelled: { bg: '#FFF1F2', text: '#9F1239', border: '#FECDD3', label: 'Cancelled' },
};

// ── Status Change Toast ─────────────────────────────────────────────────────
function StatusToast({ notification, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 7000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  const isConfirmed = notification.appointment?.status === 'confirmed';

  return (
    <div style={{ ...styles.toast, background: isConfirmed ? '#052e16' : '#3f1239' }}>
      <span style={{ fontSize: 22 }}>{isConfirmed ? '✅' : '❌'}</span>
      <div style={styles.toastBody}>
        <p style={styles.toastTitle}>{notification.message}</p>
        {notification.appointment?.meetingLink && (
          <a
            href={notification.appointment.meetingLink}
            target="_blank"
            rel="noreferrer"
            style={styles.toastLink}
          >
            🔗 Join Meeting
          </a>
        )}
        {notification.appointment?.time && (
          <p style={styles.toastSub}>
            {notification.appointment.time} –{' '}
            {new Date(notification.appointment.date).toLocaleDateString('en-PK', {
              day: 'numeric', month: 'short',
            })}
          </p>
        )}
      </div>
      <button onClick={onDismiss} style={styles.toastClose}>✕</button>
    </div>
  );
}

// ── Single Appointment Card ─────────────────────────────────────────────────
function AppointmentCard({ appt, onCancel, isUpdated }) {
  const sm = STATUS_META[appt.status] || STATUS_META.pending;
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this appointment?')) return;
    setCancelling(true);
    await onCancel(appt._id);
    setCancelling(false);
  };

  return (
    <div style={{ ...styles.card, ...(isUpdated ? styles.cardUpdated : {}) }}>
      {isUpdated && <span style={styles.updatedBadge}>UPDATED</span>}

      <div style={styles.cardHeader}>
        <div style={styles.docAvatar}>
          {appt.doctor?.name?.charAt(0).toUpperCase() || 'D'}
        </div>
        <div style={{ flex: 1 }}>
          <p style={styles.docName}>{appt.doctor?.name || 'Doctor'}</p>
          <p style={styles.docSpec}>
            {appt.doctor?.specialty}{appt.doctor?.hospital ? ` · ${appt.doctor.hospital}` : ''}
          </p>
        </div>
        <span style={{
          ...styles.statusBadge,
          background: sm.bg,
          color: sm.text,
          border: `1px solid ${sm.border}`,
        }}>
          {sm.label}
        </span>
      </div>

      <div style={styles.details}>
        <DetailRow
          label="Date"
          value={new Date(appt.date).toLocaleDateString('en-PK', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          })}
        />
        <DetailRow label="Time"   value={appt.time} />
        <DetailRow label="Type"   value={appt.type} />
        {appt.reason && <DetailRow label="Reason" value={appt.reason} />}
      </div>

      {/* ── Meeting Link (confirmed + link present) ── */}
      {appt.status === 'confirmed' && appt.meetingLink && (
        <a
          href={appt.meetingLink}
          target="_blank"
          rel="noreferrer"
          style={styles.meetingLink}
        >
          🔗 Join Online Consultation
        </a>
      )}

      {/* Waiting banner for confirmed but no link yet */}
      {appt.status === 'confirmed' && !appt.meetingLink && (
        <div style={styles.waitingLink}>
          ⏳ Waiting for doctor to add meeting link
        </div>
      )}

      {/* Cancel button for pending appointments */}
      {appt.status === 'pending' && (
        <button
          onClick={handleCancel}
          disabled={cancelling}
          style={styles.cancelBtn}
        >
          {cancelling ? 'Cancelling...' : 'Cancel Appointment'}
        </button>
      )}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={styles.detailRow}>
      <span style={styles.detailLabel}>{label}</span>
      <span style={styles.detailValue}>{value}</span>
    </div>
  );
}

// ── Main Patient Portal ─────────────────────────────────────────────────────
export default function PatientPortal() {
  const { socket } = useSocket();

  const [appointments, setAppointments] = useState([]);
  const [updatedIds, setUpdatedIds]     = useState(new Set());
  const [toasts, setToasts]             = useState([]);
  const [activeTab, setActiveTab]       = useState('all');
  const [loading, setLoading]           = useState(true);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/appointments/my`, {
        headers: getAuthHeader(),
      });
      setAppointments(res.data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err.response?.status, err.response?.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  // Socket: live status + meeting link updates
  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdate = (data) => {
      const updated = data.appointment;
      // Replace the whole appointment object so meetingLink is included
      setAppointments(prev =>
        prev.map(a => a._id === updated._id ? { ...a, ...updated } : a)
      );
      setUpdatedIds(prev => new Set(prev).add(updated._id));
      setToasts(prev => [...prev, { id: Date.now(), ...data }]);
      setTimeout(() => {
        setUpdatedIds(prev => {
          const s = new Set(prev);
          s.delete(updated._id);
          return s;
        });
      }, 10000);
    };

    socket.on('appointment_status_updated', handleStatusUpdate);
    return () => socket.off('appointment_status_updated', handleStatusUpdate);
  }, [socket]);

  // ✅ FIXED: correct cancel URL — was /cancel/${id}, must be /${id}/cancel
  const handleCancel = async (id) => {
    try {
      await axios.put(
        `${API}/api/appointments/${id}/cancel`,
        {},
        { headers: getAuthHeader() }
      );
      setAppointments(prev =>
        prev.map(a => a._id === id ? { ...a, status: 'cancelled' } : a)
      );
    } catch (err) {
      alert('Cancellation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const filtered = appointments.filter(a => {
    if (activeTab === 'all')       return true;
    if (activeTab === 'pending')   return a.status === 'pending';
    if (activeTab === 'confirmed') return a.status === 'confirmed';
    if (activeTab === 'cancelled') return a.status === 'cancelled';
    return true;
  });

  const pendingCount   = appointments.filter(a => a.status === 'pending').length;
  const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;

  return (
    <div style={styles.page}>

      {/* Toasts */}
      <div style={styles.toastContainer}>
        {toasts.map(t => (
          <StatusToast
            key={t.id}
            notification={t}
            onDismiss={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
          />
        ))}
      </div>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>My Appointments</h1>
          <p style={styles.subheading}>
            {confirmedCount} confirmed · {pendingCount} awaiting approval
          </p>
        </div>
        <button onClick={fetchAppointments} style={styles.refreshBtn} title="Refresh">
          ↻ Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div style={styles.summaryRow}>
        {[
          { label: 'Total',     value: appointments.length,                                       color: '#0ea5e9' },
          { label: 'Pending',   value: pendingCount,                                              color: '#f59e0b' },
          { label: 'Confirmed', value: confirmedCount,                                            color: '#10b981' },
          { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.summaryCard, borderTop: `4px solid ${s.color}` }}>
            <p style={{ ...styles.summaryValue, color: s.color }}>{s.value}</p>
            <p style={styles.summaryLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {['all', 'pending', 'confirmed', 'cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div style={styles.loadingWrap}>
          <div style={styles.spinner} />
          <p>Loading your appointments...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ fontSize: 40 }}>📭</p>
          <p>No {activeTab !== 'all' ? activeTab : ''} appointments yet.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {filtered.map(appt => (
            <AppointmentCard
              key={appt._id}
              appt={appt}
              onCancel={handleCancel}
              isUpdated={updatedIds.has(appt._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  page:         { fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: 900, margin: '0 auto' },
  header:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  heading:      { fontSize: 26, fontWeight: 700, margin: 0, color: '#0f172a' },
  subheading:   { fontSize: 14, color: '#64748b', marginTop: 4 },
  refreshBtn:   { padding: '8px 16px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#475569', cursor: 'pointer' },

  summaryRow:   { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 },
  summaryCard:  { background: '#fff', borderRadius: 16, padding: '16px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' },
  summaryValue: { fontSize: 28, fontWeight: 800, margin: 0 },
  summaryLabel: { fontSize: 13, color: '#64748b', margin: '4px 0 0' },

  tabs:         { display: 'flex', gap: 8, marginBottom: 20 },
  tab:          { padding: '8px 18px', borderRadius: 20, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontSize: 14, color: '#475569', fontWeight: 500 },
  tabActive:    { background: '#6366f1', color: '#fff', border: '1px solid #6366f1' },

  list:         { display: 'flex', flexDirection: 'column', gap: 16 },

  card:         { background: '#fff', borderRadius: 20, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f1f5f9', position: 'relative' },
  cardUpdated:  { border: '2px solid #6366f1', boxShadow: '0 0 0 4px rgba(99,102,241,0.1)' },
  updatedBadge: { position: 'absolute', top: -10, left: 16, background: '#6366f1', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 10, letterSpacing: 1 },

  cardHeader:   { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 },
  docAvatar:    { width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#0ea5e9)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20, flexShrink: 0 },
  docName:      { margin: 0, fontWeight: 700, fontSize: 16, color: '#0f172a' },
  docSpec:      { margin: '3px 0 0', fontSize: 13, color: '#64748b' },
  statusBadge:  { padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' },

  details:      { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16, background: '#f8fafc', borderRadius: 12, padding: 14 },
  detailRow:    { display: 'flex', flexDirection: 'column', gap: 2 },
  detailLabel:  { fontSize: 11, color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue:  { fontSize: 13, color: '#334155', fontWeight: 500 },

  meetingLink:  { display: 'block', textAlign: 'center', padding: '12px 0', background: '#eff6ff', color: '#1d4ed8', borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: 'none', marginBottom: 8, border: '1px solid #bfdbfe' },
  waitingLink:  { textAlign: 'center', padding: '10px 0', background: '#fefce8', color: '#92400e', borderRadius: 12, fontSize: 13, fontWeight: 500, marginBottom: 8, border: '1px solid #fde68a' },

  cancelBtn:    { width: '100%', padding: '10px 0', background: '#fff1f2', color: '#9f1239', border: '1px solid #fecdd3', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer' },

  loadingWrap:  { textAlign: 'center', padding: 60, color: '#94a3b8' },
  spinner:      { width: 36, height: 36, border: '3px solid #e2e8f0', borderTop: '3px solid #6366f1', borderRadius: '50%', margin: '0 auto 12px', animation: 'spin 0.8s linear infinite' },
  empty:        { textAlign: 'center', padding: 60, color: '#94a3b8' },

  toastContainer: { position: 'fixed', top: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 360 },
  toast:          { color: '#f8fafc', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.25)' },
  toastBody:      { flex: 1 },
  toastTitle:     { margin: 0, fontWeight: 600, fontSize: 14 },
  toastLink:      { display: 'inline-block', marginTop: 6, color: '#93c5fd', fontSize: 13, fontWeight: 600 },
  toastSub:       { margin: '4px 0 0', fontSize: 12, color: '#94a3b8' },
  toastClose:     { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 16, padding: 0 },
};