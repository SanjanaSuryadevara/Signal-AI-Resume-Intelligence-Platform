import React from 'react'

const variants = {
  neutral: 'border-line text-steel',
  amber: 'border-amber/40 text-amber bg-amber/10',
  teal: 'border-teal/40 text-teal bg-teal/10',
  coral: 'border-coral/40 text-coral bg-coral/10',
}

export default function Tag({ children, variant = 'neutral' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs ${variants[variant]}`}>
      {children}
    </span>
  )
}
