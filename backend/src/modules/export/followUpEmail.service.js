const { getModel } = require('../ai/gemini.client');
const ApiError = require('../../utils/ApiError');
const logger = require('../../utils/logger');

const buildEmailPrompt = (meeting, insight) => `
Draft a concise, professional follow-up email to send to meeting attendees,
based ONLY on the information below. Do not invent names or facts not present here.

Meeting title: ${meeting.title}
Executive summary: ${insight.executiveSummary}
Key discussion points: ${(insight.keyDiscussionPoints || []).join('; ')}
Action items: ${(insight.actionItems || [])
  .map((item) => `${item.description} (Owner: ${item.owner}, Deadline: ${item.deadline})`)
  .join('; ')}
Next steps: ${(insight.nextSteps || []).join('; ')}

Write it with a short subject line on the first line prefixed "Subject: ", then a blank line,
then the email body with a greeting, a brief recap, a bulleted action items list, and a polite closing.
`.trim();

const generateFollowUpEmail = async (meeting, insight) => {
  if (!insight) {
    throw new ApiError(422, 'Run AI analysis on this meeting before generating a follow-up email');
  }

  const model = getModel();

  try {
    const result = await model.generateContent(buildEmailPrompt(meeting, insight));
    return result.response.text();
  } catch (err) {
    logger.error(`Gemini follow-up email generation failed: ${err.message}`);
    throw new ApiError(502, 'AI email drafting failed. Please try again shortly.');
  }
};

module.exports = { generateFollowUpEmail };
