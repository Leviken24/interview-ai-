from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class EvaluateAnswerRequest(BaseModel):
    question: str
    topic: str
    expectedConcepts: List[str] = Field(default_factory=list)
    difficulty: int = 3
    candidateAnswer: str
    targetRole: str = "Software Engineer"
    candidateClaims: List[str] = Field(default_factory=list)
    context: Dict[str, Any] = Field(default_factory=dict)

class AnswerEvaluationResponse(BaseModel):
    accuracy: float = Field(..., ge=0, le=10)
    relevance: float = Field(..., ge=0, le=10)
    completeness: float = Field(..., ge=0, le=10)
    technicalDepth: float = Field(..., ge=0, le=10)
    communication: float = Field(..., ge=0, le=10)
    confidence: float = Field(..., ge=0, le=10)
    overall: float = Field(..., ge=0, le=10)
    overallPercentage: float = Field(..., ge=0, le=100)
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    missedConcepts: List[str] = Field(default_factory=list)
    feedback: str = ""
    detectedClaims: List[str] = Field(default_factory=list)
    recommendedNextAction: str = "maintain_difficulty"  # increase_difficulty, maintain_difficulty, decrease_difficulty, ask_followup, change_topic
