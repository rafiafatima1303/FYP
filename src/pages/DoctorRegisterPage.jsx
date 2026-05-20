import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  User, Stethoscope, Mail, Lock, Building2, 
  MapPin, DollarSign, Briefcase, AlertCircle, Loader2 
} from 'lucide-react'

export default function DoctorRegisterPage() {
  const { registerDoctor } = useAuth() 
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialty: 'Cardiology',
    hospitalName: '', 
    area: 'Jail Road',
    consultationFee: '',
    experience: '',
    qualification: 'MBBS'
  })

  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    if (!formData.name.trim() || !formData.email.trim() || !formData.hospitalName.trim()) {
      setError('Profile generation rejected: Please complete all mandatory text values.')
      setSubmitting(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password validation failed: Must be at least 6 characters long.')
      setSubmitting(false)
      return
    }

    const sanitizedPayload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      phone: formData.phone.trim() || '0300-0000000',
      specialty: formData.specialty,
      hospitalName: formData.hospitalName.trim(),
      area: formData.area,
      consultationFee: Number(formData.consultationFee) || 1000,
      experience: Number(formData.experience) || 1,
      qualification: formData.qualification.trim() || 'MBBS',
      
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
      onlineAvailable: true,
      onlineSlots: ['06:00 PM', '07:00 PM', '08:00 PM'],
      about: `Dr. ${formData.name.replace(/^Dr\.\s*/i, '')} is an experienced ${formData.specialty} specialist practicing at ${formData.hospitalName} in Faisalabad.`
    }

    try {
      const result = await registerDoctor(sanitizedPayload)
      
      if (result.success) {
        navigate('/doctor/dashboard')
      } else {
        setError(result.error || 'The onboarding profile data could not be parsed by the server.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'A network communication error occurred during registration.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-6 sm:p-8 max-w-xl mx-auto mt-10 animate-fade-in">
      <div className="mb-6">
        <h2 className="font-display font-bold text-2xl text-brand-text">Practitioner Onboarding</h2>
        <p className="text-slate-500 text-xs font-body mt-1">Register your profile data properties to join the ecosystem</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 mb-6 bg-red-50 border border-red-100 rounded-2xl animate-slide-up">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
          <p className="text-xs text-red-600 font-body font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Full Name */}
        <div className="relative flex items-center">
          <User size={16} className="absolute left-3.5 text-slate-400" />
          <input
            type="text"
            name="name"
            required
            placeholder="Full Name (e.g., Dr. Ahmed Raza)"
            value={formData.name}
            onChange={handleChange}
            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Email & Password Row */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="relative flex items-center">
            <Mail size={16} className="absolute left-3.5 text-slate-400" />
            <input
              type="email"
              name="email"
              required
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div className="relative flex items-center">
            <Lock size={16} className="absolute left-3.5 text-slate-400" />
            <input
              type="password"
              name="password"
              required
              placeholder="Password (Min. 6 characters)"
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Specialty & Hospital Affiliation */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
            <Stethoscope size={16} className="text-slate-400 mr-2" />
            <select
              name="specialty"
              value={formData.specialty}
              onChange={handleChange}
              className="w-full bg-transparent text-sm font-body focus:outline-none"
            >
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Dermatology">Dermatology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Psychiatry">Psychiatry</option>
              <option value="Ophthalmology">Ophthalmology</option>
              <option value="Gynecology">Gynecology</option>
              <option value="General Medicine">General Medicine</option>
            </select>
          </div>

          <div className="relative flex items-center">
            <Building2 size={16} className="absolute left-3.5 text-slate-400" />
            <input
              type="text"
              name="hospitalName" 
              required
              placeholder="Hospital / Clinic Affiliation"
              value={formData.hospitalName}
              onChange={handleChange}
              className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Geographic Area & Phone Row */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
            <MapPin size={16} className="text-slate-400 mr-2" />
            <select
              name="area"
              value={formData.area}
              onChange={handleChange}
              className="w-full bg-transparent text-sm font-body focus:outline-none"
            >
              <option value="Jail Road">Jail Road</option>
              <option value="Peoples Colony">Peoples Colony</option>
              <option value="Satiana Road">Satiana Road</option>
              <option value="Gulberg Colony">Gulberg Colony</option>
              <option value="Susan Road">Susan Road</option>
              <option value="Kotwali Road">Kotwali Road</option>
              <option value="D Ground">D Ground</option>
              <option value="Millat Road">Millat Road</option>
              <option value="Batala Colony">Batala Colony</option>
              <option value="Chenab Colony">Chenab Colony</option>
            </select>
          </div>

          <div className="relative flex items-center">
            <input
              type="text"
              name="phone"
              placeholder="Contact Number (Optional)"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Fee, Experience, & Qualification Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="relative flex items-center">
            <DollarSign size={14} className="absolute left-3 text-slate-400" />
            <input
              type="number"
              name="consultationFee"
              required
              placeholder="Fee (Rs.)"
              value={formData.consultationFee}
              onChange={handleChange}
              className="w-full pl-8 pr-2 py-2.5 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="relative flex items-center">
            <Briefcase size={14} className="absolute left-3 text-slate-400" />
            <input
              type="number"
              name="experience"
              required
              placeholder="Exp. (Years)"
              value={formData.experience}
              onChange={handleChange}
              className="w-full pl-8 pr-2 py-2.5 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="relative flex items-center">
            <input
              type="text"
              name="qualification"
              required
              placeholder="Degree (e.g., MBBS)"
              value={formData.qualification}
              onChange={handleChange}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-body focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-bold font-body py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Processing Profile...
            </>
          ) : (
            'Complete Registration'
          )}
        </button>

        <p className="text-center text-xs font-body text-slate-400 mt-2">
          Already have a practitioner account?{' '}
          <Link to="/doctor/login" className="text-indigo-600 hover:underline font-semibold">
            Sign In here
          </Link>
        </p>
      </form>
    </div>
  )
}