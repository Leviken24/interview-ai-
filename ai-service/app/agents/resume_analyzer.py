import re
from typing import Dict, Any, List
from app.services.llm_client import llm_client
from app.schemas.resume import ResumeAnalysisResponse, ProjectItem, ExperienceItem, EducationItem

KNOWN_LANGUAGES = [
    "python", "javascript", "typescript", "java", "c++", "c#", "c", "go", "golang",
    "rust", "ruby", "php", "swift", "kotlin", "scala", "r", "dart", "sql", "html", "css", "shell", "bash"
]

KNOWN_FRAMEWORKS = [
    "react", "react.js", "next.js", "nextjs", "vue", "vue.js", "angular", "node.js", "nodejs",
    "express", "express.js", "fastapi", "flask", "django", "spring boot", "spring", "asp.net",
    ".net", "laravel", "rails", "ruby on rails", "nestjs", "tailwind", "tailwindcss", "bootstrap"
]

KNOWN_TOOLS = [
    "git", "github", "docker", "kubernetes", "aws", "azure", "gcp", "linux", "postgresql",
    "postgres", "mysql", "mongodb", "redis", "elasticsearch", "kafka", "rabbitmq", "graphql",
    "rest api", "rest", "ci/cd", "jenkins", "terraform", "nginx", "postman", "jira"
]

async def analyze_resume_text(raw_text: str) -> ResumeAnalysisResponse:
    system_prompt = (
        "You are an expert technical recruiter and resume analyzer. Analyze the following resume text and "
        "extract structured information in JSON format with fields:\n"
        "{\n"
        '  "name": "...",\n'
        '  "email": "...",\n'
        '  "phone": "...",\n'
        '  "summary": "...",\n'
        '  "skills": ["..."],\n'
        '  "programmingLanguages": ["..."],\n'
        '  "frameworks": ["..."],\n'
        '  "tools": ["..."],\n'
        '  "certifications": ["..."],\n'
        '  "projects": [{"title": "...", "description": "...", "technologies": ["..."]}],\n'
        '  "experience": [{"role": "...", "company": "...", "duration": "...", "description": "..."}],\n'
        '  "education": [{"degree": "...", "institution": "...", "year": "..."}],\n'
        '  "achievements": ["..."]\n'
        "}"
    )

    llm_res = await llm_client.generate_json(system_prompt, f"Resume content:\n{raw_text[:5000]}")
    if llm_res and isinstance(llm_res, dict):
        try:
            llm_res["rawText"] = raw_text
            return ResumeAnalysisResponse(**llm_res)
        except Exception:
            pass

    # Heuristic Fallback Analyzer
    return _heuristic_analyze_resume(raw_text)

def _heuristic_analyze_resume(text: str) -> ResumeAnalysisResponse:
    lower = text.lower()
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    # Extract name (typically first line or near top)
    name = "Candidate"
    for line in lines[:5]:
        if len(line.split()) in [2, 3] and not any(kw in line.lower() for kw in ["resume", "curriculum", "email", "phone", "@", "page"]):
            name = line
            break

    # Extract email
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else ""

    # Extract phone
    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else ""

    # Extract languages, frameworks, tools
    detected_languages = [lang.title() for lang in KNOWN_LANGUAGES if re.search(r'\b' + re.escape(lang) + r'\b', lower)]
    detected_frameworks = [fw.title() for fw in KNOWN_FRAMEWORKS if re.search(r'\b' + re.escape(fw) + r'\b', lower)]
    detected_tools = [tool.upper() if len(tool) <= 4 else tool.title() for tool in KNOWN_TOOLS if re.search(r'\b' + re.escape(tool) + r'\b', lower)]

    all_skills = list(dict.fromkeys(detected_languages + detected_frameworks + detected_tools))

    # Detect projects
    projects: List[ProjectItem] = []
    proj_headers = ["projects", "personal projects", "academic projects", "key projects"]
    in_projects = False
    proj_lines = []

    for line in lines:
        if any(h in line.lower() for h in proj_headers):
            in_projects = True
            continue
        elif in_projects and any(h in line.lower() for h in ["experience", "education", "skills", "certifications", "achievements"]):
            break
        elif in_projects:
            proj_lines.append(line)

    if proj_lines:
        current_title = ""
        current_desc = []
        for line in proj_lines:
            if line.startswith("-") or line.startswith("•") or line.startswith("*"):
                current_desc.append(line.lstrip("-•* "))
            else:
                if current_title:
                    projects.append(ProjectItem(
                        title=current_title,
                        description=" ".join(current_desc),
                        technologies=[s for s in all_skills if s.lower() in " ".join(current_desc).lower()]
                    ))
                current_title = line
                current_desc = []
        if current_title:
            projects.append(ProjectItem(
                title=current_title,
                description=" ".join(current_desc),
                technologies=[s for s in all_skills if s.lower() in " ".join(current_desc).lower()]
            ))

    if not projects and len(detected_frameworks) > 0:
        projects.append(ProjectItem(
            title=f"Full Stack Application with {detected_frameworks[0]}",
            description=f"Developed responsive application using {', '.join(detected_languages[:2])} and {detected_frameworks[0]}.",
            technologies=detected_languages[:2] + [detected_frameworks[0]]
        ))

    # Detect experience
    experience: List[ExperienceItem] = []
    exp_headers = ["experience", "work experience", "employment", "internships", "professional experience"]
    in_exp = False
    exp_lines = []

    for line in lines:
        if any(h == line.lower() or h in line.lower() for h in exp_headers):
            in_exp = True
            continue
        elif in_exp and any(h in line.lower() for h in ["education", "skills", "projects", "certifications"]):
            break
        elif in_exp:
            exp_lines.append(line)

    if exp_lines:
        experience.append(ExperienceItem(
            role="Software Engineer",
            company="Tech Organization",
            duration="Recent",
            description=" ".join(exp_lines[:4])
        ))

    # Detect education
    education: List[EducationItem] = []
    for line in lines:
        if any(deg in line.lower() for deg in ["bachelor", "master", "b.tech", "b.e", "b.s", "m.s", "degree", "university", "institute", "college"]):
            education.append(EducationItem(
                degree=line,
                institution="University",
                year=""
            ))
            if len(education) >= 2:
                break

    # Summary
    summary = f"Passionate engineer with expertise in {', '.join(all_skills[:5])}."

    return ResumeAnalysisResponse(
        name=name,
        email=email,
        phone=phone,
        summary=summary,
        skills=all_skills,
        programmingLanguages=detected_languages,
        frameworks=detected_frameworks,
        tools=detected_tools,
        certifications=[],
        projects=projects,
        experience=experience,
        education=education,
        achievements=[],
        rawText=text
    )
