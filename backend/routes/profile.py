import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Body, Depends, HTTPException
from auth import get_current_user_id
from database import db_manager
from schemas import CareerProfileUpdate

router = APIRouter(prefix="/api/profile", tags=["profile"])
LIST_FIELDS = {
    "skills": "technical_skills",
    "technical_skills": "technical_skills",
    "soft_skills": "soft_skills",
    "education": "education",
    "work_experience": "work_experience",
    "projects": "projects",
    "certifications": "certifications",
    "languages": "languages",
    "achievements": "achievements",
}
EMPTY_PROFILE = {
    "candidate_name": "",
    "professional_summary": "",
    "contact": {
        "email": "",
        "phone": "",
        "linkedin": "",
        "github": "",
        "portfolio": "",
        "address": "",
    },
    "technical_skills": [],
    "soft_skills": [],
    "education": [],
    "work_experience": [],
    "certifications": [],
    "languages": [],
    "achievements": [],
    "projects": [],
}


def _get_or_none(user_id: str):
    try:
        return db_manager.profiles.read_item(item=user_id, partition_key=user_id)
    except Exception:
        return None


@router.get("")
def get_profile(current_user_id: str = Depends(get_current_user_id)):
    profile = _get_or_none(current_user_id)
    if not profile:
        return {"status": "success", "exists": False, "profile": None}
    return {"status": "success", "exists": True, "profile": profile}


@router.put("")
def upsert_profile(
    update: CareerProfileUpdate, current_user_id: str = Depends(get_current_user_id)
):
    profile = _get_or_none(current_user_id)
    is_new = profile is None
    if is_new:
        profile = {"id": current_user_id, "userId": current_user_id, **EMPTY_PROFILE}
    update_data = update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key == "contact" and value is not None:
            profile["contact"] = {**profile.get("contact", {}), **value}
        elif value is not None:
            if isinstance(value, list):
                for entry in value:
                    if isinstance(entry, dict) and "id" not in entry:
                        entry["id"] = str(uuid.uuid4())
            profile[key] = value
    profile["updatedAt"] = str(datetime.now(timezone.utc))
    if is_new:
        profile["createdAt"] = profile["updatedAt"]
        db_manager.profiles.create_item(body=profile)
    else:
        db_manager.profiles.replace_item(item=current_user_id, body=profile)
    return {"status": "success", "profile": profile}


@router.delete("")
def delete_profile(current_user_id: str = Depends(get_current_user_id)):
    profile = _get_or_none(current_user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="No career profile to delete.")
    db_manager.profiles.delete_item(item=current_user_id, partition_key=current_user_id)
    return {"status": "success", "message": "Career profile deleted."}


@router.post("/{section}/item")
def add_list_item(
    section: str,
    item: dict = Body(...),
    current_user_id: str = Depends(get_current_user_id),
):
    if section not in LIST_FIELDS:
        raise HTTPException(
            status_code=400, detail=f"Unknown profile section '{section}'."
        )
    field = LIST_FIELDS[section]
    profile = _get_or_none(current_user_id)
    creating = profile is None
    if creating:
        profile = {"id": current_user_id, "userId": current_user_id, **EMPTY_PROFILE}
        profile["createdAt"] = str(datetime.now(timezone.utc))
    entry = (
        item.get("value")
        if "value" in item and isinstance(item.get("value"), str)
        else item
    )
    if isinstance(entry, dict) and "id" not in entry:
        entry["id"] = str(uuid.uuid4())
    profile.setdefault(field, []).append(entry)
    profile["updatedAt"] = str(datetime.now(timezone.utc))
    if creating:
        db_manager.profiles.create_item(body=profile)
    else:
        db_manager.profiles.replace_item(item=current_user_id, body=profile)
    return {"status": "success", "profile": profile}


@router.put("/{section}/item/{item_id}")
def edit_list_item(
    section: str,
    item_id: str,
    item: dict = Body(...),
    current_user_id: str = Depends(get_current_user_id),
):
    if section not in LIST_FIELDS:
        raise HTTPException(
            status_code=400, detail=f"Unknown profile section '{section}'."
        )
    field = LIST_FIELDS[section]
    profile = _get_or_none(current_user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="No career profile found.")
    entries = profile.get(field, [])
    found = False
    for idx, entry in enumerate(entries):
        if isinstance(entry, dict) and entry.get("id") == item_id:
            updated = {**entry, **item, "id": item_id}
            entries[idx] = updated
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail="Item not found in this section.")
    profile[field] = entries
    profile["updatedAt"] = str(datetime.now(timezone.utc))
    db_manager.profiles.replace_item(item=current_user_id, body=profile)
    return {"status": "success", "profile": profile}


@router.delete("/{section}/item/{item_id}")
def delete_list_item(
    section: str, item_id: str, current_user_id: str = Depends(get_current_user_id)
):
    if section not in LIST_FIELDS:
        raise HTTPException(
            status_code=400, detail=f"Unknown profile section '{section}'."
        )
    field = LIST_FIELDS[section]
    profile = _get_or_none(current_user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="No career profile found.")
    entries = profile.get(field, [])
    new_entries = [
        e
        for e in entries
        if not (isinstance(e, dict) and e.get("id") == item_id) and e != item_id
    ]
    if len(new_entries) == len(entries):
        raise HTTPException(status_code=404, detail="Item not found in this section.")
    profile[field] = new_entries
    profile["updatedAt"] = str(datetime.now(timezone.utc))
    db_manager.profiles.replace_item(item=current_user_id, body=profile)
    return {"status": "success", "profile": profile}
