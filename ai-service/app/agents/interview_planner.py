from typing import Dict, Any, List
from app.services.llm_client import llm_client
from app.schemas.interview_plan import InterviewPlanRequest, InterviewPlanResponse, SectionPlan

async def create_interview_plan(req: InterviewPlanRequest) -> InterviewPlanResponse:
    system_prompt = (
        "You are an executive interviewer and hiring strategist. Create an adaptive interview plan "
        "based on the candidate's resume, job description, target role, and duration. "
        "Return structured JSON matching:\n"
        "{\n"
        '  "sections": [\n'
        '     {"name": "Introduction", "duration": 3, "goal": "...", "topics": ["..."]},\n'
        '     {"name": "Resume Deep-Dive", "duration": 7, "goal": "...", "topics": ["..."]},\n'
        '     {"name": "Technical Core", "duration": 12, "goal": "...", "topics": ["..."]},\n'
        '     {"name": "Problem Solving", "duration": 5, "goal": "...", "topics": ["..."]},\n'
        '     {"name": "Behavioral", "duration": 3, "goal": "...", "topics": ["..."]}\n'
        '  ],\n'
        '  "priorityTopics": ["..."],\n'
        '  "suggestedQuestionsCount": 8,\n'
        '  "focusAreas": ["..."],\n'
        '  "strategySummary": "..."\n'
        "}"
    )

    user_prompt = (
        f"Target Role: {req.targetRole}\n"
        f"Experience Level: {req.experienceLevel}\n"
        f"Interview Type: {req.interviewType}\n"
        f"Duration: {req.durationMinutes} minutes\n"
        f"Difficulty: {req.difficulty}\n"
        f"Resume Skills: {req.resumeAnalysis.get('skills', [])}\n"
        f"Resume Projects: {[p.get('title') for p in req.resumeAnalysis.get('projects', [])]}\n"
        f"Job Required Skills: {req.jobAnalysis.get('requiredSkills', [])}\n"
        f"Selected Topics: {req.selectedTopics}\n"
    )

    llm_res = await llm_client.generate_json(system_prompt, user_prompt)
    if llm_res and isinstance(llm_res, dict):
        try:
            return InterviewPlanResponse(**llm_res)
        except Exception:
            pass

    return _heuristic_interview_plan(req)

def _heuristic_interview_plan(req: InterviewPlanRequest) -> InterviewPlanResponse:
    dur = req.durationMinutes
    role = req.targetRole or "Software Engineer"
    itype = req.interviewType.lower()

    # Determine question count based on duration (approx 2.5 - 3 mins per question)
    if dur <= 10:
        q_count = 4
    elif dur <= 20:
        q_count = 6
    elif dur <= 30:
        q_count = 8
    elif dur <= 45:
        q_count = 12
    else:
        q_count = 16

    # Extract topics
    resume_skills = req.resumeAnalysis.get("skills", [])
    job_required = req.jobAnalysis.get("requiredSkills", [])
    selected = req.selectedTopics or []

    # Priority topics: selected + job required + resume skills
    priority = []
    for item in selected + job_required + resume_skills:
        if item and item not in priority:
            priority.append(item)

    if not priority:
        if itype == "behavioral":
            priority = ["Leadership", "Conflict Resolution", "Teamwork", "Adaptability"]
        elif itype == "hr":
            priority = ["Career Trajectory", "Motivation", "Culture Fit", "Long-term Goals"]
        else:
            priority = ["Data Structures & Algorithms", "System Design", "Backend Architecture", "Database Optimization", "Security"]

    # Plan sections proportionally
    sections: List[SectionPlan] = []
    if itype == "technical":
        sections = [
            SectionPlan(
                name="Introduction & Fundamentals",
                duration=max(2, int(dur * 0.15)),
                goal="Assess core computer science principles and software engineering background.",
                topics=priority[:2]
            ),
            SectionPlan(
                name="Resume Project Deep-Dive",
                duration=max(3, int(dur * 0.25)),
                goal="Validate candidate's hands-on project choices, architecture decisions, and technologies used.",
                topics=["Project Architecture", "Technology Tradeoffs"]
            ),
            SectionPlan(
                name="Advanced Technical Core",
                duration=max(4, int(dur * 0.40)),
                goal="Test depth of knowledge, system scalability, and edge-case handling.",
                topics=priority[2:5] if len(priority) > 2 else priority
            ),
            SectionPlan(
                name="Problem Solving & Design",
                duration=max(2, int(dur * 0.20)),
                goal="Evaluate systematic reasoning and trade-off analysis.",
                topics=["System Design", "Troubleshooting"]
            )
        ]
    elif itype == "behavioral":
        sections = [
            SectionPlan(
                name="Introduction & Journey",
                duration=max(2, int(dur * 0.20)),
                goal="Understand candidate career path and key milestones.",
                topics=["Background", "Career Decisions"]
            ),
            SectionPlan(
                name="Leadership & Collaboration",
                duration=max(4, int(dur * 0.45)),
                goal="Evaluate how the candidate handles difficult interpersonal dynamics and teamwork.",
                topics=["Teamwork", "Conflict Resolution", "Mentorship"]
            ),
            SectionPlan(
                name="Failure, Adaptability & Growth",
                duration=max(3, int(dur * 0.35)),
                goal="Examine resilience, learning mindset, and handling unexpected pivots.",
                topics=["Failure Recovery", "Ambiguity Handling"]
            )
        ]
    elif itype == "hr":
        sections = [
            SectionPlan(
                name="Candidate Introduction",
                duration=max(2, int(dur * 0.25)),
                goal="Understand personality, elevator pitch, and communication presence.",
                topics=["Self Introduction", "Core Strengths"]
            ),
            SectionPlan(
                name="Career Alignment & Vision",
                duration=max(4, int(dur * 0.50)),
                goal="Examine compensation expectations, career goals, and company alignment.",
                topics=["Career Aspirations", "Company Fit", "Work Ethic"]
            ),
            SectionPlan(
                name="Questions & Summary",
                duration=max(2, int(dur * 0.25)),
                goal="Synthesize candidate expectations and questions.",
                topics=["Work Culture", "Expectations"]
            )
        ]
    else:  # Mixed
        sections = [
            SectionPlan(
                name="Introduction & Background",
                duration=max(2, int(dur * 0.15)),
                goal="Icebreaker and career trajectory.",
                topics=["Introduction", "Role Alignment"]
            ),
            SectionPlan(
                name="Technical & Architecture Deep-Dive",
                duration=max(5, int(dur * 0.50)),
                goal="Evaluate technical competency and real-world system decisions.",
                topics=priority[:3]
            ),
            SectionPlan(
                name="Behavioral & Problem Solving",
                duration=max(3, int(dur * 0.35)),
                goal="Analyze workplace collaboration, decision making, and ownership.",
                topics=["Ownership", "Conflict Resolution", "Tradeoffs"]
            )
        ]

    focus = priority[:4]
    strategy = (
        f"Dynamic evaluation for {role} ({req.experienceLevel}) over {dur} minutes. "
        f"Prioritizing {', '.join(focus)}. The interview adapts difficulty based on answer accuracy and technical depth, "
        f"with resume deep-dive follow-ups."
    )

    return InterviewPlanResponse(
        sections=sections,
        priorityTopics=priority[:6],
        suggestedQuestionsCount=q_count,
        focusAreas=focus,
        strategySummary=strategy
    )
