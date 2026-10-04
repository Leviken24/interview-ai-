import re
from typing import Dict, Any, List
from app.services.llm_client import llm_client
from app.schemas.evaluation import EvaluateAnswerRequest, AnswerEvaluationResponse

async def evaluate_answer(req: EvaluateAnswerRequest) -> AnswerEvaluationResponse:
    system_prompt = (
        "You are a rigorous, fair technical interviewer and evaluator. "
        "Evaluate the candidate's response to the given question based on accuracy, relevance, completeness, "
        "technical depth, communication, and confidence. Detect any specific technical claims or projects mentioned.\n"
        "Return structured JSON matching:\n"
        "{\n"
        '  "accuracy": 8.0,\n'
        '  "relevance": 9.0,\n'
        '  "completeness": 7.5,\n'
        '  "technicalDepth": 7.0,\n'
        '  "communication": 8.5,\n'
        '  "confidence": 8.0,\n'
        '  "overall": 8.0,\n'
        '  "overallPercentage": 80.0,\n'
        '  "strengths": ["Clear explanation of...", "..."],\n'
        '  "weaknesses": ["Did not mention...", "..."],\n'
        '  "missedConcepts": ["..."],\n'
        '  "feedback": "...",\n'
        '  "detectedClaims": ["Used Redis for session store", "..."],\n'
        '  "recommendedNextAction": "increase_difficulty" | "maintain_difficulty" | "decrease_difficulty" | "ask_followup" | "change_topic"\n'
        "}"
    )

    user_prompt = (
        f"Target Role: {req.targetRole}\n"
        f"Question: {req.question}\n"
        f"Topic: {req.topic}\n"
        f"Difficulty Level: {req.difficulty} (1-5 scale)\n"
        f"Expected Concepts: {req.expectedConcepts}\n"
        f"Candidate Answer: \"{req.candidateAnswer}\"\n"
        f"Prior Claims Known: {req.candidateClaims}\n"
    )

    llm_res = await llm_client.generate_json(system_prompt, user_prompt)
    if llm_res and isinstance(llm_res, dict):
        try:
            # Ensure overallPercentage matches overall if not scaled
            if "overall" in llm_res and "overallPercentage" not in llm_res:
                llm_res["overallPercentage"] = min(100.0, float(llm_res["overall"]) * 10.0)
            return AnswerEvaluationResponse(**llm_res)
        except Exception:
            pass

    return _heuristic_evaluate_answer(req)

def _heuristic_evaluate_answer(req: EvaluateAnswerRequest) -> AnswerEvaluationResponse:
    ans = req.candidateAnswer.strip()
    words = ans.split()
    word_count = len(words)
    lower = ans.lower()

    if word_count < 5:
        return AnswerEvaluationResponse(
            accuracy=2.0,
            relevance=3.0,
            completeness=1.5,
            technicalDepth=1.0,
            communication=2.0,
            confidence=2.0,
            overall=2.0,
            overallPercentage=20.0,
            strengths=["Attempted to respond."],
            weaknesses=["Answer was too short and lacked detail or technical depth."],
            missedConcepts=req.expectedConcepts or ["Fundamental mechanisms", "Practical examples"],
            feedback="Your answer was too brief. Please provide a more comprehensive explanation with technical details and rationale.",
            detectedClaims=[],
            recommendedNextAction="decrease_difficulty"
        )

    # Check for expected concepts covered
    covered = []
    missed = []
    for concept in req.expectedConcepts:
        # Check if concept or words from concept appear in answer
        c_words = [w.lower() for w in concept.split() if len(w) > 3]
        if any(w in lower for w in c_words) or concept.lower() in lower:
            covered.append(concept)
        else:
            missed.append(concept)

    concept_ratio = (len(covered) / max(1, len(req.expectedConcepts))) if req.expectedConcepts else 0.7

    # Calculate scores (0 - 10)
    # Length factor (up to 120 words gives full completeness potential)
    length_factor = min(1.0, word_count / 80.0)

    accuracy = round(min(10.0, max(3.0, 4.0 + (concept_ratio * 4.5) + (length_factor * 1.5))), 1)
    relevance = round(min(10.0, max(4.0, 5.0 + (concept_ratio * 3.5) + (length_factor * 1.5))), 1)
    completeness = round(min(10.0, max(2.5, (length_factor * 5.0) + (concept_ratio * 5.0))), 1)
    technical_depth = round(min(10.0, max(2.5, (length_factor * 4.0) + (concept_ratio * 6.0))), 1)
    communication = round(min(10.0, max(5.0, 6.0 + (2.0 if "." in ans else 0.0) + (2.0 if word_count > 30 else 0.0))), 1)
    confidence = round(min(10.0, max(4.0, 5.0 + (length_factor * 3.5) + (1.5 if not any(w in lower for w in ["i think", "maybe", "not sure", "guess"]) else -1.5))), 1)

    overall = round((accuracy * 0.25 + relevance * 0.20 + completeness * 0.20 + technical_depth * 0.20 + communication * 0.15), 1)
    overall_pct = round(overall * 10.0, 1)

    strengths = []
    if covered:
        strengths.append(f"Addressed key concepts including {', '.join(covered[:2])}.")
    if word_count > 40:
        strengths.append("Provided a structured and articulate explanation.")
    if not strengths:
        strengths.append("Demonstrated foundational familiarity with the topic.")

    weaknesses = []
    if missed:
        weaknesses.append(f"Did not fully elaborate on {', '.join(missed[:2])}.")
    if word_count < 35:
        weaknesses.append("Could have included more architectural nuances and concrete examples.")
    if not weaknesses:
        weaknesses.append("Could further explore edge-case failure modes and performance trade-offs.")

    # Detect claims (e.g., "I used X", "I implemented Y", "We built Z")
    claims = []
    claim_matches = re.findall(r'(?:i|we)\s+(?:used|implemented|built|designed|created|optimized|deployed|architected)\s+([^\.,;]+)', lower)
    for c in claim_matches[:3]:
        claims.append(f"Claimed to have {c.strip()}")

    # Determine recommended next action based on score
    if overall_pct >= 85:
        next_action = "increase_difficulty"
    elif overall_pct >= 65:
        next_action = "maintain_difficulty"
    elif overall_pct >= 45:
        next_action = "ask_followup"
    else:
        next_action = "decrease_difficulty"

    feedback = (
        f"Your response scored {overall_pct}%. "
        + ("Good grasp of core principles. " if overall_pct >= 70 else "Needs deeper technical precision. ")
        + (f"Strengths: {strengths[0]} " if strengths else "")
        + (f"Focus area: {weaknesses[0]}" if weaknesses else "")
    )

    return AnswerEvaluationResponse(
        accuracy=accuracy,
        relevance=relevance,
        completeness=completeness,
        technicalDepth=technical_depth,
        communication=communication,
        confidence=confidence,
        overall=overall,
        overallPercentage=overall_pct,
        strengths=strengths,
        weaknesses=weaknesses,
        missedConcepts=missed,
        feedback=feedback,
        detectedClaims=claims,
        recommendedNextAction=next_action
    )
