const { body, param, query } = require('express-validator');

const createMeetingValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Meeting title is required')
    .isLength({ max: 150 }).withMessage('Title must be at most 150 characters'),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('meetingDate').optional().isISO8601().withMessage('meetingDate must be a valid date'),
  body('tags').optional().isArray().withMessage('tags must be an array'),
  // For manual entry (no file upload) the raw transcript text is required.
  body('rawText')
    .if((value, { req }) => !req.file)
    .trim()
    .notEmpty()
    .withMessage('Either upload a file or provide rawText for a manual meeting entry')
    .isLength({ min: 20 })
    .withMessage('rawText must be at least 20 characters'),
];

const meetingIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid meeting id'),
];

const listMeetingsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status')
    .optional()
    .isIn(['uploaded', 'extracting', 'ready', 'analyzing', 'completed', 'failed']),
  query('search').optional().trim().isLength({ max: 200 }),
];

module.exports = {
  createMeetingValidation,
  meetingIdParamValidation,
  listMeetingsValidation,
};
