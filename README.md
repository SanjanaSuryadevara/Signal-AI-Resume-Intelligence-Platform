# Signal — AI Resume Intelligence Platform

A full-stack app that reads a resume the way an ATS and a recruiter do:
parses it into structured data, scores it for ATS compatibility, matches it
against a job description, rewrites weak bullet points, and can build resume
copy from scratch out of loose notes.

- **Backend:** FastAPI (Python) + the Anthropic API (Claude) for every AI step
- **Frontend:** React + Vite + Tailwind CSS

## Project structure

```
ai-resume-intelligence/
  backend/
    main.py                 # FastAPI app, all routes
    app/
      config.py              # env config
      claude_client.py       # all Claude prompts + calls, one function per feature
      parsing.py              # PDF/DOCX/TXT text extraction
      schemas.py               # request models
    requirements.txt
    .env.example
  frontend/
    src/
      pages/                 # Home (Scan), Match, Improve, Build
      components/            # ScanUpload, ScoreRing, Navbar, Tag, Section
      api.js                  # fetch wrappers for the backend
      store.jsx                 # shared resume state across tabs
    package.json
```

## Setup

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Open `.env` and set `GROQ_API_KEY` to a real key. Nothing in the app will call Claude
successfully until this is set.

Run the API:

```bash
uvicorn main:app --reload --port 8000
```

The interactive API docs are then at `http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. In dev, Vite proxies `/api/*` to
`http://localhost:8000` (see `vite.config.js`), so both servers need to be
running at the same time.

## How it works

| Tab | Endpoint | What it does |
|---|---|---|
| Scan | `POST /api/extract`, `/api/parse`, `/api/ats-score` | Extracts text from an uploaded PDF/DOCX/TXT, then asks Claude to structure it and score it for ATS compatibility with category breakdowns, strengths, issues, and quick fixes |
| Match | `POST /api/match` | Compares resume text against a pasted job description: match score, matched/missing keywords, alignments, gaps, tailoring suggestions, and **skill suggestions** — additional skills/tools worth learning for that specific role |
| Improve | `POST /api/improve-section` | One-click improvement of a single section — Summary, Experience bullets, Skills, or Project descriptions — each showing a before/after comparison. Sections auto-fill from a scanned resume when available, or can be pasted directly |
| Build | `POST /api/build`, `/api/export/pdf`, `/api/export/docx` | Turns free-form notes into structured resume copy (summary, experience, projects, skills), renders it in a **live preview** styled like the final document, and exports it as a downloadable **PDF** or **DOCX** |

Every AI response is constrained to a fixed JSON shape (defined per-function
in `claude_client.py`) so the frontend can render it without any fragile
text-parsing.

### Theming

A dark/light toggle lives in the top nav (sun/moon icon). It's implemented
with CSS custom properties (`src/index.css`, `.light` class on `<html>`) so
Tailwind's existing color classes (`bg-ink`, `text-paper`, etc.) repaint
automatically — no component needs theme-specific logic. The choice persists
in `localStorage`.

### PDF/DOCX export

`app/export.py` renders a `ResumeContent` payload (name, contact info,
summary, experience, projects, skills) into a PDF via `reportlab` and a
`.docx` via `python-docx`. The Build page's live preview reflects exactly
what gets exported, so what you see is what you download.

## Deploying

- **Backend:** any Python host that can run FastAPI (Render, Railway, Fly.io,
  a small VM). Set `GROQ_API_KEY` and `CORS_ORIGINS` as environment
  variables in production.
- **Frontend:** `npm run build` produces a static `dist/` folder — deploy it
  to Vercel/Netlify and set `VITE`-style env or a reverse proxy so `/api`
  reaches the backend, or just hardcode the backend's public URL in
  `src/api.js`.

## Notes

- Resume text never leaves your own backend except in the direct call to the
  Anthropic API — there's no third-party storage layer in this scaffold.
- The 8MB upload limit and supported file types (`.pdf`, `.docx`, `.txt`)
  are configurable in `backend/app/config.py` and `backend/app/parsing.py`.
- No database is included — state lives in the browser tab only. Add a
  persistence layer (e.g. SQLite via SQLAlchemy) if you want saved history.
