# """Render a ResumeContent object into a downloadable PDF or DOCX file."""
# import io

# from docx import Document
# from docx.shared import Pt
# from reportlab.lib.pagesizes import LETTER
# from reportlab.lib.styles import ParagraphStyle
# from reportlab.lib.units import inch
# from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

# from app.schemas import ResumeContent


# def _contact_line(resume: ResumeContent) -> str:
#     return " · ".join(p for p in [resume.email, resume.phone, resume.location] if p)


# def build_pdf(resume: ResumeContent) -> bytes:
#     buf = io.BytesIO()
#     doc = SimpleDocTemplate(
#         buf, pagesize=LETTER,
#         topMargin=0.7 * inch, bottomMargin=0.7 * inch,
#         leftMargin=0.8 * inch, rightMargin=0.8 * inch,
#     )

#     name_style = ParagraphStyle("Name", fontName="Helvetica-Bold", fontSize=20, spaceAfter=2)
#     contact_style = ParagraphStyle("Contact", fontName="Helvetica", fontSize=9.5, textColor="#444444", spaceAfter=14)
#     heading_style = ParagraphStyle(
#         "Heading", fontName="Helvetica-Bold", fontSize=11.5,
#         spaceBefore=14, spaceAfter=6, textColor="#1a1a1a",
#     )
#     body_style = ParagraphStyle("Body", fontName="Helvetica", fontSize=10, leading=14, spaceAfter=2)
#     sub_style = ParagraphStyle("Sub", fontName="Helvetica-Bold", fontSize=10.5, spaceBefore=8, spaceAfter=1)
#     meta_style = ParagraphStyle("Meta", fontName="Helvetica-Oblique", fontSize=9, textColor="#555555", spaceAfter=4)
#     bullet_style = ParagraphStyle("Bullet", fontName="Helvetica", fontSize=10, leading=14, leftIndent=14, spaceAfter=1)

#     story = []
#     if resume.name:
#         story.append(Paragraph(resume.name, name_style))
#     contact = _contact_line(resume)
#     if contact:
#         story.append(Paragraph(contact, contact_style))

#     if resume.summary:
#         story.append(Paragraph("SUMMARY", heading_style))
#         story.append(Paragraph(resume.summary, body_style))

#     if resume.experience:
#         story.append(Paragraph("EXPERIENCE", heading_style))
#         for e in resume.experience:
#             title_line = " — ".join(p for p in [e.title, e.company] if p)
#             if title_line:
#                 story.append(Paragraph(title_line, sub_style))
#             if e.duration:
#                 story.append(Paragraph(e.duration, meta_style))
#             for b in e.bullets:
#                 story.append(Paragraph(f"• {b}", bullet_style))

#     if resume.projects:
#         story.append(Paragraph("PROJECTS", heading_style))
#         for p in resume.projects:
#             if p.name:
#                 story.append(Paragraph(p.name, sub_style))
#             for b in p.bullets:
#                 story.append(Paragraph(f"• {b}", bullet_style))
#             if p.tech:
#                 story.append(Paragraph(", ".join(p.tech), meta_style))

#     if resume.skills:
#         story.append(Paragraph("SKILLS", heading_style))
#         story.append(Paragraph(" · ".join(resume.skills), body_style))
    
#     if resume.education:
#         story.append(Paragraph("EDUCATION", heading_style))
        
#         for edu in resume.education:
#             if edu.degree:
#                 story.append(Paragraph(edu.degree, sub_style))

#             if edu.institution:
#                 story.append(Paragraph(edu.institution, body_style))

#             if edu.duration:
#                 story.append(Paragraph(edu.duration, meta_style))

#             for d in edu.details:
#                 story.append(Paragraph(f"• {d}", bullet_style))
    
#     if not story:
#         story.append(Paragraph("Empty resume", name_style))

#     doc.build(story)
#     return buf.getvalue()


# def build_docx(resume: ResumeContent) -> bytes:
#     document = Document()

#     for section in document.sections:
#         section.top_margin = Pt(50)
#         section.bottom_margin = Pt(50)
#         section.left_margin = Pt(60)
#         section.right_margin = Pt(60)

#     if resume.name:
#         p = document.add_paragraph()
#         run = p.add_run(resume.name)
#         run.bold = True
#         run.font.size = Pt(20)

#     contact = _contact_line(resume)
#     if contact:
#         p = document.add_paragraph()
#         run = p.add_run(contact)
#         run.font.size = Pt(9.5)
#         run.font.color.rgb = None

