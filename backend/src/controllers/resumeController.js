const FormData = require('form-data');
const fs = require('fs');
const Resume = require('../models/Resume');
const User = require('../models/User');
const aiService = require('../services/aiClient');
const logger = require('../utils/logger');

const resumeController = {
  uploadResume: async (req, res) => {
    try {
      let parsedData;
      let rawText = '';
      let fileName = 'resume.txt';

      if (req.file) {
        fileName = req.file.originalname;
        const form = new FormData();
        form.append('file', fs.createReadStream(req.file.path), {
          filename: req.file.originalname,
          contentType: req.file.mimetype
        });

        parsedData = await aiService.analyzeResume(form);
        rawText = parsedData.rawText || '';

        // Clean up temporary file
        fs.unlink(req.file.path, () => {});
      } else if (req.body.rawText) {
        rawText = req.body.rawText;
        fileName = req.body.fileName || 'Pasted Resume';
        parsedData = await aiService.analyzeResumeText(rawText);
      } else {
        return res.status(400).json({ message: 'Please upload a PDF file or provide resume text.' });
      }

      // Upsert user's primary resume
      let resume = await Resume.findOne({ userId: req.user._id });
      if (!resume) {
        resume = new Resume({
          userId: req.user._id,
          fileName,
          rawText,
          parsedData
        });
      } else {
        resume.fileName = fileName;
        resume.rawText = rawText;
        resume.parsedData = parsedData;
      }

      await resume.save();

      // Also update user's skills and name if not set
      if (parsedData.skills && parsedData.skills.length > 0) {
        await User.findByIdAndUpdate(req.user._id, {
          $addToSet: { skills: { $each: parsedData.skills } }
        });
      }

      logger.info('RESUME_PROCESSED', { userId: req.user._id, resumeId: resume._id });

      return res.status(200).json({
        message: 'Resume analyzed and saved successfully',
        resume
      });
    } catch (err) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlink(req.file.path, () => {});
      }
      logger.error('RESUME_UPLOAD_FAILED', err);
      return res.status(500).json({ message: 'Failed to process resume.', error: err.message });
    }
  },

  getResume: async (req, res) => {
    try {
      const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      if (!resume) {
        return res.status(404).json({ message: 'No resume found for this user.' });
      }
      return res.json({ resume });
    } catch (err) {
      return res.status(500).json({ message: 'Failed to retrieve resume.', error: err.message });
    }
  }
};

module.exports = resumeController;
