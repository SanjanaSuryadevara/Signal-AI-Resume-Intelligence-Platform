import React, { useState } from 'react'
import { matchResume } from '../api.js'
import { useResume } from '../store.jsx'
import ScoreRing from '../components/ScoreRing.jsx'
import Section from '../components/Section.jsx'
import Tag from '../components/Tag.jsx'
import ErrorNote from '../components/ErrorNote.jsx'

export default function Match() {
  const { resumeText, hasResume } = useResume()
  const [jd, setJd] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    if (!hasResume || !jd.trim()) return
    setLoading(true)
    setError('')
    try {
      const data = await matchResume(resumeText, jd)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not run the match.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="label-eyebrow mb-3">02 · Match</div>
        <h1 className="font-display text-4xl font-semibold tracking-tight max-w-2xl">
          How well does this resume fit that job?
        </h1>
        <p className="text-steel mt-4 max-w-xl">
          Paste a job description to see keyword overlap, real alignment, and
          the gaps worth addressing before you apply.
        </p>
      </div>

      {!hasResume && (
        <ErrorNote message="Load a resume on the Scan tab first — the match runs against it." />
      )}
      <ErrorNote message={error} />

      <div className="grid md:grid-cols-[1fr_auto] gap-4 items-start">
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={8}
          placeholder="Paste the job description here…"
          className="w-full bg-inkLight border border-line rounded-2xl p-4 text-sm text-paper font-body focus:border-amber outline-none"
        />
        <button
          className="btn-primary h-fit"
          onClick={run}
          disabled={!hasResume || !jd.trim() || loading}
        >
          {loading ? 'Matching…' : 'Run match'}
        </button>
      </div>

      {result && (
        <div className="space-y-8">
          <div className="card p-6 flex flex-col sm:flex-row items-center gap-8">
            <ScoreRing score={result.match_score} label="Match Score" size={190} />
            <div className="flex-1 space-y-4 w-full">
              <div>
                <div className="label-eyebrow mb-2">Matched keywords</div>
                <div className="flex flex-wrap gap-2">
                  {result.matched_keywords?.map((k, i) => <Tag key={i} variant="teal">{k}</Tag>)}
                  {!result.matched_keywords?.length && <span className="text-steel text-sm">None found.</span>}
                </div>
              </div>
              <div>
                <div className="label-eyebrow mb-2">Missing keywords</div>
                <div className="flex flex-wrap gap-2">
                  {result.missing_keywords?.map((k, i) => <Tag key={i} variant="coral">{k}</Tag>)}
                  {!result.missing_keywords?.length && <span className="text-steel text-sm">Nothing major missing.</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Section eyebrow="Strong alignments" className="card p-5">
              <ul className="space-y-2 text-sm">
                {result.strong_alignments?.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="text-teal">＋</span>{s}</li>
                ))}
              </ul>
            </Section>
            <Section eyebrow="Gaps" className="card p-5">
              <ul className="space-y-2 text-sm">
                {result.gaps?.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="text-coral">－</span>{s}</li>
                ))}
              </ul>
            </Section>
            <Section eyebrow="Tailoring suggestions" className="card p-5">
              <ul className="space-y-2 text-sm">
                {result.tailoring_suggestions?.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="text-amber">→</span>{s}</li>
                ))}
              </ul>
            </Section>
          </div>

          {result.skill_suggestions?.length > 0 && (
            <Section eyebrow="Skills to learn" title="Close the gap">
              <div className="grid md:grid-cols-2 gap-4">
                {result.skill_suggestions.map((s, i) => (
                  <div key={i} className="card p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber" />
                      <p className="font-display font-medium text-sm">{s.skill}</p>
                    </div>
                    <p className="text-xs text-steel">{s.reason}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  )
}
