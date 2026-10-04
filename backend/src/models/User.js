const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  targetRole: {
    type: String,
    default: 'Software Engineer'
  },
  experienceLevel: {
    type: String,
    default: 'Mid-Level'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
