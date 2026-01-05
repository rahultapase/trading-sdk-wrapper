/**
 * Centralized Error Handler Middleware
 * 
 * Handles all errors thrown in the application and returns
 * consistent error responses with appropriate HTTP status codes.
 * 
 * Response format:
 * {
 *   "success": false,
 *   "error": {
 *     "code": "ERROR_CODE",
 *     "message": "Human readable message"
 *   }
 * }
 */

const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');
const { logger } = require('./logger');

/**
 * Error handler middleware
 * @param {Error} err - Error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Next middleware function
 */
const errorHandler = (err, req, res, next) => {
  // Log the error
  logger.error('Error occurred:', {
    errorName: err.name,
    errorMessage: err.message,
    errorCode: err.errorCode,
    statusCode: err.statusCode,
    path: req.path,
    method: req.method,
    userId: req.userId,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });

  // Handle validation errors from express-validator
  if (err.name === 'ValidationError' && err.details) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: err.message,
        details: err.details
      }
    });
  }

  // Handle operational errors (custom AppError and its subclasses)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.errorCode,
        message: err.message
      }
    });
  }

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Invalid JSON in request body'
      }
    });
  }

  // Handle unknown errors (programming errors, unexpected issues)
  // In production, don't expose error details
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = process.env.NODE_ENV === 'production'
    ? 'An unexpected error occurred'
    : err.message;

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.errorCode || ERROR_CODES.INTERNAL_ERROR,
      message
    }
  });
};

module.exports = errorHandler;
