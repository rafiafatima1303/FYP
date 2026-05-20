import React, { useState, useEffect, useCallback } from 'react'
import {
  Calendar,
  Clock,
  User,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  Filter,
  RefreshCw,
  Stethoscope,
} from 'lucide-react'

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS = {
  pending:   { label: 'Pending',   color: 'text-amber-600',   bg: 'bg-amber-50',   dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', color: 'text-accent-600',  bg: 'bg-accent-50',  dot: 'bg-accent-500' },
  cancelled: { label: 'Cancelled', color: 'text-red-500',     bg: 'bg-red-50',     dot: 'bg-red-400'   },
}

// ─── API HELPERS ──────────────────────────────────────────────────────────────
// Replace BASE_URL with your actual backend URL (e.g. http://localhost:5000/api)
const BASE_URL = '/api'

async function fetchAppointments(doctorId, token) {
  const res = await fetch(`${BASE_URL}/appointments/doctor/${doctorId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('Failed to fetch appointments')
  return res.json()          // expects: { appointments: [...] }
}

async function updateAppointmentStatus(appointmentId, status, token) {
  const res = await fetch(`${BASE_URL}/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to update appointment')
  return res.json()          // expects: { appointment: { ...updated } }
}

// ─── APPOINTMENT CARD ─────────────────────────────────────────────────────────
function AppointmentCard({ appointment, onConfirm, onCancel, loading }) {
  const {
    _id,
    patient,
    date,
    time,
    reason,
    status = 'pending',
    type = 'In-Person',
  } = appointment

  const statusCfg  = STATUS[status] || STATUS.pending
  const isPending  = status === 'pending'
  const isActionLoading = loading === _id

  const patientName     = patient?.name     || 'Patient'
  const patientPhone    = patient?.phone    || patient?.contact || '—'
  const patientInitials = patientName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-PK', { weekday: 'short', month: 'short', day: 'numeric' })
    : '—'

  return (
    <div className="doctor-card group relative overflow-hidden">
      {/* Colored left accent bar */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl ${
          status === 'confirmed' ? 'bg-accent-500' :
          status === 'cancelled' ? 'bg-red-400' :
          'bg-amber-400'
        }`}
      />

      <div className="p-5 pl-6">
        {/* Header row */}
        <div className="flex items-start justify-between mb-4">
          {/* Patient info */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold font-display text-sm flex-shrink-0 shadow-md">
              {patientInitials}
            </div>
            <div>
              <p className="font-display font-semibold text-brand-text text-sm leading-tight">
                {patientName}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <Phone size={11} className="text-slate-400" />
                <span className="text-xs text-slate-500 font-body">{patientPhone}</span>
              </div>
            </div>
          </div>

          {/* Status badge */}
          <span className={`badge ${statusCfg.bg} ${statusCfg.color} text-xs flex-shrink-0`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} ${status === 'pending' ? 'animate-pulse' : ''}`} />
            {statusCfg.label}
          </span>
        </div>

        {/* Date / Time / Type row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <Calendar size={13} className="text-primary-400 mb-1" />
            <span className="text-xs font-semibold text-brand-text font-display text-center leading-tight">
              {formattedDate}
            </span>
          </div>
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <Clock size={13} className="text-secondary-500 mb-1" />
            <span className="text-xs font-semibold text-brand-text font-display">{time || '—'}</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <Stethoscope size={13} className="text-primary-400 mb-1" />
            <span className="text-xs font-semibold text-brand-text font-display">{type}</span>
          </div>
        </div>

        {/* Reason */}
        {reason && (
          <div className="mb-4 p-3 bg-gradient-card rounded-xl">
            <p className="text-xs text-slate-500 font-body leading-relaxed">
              <span className="font-semibold text-slate-700">Reason: </span>
              {reason}
            </p>
          </div>
        )}

        {/* Action buttons — only for pending appointments */}
        {isPending && (
          <div className="flex gap-2">
            <button
              onClick={() => onConfirm(_id)}
              disabled={isActionLoading}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-accent-50 text-accent-600 font-semibold text-xs font-body hover:bg-accent-500 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isActionLoading ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <CheckCircle size={13} />
              )}
              Confirm
            </button>
            <button
              onClick={() => onCancel(_id)}
              disabled={isActionLoading}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-red-50 text-red-500 font-semibold text-xs font-body hover:bg-red-500 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isActionLoading ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <XCircle size={13} />
              )}
              Cancel
            </button>
          </div>
        )}

        {/* Confirmed/Cancelled message */}
        {!isPending && (
          <div className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl ${statusCfg.bg}`}>
            {status === 'confirmed'
              ? <CheckCircle size={13} className="text-accent-500" />
              : <XCircle size={13} className="text-red-400" />
            }
            <span className={`text-xs font-semibold font-body ${statusCfg.color}`}>
              Appointment {statusCfg.label}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState({ filter }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-4">
        <Calendar size={28} className="text-primary-300" />
      </div>
      <p className="font-display font-semibold text-brand-text mb-1">No appointments</p>
      <p className="text-sm text-slate-500 font-body">
        {filter === 'all'
          ? 'You have no appointments yet.'
          : `No ${filter} appointments to show.`}
      </p>
    </div>
  )
}

// ─── STATS BAR ────────────────────────────────────────────────────────────────
function StatsBar({ appointments }) {
  const total     = appointments.length
  const pending   = appointments.filter(a => a.status === 'pending').length
  const confirmed = appointments.filter(a => a.status === 'confirmed').length
  const cancelled = appointments.filter(a => a.status === 'cancelled').length

  const stats = [
    { label: 'Total',     value: total,     color: 'text-brand-text',  bg: 'bg-slate-50'   },
    { label: 'Pending',   value: pending,   color: 'text-amber-600',   bg: 'bg-amber-50'   },
    { label: 'Confirmed', value: confirmed, color: 'text-accent-600',  bg: 'bg-accent-50'  },
    { label: 'Cancelled', value: cancelled, color: 'text-red-500',     bg: 'bg-red-50'     },
  ]

  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      {stats.map(({ label, value, color, bg }) => (
        <div key={label} className={`${bg} rounded-2xl p-3 text-center`}>
          <p className={`font-display font-bold text-xl ${color}`}>{value}</p>
          <p className="text-xs text-slate-500 font-body mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  )
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
/**
 * DoctorAppointments
 *
 * Props:
 *   doctorId  {string}  – The logged-in doctor's _id
 *   token     {string}  – JWT auth token
 *
 * How to use in your dashboard page:
 *   import DoctorAppointments from './DoctorAppointments'
 *   <DoctorAppointments doctorId={user._id} token={authToken} />
 *
 * Backend endpoints expected:
 *   GET  /api/appointments/doctor/:doctorId   → { appointments: [...] }
 *   PATCH /api/appointments/:id/status        → { appointment: {...} }
 *     body: { status: 'confirmed' | 'cancelled' }
 *
 * Each appointment object shape:
 *   {
 *     _id, date, time, reason, status, type,
 *     patient: { name, phone }
 *   }
 *
 * Real-time note:
 *   This component polls every 30s (POLL_INTERVAL) for updates.
 *   For true real-time, swap polling for a socket.io listener:
 *     socket.on('appointment:updated', (updated) => { ... })
 *   See the comment block inside useEffect below.
 */

const POLL_INTERVAL = 30_000 // 30 seconds

export default function DoctorAppointments({ doctorId, token }) {
  const [appointments, setAppointments] = useState([])
  const [filter, setFilter]             = useState('all')
  const [loading, setLoading]           = useState(null)   // appointmentId being acted on
  const [fetching, setFetching]         = useState(true)
  const [error, setError]               = useState(null)
  const [lastUpdated, setLastUpdated]   = useState(null)

  // ── Fetch appointments ────────────────────────────────────────────────────
  const loadAppointments = useCallback(async (silent = false) => {
    if (!doctorId || !token) return
    if (!silent) setFetching(true)
    setError(null)
    try {
      const data = await fetchAppointments(doctorId, token)
      setAppointments(data.appointments || [])
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
    } finally {
      setFetching(false)
    }
  }, [doctorId, token])

  // Initial load + polling
  useEffect(() => {
    loadAppointments()
    const interval = setInterval(() => loadAppointments(true), POLL_INTERVAL)
    return () => clearInterval(interval)

    /* ── Socket.io alternative (comment out polling above and use this) ──
    import { io } from 'socket.io-client'
    const socket = io(BASE_URL, { auth: { token } })

    socket.on('connect', () => loadAppointments())

    socket.on('appointment:updated', (updated) => {
      setAppointments(prev =>
        prev.map(a => a._id === updated._id ? updated : a)
      )
      setLastUpdated(new Date())
    })

    socket.on('appointment:new', (newAppt) => {
      setAppointments(prev => [newAppt, ...prev])
      setLastUpdated(new Date())
    })

    return () => socket.disconnect()
    ── end socket alternative ── */
  }, [loadAppointments])

  // ── Confirm / Cancel handlers ─────────────────────────────────────────────
  const handleAction = async (appointmentId, status) => {
    setLoading(appointmentId)
    try {
      const data = await updateAppointmentStatus(appointmentId, status, token)
      // Optimistically update local state immediately
      setAppointments(prev =>
        prev.map(a => a._id === appointmentId ? { ...a, status } : a)
      )
      // Optionally merge server response
      if (data.appointment) {
        setAppointments(prev =>
          prev.map(a => a._id === appointmentId ? data.appointment : a)
        )
      }
    } catch (err) {
      setError(`Could not ${status} appointment. Please try again.`)
    } finally {
      setLoading(null)
    }
  }

  const handleConfirm = (id) => handleAction(id, 'confirmed')
  const handleCancel  = (id) => handleAction(id, 'cancelled')

  // ── Filtered list ─────────────────────────────────────────────────────────
  const filtered = filter === 'all'
    ? appointments
    : appointments.filter(a => a.status === filter)

  // ── Filter tabs ───────────────────────────────────────────────────────────
  const tabs = [
    { key: 'all',       label: 'All'       },
    { key: 'pending',   label: 'Pending'   },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'cancelled', label: 'Cancelled' },
  ]

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-brand-text">Appointments</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-400 font-body mt-0.5">
              Last updated: {lastUpdated.toLocaleTimeString('en-PK')}
            </p>
          )}
        </div>
        <button
          onClick={() => loadAppointments()}
          disabled={fetching}
          className="flex items-center gap-2 py-2 px-4 rounded-xl bg-primary-50 text-primary-600 font-semibold text-sm font-body hover:bg-gradient-primary hover:text-white transition-all duration-200 disabled:opacity-50"
        >
          <RefreshCw size={14} className={fetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      {appointments.length > 0 && <StatsBar appointments={appointments} />}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 mb-5 bg-red-50 border border-red-100 rounded-2xl">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-600 font-body">{error}</p>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-400 hover:text-red-600 transition-colors text-xs font-body"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {tabs.map(({ key, label }) => {
          const count = key === 'all'
            ? appointments.length
            : appointments.filter(a => a.status === key).length
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-sm font-semibold font-body whitespace-nowrap transition-all duration-200 ${
                filter === key
                  ? 'bg-gradient-primary text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary-600'
              }`}
            >
              {label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === key ? 'bg-white/20' : 'bg-white text-slate-500'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      {fetching && appointments.length === 0 ? (
        // Skeleton loading
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="doctor-card p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-slate-200" />
                <div className="flex-1">
                  <div className="h-3 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-2.5 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[1,2,3].map(j => <div key={j} className="h-12 bg-slate-100 rounded-xl" />)}
              </div>
              <div className="h-8 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map(appt => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
              loading={loading}
            />
          ))}
        </div>
      )}
    </div>
  )
}