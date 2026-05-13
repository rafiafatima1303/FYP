import React from 'react'
import { Link } from 'react-router-dom'
import { Star, Clock, ArrowRight } from 'lucide-react'

export default function RecommendationCard({ doctor }) {
  if (!doctor) return null

  // Handle both backend (_id) and frontend (id) formats
  const doctorId = doctor._id || doctor.id
  const displayFee = doctor.consultationFee || doctor.fee || 0

  const {
    name,
    specialty,
    rating,
    availableToday,
    nextAvailable,
    avatarColor = 'from-primary-500 to-secondary-500',
  } = doctor

  // Generate initials safely
  const initials = doctor.initials ||
    (name ? name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() : '??')

  return (
    <Link
      to={`/doctors/${doctorId}`}
      className="group flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-primary-200 hover:shadow-card transition-all duration-300"
    >
      {/* Avatar */}
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white font-bold font-display text-sm flex-shrink-0 shadow-sm`}>
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm text-brand-text font-display truncate group-hover:text-primary-600 transition-colors">
          {name}
        </h4>
        <p className="text-xs text-slate-500 font-body">{specialty}</p>
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-0.5">
            <Star size={11} className="text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold text-slate-700">{rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} className={availableToday ? 'text-accent-500' : 'text-slate-400'} />
            <span className="text-xs text-slate-500 font-body">
              {nextAvailable || (availableToday ? 'Today' : 'Tomorrow')}
            </span>
          </div>
        </div>
      </div>

      {/* Fee + arrow */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-sm font-bold text-brand-text font-display">
          Rs.{displayFee}
        </span>
        <ArrowRight size={14} className="text-slate-300 group-hover:text-primary-500 transition-all" />
      </div>
    </Link>
  )
}
