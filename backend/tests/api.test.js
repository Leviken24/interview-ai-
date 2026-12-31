process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Resume = require('../src/models/Resume');
const JobDescription = require('../src/models/JobDescription');
const { Interview } = require('../src/models/Interview');
const Question = require('../src/models/Question');
const Answer = require('../src/models/Answer');
const Evaluation = require('../src/models/Evaluation');
const PerformanceHistory = require('../src/models/PerformanceHistory');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview_ai_test';

let authToken = '';
let testUserId = '';
let testResumeId = '';
let testJobId = '';
let testInterviewId = '';
let activeQuestion = null;

beforeAll(async () => {
  await mongoose.connect(MONGODB_URI);
  await Promise.all([
    User.deleteMany({ email: /@testinterview\.ai/ }),
    Interview.deleteMany({}),
    Question.deleteMany({}),
    Answer.deleteMany({}),
    Evaluation.deleteMany({}),
    PerformanceHistory.deleteMany({})
  ]);
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('InterviewAI Backend API Comprehensive Test Suite', () => {
  test('1. Health check returns healthy and mongoConnected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.mongoConnected).toBe(true);
  });

  test('2. User Registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sarah Connor',
        email: 'sarah.connor@testinterview.ai',
        password: 'Password123!'
      });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.name).toBe('Sarah Connor');
    authToken = res.body.token;
    testUserId = res.body.user.id;
  });

  test('3. User Login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'sarah.connor@testinterview.ai',
        password: 'Password123!'
      });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('4. Protected route /api/auth/me', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('sarah.connor@testinterview.ai');
  });

  test('5. Reject unauthorized request without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('6. Resume Analysis & Upload', async () => {
    const resumeText = `
    Sarah Connor
    sarah.connor@testinterview.ai
    Skills: Python, TypeScript, React, Node.js, Docker, PostgreSQL, AWS
    Projects:
    - Real-Time Analytics Pipeline: Architected high-throughput ingestion with Kafka and Go.
    Experience:
    - Full Stack Engineer at Cyberdyne: Built scalable cloud microservices.
    Education:
    - B.S. in Computer Science
    `;

    const res = await request(app)
      .post('/api/resume/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ rawText: resumeText, fileName: 'Sarah_Resume.txt' });

    expect(res.status).toBe(200);
    expect(res.body.resume).toBeDefined();
    expect(res.body.resume.parsedData.skills.length).toBeGreaterThan(0);
    testResumeId = res.body.resume._id;
  });

  test('7. Job Description Analysis', async () => {
    const jobText = `
    Senior Full Stack Engineer
    We are seeking a seasoned engineer with deep expertise in TypeScript, React, Node.js, and Distributed Systems.
    Experience with Redis and Docker is preferred.
    Responsibilities:
    - Architect scalable distributed services.
    - Mentor junior developers.
    `;

    const res = await request(app)
      .post('/api/jobs/analyze')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Senior Full Stack Engineer',
        description: jobText,
        domain: 'Distributed Systems'
      });

    expect(res.status).toBe(201);
    expect(res.body.job).toBeDefined();
    expect(res.body.job.parsedData.requiredSkills.length).toBeGreaterThan(0);
    testJobId = res.body.job._id;
  });

  test('8. Create Adaptive Interview with Strategic Plan', async () => {
    const res = await request(app)
      .post('/api/interviews/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        role: 'Senior Full Stack Engineer',
        experienceLevel: 'Senior',
        type: 'technical',
        difficulty: 'adaptive',
        duration: 30,
        resumeId: testResumeId,
        jobId: testJobId,
        selectedTopics: ['System Design', 'Backend Architecture']
      });

    expect(res.status).toBe(201);
    expect(res.body.interview).toBeDefined();
    expect(res.body.interview.status).toBe('READY');
    expect(res.body.interview.plan.sections.length).toBeGreaterThan(0);
    testInterviewId = res.body.interview._id;
  });

  test('9. Start Interview and Receive Question 1', async () => {
    const res = await request(app)
      .post(`/api/interviews/${testInterviewId}/start`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.interview.status).toBe('WAITING_FOR_ANSWER');
    expect(res.body.question).toBeDefined();
    expect(res.body.question.question).toBeDefined();
    activeQuestion = res.body.question;
  });

  test('10. Submit Answer to Question 1 and Adapt Difficulty', async () => {
    const answerText = 'In my previous architecture, I used Redis sorted sets and Lua scripts to implement a sliding window rate limiter, which prevented cache stamps and protected downstream APIs.';
    const res = await request(app)
      .post(`/api/interviews/${testInterviewId}/answer`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ transcript: answerText });

    expect(res.status).toBe(200);
    expect(res.body.lastEvaluation).toBeDefined();
    expect(res.body.lastEvaluation.overall).toBeGreaterThan(0);
    expect(res.body.nextQuestion).toBeDefined();
    expect(res.body.currentQuestionIndex).toBe(1);
    activeQuestion = res.body.nextQuestion;
  });

  test('11. Complete Interview and Generate Final Report', async () => {
    const res = await request(app)
      .post(`/api/interviews/${testInterviewId}/finish`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.finalReport).toBeDefined();
    expect(res.body.finalReport.overall).toBeGreaterThan(0);
    expect(res.body.finalReport.hiringAssessment).toBeDefined();
    expect(res.body.finalReport.studyPlan.length).toBeGreaterThan(0);
  });

  test('12. Fetch Interview Results & Analysis', async () => {
    const res = await request(app)
      .get(`/api/interviews/${testInterviewId}/results`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.evaluation).toBeDefined();
    expect(res.body.answers.length).toBeGreaterThan(0);
  });

  test('13. Fetch Dashboard Analytics with Progression Trend', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.metrics.interviewCount).toBeGreaterThanOrEqual(1);
    expect(res.body.performanceTrend.length).toBeGreaterThanOrEqual(1);
    expect(res.body.strongestTopics).toBeDefined();
    expect(res.body.weakestTopics).toBeDefined();
  });
});
