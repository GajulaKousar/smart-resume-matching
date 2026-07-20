import os
import sys
from dotenv import load_dotenv

load_dotenv()
_REQUIRED_VARS = ["JWT_SECRET", "AZURE_COSMOS_ENDPOINT", "AZURE_COSMOS_KEY"]
_OPTIONAL_FEATURE_VARS = [
    "AZURE_STORAGE_CONNECTION_STRING",
    "AZURE_DOC_INTEL_ENDPOINT",
    "AZURE_DOC_INTEL_KEY",
    "GEMINI_API_KEY",
]


def _check_required():
    missing = [v for v in _REQUIRED_VARS if not os.getenv(v)]
    if missing:
        sys.stderr.write(
            f"\n=====================================================================\n STARTUP FAILED: Missing required environment variables.\n=====================================================================\n Missing: {', '.join(missing)}\n\n Create a '.env' file inside the backend/ folder (copy .env.example)\n and fill in real values. This is why login/signup was failing:\n the database client could not be created.\n=====================================================================\n\n"
        )
        raise RuntimeError(
            f"Missing required environment variables: {', '.join(missing)}"
        )


_check_required()
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_DAYS = int(os.getenv("JWT_EXPIRY_DAYS", "7"))
AZURE_COSMOS_ENDPOINT = os.getenv("AZURE_COSMOS_ENDPOINT")
AZURE_COSMOS_KEY = os.getenv("AZURE_COSMOS_KEY")
AZURE_COSMOS_DB_NAME = os.getenv("AZURE_COSMOS_DB_NAME", "ResumeMatchDB")
AZURE_STORAGE_CONNECTION_STRING = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
AZURE_CONTAINER_NAME = os.getenv("AZURE_CONTAINER_NAME", "resumes")
AZURE_DOC_INTEL_ENDPOINT = os.getenv("AZURE_DOC_INTEL_ENDPOINT")
AZURE_DOC_INTEL_KEY = os.getenv("AZURE_DOC_INTEL_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
AZURE_SEARCH_ENDPOINT = os.getenv("AZURE_SEARCH_ENDPOINT")
AZURE_SEARCH_KEY = os.getenv("AZURE_SEARCH_KEY")
AZURE_SEARCH_INDEX_NAME = os.getenv("AZURE_SEARCH_INDEX_NAME", "jobs-vector-index")
ADZUNA_APP_ID = os.getenv("ADZUNA_APP_ID")
ADZUNA_APP_KEY = os.getenv("ADZUNA_APP_KEY")
ADZUNA_COUNTRY = os.getenv("ADZUNA_COUNTRY", "us")
FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]


def missing_feature_vars():
    return [v for v in _OPTIONAL_FEATURE_VARS if not os.getenv(v)]
