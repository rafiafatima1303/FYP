import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Clock, CheckCircle2, User,
  CalendarCheck, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { doctorService } from '../services/api'
import { useAppointments } from '../context/AppointmentContext'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function MiniCalendar({ selectedDate, onSelect }) {
  const [viewDate, setViewDate] = useState(new Date())
  const today = new Date()

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const isPast = (d) => {
    const dt = new Date(year, month, d)
    dt.setHours(0,0,0,0)
    const t = new Date()
    t.setHours(0,0,0,0)
    return dt < t
  }

  const isSelected = (d) => {
    if (!selectedDate || !d) return false
    return new Date(year, month, d).toDateString() === selectedDate.toDateString()
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={16} className="text-slate-600" />
        </button>
        <span className="font-display font-semibold text-sm text-brand-text">
          {MONTHS[month]} {year}
        </span>
        <button
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ChevronRight size={16} className="text-slate-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS.map(d => (
          <div key={d} className="text-center text-xs text-slate-400 font-semibold font-body py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => (
          <div key={i} className="aspect-square">
            {d ? (
              <button
                onClick={() => !isPast(d) && onSelect(new Date(year, month, d))}
                disabled={isPast(d)}
                className={`w-full h-full rounded-lg text-xs font-body font-medium transition-all
                  ${isPast(d) ? 'text-slate-200 cursor-not-allowed' :
                    isSelected(d) ? 'bg-gradient-primary text-white shadow-button' :
                    'hover:bg-primary-50 text-slate-700'}
                  ${new Date(year, month, d).toDateString() === today.toDateString() && !isSelected(d) ? 'ring-2 ring-primary-200' : ''}
                `}
              >
                {d}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

function SuccessScreen({ doctor, date, time, onDone }) {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center animate-slide-up">
        <div className="w-24 h-24 rounded-full bg-accent-50 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={48} className="text-accent-500" />
        </div>
        <h1 className="font-display font-bold text-3xl text-brand-text mb-3">
          Appointment Confirmed!
        </h1>
        <p className="text-slate-500 font-body mb-8">
          Your appointment with <strong>{doctor?.name}</strong> has been booked for{' '}
          <strong>{date?.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
          {' '}at <strong>{time}</strong>.
        </p>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 mb-6 text-left">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold font-display text-lg">
              {doctor?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <p className="font-semibold text-brand-text font-display">{doctor?.name}</p>
              <p className="text-sm text-primary-600 font-body">{doctor?.specialty || doctor?.specialization}</p>
              <p className="text-xs text-slate-500 font-body">{doctor?.hospital}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm text-slate-600 font-body">
              <Calendar size={14} className="text-primary-400" />
              {date?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 font-body">
              <Clock size={14} className="text-primary-400" />
              {time}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/dashboard" className="btn-primary flex-1 flex items-center justify-center gap-2 bg-primary-500 text-white py-2.5 rounded-xl font-semibold">
            <CalendarCheck size={16} /> View Dashboard
          </Link>
          <button onClick={onDone} className="btn-secondary flex-1 bg-slate-100 py-2.5 rounded-xl font-semibold">
            Book Another
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BookAppointmentPage() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const { bookAppointment, loading } = useAppointments()
  const { user } = useAuth()

  const [doctor, setDoctor] = useState(null)
  const [loadingDoctor, setLoadingDoctor] = useState(true)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [notes, setNotes] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)
  const [appointmentType, setAppointmentType] = useState('in-person') 

  // Fetch doctor details from backend using parametric component id
  useEffect(() => {
    const fetchDoctor = async () => {
      setLoadingDoctor(true)
      try {
        const res = await doctorService.getById(doctorId)
        setDoctor(res.data.doctor)
      } catch (err) {
        console.error('Doctor not found:', err.message)
        setDoctor(null)
      } finally {
        setLoadingDoctor(false)
      }
    }
    fetchDoctor()
  }, [doctorId])

  if (loadingDoctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    )
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          icon="search"
          title="Doctor not found"
          action={<Link to="/doctors" className="btn-primary">Browse Doctors</Link>}
        />
      </div>
    )
  }

  if (success) {
    return (
      <SuccessScreen
        doctor={doctor}
        date={selectedDate}
        time={selectedTime}
        onDone={() => {
          setSuccess(false)
          setSelectedDate(null)
          setSelectedTime(null)
          setNotes('')
        }}
      />
    )
  }

  const availableSlots = (doctor.slots || []).filter(s => s.available)
  const canBook = selectedDate && selectedTime
  const displayFee = doctor.fee || doctor.consultationFee || 0

const handleBook = async () => {
    if (!canBook) return
    setError(null)
    
    // 1. Sanitize the date to an ISO format that Mongoose will accept without parsing errors
    const isoDate = new Date(selectedDate);
    isoDate.setHours(12, 0, 0, 0); // Sets a fixed noon time to avoid timezone offset issues

    // 2. Dispatch payload
    const result = await bookAppointment({
      doctor: doctor._id, 
      date: isoDate.toISOString(), // ◄ Universal format: "2026-05-20T12:00:00.000Z"
      time: selectedTime,
      reason: notes, 
      type: appointmentType === 'online' ? 'Online' : 'In-Person',
    })

    if (result.success) {
      setSuccess(true)
    } else {
      // Catch specific backend error strings
      setError(result.error || 'The system could not process this booking slot.')
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-700 to-secondary-600 pt-8 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/70 hover:text-white text-sm font-body mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <h1 className="font-display font-bold text-3xl text-white">Book Appointment</h1>
          <p className="text-white/70 font-body mt-1">Schedule a session with {doctor.name}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: booking form */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Appointment Type Selection */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-display font-semibold text-brand-text mb-5">
                Select Appointment Type
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setAppointmentType('in-person')}
                  className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                    appointmentType === 'in-person' ? 'border-primary-500 bg-primary-50' : 'border-slate-200'
                  }`}
                >
                  <div className="text-3xl mb-3">🏥</div>
                  <h4 className="font-display font-semibold text-brand-text">In-Person</h4>
                  <p className="text-xs text-slate-500 font-body mt-1">Visit the clinic</p>
                </button>

                <button
                  type="button"
                  onClick={() => setAppointmentType('online')}
                  className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                    appointmentType === 'online' ? 'border-secondary-500 bg-secondary-50' : 'border-slate-200'
                  }`}
                >
                  <div className="text-3xl mb-3">💻</div>
                  <h4 className="font-display font-semibold text-brand-text">Online</h4>
                  <p className="text-xs text-slate-500 font-body mt-1">Video consultation</p>
                </button>
              </div>
            </div>

            {/* Step 1: Date */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-xs font-bold">1</div>
                <h3 className="font-display font-semibold text-brand-text">Select Date</h3>
              </div>
              <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
            </div>

            {/* Step 2: Time */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-xs font-bold">2</div>
                <h3 className="font-display font-semibold text-brand-text">Select Time Slot</h3>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {(doctor.slots || []).map(slot => (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => slot.available && setSelectedTime(slot.time)}
                    disabled={!slot.available}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold font-body transition-all
                      ${!slot.available ? 'bg-slate-50 text-slate-300 cursor-not-allowed line-through' :
                        selectedTime === slot.time ? 'bg-primary-500 text-white' : 'bg-slate-50 text-slate-700'
                      }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Notes */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-display font-semibold text-brand-text mb-4">Add Notes</h3>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Describe symptoms..."
                rows={3}
                className="w-full p-3 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Right Summary Panel */}
          <div>
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <h3 className="font-display font-semibold text-brand-text mb-5">Summary</h3>
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                  <span className="text-slate-500">Patient:</span>
                  <span className="font-semibold">{user?.name || 'You'}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-semibold">{selectedDate ? selectedDate.toLocaleDateString() : 'Not selected'}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                  <span className="text-slate-500">Time:</span>
                  <span className="font-semibold">{selectedTime || 'Not selected'}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-primary-50 rounded-xl text-sm font-bold text-primary-600">
                  <span>Fee:</span>
                  <span>Rs. {displayFee}</span>
                </div>
              </div>

              {error && <p className="text-xs text-red-500 mb-4">{error}</p>}

              <button
                type="button"
                onClick={handleBook}
                disabled={!canBook || loading}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}