import random
from typing import Dict, Any, List
from app.services.llm_client import llm_client
from app.schemas.report import GenerateReportRequest, FinalReportResponse, StudyPlanItem

TOPIC_STUDY_ROADMAPS: Dict[str, Dict[str, Any]] = {
    "Programming": {
        "recommendations": [
            "Deep dive into asynchronous runtimes and event loop mechanics",
            "Master concurrent programming primitives, mutex locks, and atomic operations",
            "Study memory layout: stack vs heap allocations and garbage collection internals"
        ],
        "questions": [
            "How do you debug a memory leak in your primary backend language?",
            "Explain how to safely share mutable state across multiple threads."
        ]
    },
    "System Design": {
        "recommendations": [
            "Study database sharding, replication topologies, and consensus protocols",
            "Explore caching strategies: write-through, write-back, and thundering herd mitigation",
            "Design high-throughput message queuing architectures with Kafka or RabbitMQ"
        ],
        "questions": [
            "How would you design a scalable notification service with rate limiting?",
            "Explain the difference between strong consistency and eventual consistency in distributed systems."
        ]
    },
    "Backend": {
        "recommendations": [
            "Implement robust token-based authentication with refresh rotation and CSRF protection",
            "Optimize SQL query plans and design composite B-Tree indexes for high-read tables",
            "Implement resilient circuit breaker patterns and exponential backoff retries"
        ],
        "questions": [
            "How do you manage zero-downtime database schema migrations?",
            "How would you build an API gateway with distributed rate limiting using Redis?"
        ]
    },
    "Behavioral": {
        "recommendations": [
            "Structure behavioral answers using the STAR method (Situation, Task, Action, Result)",
            "Quantify business and engineering impact with measurable metrics",
            "Reflect on past production incidents with clear root-cause ownership"
        ],
        "questions": [
            "Tell me about a time you resolved a major technical deadlock with senior stakeholders.",
            "Describe a high-stakes failure in production and the long-term systems you built to prevent it."
        ]
    },
    "HR": {
        "recommendations": [
            "Sharpen a concise 90-second professional elevator pitch",
            "Articulate long-term technical growth goals aligned with company engineering tracks",
            "Prepare thoughtful reverse-interview questions assessing team engineering culture"
        ],
        "questions": [
            "Where do you see yourself technically in 3 years?",
            "What engineering principles are most important to you in a team?"
        ]
    }
}

async def generate_final_report(req: GenerateReportRequest) -> FinalReportResponse:
    system_prompt = (
        "You are an executive interviewer and talent assessment director. "
        "Generate a comprehensive final interview evaluation report with multi-dimensional scoring (0-100 scale), "
        "hiring assessment (Strong Hire | Hire | Borderline | Needs Improvement), key strengths, weaknesses, "
        "missed concepts, and a personalized study plan.\n"
        "Return structured JSON matching:\n"
        "{\n"
        '  "overallScore": 82.5,\n'
        '  "technical": 84.0,\n'
        '  "problemSolving": 80.0,\n'
        '  "communication": 85.0,\n'
        '  "confidence": 80.0,\n'
        '  "projectKnowledge": 86.0,\n'
        '  "behavioralPerformance": 78.0,\n'
        '  "jobRelevance": 82.0,\n'
        '  "hiringAssessment": "Hire",\n'
        '  "strengths": ["..."],\n'
        '  "weaknesses": ["..."],\n'
        '  "missedConcepts": ["..."],\n'
        '  "recommendedTopics": ["..."],\n'
        '  "studyPlan": [\n'
        '     {"topic": "...", "score": 60.0, "recommendations": ["..."], "practiceQuestions": ["..."]}\n'
        '  ],\n'
        '  "summary": "..."\n'
        "}"
    )

    evaluated_answers_summary = []
    for a in req.answers:
        ev = a.get("evaluation", {})
        evaluated_answers_summary.append({
            "question": a.get("questionText") or a.get("question"),
            "topic": a.get("topic", "General"),
            "score": a.get("score") or ev.get("overallPercentage") or (ev.get("overall", 7.0) * 10),
            "strengths": ev.get("strengths", []),
            "weaknesses": ev.get("weaknesses", [])
        })

    user_prompt = (
        f"Target Role: {req.targetRole}\n"
        f"Interview Type: {req.interviewType}\n"
        f"Evaluated Answers: {evaluated_answers_summary}\n"
        f"Candidate Resume Skills: {req.resumeData.get('skills', [])}\n"
        f"Memory Strong Areas: {req.memory.get('strongAreas', [])}\n"
        f"Memory Weak Areas: {req.memory.get('weakAreas', [])}\n"
    )

    llm_res = await llm_client.generate_json(system_prompt, user_prompt)
    if llm_res and isinstance(llm_res, dict) and "overallScore" in llm_res:
        try:
            return FinalReportResponse(**llm_res)
        except Exception:
            pass

    return _heuristic_generate_report(req)

