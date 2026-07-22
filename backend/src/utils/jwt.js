const jwt = require('jsonwebtoken');
const {
  accessTokenSecret,
  accessTokenExpiry,
  refreshTokenSecret,
  refreshTokenExpiry,
} = require('../config/env');

const generateAccessToken = (payload) =>
  jwt.sign(payload, accessTokenSecret, { expiresIn: accessTokenExpiry });

const generateRefreshToken = (payload) =>
  jwt.sign(payload, refreshTokenSecret, { expiresIn: refreshTokenExpiry });

const verifyAccessToken = (token) => jwt.verify(token, accessTokenSecret);

const verifyRefreshToken = (token) => jwt.verify(token, refreshTokenSecret);

/**
 * Converts a jwt-style expiry string ('15m', '7d', '1h') into milliseconds,
 * used for setting the matching cookie maxAge.
 */
const msFromExpiry = (expiry) => {
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // sane default: 7 days
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return value * multipliers[unit];
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  msFromExpiry,
  refreshTokenExpiry,
};
