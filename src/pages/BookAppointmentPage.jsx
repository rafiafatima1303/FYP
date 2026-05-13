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
              <p className="text-sm text-primary-600 font-body">{doctor?.specialty}</p>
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
          <Link to="/dashboard" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <CalendarCheck size={16} /> View Dashboard
          </Link>
          <button onClick={onDone} className="btn-secondary flex-1">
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

  // Fetch doctor from backend using MongoDB _id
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
  const result = await bookAppointment({
    doctorId: doctor._id,
    date: selectedDate.toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    }),
    time: selectedTime,
    notes,
    type: 'Consultation',
    appointmentType: appointmentType,    // ← ADD THIS
    onlineSlot: selectedTime,            // ← ADD THIS
  })
  if (result.success) {
    setSuccess(true)
  } else {
    setError(result.error)
  }

    if (result.success) {
      setSuccess(true)
    } else {
      setError(result.error)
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
    {/* In-Person Card */}
    <button
      onClick={() => setAppointmentType('in-person')}
      className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
        appointmentType === 'in-person'
          ? 'border-primary-500 bg-primary-50'
          : 'border-slate-200 hover:border-primary-300'
      }`}
    >
      <div className="text-3xl mb-3">🏥</div>
      <h4 className="font-display font-semibold text-brand-text">In-Person</h4>
      <p className="text-xs text-slate-500 font-body mt-1">
        Visit the doctor at their clinic or hospital
      </p>
      {appointmentType === 'in-person' && (
        <span className="mt-2 inline-block text-xs font-semibold text-primary-600 bg-primary-100 px-2 py-1 rounded-full">
          Selected ✓
        </span>
      )}
    </button>

    {/* Online Card */}
    <button
      onClick={() => setAppointmentType('online')}
      className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
        appointmentType === 'online'
          ? 'border-secondary-500 bg-secondary-50'
          : 'border-slate-200 hover:border-secondary-300'
      }`}
    >
      <div className="text-3xl mb-3">💻</div>
      <h4 className="font-display font-semibold text-brand-text">Online</h4>
      <p className="text-xs text-slate-500 font-body mt-1">
        Video consultation from home
      </p>
      {appointmentType === 'online' && (
        <span className="mt-2 inline-block text-xs font-semibold text-secondary-600 bg-secondary-100 px-2 py-1 rounded-full">
          Selected ✓
        </span>
      )}
    </button>
  </div>

  {/* Online info message */}
  {appointmentType === 'online' && (
    <div className="mt-4 p-3 bg-secondary-50 border border-secondary-100 rounded-xl">
      <p className="text-xs text-secondary-700 font-body">
        📋 <strong>Online Consultation:</strong> Your request will be sent to the doctor.
        A meeting link will be generated after approval.
      </p>
    </div>
  )}

  {/* In-person info */}
  {appointmentType === 'in-person' && (
    <div className="mt-4 p-3 bg-primary-50 border border-primary-100 rounded-xl flex items-start gap-2">
      <span className="text-lg">📍</span>
      <div>
        <p className="text-xs font-semibold text-primary-700 font-body">Visit Location:</p>
        <p className="text-xs text-primary-600 font-body">
          {doctor?.hospital} — {doctor?.area}, Faisalabad
        </p>
      </div>
    </div>
  )}
