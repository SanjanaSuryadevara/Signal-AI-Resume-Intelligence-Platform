"""
Thin wrapper around the Anthropic API. Every function here sends one
request to Claude with a prompt engineered to return ONLY a JSON object,
and returns the parsed dict. Keeping all prompts in one place makes them
easy to tune independently of the FastAPI route handlers.
"""
import json
import re
#from anthropic import Anthropic
from groq import Groq
import os
#from app.config import ANTHROPIC_API_KEY, CLAUDE_MODEL
from app.config import GROQ_API_KEY, MODEL_NAME
#_client = Anthropic(api_key=ANTHROPIC_API_KEY) if ANTHROPIC_API_KEY else None
_client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def _extract_json(text: str) -> dict:
    """Claude occasionally wraps JSON in prose or code fences. Strip and parse."""
    text = text.strip()
    fenced = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.DOTALL)
    if fenced:
        text = fenced.group(1)
    else:
        first = text.find("{")
        last = text.rfind("}")
        if first != -1 and last != -1:
            text = text[first:last + 1]
    return json.loads(text)


def _call(system: str, user: str, max_tokens: int = 2000) -> dict:
    if _client is None:
        # raise RuntimeError(
        #     "ANTHROPIC_API_KEY is not set. Add it to backend/.env (see .env.example)."
        # )
        raise RuntimeError(
    "GROQ_API_KEY is not set."
    )
    # response = _client.messages.create(
    #     model=CLAUDE_MODEL,
    #     max_tokens=max_tokens,
    #     system=system,
    #     messages=[{"role": "user", "content": user}],
    # )
    # raw = "".join(block.text for block in response.content if block.type == "text")
    response = _client.chat.completions.create(
    model=os.getenv("MODEL_NAME"),
    messages=[
        {
            "role": "system",
            "content": system,
        },
        {
            "role": "user",
            "content": user,
        },
    ],
    temperature=0.2,
    max_completion_tokens=max_tokens,
)

    text = response.choices[0].message.content
    return _extract_json(text)


# ---------------------------------------------------------------------------
# 1. Resume parsing — turn raw resume text into structured data
# ---------------------------------------------------------------------------
PARSE_SYSTEM = """You are a resume parsing engine. Extract structured data from raw \
resume text and respond with ONLY a JSON object, no preamble, no markdown fences. \
If a field is not present, use an empty string, empty array, or null as appropriate. \
Never invent information that is not in the text."""

PARSE_SCHEMA_HINT = """{
  "name": "string",
  "email": "string",
  "phone": "string",
  "location": "string",
  "links": ["string"],
  "summary": "string",
  "skills": ["string"],
  "experience": [
    {"title": "string", "company": "string", "duration": "string", "highlights": ["string"]}
  ],
  "education": [
    {"degree": "string", "institution": "string", "duration": "string", "detail": "string"}
  ],
  "projects": [
    {"name": "string", "description": "string", "tech": ["string"]}
  ],
  "certifications": ["string"]
}"""


def parse_resume(resume_text: str) -> dict:
    user = f"Resume text:\n\n{resume_text}\n\nReturn JSON matching this shape:\n{PARSE_SCHEMA_HINT}"
    return _call(PARSE_SYSTEM, user, max_tokens=2500)


# ---------------------------------------------------------------------------
# 2. ATS scoring — score + section-by-section feedback
# ---------------------------------------------------------------------------
ATS_SYSTEM = """You are an ATS (Applicant Tracking System) compatibility auditor and \
senior technical recruiter. Evaluate the resume text exactly as an ATS parser and a \
human recruiter would. Be specific and honest — do not inflate scores. Respond with \
ONLY a JSON object, no preamble, no markdown fences."""

ATS_SCHEMA_HINT = """{
  "overall_score": 0-100 integer,
  "category_scores": {
    "formatting": 0-100 integer,
    "keyword_relevance": 0-100 integer,
    "impact_and_metrics": 0-100 integer,
    "clarity": 0-100 integer,
    "completeness": 0-100 integer
  },
  "strengths": ["string, 3-5 short specific points"],
  "issues": ["string, 3-6 short specific problems, most important first"],
  "quick_fixes": ["string, concrete actionable rewrite suggestions, 3-6 items"],
  "missing_sections": ["string"]
}"""


def score_resume(resume_text: str) -> dict:
    user = f"Resume text:\n\n{resume_text}\n\nReturn JSON matching this shape:\n{ATS_SCHEMA_HINT}"
    return _call(ATS_SYSTEM, user, max_tokens=2000)


# ---------------------------------------------------------------------------
# 3. Job description matching
# ---------------------------------------------------------------------------
MATCH_SYSTEM = """You are a technical recruiter comparing a candidate's resume against \
a specific job description. Be precise about what genuinely matches versus what is \
missing or only loosely related. Respond with ONLY a JSON object, no preamble, no \
markdown fences."""

MATCH_SCHEMA_HINT = """{
  "match_score": 0-100 integer,
  "matched_keywords": ["string"],
  "missing_keywords": ["string, important JD terms absent from the resume"],
  "strong_alignments": ["string, 2-5 points where the candidate clearly fits"],
  "gaps": ["string, 2-5 points where the candidate falls short"],
  "tailoring_suggestions": ["string, 3-6 concrete edits to better match this JD"],
  "skill_suggestions": [
    {"skill": "string, a specific skill/tool/technology named or implied by the JD that the resume lacks",
     "reason": "string, one short sentence on why it matters for this role"}
  ]
}"""


