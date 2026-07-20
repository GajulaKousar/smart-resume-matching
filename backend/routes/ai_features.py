import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from auth import get_current_user_id
from database import db_manager
from deps import get_ai_client, get_source_data
from resume_pdf import generate_resume_pdf
from schemas import (
    ATSAnalysisRequest,
    CoverLetterRequest,
    SkillGapRequest,
    TailorResumeRequest,
)
from google.genai import types

router = APIRouter(prefix="/api", tags=["ai-features"])


@router.post("/ats-analysis")
def analyze_ats(
    payload: ATSAnalysisRequest, current_user_id: str = Depends(get_current_user_id)
):
    source = get_source_data(payload.sourceType, payload.sourceId, current_user_id)
    jd_clause = (
        f"\nTarget Job Description (use this to assess keyword alignment):\n{payload.jobDescription}\n"
        if payload.jobDescription
        else "\nNo specific job description was provided — assess general ATS-readiness and keyword density for this candidate's field.\n"
    )
    prompt = f"""\n    You are an ATS (Applicant Tracking System) compliance auditor. Analyze this resume/profile data\n    and return a strict JSON object with EXACTLY these keys:\n\n    - "score": integer 0-100, overall ATS compatibility score\n    - "missing_keywords": array of strings, important keywords absent from the resume\n    - "strengths": array of strings, what this resume does well for ATS parsing\n    - "weaknesses": array of strings, specific problems that could hurt ATS parsing or ranking\n    - "formatting_suggestions": array of strings, formatting/structure fixes (e.g. avoid tables/columns, use standard section headers, consistent date formats)\n    - "bullet_improvements": array of strings, specific bullet points rewritten to be stronger and more keyword-rich\n    - "keyword_optimization": array of strings, concrete recommendations for where/how to naturally add missing keywords\n\n    Never invent experience or skills the candidate doesn't have — only suggest rewording, reordering, or\n    emphasizing what's already true based on the data given.\n    {jd_clause}\n    Resume/Profile Data: {json.dumps(source)}\n    """
    ai_client = get_ai_client()
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    try:
        raw = json.loads(response.text)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="The AI returned an unreadable response. Please try again.",
        )
    report = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "sourceType": payload.sourceType,
        "sourceId": payload.sourceId,
        "score": raw.get("score", 0),
        "missing_keywords": raw.get("missing_keywords", []),
        "strengths": raw.get("strengths", []),
        "weaknesses": raw.get("weaknesses", []),
        "formatting_suggestions": raw.get("formatting_suggestions", []),
        "bullet_improvements": raw.get("bullet_improvements", []),
        "keyword_optimization": raw.get("keyword_optimization", []),
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.ats_reports.create_item(body=report)
    return {"status": "success", "report": report}


@router.get("/ats-analysis/history")
def get_ats_history(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.createdAt DESC"
    results = list(
        db_manager.ats_reports.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "reports": results}


@router.post("/skill-gap")
def skill_gap_analysis(
    payload: SkillGapRequest, current_user_id: str = Depends(get_current_user_id)
):
    source = get_source_data(payload.sourceType, payload.sourceId, current_user_id)
    prompt = f"""\n    Compare this candidate's resume/profile against the target job description below.\n    Return a strict JSON object with EXACTLY these keys:\n\n    - "missing_skills": array of strings, skills required by the job but absent from the candidate's data\n    - "technologies_to_learn": array of strings, specific technologies/tools worth learning for this role\n    - "certification_suggestions": array of strings, relevant certifications that would strengthen this application\n    - "learning_roadmap": array of objects, each with "step" (string, short title) and "description" (string), ordered\n      from most foundational to most advanced\n    - "priority_recommendations": array of strings, the 3-5 highest-impact improvements to focus on first\n\n    Job Description: {payload.jobDescription}\n    Candidate Resume/Profile Data: {json.dumps(source)}\n    """
    ai_client = get_ai_client()
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    try:
        raw = json.loads(response.text)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="The AI returned an unreadable response. Please try again.",
        )
    report = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "sourceType": payload.sourceType,
        "sourceId": payload.sourceId,
        "jobDescription": payload.jobDescription,
        "missing_skills": raw.get("missing_skills", []),
        "technologies_to_learn": raw.get("technologies_to_learn", []),
        "certification_suggestions": raw.get("certification_suggestions", []),
        "learning_roadmap": raw.get("learning_roadmap", []),
        "priority_recommendations": raw.get("priority_recommendations", []),
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.skill_gap_reports.create_item(body=report)
    return {"status": "success", "report": report}


