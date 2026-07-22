require('dotenv').config();

/**
 * Central place for all environment configuration.
 * Throws early (fail-fast) if a required secret is missing in production,
 * instead of failing later with a confusing JWT error.
 */
const required = (key, fallbackForDev) => {
  const value = process.env[key];
  if (!value) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return fallbackForDev;
  }
  return value;
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,

  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/meetmind',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  accessTokenSecret: required('ACCESS_TOKEN_SECRET', 'dev_access_secret_change_me'),
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',

  refreshTokenSecret: required('REFRESH_TOKEN_SECRET', 'dev_refresh_secret_change_me'),
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',

  geminiApiKey: required('GEMINI_API_KEY', ''),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',

  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 25),
  allowedUploadTypes: (
    process.env.ALLOWED_UPLOAD_TYPES ||
    'text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,audio/mpeg,audio/wav,audio/mp4,audio/x-m4a'
  ).split(','),
};
