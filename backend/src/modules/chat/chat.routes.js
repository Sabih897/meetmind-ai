const express = require('express');
const chatController = require('./chat.controller');
const { askQuestionValidation, meetingIdParamValidation } = require('./chat.validation');
const validateRequest = require('../../middlewares/validateRequest');
const { protect } = require('../../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:id/messages', meetingIdParamValidation, validateRequest, chatController.getChatHistory);
router.post('/:id/ask', askQuestionValidation, validateRequest, chatController.askQuestion);

module.exports = router;
