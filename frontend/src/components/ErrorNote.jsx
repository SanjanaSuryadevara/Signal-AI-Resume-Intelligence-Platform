import React from 'react'

export default function ErrorNote({ message }) {
  if (!message) return null
  return (
    <div className="card border-coral/40 bg-coral/5 px-4 py-3 text-sm text-coral font-mono">
      {message}
    </div>
  )
}
