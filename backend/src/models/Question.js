const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true
  },
  questionIndex: {
    type: Number,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    default: 'General'
  },
  category: {
    type: String,
    default: 'Technical'
  },
  difficulty: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  expectedConcepts: [{
    type: String
  }],
  followUpPossible: {
    type: Boolean,
    default: true
  },
  isResumeSpecific: {
    type: Boolean,
    default: false
  },
  contextRationale: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', questionSchema);
