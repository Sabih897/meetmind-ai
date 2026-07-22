const express = require('express');
const exportController = require('./export.controller');
const { meetingIdParamValidation } = require('./export.validation');
const validateRequest = require('../../middlewares/validateRequest');
const { protect } = require('../../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:id/pdf', meetingIdParamValidation, validateRequest, exportController.exportPdf);
router.get(
  '/:id/follow-up-email',
  meetingIdParamValidation,
  validateRequest,
  exportController.exportFollowUpEmail
);

module.exports = router;
