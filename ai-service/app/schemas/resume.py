from typing import List, Optional
from pydantic import BaseModel, Field

class ProjectItem(BaseModel):
    title: str = ""
    description: str = ""
    technologies: List[str] = Field(default_factory=list)

class ExperienceItem(BaseModel):
    role: str = ""
    company: str = ""
    duration: str = ""
    description: str = ""

class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    year: str = ""

class ResumeAnalysisResponse(BaseModel):
    name: str = "Candidate"
    email: Optional[str] = ""
    phone: Optional[str] = ""
    summary: str = ""
    skills: List[str] = Field(default_factory=list)
    programmingLanguages: List[str] = Field(default_factory=list)
    frameworks: List[str] = Field(default_factory=list)
    tools: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    rawText: Optional[str] = ""
