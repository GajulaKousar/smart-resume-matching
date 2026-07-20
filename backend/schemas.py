from typing import List, Optional, Literal
from pydantic import BaseModel, EmailStr, Field


class UserSignUp(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ContactInfo(BaseModel):
    email: Optional[str] = ""
    phone: Optional[str] = ""
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    portfolio: Optional[str] = ""
    address: Optional[str] = ""


class EducationEntry(BaseModel):
    id: Optional[str] = None
    degree: str
    institution: str
    year: str = ""


class ExperienceEntry(BaseModel):
    id: Optional[str] = None
    role: str
    company: str
    duration: str = ""
    summary: str = ""


class ProjectEntry(BaseModel):
    id: Optional[str] = None
    title: str
    description: str = ""
    technologies_used: List[str] = []
    duration: Optional[str] = ""
    github_link: Optional[str] = ""
    live_demo: Optional[str] = ""


class FullResumeSchema(BaseModel):
    candidate_name: str
    professional_summary: Optional[str] = ""
    contact: ContactInfo
    technical_skills: List[str] = []
    soft_skills: List[str] = []
    education: List[EducationEntry] = []
    work_experience: List[ExperienceEntry] = []
    certifications: List[str] = []
    languages: List[str] = []
    achievements: List[str] = []
    projects: List[ProjectEntry] = []


class CareerProfileUpdate(BaseModel):
    candidate_name: Optional[str] = None
    professional_summary: Optional[str] = None
    contact: Optional[ContactInfo] = None
    technical_skills: Optional[List[str]] = None
    soft_skills: Optional[List[str]] = None
    education: Optional[List[EducationEntry]] = None
    work_experience: Optional[List[ExperienceEntry]] = None
    certifications: Optional[List[str]] = None
    languages: Optional[List[str]] = None
    achievements: Optional[List[str]] = None
    projects: Optional[List[ProjectEntry]] = None


SourceType = Literal["resume", "profile"]


class TailorResumeRequest(BaseModel):
    sourceType: SourceType
    sourceId: str
    jobDescription: str
    companyName: Optional[str] = ""
    versionLabel: Optional[str] = ""


class ATSAnalysisRequest(BaseModel):
    sourceType: SourceType
    sourceId: str
    jobDescription: Optional[str] = ""


class SkillGapRequest(BaseModel):
    sourceType: SourceType
    sourceId: str
    jobDescription: str


class CoverLetterRequest(BaseModel):
    sourceType: SourceType
    sourceId: str
    jobDescription: str
    companyName: str


class JobSearchRequest(BaseModel):
    keyword: Optional[str] = ""
    location: Optional[str] = ""
    experienceLevel: Optional[str] = ""
    remoteOnly: Optional[bool] = False
    page: Optional[int] = 1


class JobMatchRequest(BaseModel):
    sourceType: SourceType
    sourceId: str
    jobId: str
    jobData: Optional[dict] = None


class SaveJobRequest(BaseModel):
    jobId: str
    jobData: dict


class TrackViewedJobRequest(BaseModel):
    jobId: str
    jobData: dict
