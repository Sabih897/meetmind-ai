const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  msFromExpiry,
  refreshTokenExpiry,
} = require('../../utils/jwt');

// Refresh tokens are only ever stored as a SHA-256 hash, never raw.
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/**
 * Issues a new access/refresh token pair for a user and persists the
 * refresh token's hash (not the token itself) on the user document,
 * so it can be looked up and revoked later (rotation / logout).
 */
const issueTokens = async (user, userAgent) => {
  const payload = { id: user._id.toString() };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + msFromExpiry(refreshTokenExpiry));

  user.refreshTokens = user.refreshTokens || [];
  user.refreshTokens.push({ tokenHash, expiresAt, userAgent });
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const signup = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  return user;
};

const login = async ({ email, password }, userAgent) => {
  // password has select:false on the schema, so it must be explicitly requested
  const user = await User.findOne({ email }).select('+password +refreshTokens');

  // Deliberately vague message: never reveal whether the email or the
  // password was the one that was wrong.
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = await issueTokens(user, userAgent);
  return { user, ...tokens };
};

/**
 * Refresh token rotation: every time a refresh token is used, it is
 * invalidated and replaced with a brand new one. If a stolen/old
 * refresh token is ever replayed after the real one has already been
 * rotated, it will simply no longer match anything in the DB.
 */
const refresh = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token, please log in again');
  }

  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  const incomingHash = hashToken(incomingRefreshToken);
  const storedToken = user.refreshTokens.find((rt) => rt.tokenHash === incomingHash);

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new ApiError(401, 'Refresh token not recognized, please log in again');
  }

  // Remove the used token (rotation), then issue a fresh pair.
  user.refreshTokens = user.refreshTokens.filter((rt) => rt.tokenHash !== incomingHash);

  const tokens = await issueTokens(user, storedToken.userAgent);
  return { user, ...tokens };
};

/**
 * Logout only needs the refresh token cookie - it intentionally does
 * NOT require a valid (non-expired) access token, so a user can still
 * log out / clear their session even if their access token already expired.
 */
const logout = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) return;

  const decoded = jwt.decode(incomingRefreshToken);
  if (!decoded?.id) return;

  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user) return;

  const incomingHash = hashToken(incomingRefreshToken);
  user.refreshTokens = user.refreshTokens.filter((rt) => rt.tokenHash !== incomingHash);
  await user.save({ validateBeforeSave: false });
};

module.exports = { signup, login, refresh, logout };
