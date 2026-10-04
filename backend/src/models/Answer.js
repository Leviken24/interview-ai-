const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  questionText: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    default: 'General'
  },
  transcript: {
    type: String,
    required: true
  },
  evaluation: {
    accuracy: Number,
    relevance: Number,
    completeness: Number,
    technicalDepth: Number,
    communication: Number,
    confidence: Number,
    overall: Number,
    overallPercentage: Number,
    strengths: [String],
    weaknesses: [String],
    missedConcepts: [String],
    feedback: String,
    detectedClaims: [String],
    recommendedNextAction: String
  },
  score: {
    type: Number,
    required: true,
    default: 0
  },
  difficultyAtTime: {
    type: Number,
    default: 3
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Answer', answerSchema);
