from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class SectionPlan(BaseModel):
    name: str
    duration: int
    goal: str
    topics: List[str] = Field(default_factory=list)

class InterviewPlanRequest(BaseModel):
    resumeAnalysis: Dict[str, Any] = Field(default_factory=dict)
    jobAnalysis: Dict[str, Any] = Field(default_factory=dict)
    targetRole: str = "Software Engineer"
    experienceLevel: str = "Mid-Level"
    interviewType: str = "technical"
    durationMinutes: int = 30
    difficulty: str = "adaptive"
    selectedTopics: List[str] = Field(default_factory=list)

class InterviewPlanResponse(BaseModel):
    sections: List[SectionPlan] = Field(default_factory=list)
    priorityTopics: List[str] = Field(default_factory=list)
    suggestedQuestionsCount: int = 10
    focusAreas: List[str] = Field(default_factory=list)
    strategySummary: str = ""
