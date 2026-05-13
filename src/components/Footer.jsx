import React from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Twitter, Linkedin, Github, Heart } from 'lucide-react'
import Logo from './Logo'

export default function Footer() {
  const year = new Date().getFullYear()

  const links = {
    Platform: [
      { label: 'Find Doctors', to: '/doctors' },
      { label: 'Book Appointment', to: '/doctors' },
      { label: 'Dashboard', to: '/dashboard' },
    ],
    Company: [
      { label: 'About Us', to: '#' },
      { label: 'Careers', to: '#' },
      { label: 'Press', to: '#' },
    ],
    Support: [
      { label: 'Help Center', to: '#' },
      { label: 'Privacy Policy', to: '#' },
      { label: 'Terms of Service', to: '#' },
    ],
  }

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Logo size="md" className="mb-4" />
            <p className="text-slate-400 text-sm font-body leading-relaxed max-w-xs">
              MediSync is the smart healthcare portal that connects patients with the best doctors instantly. Modern care, made simple.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[Twitter, Linkedin, Github].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary-600 hover:text-white transition-all duration-200"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-2 text-sm text-slate-400 font-body">
              <a href="mailto:hello@medisync.health" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                <Mail size={14} /> hello@medisync.health
              </a>
              <a href="tel:+18005551234" className="flex items-center gap-2 hover:text-primary-400 transition-colors">
                <Phone size={14} /> +1 (800) 555-1234
              </a>
              <span className="flex items-center gap-2">
                <MapPin size={14} /> New York, NY 10001
              </span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([group, items]) => (
            <div key={group}>
              <h4 className="font-display font-semibold text-white mb-4 text-sm tracking-wide uppercase">{group}</h4>
              <ul className="flex flex-col gap-2.5">
                {items.map(item => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-sm text-slate-400 hover:text-primary-400 transition-colors font-body"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-body">
            © {year} MediSync Inc. All rights reserved.
          </p>
          <p className="text-xs text-slate-500 font-body flex items-center gap-1">
            Made with <Heart size={12} className="text-red-400 fill-red-400" /> for better healthcare
          </p>
        </div>
      </div>
    </footer>
  )
}
