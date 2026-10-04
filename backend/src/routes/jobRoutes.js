const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authMiddleware } = require('../middleware/auth');

router.post('/analyze', authMiddleware, jobController.analyzeJob);
router.get('/', authMiddleware, jobController.getJobs);
router.get('/:id', authMiddleware, jobController.getJobById);

module.exports = router;
