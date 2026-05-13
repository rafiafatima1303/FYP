import React from 'react'
import { Link } from 'react-router-dom'
import { Home, Search, ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center px-4 text-center">
      {/* Logo */}
      <Link to="/" className="mb-10">
        <Logo size="lg" />
      </Link>

      {/* Illustration */}
      <div className="relative mb-8">
        <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center mx-auto">
          <span className="font-display font-black text-7xl bg-gradient-primary bg-clip-text text-transparent select-none">
            404
          </span>
        </div>
        <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-secondary-100 flex items-center justify-center">
          <Search size={18} className="text-secondary-500" />
        </div>
        <div className="absolute -bottom-3 -left-3 w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center">
          <span className="text-accent-500 text-xl">?</span>
        </div>
      </div>

      <h1 className="font-display font-bold text-3xl text-brand-text mb-3">
        Page Not Found
      </h1>
      <p className="text-slate-500 font-body text-lg max-w-sm mb-8">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/" className="btn-primary flex items-center justify-center gap-2">
          <Home size={16} /> Go Home
        </Link>
        <Link to="/doctors" className="btn-secondary flex items-center justify-center gap-2">
          <Search size={16} /> Find Doctors
        </Link>
      </div>

      <button
        onClick={() => window.history.back()}
        className="mt-6 flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 transition-colors font-body"
      >
        <ArrowLeft size={14} /> Go back
      </button>
    </div>
  )
}
