import React from 'react'

/**
 * Renders resume content the way it will look in the exported PDF/DOCX —
 * a plain, printable document rather than the app's dashboard styling.
 */
export default function ResumePreview({ resume }) {
  const contact = [resume.email, resume.phone, resume.location].filter(Boolean).join(' · ')
  const isEmpty =
    !resume.name && !resume.summary && !resume.experience?.length &&
    !resume.projects?.length && !resume.skills?.length

  return (
    <div className="bg-paper text-ink rounded-2xl p-8 sm:p-10 shadow-2xl shadow-black/30 min-h-[400px] font-body">
      {isEmpty ? (
        <p className="text-steel text-sm text-center py-16">
          Your live preview will appear here as you generate resume content.
        </p>
      ) : (
        <>
          {resume.name && (
            <h1 className="font-display text-2xl font-bold mb-0.5">{resume.name}</h1>
          )}
          {contact && <p className="text-xs text-ink/60 mb-5">{contact}</p>}

          {resume.summary && (
            <section className="mb-5">
              <h2 className="text-[11px] font-display font-bold tracking-wider uppercase text-ink/70 mb-1.5 border-b border-ink/15 pb-1">
                Summary
              </h2>
              <p className="text-sm leading-relaxed">{resume.summary}</p>
            </section>
          )}

          {resume.experience?.length > 0 && (
            <section className="mb-5">
              <h2 className="text-[11px] font-display font-bold tracking-wider uppercase text-ink/70 mb-1.5 border-b border-ink/15 pb-1">
                Experience
              </h2>
              <div className="space-y-3">
                {resume.experience.map((e, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline flex-wrap gap-x-2">
                      <p className="text-sm font-semibold">
                        {[e.title, e.company].filter(Boolean).join(' — ')}
                      </p>
                      {e.duration && <p className="text-xs italic text-ink/60">{e.duration}</p>}
                    </div>
                    <ul className="mt-1 space-y-0.5">
                      {e.bullets?.map((b, j) => (
                        <li key={j} className="text-sm leading-snug flex gap-1.5">
                          <span>•</span><span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}


          {resume.education?.length > 0 && (
  <section className="mb-5">
    <h2 className="text-[11px] font-display font-bold tracking-wider uppercase text-ink/70 mb-1.5 border-b border-ink/15 pb-1">
      Education
    </h2>

    <div className="space-y-3">
      {resume.education.map((edu, i) => (
        <div key={i}>
          <div className="flex justify-between flex-wrap">
            <p className="font-semibold text-sm">
              {edu.degree}
            </p>

            {edu.duration && (
              <p className="text-xs italic text-ink/60">
                {edu.duration}
              </p>
            )}
          </div>

          <p className="text-sm">
            {edu.institution}
          </p>

          {edu.details?.map((d, j) => (
            <p key={j} className="text-sm">
              • {d}
            </p>
          ))}
        </div>
      ))}
    </div>
  </section>
)}

          {resume.projects?.length > 0 && (
            <section className="mb-5">
              <h2 className="text-[11px] font-display font-bold tracking-wider uppercase text-ink/70 mb-1.5 border-b border-ink/15 pb-1">
                Projects
              </h2>
              <div className="space-y-3">
                {resume.projects.map((p, i) => (
                  <div key={i}>
                    {p.name && <p className="text-sm font-semibold">{p.name}</p>}
                    <ul className="mt-1 space-y-0.5">
                      {p.bullets?.map((b, j) => (
                        <li key={j} className="text-sm leading-snug flex gap-1.5">
                          <span>•</span><span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    {p.tech?.length > 0 && (
                      <p className="text-xs italic text-ink/60 mt-1">{p.tech.join(', ')}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.skills?.length > 0 && (
            <section>
              <h2 className="text-[11px] font-display font-bold tracking-wider uppercase text-ink/70 mb-1.5 border-b border-ink/15 pb-1">
                Skills
              </h2>
              <p className="text-sm">{resume.skills.join(' · ')}</p>
            </section>
          )}
        </>
      )}
    </div>
  )
}
