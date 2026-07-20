import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
import config
from auth import get_current_user_id
from database import db_manager
from deps import get_ai_client, get_blob_service_client
from docx_parser import extract_text_from_docx
from resume_schema import build_resume_extraction_prompt
from google.genai import types

router = APIRouter(prefix="/api/resumes", tags=["resumes"])
ALLOWED_EXTENSIONS = {".pdf", ".docx"}


def _get_extension(filename: str) -> str:
    if "." not in filename:
        return ""
    return "." + filename.rsplit(".", 1)[-1].lower()


@router.post("")
async def upload_resume(
    file: UploadFile = File(...), current_user_id: str = Depends(get_current_user_id)
):
    ext = _get_extension(file.filename or "")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, detail="Only .pdf and .docx files are supported."
        )
    try:
        file_bytes = await file.read()
        resume_id = str(uuid.uuid4())
        unique_filename = f"{current_user_id}/{resume_id}_{file.filename}"
        placeholder = {
            "id": resume_id,
            "userId": current_user_id,
            "fileUrl": "",
            "fileName": file.filename,
            "fileType": ext.lstrip("."),
            "status": "pending",
            "uploadedAt": str(datetime.now(timezone.utc)),
        }
        db_manager.resumes.create_item(body=placeholder)
        blob_service_client = get_blob_service_client()
        blob_client = blob_service_client.get_blob_client(
            container=config.AZURE_CONTAINER_NAME, blob=unique_filename
        )
        blob_client.upload_blob(file_bytes, overwrite=True)
        placeholder["fileUrl"] = blob_client.url
        db_manager.resumes.replace_item(item=resume_id, body=placeholder)
        if ext == ".docx":
            _parse_docx_and_update(resume_id, current_user_id, file_bytes)
        return {
            "status": "success",
            "resume_id": resume_id,
            "processing_status": "pending" if ext == ".pdf" else "processing",
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resume upload failed: {str(e)}")


def _parse_docx_and_update(resume_id: str, user_id: str, file_bytes: bytes):
    try:
        item = db_manager.resumes.read_item(item=resume_id, partition_key=user_id)
        item["status"] = "processing"
        db_manager.resumes.replace_item(item=resume_id, body=item)
        raw_text = extract_text_from_docx(file_bytes)
        if not raw_text.strip():
            raise ValueError("No readable text found in this DOCX file.")
        ai_client = get_ai_client()
        prompt = build_resume_extraction_prompt(raw_text)
        response = ai_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        parsed_data = json.loads(response.text.strip())
        item = db_manager.resumes.read_item(item=resume_id, partition_key=user_id)
        item.update(parsed_data)
        item["status"] = "completed"
        db_manager.resumes.replace_item(item=resume_id, body=item)
    except Exception as e:
        try:
            item = db_manager.resumes.read_item(item=resume_id, partition_key=user_id)
            item["status"] = "failed"
            item["errorDetails"] = str(e)
            db_manager.resumes.replace_item(item=resume_id, body=item)
        except Exception:
            pass


@router.get("")
def list_resumes(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.uploadedAt DESC"
    results = list(
        db_manager.resumes.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "resumes": results}


@router.get("/{resume_id}")
def get_resume(resume_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        resume = db_manager.resumes.read_item(
            item=resume_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Resume not found for this account."
        )
    return {"status": "success", "resume": resume}


@router.delete("/{resume_id}")
def delete_resume(resume_id: str, current_user_id: str = Depends(get_current_user_id)):
    try:
        resume = db_manager.resumes.read_item(
            item=resume_id, partition_key=current_user_id
        )
    except Exception:
        raise HTTPException(
            status_code=404, detail="Resume not found for this account."
        )
    try:
        blob_service_client = get_blob_service_client()
        file_url = resume.get("fileUrl", "")
        if file_url:
            blob_name = f"{current_user_id}/{resume_id}_{resume.get('fileName', '')}"
            blob_client = blob_service_client.get_blob_client(
                container=config.AZURE_CONTAINER_NAME, blob=blob_name
            )
            blob_client.delete_blob()
    except Exception:
        pass
    db_manager.resumes.delete_item(item=resume_id, partition_key=current_user_id)
    return {"status": "success", "message": "Resume deleted."}
