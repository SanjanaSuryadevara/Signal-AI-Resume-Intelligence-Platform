from typing import List

from pydantic import BaseModel


class TextPayload(BaseModel):
    resume_text: str


class MatchPayload(BaseModel):
    resume_text: str
    job_description: str


class ImprovePayload(BaseModel):
    resume_text: str
    target_role: str = ""


class BuildPayload(BaseModel):
    raw_input: str
    target_role: str = ""


class ImproveSectionPayload(BaseModel):
    """One-click improvement of a single resume section."""
    section: str  # "summary" | "experience" | "skills" | "projects"
    content: str  # plain text — bullets separated by newlines for list-type sections
    resume_text: str = ""  # optional full resume for context
    target_role: str = ""


class ExperienceEntry(BaseModel):
    title: str = ""
    company: str = ""
    duration: str = ""
    bullets: List[str] = []


class ProjectEntry(BaseModel):
    name: str = ""
    bullets: List[str] = []
    tech: List[str] = []

class EducationEntry(BaseModel):
    degree: str = ""
    institution: str = ""
    duration: str = ""
    details: List[str] = []

class ResumeContent(BaseModel):
    """The shape used to render a live preview and to export PDF/DOCX."""
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    summary: str = ""
    experience: List[ExperienceEntry] = []
    projects: List[ProjectEntry] = []
    skills: List[str] = []
    education: List[EducationEntry] = []
    certifications: List[str] = []
