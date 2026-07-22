const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { nodeEnv } = require('../config/env');

/**
 * Single place that turns *any* error (ApiError, Mongoose error,
 * JWT error, or an unexpected bug) into a consistent JSON response.
 * Must be registered last, after all routes.
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let error = err;

  // Mongoose duplicate key error (e.g. duplicate email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new ApiError(409, `An account with this ${field} already exists`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    error = new ApiError(422, 'Validation failed', messages);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = new ApiError(400, `Invalid value for ${err.path}`);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new ApiError(401, 'Invalid token');
  }
  if (err.name === 'TokenExpiredError') {
    error = new ApiError(401, 'Token expired');
  }

  // Multer upload errors (file too large, too many files, unexpected field, etc.)
  // These otherwise fall through as generic 500s since they aren't ApiError/Mongoose/JWT errors.
  if (err.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'File is too large. Please upload a smaller file.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field in upload.',
    };
    error = new ApiError(413, messages[err.code] || `File upload error: ${err.message}`);
  }

  if (!(error instanceof ApiError)) {
    error = new ApiError(err.statusCode || 500, err.message || 'Something went wrong', [], err.stack);
  }

  if (error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${error.message}\n${error.stack}`);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors && error.errors.length ? error.errors : undefined,
    stack: nodeEnv === 'development' ? error.stack : undefined,
  });
};

module.exports = errorHandler;
