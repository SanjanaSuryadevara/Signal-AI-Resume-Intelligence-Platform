import React from 'react'
import { NavLink } from 'react-router-dom'
import { useResume } from '../store.jsx'
import { useTheme } from '../theme.jsx'

const tabs = [
  { to: '/', label: 'Scan', num: '01' },
  { to: '/match', label: 'Match', num: '02' },
  { to: '/improve', label: 'Improve', num: '03' },
  { to: '/build', label: 'Build', num: '04' },
]

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      className="w-9 h-9 shrink-0 rounded-full border border-line flex items-center justify-center text-steel hover:text-amber hover:border-amber transition-colors"
    >
      {isLight ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}

export default function Navbar() {
  const { hasResume, fileName } = useResume()

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-amber flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-amber animate-blink" />
          </div>
          <div className="leading-none">
            <div className="font-display font-semibold tracking-tight text-lg">Signal</div>
            <div className="label-eyebrow -mt-0.5">Resume Intelligence</div>
          </div>
        </div>

        <nav className="hidden sm:flex items-center gap-1 rounded-full border border-line p-1">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-full text-sm font-display font-medium transition-colors flex items-center gap-2 ${
                  isActive ? 'bg-amber text-ink' : 'text-steel hover:text-paper'
                }`
              }
            >
              <span className="font-mono text-[10px] opacity-70">{t.num}</span>
              {t.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 font-mono text-xs text-steel">
            <span className={`w-1.5 h-1.5 rounded-full ${hasResume ? 'bg-teal' : 'bg-line'}`} />
            {hasResume ? (fileName || 'resume loaded') : 'no resume loaded'}
          </div>
          <ThemeToggle />
        </div>
      </div>

      <nav className="sm:hidden flex border-t border-line">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `flex-1 text-center py-3 text-xs font-display font-medium ${
                isActive ? 'text-amber' : 'text-steel'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
