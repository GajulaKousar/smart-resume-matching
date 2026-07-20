from typing import List, Literal, Optional
from pydantic import BaseModel, Field

InterviewSourceType = Literal[
    "resume", "profile", "tailored_resume", "job_description", "role", "none"
]
QuestionCategory = Literal[
    "Technical", "HR", "Behavioral", "Resume-Based", "Project-Based", "System Design"
]
Difficulty = Literal["Easy", "Medium", "Hard"]
InterviewType = Literal["Technical", "HR", "Behavioral", "Resume-Based", "Mixed"]


class InterviewDataSource(BaseModel):
    sourceType: InterviewSourceType = "none"
    sourceId: Optional[str] = ""
    jobDescription: Optional[str] = ""
    targetRole: Optional[str] = ""


class GenerateQuestionSetRequest(BaseModel):
    dataSource: InterviewDataSource
    categories: List[QuestionCategory] = Field(
        default_factory=lambda: [
            "Technical",
            "HR",
            "Behavioral",
            "Resume-Based",
            "Project-Based",
        ]
    )
    difficulty: Optional[Difficulty] = None
    questionCount: int = 12


class StartInterviewRequest(BaseModel):
    interviewType: InterviewType = "Mixed"
    targetRole: str
    dataSource: InterviewDataSource
    questionCount: int = 8


class SubmitAnswerRequest(BaseModel):
    sessionId: str
    answerText: str
    inputMethod: Literal["typed", "voice"] = "typed"


class EndInterviewRequest(BaseModel):
    sessionId: str
