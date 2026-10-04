const mongoose = require('mongoose');

const performanceHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  score: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    default: 'technical'
  },
  difficulty: {
    type: String,
    default: 'adaptive'
  },
  role: {
    type: String,
    default: 'Software Engineer'
  }
});

module.exports = mongoose.model('PerformanceHistory', performanceHistorySchema);
