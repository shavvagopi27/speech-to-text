const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/index');
const {
  uploadAndTranscribe,
  saveLiveTranscript,
  getTranscripts,
  getTranscript,
  updateTranscript,
  deleteTranscript,
  summarizeTranscript,
  downloadTranscript,
} = require('../controllers/transcriptController');

// All routes require authentication
router.use(protect);

// Upload & transcribe audio file (multer handles multipart)
router.post('/upload', upload.single('audio'), uploadAndTranscribe);

// Save a live (browser microphone) transcript
router.post('/live', saveLiveTranscript);

// CRUD
router.get('/', getTranscripts);
router.get('/:id', getTranscript);
router.put('/:id', updateTranscript);
router.delete('/:id', deleteTranscript);

// AI & export
router.post('/:id/summarize', summarizeTranscript);
router.get('/:id/download', downloadTranscript);

module.exports = router;
