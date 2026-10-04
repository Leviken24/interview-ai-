import re
from typing import Dict, Any, List
from app.services.llm_client import llm_client
from app.schemas.job import JobAnalysisResponse, SkillMatrix
from app.agents.resume_analyzer import KNOWN_LANGUAGES, KNOWN_FRAMEWORKS, KNOWN_TOOLS

async def analyze_job_description(title: str, description: str, domain: str = "") -> JobAnalysisResponse:
    system_prompt = (
        "You are an expert technical recruiter analyzing a job description. Extract the skill requirements, "
        "responsibilities, and key interview topics into JSON format with fields:\n"
        "{\n"
        '  "title": "...",\n'
        '  "requiredSkills": ["..."],\n'
        '  "preferredSkills": ["..."],\n'
        '  "technologies": ["..."],\n'
        '  "responsibilities": ["..."],\n'
        '  "experienceRequirements": "...",\n'
        '  "domain": "...",\n'
        '  "interviewTopics": ["..."],\n'
        '  "skillMatrix": {\n'
        '     "required": ["..."],\n'
        '     "preferred": ["..."]\n'
        '  }\n'
        "}"
    )

    llm_res = await llm_client.generate_json(system_prompt, f"Job Title: {title}\nDomain: {domain}\nJob Description:\n{description[:5000]}")
    if llm_res and isinstance(llm_res, dict):
        try:
            return JobAnalysisResponse(**llm_res)
        except Exception:
            pass

    return _heuristic_analyze_job(title, description, domain)

def _heuristic_analyze_job(title: str, description: str, domain: str) -> JobAnalysisResponse:
    lower = description.lower()
    all_tech = KNOWN_LANGUAGES + KNOWN_FRAMEWORKS + KNOWN_TOOLS
    detected_tech = [t.title() if len(t) > 4 else t.upper() for t in all_tech if re.search(r'\b' + re.escape(t) + r'\b', lower)]
    detected_tech = list(dict.fromkeys(detected_tech))

    # Split into required vs preferred based on cues
    required = []
    preferred = []
    lines = [l.strip() for l in description.split("\n") if l.strip()]

    is_preferred_section = False
    for line in lines:
        l_lower = line.lower()
        if any(p in l_lower for p in ["plus", "preferred", "nice to have", "bonus", "good to have"]):
            is_preferred_section = True
        elif any(r in l_lower for r in ["requirements", "required", "qualifications", "must have"]):
            is_preferred_section = False

        found_in_line = [t for t in detected_tech if t.lower() in l_lower]
        if is_preferred_section:
            preferred.extend(found_in_line)
        else:
            required.extend(found_in_line)

    required = list(dict.fromkeys(required))
    preferred = [p for p in list(dict.fromkeys(preferred)) if p not in required]

    if not required and detected_tech:
        # Default split: first 60% required, rest preferred
        split_idx = max(1, int(len(detected_tech) * 0.6))
        required = detected_tech[:split_idx]
        preferred = detected_tech[split_idx:]

    responsibilities = [l for l in lines if l.startswith("-") or l.startswith("•")][:5]
    if not responsibilities:
        responsibilities = [
            f"Design and develop robust applications for {title or 'Software Engineering'}",
            "Collaborate with cross-functional teams to deliver high quality features",
            "Optimize application performance, scalability, and security"
        ]

    exp_match = re.search(r'(\d+[\+]?\s*(?:to\s*\d+\s*)?years?(?:\s*of)?\s*experience)', lower)
    experience_req = exp_match.group(0).title() if exp_match else "2+ Years Experience"

    # Inferred domain
    inferred_domain = domain
    if not inferred_domain:
        if any(w in lower for w in ["finance", "fintech", "banking", "payment"]):
            inferred_domain = "FinTech"
        elif any(w in lower for w in ["health", "medical", "biotech"]):
            inferred_domain = "HealthTech"
        elif any(w in lower for w in ["ai", "machine learning", "data science"]):
            inferred_domain = "AI / Data"
        elif any(w in lower for w in ["cloud", "devops", "infrastructure", "sre"]):
            inferred_domain = "Cloud & Infrastructure"
        else:
            inferred_domain = "Full Stack & Web Engineering"

    interview_topics = list(dict.fromkeys(required[:5] + ["System Design", "Problem Solving", "Clean Code & Best Practices"]))

    return JobAnalysisResponse(
        title=title or "Software Engineer",
        requiredSkills=required,
        preferredSkills=preferred,
        technologies=detected_tech,
        responsibilities=responsibilities,
        experienceRequirements=experience_req,
        domain=inferred_domain,
        interviewTopics=interview_topics,
        skillMatrix=SkillMatrix(required=required, preferred=preferred)
    )
