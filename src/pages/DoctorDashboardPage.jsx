import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { appointmentService } from '../services/api'
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Video,
  Bell,
  Stethoscope,
  User,
  MapPin,
  DollarSign,
  Activity,
} from 'lucide-react'

// ── Helper to get patient name ───────────────────
function getPatientName(appointment) {
  if (appointment.user && appointment.user.name) return appointment.user.name
  if (appointment.patientName) return appointment.patientName
  return 'Patient'
}

// ── Appointment Card ─────────────────────────────
function AppointmentCard(props) {
  var appointment = props.appointment
  var onApprove = props.onApprove
  var onReject = props.onReject

  var isOnline = appointment.appointmentType === 'online'
  var patientName = getPatientName(appointment)
  var initials = patientName.slice(0, 2).toUpperCase()
  var approvalStatus = appointment.approvalStatus || 'pending'

  return (
    <div className="p-4 bg-white rounded-2xl border border-slate-100 hover:shadow-card transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold font-display text-sm flex-shrink-0">
            {initials}
          </div>
          <div>
            <h4 className="font-semibold text-sm text-brand-text font-display">
              {patientName}
            </h4>
            <p className="text-xs text-slate-500 font-body">{appointment.type || 'Consultation'}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
                <Calendar size={11} className="text-primary-400" />
                {appointment.date}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
                <Clock size={11} className="text-primary-400" />
                {appointment.time}
              </div>
            </div>
            <span
              className={
                'mt-1 inline-block text-xs font-semibold px-2 py-0.5 rounded-full ' +
                (isOnline
                  ? 'bg-secondary-50 text-secondary-600'
                  : 'bg-slate-100 text-slate-600')
              }
            >
              {isOnline ? 'Online' : 'In-Person'}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0">
          {approvalStatus === 'pending' ? (
            <div className="flex gap-2">
              <button
                onClick={function () { onApprove(appointment._id) }}
                className="flex items-center gap-1 px-3 py-1.5 bg-accent-50 text-accent-600 text-xs font-semibold rounded-lg hover:bg-accent-100 transition-colors font-body"
              >
                <CheckCircle2 size={13} />
                Approve
              </button>
              <button
                onClick={function () { onReject(appointment._id) }}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-500 text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors font-body"
              >
                <XCircle size={13} />
                Reject
              </button>
            </div>
          ) : approvalStatus === 'approved' ? (
            <span className="badge bg-accent-50 text-accent-600 text-xs">
              Approved
            </span>
          ) : (
            <span className="badge bg-red-50 text-red-500 text-xs">
              Rejected
            </span>
          )}
        </div>
      </div>

      {approvalStatus === 'approved' && appointment.meetingLink ? (
        <div className="mt-3 p-3 bg-secondary-50 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video size={14} className="text-secondary-600" />
            <span className="text-xs font-semibold text-secondary-700 font-body">
              Meeting Ready
            </span>
          </div>
          <a
            href={appointment.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-secondary-600 hover:underline font-body"
          >
            Join Meeting
          </a>
        </div>
      ) : null}

      {appointment.notes ? (
        <div className="mt-3 p-2 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-600 font-body">
            <strong>Patient note:</strong> {appointment.notes}
          </p>
        </div>
      ) : null}
    </div>
  )
}

// ── Main Doctor Dashboard ────────────────────────
export default function DoctorDashboardPage() {
  var authData = useAuth()
  var user = authData.user

  var appointmentsState = useState([])
  var appointments = appointmentsState[0]
  var setAppointments = appointmentsState[1]

  var loadingState = useState(true)
  var loading = loadingState[0]
  var setLoading = loadingState[1]

  var activeTabState = useState('pending')
  var activeTab = activeTabState[0]
  var setActiveTab = activeTabState[1]

  var displayName = user ? user.name : 'Doctor'
  var initials = displayName.slice(0, 2).toUpperCase()

  function fetchAppointments() {
    setLoading(true)
    appointmentService.getMyAppointments()
      .then(function (res) {
        setAppointments(res.data.appointments || [])
      })
      .catch(function (err) {
        console.error('Failed to load appointments:', err.message)
      })
      .finally(function () {
        setLoading(false)
      })
  }

  useEffect(function () {
    fetchAppointments()
  }, [])

  function handleApprove(id) {
    appointmentService.approve(id)
      .then(function () {
        alert('Appointment approved! Meeting link generated.')
        fetchAppointments()
      })
      .catch(function (err) {
        alert('Failed to approve: ' + err.message)
      })
  }

  function handleReject(id) {
    appointmentService.reject(id)
      .then(function () {
        alert('Appointment rejected.')
        fetchAppointments()
      })
      .catch(function (err) {
        alert('Failed to reject: ' + err.message)
      })
  }

  var pending = appointments.filter(function (a) {
    return a.approvalStatus === 'pending'
  })
  var approved = appointments.filter(function (a) {
    return a.approvalStatus === 'approved'
  })
  var rejected = appointments.filter(function (a) {
    return a.approvalStatus === 'rejected'
  })

  var filtered = appointments
  if (activeTab === 'pending') filtered = pending
  else if (activeTab === 'approved') filtered = approved
  else if (activeTab === 'rejected') filtered = rejected

  var tabs = [
    { key: 'pending', label: 'Pending (' + pending.length + ')' },
    { key: 'approved', label: 'Approved (' + approved.length + ')' },
    { key: 'rejected', label: 'Rejected (' + rejected.length + ')' },
  ]

  var stats = [
    {
      label: 'Pending',
      value: pending.length,
      color: 'from-amber-500 to-orange-500',
      icon: Clock,
    },
    {
      label: 'Approved',
      value: approved.length,
      color: 'from-accent-500 to-accent-600',
      icon: CheckCircle2,
    },
    {
      label: 'Total',
      value: appointments.length,
      color: 'from-primary-500 to-secondary-500',
      icon: Calendar,
    },
  ]

  return (
    <div className="min-h-screen bg-brand-bg">

      {/* Header */}
      <div className="bg-gradient-to-br from-secondary-700 via-secondary-600 to-primary-600 pt-8 pb-28 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold font-display text-xl border border-white/30">
                {initials}
              </div>
              <div>
                <p className="text-white/70 text-sm font-body">Doctor Dashboard</p>
                <h1 className="font-display font-bold text-2xl text-white">{displayName}</h1>
              </div>
            </div>

            {pending.length > 0 ? (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-500 rounded-xl">
                <Bell size={16} className="text-white" />
                <span className="text-white text-sm font-semibold font-body">
                  {pending.length} pending
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-16">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.map(function (stat) {
            var Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 hover:-translate-y-1 transition-transform duration-300 group"
              >
                <div
                  className={
                    'w-10 h-10 rounded-xl bg-gradient-to-br ' +
                    stat.color +
                    ' flex items-center justify-center mb-3 group-hover:scale-110 transition-transform'
                  }
                >
                  <Icon size={18} className="text-white" />
                </div>
                <p className="font-display font-bold text-2xl text-brand-text">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 font-body mt-0.5">
                  {stat.label} Appointments
                </p>
              </div>
            )
          })}
        </div>

        {/* Appointment Requests Section */}
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center">
                <Bell size={16} className="text-primary-600" />
              </div>
              <h2 className="font-display font-semibold text-lg text-brand-text">
                Appointment Requests
              </h2>
              {pending.length > 0 ? (
                <span className="w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                  {pending.length}
                </span>
              ) : null}
            </div>
            <button
              onClick={fetchAppointments}
              className="text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition-colors font-body"
            >
              Refresh
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-2 bg-slate-50 mx-6 mt-4 rounded-xl">
            {tabs.map(function (tab) {
              return (
                <button
                  key={tab.key}
                  onClick={function () { setActiveTab(tab.key) }}
                  className={
                    'flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-200 font-body ' +
                    (activeTab === tab.key
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700')
                  }
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* List */}
          <div className="p-6 flex flex-col gap-3">
            {loading ? (
              <div className="text-center py-10">
                <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-slate-500 text-sm font-body">Loading appointments...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-10">
                <Calendar size={40} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500 text-sm font-body font-semibold">
                  No {activeTab} appointments
                </p>
                <p className="text-slate-400 text-xs font-body mt-1">
                  {activeTab === 'pending'
                    ? 'New appointment requests will appear here'
                    : 'Nothing to show in this category'}
                </p>
              </div>
            ) : (
              filtered.map(function (apt) {
                return (
                  <AppointmentCard
                    key={apt._id || apt.id}
                    appointment={apt}
                    onApprove={handleApprove}
                    onReject={handleReject}
                  />
                )
              })
            )}
          </div>
        </div>

        {/* Doctor Profile Info */}
        {user && user.doctorProfile ? (
          <div className="mt-6 bg-white rounded-2xl shadow-card border border-slate-100 p-6">
            <h3 className="font-display font-semibold text-lg text-brand-text mb-5">
              Your Profile
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Stethoscope,
                  label: 'Specialty',
                  value: user.doctorProfile.specialty || 'Not set',
                  color: 'text-primary-500',
                  bg: 'bg-primary-50',
                },
                {
                  icon: MapPin,
                  label: 'Area',
                  value: user.doctorProfile.area || 'Not set',
                  color: 'text-secondary-500',
                  bg: 'bg-secondary-50',
                },
                {
                  icon: DollarSign,
                  label: 'Consultation Fee',
                  value: user.doctorProfile.consultationFee
                    ? 'Rs. ' + user.doctorProfile.consultationFee
                    : 'Not set',
                  color: 'text-accent-500',
                  bg: 'bg-accent-50',
                },
                {
                  icon: Activity,
                  label: 'Experience',
                  value: user.doctorProfile.experience
                    ? user.doctorProfile.experience + ' years'
                    : 'Not set',
                  color: 'text-amber-500',
                  bg: 'bg-amber-50',
                },
              ].map(function (item) {
                var Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className={'flex items-start gap-3 p-4 rounded-xl ' + item.bg}
                  >
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className={item.color} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-body">{item.label}</p>
                      <p className="text-sm font-semibold text-brand-text font-body">
                        {item.value}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
