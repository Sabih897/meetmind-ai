const { param } = require('express-validator');

const meetingIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid meeting id'),
];

module.exports = { meetingIdParamValidation };
