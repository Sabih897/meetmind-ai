const mongoose = require('mongoose');

/**
 * Sub-document shape for a single action item extracted by the AI.
 * Kept as an embedded array (not its own collection) since action items
 * are always read/written together with their parent summary.
 */
const actionItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    owner: { type: String, default: 'Unassigned' },
    deadline: { type: String, default: null }, // free-text; the AI may say "next Friday" not just a date
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

/**
 * The full structured AI analysis of one meeting. One Summary per
 * Meeting (enforced via unique index), regenerated in place if the
 * user re-runs analysis rather than accumulating duplicates.
 */
const insightSchema = new mongoose.Schema(
  {
    meeting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Meeting',
      required: true,
      unique: true,
      index: true,
    },
    executiveSummary: {
      type: String,
      default: '',
    },
    detailedSummary: {
      type: String,
      default: '',
    },
    keyDiscussionPoints: {
      type: [String],
      default: [],
    },
    actionItems: {
      type: [actionItemSchema],
      default: [],
    },
    risks: {
      type: [String],
      default: [],
    },
    nextSteps: {
      type: [String],
      default: [],
    },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'mixed', 'negative', null],
      default: null,
    },
    modelUsed: {
      type: String,
      default: null,
    },
    promptVersion: {
      type: String,
      default: 'v1',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Insight', insightSchema);
