const fs = require('fs/promises');
const { getModel } = require('./gemini.client');
const ApiError = require('../../utils/ApiError');
const logger = require('../../utils/logger');

/**
 * Audio files can't go through the local text extractors (pdf-parse /
 * mammoth) - only the model itself can turn speech into text. We send
 * the audio as inline base64 data. 
 */
const transcribeAudio = async (filePath, mimetype) => {
  try {
    const buffer = await fs.readFile(filePath);
    const base64Audio = buffer.toString('base64');
    const model = getModel();

    // Use the proxy interface to safely invoke content generation
    const result = await model.generateContent([
      {
        text:
          'Transcribe this audio recording of a meeting verbatim, in plain text. ' +
          'Include speaker labels like "Speaker 1:" if you can distinguish different voices. ' +
          'Do not summarize or add commentary - only output the transcription itself.',
      },
      { inlineData: { mimeType: mimetype, data: base64Audio } },
    ]);

    // FIX: Read 'text' as a static property directly from the SDK response payload
    const text = result.text; 
    if (!text || !text.trim()) {
      throw new ApiError(422, 'The AI could not transcribe any speech from this audio file.');
    }
    return text;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    logger.error(`Gemini audio transcription failed: ${err.message}`);
    throw new ApiError(502, 'AI transcription service failed. Please try again shortly.');
  }
};

/**
 * The structured shape every meeting analysis must conform to. Passed
 * to Gemini as a responseSchema so the model is constrained to emit
 * valid JSON matching this exact shape.
 */
const insightSchema = {
  type: 'object',
  properties: {
    executiveSummary: {
      type: 'string',
      description: 'A 2-4 sentence high-level summary suitable for someone who did not attend.',
    },
    detailedSummary: {
      type: 'string',
      description: 'A thorough multi-paragraph summary covering the full flow of the discussion.',
    },
    keyDiscussionPoints: {
      type: 'array',
      items: { type: 'string' },
    },
    actionItems: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          description: { type: 'string' },
          owner: { type: 'string', description: 'Name mentioned, or "Unassigned" if unclear' },
          deadline: { type: 'string', description: 'Free text deadline if mentioned, else "Not specified"' },
          priority: { type: 'string', format: 'enum', enum: ['low', 'medium', 'high'] },
        },
        required: ['description', 'owner', 'deadline', 'priority'],
      },
    },
    risks: {
      type: 'array',
      items: { type: 'string' },
      description: 'Risks, blockers, or concerns raised during the meeting.',
    },
    nextSteps: {
      type: 'array',
      items: { type: 'string' },
    },
    sentiment: {
      type: 'string',
      format: 'enum',
      enum: ['positive', 'neutral', 'mixed', 'negative'],
    },
  },
  required: [
    'executiveSummary',
    'detailedSummary',
    'keyDiscussionPoints',
    'actionItems',
    'risks',
    'nextSteps',
    'sentiment',
  ],
};

const buildAnalysisPrompt = (transcriptText) => `
You are an expert meeting analyst. Analyze ONLY the meeting transcript provided below.
Do not invent facts, names, or numbers that are not present in the transcript.
If information for a field genuinely isn't in the transcript, use an empty array/string or "Not specified" - never fabricate.

TRANSCRIPT:
"""
${transcriptText}
"""

Produce a structured analysis with an executive summary, a detailed summary, key discussion points, action items (with owner/deadline/priority when stated), risks, next steps, and overall sentiment.
`.trim();

/**
 * Streams the model's raw JSON output chunk-by-chunk via onChunk (for a
 * live "AI is analyzing..." effect in the UI), then returns the fully
 * parsed, schema-validated object once the stream completes.
 */
const generateInsightsStream = async (transcriptText, onChunk) => {
  const model = getModel({
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: insightSchema,
      temperature: 0.3,
    },
  });

  let fullText = '';

  try {
    const streamResult = await model.generateContentStream(buildAnalysisPrompt(transcriptText));

    // FIX: Safely consume the async streaming iterator returned from the proxy model interface
    for await (const chunk of streamResult) {
      const piece = chunk.text; 
      if (piece) {
        fullText += piece;
        if (onChunk) onChunk(piece);
      }
    }
  } catch (err) {
    logger.error(`Gemini insight streaming failed: ${err.message}`);
    throw new ApiError(502, 'AI analysis service failed. Please try again shortly.');
  }

  let parsed;
  try {
    parsed = JSON.parse(fullText);
  } catch (err) {
    logger.error(`Failed to parse Gemini JSON output: ${err.message}`);
    throw new ApiError(502, 'AI returned a malformed response. Please try running analysis again.');
  }

  return parsed;
};

module.exports = { transcribeAudio, generateInsightsStream };