def _heuristic_generate_report(req: GenerateReportRequest) -> FinalReportResponse:
    answers = req.answers or []
    if not answers:
        return FinalReportResponse(
            overallScore=50.0,
            technical=50.0,
            problemSolving=50.0,
            communication=50.0,
            confidence=50.0,
            projectKnowledge=50.0,
            behavioralPerformance=50.0,
            jobRelevance=50.0,
            hiringAssessment="Borderline",
            strengths=["Completed initial interview session."],
            weaknesses=["Insufficient answer data recorded."],
            missedConcepts=[],
            recommendedTopics=["System Architecture", "Algorithms"],
            studyPlan=[],
            summary="Interview session concluded with basic participation."
        )

    # Calculate average scores from answers
    all_scores = []
    topic_scores: Dict[str, List[float]] = {}
    all_strengths = []
    all_weaknesses = []
    all_missed = []

    for a in answers:
        ev = a.get("evaluation", {})
        score = float(a.get("score") or ev.get("overallPercentage") or (ev.get("overall", 7.0) * 10.0))
        all_scores.append(score)

        topic = a.get("topic") or "Technical"
        if topic not in topic_scores:
            topic_scores[topic] = []
        topic_scores[topic].append(score)

        for s in ev.get("strengths", []):
            if s and s not in all_strengths:
                all_strengths.append(s)
        for w in ev.get("weaknesses", []):
            if w and w not in all_weaknesses:
                all_weaknesses.append(w)
        for m in ev.get("missedConcepts", []):
            if m and m not in all_missed:
                all_missed.append(m)

    avg_score = round(sum(all_scores) / len(all_scores), 1)

    # Derived scores
    tech_score = round(min(100.0, max(20.0, avg_score + random.uniform(-2, 3))), 1)
    prob_score = round(min(100.0, max(20.0, avg_score + random.uniform(-3, 2))), 1)
    comm_score = round(min(100.0, max(20.0, avg_score + random.uniform(-1, 4))), 1)
    conf_score = round(min(100.0, max(20.0, avg_score + random.uniform(-2, 2))), 1)
    proj_score = round(min(100.0, max(20.0, avg_score + random.uniform(0, 4))), 1)
    behav_score = round(min(100.0, max(20.0, avg_score + random.uniform(-2, 3))), 1)
    job_score = round(min(100.0, max(20.0, avg_score + random.uniform(-1, 3))), 1)

    # Hiring assessment
    if avg_score >= 85:
        assessment = "Strong Hire"
    elif avg_score >= 72:
        assessment = "Hire"
    elif avg_score >= 60:
        assessment = "Borderline"
    else:
        assessment = "Needs Improvement"

    # Identify weak topics for study plan
    study_plan: List[StudyPlanItem] = []
    recommended_topics: List[str] = []

    for t, scores in topic_scores.items():
        t_avg = round(sum(scores) / len(scores), 1)
        roadmap = TOPIC_STUDY_ROADMAPS.get(t, TOPIC_STUDY_ROADMAPS["Programming"])
        study_plan.append(StudyPlanItem(
            topic=t,
            score=t_avg,
            recommendations=roadmap["recommendations"],
            practiceQuestions=roadmap["questions"]
        ))
        if t_avg < 75:
            recommended_topics.append(t)

    if not recommended_topics:
        recommended_topics = list(topic_scores.keys())[:3]

    summary = (
        f"The candidate achieved an overall performance score of {avg_score}% for the {req.targetRole} role, "
        f"resulting in a simulation assessment of '{assessment}'. "
        f"Demonstrated strength in {all_strengths[0] if all_strengths else 'foundational concepts'}. "
        f"Recommended for further study on {', '.join(recommended_topics[:2])}."
    )

    return FinalReportResponse(
        overallScore=avg_score,
        technical=tech_score,
        problemSolving=prob_score,
        communication=comm_score,
        confidence=conf_score,
        projectKnowledge=proj_score,
        behavioralPerformance=behav_score,
        jobRelevance=job_score,
        hiringAssessment=assessment,
        strengths=all_strengths[:5] or ["Demonstrated solid core understanding", "Clear communication style"],
        weaknesses=all_weaknesses[:5] or ["Deepen discussion on edge-case scenarios", "Provide more metric-backed examples"],
        missedConcepts=all_missed[:6],
        recommendedTopics=recommended_topics,
        studyPlan=study_plan,
        summary=summary
    )
