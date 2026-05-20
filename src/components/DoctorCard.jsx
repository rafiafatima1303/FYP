import React from 'react'
import { Link } from 'react-router-dom'
import { Star, MapPin, Clock, ChevronRight, Briefcase } from 'lucide-react'


export default function DoctorCard({ doctor, variant = 'default' }) {
  if (!doctor) return null

  // Handle both backend (_id) and frontend (id) formats
  const doctorId = doctor._id || doctor.id
  const displayFee = doctor.consultationFee || doctor.fee || 0

  const {
    name,
    specialty,
    area,
    location,
    rating,
    reviewCount,
    experience,
    availableToday,
    nextAvailable,
    initials,
    avatarColor = 'from-primary-500 to-secondary-500',
    tags = [],
    slots = [],
  } = doctor

  // Generate initials if not provided
  const displayInitials = initials || name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="doctor-card group relative">
      {/* Availability badge */}
      {availableToday && (
        <div className="absolute top-4 right-4 z-10">
          <span className="badge bg-accent-50 text-accent-600">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-500 animate-pulse" />
            Available Today
          </span>
        </div>
      )}

      <div className="p-6">
        {/* Avatar + info */}
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white font-bold font-display text-xl flex-shrink-0 shadow-md`}>
            {displayInitials}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-semibold text-brand-text text-base leading-tight truncate group-hover:text-primary-600 transition-colors">
              {name}
            </h3>
            <p className="text-sm text-primary-600 font-medium font-body mt-0.5">{specialty}</p>
            <div className="flex items-center gap-1 mt-1">
              <MapPin size={12} className="text-slate-400 flex-shrink-0" />
              <span className="text-xs text-slate-500 font-body truncate">
                {area ? `${area}, Faisalabad` : 'Faisalabad'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-2 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-center gap-0.5 mb-0.5">
              <Star size={12} className="text-amber-400 fill-amber-400" />
              <span className="font-bold text-sm text-brand-text font-display">{rating}</span>
            </div>
            <p className="text-xs text-slate-500 font-body">({reviewCount})</p>
          </div>
          <div className="text-center p-2 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-center gap-0.5 mb-0.5">
              <Briefcase size={12} className="text-primary-400" />
              <span className="font-bold text-sm text-brand-text font-display">{experience}y</span>
            </div>
            <p className="text-xs text-slate-500 font-body">Exp.</p>
          </div>
          <div className="text-center p-2 bg-slate-50 rounded-xl">
            <span className="font-bold text-sm text-brand-text font-display block">
              Rs.{displayFee}
            </span>
            <p className="text-xs text-slate-500 font-body">Fee</p>
          </div>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags.slice(0, 3).map(tag => (
              <span key={tag} className="badge bg-primary-50 text-primary-600 text-xs">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Next available */}
        <div className="flex items-center gap-2 mb-4 p-3 bg-gradient-card rounded-xl">
          <Clock size={14} className="text-secondary-500 flex-shrink-0" />
          <span className="text-xs text-slate-600 font-body">
            Next: <span className="font-semibold text-slate-800">
              {nextAvailable || (availableToday ? 'Today' : 'Tomorrow')}
            </span>
          </span>
        </div>

        {/* CTA */}
        <Link
          to={`/doctors/${doctorId}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-primary-50 text-primary-600 font-semibold text-sm font-body hover:bg-gradient-primary hover:text-white transition-all duration-200 group/btn"
        >
          View Profile
          <ChevronRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  )
}
