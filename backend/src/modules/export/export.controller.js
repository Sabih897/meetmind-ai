const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const ApiError = require('../../utils/ApiError');
const Meeting = require('../meetings/meeting.model');
const Insight = require('../insights/insight.model');
const { streamMeetingReportPdf } = require('./pdfReport.service');
const { generateFollowUpEmail } = require('./followUpEmail.service');

const exportPdf = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.id, user: req.user._id });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const insight = await Insight.findOne({ meeting: meeting._id });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${meeting.title.replace(/[^a-z0-9]/gi, '_')}_report.pdf"`
  );

  streamMeetingReportPdf(res, { meeting, insight });
});

const exportFollowUpEmail = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.id, user: req.user._id });
  if (!meeting) throw new ApiError(404, 'Meeting not found');

  const insight = await Insight.findOne({ meeting: meeting._id });
  const email = await generateFollowUpEmail(meeting, insight);

  return res.status(200).json(new ApiResponse(200, { email }, 'Follow-up email generated successfully'));
});

module.exports = { exportPdf, exportFollowUpEmail };
