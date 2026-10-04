from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class StudyPlanItem(BaseModel):
    topic: str
    score: float
    recommendations: List[str] = Field(default_factory=list)
    practiceQuestions: List[str] = Field(default_factory=list)

class GenerateReportRequest(BaseModel):
    interviewId: str = ""
    targetRole: str = "Software Engineer"
    interviewType: str = "technical"
    durationMinutes: int = 30
    answers: List[Dict[str, Any]] = Field(default_factory=list)
    resumeData: Dict[str, Any] = Field(default_factory=dict)
    jobData: Dict[str, Any] = Field(default_factory=dict)
    memory: Dict[str, Any] = Field(default_factory=dict)

class FinalReportResponse(BaseModel):
    overallScore: float = Field(..., ge=0, le=100)
    technical: float = Field(..., ge=0, le=100)
    problemSolving: float = Field(..., ge=0, le=100)
    communication: float = Field(..., ge=0, le=100)
    confidence: float = Field(..., ge=0, le=100)
    projectKnowledge: float = Field(..., ge=0, le=100)
    behavioralPerformance: float = Field(..., ge=0, le=100)
    jobRelevance: float = Field(..., ge=0, le=100)
    hiringAssessment: str = "Borderline"  # Strong Hire, Hire, Borderline, Needs Improvement
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    missedConcepts: List[str] = Field(default_factory=list)
    recommendedTopics: List[str] = Field(default_factory=list)
    studyPlan: List[StudyPlanItem] = Field(default_factory=list)
    summary: str = ""
