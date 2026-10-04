const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  overall: {
    type: Number,
    required: true
  },
  technical: {
    type: Number,
    default: 0
  },
  problemSolving: {
    type: Number,
    default: 0
  },
  communication: {
    type: Number,
    default: 0
  },
  confidence: {
    type: Number,
    default: 0
  },
  projectKnowledge: {
    type: Number,
    default: 0
  },
  behavioralPerformance: {
    type: Number,
    default: 0
  },
  jobRelevance: {
    type: Number,
    default: 0
  },
  hiringAssessment: {
    type: String,
    enum: ['Strong Hire', 'Hire', 'Borderline', 'Needs Improvement'],
    default: 'Borderline'
  },
  strengths: [{
    type: String
  }],
  weaknesses: [{
    type: String
  }],
  missedConcepts: [{
    type: String
  }],
  recommendations: [{
    type: String
  }],
  studyPlan: [{
    topic: String,
    score: Number,
    recommendations: [String],
    practiceQuestions: [String]
  }],
  summary: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
