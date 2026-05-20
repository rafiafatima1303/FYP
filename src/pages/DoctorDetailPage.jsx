import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Star, MapPin, Clock, Briefcase, GraduationCap, Building2,
  Globe, ArrowLeft, CalendarCheck, CheckCircle2, TrendingUp,
} from 'lucide-react'
import { getDoctorById, getRecommendedDoctors, doctors as localDoctors } from '../data/doctors'
import { doctorService } from '../services/api'
import RecommendationCard from '../components/RecommendationCard'
import EmptyState from '../components/EmptyState'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function DoctorDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true)
      try {
        // Try backend first (MongoDB _id)
        const res = await doctorService.getById(id)
        const d = res.data.doctor

        // Defensive field mapping fallback rules to align backend formats with the UI
        setDoctor({
          id: d._id || d.id,
          name: d.name,
          specialty: d.specialty,
          location: 'Faisalabad',
          area: d.area || 'Faisalabad',
          rating: d.rating || 4.8,
          reviewCount: d.reviewCount || 12,
          experience: d.experience || 5,
          consultationFee: d.consultationFee || d.fee || 0,
          availableToday: d.availableToday !== undefined ? d.availableToday : true,
          nextAvailable: d.availableToday ? 'Today' : 'Tomorrow',
          languages: d.languages || ['Urdu', 'English'],
          education: d.education || d.qualification || 'MBBS',
          hospital: d.hospital || 'Clinic Center',
          about: d.about || 'No description provided.',
          initials: d.name ? d.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'DR',
          avatarColor: 'from-primary-500 to-secondary-500',
          tags: d.tags || [],
          slots: d.slots || [
            { time: '10:00 AM', available: true },
            { time: '11:00 AM', available: true },
            { time: '02:00 PM', available: true }
          ],
        })
      } catch (err) {
        console.warn('Backend doctor fetch failed, trying local store mapping:', err.message)
        // Try local data by numeric id fallback loop
        const local = getDoctorById(id)
        if (local) {
          setDoctor(local)
        } else {
          setNotFound(true)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDoctor()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading doctor profile..." />
      </div>
    )
  }

  if (notFound || !doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          icon="search"
          title="Doctor not found"
          description="The doctor you're looking for doesn't exist."
          action={<Link to="/doctors" className="btn-primary">Back to Doctors</Link>}
        />
      </div>
    )
  }

  const recommended = getRecommendedDoctors(doctor.specialty, doctor.id, 4)
  const availableSlots = (doctor.slots || []).filter(s => s.available)
  const displayFee = doctor.consultationFee || doctor.fee || 0

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate(`/login`)
    } else {
      navigate(`/book/${doctor.id}`)
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero banner */}
      <div className="bg-gradient-to-br from-primary-700 to-secondary-600 pt-8 pb-32 px-4">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/70 hover:text-white text-sm font-body mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 pb-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Profile card */}
            <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${doctor.avatarColor} flex items-center justify-center text-white font-bold font-display text-3xl flex-shrink-0 shadow-md`}>
                  {doctor.initials}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-text">{doctor.name}</h1>
                      <p className="text-primary-600 font-semibold font-body mt-1">{doctor.specialty}</p>
                    </div>
                    {doctor.availableToday && (
                      <span className="badge bg-accent-50 text-accent-600">
                        <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
                        Available Today
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4 mt-4">
                    <div className="flex items-center gap-1.5">
                      <Star size={16} className="text-amber-400 fill-amber-400" />
                      <span className="font-bold text-brand-text">{doctor.rating}</span>
                      <span className="text-slate-500 text-sm font-body">({doctor.reviewCount} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 text-sm font-body">
                      <MapPin size={15} className="text-slate-400" />
                      {doctor.area}, Faisalabad
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 text-sm font-body">
                      <Briefcase size={15} className="text-slate-400" />
                      {doctor.experience} years exp.
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {(doctor.tags || []).map(tag => (
                      <span key={tag} className="badge bg-primary-50 text-primary-600">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8">
              <h2 className="font-display font-semibold text-xl text-brand-text mb-4">About</h2>
              <p className="text-slate-600 font-body leading-relaxed">{doctor.about}</p>
            </div>

            {/* Details Grid */}
            <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8">
              <h2 className="font-display font-semibold text-xl text-brand-text mb-6">Details</h2>
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  { icon: GraduationCap, label: 'Education', value: doctor.education },
                  { icon: Building2, label: 'Hospital', value: doctor.hospital },
                  { icon: Globe, label: 'Languages', value: (doctor.languages || []).join(', ') },
                  { icon: Briefcase, label: 'Experience', value: `${doctor.experience} years` },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-100 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className="text-primary-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-body mb-0.5">{label}</p>
                      <p className="text-sm font-semibold text-brand-text font-body">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Summary Column */}
          <div className="flex flex-col gap-6">
            {/* Booking interaction card */}
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <h2 className="font-display font-semibold text-lg text-brand-text mb-1">Book Appointment</h2>
              <div className="flex items-center gap-2 mb-5">
                <span className="font-display font-bold text-2xl text-primary-600">
                  Rs. {displayFee}
                </span>
                <span className="text-slate-400 text-sm font-body">/ session</span>
              </div>

              <div className="flex items-center gap-2 p-3 bg-gradient-card rounded-xl mb-5">
                <Clock size={15} className="text-secondary-500" />
                <span className="text-sm font-body text-slate-600">
                  Next: <span className="font-semibold text-slate-800">
                    {doctor.availableToday ? 'Today' : 'Tomorrow'}
                  </span>
                </span>
              </div>

              {/* Available slots */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide font-body mb-3">
                  Available Slots
                </p>
                {availableSlots.length === 0 ? (
                  <p className="text-sm text-slate-500 font-body">No slots available today.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {availableSlots.slice(0, 4).map(slot => (
                      <div key={slot.time} className="flex items-center gap-1.5 px-3 py-2 bg-accent-50 border border-accent-100 rounded-xl">
                        <CheckCircle2 size={12} className="text-accent-500" />
                        <span className="text-xs font-semibold text-slate-700 font-body">{slot.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={handleBook} className="btn-primary w-full flex items-center justify-center gap-2">
                <CalendarCheck size={16} />
                Book Appointment
              </button>

              {!isAuthenticated && (
                <p className="text-center text-xs text-slate-400 font-body mt-3">
                  You'll need to{' '}
                  <Link to="/login" className="text-primary-600 hover:underline">sign in</Link>
                  {' '}to book
                </p>
              )}
            </div>

            {/* Recommended Specialists Panel */}
            {recommended.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={15} className="text-secondary-500" />
                  <h3 className="font-display font-semibold text-sm text-slate-700">Similar Specialists</h3>
                </div>
                <div className="flex flex-col gap-3">
                  {recommended.map(doc => (
                    <RecommendationCard key={doc.id} doctor={doc} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}