@router.post("/cover-letter")
def generate_cover_letter(
    payload: CoverLetterRequest, current_user_id: str = Depends(get_current_user_id)
):
    source = get_source_data(payload.sourceType, payload.sourceId, current_user_id)
    prompt = f"\n    Write a highly professional, compelling cover letter for a candidate applying to {payload.companyName}.\n    Base it ONLY on the candidate data provided — never invent employers, projects, skills, or qualifications\n    the candidate does not have. Align tightly with the job description, highlighting genuinely matching\n    skills/experience and addressing any gaps with confidence rather than apology.\n\n    Candidate Data: {json.dumps(source)}\n    Job Description: {payload.jobDescription}\n    "
    ai_client = get_ai_client()
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    letter = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "sourceType": payload.sourceType,
        "sourceId": payload.sourceId,
        "companyName": payload.companyName,
        "jobDescription": payload.jobDescription,
        "content": response.text,
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.cover_letters.create_item(body=letter)
    return {"status": "success", "cover_letter": letter}


@router.get("/cover-letter/history")
def get_cover_letter_history(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.createdAt DESC"
    results = list(
        db_manager.cover_letters.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "cover_letters": results}


@router.post("/tailor-resume")
def tailor_resume(
    payload: TailorResumeRequest, current_user_id: str = Depends(get_current_user_id)
):
    source = get_source_data(payload.sourceType, payload.sourceId, current_user_id)
    prompt = f"""\n    You are a professional resume writer. Rewrite this candidate's resume to align tightly with the target\n    job description below, while following these hard rules:\n\n    1. NEVER invent qualifications, employers, job titles, projects, dates, or skills the candidate does not\n       already have in their data. Only rephrase, reorder, re-emphasize, and select from what is genuinely there.\n    2. Rewrite the professional summary to speak directly to this role.\n    3. Rewrite work experience bullet points to surface the most relevant achievements first and use\n       terminology that matches the job description where it's truthfully applicable.\n    4. Rewrite project descriptions to emphasize technologies/outcomes relevant to this role.\n    5. Keep the candidate's actual skills/education/certifications/languages/achievements/contact info\n       UNCHANGED — only summary, work_experience[].summary, and projects[].description should be rewritten.\n\n    Return a strict JSON object with EXACTLY this shape (same shape as the input resume, with only the\n    fields above rewritten):\n    {{\n        "candidate_name": "...",\n        "professional_summary": "rewritten summary",\n        "contact": {{ "email": "", "phone": "", "linkedin": "", "github": "", "portfolio": "", "address": "" }},\n        "technical_skills": [...], "soft_skills": [...],\n        "education": [...], "certifications": [...], "languages": [...], "achievements": [...],\n        "work_experience": [{{ "role": "", "company": "", "duration": "", "summary": "rewritten" }}],\n        "projects": [{{ "title": "", "description": "rewritten", "technologies_used": [...], "duration": "", "github_link": "", "live_demo": "" }}]\n    }}\n\n    Target Job Description: {payload.jobDescription}\n    Target Company: {payload.companyName or 'Not specified'}\n    Candidate's Current Resume/Profile Data: {json.dumps(source)}\n    """
    ai_client = get_ai_client()
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    try:
        tailored_data = json.loads(response.text)
    except (json.JSONDecodeError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="The AI returned an unreadable response. Please try again.",
        )
    version = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "sourceType": payload.sourceType,
        "sourceId": payload.sourceId,
        "versionLabel": payload.versionLabel
        or payload.companyName
        or "Tailored Resume",
        "companyName": payload.companyName,
        "jobDescription": payload.jobDescription,
        "tailored_data": tailored_data,
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.tailored_resumes.create_item(body=version)
    return {"status": "success", "version": version}


@router.get("/tailor-resume/history")
def get_tailored_versions(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.createdAt DESC"
    results = list(
        db_manager.tailored_resumes.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "versions": results}


@router.get("/tailor-resume/{version_id}")
def get_tailored_version(
    version_id: str, current_user_id: str = Depends(get_current_user_id)
):
    try:
        version = db_manager.tailored_resumes.read_item(
            item=version_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Tailored resume version not found."
        )
    return {"status": "success", "version": version}


@router.get("/tailor-resume/{version_id}/pdf")
def download_tailored_pdf(
    version_id: str, current_user_id: str = Depends(get_current_user_id)
):
    try:
        version = db_manager.tailored_resumes.read_item(
            item=version_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Tailored resume version not found."
        )
    pdf_bytes = generate_resume_pdf(version["tailored_data"])
    filename = f"resume_{version.get('versionLabel', 'tailored').replace(' ', '_')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.delete("/tailor-resume/{version_id}")
def delete_tailored_version(
    version_id: str, current_user_id: str = Depends(get_current_user_id)
):
    try:
        db_manager.tailored_resumes.read_item(
            item=version_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Tailored resume version not found."
        )
    db_manager.tailored_resumes.delete_item(
        item=version_id, partition_key=current_user_id
    )
    return {"status": "success", "message": "Tailored resume version deleted."}
