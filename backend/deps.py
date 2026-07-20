from typing import Optional
from fastapi import HTTPException
from azure.storage.blob import BlobServiceClient
from google import genai
import config
from database import db_manager

_blob_service_client: Optional[BlobServiceClient] = None
_container_client = None
_ai_client = None


def get_blob_service_client() -> BlobServiceClient:
    global _blob_service_client, _container_client
    if _blob_service_client is None:
        if not config.AZURE_STORAGE_CONNECTION_STRING:
            raise HTTPException(
                status_code=503,
                detail="Resume storage is not configured (AZURE_STORAGE_CONNECTION_STRING missing).",
            )
        _blob_service_client = BlobServiceClient.from_connection_string(
            config.AZURE_STORAGE_CONNECTION_STRING
        )
        _container_client = _blob_service_client.get_container_client(
            config.AZURE_CONTAINER_NAME
        )
        try:
            _container_client.create_container_if_not_exists()
        except Exception:
            pass
    return _blob_service_client


def get_ai_client():
    global _ai_client
    if _ai_client is None:
        if not config.GEMINI_API_KEY:
            raise HTTPException(
                status_code=503,
                detail="AI features are not configured (GEMINI_API_KEY missing).",
            )
        _ai_client = genai.Client(api_key=config.GEMINI_API_KEY)
    return _ai_client


def get_parsed_resume(resume_id: str, user_id: str) -> dict:
    try:
        resume = db_manager.resumes.read_item(item=resume_id, partition_key=user_id)
    except Exception:
        raise HTTPException(
            status_code=404, detail="Resume not found for this account."
        )
    status = resume.get("status")
    if status in ("pending", "processing"):
        raise HTTPException(
            status_code=409,
            detail="This resume is still being processed. Please try again shortly.",
        )
    if status == "failed":
        raise HTTPException(
            status_code=422,
            detail=f"Resume parsing failed: {resume.get('errorDetails', 'unknown error')}. Try re-uploading.",
        )
    return resume


def get_profile(user_id: str) -> dict:
    try:
        return db_manager.profiles.read_item(item=user_id, partition_key=user_id)
    except Exception:
        raise HTTPException(
            status_code=404,
            detail="No career profile found. Create one first in the Profile Builder.",
        )


def get_tailored_resume(version_id: str, user_id: str) -> dict:
    try:
        version = db_manager.tailored_resumes.read_item(
            item=version_id, partition_key=user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Tailored resume version not found."
        )
    return version.get("tailored_data", {})


def get_source_data(source_type: str, source_id: str, user_id: str) -> dict:
    if source_type == "resume":
        return get_parsed_resume(source_id, user_id)
    elif source_type == "profile":
        return get_profile(user_id)
    elif source_type == "tailored_resume":
        return get_tailored_resume(source_id, user_id)
    else:
        raise HTTPException(
            status_code=400,
            detail="sourceType must be 'resume', 'profile', or 'tailored_resume'.",
        )
