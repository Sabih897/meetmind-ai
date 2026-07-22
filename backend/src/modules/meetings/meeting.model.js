const mongoose = require('mongoose');

/**
 * A Meeting is the parent record a user creates. The actual transcript
 * text lives in a separate Transcript document (see transcript.model.js)
 * so that large text blobs don't bloat every query that just needs
 * meeting metadata (e.g. the dashboard's "recent meetings" list).
 */
const meetingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    sourceType: {
      type: String,
      enum: ['txt', 'pdf', 'docx', 'audio', 'manual'],
      required: true,
    },
    originalFileName: {
      type: String,
      default: null,
    },
    meetingDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      // uploaded -> extracting -> ready -> analyzing -> completed -> failed
      type: String,
      enum: ['uploaded', 'extracting', 'ready', 'analyzing', 'completed', 'failed'],
      default: 'uploaded',
      index: true,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

meetingSchema.index({ title: 'text', description: 'text', tags: 'text' });
meetingSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Meeting', meetingSchema);
