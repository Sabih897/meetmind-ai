const rateLimit = require('express-rate-limit');

/**
 * Applied to signup/login only. Slows down brute-force / credential
 * stuffing attempts without affecting normal read traffic elsewhere.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts from this IP, please try again in 15 minutes.',
  },
});

module.exports = { authRateLimiter };
