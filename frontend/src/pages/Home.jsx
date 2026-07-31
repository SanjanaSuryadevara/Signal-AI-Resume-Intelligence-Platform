import React, { useState } from 'react'
import { extractText, parseResume, scoreResume } from '../api.js'
import { useResume } from '../store.jsx'
import ScanUpload from '../components/ScanUpload.jsx'
import ScoreRing from '../components/ScoreRing.jsx'
import Section from '../components/Section.jsx'
import Tag from '../components/Tag.jsx'
import ErrorNote from '../components/ErrorNote.jsx'

const CATEGORY_LABELS = {
  formatting: 'Formatting',
  keyword_relevance: 'Keyword relevance',
  impact_and_metrics: 'Impact & metrics',
  clarity: 'Clarity',
  completeness: 'Completeness',
}

export default function Home() {
  const {
    resumeText, setResumeText, fileName, setFileName,
    parsed, setParsed, atsResult, setAtsResult,
  } = useResume()
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file) {
    setError('')
    setScanning(true)
    setParsed(null)
    setAtsResult(null)
    setFileName(file.name)
    try {
      const { resume_text } = await extractText(file)
      setResumeText(resume_text)
      const [parsedData, scoreData] = await Promise.all([
        parseResume(resume_text),
        scoreResume(resume_text),
      ])
      setParsed(parsedData)
      setAtsResult(scoreData)
    } catch (err) {
      setError(err.message || 'Something went wrong reading that file.')
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <div className="label-eyebrow mb-3">01 · Scan</div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-2xl">
          Read your resume the way a machine does.
        </h1>
        <p className="text-steel mt-4 max-w-xl">
          Upload a resume to extract its structure and run an ATS compatibility
          audit — the same two passes a real screening pipeline runs before a
          human ever sees the page.
        </p>
      </div>

      <ErrorNote message={error} />

      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <ScanUpload onFile={handleFile} scanning={scanning} fileName={fileName} />

        {atsResult ? (
          <div className="card p-6 flex flex-col sm:flex-row gap-8 items-center sm:items-start">
            <ScoreRing score={atsResult.overall_score} label="ATS Score" size={190} />
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 flex-1 w-full">
              {Object.entries(atsResult.category_scores || {}).map(([key, val]) => (
                <div key={key}>
                  <div className="flex justify-between font-mono text-xs text-steel mb-1">
                    <span>{CATEGORY_LABELS[key] || key}</span>
                    <span>{val}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-line overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card p-6 flex items-center justify-center text-steel text-sm min-h-[190px]">
            {scanning ? 'Running the scan…' : 'Your score panel will appear here once a resume is loaded.'}
          </div>
        )}
      </div>

      {atsResult && (
        <div className="grid md:grid-cols-3 gap-6">
          <Section eyebrow="Strengths" className="card p-5">
            <ul className="space-y-2 text-sm">
              {atsResult.strengths?.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-teal">＋</span>{s}
                </li>
              ))}
            </ul>
          </Section>
          <Section eyebrow="Issues" className="card p-5">
            <ul className="space-y-2 text-sm">
              {atsResult.issues?.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-coral">－</span>{s}
                </li>
              ))}
            </ul>
          </Section>
          <Section eyebrow="Quick fixes" className="card p-5">
            <ul className="space-y-2 text-sm">
              {atsResult.quick_fixes?.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber">→</span>{s}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}

      {atsResult?.missing_sections?.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="label-eyebrow">Missing sections</span>
          {atsResult.missing_sections.map((s, i) => <Tag key={i} variant="coral">{s}</Tag>)}
        </div>
      )}

      {parsed && (
        <Section eyebrow="Extracted" title="Structured read-out">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-5 space-y-4">
              <div>
                <div className="label-eyebrow mb-1">Contact</div>
                <p className="font-display font-medium">{parsed.name || '—'}</p>
                <p className="text-sm text-steel font-mono">
                  {[parsed.email, parsed.phone, parsed.location].filter(Boolean).join(' · ') || '—'}
                </p>
              </div>
              {parsed.summary && (
                <div>
                  <div className="label-eyebrow mb-1">Summary</div>
                  <p className="text-sm">{parsed.summary}</p>
                </div>
              )}
              <div>
                <div className="label-eyebrow mb-2">Skills</div>
                <div className="flex flex-wrap gap-2">
                  {parsed.skills?.map((s, i) => <Tag key={i}>{s}</Tag>)}
                </div>
              </div>
            </div>

            <div className="card p-5 space-y-4 max-h-[420px] overflow-y-auto">
              <div>
                <div className="label-eyebrow mb-2">Experience</div>
                <div className="space-y-3">
                  {parsed.experience?.map((e, i) => (
                    <div key={i} className="border-l border-line pl-3">
                      <p className="text-sm font-medium">{e.title} <span className="text-steel">· {e.company}</span></p>
                      <p className="text-xs font-mono text-steel">{e.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="label-eyebrow mb-2">Education</div>
                <div className="space-y-2">
                  {parsed.education?.map((e, i) => (
                    <div key={i} className="text-sm">
                      {e.degree} — <span className="text-steel">{e.institution}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Section>
      )}

      {!fileName && (
        <div className="card p-4 text-xs font-mono text-steel">
          Tip: you can also paste resume text directly — try the field below.
          <PasteFallback onSubmit={handleFile} />
        </div>
      )}
    </div>
  )
}

function PasteFallback({ onSubmit }) {
  const { setResumeText, resumeText, setFileName } = useResume()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!text.trim()) return
    setBusy(true)
    const fakeFile = new File([text], 'pasted-resume.txt', { type: 'text/plain' })
    await onSubmit(fakeFile)
    setBusy(false)
  }

  return (
    <div className="mt-3 space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="Paste resume text here…"
        className="w-full bg-ink border border-line rounded-lg p-3 text-sm text-paper font-body focus:border-amber outline-none"
      />
      <button className="btn-ghost text-xs px-4 py-2" onClick={submit} disabled={busy || !text.trim()}>
        {busy ? 'Scanning…' : 'Scan pasted text'}
      </button>
    </div>
  )
}
