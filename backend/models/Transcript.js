const mongoose = require('mongoose');

const TimestampWordSchema = new mongoose.Schema(
  {
    word: String,
    start: Number, // seconds
    end: Number,
    confidence: Number,
    speaker: String,
  },
  { _id: false }
);

const TranscriptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Source info
    fileName: { type: String, default: null },
    fileSize: { type: Number, default: null },         // bytes
    mimeType: { type: String, default: null },
    source: {
      type: String,
      enum: ['upload', 'live', 'url'],
      default: 'upload',
    },

    // Core content
    transcript: {
      type: String,
      required: [true, 'Transcript text is required'],
    },
    duration: { type: String, default: '0:00' },       // "MM:SS"
    durationSeconds: { type: Number, default: 0 },

    // AI analysis (generated on demand)
    summary: { type: String, default: null },
    keyPoints: { type: [String], default: [] },
    actionItems: { type: [String], default: [] },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative', null],
      default: null,
    },

    // Metadata
    language: { type: String, default: 'English' },
    languageCode: { type: String, default: 'en' },
    speakers: { type: [String], default: [] },          // detected speaker labels
    wordTimestamps: { type: [TimestampWordSchema], default: [] },

    // Whisper API raw response (for future use)
    whisperData: { type: mongoose.Schema.Types.Mixed, default: null },

    // Flags
    isEdited: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtual: word count ──────────────────────────────────────────────────────
TranscriptSchema.virtual('wordCount').get(function () {
  if (!this.transcript) return 0;
  return this.transcript.trim().split(/\s+/).filter(Boolean).length;
});

// ── Virtual: has AI analysis ─────────────────────────────────────────────────
TranscriptSchema.virtual('hasAiAnalysis').get(function () {
  return !!(this.summary || this.keyPoints?.length);
});

// ── Text search index ────────────────────────────────────────────────────────
TranscriptSchema.index({ transcript: 'text', fileName: 'text' });
TranscriptSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Transcript', TranscriptSchema);
