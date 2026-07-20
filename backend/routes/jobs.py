import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Body, Depends, HTTPException
from auth import get_current_user_id
from database import db_manager
from deps import get_source_data
from job_search import JobSearchUnavailable, search_jobs
from matching_engine import calculate_weighted_match
from schemas import (
    JobMatchRequest,
    JobSearchRequest,
    SaveJobRequest,
    TrackViewedJobRequest,
)
import config

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


def _cache_job(job: dict):
    try:
        existing = None
        try:
            existing = db_manager.jobs.read_item(
                item=job["id"], partition_key=job["id"]
            )
        except Exception:
            pass
        if existing:
            db_manager.jobs.replace_item(item=job["id"], body={**existing, **job})
        else:
            db_manager.jobs.create_item(body=job)
    except Exception:
        pass


@router.post("/search")
def search(
    payload: JobSearchRequest, current_user_id: str = Depends(get_current_user_id)
):
    try:
        result = search_jobs(
            keyword=payload.keyword or "",
            location=payload.location or "",
            experience_level=payload.experienceLevel or "",
            remote_only=bool(payload.remoteOnly),
            page=payload.page or 1,
            country=config.ADZUNA_COUNTRY,
        )
    except JobSearchUnavailable as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Job search failed: {str(e)}")
    for job in result["jobs"]:
        _cache_job(job)
    return {"status": "success", **result}


@router.post("/match")
def match_job(
    payload: JobMatchRequest, current_user_id: str = Depends(get_current_user_id)
):
    source = get_source_data(payload.sourceType, payload.sourceId, current_user_id)
    job = payload.jobData
    if not job:
        try:
            job = db_manager.jobs.read_item(
                item=payload.jobId, partition_key=payload.jobId
            )
        except Exception:
            raise HTTPException(
                status_code=404,
                detail="Job data not found — pass jobData from the search results, or search again.",
            )
    analytics = calculate_weighted_match(source, job)
    return {"status": "success", "match": analytics, "job": job}


@router.post("/save")
def save_job(
    payload: SaveJobRequest, current_user_id: str = Depends(get_current_user_id)
):
    _cache_job(payload.jobData)
    doc_id = f"{current_user_id}_{payload.jobId}"
    try:
        existing = db_manager.saved_jobs.read_item(
            item=doc_id, partition_key=current_user_id
        )
        return {"status": "success", "message": "Job already saved.", "saved": existing}
    except Exception:
        pass
    doc = {
        "id": doc_id,
        "userId": current_user_id,
        "jobId": payload.jobId,
        "jobData": payload.jobData,
        "savedAt": str(datetime.now(timezone.utc)),
    }
    db_manager.saved_jobs.create_item(body=doc)
    return {"status": "success", "saved": doc}


@router.get("/saved")
def list_saved_jobs(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.savedAt DESC"
    results = list(
        db_manager.saved_jobs.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "saved_jobs": results}


@router.delete("/saved/{job_id}")
def unsave_job(job_id: str, current_user_id: str = Depends(get_current_user_id)):
    doc_id = f"{current_user_id}_{job_id}"
    try:
        db_manager.saved_jobs.read_item(item=doc_id, partition_key=current_user_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Saved job not found.")
    db_manager.saved_jobs.delete_item(item=doc_id, partition_key=current_user_id)
    return {"status": "success", "message": "Job removed from saved list."}


@router.post("/track-view")
def track_viewed_job(
    payload: TrackViewedJobRequest, current_user_id: str = Depends(get_current_user_id)
):
    _cache_job(payload.jobData)
    doc = {
        "id": str(uuid.uuid4()),
        "userId": current_user_id,
        "jobId": payload.jobId,
        "jobData": payload.jobData,
        "viewedAt": str(datetime.now(timezone.utc)),
    }
    db_manager.viewed_jobs.create_item(body=doc)
    return {"status": "success", "viewed": doc}


@router.get("/viewed")
def list_viewed_jobs(current_user_id: str = Depends(get_current_user_id)):
    query = "SELECT * FROM c WHERE c.userId = @userId ORDER BY c.viewedAt DESC"
    results = list(
        db_manager.viewed_jobs.query_items(
            query=query,
            parameters=[{"name": "@userId", "value": current_user_id}],
            enable_cross_partition_query=True,
        )
    )
    return {"status": "success", "viewed_jobs": results}


@router.delete("/viewed/{view_id}")
def delete_viewed_entry(
    view_id: str, current_user_id: str = Depends(get_current_user_id)
):
    try:
        db_manager.viewed_jobs.read_item(item=view_id, partition_key=current_user_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Viewed job entry not found.")
    db_manager.viewed_jobs.delete_item(item=view_id, partition_key=current_user_id)
    return {"status": "success", "message": "Viewed job entry removed."}


@router.post("/recommendations")
def get_recommendations(
    sourceType: str = Body(...),
    sourceId: str = Body(...),
    keyword: str = Body(""),
    location: str = Body(""),
    current_user_id: str = Depends(get_current_user_id),
):
    from matching_engine import _infer_target_role, _normalize_skills

    source = get_source_data(sourceType, sourceId, current_user_id)
    queries = []
    if keyword:
        queries.append(keyword)
    else:
        inferred_role = _infer_target_role(source)
        queries.append(inferred_role)
        top_skills = _normalize_skills(source.get("technical_skills") or [])[:3]
        for skill in top_skills:
            if skill and skill.lower() not in inferred_role.lower():
                queries.append(skill)
    seen_ids: set = set()
    all_jobs: list = []
    last_error = None
    for q in queries:
        try:
            result = search_jobs(
                keyword=q,
                location=location,
                country=config.ADZUNA_COUNTRY,
                results_per_page=15,
            )
            for job in result["jobs"]:
                if job["id"] not in seen_ids:
                    seen_ids.add(job["id"])
                    all_jobs.append(job)
        except JobSearchUnavailable as e:
            raise HTTPException(status_code=503, detail=str(e))
        except Exception as e:
            last_error = e
    if not all_jobs and last_error:
        raise HTTPException(status_code=502, detail=f"Job search failed: {last_error}")
    ranked = []
    for job in all_jobs:
        _cache_job(job)
        match = calculate_weighted_match(source, job)
        ranked.append(
            {
                **job,
                "match_percentage": match["match_percentage"],
                "matching_skills": match["matching_skills"],
                "missing_skills": match["missing_skills"],
                "score_breakdown": match["score_breakdown"],
                "explanation": match["explanation"],
            }
        )
    ranked.sort(key=lambda j: j["match_percentage"], reverse=True)
    ranked = [j for j in ranked if j["matching_skills"] or j["match_percentage"] >= 15]
    return {"status": "success", "recommendations": ranked, "count": len(ranked)}
