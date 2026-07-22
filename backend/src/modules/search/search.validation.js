const { query } = require('express-validator');

const searchValidation = [
  query('q')
    .trim()
    .notEmpty().withMessage('A search query "q" is required')
    .isLength({ min: 1, max: 200 }),
  query('type')
    .optional()
    .isIn(['all', 'meetings', 'transcripts', 'actionItems'])
    .withMessage('type must be one of: all, meetings, transcripts, actionItems'),
];

module.exports = { searchValidation };
