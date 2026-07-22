const express = require('express');
const authController = require('./auth.controller');
const { signupValidation, loginValidation } = require('./auth.validation');
const validateRequest = require('../../middlewares/validateRequest');
const { authRateLimiter } = require('../../middlewares/rateLimiter');

const router = express.Router();

router.post('/signup', authRateLimiter, signupValidation, validateRequest, authController.signup);
router.post('/login', authRateLimiter, loginValidation, validateRequest, authController.login);

// No auth guard on these two: refresh relies solely on the httpOnly
// cookie, and logout must work even with an expired access token.
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;
