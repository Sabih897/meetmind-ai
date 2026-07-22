/**
 * Standard operational error shape used across the whole API.
 * Any expected failure (bad input, auth failure, not found, etc.)
 * should throw this instead of a plain Error, so the global error
 * handler can format a consistent JSON response.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;
