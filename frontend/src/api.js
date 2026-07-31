const BASE = '/api'

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      // ignore
    }
    throw new Error(detail)
  }
  return res.json()
}

export async function extractText(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/extract`, { method: 'POST', body: form })
  return handle(res)
}

function postJSON(path, payload) {
  return fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(handle)
}

export const parseResume = (resume_text) => postJSON('/parse', { resume_text })
export const scoreResume = (resume_text) => postJSON('/ats-score', { resume_text })
export const matchResume = (resume_text, job_description) =>
  postJSON('/match', { resume_text, job_description })
export const improveResume = (resume_text, target_role = '') =>
  postJSON('/improve', { resume_text, target_role })
export const buildResume = (raw_input, target_role = '') =>
  postJSON('/build', { raw_input, target_role })

export const improveSection = (section, content, resume_text = '', target_role = '') =>
  postJSON('/improve-section', { section, content, resume_text, target_role })

async function downloadFile(path, resume, fallbackName) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resume),
  })
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      // ignore
    }
    throw new Error(detail)
  }
  const blob = await res.blob()
  const disposition = res.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/)
  const filename = match ? match[1] : fallbackName

  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(url)
}

export const exportPdf = (resume) => downloadFile('/export/pdf', resume, 'resume.pdf')
export const exportDocx = (resume) => downloadFile('/export/docx', resume, 'resume.docx')
