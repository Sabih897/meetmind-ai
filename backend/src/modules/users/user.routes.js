const express = require('express');
const { body } = require('express-validator');
const userController = require('./user.controller');
const { protect } = require('../../middlewares/authMiddleware');
const validateRequest = require('../../middlewares/validateRequest');

const router = express.Router();

// Every route below this line requires a valid access token.
router.use(protect);

router.get('/me', userController.getMe);

router.patch(
  '/me',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 60 }).withMessage('Name must be between 2 and 60 characters'),
    body('email')
      .optional()
      .trim()
      .isEmail().withMessage('Please provide a valid email address')
      .normalizeEmail(),
  ],
  validateRequest,
  userController.updateMe
);

module.exports = router;
