import React from 'react'

/**
 * A segmented analog-meter style gauge, echoing a diagnostic instrument
 * rather than a generic donut chart.
 */
export default function ScoreRing({ score = 0, label = 'Score', size = 176 }) {
  const segments = 28
  const radius = size / 2 - 14
  const center = size / 2
  const filled = Math.round((score / 100) * segments)

  const color = score >= 80 ? '#35C7A8' : score >= 55 ? '#FFB020' : '#FF6B4A'

  const ticks = Array.from({ length: segments }).map((_, i) => {
    const angle = (-135 + (270 / (segments - 1)) * i) * (Math.PI / 180)
    const x1 = center + Math.cos(angle) * (radius - 6)
    const y1 = center + Math.sin(angle) * (radius - 6)
    const x2 = center + Math.cos(angle) * (radius + 6)
    const y2 = center + Math.sin(angle) * (radius + 6)
    return { x1, y1, x2, y2, active: i < filled }
  })

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size}>
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.active ? color : 'rgb(var(--color-line))'}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
        <text
          x={center} y={center - 4}
          textAnchor="middle"
          className="font-display font-bold"
          fontSize={size * 0.24}
          fill="rgb(var(--color-paper))"
        >
          {score}
        </text>
        <text
          x={center} y={center + 20}
          textAnchor="middle"
          fontSize={11}
          fontFamily="IBM Plex Mono, monospace"
          fill="rgb(var(--color-steel))"
        >
          / 100
        </text>
      </svg>
      <div className="label-eyebrow mt-1">{label}</div>
    </div>
  )
}
