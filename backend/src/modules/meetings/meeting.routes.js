const express = require('express');
const meetingController = require('./meeting.controller');
const aiController = require('../ai/ai.controller');
const {
  createMeetingValidation,
  meetingIdParamValidation,
  listMeetingsValidation,
} = require('./meeting.validation');
const validateRequest = require('../../middlewares/validateRequest');
const { protect } = require('../../middlewares/authMiddleware');
const { upload } = require('../../middlewares/uploadMiddleware');

const router = express.Router();

// Every meeting route requires authentication.
router.use(protect);

router.get('/stats', meetingController.getDashboardStats);

router.get('/', listMeetingsValidation, validateRequest, meetingController.listMeetings);

router.post(
  '/',
  upload.single('file'), // optional - manual entries send rawText in the body instead
  createMeetingValidation,
  validateRequest,
  meetingController.createMeeting
);

router.get(
  '/:id',
  meetingIdParamValidation,
  validateRequest,
  meetingController.getMeeting
);

router.delete(
  '/:id',
  meetingIdParamValidation,
  validateRequest,
  meetingController.deleteMeeting
);

// Server-Sent Events stream - see ai.controller.js for why this is a
// POST rather than a native EventSource GET.
router.post(
  '/:id/analyze',
  meetingIdParamValidation,
  validateRequest,
  aiController.analyzeMeeting
);

module.exports = router;
