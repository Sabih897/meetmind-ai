const fs = require('fs/promises');
const Meeting = require('./meeting.model');
const Transcript = require('../transcripts/transcript.model');
const Insight = require('../insights/insight.model');
const Chat = require('../chat/chat.model');
const ApiError = require('../../utils/ApiError');
const logger = require('../../utils/logger');
const { extractText, countWords } = require('./fileParser.service');
const { transcribeAudio } = require('../ai/ai.service');

const MIME_TO_SOURCE_TYPE = {
  'text/plain': 'txt',
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/mp4': 'audio',
  'audio/x-m4a': 'audio',
};

/**
 * Creates a Meeting + its Transcript in one flow. Two entry paths:
 *  - multipart upload (req.file present): extract/transcribe text from the file
 *  - manual entry (rawText in body): user pasted a transcript directly
 * Either way, by the time this resolves the meeting is in 'ready' status,
 * meaning its transcript is available and it's ready for AI analysis.
 */
const createMeeting = async (userId, body, file) => {
  const { title, description, meetingDate, tags } = body;

  let sourceType;
  let rawText;
  let extractionMethod;
  let originalFileName = null;

  try {
    if (file) {
      sourceType = MIME_TO_SOURCE_TYPE[file.mimetype];
      originalFileName = file.originalname;

      if (sourceType === 'audio') {
        rawText = await transcribeAudio(file.path, file.mimetype);
        extractionMethod = 'gemini-audio';
      } else {
        const extracted = await extractText(file.path, file.mimetype);
        rawText = extracted.text;
        extractionMethod = extracted.method;
      }
    } else {
      sourceType = 'manual';
      rawText = body.rawText;
      extractionMethod = 'manual';
    }
  } catch (err) {
    // Clean up the uploaded file if extraction/transcription fails,
    // so failed uploads don't silently pile up on disk.
    if (file) await fs.unlink(file.path).catch(() => {});
    throw err;
  }

  const meeting = await Meeting.create({
    user: userId,
    title,
    description: description || '',
    sourceType,
    originalFileName,
    meetingDate: meetingDate || Date.now(),
    tags: Array.isArray(tags) ? tags : [],
    status: 'ready',
  });

  await Transcript.create({
    meeting: meeting._id,
    rawText,
    wordCount: countWords(rawText),
    extractionMethod,
  });

  // The raw uploaded file itself is no longer needed once its text has
  // been extracted and persisted - keeps disk usage bounded.
  if (file) {
    await fs.unlink(file.path).catch((err) =>
      logger.warn(`Failed to clean up temp upload ${file.path}: ${err.message}`)
    );
  }

  return meeting;
};

const listMeetings = async (userId, { page = 1, limit = 10, status, search }) => {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) filter.$text = { $search: search };

  const skip = (page - 1) * limit;

  const [meetings, total] = await Promise.all([
    Meeting.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Meeting.countDocuments(filter),
  ]);

  return {
    meetings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getMeetingDetail = async (userId, meetingId) => {
  const meeting = await Meeting.findOne({ _id: meetingId, user: userId });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const [transcript, insight] = await Promise.all([
    Transcript.findOne({ meeting: meetingId }),
    Insight.findOne({ meeting: meetingId }),
  ]);

  return { meeting, transcript, insight };
};

const deleteMeeting = async (userId, meetingId) => {
  const meeting = await Meeting.findOne({ _id: meetingId, user: userId });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  await Promise.all([
    Transcript.deleteOne({ meeting: meetingId }),
    Insight.deleteOne({ meeting: meetingId }),
    Chat.deleteOne({ meeting: meetingId }),
    Meeting.deleteOne({ _id: meetingId }),
  ]);
};

const getDashboardStats = async (userId) => {
  const [total, completed, processing, recentMeetings] = await Promise.all([
    Meeting.countDocuments({ user: userId }),
    Meeting.countDocuments({ user: userId, status: 'completed' }),
    Meeting.countDocuments({ user: userId, status: { $in: ['uploaded', 'extracting', 'analyzing'] } }),
    Meeting.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  // Index-friendly count: pull just this user's insights and sum in JS
  // (fine at this scale; move to a real aggregation pipeline if action-item
  // volume per user grows very large).
  const userMeetingIds = await Meeting.find({ user: userId }).distinct('_id');
  const insights = await Insight.find({ meeting: { $in: userMeetingIds } }).select('actionItems');
  const openActionItems = insights.reduce(
    (sum, insight) => sum + insight.actionItems.filter((item) => !item.completed).length,
    0
  );

  return {
    totalMeetings: total,
    completedMeetings: completed,
    processingMeetings: processing,
    openActionItems,
    recentMeetings,
  };
};

module.exports = {
  createMeeting,
  listMeetings,
  getMeetingDetail,
  deleteMeeting,
  getDashboardStats,
};
