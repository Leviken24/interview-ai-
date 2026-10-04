from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class GenerateQuestionRequest(BaseModel):
    resumeAnalysis: Dict[str, Any] = Field(default_factory=dict)
    jobAnalysis: Dict[str, Any] = Field(default_factory=dict)
    targetRole: str = "Software Engineer"
    interviewType: str = "technical"
    currentDifficulty: int = 3
    currentSection: str = "Technical"
    questionNumber: int = 1
    totalQuestions: int = 10
    previousQuestions: List[str] = Field(default_factory=list)
    previousAnswers: List[Dict[str, Any]] = Field(default_factory=list)
    topicsDiscussed: List[str] = Field(default_factory=list)
    weakAreas: List[str] = Field(default_factory=list)
    strongAreas: List[str] = Field(default_factory=list)
    candidateClaims: List[str] = Field(default_factory=list)
    resumeFactsMentioned: List[str] = Field(default_factory=list)
    remainingMinutes: Optional[int] = 20

class QuestionResponse(BaseModel):
    question: str
    topic: str
    category: str
    difficulty: int
    expectedConcepts: List[str] = Field(default_factory=list)
    followUpPossible: bool = True
    contextRationale: str = ""
    isResumeSpecific: bool = False

class GenerateFollowupRequest(BaseModel):
    originalQuestion: str
    topic: str
    currentDifficulty: int
    candidateAnswer: str
    evaluation: Dict[str, Any] = Field(default_factory=dict)
    candidateClaims: List[str] = Field(default_factory=list)
    targetRole: str = "Software Engineer"
