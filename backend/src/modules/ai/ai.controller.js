const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const Meeting = require('../meetings/meeting.model');
const Transcript = require('../transcripts/transcript.model');
const Insight = require('../insights/insight.model');
const aiService = require('./ai.service');
const { geminiModel } = require('../../config/env');
const logger = require('../../utils/logger');

/**
 * Streams the AI analysis of a meeting as Server-Sent Events.
 *
 * Note: this is triggered via a POST fetch() call from the frontend
 * (not the native EventSource API), because EventSource can't attach
 * an Authorization header. The frontend reads the streaming response
 * body with a ReadableStream reader instead - see frontend ai.stream
 * hook for the corresponding client.
 *
 * Events emitted:
 *  - "chunk": { text }  - a raw fragment of the JSON being generated, for a live typing effect
 *  - "done":  { insight } - the final, fully parsed and persisted structured insight
 *  - "error": { message } - analysis failed; meeting.status is set to 'failed'
 */
const analyzeMeeting = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const meeting = await Meeting.findOne({ _id: id, user: req.user._id });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const transcript = await Transcript.findOne({ meeting: id });
  if (!transcript) {
    throw new ApiError(422, 'This meeting has no transcript to analyze yet');
  }

  meeting.status = 'analyzing';
  await meeting.save();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // tell reverse proxies (nginx/ALB) not to buffer the stream
  });
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  let clientDisconnected = false;
  req.on('close', () => {
    clientDisconnected = true;
  });

  try {
    const insightData = await aiService.generateInsightsStream(transcript.rawText, (chunkText) => {
      if (!clientDisconnected) sendEvent('chunk', { text: chunkText });
    });

    const insight = await Insight.findOneAndUpdate(
      { meeting: id },
      { $set: { ...insightData, meeting: id, modelUsed: geminiModel } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    meeting.status = 'completed';
    meeting.errorMessage = null;
    await meeting.save();

    if (!clientDisconnected) {
      sendEvent('done', { insight });
      res.end();
    }
  } catch (err) {
    meeting.status = 'failed';
    meeting.errorMessage = err.message || 'Analysis failed';
    await meeting.save();

    logger.error(`Meeting analysis failed for ${id}: ${err.message}`);

    if (!clientDisconnected) {
      sendEvent('error', { message: err.message || 'Analysis failed. Please try again.' });
      res.end();
    }
  }
});

module.exports = { analyzeMeeting };
