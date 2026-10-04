const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const os = require('os');
const resumeController = require('../controllers/resumeController');
const { authMiddleware } = require('../middleware/auth');

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pdf' || ext === '.txt' || ext === '.docx') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF or TXT documents are supported.'));
    }
  }
});

router.post('/upload', authMiddleware, upload.single('resume'), resumeController.uploadResume);
router.get('/', authMiddleware, resumeController.getResume);

module.exports = router;
