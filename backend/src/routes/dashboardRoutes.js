const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, interviewController.getDashboard);

module.exports = router;
