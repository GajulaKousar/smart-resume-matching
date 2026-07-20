from google import genai
import config

_genai_client = None


def _get_genai_client():
    global _genai_client
    if _genai_client is None:
        if not config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not configured.")
        _genai_client = genai.Client(api_key=config.GEMINI_API_KEY)
    return _genai_client


def get_embedding(text: str):
    client = _get_genai_client()
    result = client.models.embed_content(model="text-embedding-004", contents=text)
    return result.embeddings[0].values


def get_search_config():
    if not config.AZURE_SEARCH_ENDPOINT or not config.AZURE_SEARCH_KEY:
        raise RuntimeError(
            "AZURE_SEARCH_ENDPOINT / AZURE_SEARCH_KEY are not configured."
        )
    return {
        "endpoint": config.AZURE_SEARCH_ENDPOINT,
        "key": config.AZURE_SEARCH_KEY,
        "index_name": config.AZURE_SEARCH_INDEX_NAME,
    }
