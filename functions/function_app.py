import json
import logging
import os
import threading
import time
from typing import Optional, Tuple
import azure.functions as func
from azure.ai.formrecognizer import DocumentAnalysisClient
from azure.core.credentials import AzureKeyCredential
from azure.cosmos import CosmosClient
from azure.storage.blob import BlobServiceClient
from google import genai
from google.genai import types

app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)
RESUME_SCHEMA_PROMPT = '\nPerform a comprehensive schema extraction on this raw resume text.\nYou must return a strict JSON structure matching this exact format template:\n{\n    "candidate_name": "Extract Name",\n    "professional_summary": "Summary text",\n    "contact": { "email": "", "phone": "", "linkedin": "", "github": "", "portfolio": "", "address": "" },\n    "technical_skills": [], "soft_skills": [], "education": [{ "degree": "", "institution": "", "year": "" }],\n    "work_experience": [{ "role": "", "company": "", "duration": "", "summary": "" }],\n    "certifications": [], "languages": [], "achievements": [],\n    "projects": [{ "title": "", "description": "", "technologies_used": [], "duration": "", "github_link": "", "live_demo": "" }]\n}\n\nEach project MUST be parsed and stored as its own individual object in the\n"projects" array, with its own title/description/technologies_used/\ngithub_link — never combine multiple projects into a single text block or\na single string.\n\nResume content raw text layout stream:\n{raw_text}\n'


def parse_blob_path(blob_name: str) -> Optional[Tuple[str, str]]:
    clean = blob_name.replace("\\", "/")
    parts = [p for p in clean.split("/") if p]
    parts = [p for p in parts if p != "resumes"]
    if len(parts) < 2:
        return None
    user_id = parts[0]
    resume_id = parts[1].split("_", 1)[0]
    if not user_id or not resume_id:
        return None
    return (user_id, resume_id)


def parse_and_update_resume(resume_id: str, user_id: str, blob_bytes: bytes):
    logging.info(f"[Parser] Processing started for resume {resume_id} (user {user_id})")
    doc_intel_endpoint = os.getenv("AZURE_DOC_INTEL_ENDPOINT")
    doc_intel_key = os.getenv("AZURE_DOC_INTEL_KEY")
    cosmos_endpoint = os.getenv("AZURE_COSMOS_ENDPOINT")
    cosmos_key = os.getenv("AZURE_COSMOS_KEY")
    cosmos_db_name = os.getenv("AZURE_COSMOS_DB_NAME", "ResumeMatchDB")
    cosmos_container_name = "resumes"
    gemini_key = os.getenv("GEMINI_API_KEY")
    if not all(
        [doc_intel_endpoint, doc_intel_key, cosmos_endpoint, cosmos_key, gemini_key]
    ):
        logging.error(
            "[Parser] Missing critical environment configuration — check local.settings.json / Function App settings."
        )
        return
    try:
        cosmos_client = CosmosClient(cosmos_endpoint, cosmos_key)
        database = cosmos_client.get_database_client(cosmos_db_name)
        container = database.get_container_client(cosmos_container_name)
    except Exception as e:
        logging.error(f"[Parser] Failed to connect to Cosmos DB: {e}")
        return
    item = None
    last_error = None
    for attempt in range(3):
        try:
            item = container.read_item(item=resume_id, partition_key=user_id)
            break
        except Exception as e:
            last_error = e
            if attempt < 2:
                time.sleep(1.5)
    if item is None:
        logging.error(
            f"[Parser] Could not find pending resume {resume_id} for user {user_id} after retries: {last_error}"
        )
        return
    item["status"] = "processing"
    container.replace_item(item=resume_id, body=item)
    try:
        doc_analysis_client = DocumentAnalysisClient(
            endpoint=doc_intel_endpoint, credential=AzureKeyCredential(doc_intel_key)
        )
        poller = doc_analysis_client.begin_analyze_document(
            "prebuilt-layout", blob_bytes
        )
        result = poller.result()
        extracted_text = "\n".join(
            (line.content for page in result.pages for line in page.lines)
        )
        ai_client = genai.Client(api_key=gemini_key)
        prompt = RESUME_SCHEMA_PROMPT.replace("{raw_text}", extracted_text)
        response = ai_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        parsed_data = json.loads(response.text.strip())
        item = container.read_item(item=resume_id, partition_key=user_id)
        item.update(parsed_data)
        item["status"] = "completed"
        container.replace_item(item=resume_id, body=item)
        logging.info(f"[Parser] Success: resume {resume_id} parsed and synced.")
    except Exception as e:
        logging.error(f"[Parser] Error during parsing: {e}")
        try:
            item = container.read_item(item=resume_id, partition_key=user_id)
            item["status"] = "failed"
            item["errorDetails"] = str(e)
            container.replace_item(item=resume_id, body=item)
        except Exception:
            pass


@app.function_name(name="parse_resume_blob")
@app.blob_trigger(
    arg_name="myblob",
    path="resumes/{name}",
    connection="AZURE_STORAGE_CONNECTION_STRING",
)
def parse_resume_blob(myblob: func.InputStream):
    if not myblob.name.lower().endswith(".pdf"):
        logging.info(
            f"[BlobTrigger] Skipping non-PDF blob (already parsed inline if DOCX): {myblob.name}"
        )
        return
    parsed = parse_blob_path(myblob.name)
    if not parsed:
        logging.warning(
            f"[BlobTrigger] Skipping blob with unexpected path: {myblob.name}"
        )
        return
    user_id, resume_id = parsed
    try:
        parse_and_update_resume(resume_id, user_id, myblob.read())
    except Exception as e:
        logging.error(f"[BlobTrigger] Critical error processing {myblob.name}: {e}")


@app.route(route="parse-manual", methods=["POST"])
def parse_resume_http(req: func.HttpRequest) -> func.HttpResponse:
    try:
        body = req.get_json()
        file_path = body.get("filePath")
        if not file_path:
            return func.HttpResponse(
                json.dumps({"error": "filePath is required."}), status_code=400
            )
        parsed = parse_blob_path(file_path)
        if not parsed:
            return func.HttpResponse(
                json.dumps(
                    {
                        "error": "filePath does not match expected resumes/{userId}/{resumeId}_{filename} layout."
                    }
                ),
                status_code=400,
            )
        user_id, resume_id = parsed
        conn = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
        if not conn:
            return func.HttpResponse(
                json.dumps(
                    {"error": "AZURE_STORAGE_CONNECTION_STRING is not configured."}
                ),
                status_code=500,
            )
        blob_client = BlobServiceClient.from_connection_string(conn).get_blob_client(
            container="resumes", blob=file_path.split("resumes/")[-1]
        )
        blob_bytes = blob_client.download_blob().readall()
        threading.Thread(
            target=parse_and_update_resume, args=(resume_id, user_id, blob_bytes)
        ).start()
        return func.HttpResponse(
            json.dumps({"status": "processing", "resumeId": resume_id}), status_code=202
        )
    except Exception as e:
        return func.HttpResponse(json.dumps({"error": str(e)}), status_code=500)
