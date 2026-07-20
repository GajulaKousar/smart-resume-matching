import json
import uuid
from typing import Optional
from fastapi import Body, Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
import config
from auth import create_access_token, get_current_user_id
from database import db_manager
from deps import get_ai_client
from schemas import UserLogin, UserSignUp
from routes import ai_features, interview, jobs, profile, resumes

app = FastAPI(title="Smart Resume Matching System Portal")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(resumes.router)
app.include_router(profile.router)
app.include_router(ai_features.router)
app.include_router(jobs.router)
app.include_router(interview.router)


@app.get("/")
def health_check():
    return {
        "status": "online",
        "engine": "FastAPI + Gemini 2.5 Flash",
        "ai_configured": bool(config.GEMINI_API_KEY),
        "storage_configured": bool(config.AZURE_STORAGE_CONNECTION_STRING),
        "doc_intel_configured": bool(
            config.AZURE_DOC_INTEL_ENDPOINT and config.AZURE_DOC_INTEL_KEY
        ),
        "job_search_configured": bool(config.ADZUNA_APP_ID and config.ADZUNA_APP_KEY),
        "voice_interview_configured": interview._VOICE_AVAILABLE,
    }


@app.post("/api/auth/signup")
def signup(user: UserSignUp):
    query = "SELECT * FROM c WHERE c.email = @email"
    existing = list(
        db_manager.users.query_items(
            query=query,
            parameters=[{"name": "@email", "value": user.email}],
            enable_cross_partition_query=True,
        )
    )
    if existing:
        raise HTTPException(
            status_code=400, detail="An account with this email already exists."
        )
    hashed_password = pwd_context.hash(user.password)
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hashed_password,
        "name": user.name,
    }
    db_manager.users.create_item(body=user_doc)
    token = create_access_token(user_id)
    return {
        "status": "success",
        "message": "Account created successfully.",
        "token": token,
        "user": {"id": user_id, "email": user.email, "name": user.name},
    }


@app.post("/api/auth/login")
def login(user: UserLogin):
    query = "SELECT * FROM c WHERE c.email = @email"
    results = list(
        db_manager.users.query_items(
            query=query,
            parameters=[{"name": "@email", "value": user.email}],
            enable_cross_partition_query=True,
        )
    )
    invalid_creds = HTTPException(status_code=401, detail="Invalid email or password.")
    if not results:
        raise invalid_creds
    stored_user = results[0]
    if not pwd_context.verify(user.password, stored_user["password"]):
        raise invalid_creds
    token = create_access_token(stored_user["id"])
    return {
        "status": "success",
        "token": token,
        "user": {
            "id": stored_user["id"],
            "email": stored_user["email"],
            "name": stored_user["name"],
        },
    }


@app.get("/api/auth/me")
def get_me(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.id = @id"
    results = list(
        db_manager.users.query_items(
            query=query,
            parameters=[{"name": "@id", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    if not results:
        raise HTTPException(status_code=404, detail="User not found.")
    u = results[0]
    return {
        "status": "success",
        "user": {"id": u["id"], "email": u["email"], "name": u["name"]},
    }


@app.post("/api/career-coach-chat")
def career_coach_chat(
    message: str = Body(...),
    resumeId: Optional[str] = Body(None),
    current_user_id: str = Depends(get_current_user_id),
):
    context = ""
    if resumeId:
        try:
            resume = db_manager.resumes.read_item(
                item=resumeId, partition_key=current_user_id
            )
            if resume.get("status") not in ("pending", "processing", "failed"):
                context = f"Candidate Profile Context: {json.dumps(resume)}"
        except Exception:
            pass
    prompt = f"\n    You are an expert AI Career Coach. Answer the user's career query professionally.\n    Provide actionable interview advice, resume enhancement tips, or portfolio suggestions.\n    {context}\n\n    User Query: {message}\n    "
    ai_client = get_ai_client()
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return {"status": "success", "coach_response": response.text}
