const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const meetingService = require('./meeting.service');

const createMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.createMeeting(req.user._id, req.body, req.file);
  return res
    .status(201)
    .json(new ApiResponse(201, { meeting }, 'Meeting created successfully'));
});

const listMeetings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, search } = req.query;
  const result = await meetingService.listMeetings(req.user._id, { page, limit, status, search });
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Meetings fetched successfully'));
});

const getMeeting = asyncHandler(async (req, res) => {
  const result = await meetingService.getMeetingDetail(req.user._id, req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Meeting fetched successfully'));
});

const deleteMeeting = asyncHandler(async (req, res) => {
  await meetingService.deleteMeeting(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, null, 'Meeting deleted successfully'));
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await meetingService.getDashboardStats(req.user._id);
  return res.status(200).json(new ApiResponse(200, stats, 'Dashboard stats fetched successfully'));
});

module.exports = { createMeeting, listMeetings, getMeeting, deleteMeeting, getDashboardStats };
