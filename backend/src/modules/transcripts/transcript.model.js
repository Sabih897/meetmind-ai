const mongoose = require('mongoose');

/**
 * Holds the extracted plain-text content of a meeting's source file.
 * Kept separate from Meeting so large text blobs never get pulled back
 * on list/dashboard queries - only when a specific meeting is opened.
 */
const transcriptSchema = new mongoose.Schema(
  {
    meeting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Meeting',
      required: true,
      unique: true,
      index: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    language: {
      type: String,
      default: 'en',
    },
    extractionMethod: {
      type: String,
      enum: ['txt-direct', 'pdf-parse', 'docx-mammoth', 'gemini-audio', 'manual'],
      required: true,
    },
  },
  { timestamps: true }
);

transcriptSchema.index({ rawText: 'text' });

module.exports = mongoose.model('Transcript', transcriptSchema);
