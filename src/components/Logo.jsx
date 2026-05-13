import React from 'react'

/**
 * MediSync Logo Component
 * Renders the branded logo with medical cross + heartbeat line + gradient text
 */
export default function Logo({ size = 'md', variant = 'full', className = '' }) {
  const sizes = {
    sm: { icon: 28, text: 'text-lg', gap: 'gap-2' },
    md: { icon: 36, text: 'text-xl', gap: 'gap-2.5' },
    lg: { icon: 48, text: 'text-3xl', gap: 'gap-3' },
    xl: { icon: 64, text: 'text-4xl', gap: 'gap-4' },
  }
  const s = sizes[size] || sizes.md
  const iconSize = s.icon

  return (
    <div className={`inline-flex items-center ${s.gap} ${className}`}>
      {/* Icon mark */}
      <div className="relative flex-shrink-0">
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logoGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            <linearGradient id="logoGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
            <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* Background shield/circle */}
          <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#shieldGrad)" />
          <rect x="2" y="2" width="44" height="44" rx="12" stroke="url(#logoGrad1)" strokeWidth="1.5" strokeOpacity="0.4" />

          {/* Medical cross */}
          <rect x="20" y="10" width="8" height="28" rx="3" fill="url(#logoGrad1)" />
          <rect x="10" y="20" width="28" height="8" rx="3" fill="url(#logoGrad1)" />

          {/* Heartbeat line overlay */}
          <polyline
            points="8,24 13,24 16,18 20,30 24,20 28,28 31,24 40,24"
            stroke="url(#logoGrad2)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.9"
          />

          {/* Smart signal dots */}
          <circle cx="41" cy="10" r="2.5" fill="url(#logoGrad2)" opacity="0.8" />
          <circle cx="41" cy="17" r="1.5" fill="url(#logoGrad2)" opacity="0.5" />
          <circle cx="41" cy="23" r="1" fill="url(#logoGrad2)" opacity="0.3" />
        </svg>
      </div>

      {/* Wordmark */}
      {variant === 'full' && (
        <span
          className={`font-display font-bold ${s.text} bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent leading-none`}
        >
          MediSync
        </span>
      )}
    </div>
  )
}
