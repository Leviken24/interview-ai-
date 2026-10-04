from typing import List, Dict
from pydantic import BaseModel, Field

class JobAnalysisRequest(BaseModel):
    title: str = ""
    description: str = ""
    domain: str = ""

class SkillMatrix(BaseModel):
    required: List[str] = Field(default_factory=list)
    preferred: List[str] = Field(default_factory=list)

class JobAnalysisResponse(BaseModel):
    title: str = ""
    requiredSkills: List[str] = Field(default_factory=list)
    preferredSkills: List[str] = Field(default_factory=list)
    technologies: List[str] = Field(default_factory=list)
    responsibilities: List[str] = Field(default_factory=list)
    experienceRequirements: str = ""
    domain: str = ""
    interviewTopics: List[str] = Field(default_factory=list)
    skillMatrix: SkillMatrix = Field(default_factory=SkillMatrix)
