const axios = require('axios');
const logger = require('../utils/logger');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

const client = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json'
  }
});

const aiService = {
  analyzeResume: async (formData) => {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/ai/analyze-resume`, formData, {
        headers: {
          ...formData.getHeaders?.(),
          'Content-Type': 'multipart/form-data'
        },
        timeout: 40000
      });
      return response.data;
    } catch (err) {
      logger.error('AI_RESUME_ANALYSIS_FAILED', err);
      throw new Error(`AI resume analysis failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  analyzeResumeText: async (rawText) => {
    try {
      const response = await client.post('/ai/analyze-resume-text', { rawText });
      return response.data;
    } catch (err) {
      logger.error('AI_RESUME_TEXT_ANALYSIS_FAILED', err);
      throw new Error(`AI resume text analysis failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  analyzeJob: async (jobData) => {
    try {
      const response = await client.post('/ai/analyze-job', jobData);
      return response.data;
    } catch (err) {
      logger.error('AI_JOB_ANALYSIS_FAILED', err);
      throw new Error(`AI job analysis failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  createInterviewPlan: async (planData) => {
    try {
      const response = await client.post('/ai/create-interview-plan', planData);
      return response.data;
    } catch (err) {
      logger.error('AI_PLAN_CREATION_FAILED', err);
      throw new Error(`AI interview plan creation failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  generateQuestion: async (questionParams) => {
    try {
      const response = await client.post('/ai/generate-question', questionParams);
      return response.data;
    } catch (err) {
      logger.error('AI_QUESTION_GENERATION_FAILED', err);
      throw new Error(`AI question generation failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  evaluateAnswer: async (evalParams) => {
    try {
      const response = await client.post('/ai/evaluate-answer', evalParams);
      return response.data;
    } catch (err) {
      logger.error('AI_ANSWER_EVALUATION_FAILED', err);
      throw new Error(`AI answer evaluation failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  generateFollowup: async (followupParams) => {
    try {
      const response = await client.post('/ai/generate-followup', followupParams);
      return response.data;
    } catch (err) {
      logger.error('AI_FOLLOWUP_GENERATION_FAILED', err);
      throw new Error(`AI follow-up generation failed: ${err.response?.data?.detail || err.message}`);
    }
  },

  generateReport: async (reportParams) => {
    try {
      const response = await client.post('/ai/generate-report', reportParams);
      return response.data;
    } catch (err) {
      logger.error('AI_REPORT_GENERATION_FAILED', err);
      throw new Error(`AI report generation failed: ${err.response?.data?.detail || err.message}`);
    }
  }
};

module.exports = aiService;
