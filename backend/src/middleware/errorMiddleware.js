const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(`Error processing ${req.method} ${req.url}: ${err.message}`, err.stack);

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return ApiResponse.error(res, `A record with this ${field} already exists`, 409, 'DUPLICATE_KEY');
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(e => ({
      field: e.path,
      issue: e.message
    }));
    return ApiResponse.error(res, 'Validation error', 400, 'VALIDATION_ERROR', details);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.error(res, 'Invalid authentication token', 401, 'INVALID_TOKEN');
  }

  return ApiResponse.error(
    res,
    process.env.NODE_ENV === 'production' ? 'An unexpected server error occurred' : err.message,
    err.statusCode || 500,
    err.errorCode || 'INTERNAL_ERROR'
  );
};

const notFoundHandler = (req, res) => {
  return ApiResponse.error(res, `Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND');
};

module.exports = { errorHandler, notFoundHandler };
