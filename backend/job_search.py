import re
from typing import Optional
import requests
import config

ADZUNA_BASE_URL = "https://api.adzuna.com/v1/api/jobs"
REMOTE_KEYWORDS = (
    "remote",
    "work from home",
    "wfh",
    "anywhere",
    "telecommute",
    "hybrid",
)
EXPERIENCE_KEYWORDS = {
    "entry": (
        "entry level",
        "entry-level",
        "junior",
        "graduate",
        "intern",
        "no experience",
    ),
    "mid": ("mid level", "mid-level", "intermediate", "2+ years", "3+ years"),
    "senior": (
        "senior",
        "lead",
        "principal",
        "staff",
        "5+ years",
        "head of",
        "director",
    ),
}


class JobSearchUnavailable(Exception):
    pass


def _is_configured() -> bool:
    return bool(config.ADZUNA_APP_ID and config.ADZUNA_APP_KEY)


def _looks_remote(job: dict) -> bool:
    haystack = f"{job.get('title', '')} {job.get('location', '')} {job.get('description', '')}".lower()
    return any((kw in haystack for kw in REMOTE_KEYWORDS))


def _matches_experience(job: dict, level: str) -> bool:
    if not level or level not in EXPERIENCE_KEYWORDS:
        return True
    haystack = f"{job.get('title', '')} {job.get('description', '')}".lower()
    return any((kw in haystack for kw in EXPERIENCE_KEYWORDS[level]))


def _normalize(raw: dict) -> dict:
    company = (raw.get("company") or {}).get("display_name", "Unknown company")
    location = (raw.get("location") or {}).get("display_name", "")
    salary_min = raw.get("salary_min")
    salary_max = raw.get("salary_max")
    salary = ""
    if salary_min and salary_max:
        salary = f"₹{int(salary_min):,} - ${int(salary_max):,}"
    elif salary_min:
        salary = f"₹{int(salary_min):,}+"
    return {
        "id": str(raw.get("id")),
        "job_title": raw.get("title", "").strip(),
        "company": company,
        "location": location,
        "employment_type": (
            raw.get("contract_time") or raw.get("contract_type") or "Not specified"
        )
        .replace("_", "-")
        .title(),
        "salary": salary,
        "job_description": re.sub("\\s+", " ", raw.get("description", "")).strip(),
        "apply_url": raw.get("redirect_url", ""),
        "posted_date": raw.get("created", ""),
        "source": "Adzuna",
        "skills_required": [],
    }


def search_jobs(
    keyword: str = "",
    location: str = "",
    experience_level: str = "",
    remote_only: bool = False,
    page: int = 1,
    country: str = "us",
    results_per_page: int = 20,
) -> dict:
    if not _is_configured():
        raise JobSearchUnavailable(
            "Adzuna API credentials are not configured (ADZUNA_APP_ID / ADZUNA_APP_KEY)."
        )
    page = max(1, page)
    url = f"{ADZUNA_BASE_URL}/{country}/search/{page}"
    params = {
        "app_id": config.ADZUNA_APP_ID,
        "app_key": config.ADZUNA_APP_KEY,
        "results_per_page": min(results_per_page, 50),
        "content-type": "application/json",
    }
    if keyword:
        params["what"] = keyword
    if location:
        params["where"] = location
    resp = requests.get(url, params=params, timeout=15)
    resp.raise_for_status()
    data = resp.json()
    jobs = [_normalize(r) for r in data.get("results", [])]
    if remote_only:
        jobs = [j for j in jobs if _looks_remote(j)]
    if experience_level:
        jobs = [
            j
            for j in jobs
            if _matches_experience(
                {"title": j["job_title"], "description": j["job_description"]},
                experience_level,
            )
        ]
    return {"jobs": jobs, "count": data.get("count", len(jobs)), "page": page}


def get_job_by_id(job_id: str, country: str = "us") -> Optional[dict]:
    return None
