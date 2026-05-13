import React from 'react'

export default function LoadingSpinner({ size = 'md', text = 'Loading...', className = '' }) {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div
        className={`${sizes[size]} rounded-full border-primary-100 border-t-primary-600 animate-spin`}
        style={{ borderWidth: size === 'lg' ? 4 : size === 'md' ? 3 : 2 }}
      />
      {text && (
        <p className="text-sm text-slate-500 font-body animate-pulse">{text}</p>
      )}
    </div>
  )
}

// Full-page loading overlay
export function PageLoader({ text = 'Loading...' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <LoadingSpinner size="lg" text={text} />
    </div>
  )
}

// Card skeleton for doctor list
export function DoctorCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 animate-pulse">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-200" />
        <div className="flex-1">
          <div className="h-4 bg-slate-200 rounded-lg w-3/4 mb-2" />
          <div className="h-3 bg-slate-200 rounded-lg w-1/2 mb-2" />
          <div className="h-3 bg-slate-200 rounded-lg w-2/5" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-14 bg-slate-100 rounded-xl" />
        ))}
      </div>
      <div className="flex gap-2 mb-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-6 bg-slate-100 rounded-full w-16" />
        ))}
      </div>
      <div className="h-10 bg-slate-100 rounded-xl mb-4" />
      <div className="h-10 bg-primary-50 rounded-xl" />
    </div>
  )
}
