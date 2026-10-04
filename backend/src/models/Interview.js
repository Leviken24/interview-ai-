const mongoose = require('mongoose');

const INTERVIEW_STATUS = {
  CREATED: 'CREATED',
  READY: 'READY',
  IN_PROGRESS: 'IN_PROGRESS',
  WAITING_FOR_ANSWER: 'WAITING_FOR_ANSWER',
  EVALUATING: 'EVALUATING',
  SELECTING_NEXT_QUESTION: 'SELECTING_NEXT_QUESTION',
  COMPLETED: 'COMPLETED',
  REPORT_GENERATED: 'REPORT_GENERATED'
};

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    required: true,
    default: 'Software Engineer'
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral', 'hr', 'mixed'],
    default: 'technical'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'adaptive'],
    default: 'adaptive'
  },
  currentDifficulty: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  duration: {
    type: Number, // in minutes
    default: 30
  },
  status: {
    type: String,
    enum: Object.values(INTERVIEW_STATUS),
    default: INTERVIEW_STATUS.CREATED
  },
  currentSection: {
    type: String,
    default: 'Introduction'
  },
  currentQuestionIndex: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    default: 8
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume'
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobDescription'
  },
  plan: {
    sections: [{
      name: String,
      duration: Number,
      goal: String,
      topics: [String]
    }],
    priorityTopics: [String],
    focusAreas: [String],
    strategySummary: String
  },
  memory: {
    topicsDiscussed: { type: [String], default: [] },
    weakAreas: { type: [String], default: [] },
    strongAreas: { type: [String], default: [] },
    candidateClaims: { type: [String], default: [] },
    resumeFactsMentioned: { type: [String], default: [] },
    difficultyHistory: { type: [Number], default: [3] }
  },
  currentQuestion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  },
  score: {
    type: Number,
    default: 0
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = {
  Interview: mongoose.model('Interview', interviewSchema),
  INTERVIEW_STATUS
};
