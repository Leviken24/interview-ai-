const JobDescription = require('../models/JobDescription');
const aiService = require('../services/aiClient');
const logger = require('../utils/logger');

const jobController = {
  analyzeJob: async (req, res) => {
    try {
      const { title, company, description, domain } = req.body;
      if (!description || !description.trim()) {
        return res.status(400).json({ message: 'Job description text is required.' });
      }

      const parsedData = await aiService.analyzeJob({
        title: title || 'Software Engineer',
        description,
        domain: domain || ''
      });

      const jobDoc = new JobDescription({
        userId: req.user._id,
        title: title || parsedData.title || 'Software Engineer',
        company: company || '',
        domain: domain || parsedData.domain || '',
        rawText: description,
        parsedData
      });

      await jobDoc.save();
      logger.info('JOB_DESCRIPTION_ANALYZED', { userId: req.user._id, jobId: jobDoc._id });

      return res.status(201).json({
        message: 'Job description analyzed and saved successfully',
        job: jobDoc
      });
    } catch (err) {
      logger.error('JOB_ANALYSIS_FAILED', err);
      return res.status(500).json({ message: 'Failed to analyze job description.', error: err.message });
    }
  },

  getJobs: async (req, res) => {
    try {
      const jobs = await JobDescription.find({ userId: req.user._id }).sort({ createdAt: -1 });
      return res.json({ jobs });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve job descriptions.', error: err.message });
    }
  },

  getJobById: async (req, res) => {
    try {
      const job = await JobDescription.findOne({ _id: req.params.id, userId: req.user._id });
      if (!job) {
        return res.status(404).json({ message: 'Job description not found.' });
      }
      return res.json({ job });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve job description.', error: err.message });
    }
  }
};

module.exports = jobController;
