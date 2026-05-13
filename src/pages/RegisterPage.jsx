import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye, EyeOff, Mail, Lock, User, Phone,
  ArrowRight, CheckCircle2, Stethoscope, UserCircle,
  Building2, MapPin, DollarSign, Clock,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, isValidPassword } from '../utils/helpers'
import { authService } from '../services/api'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const SLOTS = ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
               '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM']
const SPECIALTIES = [
  'Cardiologist', 'Dermatologist', 'Neurologist', 'Pediatrician',
  'Gynecologist', 'Dentist', 'ENT Specialist', 'Orthopedic Surgeon',
  'Psychiatrist', 'General Physician', 'Urologist', 'Pulmonologist',
]
const AREAS = [
  'D Ground', 'Madina Town', 'Susan Road', 'Peoples Colony',
  'Satiana Road', 'Canal Road', 'Jinnah Colony', 'Gulberg',
  'Samanabad', 'Millat Town',
]

const requirements = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Contains a number', test: (p) => /\d/.test(p) },
  { label: 'Contains a letter', test: (p) => /[a-zA-Z]/.test(p) },
]

export default function RegisterPage() {
  const { register, loading, error, clearError, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('')  // 'patient' or 'doctor'
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState({})
  const [doctorLoading, setDoctorLoading] = useState(false)

  // Patient form
  const [patientForm, setPatientForm] = useState({
    firstName: '', lastName: '', email: '',
    phone: '', password: '', confirmPassword: '',
  })

  // Doctor form
  const [doctorForm, setDoctorForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    specialty: '', hospitalName: '', area: '', consultationFee: '',
    experience: '', qualification: '', about: '',
    availableDays: [], availableSlots: [],
    onlineAvailable: false, onlineSlots: [],
  })

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true })
  }, [isAuthenticated])

  useEffect(() => { clearError() }, [patientForm, doctorForm])

  // ── Patient submit ──────────────────────────────
  const handlePatientSubmit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!patientForm.firstName.trim()) v.firstName = 'Required'
    if (!patientForm.lastName.trim()) v.lastName = 'Required'
    if (!patientForm.email || !isValidEmail(patientForm.email)) v.email = 'Valid email required'
    if (!isValidPassword(patientForm.password)) v.password = 'Password must be 8+ chars with letter and number'
    if (patientForm.password !== patientForm.confirmPassword) v.confirmPassword = 'Passwords do not match'
    if (!agreed) v.agreed = 'Please accept terms'
    if (Object.keys(v).length > 0) { setErrors(v); return }
    setErrors({})
    const result = await register(patientForm)
    if (result.success) navigate('/dashboard', { replace: true })
  }

  // ── Doctor submit ──────────────────────────────
  const handleDoctorSubmit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!doctorForm.name.trim()) v.name = 'Required'
    if (!doctorForm.email || !isValidEmail(doctorForm.email)) v.email = 'Valid email required'
    if (!isValidPassword(doctorForm.password)) v.password = '8+ chars with letter and number'
    if (doctorForm.password !== doctorForm.confirmPassword) v.confirmPassword = 'Passwords do not match'
    if (!doctorForm.specialty) v.specialty = 'Required'
    if (!doctorForm.hospitalName.trim()) v.hospitalName = 'Required'
    if (!doctorForm.area) v.area = 'Required'
    if (!doctorForm.consultationFee) v.consultationFee = 'Required'
    if (!agreed) v.agreed = 'Please accept terms'
    if (Object.keys(v).length > 0) { setErrors(v); return }
    setErrors({})
    setDoctorLoading(true)
    try {
      const res = await authService.registerDoctor({
        ...doctorForm,
        consultationFee: Number(doctorForm.consultationFee),
        experience: Number(doctorForm.experience),
      })
      if (res.data.success) {
        // Store user in localStorage
        const userData = { ...res.data.user, token: res.data.token }
        localStorage.setItem('medisync_user', JSON.stringify(userData))
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Registration failed' })
    } finally {
      setDoctorLoading(false)
    }
  }

  const toggleDay = (day) => {
    setDoctorForm(f => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter(d => d !== day)
        : [...f.availableDays, day],
    }))
  }

  const toggleSlot = (slot) => {
    setDoctorForm(f => ({
      ...f,
      availableSlots: f.availableSlots.includes(slot)
        ? f.availableSlots.filter(s => s !== slot)
        : [...f.availableSlots, slot],
    }))
  }

  // ── Role Selection Screen ──────────────────────
  if (!role) {
    return (
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-brand-text mb-2">Create Account</h1>
          <p className="text-slate-500 font-body">Join MediSync — Choose your account type</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Patient Card */}
          <button
            onClick={() => setRole('patient')}
            className="p-6 rounded-2xl border-2 border-slate-200 hover:border-primary-400 hover:bg-primary-50 transition-all duration-200 text-left group"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center mb-4 group-hover:bg-primary-200 transition-colors">
              <UserCircle size={28} className="text-primary-600" />
            </div>
            <h3 className="font-display font-bold text-lg text-brand-text mb-1">Patient</h3>
            <p className="text-xs text-slate-500 font-body">
              Find doctors, book appointments, manage your health
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-primary-600 font-semibold font-body">
              Get Started <ArrowRight size={12} />
            </div>
          </button>

          {/* Doctor Card */}
          <button
            onClick={() => setRole('doctor')}
            className="p-6 rounded-2xl border-2 border-slate-200 hover:border-secondary-400 hover:bg-secondary-50 transition-all duration-200 text-left group"
          >
            <div className="w-14 h-14 rounded-2xl bg-secondary-100 flex items-center justify-center mb-4 group-hover:bg-secondary-200 transition-colors">
              <Stethoscope size={28} className="text-secondary-600" />
            </div>
            <h3 className="font-display font-bold text-lg text-brand-text mb-1">Doctor</h3>
            <p className="text-xs text-slate-500 font-body">
              Register your practice, manage appointments online
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-secondary-600 font-semibold font-body">
              Join as Doctor <ArrowRight size={12} />
            </div>
          </button>
        </div>

        <p className="text-center text-sm text-slate-600 font-body">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign in
          </Link>
        </p>
      </div>
    )
  }

  // ── Patient Registration Form ──────────────────
  if (role === 'patient') {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setRole('')}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
          >
            ←
          </button>
          <div>
            <h1 className="font-display font-bold text-2xl text-brand-text">Patient Registration</h1>
            <p className="text-slate-500 text-sm font-body">Create your patient account</p>
          </div>
        </div>

        <form onSubmit={handlePatientSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">First name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={patientForm.firstName}
                  onChange={e => setPatientForm(f => ({ ...f, firstName: e.target.value }))}
                  placeholder="Ali"
                  className={'input-field pl-9 text-sm ' + (errors.firstName ? 'border-red-300' : '')}
                />
              </div>
              {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Last name</label>
              <input
                value={patientForm.lastName}
                onChange={e => setPatientForm(f => ({ ...f, lastName: e.target.value }))}
                placeholder="Hassan"
                className={'input-field text-sm ' + (errors.lastName ? 'border-red-300' : '')}
              />
              {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={patientForm.email}
                onChange={e => setPatientForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className={'input-field pl-9 text-sm ' + (errors.email ? 'border-red-300' : '')}
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Phone <span className="text-slate-400 font-normal">(optional)</span></label>
            <div className="relative">
              <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={patientForm.phone}
                onChange={e => setPatientForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="03XX-XXXXXXX"
                className="input-field pl-9 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={patientForm.password}
                onChange={e => setPatientForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Create password"
                className={'input-field pl-9 pr-10 text-sm ' + (errors.password ? 'border-red-300' : '')}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {patientForm.password && (
              <div className="mt-1.5 flex flex-col gap-0.5">
                {requirements.map(r => (
                  <div key={r.label} className="flex items-center gap-1.5">
                    <CheckCircle2 size={11} className={r.test(patientForm.password) ? 'text-accent-500' : 'text-slate-300'} />
                    <span className={'text-xs font-body ' + (r.test(patientForm.password) ? 'text-accent-600' : 'text-slate-400')}>{r.label}</span>
                  </div>
                ))}
              </div>
            )}
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Confirm password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={patientForm.confirmPassword}
                onChange={e => setPatientForm(f => ({ ...f, confirmPassword: e.target.value }))}
                placeholder="Repeat password"
                className={'input-field pl-9 pr-10 text-sm ' + (errors.confirmPassword ? 'border-red-300' : '')}
              />
              <button type="button" onClick={() => setShowConfirm(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
          </div>

          <label className="flex items-start gap-2 cursor-pointer">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-primary-600" />
            <span className="text-xs text-slate-600 font-body">
              I agree to the <a href="#" className="text-primary-600">Terms</a> and <a href="#" className="text-primary-600">Privacy Policy</a>
            </span>
          </label>
          {errors.agreed && <p className="text-xs text-red-500">{errors.agreed}</p>}
          {error && <p className="text-xs text-red-500">{error}</p>}

          <button type="submit" disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-60">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</>
            ) : (
              <>Create Patient Account <ArrowRight size={15} /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 font-body mt-4">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary-600">Sign in</Link>
        </p>
      </div>
    )
  }

  // ── Doctor Registration Form ───────────────────
  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setRole('')}
          className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
          ←
        </button>
        <div>
          <h1 className="font-display font-bold text-2xl text-brand-text">Doctor Registration</h1>
          <p className="text-slate-500 text-sm font-body">Register your medical practice</p>
        </div>
      </div>

      <form onSubmit={handleDoctorSubmit} className="flex flex-col gap-4">
        {/* Personal Info */}
        <div className="p-4 bg-slate-50 rounded-2xl">
          <h3 className="font-display font-semibold text-sm text-slate-700 mb-3">Personal Information</h3>
          <div className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Full Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={doctorForm.name}
                  onChange={e => setDoctorForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Dr. Ahmed Khan"
                  className={'input-field pl-9 text-sm ' + (errors.name ? 'border-red-300' : '')}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={doctorForm.email}
                  onChange={e => setDoctorForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="doctor@email.com"
                  className={'input-field pl-9 text-sm ' + (errors.email ? 'border-red-300' : '')}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Phone</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={doctorForm.phone}
                  onChange={e => setDoctorForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="03XX-XXXXXXX"
                  className="input-field pl-9 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={doctorForm.password}
                    onChange={e => setDoctorForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Password"
                    className={'input-field pl-9 pr-9 text-sm ' + (errors.password ? 'border-red-300' : '')}
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Confirm</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={doctorForm.confirmPassword}
                    onChange={e => setDoctorForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    placeholder="Repeat"
                    className={'input-field pl-9 pr-9 text-sm ' + (errors.confirmPassword ? 'border-red-300' : '')}
                  />
                </div>
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <div className="p-4 bg-slate-50 rounded-2xl">
          <h3 className="font-display font-semibold text-sm text-slate-700 mb-3">Professional Information</h3>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Specialty</label>
                <select
                  value={doctorForm.specialty}
                  onChange={e => setDoctorForm(f => ({ ...f, specialty: e.target.value }))}
                  className={'input-field text-sm ' + (errors.specialty ? 'border-red-300' : '')}
                >
                  <option value="">Select...</option>
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.specialty && <p className="mt-1 text-xs text-red-500">{errors.specialty}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Experience (years)</label>
                <input
                  type="number"
                  value={doctorForm.experience}
                  onChange={e => setDoctorForm(f => ({ ...f, experience: e.target.value }))}
                  placeholder="10"
                  min="0" max="50"
                  className="input-field text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Qualification</label>
              <input
                value={doctorForm.qualification}
                onChange={e => setDoctorForm(f => ({ ...f, qualification: e.target.value }))}
                placeholder="MBBS, FCPS (Cardiology)"
                className="input-field text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Hospital / Clinic Name</label>
              <div className="relative">
                <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={doctorForm.hospitalName}
                  onChange={e => setDoctorForm(f => ({ ...f, hospitalName: e.target.value }))}
                  placeholder="Allied Hospital Faisalabad"
                  className={'input-field pl-9 text-sm ' + (errors.hospitalName ? 'border-red-300' : '')}
                />
              </div>
              {errors.hospitalName && <p className="mt-1 text-xs text-red-500">{errors.hospitalName}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Area</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={doctorForm.area}
                    onChange={e => setDoctorForm(f => ({ ...f, area: e.target.value }))}
                    className={'input-field pl-9 text-sm ' + (errors.area ? 'border-red-300' : '')}
                  >
                    <option value="">Select area...</option>
                    {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                {errors.area && <p className="mt-1 text-xs text-red-500">{errors.area}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">Fee (PKR)</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={doctorForm.consultationFee}
                    onChange={e => setDoctorForm(f => ({ ...f, consultationFee: e.target.value }))}
                    placeholder="2000"
                    className={'input-field pl-9 text-sm ' + (errors.consultationFee ? 'border-red-300' : '')}
                  />
                </div>
                {errors.consultationFee && <p className="mt-1 text-xs text-red-500">{errors.consultationFee}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 font-body mb-1.5">About / Bio</label>
              <textarea
                value={doctorForm.about}
                onChange={e => setDoctorForm(f => ({ ...f, about: e.target.value }))}
                placeholder="Brief professional description..."
                rows={2}
                className="input-field text-sm resize-none"
              />
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="p-4 bg-slate-50 rounded-2xl">
          <h3 className="font-display font-semibold text-sm text-slate-700 mb-3">
            <Clock size={14} className="inline mr-1" />
            Availability
          </h3>

          <div className="mb-3">
            <label className="block text-xs font-semibold text-slate-600 font-body mb-2">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-all ' +
                    (doctorForm.availableDays.includes(day)
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300')}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-xs font-semibold text-slate-600 font-body mb-2">Available Time Slots</label>
            <div className="flex flex-wrap gap-2">
              {SLOTS.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-all ' +
                    (doctorForm.availableSlots.includes(slot)
                      ? 'bg-secondary-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-secondary-300')}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={doctorForm.onlineAvailable}
              onChange={e => setDoctorForm(f => ({ ...f, onlineAvailable: e.target.checked }))}
              className="w-4 h-4 accent-secondary-600"
            />
            <span className="text-xs font-semibold text-slate-700 font-body">
              💻 Available for Online Consultations
            </span>
          </label>
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-primary-600" />
          <span className="text-xs text-slate-600 font-body">
            I agree to the <a href="#" className="text-primary-600">Terms</a> and <a href="#" className="text-primary-600">Privacy Policy</a>
          </span>
        </label>
        {errors.agreed && <p className="text-xs text-red-500">{errors.agreed}</p>}
        {errors.submit && <p className="text-xs text-red-500">{errors.submit}</p>}

        <button
          type="submit"
          disabled={doctorLoading}
          className="btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-60"
        >
          {doctorLoading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Registering...</>
          ) : (
            <><Stethoscope size={15} /> Register as Doctor</>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-slate-600 font-body mt-4">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600">Sign in</Link>
      </p>
    </div>
  )
}