const Transcript = require('../models/Transcript');
const { cleanupFile } = require('../middleware/index');
const {
  transcribeWithWhisper,
  analyzeWithClaude,
  generateTxt,
  generatePdf,
  generateDocx,
  capitalizeLanguage,
} = require('../services/ai');

// ── POST /api/transcripts/upload ──────────────────────────────────────────────
const uploadAndTranscribe = async (req, res, next) => {
  const filePath = req.file?.path;
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file uploaded.' });
    }

    // Check usage limits
    if (!req.user.hasUsageLeft()) {
      cleanupFile(filePath);
      return res.status(403).json({
        success: false,
        message: `Monthly usage limit reached (${req.user.getUsageLimit()} min). Please upgrade your plan.`,
        upgradeRequired: true,
      });
    }

    // Transcribe via Whisper
    const whisperResult = await transcribeWithWhisper(filePath, {
      language: req.body.language || undefined,
    });

    // Save to DB
    const transcript = await Transcript.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      source: 'upload',
      transcript: whisperResult.transcript,
      duration: whisperResult.duration,
      durationSeconds: whisperResult.durationSeconds,
      language: capitalizeLanguage(whisperResult.language),
      languageCode: whisperResult.language,
      wordTimestamps: whisperResult.words,
      whisperData: whisperResult.segments,
    });

    // Update usage minutes
    req.user.usageMinutes += Math.ceil(whisperResult.durationSeconds / 60);
    await req.user.save({ validateBeforeSave: false });

    // Clean up temp file
    cleanupFile(filePath);

    res.status(201).json({ success: true, transcript });
  } catch (err) {
    cleanupFile(filePath);
    next(err);
  }
};

// ── POST /api/transcripts/live ────────────────────────────────────────────────
const saveLiveTranscript = async (req, res, next) => {
  try {
    const { transcript, duration } = req.body;

    if (!transcript?.trim()) {
      return res.status(400).json({ success: false, message: 'Transcript text is required.' });
    }

    const saved = await Transcript.create({
      userId: req.user.id,
      source: 'live',
      fileName: null,
      transcript: transcript.trim(),
      duration: duration || '0:00',
      language: 'English',
    });

    res.status(201).json({ success: true, transcript: saved });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/transcripts ──────────────────────────────────────────────────────
const getTranscripts = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const query = { userId: req.user.id };

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transcripts, total] = await Promise.all([
      Transcript.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-wordTimestamps -whisperData'),
      Transcript.countDocuments(query),
    ]);

    res.json({
      success: true,
      transcripts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/transcripts/:id ──────────────────────────────────────────────────
const getTranscript = async (req, res, next) => {
  try {
    const transcript = await Transcript.findOne({ _id: req.params.id, userId: req.user.id });

    if (!transcript) {
      return res.status(404).json({ success: false, message: 'Transcript not found.' });
    }

    res.json({ success: true, transcript });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/transcripts/:id ──────────────────────────────────────────────────
const updateTranscript = async (req, res, next) => {
  try {
    const { transcript: text, fileName } = req.body;
    const updates = { isEdited: true };
    if (text !== undefined) updates.transcript = text;
    if (fileName !== undefined) updates.fileName = fileName;

    const transcript = await Transcript.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!transcript) {
      return res.status(404).json({ success: false, message: 'Transcript not found.' });
    }

    res.json({ success: true, transcript });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/transcripts/:id ───────────────────────────────────────────────
const deleteTranscript = async (req, res, next) => {
  try {
    const transcript = await Transcript.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!transcript) {
      return res.status(404).json({ success: false, message: 'Transcript not found.' });
    }

    res.json({ success: true, message: 'Transcript deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/transcripts/:id/summarize ──────────────────────────────────────
const summarizeTranscript = async (req, res, next) => {
  try {
    const transcript = await Transcript.findOne({ _id: req.params.id, userId: req.user.id });

    if (!transcript) {
      return res.status(404).json({ success: false, message: 'Transcript not found.' });
    }

    const aiAnalysis = await analyzeWithClaude(transcript.transcript);

    // Save AI results back to the transcript
    transcript.summary = aiAnalysis.summary;
    transcript.keyPoints = aiAnalysis.keyPoints || [];
    transcript.actionItems = aiAnalysis.actionItems || [];
    transcript.sentiment = aiAnalysis.sentiment;
    if (aiAnalysis.language) transcript.language = aiAnalysis.language;
    await transcript.save();

    res.json({ success: true, aiAnalysis, transcript });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/transcripts/:id/download ────────────────────────────────────────
const downloadTranscript = async (req, res, next) => {
  try {
    const transcript = await Transcript.findOne({ _id: req.params.id, userId: req.user.id });

    if (!transcript) {
      return res.status(404).json({ success: false, message: 'Transcript not found.' });
    }

    const format = req.query.format || 'txt';
    const baseName = (transcript.fileName?.replace(/\.[^.]+$/, '') || 'transcript').replace(/\s+/g, '_');

    switch (format) {
      case 'txt': {
        const content = generateTxt(transcript.transcript);
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Disposition', `attachment; filename="${baseName}.txt"`);
        return res.send(content);
      }
      case 'pdf': {
        const buffer = await generatePdf(transcript.transcript, transcript.fileName || 'Transcript');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${baseName}.pdf"`);
        return res.send(buffer);
      }
      case 'docx': {
        const buffer = await generateDocx(transcript.transcript, transcript.fileName || 'Transcript');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', `attachment; filename="${baseName}.docx"`);
        return res.send(buffer);
      }
      default:
        return res.status(400).json({ success: false, message: 'Invalid format. Use txt, pdf, or docx.' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadAndTranscribe,
  saveLiveTranscript,
  getTranscripts,
  getTranscript,
  updateTranscript,
  deleteTranscript,
  summarizeTranscript,
  downloadTranscript,
};
