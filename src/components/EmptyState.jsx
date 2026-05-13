import React from 'react'
import { Search, Calendar, AlertCircle } from 'lucide-react'

const icons = {
  search: Search,
  calendar: Calendar,
  error: AlertCircle,
}

export default function EmptyState({
  icon = 'search',
  title = 'Nothing found',
  description = 'Try adjusting your filters or search term.',
  action,
  className = '',
}) {
  const Icon = icons[icon] || Search

  return (
    <div className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}>
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-6">
        <Icon size={36} className="text-slate-400" />
      </div>
      <h3 className="font-display font-semibold text-xl text-brand-text mb-2">{title}</h3>
      <p className="text-slate-500 font-body text-sm max-w-xs mb-6">{description}</p>
      {action && action}
    </div>
  )
}
