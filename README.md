# InterviewAI — Practice. Adapt. Improve.

An enterprise-grade, realistic, adaptive AI Interview Simulator web application that behaves like an insightful human technical & behavioral interviewer rather than a simple chatbot.

---

## 🌟 Overview

**InterviewAI** analyzes the candidate's resume and target job description, generates an interview strategy, conducts an adaptive multi-round interview, evaluates every answer using structured multi-factor metrics, dynamically adjusts question difficulty, and generates a detailed performance report with a personalized improvement plan.

### Core Philosophy: The Adaptive Cognitive Loop
Unlike conventional interview chatbots that simply iterate through static question lists, InterviewAI implements a dynamic cognitive cycle:
```
ANSWER → EVALUATE → UPDATE PROFILE → DETERMINE KNOWLEDGE LEVEL → SELECT NEXT QUESTION → ADJUST DIFFICULTY → CONTINUE
```
If a candidate gives a weak or incomplete response, the AI detects gaps and asks targeted clarification or fundamental questions. If the candidate excels, the AI elevates difficulty (1 to 5 scale) to probe distributed edge cases, high throughput, and system failure modes.

---

## 🏗️ Architecture

The system is architected as a clean, decoupled microservices stack:

```
[ Frontend: React + Vite + Tailwind CSS ]
                  │
                  ▼ HTTP / REST (JWT Auth)
[ Backend: Node.js + Express.js + Mongoose ]  <───> [ MongoDB: Collections & State Machine ]
                  │
                  ▼ HTTP / JSON
[ AI Service: Python + FastAPI + Pydantic ]   <───> [ LLM Provider / Heuristic Engine ]
```

### Components
1. **Frontend (`frontend/`)**: Modern dark futuristic interface, glassmorphism, responsive 3-column live interview cockpit, real-time timer, difficulty meter, audio waveform visualizer, and Web Speech API (TTS & STT).
2. **Backend API (`backend/`)**: Node.js & Express.js REST API authoritative for interview state machine transitions (`CREATED` → `READY` → `IN_PROGRESS` → `WAITING_FOR_ANSWER` → `EVALUATING` → `SELECTING_NEXT_QUESTION` → `COMPLETED` → `REPORT_GENERATED`), JWT authentication, MongoDB schemas, and audit logging.
3. **AI Service (`ai-service/`)**: Python + FastAPI microservice with Pydantic validation, modular multi-agent pipeline (Resume Analyzer, Job Analyzer, Interview Planner, Interviewer Agent, Evaluator Agent, Report Generator), and configurable LLM client with intelligent fallback heuristics.
4. **Database (MongoDB)**: Scalable document store with schemas for users, resumes, job descriptions, interviews, questions, answers, evaluations, and performance history.

---

## 🚀 Key Features

* **Adaptive Questioning Engine**: Real-time difficulty calibration on a 1–5 scale (Beginner, Basic, Intermediate, Advanced, Expert) adjusting to answer accuracy and technical depth.
* **Resume & JD Alignment**: Extracts candidate projects, tech stacks, and job description skill matrices (Required vs Preferred) to formulate contextual, resume-specific questions.
* **Multi-Factor Evaluation**: Every answer receives structured ratings (0–10) across Accuracy, Relevance, Completeness, Technical Depth, Communication, and Confidence.
* **Authoritative State Machine**: Strict server-side state enforcement preventing race conditions, skipped questions, or unauthorized states.
* **Personalized Improvement Plan**: Generates actionable study roadmaps with targeted topics, action items, and practice questions based on detected weaknesses.
* **Performance Dashboard & Analytics**: Tracks historical interviews, average scores, strongest vs weakest competencies, and visual progression trends.
* **Voice-Ready Architecture**: Built-in Web Speech API text-to-speech for realistic voice interviewer audio and speech-to-text voice dictation for candidate answers.

---

## 🛠️ Tech Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti.
* **Backend**: Node.js, Express.js, Mongoose, JWT, Bcrypt.js, Multer, Helmet, Morgan, Express Rate Limit.
* **AI Service**: Python 3.11+, FastAPI, Uvicorn, Pydantic v2, PyPDF, HTTPX, OpenAI SDK.
* **Database**: MongoDB 7.0+.
* **DevOps**: Docker, Docker Compose, Nginx.
* **Testing**: Jest, Supertest, Pytest, Pytest-Asyncio.

---

## 📂 Project Structure

