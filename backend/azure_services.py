import json
from azure.ai.formrecognizer import DocumentAnalysisClient
from azure.core.credentials import AzureKeyCredential
from google import genai
from google.genai import types
import config

_doc_client = None
_ai_client = None


def _get_doc_client() -> DocumentAnalysisClient:
    global _doc_client
    if _doc_client is None:
        if not config.AZURE_DOC_INTEL_ENDPOINT or not config.AZURE_DOC_INTEL_KEY:
            raise RuntimeError(
                "AZURE_DOC_INTEL_ENDPOINT / AZURE_DOC_INTEL_KEY are not configured."
            )
        _doc_client = DocumentAnalysisClient(
            endpoint=config.AZURE_DOC_INTEL_ENDPOINT,
            credential=AzureKeyCredential(config.AZURE_DOC_INTEL_KEY),
        )
    return _doc_client


def _get_ai_client():
    global _ai_client
    if _ai_client is None:
        if not config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not configured.")
        _ai_client = genai.Client(api_key=config.GEMINI_API_KEY)
    return _ai_client


def parse_resume_layout(file_content: bytes) -> str:
    doc_client = _get_doc_client()
    poller = doc_client.begin_analyze_document("prebuilt-layout", document=file_content)
    result = poller.result()
    extracted_text = ""
    for page in result.pages:
        for line in page.lines:
            extracted_text += line.content + "\n"
    return extracted_text


def extract_structured_resume_data(extracted_text: str) -> str:
    ai_client = _get_ai_client()
    prompt = f"Parse the resume text and return a strict JSON object with: 'candidate_name', 'skills' (array), 'experience' (array), 'education' (array).\n\nResume text:\n{extracted_text}"
    response = ai_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    return response.text
