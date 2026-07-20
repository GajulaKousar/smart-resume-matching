import io
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)

ACCENT = colors.HexColor("#2563EB")
DARK = colors.HexColor("#0F172A")
MUTED = colors.HexColor("#64748B")


def _styles():
    base = getSampleStyleSheet()
    return {
        "name": ParagraphStyle(
            "NameStyle",
            parent=base["Title"],
            fontSize=22,
            textColor=DARK,
            spaceAfter=2,
            alignment=0,
        ),
        "contact": ParagraphStyle(
            "ContactStyle",
            parent=base["Normal"],
            fontSize=9,
            textColor=MUTED,
            spaceAfter=10,
        ),
        "section": ParagraphStyle(
            "SectionStyle",
            parent=base["Heading2"],
            fontSize=12,
            textColor=ACCENT,
            spaceBefore=14,
            spaceAfter=6,
            leading=14,
        ),
        "body": ParagraphStyle(
            "BodyStyle",
            parent=base["Normal"],
            fontSize=9.5,
            textColor=DARK,
            leading=13.5,
            spaceAfter=4,
        ),
        "itemTitle": ParagraphStyle(
            "ItemTitleStyle",
            parent=base["Normal"],
            fontSize=10,
            textColor=DARK,
            fontName="Helvetica-Bold",
            spaceAfter=1,
        ),
        "itemMeta": ParagraphStyle(
            "ItemMetaStyle",
            parent=base["Normal"],
            fontSize=9,
            textColor=MUTED,
            spaceAfter=3,
        ),
    }


def _safe(text) -> str:
    if not text:
        return ""
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def generate_resume_pdf(resume_data: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=letter,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch,
    )
    s = _styles()
    story = []
    name = _safe(resume_data.get("candidate_name") or "Untitled Candidate")
    story.append(Paragraph(name, s["name"]))
    contact = resume_data.get("contact") or {}
    contact_bits = [
        contact.get("email"),
        contact.get("phone"),
        contact.get("linkedin"),
        contact.get("github"),
        contact.get("portfolio"),
        contact.get("address"),
    ]
    contact_line = "  |  ".join((_safe(c) for c in contact_bits if c))
    if contact_line:
        story.append(Paragraph(contact_line, s["contact"]))
    story.append(
        HRFlowable(
            width="100%", thickness=1, color=colors.HexColor("#E2E8F0"), spaceAfter=8
        )
    )
    summary = resume_data.get("professional_summary")
    if summary:
        story.append(Paragraph("PROFESSIONAL SUMMARY", s["section"]))
        story.append(Paragraph(_safe(summary), s["body"]))
    skills = (resume_data.get("technical_skills") or []) + (
        resume_data.get("soft_skills") or []
    )
    if skills:
        story.append(Paragraph("SKILLS", s["section"]))
        story.append(Paragraph(_safe(" • ".join(skills)), s["body"]))
    experience = resume_data.get("work_experience") or []
    if experience:
        story.append(Paragraph("WORK EXPERIENCE", s["section"]))
        for exp in experience:
            role = _safe(exp.get("role", ""))
            company = _safe(exp.get("company", ""))
            duration = _safe(exp.get("duration", ""))
            story.append(
                Paragraph(f"{role} — {company}" if company else role, s["itemTitle"])
            )
            if duration:
                story.append(Paragraph(duration, s["itemMeta"]))
            if exp.get("summary"):
                story.append(Paragraph(_safe(exp["summary"]), s["body"]))
            story.append(Spacer(1, 4))
    projects = resume_data.get("projects") or []
    if projects:
        story.append(Paragraph("PROJECTS", s["section"]))
        for proj in projects:
            title = _safe(proj.get("title", ""))
            tech = ", ".join(proj.get("technologies_used") or [])
            story.append(Paragraph(title, s["itemTitle"]))
            meta_bits = [
                b
                for b in [
                    tech,
                    _safe(proj.get("duration", "")),
                    _safe(proj.get("github_link", "")),
                ]
                if b
            ]
            if meta_bits:
                story.append(Paragraph(" • ".join(meta_bits), s["itemMeta"]))
            if proj.get("description"):
                story.append(Paragraph(_safe(proj["description"]), s["body"]))
            story.append(Spacer(1, 4))
    education = resume_data.get("education") or []
    if education:
        story.append(Paragraph("EDUCATION", s["section"]))
        rows = [
            [
                _safe(e.get("degree", "")),
                _safe(e.get("institution", "")),
                _safe(e.get("year", "")),
            ]
            for e in education
        ]
        table = Table(rows, colWidths=[2.4 * inch, 3.1 * inch, 1.2 * inch])
        table.setStyle(
            TableStyle(
                [
                    ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                    ("TEXTCOLOR", (0, 0), (-1, -1), DARK),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ]
            )
        )
        story.append(table)
    certifications = resume_data.get("certifications") or []
    if certifications:
        story.append(Paragraph("CERTIFICATIONS", s["section"]))
        story.append(Paragraph(_safe(" • ".join(certifications)), s["body"]))
    languages = resume_data.get("languages") or []
    if languages:
        story.append(Paragraph("LANGUAGES", s["section"]))
        story.append(Paragraph(_safe(" • ".join(languages)), s["body"]))
    achievements = resume_data.get("achievements") or []
    if achievements:
        story.append(Paragraph("ACHIEVEMENTS", s["section"]))
        for a in achievements:
            story.append(Paragraph(f"• {_safe(a)}", s["body"]))
    doc.build(story)
    return buf.getvalue()
