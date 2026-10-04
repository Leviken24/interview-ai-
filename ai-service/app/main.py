import logging
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.services.llm_client import llm_client
from app.utils.pdf_extractor import extract_text_from_pdf
from app.schemas.resume import ResumeAnalysisResponse
from app.schemas.job import JobAnalysisRequest, JobAnalysisResponse
from app.schemas.interview_plan import InterviewPlanRequest, InterviewPlanResponse
from app.schemas.question import GenerateQuestionRequest, QuestionResponse, GenerateFollowupRequest
from app.schemas.evaluation import EvaluateAnswerRequest, AnswerEvaluationResponse
from app.schemas.report import GenerateReportRequest, FinalReportResponse

from app.agents.resume_analyzer import analyze_resume_text
from app.agents.job_analyzer import analyze_job_description
from app.agents.interview_planner import create_interview_plan
from app.agents.interviewer_agent import generate_next_question, generate_followup_question
from app.agents.evaluator_agent import evaluate_answer
from app.agents.report_generator import generate_final_report

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("ai_service")

app = FastAPI(
    title="InterviewAI - AI Service",
    description="Adaptive Interview Intelligence & Evaluation Service",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextResumeRequest(BaseModel):
    rawText: str

@app.get("/ai/health")
async def health():
    return {
        "status": "healthy",
        "service": "InterviewAI - AI Service",
        "llmConfigured": llm_client.is_configured(),
        "model": settings.AI_MODEL
    }

@app.post("/ai/analyze-resume", response_model=ResumeAnalysisResponse)
async def analyze_resume_endpoint(
    file: Optional[UploadFile] = File(None),
    rawText: Optional[str] = Form(None)
):
    try:
        text = ""
        if file:
            content = await file.read()
            text = extract_text_from_pdf(content)
            if not text:
                # If extraction yields nothing, try UTF-8 decoding in case it's a txt file
                try:
                    text = content.decode("utf-8")
                except Exception:
                    pass
        elif rawText:
            text = rawText

        if not text:
            raise HTTPException(status_code=400, detail="No readable text found in uploaded file or request body.")

        logger.info(f"Analyzing resume text length: {len(text)} chars")
        result = await analyze_resume_text(text)
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in analyze_resume: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/analyze-resume-text", response_model=ResumeAnalysisResponse)
async def analyze_resume_text_endpoint(req: TextResumeRequest):
    try:
        if not req.rawText.strip():
            raise HTTPException(status_code=400, detail="Empty resume text provided.")
        return await analyze_resume_text(req.rawText)
    except Exception as e:
        logger.error(f"Error analyzing resume text: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/analyze-job", response_model=JobAnalysisResponse)
async def analyze_job_endpoint(req: JobAnalysisRequest):
    try:
        if not req.description.strip():
            raise HTTPException(status_code=400, detail="Job description cannot be empty.")
        logger.info(f"Analyzing job description for: '{req.title}'")
        return await analyze_job_description(req.title, req.description, req.domain)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing job description: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/create-interview-plan", response_model=InterviewPlanResponse)
async def create_plan_endpoint(req: InterviewPlanRequest):
    try:
        logger.info(f"Creating interview plan for {req.targetRole} ({req.durationMinutes}m)")
        return await create_interview_plan(req)
    except Exception as e:
        logger.error(f"Error creating interview plan: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/generate-question", response_model=QuestionResponse)
async def generate_question_endpoint(req: GenerateQuestionRequest):
    try:
        logger.info(f"Generating question {req.questionNumber}/{req.totalQuestions} (diff: {req.currentDifficulty})")
        return await generate_next_question(req)
    except Exception as e:
        logger.error(f"Error generating question: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/evaluate-answer", response_model=AnswerEvaluationResponse)
async def evaluate_answer_endpoint(req: EvaluateAnswerRequest):
    try:
        logger.info(f"Evaluating answer for question on '{req.topic}'")
        return await evaluate_answer(req)
    except Exception as e:
        logger.error(f"Error evaluating answer: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/generate-followup", response_model=QuestionResponse)
async def generate_followup_endpoint(req: GenerateFollowupRequest):
    try:
        logger.info(f"Generating followup question on '{req.topic}'")
        return await generate_followup_question(req)
    except Exception as e:
        logger.error(f"Error generating follow-up: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/generate-report", response_model=FinalReportResponse)
async def generate_report_endpoint(req: GenerateReportRequest):
    try:
        logger.info(f"Generating final report for interview: {req.interviewId}")
        return await generate_final_report(req)
    except Exception as e:
        logger.error(f"Error generating final report: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
