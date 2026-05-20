import React, { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, User, Stethoscope } from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    setMobileOpen(false)
    navigate('/')
  }

  // Determine dashboard link context based on active user authorization token roles
  const dashboardPath = user?.role === 'doctor' ? '/doctor/dashboard' : '/dashboard'

  const navLinks = [
    { label: 'Find Doctors', to: '/doctors' },
    {
      label: 'Dashboard',
      to: dashboardPath,
      protected: true
    },
  ]

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-glass border-b border-slate-100'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          {/* Logo */}
          <Link to="/" className="flex-shrink-0" onClick={() => setMobileOpen(false)}>
            <Logo size="md" />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => {
              if (link.protected && !isAuthenticated) return null
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-xl text-sm font-medium font-body transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              )
            })}
          </div>

          {/* Desktop Auth State Controller */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              /* --- LOGGED IN USER MENU --- */
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold font-display">
                    {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                  </div>
                  <span className="text-sm font-medium text-slate-700 font-body">
                    {user?.role === 'doctor' ? `Dr. ${user?.name?.split(' ')[0]}` : user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-glass border border-slate-100 p-2 animate-fade-in">
                    <Link
                      to={dashboardPath}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors font-body"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-red-50 hover:text-red-500 transition-colors font-body"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* --- ANONYMOUS VISITORS SIGNIN SCRIPT DROPDOWN --- */
              <div className="relative">
                <button 
                  onClick={() => setLoginDropdownOpen(v => !v)}
                  className="flex items-center gap-1 px-4 py-2 text-sm font-medium font-body text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                >
                  Sign In
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${loginDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {loginDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-glass border border-slate-100 p-2 animate-fade-in">
                    <Link
                      to="/login"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-all font-body"
                    >
                      <User size={16} className="text-blue-500" />
                      Sign in as Patient
                    </Link>
                    <Link
                      to="/doctor/login"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-body"
                    >
                      <Stethoscope size={16} className="text-indigo-500" />
                      Sign in as Doctor
                    </Link>
                    <div className="border-t border-slate-100 my-1.5" />
                    <Link
                      to="/register"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-body py-2.5 rounded-xl transition-all"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Hamburger Icon */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Sidebar Content Overlay */}
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t border-slate-100 mt-2 animate-fade-in">
            <div className="pt-3 flex flex-col gap-1">
              {navLinks.map(link => {
                if (link.protected && !isAuthenticated) return null
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-4 py-2.5 rounded-xl text-sm font-medium font-body transition-colors ${
                        isActive ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-50'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                )
              })}

              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-2">
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 font-body rounded-xl hover:bg-red-50 transition-colors w-full text-left"
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                ) : (
                  <div className="flex flex-col gap-2 px-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="w-full text-left px-4 py-2 text-sm text-slate-600 font-body hover:bg-slate-50 rounded-xl block">
                      • Login as Patient
                    </Link>
                    <Link to="/doctor/login" onClick={() => setMobileOpen(false)} className="w-full text-left px-4 py-2 text-sm text-slate-600 font-body hover:bg-slate-50 rounded-xl block">
                      • Login as Doctor
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-center bg-blue-600 text-white text-xs font-bold font-body py-2.5 rounded-xl mt-2">
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}