import io
import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from auth import get_current_user_id
from database import db_manager
from deps import get_ai_client, get_source_data
from interview_schema import (
    EndInterviewRequest,
    GenerateQuestionSetRequest,
    InterviewDataSource,
    StartInterviewRequest,
    SubmitAnswerRequest,
)
from google.genai import types

try:
    import speech_recognition as sr
    from pydub import AudioSegment

    _VOICE_AVAILABLE = True
    _voice_error = None
except ImportError as e:
    sr = None
    AudioSegment = None
    _VOICE_AVAILABLE = False
    _voice_error = str(e)
router = APIRouter(prefix="/api/interview", tags=["interview"])
MAX_FOLLOW_UPS = 1


def _build_context(data_source: InterviewDataSource, user_id: str) -> str:
    parts = []
    if data_source.sourceType in ("resume", "profile", "tailored_resume"):
        data = get_source_data(data_source.sourceType, data_source.sourceId, user_id)
        parts.append(f"Candidate Data:\n{json.dumps(data)}")
    if data_source.jobDescription and data_source.jobDescription.strip():
        parts.append(f"Job Description:\n{data_source.jobDescription.strip()}")
    if data_source.targetRole and data_source.targetRole.strip():
        parts.append(f"Target Role: {data_source.targetRole.strip()}")
    if not parts:
        parts.append(
            "No context provided. Generate general professional interview questions."
        )
    return "\n\n".join(parts)


def _safe_json(text: str) -> dict:
    try:
        return json.loads(text)
    except Exception:
        raise HTTPException(
            status_code=502, detail="AI returned unreadable response. Please try again."
        )


@router.post("/learn/generate")
def generate_question_set(
    payload: GenerateQuestionSetRequest,
    current_user_id: str = Depends(get_current_user_id),
):
    context = _build_context(payload.dataSource, current_user_id)
    cats = ", ".join(payload.categories)
    diff = (
        f'All questions must be difficulty "{payload.difficulty}".'
        if payload.difficulty
        else "Mix difficulties Easy/Medium/Hard evenly."
    )
    prompt = f'You are an expert interview coach. Generate exactly {payload.questionCount} questions from categories: {cats}. {diff}\nReturn JSON with key "questions", each item having: category, difficulty, question, ideal_answer, explanation, key_points (array), common_mistakes (array), tips (array).\nContext:\n{context}'
    ai = get_ai_client()
    resp = ai.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    raw = _safe_json(resp.text)
    questions = [
        {
            "id": str(uuid.uuid4()),
            **{
                k: q.get(k, "")
                for k in [
                    "category",
                    "difficulty",
                    "question",
                    "ideal_answer",
                    "explanation",
                    "key_points",
                    "common_mistakes",
                    "tips",
                ]
            },
        }
        for q in raw.get("questions") or []
    ]
    qset = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "dataSource": payload.dataSource.model_dump(),
        "categories": payload.categories,
        "difficulty": payload.difficulty,
        "questions": questions,
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.interview_question_sets.create_item(body=qset)
    return {"status": "success", "questionSet": qset}


