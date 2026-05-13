import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Bell,
  Settings,
  ChevronRight,
  Plus,
  Star,
  Heart,
  Stethoscope,
  BarChart3,
  AlarmClock,
  Video,
  MapPin,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppointments } from '../context/AppointmentContext'
import { dummyUser } from '../data/user'
import { getRecommendedDoctors } from '../data/doctors'
import RecommendationCard from '../components/RecommendationCard'

// ── Helper functions ─────────────────────────────
function getDoctorName(appointment) {
  if (appointment.doctorName) return appointment.doctorName
  if (appointment.doctor && appointment.doctor.name) return appointment.doctor.name
  return 'Doctor'
}

function getSpecialty(appointment) {
  if (appointment.specialty) return appointment.specialty
  if (appointment.doctor && appointment.doctor.specialty) return appointment.doctor.specialty
  return ''
}

function getHospital(appointment) {
  if (appointment.hospital) return appointment.hospital
  if (appointment.doctor && appointment.doctor.hospital) return appointment.doctor.hospital
  return ''
}

function getDoctorId(appointment) {
  if (appointment.doctorId) return appointment.doctorId
  if (appointment.doctor && appointment.doctor._id) return appointment.doctor._id
  return ''
}

function getInitials(name) {
  if (!name) return 'DR'
  return name
    .split(' ')
    .filter(function (n) { return n.length > 0 })
    .map(function (n) { return n[0] })
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

// ── Config objects ───────────────────────────────
var statusConfig = {
  upcoming: {
    label: 'Upcoming',
    color: 'bg-primary-50 text-primary-600',
    dot: 'bg-primary-500',
  },
  completed: {
    label: 'Completed',
    color: 'bg-accent-50 text-accent-600',
    dot: 'bg-accent-500',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-50 text-red-500',
    dot: 'bg-red-400',
  },
}

var approvalConfig = {
  pending: {
    label: 'Pending Approval',
    color: 'bg-amber-50 text-amber-600',
  },
  approved: {
    label: 'Approved',
    color: 'bg-accent-50 text-accent-600',
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-red-50 text-red-500',
  },
}

// ── AppointmentRow Component ─────────────────────
function AppointmentRow(props) {
  var appointment = props.appointment
  var onCancel = props.onCancel

  var statusKey = appointment.status || 'upcoming'
  var status = statusConfig[statusKey] || statusConfig.upcoming
  var isOnline = appointment.appointmentType === 'online'
  var approvalKey = appointment.approvalStatus || 'approved'
  var approval = approvalConfig[approvalKey] || approvalConfig.approved
  var doctorName = getDoctorName(appointment)
  var specialty = getSpecialty(appointment)
  var initials = appointment.initials || getInitials(doctorName)
  var avatarColor = appointment.avatarColor || 'from-primary-500 to-secondary-500'
  var aptId = appointment._id || appointment.id
  var doctorId = getDoctorId(appointment)

  return (
    <div className="flex items-start sm:items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-primary-100 hover:shadow-card transition-all duration-200">
      <div
        className={'w-12 h-12 rounded-xl bg-gradient-to-br ' + avatarColor + ' flex items-center justify-center text-white font-bold font-display text-sm flex-shrink-0'}
      >
        {initials}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h4 className="font-semibold text-sm text-brand-text font-display truncate">
            {doctorName}
          </h4>
          <span className={'badge ' + status.color + ' text-xs'}>
            <span className={'w-1.5 h-1.5 rounded-full ' + status.dot} />
            {status.label}
          </span>
          <span
            className={
              'badge text-xs ' +
              (isOnline ? 'bg-secondary-50 text-secondary-600' : 'bg-slate-100 text-slate-600')
            }
          >
            {isOnline ? 'Online' : 'In-Person'}
          </span>
        </div>

        <p className="text-xs text-slate-500 font-body">{specialty}</p>

        <div className="flex items-center gap-3 mt-1.5">
          <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
            <Calendar size={11} className="text-primary-400" />
            {appointment.date}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
            <Clock size={11} className="text-primary-400" />
            {appointment.time}
          </div>
        </div>

        {isOnline && appointment.approvalStatus ? (
          <span className={'mt-1.5 inline-block text-xs font-semibold px-2 py-0.5 rounded-full ' + approval.color}>
            {approval.label}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {isOnline && appointment.approvalStatus === 'approved' && appointment.meetingLink ? (
          <a
            href={appointment.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-primary rounded-lg hover:opacity-90 transition-opacity font-body"
          >
            <Video size={12} />
            Join
          </a>
        ) : null}

        {appointment.status === 'upcoming' ? (
          <div className="flex items-center gap-2">
            <Link
              to={'/doctors/' + doctorId}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors font-body"
            >
              View
              <ChevronRight size={12} />
            </Link>
            <button
              onClick={function () { onCancel(aptId) }}
              className="px-3 py-1.5 text-xs font-semibold text-slate-500 bg-slate-50 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors font-body"
            >
              Cancel
            </button>
          </div>
        ) : null}

        {appointment.status === 'completed' ? (
          <Link
            to={'/doctors/' + doctorId}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-accent-600 bg-accent-50 rounded-lg hover:bg-accent-100 transition-colors font-body"
          >
            Rebook
            <ChevronRight size={12} />
          </Link>
        ) : null}
      </div>
    </div>
  )
}

// ── MeetingCard Component ────────────────────────
function MeetingCard(props) {
  var appointment = props.appointment
  var doctorName = getDoctorName(appointment)
  var specialty = getSpecialty(appointment)
  var hospital = getHospital(appointment)
  var initials = appointment.initials || getInitials(doctorName)
  var avatarColor = appointment.avatarColor || 'from-secondary-500 to-primary-500'
  var approvalKey = appointment.approvalStatus || 'pending'
  var approval = approvalConfig[approvalKey] || approvalConfig.pending

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-secondary-200 hover:shadow-card transition-all duration-200">
      <div
        className={'w-12 h-12 rounded-xl bg-gradient-to-br ' + avatarColor + ' flex items-center justify-center text-white font-bold font-display text-sm flex-shrink-0'}
      >
        {initials}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm text-brand-text font-display truncate">
          {doctorName}
        </h4>
        <p className="text-xs text-slate-500 font-body">{specialty}</p>
        {hospital !== '' ? (
          <p className="text-xs text-slate-400 font-body truncate">{hospital}</p>
        ) : null}
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
            <Calendar size={11} className="text-secondary-400" />
            {appointment.date}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500 font-body">
            <Clock size={11} className="text-secondary-400" />
            {appointment.time}
          </div>
        </div>
        <span className={'mt-1.5 inline-block text-xs font-semibold px-2 py-0.5 rounded-full ' + approval.color}>
          {approval.label}
        </span>
      </div>

      {appointment.approvalStatus === 'approved' && appointment.meetingLink ? (
        <a
          href={appointment.meetingLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-gradient-primary text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity font-body shadow-button"
        >
          <Video size={13} />
          Join Meeting
        </a>
      ) : (
        <div className="flex-shrink-0 px-4 py-2 bg-slate-100 text-slate-400 text-xs font-semibold rounded-xl font-body">
          {appointment.approvalStatus === 'rejected' ? 'Rejected' : 'Awaiting'}
        </div>
      )}
    </div>
  )
}

// ── Main DashboardPage Component ─────────────────
export default function DashboardPage() {
  var authData = useAuth()
  var user = authData.user

  var appointmentData = useAppointments()
  var appointments = appointmentData.appointments
  var cancelAppointment = appointmentData.cancelAppointment
  var fetchAppointments = appointmentData.fetchAppointments

  var recommended = getRecommendedDoctors(null, null, 3)
  var activeTabState = useState('all')
  var activeTab = activeTabState[0]
  var setActiveTab = activeTabState[1]

  var onlineMeetingsState = useState([])
  var onlineMeetings = onlineMeetingsState[0]
  var setOnlineMeetings = onlineMeetingsState[1]

  var displayName = user ? user.name : dummyUser.name
  var initials = getInitials(displayName)

  useEffect(function () {
    if (fetchAppointments) {
      fetchAppointments()
    }
  }, [])

  useEffect(function () {
    var online = appointments.filter(function (a) {
      return a.appointmentType === 'online'
    })
    setOnlineMeetings(online)
  }, [appointments])

  var upcoming = appointments.filter(function (a) { return a.status === 'upcoming' })
  var completed = appointments.filter(function (a) { return a.status === 'completed' })
  var cancelled = appointments.filter(function (a) { return a.status === 'cancelled' })
  var online = appointments.filter(function (a) { return a.appointmentType === 'online' })
  var approvedOnline = online.filter(function (a) { return a.approvalStatus === 'approved' })

  var filteredAppointments = appointments
  if (activeTab === 'upcoming') filteredAppointments = upcoming
  else if (activeTab === 'completed') filteredAppointments = completed
  else if (activeTab === 'cancelled') filteredAppointments = cancelled
  else if (activeTab === 'online') filteredAppointments = online

  var stats = [
    {
      label: 'Total Appointments',
      value: appointments.length,
      icon: Calendar,
      color: 'from-primary-500 to-secondary-500',
      change: '+2 this month',
    },
    {
      label: 'Upcoming',
      value: upcoming.length,
      icon: AlarmClock,
      color: 'from-secondary-500 to-accent-500',
      change: upcoming.length > 0 ? 'Next in 3 days' : 'None scheduled',
    },
    {
      label: 'Completed',
      value: completed.length,
      icon: CheckCircle2,
      color: 'from-accent-500 to-accent-600',
      change: 'All successful',
    },
    {
      label: 'Online Sessions',
      value: online.length,
      icon: Video,
      color: 'from-purple-500 to-primary-500',
      change: approvedOnline.length + ' approved',
    },
  ]

  var tabs = [
    { key: 'all', label: 'All' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'online', label: 'Online' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ]

  var quickActions = [
    { label: 'Find a Doctor', to: '/doctors', icon: Stethoscope, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Book In-Person', to: '/doctors', icon: MapPin, color: 'text-accent-600', bg: 'bg-accent-50' },
    { label: 'Book Online', to: '/doctors', icon: Video, color: 'text-secondary-600', bg: 'bg-secondary-50' },
    { label: 'Health Report', to: '#', icon: BarChart3, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  var healthItems = [
    { label: 'Blood Group', value: dummyUser.bloodGroup, icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Age', value: '35', icon: User, color: 'text-primary-500', bg: 'bg-primary-50' },
    { label: 'Member Since', value: '2023', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Doctors Visited', value: completed.length || 8, icon: Stethoscope, color: 'text-secondary-500', bg: 'bg-secondary-50' },
  ]

  var howItWorks = [
    { step: '1', text: 'Book an online consultation with any doctor' },
    { step: '2', text: 'Doctor reviews and approves your request' },
    { step: '3', text: 'A meeting link is generated automatically' },
    { step: '4', text: 'Join the video call at your scheduled time' },
  ]

  var nextUpcoming = upcoming.length > 0 ? upcoming[0] : null
  var nextDoctorName = nextUpcoming ? getDoctorName(nextUpcoming) : ''
  var nextSpecialty = nextUpcoming ? getSpecialty(nextUpcoming) : ''
  var nextInitials = nextUpcoming ? (nextUpcoming.initials || getInitials(nextDoctorName)) : ''
  var nextAvatarColor = nextUpcoming ? (nextUpcoming.avatarColor || 'from-primary-500 to-secondary-500') : ''

  return (
    <div className="min-h-screen bg-brand-bg">

      {/* Header */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-600 pt-8 pb-28 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold font-display text-xl border border-white/30">
                {initials}
              </div>
              <div>
                <p className="text-white/70 text-sm font-body">Good day,</p>
                <h1 className="font-display font-bold text-2xl text-white">
                  {displayName.split(' ')[0]}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors">
                <Bell size={18} />
              </button>
              <button className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors">
                <Settings size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-16">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(function (stat) {
            var Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 hover:-translate-y-1 transition-transform duration-300 group"
              >
                <div className={'w-10 h-10 rounded-xl bg-gradient-to-br ' + stat.color + ' flex items-center justify-center mb-3 group-hover:scale-110 transition-transform'}>
                  <Icon size={18} className="text-white" />
                </div>
                <p className="font-display font-bold text-2xl text-brand-text">{stat.value}</p>
                <p className="text-xs text-slate-500 font-body mt-0.5">{stat.label}</p>
                <p className="text-xs text-accent-600 font-semibold font-body mt-1.5">{stat.change}</p>
              </div>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">

            {/* Online Meetings */}
            {onlineMeetings.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-secondary-100 flex items-center justify-center">
                      <Video size={16} className="text-secondary-600" />
                    </div>
                    <h2 className="font-display font-semibold text-lg text-brand-text">
                      Online Consultations
                    </h2>
                  </div>
                  <span className="badge bg-secondary-50 text-secondary-600 text-xs">
                    {onlineMeetings.length} session(s)
                  </span>
                </div>
                <div className="p-6 flex flex-col gap-3">
                  {onlineMeetings.map(function (meeting) {
                    return (
                      <MeetingCard key={meeting._id || meeting.id} appointment={meeting} />
                    )
                  })}
                </div>
                <div className="mx-6 mb-6 p-4 bg-secondary-50 border border-secondary-100 rounded-xl">
                  <p className="text-xs text-secondary-700 font-body">
                    Book online, doctor approves, get meeting link, join session.
                  </p>
                </div>
              </div>
            ) : null}

            {/* Appointments */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-slate-50">
                <h2 className="font-display font-semibold text-lg text-brand-text">My Appointments</h2>
                <Link
                  to="/doctors"
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition-colors font-body"
                >
                  <Plus size={12} />
                  Book New
                </Link>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 p-2 bg-slate-50 mx-6 mt-4 rounded-xl overflow-x-auto">
                {tabs.map(function (tab) {
                  return (
                    <button
                      key={tab.key}
                      onClick={function () { setActiveTab(tab.key) }}
                      className={
                        'flex-shrink-0 py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-200 font-body ' +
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
                {filteredAppointments.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar size={36} className="text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm font-body">No appointments in this category</p>
                    <Link
                      to="/doctors"
                      className="mt-3 inline-block text-xs font-semibold text-primary-600 hover:underline font-body"
                    >
                      Find a doctor
                    </Link>
                  </div>
                ) : (
                  filteredAppointments.map(function (apt) {
                    return (
                      <AppointmentRow
                        key={apt._id || apt.id}
                        appointment={apt}
                        onCancel={cancelAppointment}
                      />
                    )
                  })
                )}
              </div>
            </div>

            {/* Health Profile */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-lg text-brand-text">Health Profile</h2>
                <button className="text-xs text-primary-600 font-semibold font-body hover:underline">Edit</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {healthItems.map(function (item) {
                  var Icon = item.icon
                  return (
                    <div key={item.label} className={item.bg + ' rounded-2xl p-4 text-center'}>
                      <Icon size={18} className={item.color + ' mx-auto mb-2'} />
                      <p className="font-display font-bold text-lg text-brand-text">{item.value}</p>
                      <p className="text-xs text-slate-500 font-body">{item.label}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
              <h3 className="font-display font-semibold text-base text-brand-text mb-4">Quick Actions</h3>
              <div className="flex flex-col gap-2">
                {quickActions.map(function (item) {
                  var Icon = item.icon
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                    >
                      <div className={'w-9 h-9 rounded-xl ' + item.bg + ' flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform'}>
                        <Icon size={16} className={item.color} />
                      </div>
                      <span className="text-sm font-semibold text-slate-700 font-body">{item.label}</span>
                      <ChevronRight size={14} className="text-slate-300 ml-auto group-hover:text-slate-500 transition-colors" />
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Next Appointment */}
            {nextUpcoming ? (
              <div className="bg-gradient-to-br from-primary-600 to-secondary-500 rounded-2xl p-5 text-white">
                <div className="flex items-center gap-2 mb-4">
                  <AlarmClock size={15} className="text-white/80" />
                  <span className="text-xs font-semibold text-white/80 font-body uppercase tracking-wide">
                    Next Appointment
                  </span>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold font-display text-sm border border-white/30 flex-shrink-0">
                    {nextInitials}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm font-display">{nextDoctorName}</p>
                    <p className="text-white/70 text-xs font-body">{nextSpecialty}</p>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full mt-1 inline-block bg-white/20 text-white">
                      {nextUpcoming.appointmentType === 'online' ? 'Online' : 'In-Person'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-white/80 font-body">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={13} />
                    {nextUpcoming.date}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} />
                    {nextUpcoming.time}
                  </div>
                </div>
                {nextUpcoming.appointmentType === 'online' &&
                  nextUpcoming.approvalStatus === 'approved' &&
                  nextUpcoming.meetingLink ? (
                  <a
                    href={nextUpcoming.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-white text-primary-600 font-semibold text-sm rounded-xl hover:bg-white/90 transition-colors font-body"
                  >
                    <Video size={15} />
                    Join Meeting Now
                  </a>
                ) : null}
              </div>
            ) : null}

            {/* Recommendations */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={15} className="text-secondary-500" />
                <h3 className="font-display font-semibold text-sm text-slate-700">Recommended</h3>
              </div>
              <div className="flex flex-col gap-3">
                {recommended.map(function (doc) {
                  return <RecommendationCard key={doc.id} doctor={doc} />
                })}
              </div>
            </div>

            {/* How it works */}
            <div className="bg-gradient-to-br from-secondary-50 to-primary-50 rounded-2xl p-5 border border-secondary-100">
              <h3 className="font-display font-semibold text-sm text-brand-text mb-3">
                How Online Consultation Works
              </h3>
              <div className="flex flex-col gap-3">
                {howItWorks.map(function (item) {
                  return (
                    <div key={item.step} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-600 font-display">{item.step}</span>
                      </div>
                      <p className="text-xs text-slate-600 font-body">{item.text}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
