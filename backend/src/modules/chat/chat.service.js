const Chat = require('./chat.model');
const Meeting = require('../meetings/meeting.model');
const Transcript = require('../transcripts/transcript.model');
const ApiError = require('../../utils/ApiError');
const { getModel } = require('../ai/gemini.client');
const logger = require('../../utils/logger');

const MAX_HISTORY_MESSAGES = 20; // keep prompt size bounded on very long chat threads

/**
 * Strictly grounds the answer in the meeting transcript: the system
 * instructions explicitly forbid the model from using outside
 * knowledge, and require it to say so if the transcript doesn't cover
 * the question - this is the core anti-hallucination guardrail for
 * this feature.
 */
const buildGroundedPrompt = (transcriptText, history, question) => {
  const historyText = history
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  return `
You are a meeting assistant. Answer the user's question using ONLY the information
in the meeting transcript below. Do not use any outside knowledge and do not make
assumptions beyond what is stated. If the transcript does not contain the answer,
say clearly that the meeting transcript doesn't cover that, rather than guessing.

MEETING TRANSCRIPT:
"""
${transcriptText}
"""

${historyText ? `PRIOR CONVERSATION:\n${historyText}\n` : ''}
USER QUESTION: ${question}

Answer concisely and directly, citing specific points from the transcript where relevant.
`.trim();
};

const getOrCreateChat = async (meetingId, userId) => {
  let chat = await Chat.findOne({ meeting: meetingId });
  if (!chat) {
    chat = await Chat.create({ meeting: meetingId, user: userId, messages: [] });
  }
  return chat;
};

const askQuestion = async (userId, meetingId, question) => {
  const meeting = await Meeting.findOne({ _id: meetingId, user: userId });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const transcript = await Transcript.findOne({ meeting: meetingId });
  if (!transcript) {
    throw new ApiError(422, 'This meeting has no transcript to chat about yet');
  }

  const chat = await getOrCreateChat(meetingId, userId);
  const recentHistory = chat.messages.slice(-MAX_HISTORY_MESSAGES);

  const model = getModel();
  let answer;

  try {
    const result = await model.generateContent(
      buildGroundedPrompt(transcript.rawText, recentHistory, question)
    );
    // FIX: Read 'text' as a static property directly from the custom wrapper's returned payload
    answer = result.text;
  } catch (err) {
    logger.error(`Gemini chat request failed: ${err.message}`);
    throw new ApiError(502, 'AI chat service failed. Please try again shortly.');
  }

  chat.messages.push({ role: 'user', content: question });
  chat.messages.push({ role: 'assistant', content: answer });
  await chat.save();

  return { answer, messages: chat.messages };
};

const getChatHistory = async (userId, meetingId) => {
  const meeting = await Meeting.findOne({ _id: meetingId, user: userId });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const chat = await Chat.findOne({ meeting: meetingId });
  return chat ? chat.messages : [];
};

module.exports = { askQuestion, getChatHistory };