</div>
            {/* Doctor mini card */}
            <div className="bg-white rounded-2xl shadow-card p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center text-white font-bold font-display text-lg flex-shrink-0">
                {doctor.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <h2 className="font-display font-semibold text-brand-text">{doctor.name}</h2>
                <p className="text-sm text-primary-600 font-body">{doctor.specialty}</p>
                <p className="text-xs text-slate-500 font-body">{doctor.hospital}</p>
              </div>
            </div>
            {/* Appointment Type Selection */}
<div className="bg-white rounded-2xl shadow-card p-6">
  <h3 className="font-display font-semibold text-brand-text mb-5">
    Select Appointment Type
  </h3>
  <div className="grid grid-cols-2 gap-4">
    <button
      onClick={() => setAppointmentType('in-person')}
      className={'p-5 rounded-2xl border-2 text-left transition-all duration-200 ' +
        (appointmentType === 'in-person'
          ? 'border-primary-500 bg-primary-50'
          : 'border-slate-200 hover:border-primary-300')}
    >
      <div className="text-3xl mb-3">🏥</div>
      <h4 className="font-display font-semibold text-brand-text">In-Person</h4>
      <p className="text-xs text-slate-500 font-body mt-1">
        Visit the doctor at their clinic
      </p>
      {appointmentType === 'in-person' && (
        <span className="mt-2 inline-block text-xs font-semibold text-primary-600 bg-primary-100 px-2 py-1 rounded-full">
          Selected
        </span>
      )}
    </button>

    <button
      onClick={() => setAppointmentType('online')}
      className={'p-5 rounded-2xl border-2 text-left transition-all duration-200 ' +
        (appointmentType === 'online'
          ? 'border-secondary-500 bg-secondary-50'
          : 'border-slate-200 hover:border-secondary-300')}
    >
      <div className="text-3xl mb-3">💻</div>
      <h4 className="font-display font-semibold text-brand-text">Online</h4>
      <p className="text-xs text-slate-500 font-body mt-1">
        Video consultation from home
      </p>
      {appointmentType === 'online' && (
        <span className="mt-2 inline-block text-xs font-semibold text-secondary-600 bg-secondary-100 px-2 py-1 rounded-full">
          Selected
        </span>
      )}
    </button>
  </div>

  {appointmentType === 'online' && (
    <div className="mt-4 p-3 bg-secondary-50 border border-secondary-100 rounded-xl">
      <p className="text-xs text-secondary-700 font-body">
        Your request will be sent to the doctor.
        A meeting link will be generated after approval.
      </p>
    </div>
  )}

  {appointmentType === 'in-person' && (
    <div className="mt-4 p-3 bg-primary-50 border border-primary-100 rounded-xl flex items-start gap-2">
      <span className="text-lg">📍</span>
      <div>
        <p className="text-xs font-semibold text-primary-700 font-body">Visit Location:</p>
        <p className="text-xs text-primary-600 font-body">
          {doctor.hospital} — {doctor.area}, Faisalabad
        </p>
      </div>
    </div>
  )}
</div>

            {/* Step 1: Date */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <span className="text-white text-xs font-bold">1</span>
                </div>
                <h3 className="font-display font-semibold text-brand-text">Select Date</h3>
              </div>
              <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
              {selectedDate && (
                <p className="mt-3 text-sm text-accent-600 font-semibold font-body flex items-center gap-2">
                  <CheckCircle2 size={14} />
                  {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              )}
            </div>

            {/* Step 2: Time */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <span className="text-white text-xs font-bold">2</span>
                </div>
                <h3 className="font-display font-semibold text-brand-text">Select Time Slot</h3>
              </div>
              {availableSlots.length === 0 ? (
                <p className="text-sm text-slate-500 font-body">No slots available.</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {(doctor.slots || []).map(slot => (
                    <button
                      key={slot.time}
                      onClick={() => slot.available && setSelectedTime(slot.time)}
                      disabled={!slot.available}
                      className={`py-2.5 px-2 rounded-xl text-xs font-semibold font-body transition-all
                        ${!slot.available
                          ? 'bg-slate-50 text-slate-300 cursor-not-allowed line-through'
                          : selectedTime === slot.time
                          ? 'bg-gradient-primary text-white shadow-button'
                          : 'bg-slate-50 text-slate-700 hover:bg-primary-50 hover:text-primary-600'
                        }
                      `}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Step 3: Notes */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
                <h3 className="font-display font-semibold text-brand-text">
                  Add Notes <span className="text-slate-400 font-normal text-sm">(optional)</span>
                </h3>
              </div>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Describe your symptoms or reason for visit..."
                rows={3}
                className="input-field resize-none"
              />
            </div>
          </div>

          {/* Right: Summary */}
          <div>
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <h3 className="font-display font-semibold text-brand-text mb-5">Summary</h3>

              <div className="flex flex-col gap-4 mb-6">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <User size={15} className="text-primary-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-body">Patient</p>
                    <p className="text-sm font-semibold text-brand-text font-body">{user?.name || 'You'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <Calendar size={15} className={`flex-shrink-0 ${selectedDate ? 'text-accent-500' : 'text-slate-300'}`} />
                  <div>
                    <p className="text-xs text-slate-400 font-body">Date</p>
                    <p className="text-sm font-semibold text-brand-text font-body">
                      {selectedDate
                        ? selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'Not selected'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <Clock size={15} className={`flex-shrink-0 ${selectedTime ? 'text-accent-500' : 'text-slate-300'}`} />
                  <div>
                    <p className="text-xs text-slate-400 font-body">Time</p>
                    <p className="text-sm font-semibold text-brand-text font-body">
                      {selectedTime || 'Not selected'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-card rounded-xl">
                  <span className="text-sm font-semibold text-slate-700 font-body">Fee</span>
                  <span className="font-bold text-primary-600 font-display">Rs. {displayFee}</span>
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-500 font-body mb-4">{error}</p>
              )}

              <button
                onClick={handleBook}
                disabled={!canBook || loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CalendarCheck size={16} /> Confirm Booking
                  </>
                )}
              </button>

              {!canBook && (
                <p className="text-center text-xs text-slate-400 font-body mt-3">
                  Select a date and time to continue
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}