def match_resume_to_job(resume_text: str, job_description: str) -> dict:
    user = (
        f"Resume text:\n\n{resume_text}\n\n"
        f"Job description:\n\n{job_description}\n\n"
        f"Also identify 3-6 additional skills, tools, or technologies the job description "
        f"calls for (directly or implicitly) that the candidate should consider learning, "
        f"ranked by how much they'd improve fit for this specific role.\n\n"
        f"Return JSON matching this shape:\n{MATCH_SCHEMA_HINT}"
    )
    return _call(MATCH_SYSTEM, user, max_tokens=2200)


# ---------------------------------------------------------------------------
# 4. Improvement suggestions — rewritten bullet points
# ---------------------------------------------------------------------------
IMPROVE_SYSTEM = """You are an expert resume writer. Rewrite weak resume bullet points \
into strong, metric-driven, action-verb-led bullets, preserving every real fact from \
the original — never invent numbers, technologies, or outcomes that are not implied \
by the source text. Respond with ONLY a JSON object, no preamble, no markdown fences."""

IMPROVE_SCHEMA_HINT = """{
  "rewrites": [
    {"original": "string", "improved": "string", "why": "string, one short sentence"}
  ],
  "general_suggestions": ["string, 3-6 items covering structure, tone, or omissions"]
}"""


def improve_resume(resume_text: str, target_role: str = "") -> dict:
    role_line = f"Target role: {target_role}\n\n" if target_role else ""
    user = (
        f"{role_line}Resume text:\n\n{resume_text}\n\n"
        f"Pick the 5-8 weakest or most generic bullet points and rewrite them. "
        f"Return JSON matching this shape:\n{IMPROVE_SCHEMA_HINT}"
    )
    return _call(IMPROVE_SYSTEM, user, max_tokens=2500)


# ---------------------------------------------------------------------------
# 5. Resume builder — generate resume content from structured user input
# ---------------------------------------------------------------------------
BUILD_SYSTEM = """You are an expert resume writer building a resume from scratch based \
on information a candidate has provided about themselves. Use only the facts given — \
never invent employers, numbers, or dates. Write in strong, concise, action-verb-led \
bullet points suitable for a one-page resume. Create ALL standard resume sections.
Include:
- Professional Summary
- Experience
- Education
- Projects
- Skills
Never omit Education if it is provided in the candidate notes.
Respond with ONLY a JSON object, no \
preamble, no markdown fences."""

# BUILD_SCHEMA_HINT = """{
#   "summary": "string, 2-3 sentence professional summary",
#   "experience": [
#     {"title": "string", "company": "string", "duration": "string", "bullets": ["string"]}
#   ],
#   "projects": [
#     {"name": "string", "bullets": ["string"], "tech": ["string"]}
#   ],
#   "skills": ["string, grouped and cleaned up list"]
# }"""

BUILD_SCHEMA_HINT = """{
  "summary": "string",
  "experience": [
    {
      "title": "string",
      "company": "string",
      "duration": "string",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "duration": "string",
      "details": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "bullets": ["string"],
      "tech": ["string"]
    }
  ],
  "skills": ["string"]
}"""


SECTION_IMPROVE_SYSTEM = """You are an expert resume writer improving ONE specific section \
of a resume at a time. Preserve every real fact from the original — never invent numbers, \
technologies, employers, or outcomes that are not implied by the source text. Respond with \
ONLY a JSON object, no preamble, no markdown fences."""

SECTION_GUIDANCE = {
    "summary": (
        "This is a professional summary (2-4 sentences). Rewrite it to be sharper, "
        "specific, and results-oriented. Return it as a single paragraph of plain text."
    ),
    "experience": (
        "These are work experience bullet points, one per line. Rewrite each into a strong, "
        "action-verb-led, metric-driven bullet. Return the SAME NUMBER of lines, one improved "
        "bullet per line, in the same order, with no bullet symbols or numbering."
    ),
    "skills": (
        "This is a skills list, one skill per line (or comma-separated). Clean it up: fix "
        "casing/naming of tools and technologies, remove duplicates, and group related items "
        "sensibly. Return the cleaned list as plain text, one skill per line."
    ),
    "projects": (
        "These are project description bullet points, one per line. Rewrite each into a "
        "clear, outcome-focused bullet that highlights impact and technology used. Return the "
        "SAME NUMBER of lines, one improved bullet per line, in the same order, with no bullet "
        "symbols or numbering."
    ),
}

SECTION_SCHEMA_HINT = """{
  "after": "string — the improved section, plain text, formatted per the instructions above",
  "explanation": "string — one short sentence on what changed and why"
}"""


def improve_section(section: str, content: str, resume_text: str = "", target_role: str = "") -> dict:
    guidance = SECTION_GUIDANCE.get(section)
    if not guidance:
        raise ValueError(f"Unknown section '{section}'. Expected one of {list(SECTION_GUIDANCE)}.")

    context_line = f"Full resume for context:\n\n{resume_text}\n\n" if resume_text.strip() else ""
    role_line = f"Target role: {target_role}\n\n" if target_role else ""

    user = (
        f"{role_line}{context_line}Section to improve ({section}):\n\n{content}\n\n"
        f"{guidance}\n\nReturn JSON matching this shape:\n{SECTION_SCHEMA_HINT}"
    )
    result = _call(SECTION_IMPROVE_SYSTEM, user, max_tokens=1500)
    return {
        "section": section,
        "before": content,
        "after": result.get("after", ""),
        "explanation": result.get("explanation", ""),
    }


def build_resume(raw_input: str, target_role: str = "") -> dict:
    role_line = f"Target role: {target_role}\n\n" if target_role else ""
    user = (
        f"{role_line}Candidate's notes about their background, experience, and projects:\n\n"
        f"{raw_input}\n\nReturn JSON matching this shape:\n{BUILD_SCHEMA_HINT}"
    )
    return _call(BUILD_SYSTEM, user, max_tokens=2500)
