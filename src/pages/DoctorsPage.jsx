import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, SlidersHorizontal, X } from 'lucide-react'
import SearchBar from '../components/SearchBar'
import DoctorCard from '../components/DoctorCard'
import LoadingSpinner, { DoctorCardSkeleton } from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { useDoctors } from '../hooks/useDoctors'
import { specialties, locations } from '../data/doctors'


export default function DoctorsPage() {
  const [searchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const { doctors, loading, filters, setFilters } = useDoctors({
    search: searchParams.get('search') || '',
    specialty: searchParams.get('specialty') || 'All Specialties',
  })

  const activeFilterCount = [
    filters.specialty !== 'All Specialties',
    filters.location !== 'All Locations',
    filters.availableToday,
  ].filter(Boolean).length

  const handleSearchChange = (value) => {
    setFilters(f => ({ ...f, search: value }))
  }

  const clearFilters = () => {
    setFilters({ search: filters.search, specialty: 'All Specialties', location: 'All Locations', availableToday: false })
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Page header */}
      <div className="bg-gradient-to-br from-primary-700 to-secondary-600 pt-10 pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mb-2">Find a Doctor</h1>
          <p className="text-white/70 font-body mb-8">Search from {500}+ verified healthcare specialists</p>
          <SearchBar
            value={filters.search}
            onChange={handleSearchChange}
            onSubmit={({ query }) => setFilters(f => ({ ...f, search: query }))}
            placeholder="Search name, specialty, or condition..."
            size="md"
            className="max-w-2xl"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-16">
        {/* Filter bar */}
        <div className="glass-card p-4 mb-8 flex flex-wrap items-center gap-3">
          {/* Specialty filter */}
          <select
            value={filters.specialty}
            onChange={e => setFilters(f => ({ ...f, specialty: e.target.value }))}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-body text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
          >
            {specialties.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Location filter */}
          <select
            value={filters.location}
            onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-body text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
          >
            {locations.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          {/* Available today toggle */}
          <label className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-primary-300 transition-colors">
            <div
              onClick={() => setFilters(f => ({ ...f, availableToday: !f.availableToday }))}
              className={`w-9 h-5 rounded-full transition-colors duration-200 relative cursor-pointer ${filters.availableToday ? 'bg-accent-500' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${filters.availableToday ? 'left-4.5 translate-x-0.5' : 'left-0.5'}`} />
            </div>
            <span className="text-sm font-body text-slate-600">Available today</span>
          </label>

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors font-body"
            >
              <X size={14} /> Clear ({activeFilterCount})
            </button>
          )}

          {/* Results count */}
          <div className="ml-auto text-sm text-slate-500 font-body">
            {loading ? 'Searching...' : `${doctors.length} doctor${doctors.length !== 1 ? 's' : ''} found`}
          </div>
        </div>

        {/* Results grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => <DoctorCardSkeleton key={i} />)}
          </div>
        ) : doctors.length === 0 ? (
          <EmptyState
            icon="search"
            title="No doctors found"
            description="Try a different search term or adjust your filters to find the right doctor."
            action={
              <button onClick={clearFilters} className="btn-primary">
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {doctors.map(doc => {
  const docId = doc._id || doc.id
  return (
    <div key={docId} className="relative animate-fade-in">
      <DoctorCard doctor={doc} />
    </div>
  )
})}
          </div>
        )}
      </div>
    </div>
  )
}
