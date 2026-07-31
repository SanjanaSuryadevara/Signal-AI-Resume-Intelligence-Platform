import React, { useMemo, useState } from 'react'
import { improveSection } from '../api.js'
import { useResume } from '../store.jsx'
import ErrorNote from '../components/ErrorNote.jsx'

const SECTIONS = [
  { key: 'summary', label: 'Summary', hint: 'One paragraph.' },
  { key: 'experience', label: 'Experience bullet points', hint: 'One bullet per line.' },
  { key: 'skills', label: 'Skills', hint: 'One skill per line.' },
  { key: 'projects', label: 'Project descriptions', hint: 'One bullet per line.' },
]

function buildInitialContent(parsed, key) {
  if (!parsed) return ''
  if (key === 'summary') return parsed.summary || ''
  if (key === 'skills') return (parsed.skills || []).join('\n')
  if (key === 'experience') {
    return (parsed.experience || [])
      .flatMap((e) => e.highlights || [])
      .join('\n')
  }
  if (key === 'projects') {
    return (parsed.projects || [])
      .map((p) => [p.name, p.description].filter(Boolean).join(': '))
      .join('\n')
  }
  return ''
}

export default function Improve() {
  const { resumeText, hasResume, parsed } = useResume()
  const initialContent = useMemo(
    () => Object.fromEntries(SECTIONS.map((s) => [s.key, buildInitialContent(parsed, s.key)])),
    [parsed]
  )

  return (
    <div className="space-y-8">
      <div>
        <div className="label-eyebrow mb-3">03 · Improve</div>
        <h1 className="font-display text-4xl font-semibold tracking-tight max-w-2xl">
          One-click improvement, section by section.
        </h1>
        <p className="text-steel mt-4 max-w-xl">
          Pick a section, review or edit the text Claude will work from, and
          improve it in one click. Each result shows a before/after
          comparison so you can see exactly what changed.
        </p>
      </div>

      {!hasResume && (
        <ErrorNote message="Load a resume on the Scan tab first to auto-fill these sections — or paste content directly into any section below." />
      )}

      <div className="space-y-6">
        {SECTIONS.map((s) => (
          <SectionCardWithDefault
            key={s.key}
            sectionKey={s.key}
            label={s.label}
            hint={s.hint}
            resumeText={resumeText}
            defaultContent={initialContent[s.key]}
          />
        ))}
      </div>
    </div>
  )
}

function SectionCardWithDefault({ defaultContent, ...props }) {
  // Re-mount the card whenever the auto-filled default content changes
  // (e.g. a new resume was scanned) so the textarea picks up the new text.
  return <SectionCardInner key={defaultContent} defaultContent={defaultContent} {...props} />
}

function SectionCardInner({ sectionKey, label, hint, resumeText, defaultContent }) {
  const [content, setContent] = useState(defaultContent)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    if (!content.trim()) return
    setLoading(true)
    setError('')
    try {
      const data = await improveSection(sectionKey, content, resumeText)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not improve this section.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="font-display font-medium">{label}</p>
          <p className="label-eyebrow">{hint}</p>
        </div>
        <button className="btn-primary text-xs px-4 py-2" onClick={run} disabled={!content.trim() || loading}>
          {loading ? 'Improving…' : 'Improve'}
        </button>
      </div>

      <ErrorNote message={error} />

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={sectionKey === 'summary' ? 3 : 5}
        placeholder={`Paste or edit the ${label.toLowerCase()} here…`}
        className="w-full bg-ink border border-line rounded-lg p-3 text-sm text-paper font-body focus:border-amber outline-none"
      />

      {result && (
        <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-line">
          <div className="pt-3">
            <div className="label-eyebrow mb-1 text-coral">Before</div>
            <p className="text-sm text-steel whitespace-pre-line">{result.before}</p>
          </div>
          <div className="pt-3">
            <div className="label-eyebrow mb-1 text-teal">After</div>
            <p className="text-sm whitespace-pre-line">{result.after}</p>
          </div>
          {result.explanation && (
            <p className="md:col-span-2 text-xs text-steel font-mono pt-2">{result.explanation}</p>
          )}
        </div>
      )}
    </div>
  )
}