#     def add_heading(text: str):
#         p = document.add_paragraph()
#         run = p.add_run(text.upper())
#         run.bold = True
#         run.font.size = Pt(12)
#         p.space_before = Pt(12)

#     if resume.summary:
#         add_heading("Summary")
#         document.add_paragraph(resume.summary)

#     if resume.experience:
#         add_heading("Experience")
#         for e in resume.experience:
#             title_line = " — ".join(p for p in [e.title, e.company] if p)
#             if title_line:
#                 p = document.add_paragraph()
#                 run = p.add_run(title_line)
#                 run.bold = True
#             if e.duration:
#                 p = document.add_paragraph()
#                 run = p.add_run(e.duration)
#                 run.italic = True
#                 run.font.size = Pt(9.5)
#             for b in e.bullets:
#                 document.add_paragraph(b, style="List Bullet")

#     if resume.projects:
#         add_heading("Projects")
#         for proj in resume.projects:
#             if proj.name:
#                 p = document.add_paragraph()
#                 run = p.add_run(proj.name)
#                 run.bold = True
#             for b in proj.bullets:
#                 document.add_paragraph(b, style="List Bullet")
#             if proj.tech:
#                 p = document.add_paragraph()
#                 run = p.add_run(", ".join(proj.tech))
#                 run.italic = True
#                 run.font.size = Pt(9.5)

#     if resume.skills:
#         add_heading("Skills")
#         document.add_paragraph(" · ".join(resume.skills))
        
        
#     if resume.education:
#         heading = doc.add_heading("EDUCATION", level=1)
#         heading.style.font.size = Pt(12)
        
#         for edu in resume.education:
#             p = doc.add_paragraph()
            
#             if edu.degree:
#                 run = p.add_run(edu.degree)
#                 run.bold = True

#             if edu.institution:
#                 doc.add_paragraph(edu.institution)

#             if edu.duration:
#                 duration = doc.add_paragraph()
#                 duration.add_run(edu.duration).italic = True

#             if getattr(edu, "details", None):
#                 for detail in edu.details:
#                     doc.add_paragraph(detail, style="List Bullet")
                
#     # CERTIFICATIONS
#     if getattr(resume, "certifications", None):
#         heading = doc.add_heading("CERTIFICATIONS", level=1)
#         heading.style.font.size = Pt(12)
        
#         for cert in resume.certifications:
#             doc.add_paragraph(cert, style="List Bullet")
        
#     buf = io.BytesIO()
#     document.save(buf)
#     return buf.getvalue()

"""Render a ResumeContent object into a downloadable PDF or DOCX file."""

import io

from docx import Document
from docx.shared import Pt
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate

from app.schemas import ResumeContent


def _contact_line(resume: ResumeContent) -> str:
    return " · ".join(
        p for p in [resume.email, resume.phone, resume.location] if p
    )


