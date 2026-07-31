import React, { useRef, useState } from 'react'

/**
 * The signature visual: a document silhouette with a horizontal scan line
 * sweeping down while a file is loading/parsing. Doubles as the drop zone.
 */
export default function ScanUpload({ onFile, scanning, fileName }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const lines = [92, 68, 80, 55, 74, 60, 85, 45, 70]

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`card relative overflow-hidden cursor-pointer transition-colors ${
        dragOver ? 'border-amber' : ''
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click() }}
      aria-label="Upload resume file"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />

      <div className="p-6 flex flex-col items-center">
        <div className="label-eyebrow mb-4">{scanning ? 'reading document' : 'document intake'}</div>

        {/* document silhouette */}
        <div className="relative w-40 h-52 bg-ink border border-line rounded-md overflow-hidden shrink-0">
          <div className="absolute inset-0 p-4 flex flex-col gap-2">
            {lines.map((w, i) => (
              <div
                key={i}
                className="h-1.5 rounded-full bg-line"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>

          {scanning && (
            <>
              <div className="absolute left-0 right-0 h-10 bg-gradient-to-b from-transparent via-amber/25 to-transparent animate-scan" />
              <div className="absolute left-0 right-0 h-px bg-amber shadow-[0_0_12px_2px_rgba(255,176,32,0.7)] animate-scan" />
            </>
          )}

          {!scanning && fileName && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/70">
              <div className="w-8 h-8 rounded-full bg-teal/20 border border-teal flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="#35C7A8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 text-center">
          <p className="font-display text-sm font-medium">
            {fileName ? fileName : 'Drop a resume here, or click to browse'}
          </p>
          <p className="label-eyebrow mt-1">PDF · DOCX · TXT — up to 8MB</p>
        </div>
      </div>
    </div>
  )
}
