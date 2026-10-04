const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    default: ''
  },
  domain: {
    type: String,
    default: ''
  },
  rawText: {
    type: String,
    required: true
  },
  parsedData: {
    title: String,
    requiredSkills: [String],
    preferredSkills: [String],
    technologies: [String],
    responsibilities: [String],
    experienceRequirements: String,
    domain: String,
    interviewTopics: [String],
    skillMatrix: {
      required: [String],
      preferred: [String]
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
