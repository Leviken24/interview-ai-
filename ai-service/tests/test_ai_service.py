import pytest
from app.schemas.job import JobAnalysisRequest
from app.schemas.interview_plan import InterviewPlanRequest
from app.schemas.question import GenerateQuestionRequest
from app.schemas.evaluation import EvaluateAnswerRequest
from app.schemas.report import GenerateReportRequest

from app.agents.resume_analyzer import analyze_resume_text
from app.agents.job_analyzer import analyze_job_description
from app.agents.interview_planner import create_interview_plan
from app.agents.interviewer_agent import generate_next_question, generate_followup_question
from app.agents.evaluator_agent import evaluate_answer
from app.agents.report_generator import generate_final_report

@pytest.mark.asyncio
async def test_resume_analysis():
    sample_resume = """
    John Doe
    john.doe@example.com
    Skills: Python, React, Node.js, Docker, PostgreSQL, AWS
    Projects:
    - Distributed Cache System: Built high performance cache using Redis and Go.
    Experience:
    - Senior Software Engineer at TechCorp: Developed scalable microservices.
    Education:
    - B.S. in Computer Science, State University
    """
    res = await analyze_resume_text(sample_resume)
    assert res.name == "John Doe"
    assert "Python" in res.skills or "React" in res.skills
    assert len(res.projects) > 0

@pytest.mark.asyncio
async def test_job_analysis():
    res = await analyze_job_description(
        title="Backend Engineer",
        description="Looking for an engineer with Python, Django, REST APIs, and Docker experience. AWS is a plus."
    )
    assert res.title == "Backend Engineer"
    assert "Python" in res.requiredSkills
    assert len(res.technologies) > 0

@pytest.mark.asyncio
async def test_interview_plan():
    req = InterviewPlanRequest(
        targetRole="Backend Engineer",
        experienceLevel="Mid-Level",
        durationMinutes=30,
        interviewType="technical"
    )
    res = await create_interview_plan(req)
    assert len(res.sections) > 0
    assert res.suggestedQuestionsCount > 0

@pytest.mark.asyncio
async def test_question_generation_and_evaluation():
    q_req = GenerateQuestionRequest(
        targetRole="Backend Engineer",
        interviewType="technical",
        currentDifficulty=3,
        questionNumber=1,
        totalQuestions=8
    )
    q_res = await generate_next_question(q_req)
    assert q_res.question != ""
    assert q_res.difficulty == 3

    ev_req = EvaluateAnswerRequest(
        question=q_res.question,
        topic=q_res.topic,
        expectedConcepts=q_res.expectedConcepts,
        difficulty=3,
        candidateAnswer="I implemented this using Redis for caching and session management to ensure sub-millisecond response times."
    )
    ev_res = await evaluate_answer(ev_req)
    assert ev_res.overall > 0
    assert ev_res.overallPercentage > 0
    assert len(ev_res.strengths) > 0

@pytest.mark.asyncio
async def test_final_report():
    report_req = GenerateReportRequest(
        interviewId="test-123",
        targetRole="Full Stack Engineer",
        interviewType="technical",
        durationMinutes=30,
        answers=[
            {
                "question": "Explain JWT authentication.",
                "topic": "Backend",
                "score": 85.0,
                "evaluation": {
                    "overallPercentage": 85.0,
                    "strengths": ["Clear explanation of claims and signing"],
                    "weaknesses": ["Did not mention refresh token rotation"]
                }
            }
        ],
        resumeData={"skills": ["Python", "React"]},
        memory={"weakAreas": ["Security"], "strongAreas": ["Backend"]}
    )
    rep = await generate_final_report(report_req)
    assert rep.overallScore == 85.0
    assert rep.hiringAssessment in ["Strong Hire", "Hire", "Borderline", "Needs Improvement"]
    assert len(rep.studyPlan) > 0
