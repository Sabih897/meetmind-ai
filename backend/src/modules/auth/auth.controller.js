const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const authService = require('./auth.service');
const { nodeEnv } = require('../../config/env');
const { msFromExpiry, refreshTokenExpiry } = require('../../utils/jwt');

/**
 * Refresh token is delivered as an httpOnly cookie, never in the JSON
 * body - client-side JS can't read it, which limits the damage an XSS
 * bug could do (it could still call the API, but couldn't exfiltrate
 * the long-lived token itself).
 */
const cookieOptions = {
  httpOnly: true,
  secure: nodeEnv === 'production', // HTTPS only in production
  sameSite: 'strict',
  path: '/api/v1/auth', // only sent to auth endpoints (login/refresh/logout)
  maxAge: msFromExpiry(refreshTokenExpiry),
};

const signup = asyncHandler(async (req, res) => {
  const user = await authService.signup(req.body);
  return res
    .status(201)
    .json(new ApiResponse(201, { user }, 'Account created successfully. Please log in.'));
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(
    req.body,
    req.headers['user-agent']
  );

  res.cookie('refreshToken', refreshToken, cookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, 'Logged in successfully'));
});

const refresh = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;
  const { user, accessToken, refreshToken } = await authService.refresh(incomingRefreshToken);

  res.cookie('refreshToken', refreshToken, cookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, 'Token refreshed successfully'));
});

const logout = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;
  await authService.logout(incomingRefreshToken);

  res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined });

  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

module.exports = { signup, login, refresh, logout };
