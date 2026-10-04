const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const { authMiddleware } = require('../middleware/auth');

router.post('/create', authMiddleware, interviewController.createInterview);
router.post('/:id/start', authMiddleware, interviewController.startInterview);
router.post('/:id/answer', authMiddleware, interviewController.submitAnswer);
router.post('/:id/finish', authMiddleware, interviewController.finishInterview);
router.get('/history', authMiddleware, interviewController.getHistory);
router.get('/:id', authMiddleware, interviewController.getInterview);
router.get('/:id/results', authMiddleware, interviewController.getResults);

module.exports = router;
