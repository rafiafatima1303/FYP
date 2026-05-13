import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, X } from 'lucide-react'

export default function SearchBar({
  value = '',
  onChange,
  onSubmit,
  placeholder = 'Search doctors, specialties...',
  className = '',
  size = 'md',
  showLocationFilter = false,
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState(value)
  const [location, setLocation] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSubmit) {
      onSubmit({ query, location })
    } else {
      navigate(`/doctors?search=${encodeURIComponent(query)}`)
    }
  }

  const handleChange = (e) => {
    setQuery(e.target.value)
    onChange?.(e.target.value)
  }

  const clear = () => {
    setQuery('')
    onChange?.('')
  }

  const sizeClasses = {
    sm: 'h-11 text-sm',
    md: 'h-13 text-base',
    lg: 'h-16 text-base',
  }

  return (
    <form onSubmit={handleSubmit} className={`w-full ${className}`}>
      <div className={`flex items-center bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden transition-all duration-200 focus-within:shadow-glass focus-within:border-primary-200 ${sizeClasses[size]}`}>
        {/* Search icon */}
        <div className="pl-4 pr-2 flex-shrink-0">
          <Search size={size === 'lg' ? 20 : 18} className="text-slate-400" />
        </div>

        {/* Input */}
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          className="flex-1 h-full bg-transparent text-brand-text placeholder-slate-400 font-body focus:outline-none pr-2"
        />

        {/* Clear */}
        {query && (
          <button
            type="button"
            onClick={clear}
            className="p-1 mr-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={14} />
          </button>
        )}

        {/* Location filter */}
        {showLocationFilter && (
          <div className="hidden sm:flex items-center border-l border-slate-100 pl-3 pr-2 gap-1">
            <MapPin size={15} className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="Location"
              className="w-28 h-full bg-transparent text-sm text-brand-text placeholder-slate-400 font-body focus:outline-none"
            />
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="flex-shrink-0 m-1.5 px-5 py-2 bg-gradient-primary text-white font-semibold text-sm rounded-xl hover:opacity-90 transition-opacity font-body"
        >
          Search
        </button>
      </div>
    </form>
  )
}
