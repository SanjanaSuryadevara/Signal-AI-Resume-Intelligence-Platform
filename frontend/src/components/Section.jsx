import React from 'react'

export default function Section({ eyebrow, title, children, className = '' }) {
  return (
    <section className={className}>
      {eyebrow && <div className="label-eyebrow mb-2">{eyebrow}</div>}
      {title && <h2 className="font-display text-2xl font-semibold mb-4">{title}</h2>}
      {children}
    </section>
  )
}
