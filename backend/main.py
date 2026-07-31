from fastapi import FastAPI, File, HTTPException, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app import claude_client, export
from app.config import CORS_ORIGINS
from app.parsing import extract_text_from_upload
from app.schemas import (
    BuildPayload,
    ImprovePayload,
    ImproveSectionPayload,
    MatchPayload,
    ResumeContent,
    TextPayload,
)

app = FastAPI(title="AI Resume Intelligence Platform", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/extract")
async def extract_text(file: UploadFile = File(...)) -> dict:
    """Upload a PDF/DOCX/TXT resume and get back the raw extracted text."""
    text = await extract_text_from_upload(file)
    return {"resume_text": text}


@app.post("/api/parse")
def parse(payload: TextPayload) -> dict:
    """Turn raw resume text into structured fields (name, skills, experience, ...)."""
    if not payload.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text is empty.")
    return claude_client.parse_resume(payload.resume_text)


@app.post("/api/ats-score")
def ats_score(payload: TextPayload) -> dict:
    """Score a resume for ATS compatibility and give recruiter-style feedback."""
    if not payload.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text is empty.")
    return claude_client.score_resume(payload.resume_text)


@app.post("/api/match")
def match(payload: MatchPayload) -> dict:
    """Compare a resume against a job description and return a match score + gaps."""
    if not payload.resume_text.strip() or not payload.job_description.strip():
        raise HTTPException(status_code=400, detail="resume_text and job_description are both required.")
    return claude_client.match_resume_to_job(payload.resume_text, payload.job_description)


@app.post("/api/improve")
def improve(payload: ImprovePayload) -> dict:
    """Get rewritten, stronger bullet points for the weakest parts of a resume."""
    if not payload.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text is empty.")
    return claude_client.improve_resume(payload.resume_text, payload.target_role)


@app.post("/api/build")
def build(payload: BuildPayload) -> dict:
    """Generate resume content (summary, experience, projects, skills) from free notes."""
    if not payload.raw_input.strip():
        raise HTTPException(status_code=400, detail="raw_input is empty.")
    return claude_client.build_resume(payload.raw_input, payload.target_role)


@app.post("/api/improve-section")
def improve_section(payload: ImproveSectionPayload) -> dict:
    """One-click improvement of a single section (summary/experience/skills/projects)
    with a before/after comparison."""
    if not payload.content.strip():
        raise HTTPException(status_code=400, detail="content is empty.")
    try:
        return claude_client.improve_section(
            payload.section, payload.content, payload.resume_text, payload.target_role
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/export/pdf")
def export_pdf(resume: ResumeContent) -> Response:
    """Render resume content to a downloadable PDF."""
    pdf_bytes = export.build_pdf(resume)
    filename = f"{(resume.name or 'resume').replace(' ', '_')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/export/docx")
def export_docx(resume: ResumeContent) -> Response:
    """Render resume content to a downloadable Word document."""
    docx_bytes = export.build_docx(resume)
    filename = f"{(resume.name or 'resume').replace(' ', '_')}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
