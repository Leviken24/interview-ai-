import random
from typing import Dict, Any, List, Optional
from app.services.llm_client import llm_client
from app.schemas.question import GenerateQuestionRequest, QuestionResponse, GenerateFollowupRequest

# Curated high-yield question pools across difficulty levels (1: Beginner to 5: Expert)
TOPIC_QUESTION_BANK: Dict[str, Dict[int, List[Dict[str, Any]]]] = {
    "Programming": {
        1: [
            {"q": "Can you explain the difference between synchronous and asynchronous execution in your primary programming language?", "c": ["Event loop", "Blocking vs Non-blocking", "Callbacks / Promises"]},
            {"q": "What is the difference between pass-by-value and pass-by-reference?", "c": ["Memory address", "Copying semantics", "Mutations"]}
        ],
        2: [
            {"q": "How does memory management and garbage collection work in the primary language you use?", "c": ["Heap vs Stack", "Reference counting", "Mark and sweep"]},
            {"q": "Explain how closures work and give a practical scenario where you used one.", "c": ["Lexical scoping", "Encapsulation", "State retention"]}
        ],
        3: [
            {"q": "How do you detect, handle, and prevent race conditions when writing concurrent or multi-threaded code?", "c": ["Locks / Mutexes", "Thread safety", "Atomic operations", "Deadlock prevention"]},
            {"q": "What are the trade-offs between functional programming paradigms and object-oriented paradigms in a production codebase?", "c": ["Immutability", "State management", "Composability", "Object lifecycle"]}
        ],
        4: [
            {"q": "How would you design a memory leak detection and profiling workflow for a service experiencing high memory pressure in production?", "c": ["Heap profiling", "GC pause times", "Valgrind / pprof", "Object allocations"]},
            {"q": "Explain how JIT (Just-In-Time) compilation optimizes bytecode at runtime compared to Ahead-Of-Time (AOT) compilation.", "c": ["Hot spots", "Deoptimization", "Inline caching", "Machine code generation"]}
        ],
        5: [
            {"q": "If you needed to design a custom high-throughput lock-free queue, how would you leverage atomic compare-and-swap (CAS) primitives and handle the ABA problem?", "c": ["CAS loops", "ABA tagged pointers", "Memory fences / barriers", "Cache invalidation"]}
        ]
    },
    "System Design": {
        1: [
            {"q": "What is the difference between horizontal scaling and vertical scaling, and when would you choose one over the other?", "c": ["Statefulness", "Hardware limits", "Load balancers", "Cost"]},
            {"q": "Explain the role of a reverse proxy like Nginx in a modern web architecture.", "c": ["SSL termination", "Load balancing", "Caching", "Security"]}
        ],
        2: [
            {"q": "How does a relational database differ from a NoSQL document database in terms of consistency and query patterns?", "c": ["ACID vs BASE", "Schema flexibility", "Foreign keys vs denormalization"]},
            {"q": "Explain the concept of database indexing and how a B-Tree index speeds up query lookups.", "c": ["B-Tree structure", "Binary search", "Write overhead", "Composite index"]}
        ],
        3: [
            {"q": "How would you design a scalable URL shortener service like TinyURL handling 100 million writes per day?", "c": ["Base62 encoding", "Hashing collisions", "Caching hot links", "Database sharding"]},
            {"q": "How do you prevent cache stampede / thundering herd when popular keys expire in Redis or Memcached?", "c": ["Probabilistic early expiration (XFetch)", "Mutex locking", "Background refresh", "Stale-while-revalidate"]}
        ],
        4: [
            {"q": "How would you design a globally distributed leaderboard system for a mobile game with 10 million daily active players?", "c": ["Redis sorted sets", "Partitioning by region", "Eventual consistency", "Write throttling"]},
            {"q": "Explain how distributed transactions can be achieved without 2-phase commit using the Saga pattern.", "c": ["Compensating transactions", "Choreography vs Orchestration", "Event sourcing", "Idempotency"]}
        ],
        5: [
            {"q": "How would you architect a globally distributed multi-region active-active database system while mitigating write conflicts and clock skew?", "c": ["Vector clocks / Lamport timestamps", "CRDTs", "Spanner TrueTime", "Conflict resolution policies"]}
        ]
    },
    "Backend": {
        1: [
            {"q": "What are HTTP status codes 401 and 403, and how do they differ in terms of authentication and authorization?", "c": ["Authentication vs Authorization", "Bearer tokens", "Access permissions"]},
            {"q": "Explain the core principles of RESTful API design.", "c": ["Statelessness", "HTTP verbs (GET, POST, PUT, DELETE)", "Resource URI naming", "Idempotency"]}
        ],
        2: [
            {"q": "Explain how JSON Web Tokens (JWT) function and how you handle token expiration and refresh tokens securely.", "c": ["Signature verification", "Claims payload", "HttpOnly cookies", "Refresh token rotation"]},
            {"q": "What is SQL injection, and how does using parameterized queries or ORMs mitigate this risk?", "c": ["Prepared statements", "Input sanitization", "Escaping", "Query execution plan"]}
        ],
        3: [
            {"q": "How would you structure a resilient rate limiter for an API gateway using Redis?", "c": ["Token bucket / Leaky bucket", "Sliding window log", "Redis atomic Lua scripts", "HTTP 429 response headers"]},
            {"q": "How do you handle graceful degradation and circuit breaking when third-party microservices fail?", "c": ["Circuit breaker pattern (Closed, Open, Half-Open)", "Fallback responses", "Timeout configurations"]}
        ],
        4: [
            {"q": "In an event-driven architecture with Apache Kafka, how do you guarantee at-least-once or exactly-once message delivery semantics?", "c": ["Producer idempotency", "Consumer offset commits", "Outbox pattern", "Deduplication keys"]},
            {"q": "How do you handle zero-downtime database schema migrations for large tables containing hundreds of millions of records?", "c": ["Expand and contract pattern", "Shadow tables", "Ghost / pt-online-schema-change", "Dual writes"]}
        ],
        5: [
            {"q": "How would you build an asynchronous backpressure mechanism in a microservices pipeline to prevent cascading failure under 10x traffic spikes?", "c": ["Reactive streams", "Bounded message queues", "Adaptive concurrency limits", "Shedding load gracefully"]}
        ]
    },
    "Behavioral": {
        1: [
            {"q": "Tell me about a time when you received constructive feedback on your code during a pull request review. How did you react?", "c": ["Humility", "Openness to feedback", "Iterative improvement", "Professionalism"]},
            {"q": "Describe a situation where a project deadline was approaching quickly. How did you prioritize your tasks?", "c": ["Time management", "Prioritization", "Communication with stakeholders", "Scope adjustment"]}
        ],
        2: [
            {"q": "Can you share an experience where you had a disagreement with a team member about a technical approach? How was it resolved?", "c": ["Active listening", "Data-driven decisions", "Prototyping tradeoffs", "Disagree and commit"]},
            {"q": "Tell me about a time you had to learn an unfamiliar technology or framework very quickly to deliver a feature.", "c": ["Resourcefulness", "Self-learning", "Hands-on experimentation", "Knowledge sharing"]}
        ],
        3: [
            {"q": "Tell me about a production incident or bug you were responsible for. How did you diagnose it, resolve it, and prevent it from recurring?", "c": ["Accountability", "Blameless postmortem", "Root cause analysis", "Monitoring / test addition"]},
            {"q": "Describe a scenario where requirements were vague or constantly changing. How did you maintain momentum and deliver value?", "c": ["Ambiguity navigation", "Asking clarifying questions", "Incremental delivery", "Customer focus"]}
        ],
        4: [
            {"q": "Describe a time when you had to advocate for paying down technical debt against product management pushing for new features.", "c": ["Business value translation", "Metrics / reliability impact", "Compromise and negotiation", "Incremental refactoring"]},
            {"q": "Tell me about a time when you mentored a junior engineer or onboarded a new teammate. What was your strategy for their success?", "c": ["Empathy", "Pair programming", "Documentation", "Psychological safety"]}
        ],
        5: [
            {"q": "Describe a strategic decision where you had to balance short-term company deliverables with multi-year architectural viability under high stakes.", "c": ["Executive communication", "Risk management", "Tradeoff framework", "Long-term vision"]}
        ]
    },
    "HR": {
        1: [
            {"q": "Tell me about yourself, your background, and what initially inspired you to pursue software engineering.", "c": ["Clear narrative", "Key career highlights", "Passion for problem solving"]},
            {"q": "What specific aspects of this role and our company's mission motivated you to apply?", "c": ["Company research", "Role alignment", "Enthusiasm"]}
        ],
        2: [
            {"q": "What are your greatest professional strengths, and what is one area you are actively working to improve?", "c": ["Self-awareness", "Specific examples", "Continuous learning"]},
            {"q": "Where do you envision your engineering career developing over the next three to five years?", "c": ["Growth trajectory", "Technical leadership or domain mastery", "Commitment"]}
        ],
        3: [
            {"q": "What kind of team culture and work environment brings out your most productive and innovative work?", "c": ["Collaboration style", "Autonomy", "Feedback culture", "Adaptability"]}
        ],
        4: [
            {"q": "How do you maintain work-life balance and avoid burnout when managing high-pressure delivery cycles?", "c": ["Boundary management", "Proactive communication", "Sustainable pace"]}
        ],
        5: [
            {"q": "What principles guide your decision-making when considering leadership responsibilities and cultural stewardship in an organization?", "c": ["Culture carrier", "Integrity", "Empowerment"]}
        ]
    }
}

