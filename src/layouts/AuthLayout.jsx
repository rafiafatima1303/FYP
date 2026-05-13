import React from 'react'
import { Outlet, Link } from 'react-router-dom'
import Logo from '../components/Logo'
import { Shield, Zap, Users } from 'lucide-react'

const features = [
  { icon: Shield, label: 'Secure & Private', desc: 'Your health data is encrypted and protected.' },
  { icon: Zap, label: 'Instant Booking', desc: 'Book appointments in under 60 seconds.' },
  { icon: Users, label: '500+ Doctors', desc: 'Top-rated specialists across all fields.' },
]

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel – decorative */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-500 p-12 flex-col justify-between overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5" />
          <div className="absolute top-1/3 -right-16 w-72 h-72 rounded-full bg-secondary-400/20" />
          <div className="absolute -bottom-20 left-1/4 w-80 h-80 rounded-full bg-accent-500/15" />
          <svg className="absolute inset-0 w-full h-full opacity-5" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/">
            <Logo size="lg" />
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <h1 className="font-display font-bold text-4xl xl:text-5xl text-white leading-tight mb-6">
            Your health,<br />
            <span className="text-secondary-200">smarter.</span>
          </h1>
          <p className="text-white/70 font-body text-lg leading-relaxed max-w-md">
            Connect with world-class doctors, book appointments instantly, and take control of your healthcare journey with MediSync.
          </p>

          {/* Features */}
          <div className="mt-10 flex flex-col gap-5">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm font-display">{label}</p>
                  <p className="text-white/60 text-xs font-body">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 flex gap-8">
          {[['98%', 'Satisfaction'], ['500+', 'Doctors'], ['50k+', 'Patients']].map(([num, label]) => (
            <div key={label}>
              <p className="font-display font-bold text-2xl text-white">{num}</p>
              <p className="text-white/60 text-xs font-body">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-brand-bg">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Link to="/">
            <Logo size="lg" />
          </Link>
        </div>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