@router.get("/learn/history")
def get_question_set_history(current_user_id: str = Depends(get_current_user_id)):
    results = list(
        db_manager.interview_question_sets.query_items(
            query="SELECT c.id, c.dataSource, c.categories, c.difficulty, c.createdAt, ARRAY_LENGTH(c.questions) AS questionCount FROM c WHERE c.userId = @uid ORDER BY c.createdAt DESC",
            parameters=[{"name": "@uid", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "questionSets": results}


@router.get("/learn/{qset_id}")
def get_question_set(qset_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        return {
            "status": "success",
            "questionSet": db_manager.interview_question_sets.read_item(
                item=qset_id, partition_key=current_user_id
            ),
        }
    except Exception:
        raise HTTPException(status_code=404, detail="Question set not found.")


@router.delete("/learn/{qset_id}")
def delete_question_set(
    qset_id: str, current_user_id: str = Depends(get_current_user_id)
):
    try:
        db_manager.interview_question_sets.read_item(
            item=qset_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Question set not found.")
    db_manager.interview_question_sets.delete_item(
        item=qset_id, partition_key=current_user_id
    )
    return {"status": "success"}


@router.post("/transcribe")
async def transcribe_answer(
    audio: UploadFile = File(...), current_user_id: str = Depends(get_current_user_id)
):
    if not _VOICE_AVAILABLE:
        raise HTTPException(
            status_code=503, detail=f"Voice transcription unavailable: {_voice_error}"
        )
    raw = await audio.read()
    if not raw:
        raise HTTPException(status_code=400, detail="No audio received.")
    try:
        segment = AudioSegment.from_file(io.BytesIO(raw))
    except Exception:
        raise HTTPException(
            status_code=400, detail="Could not read audio. Ensure ffmpeg is installed."
        )
    wav = io.BytesIO()
    segment.set_frame_rate(16000).set_channels(1).export(wav, format="wav")
    wav.seek(0)
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(wav) as src:
            data = recognizer.record(src)
        text = recognizer.recognize_google(data)
        return {"status": "success", "transcript": text, "recognized": True}
    except sr.UnknownValueError:
        return {"status": "success", "transcript": "", "recognized": False}
    except sr.RequestError as e:
        raise HTTPException(status_code=502, detail=f"Speech recognition error: {e}")


def _category_plan(interview_type: str, count: int) -> list:
    if interview_type == "Mixed":
        base = ["Technical", "HR", "Behavioral", "Resume-Based", "Project-Based"]
        return [base[i % len(base)] for i in range(count)]
    return [interview_type] * count


@router.post("/mock/start")
def start_mock_interview(
    payload: StartInterviewRequest, current_user_id: str = Depends(get_current_user_id)
):
    context = _build_context(payload.dataSource, current_user_id)
    plan = _category_plan(payload.interviewType, payload.questionCount)
    prompt = f'You are an AI interviewer for a {payload.interviewType} interview for "{payload.targetRole}".\nAsk ONE opening {plan[0]} question. Return JSON: {{"question": "...", "category": "{plan[0]}"}}.\nDo not reveal correct answers. Candidate context:\n{context}'
    ai = get_ai_client()
    raw = _safe_json(
        ai.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        ).text
    )
    first_q = {
        "questionId": str(uuid.uuid4()),
        "category": raw.get("category", plan[0]),
        "question": raw.get(
            "question",
            f"Tell me about your background for the {payload.targetRole} role.",
        ),
        "isFollowUp": False,
        "answerText": None,
        "inputMethod": None,
        "answeredAt": None,
    }
    session = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "interviewType": payload.interviewType,
        "targetRole": payload.targetRole,
        "dataSource": payload.dataSource.model_dump(),
        "plannedQuestionCount": payload.questionCount,
        "categoryPlan": plan,
        "planIndex": 0,
        "transcript": [first_q],
        "status": "in_progress",
        "createdAt": str(datetime.now(timezone.utc)),
        "updatedAt": str(datetime.now(timezone.utc)),
    }
    db_manager.interview_sessions.create_item(body=session)
    return {
        "status": "success",
        "sessionId": session["id"],
        "question": first_q,
        "progress": {"current": 1, "total": payload.questionCount},
    }


@router.post("/mock/answer")
def submit_answer(
    payload: SubmitAnswerRequest, current_user_id: str = Depends(get_current_user_id)
):
    try:
        session = db_manager.interview_sessions.read_item(
            item=payload.sessionId, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="Interview already ended.")
    transcript = session["transcript"]
    current = transcript[-1]
    if current.get("answerText") is not None:
        raise HTTPException(status_code=409, detail="Already answered.")
    current["answerText"] = payload.answerText
    current["inputMethod"] = payload.inputMethod
    current["answeredAt"] = str(datetime.now(timezone.utc))
    plan_index = session["planIndex"]
    plan = session["categoryPlan"]
    total = session["plannedQuestionCount"]
    is_last = plan_index >= total - 1
    follow_ups_used = sum((1 for t in transcript if t["isFollowUp"]))
    can_follow_up = follow_ups_used < MAX_FOLLOW_UPS
    history = "\n\n".join(
        (
            f"Q{i + 1} ({t['category']}{(' followup' if t['isFollowUp'] else '')}): {t['question']}\nAnswer: {t.get('answerText', '')}"
            for i, t in enumerate(transcript)
        )
    )
    next_cat = plan[min(plan_index + 1, total - 1)]
    follow_instruction = (
        "Decide if a natural follow-up question is warranted based on the candidate's last answer."
        if can_follow_up
        else "Do not ask a follow-up. Move to the next planned question."
    )
    prompt = f'You are conducting a live mock interview for "{session['targetRole']}". {follow_instruction}\nReturn JSON: {{"action": "follow_up" or "next_question", "question": "...", "category": "..."}}\nIf next_question, make it a {next_cat} question. Never reveal correct answers.\nConversation:\n{history}'
    ai = get_ai_client()
    raw = _safe_json(
        ai.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        ).text
    )
    action = raw.get("action", "next_question")
    if not can_follow_up:
        action = "next_question"
    complete = False
    next_q = None
    if action == "follow_up":
        next_q = {
            "questionId": str(uuid.uuid4()),
            "category": current["category"],
            "question": raw.get("question", "Could you elaborate on that?"),
            "isFollowUp": True,
            "answerText": None,
            "inputMethod": None,
            "answeredAt": None,
        }
        transcript.append(next_q)
    elif is_last:
        complete = True
    else:
        session["planIndex"] = plan_index + 1
        next_q = {
            "questionId": str(uuid.uuid4()),
            "category": raw.get("category", next_cat),
            "question": raw.get(
                "question",
                f"Let's move on — tell me about a {next_cat.lower()} experience.",
            ),
            "isFollowUp": False,
            "answerText": None,
            "inputMethod": None,
            "answeredAt": None,
        }
        transcript.append(next_q)
    session["transcript"] = transcript
    session["updatedAt"] = str(datetime.now(timezone.utc))
    if complete:
        session["status"] = "ready_to_end"
    db_manager.interview_sessions.replace_item(item=session["id"], body=session)
    return {
        "status": "success",
        "interviewComplete": complete,
        "question": next_q,
        "progress": {"current": session["planIndex"] + 1, "total": total},
    }


@router.post("/mock/end")
def end_interview(
    payload: EndInterviewRequest, current_user_id: str = Depends(get_current_user_id)
):
    try:
        session = db_manager.interview_sessions.read_item(
            item=payload.sessionId, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session["status"] == "completed":
        existing = list(
            db_manager.interview_reports.query_items(
                query="SELECT * FROM c WHERE c.sessionId = @sid AND c.userId = @uid",
                parameters=[
                    {"name": "@sid", "value": payload.sessionId},
                    {"name": "@uid", "value": current_user_id},
                ],
                enable_cross_partition_query=True,
            )
        )
        if existing:
            return {"status": "success", "report": existing[0]}
    answered = [t for t in session["transcript"] if t.get("answerText")]
    if not answered:
        raise HTTPException(
            status_code=400, detail="No answered questions to evaluate."
        )
    transcript_text = "\n\n".join(
        (
            f"Q{i + 1} [{t['category']}]: {t['question']}\nAnswer: {t['answerText']}"
            for i, t in enumerate(answered)
        )
    )
    prompt = f'Evaluate this {session['interviewType']} interview for "{session['targetRole']}".\nReturn JSON with: overall_score (0-100), technical_score (0-100), hr_behavioral_score (0-100),\ncommunication_feedback, confidence_assessment, strengths (array), areas_for_improvement (array),\nquestion_analysis (array of: question, category, candidate_answer, rating (Strong/Adequate/Weak), feedback, better_sample_answer),\nlearning_recommendations (array).\nTranscript:\n{transcript_text}'
    ai = get_ai_client()
    raw = _safe_json(
        ai.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        ).text
    )
    report = {
        "id": str(uuid.uuid4()),
        "sessionId": session["id"],
        "userId": current_user_id,
        "interviewType": session["interviewType"],
        "targetRole": session["targetRole"],
        "dataSource": session["dataSource"],
        **{
            k: raw.get(k, v)
            for k, v in {
                "overall_score": 0,
                "technical_score": 0,
                "hr_behavioral_score": 0,
                "communication_feedback": "",
                "confidence_assessment": "",
                "strengths": [],
                "areas_for_improvement": [],
                "question_analysis": [],
                "learning_recommendations": [],
            }.items()
        },
        "transcript": session["transcript"],
        "createdAt": str(datetime.now(timezone.utc)),
    }
    db_manager.interview_reports.create_item(body=report)
    session["status"] = "completed"
    session["updatedAt"] = str(datetime.now(timezone.utc))
    db_manager.interview_sessions.replace_item(item=session["id"], body=session)
    return {"status": "success", "report": report}


@router.get("/mock/session/{session_id}")
def get_session(session_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        return {
            "status": "success",
            "session": db_manager.interview_sessions.read_item(
                item=session_id, partition_key=current_user_id
            ),
        }
    except Exception:
        raise HTTPException(status_code=404, detail="Session not found.")


@router.get("/mock/history")
def get_history(current_user_id: str = Depends(get_current_user_id)):
    results = list(
        db_manager.interview_reports.query_items(
            query="SELECT c.id, c.sessionId, c.interviewType, c.targetRole, c.overall_score, c.technical_score, c.hr_behavioral_score, c.createdAt FROM c WHERE c.userId = @uid ORDER BY c.createdAt DESC",
            parameters=[{"name": "@uid", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "reports": results}


@router.get("/mock/report/{report_id}")
def get_report(report_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        return {
            "status": "success",
            "report": db_manager.interview_reports.read_item(
                item=report_id, partition_key=current_user_id
            ),
        }
    except Exception:
        raise HTTPException(status_code=404, detail="Report not found.")


@router.delete("/mock/report/{report_id}")
def delete_report(report_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        db_manager.interview_reports.read_item(
            item=report_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Report not found.")
    db_manager.interview_reports.delete_item(
        item=report_id, partition_key=current_user_id
    )
    return {"status": "success"}