async def generate_next_question(req: GenerateQuestionRequest) -> QuestionResponse:
    # 1. Check if LLM is available to craft a contextual, personalized question
    system_prompt = (
        "You are an expert, professional technical and behavioral interviewer at a top tech company. "
        "Ask ONE targeted interview question tailored to the candidate's target role, experience level, "
        "current difficulty (1-5), and previous answers. Refer back to their resume projects or statements "
        "whenever relevant to make the interview feel deeply personal and authentic.\n"
        "Return structured JSON matching:\n"
        "{\n"
        '  "question": "...",\n'
        '  "topic": "...",\n'
        '  "category": "Technical" | "Behavioral" | "HR" | "System Design",\n'
        '  "difficulty": 3,\n'
        '  "expectedConcepts": ["concept1", "concept2", "concept3"],\n'
        '  "followUpPossible": true,\n'
        '  "contextRationale": "...",\n'
        '  "isResumeSpecific": true\n'
        "}"
    )

    resume_projects = [p.get("title") for p in req.resumeAnalysis.get("projects", [])]
    resume_skills = req.resumeAnalysis.get("skills", [])
    recent_answers = [
        {"q": a.get("questionText") or a.get("question"), "score": a.get("score"), "ans": a.get("transcript")}
        for a in req.previousAnswers[-2:]
    ]

    user_prompt = (
        f"Target Role: {req.targetRole}\n"
        f"Interview Type: {req.interviewType}\n"
        f"Current Section: {req.currentSection}\n"
        f"Question Number: {req.questionNumber} of {req.totalQuestions}\n"
        f"Target Difficulty: {req.currentDifficulty} (1=Beginner, 3=Intermediate, 5=Expert)\n"
        f"Candidate Resume Skills: {resume_skills[:8]}\n"
        f"Candidate Resume Projects: {resume_projects[:3]}\n"
        f"Weak Areas Detected: {req.weakAreas}\n"
        f"Strong Areas Detected: {req.strongAreas}\n"
        f"Candidate Previous Claims: {req.candidateClaims[:4]}\n"
        f"Previous Questions Asked: {req.previousQuestions}\n"
        f"Recent Answers: {recent_answers}\n"
    )

    llm_res = await llm_client.generate_json(system_prompt, user_prompt)
    if llm_res and isinstance(llm_res, dict) and "question" in llm_res:
        try:
            # Verify it's not a duplicate
            q_text = llm_res["question"]
            if not any(prev.lower() in q_text.lower() or q_text.lower() in prev.lower() for prev in req.previousQuestions):
                return QuestionResponse(**llm_res)
        except Exception:
            pass

    return _heuristic_generate_question(req)

