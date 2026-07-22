const { body, param } = require('express-validator');

const meetingIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid meeting id'),
];

const askQuestionValidation = [
  param('id').isMongoId().withMessage('Invalid meeting id'),
  body('question')
    .trim()
    .notEmpty().withMessage('A question is required')
    .isLength({ max: 1000 }).withMessage('Question must be at most 1000 characters'),
];

module.exports = { meetingIdParamValidation, askQuestionValidation };