```
interview-ai/
├── frontend/                     # React + Vite Client
│   ├── src/
│   │   ├── components/           # Navbar, Footer
│   │   ├── context/              # AuthContext
│   │   ├── pages/                # Landing, Login, Register, Dashboard, Resume,
│   │   │                         # JobSetup, InterviewSetup, Interview, Results,
│   │   │                         # History, Profile
│   │   ├── services/             # Axios API Client with interceptors
│   │   ├── utils/                # Web Speech API (TTS/STT)
│   │   ├── App.jsx               # Router & state manager
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── controllers/          # auth, resume, job, interview
│   │   ├── middleware/           # authMiddleware
│   │   ├── models/               # User, Resume, JobDescription, Interview,
│   │   │                         # Question, Answer, Evaluation, PerformanceHistory
│   │   ├── routes/               # Express route endpoints
│   │   ├── services/             # aiClient (Axios bridge to AI service)
│   │   ├── utils/                # logger
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Server startup & DB connection
│   ├── tests/                    # Jest + Supertest end-to-end test suite
│   ├── Dockerfile
│   └── package.json
│
├── ai-service/                   # Python + FastAPI Service
│   ├── app/
│   │   ├── agents/               # resume_analyzer, job_analyzer,
│   │   │                         # interview_planner, interviewer_agent,
│   │   │                         # evaluator_agent, report_generator
│   │   ├── schemas/              # Pydantic request/response models
│   │   ├── services/             # llm_client (Configurable OpenAI/Gemini/Fallback)
│   │   ├── utils/                # pdf_extractor
│   │   ├── config.py             # Settings
│   │   └── main.py               # FastAPI endpoints
│   ├── tests/                    # Pytest agent pipeline tests
│   ├── Dockerfile
│   └── requirements.txt
│
├── docker-compose.yml            # Multi-container orchestration
├── .env.example                  # Environment variable reference
└── README.md
```

---

## ⚙️ Environment Variables

Copy `.env.example` into each service or configure in root:

### AI Service (`ai-service/.env`):
```env
PORT=8000
HOST=0.0.0.0
AI_API_KEY=your_openai_or_groq_key_here  # Optional: falls back gracefully to smart heuristic engine if blank
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

### Backend (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/interview_ai
# Generate with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=
AI_SERVICE_URL=http://127.0.0.1:8000
NODE_ENV=development
```

### Frontend (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🏃 Local Development Quickstart

### Prerequisites
* Node.js v18+ and npm
* Python 3.10+
* MongoDB running on `mongodb://127.0.0.1:27017`

### 1. Start AI Service (Python FastAPI)
```bash
cd interview-ai/ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Start Backend API (Node.js Express)
```bash
cd interview-ai/backend
npm install
npm run dev
# Server will listen on http://localhost:5000
```

### 3. Start Frontend Client (Vite React)
```bash
cd interview-ai/frontend
npm install
npm run dev
# Client will open on http://localhost:5173
```

---

## 🐳 Docker Deployment

First copy `.env.example` to `.env` next to `docker-compose.yml` and set `JWT_SECRET`. Then start the entire stack with one command:

```bash
cd interview-ai
docker compose up --build
```

Ports mapped:
* **Frontend UI**: `http://localhost:3000`
* **Backend API**: `http://localhost:5000`
* **AI Service**: `http://localhost:8000`
* **MongoDB**: `localhost:27017`

---

## 🧪 Testing

### Backend Integration Tests (Jest + Supertest):
```bash
cd interview-ai/backend
npm test
```
*Verifies registration, login, auth guard, resume parsing, job analysis, interview creation, question generation, adaptive scoring, interview completion, and dashboard metrics.*

### AI Service Tests (Pytest):
```bash
cd interview-ai/ai-service
.\venv\Scripts\python -m pytest tests/test_ai_service.py -v -o asyncio_mode=auto
```
*Verifies resume parser, job description skill matrix, interview planner, adaptive question generator, evaluator agent, and final report generator.*

---

## 📡 REST API Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new candidate account | No |
| `POST` | `/api/auth/login` | Login and obtain JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `PUT` | `/api/auth/profile` | Update user settings & skills | Yes |
| `POST` | `/api/resume/upload` | Upload PDF or paste resume text | Yes |
| `GET` | `/api/resume` | Retrieve parsed resume data | Yes |
| `POST` | `/api/jobs/analyze` | Analyze job description & build skill matrix | Yes |
| `GET` | `/api/jobs` | Retrieve user's saved job targets | Yes |
| `POST` | `/api/interviews/create` | Plan & create an adaptive interview session | Yes |
| `POST` | `/api/interviews/:id/start` | Start interview & generate Question 1 | Yes |
| `POST` | `/api/interviews/:id/answer` | Submit answer, evaluate & adapt difficulty | Yes |
| `POST` | `/api/interviews/:id/finish` | Conclude session & generate final report | Yes |
| `GET` | `/api/interviews/:id` | Fetch live interview session & question | Yes |
| `GET` | `/api/interviews/:id/results` | Fetch complete evaluation & study plan | Yes |
| `GET` | `/api/interviews/history` | Retrieve past interview sessions | Yes |
| `GET` | `/api/dashboard` | Aggregated performance metrics & trend | Yes |
| `GET` | `/api/health` | Service and MongoDB health status | No |

---

## 🔒 Security Best Practices
* **Bcrypt Password Hashing**: Passwords salt-hashed (cost factor 10) before persistence.
* **Stateless JWT**: Standard 7-day bearer tokens validated via Express middleware.
* **Helmet & CORS**: Strict HTTP security headers configured.
* **File Upload Constraints**: Multer restricted to PDF/TXT/DOCX with a 10MB file size ceiling.
* **Zero Secret Leakage**: API keys and secrets stored strictly in environment variables.

---

## 💡 Future Enhancements
* **Full-Duplex WebRTC Voice Streaming**: Sub-second latency duplex voice conversation using ElevenLabs & Whisper.
* **Video & Non-Verbal Eye-Contact Analysis**: Browser camera gaze tracking and facial poise feedback.
* **Live Collaborative Code Sandbox**: Monaco editor integration with real-time AST analysis and code execution.