def _heuristic_generate_question(req: GenerateQuestionRequest) -> QuestionResponse:
    diff = max(1, min(5, req.currentDifficulty))
    itype = req.interviewType.lower()

    # Determine topic based on interview section and candidate profile
    resume_projects = req.resumeAnalysis.get("projects", [])
    resume_skills = req.resumeAnalysis.get("skills", [])

    # If it's early (question 2 or 3) and candidate has projects, ask a resume-specific question!
    if req.questionNumber in [2, 3] and resume_projects and not any("resume" in q.lower() or "project" in q.lower() for q in req.previousQuestions):
        proj = resume_projects[0]
        p_title = proj.get("title", "your featured project")
        p_tech = proj.get("technologies", [])
        tech_str = f" using {', '.join(p_tech[:2])}" if p_tech else ""

        q_text = f"In your resume, you highlighted building '{p_title}'{tech_str}. What was the primary architectural trade-off you faced in this project, and how did you validate your technology choices?"
        return QuestionResponse(
            question=q_text,
            topic="Project Architecture",
            category="Technical",
            difficulty=diff,
            expectedConcepts=["Architecture decisions", "Technology tradeoffs", "Scalability considerations", "Testing/Validation"],
            followUpPossible=True,
            contextRationale="Validating candidate's direct resume claims and hands-on architectural ownership.",
            isResumeSpecific=True
        )

    # If candidate previously claimed something (e.g. Redis, MongoDB, Docker), ask a follow-up about it
    if req.candidateClaims and req.questionNumber in [4, 6] and not any("claimed" in q.lower() or "mentioned" in q.lower() for q in req.previousQuestions):
        claim = req.candidateClaims[-1]
        cleaned_claim = claim.replace("Claimed to have ", "")
        q_text = f"Earlier in our discussion, you mentioned that you {cleaned_claim}. Can you walk me through the key performance bottlenecks or edge-cases you ran into with that approach?"
        return QuestionResponse(
            question=q_text,
            topic="Technical Execution",
            category="Technical",
            difficulty=diff,
            expectedConcepts=["Performance optimization", "Failure handling", "Metrics", "Monitoring"],
            followUpPossible=True,
            contextRationale=f"Probing deeper into candidate's claim: '{claim}'.",
            isResumeSpecific=False
        )

    # Select topic pool
    if itype == "behavioral":
        pool_key = "Behavioral"
    elif itype == "hr":
        pool_key = "HR"
    elif itype == "mixed":
        if req.questionNumber <= 2:
            pool_key = "HR"
        elif req.questionNumber >= req.totalQuestions - 1:
            pool_key = "Behavioral"
        else:
            pool_key = random.choice(["Programming", "System Design", "Backend"])
    else:
        # Technical
        if req.currentSection == "Problem Solving" or diff >= 4:
            pool_key = "System Design"
        else:
            pool_key = random.choice(["Programming", "Backend", "System Design"])

    pool = TOPIC_QUESTION_BANK.get(pool_key, TOPIC_QUESTION_BANK["Programming"])
    diff_pool = pool.get(diff, pool.get(3, []))

    # Pick question that hasn't been asked yet
    available = [item for item in diff_pool if not any(item["q"].lower() in prev.lower() for prev in req.previousQuestions)]
    if not available:
        # Try adjacent difficulty
        for alt_d in [diff + 1, diff - 1, 3, 2, 4]:
            if alt_d in pool:
                available = [item for item in pool[alt_d] if not any(item["q"].lower() in prev.lower() for prev in req.previousQuestions)]
                if available:
                    diff = alt_d
                    break

    if not available:
        selected_item = {
            "q": f"How do you approach continuous testing, code reviews, and reliability engineering in a production {req.targetRole} role?",
            "c": ["Unit tests", "CI/CD", "Code review standards", "Monitoring"]
        }
    else:
        selected_item = random.choice(available)

    return QuestionResponse(
        question=selected_item["q"],
        topic=pool_key,
        category="Behavioral" if pool_key in ["Behavioral", "HR"] else "Technical",
        difficulty=diff,
        expectedConcepts=selected_item.get("c", []),
        followUpPossible=True,
        contextRationale=f"Selected {pool_key} question tailored to difficulty {diff}.",
        isResumeSpecific=False
    )