# ----------------------------------------------------------------------
# PDF
# ----------------------------------------------------------------------
def build_pdf(resume: ResumeContent) -> bytes:
    buf = io.BytesIO()

    doc = SimpleDocTemplate(
        buf,
        pagesize=LETTER,
        topMargin=0.7 * inch,
        bottomMargin=0.7 * inch,
        leftMargin=0.8 * inch,
        rightMargin=0.8 * inch,
    )

    name_style = ParagraphStyle(
        "Name",
        fontName="Helvetica-Bold",
        fontSize=20,
        spaceAfter=2,
    )

    contact_style = ParagraphStyle(
        "Contact",
        fontName="Helvetica",
        fontSize=9.5,
        textColor="#444444",
        spaceAfter=14,
    )

    heading_style = ParagraphStyle(
        "Heading",
        fontName="Helvetica-Bold",
        fontSize=11.5,
        spaceBefore=14,
        spaceAfter=6,
    )

    body_style = ParagraphStyle(
        "Body",
        fontName="Helvetica",
        fontSize=10,
        leading=14,
    )

    sub_style = ParagraphStyle(
        "Sub",
        fontName="Helvetica-Bold",
        fontSize=10.5,
        spaceBefore=8,
    )

    meta_style = ParagraphStyle(
        "Meta",
        fontName="Helvetica-Oblique",
        fontSize=9,
        textColor="#555555",
    )

    bullet_style = ParagraphStyle(
        "Bullet",
        fontName="Helvetica",
        fontSize=10,
        leftIndent=14,
        leading=14,
    )

    story = []

    if resume.name:
        story.append(Paragraph(resume.name, name_style))

    contact = _contact_line(resume)

    if contact:
        story.append(Paragraph(contact, contact_style))

    if resume.summary:
        story.append(Paragraph("SUMMARY", heading_style))
        story.append(Paragraph(resume.summary, body_style))

    if resume.education:
        story.append(Paragraph("EDUCATION", heading_style))

        for edu in resume.education:
            if edu.degree:
                story.append(Paragraph(edu.degree, sub_style))

            if edu.institution:
                story.append(Paragraph(edu.institution, body_style))

            if edu.duration:
                story.append(Paragraph(edu.duration, meta_style))

            for detail in edu.details:
                story.append(Paragraph(f"• {detail}", bullet_style))

    if resume.experience:
        story.append(Paragraph("EXPERIENCE", heading_style))

        for exp in resume.experience:
            title = " — ".join(
                x for x in [exp.title, exp.company] if x
            )

            if title:
                story.append(Paragraph(title, sub_style))

            if exp.duration:
                story.append(Paragraph(exp.duration, meta_style))

            for bullet in exp.bullets:
                story.append(Paragraph(f"• {bullet}", bullet_style))

    if resume.projects:
        story.append(Paragraph("PROJECTS", heading_style))

        for proj in resume.projects:
            if proj.name:
                story.append(Paragraph(proj.name, sub_style))

            for bullet in proj.bullets:
                story.append(Paragraph(f"• {bullet}", bullet_style))

            if proj.tech:
                story.append(
                    Paragraph(", ".join(proj.tech), meta_style)
                )

    if resume.skills:
        story.append(Paragraph("SKILLS", heading_style))
        story.append(
            Paragraph(" · ".join(resume.skills), body_style)
        )

    if resume.certifications:
        story.append(Paragraph("CERTIFICATIONS", heading_style))

        for cert in resume.certifications:
            story.append(Paragraph(f"• {cert}", bullet_style))

    if not story:
        story.append(Paragraph("Empty Resume", name_style))

    doc.build(story)

    return buf.getvalue()


# ----------------------------------------------------------------------
# DOCX
# ----------------------------------------------------------------------
def build_docx(resume: ResumeContent) -> bytes:
    document = Document()

    for section in document.sections:
        section.top_margin = Pt(50)
        section.bottom_margin = Pt(50)
        section.left_margin = Pt(60)
        section.right_margin = Pt(60)

    def add_heading(text):
        p = document.add_paragraph()
        run = p.add_run(text.upper())
        run.bold = True
        run.font.size = Pt(12)

    if resume.name:
        p = document.add_paragraph()
        run = p.add_run(resume.name)
        run.bold = True
        run.font.size = Pt(20)

    contact = _contact_line(resume)

    if contact:
        p = document.add_paragraph()
        run = p.add_run(contact)
        run.font.size = Pt(9.5)

    if resume.summary:
        add_heading("Summary")
        document.add_paragraph(resume.summary)

    if resume.education:
        add_heading("Education")

        for edu in resume.education:
            if edu.degree:
                p = document.add_paragraph()
                run = p.add_run(edu.degree)
                run.bold = True

            if edu.institution:
                document.add_paragraph(edu.institution)

            if edu.duration:
                p = document.add_paragraph()
                run = p.add_run(edu.duration)
                run.italic = True
                run.font.size = Pt(9.5)

            for detail in edu.details:
                document.add_paragraph(detail, style="List Bullet")

    if resume.experience:
        add_heading("Experience")

        for exp in resume.experience:
            title = " — ".join(
                x for x in [exp.title, exp.company] if x
            )

            if title:
                p = document.add_paragraph()
                run = p.add_run(title)
                run.bold = True

            if exp.duration:
                p = document.add_paragraph()
                run = p.add_run(exp.duration)
                run.italic = True
                run.font.size = Pt(9.5)

            for bullet in exp.bullets:
                document.add_paragraph(
                    bullet,
                    style="List Bullet",
                )

    if resume.projects:
        add_heading("Projects")

        for proj in resume.projects:
            if proj.name:
                p = document.add_paragraph()
                run = p.add_run(proj.name)
                run.bold = True

            for bullet in proj.bullets:
                document.add_paragraph(
                    bullet,
                    style="List Bullet",
                )

            if proj.tech:
                p = document.add_paragraph()
                run = p.add_run(", ".join(proj.tech))
                run.italic = True
                run.font.size = Pt(9.5)

    if resume.skills:
        add_heading("Skills")
        document.add_paragraph(" · ".join(resume.skills))

    if resume.certifications:
        add_heading("Certifications")

        for cert in resume.certifications:
            document.add_paragraph(
                cert,
                style="List Bullet",
            )

    buf = io.BytesIO()
    document.save(buf)

    return buf.getvalue()