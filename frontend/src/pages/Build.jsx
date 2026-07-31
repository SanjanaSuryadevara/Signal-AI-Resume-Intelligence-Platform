import React, { useState } from 'react'
import { buildResume, exportDocx, exportPdf } from '../api.js'
import Section from '../components/Section.jsx'
import Tag from '../components/Tag.jsx'
import ErrorNote from '../components/ErrorNote.jsx'
import ResumePreview from '../components/ResumePreview.jsx'

const PLACEHOLDER = `Tell it about yourself in plain notes — roles, companies, dates, projects, skills, certifications. Example:

Programmer Analyst Trainee at Cognizant since Dec 2025, working with Pega PRPC, case management and workflow automation.
Built ProjectPulse, a collaborative project management tool using React, Spring Boot and MongoDB — supports task boards and team chat.
B.Tech CSE, GRIET, graduated July 2025, CGPA 8.23.
Skills: Java, Python, React, SQL, Git.
Certified Pega System Architect (CSA).`

export default function Build() {
  const [contact, setContact] = useState({ name: '', email: '', phone: '', location: '' })
  const [notes, setNotes] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState('')

  const previewResume = { ...contact, ...(result || {}) }

  function updateContact(field, value) {
    setContact((c) => ({ ...c, [field]: value }))
  }

  async function run() {
    if (!notes.trim()) return
    setLoading(true)
    setError('')
    try {
      const data = await buildResume(notes, targetRole)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not generate a resume.')
    } finally {
      setLoading(false)
    }
  }

  async function handleExport(kind) {
    setExporting(kind)
    setError('')
    try {
      if (kind === 'pdf') await exportPdf(previewResume)
      else await exportDocx(previewResume)
    } catch (err) {
      setError(err.message || `Could not export as ${kind.toUpperCase()}.`)
    } finally {
      setExporting('')
    }
  }

  const hasContent = Boolean(result)

  return (
    <div className="space-y-8">
      <div>
        <div className="label-eyebrow mb-3">04 · Build</div>
        <h1 className="font-display text-4xl font-semibold tracking-tight max-w-2xl">
          Turn loose notes into resume-ready copy.
        </h1>
        <p className="text-steel mt-4 max-w-xl">
          Write about your background the way you'd explain it to a friend.
          Claude structures it into a summary, experience bullets, and a
          cleaned-up skills list — using only what you actually wrote.
        </p>
      </div>

      <ErrorNote message={error} />

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              value={contact.name}
              onChange={(e) => updateContact('name', e.target.value)}
              placeholder="Full name"
              className="bg-inkLight border border-line rounded-full px-5 py-3 text-sm text-paper font-body focus:border-amber outline-none"
            />
            <input
              value={contact.email}
              onChange={(e) => updateContact('email', e.target.value)}
              placeholder="Email"
              className="bg-inkLight border border-line rounded-full px-5 py-3 text-sm text-paper font-body focus:border-amber outline-none"
            />
            <input
              value={contact.phone}
              onChange={(e) => updateContact('phone', e.target.value)}
              placeholder="Phone (optional)"
              className="bg-inkLight border border-line rounded-full px-5 py-3 text-sm text-paper font-body focus:border-amber outline-none"
            />
            <input
              value={contact.location}
              onChange={(e) => updateContact('location', e.target.value)}
              placeholder="Location (optional)"
              className="bg-inkLight border border-line rounded-full px-5 py-3 text-sm text-paper font-body focus:border-amber outline-none"
            />
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={10}
            placeholder={PLACEHOLDER}
            className="w-full bg-inkLight border border-line rounded-2xl p-4 text-sm text-paper font-body focus:border-amber outline-none"
          />
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target role (optional) — e.g. Software Development Engineer"
            className="w-full bg-inkLight border border-line rounded-full px-5 py-3 text-sm text-paper font-body focus:border-amber outline-none"
          />

          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={run} disabled={!notes.trim() || loading}>
              {loading ? 'Building…' : 'Generate resume'}
            </button>
            <button
              className="btn-ghost"
              onClick={() => handleExport('pdf')}
              disabled={!hasContent || exporting !== ''}
            >
              {exporting === 'pdf' ? 'Preparing PDF…' : 'Download PDF'}
            </button>
            <button
              className="btn-ghost"
              onClick={() => handleExport('docx')}
              disabled={!hasContent || exporting !== ''}
            >
              {exporting === 'docx' ? 'Preparing DOCX…' : 'Download DOCX'}
            </button>
          </div>

          {result?.experience?.length > 0 && (
            <Section eyebrow="Experience" className="card p-5">
              <div className="space-y-4">
                {result.experience.map((e, i) => (
                  <div key={i} className="border-l border-line pl-4">
                    <p className="font-display font-medium">
                      {e.title} <span className="text-steel font-normal">· {e.company}</span>
                    </p>
                    <p className="text-xs font-mono text-steel mb-2">{e.duration}</p>
                    <ul className="space-y-1 text-sm">
                      {e.bullets?.map((b, j) => (
                        <li key={j} className="flex gap-2"><span className="text-amber">·</span>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {result?.projects?.length > 0 && (
            <Section eyebrow="Projects" className="card p-5">
              <div className="space-y-4">
                {result.projects.map((p, i) => (
                  <div key={i} className="border-l border-line pl-4">
                    <p className="font-display font-medium">{p.name}</p>
                    <ul className="space-y-1 text-sm mt-1">
                      {p.bullets?.map((b, j) => (
                        <li key={j} className="flex gap-2"><span className="text-amber">·</span>{b}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {p.tech?.map((t, j) => <Tag key={j}>{t}</Tag>)}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="label-eyebrow mb-2">Live preview</div>
          <ResumePreview resume={previewResume} />
        </div>
      </div>
    </div>
  )
}