async def generate_followup_question(req: GenerateFollowupRequest) -> QuestionResponse:
    system_prompt = (
        "You are an insightful interviewer conducting an adaptive interview. The candidate gave an answer "
        "to a question. Formulate a direct, concise follow-up question. "
        "If their answer was weak or incomplete, ask a clarifying question on the missing concept. "
        "If their answer was strong, ask a deeper follow-up examining edge cases, high scale, or security.\n"
        "Return structured JSON matching:\n"
        "{\n"
        '  "question": "...",\n'
        '  "topic": "...",\n'
        '  "category": "Technical",\n'
        '  "difficulty": 3,\n'
        '  "expectedConcepts": ["..."],\n'
        '  "followUpPossible": false,\n'
        '  "contextRationale": "..."\n'
        "}"
    )

    user_prompt = (
        f"Original Question: {req.originalQuestion}\n"
        f"Topic: {req.topic}\n"
        f"Candidate Answer: \"{req.candidateAnswer}\"\n"
        f"Evaluation Feedback: {req.evaluation.get('feedback', '')}\n"
        f"Missed Concepts: {req.evaluation.get('missedConcepts', [])}\n"
        f"Current Difficulty: {req.currentDifficulty}\n"
    )

    llm_res = await llm_client.generate_json(system_prompt, user_prompt)
    if llm_res and isinstance(llm_res, dict) and "question" in llm_res:
        try:
            return QuestionResponse(**llm_res)
        except Exception:
            pass

    # Heuristic follow-up
    missed = req.evaluation.get("missedConcepts", [])
    if missed:
        q_text = f"You touched on the basics. Could you expand specifically on how you would address {missed[0]} in that scenario?"
    else:
        q_text = "That makes sense. What would be the main operational failure mode or security concern you would watch out for in that implementation?"

    return QuestionResponse(
        question=q_text,
        topic=req.topic,
        category="Technical",
        difficulty=req.currentDifficulty,
        expectedConcepts=missed or ["Failure modes", "Security boundaries", "Edge cases"],
        followUpPossible=False,
        contextRationale="Follow-up drilling into specific nuances of previous response.",
        isResumeSpecific=False
    )
