/**
 * ============================================================
 * Error Handling Middleware
 * ============================================================
 * 
 * Centralized error handling for the application.
 * Provides custom error classes and middleware for:
 * - Consistent error response format
 * - Error logging
 * - Environment-aware error details
 * - Specific handling for common error types
 * 
 * @module middleware/error
 */

/**
 * Custom Application Error Class
 * Extends the built-in Error with additional properties
 * for HTTP status codes and operational flags
 */
class AppError extends Error {
  /**
   * Create an AppError
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {boolean} isOperational - Whether error is operational (expected) vs programming error
   */
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = isOperational;

    // Captures the stack trace, excluding the constructor call
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error - for request validation failures
 * @extends AppError
 */
class ValidationError extends AppError {
  /**
   * @param {string} message - Error message
   * @param {Array} errors - Array of validation error details
   */
  constructor(message = 'Validation failed', errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

/**
 * Authentication Error - for auth failures
 * @extends AppError
 */
class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
  }
}

/**
 * Authorization Error - for permission failures
 * @extends AppError
 */
class AuthorizationError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 403);
  }
}

/**
 * Not Found Error - for missing resources
 * @extends AppError
 */
class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

/**
 * Conflict Error - for duplicate resources
 * @extends AppError
 */
class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}

/**
 * Rate Limit Error - for too many requests
 * @extends AppError
 */
class RateLimitError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429);
  }
}

/**
 * Async Handler Wrapper
 * Wraps async route handlers to catch errors automatically
 * Eliminates the need for try-catch blocks in every controller
 * 
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 * 
 * @example
 * // Instead of:
 * const handler = async (req, res, next) => {
 *   try {
 *     // ... async code
 *   } catch (error) {
 *     next(error);
 *   }
 * };
 * 
 * // Use:
 * const handler = asyncHandler(async (req, res) => {
 *   // ... async code (errors auto-forwarded to error middleware)
 * });
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle Mongoose CastError (invalid ObjectId)
 * @param {Error} err - Mongoose CastError
 * @returns {AppError} Formatted error
 */
const handleCastError = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

/**
 * Handle Mongoose Duplicate Key Error
 * @param {Error} err - Mongoose duplicate key error
 * @returns {AppError} Formatted error
 */
const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `${field} '${value}' already exists. Please use a different value.`;
  return new ConflictError(message);
};

/**
 * Handle Mongoose Validation Error
 * @param {Error} err - Mongoose validation error
 * @returns {ValidationError} Formatted validation error
 */
const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map(el => ({
    field: el.path,
    message: el.message
  }));
  return new ValidationError('Validation failed', errors);
};

/**
 * Handle JWT Error
 * @returns {AuthenticationError} Formatted auth error
 */
const handleJWTError = () => {
  return new AuthenticationError('Invalid token. Please log in again.');
};

/**
 * Handle JWT Expired Error
 * @returns {AuthenticationError} Formatted auth error
 */
const handleJWTExpiredError = () => {
  return new AuthenticationError('Your token has expired. Please log in again.');
};

/**
 * Send error response in development environment
 * Includes full error details for debugging
 * 
 * @param {Error} err - Error object
 * @param {Response} res - Express response object
 */
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    message: err.message,
    error: err,
    stack: err.stack,
    ...(err.errors && { errors: err.errors })
  });
};

/**
 * Send error response in production environment
 * Only sends operational error details to client
 * Programming errors show generic message
 * 
 * @param {Error} err - Error object
 * @param {Response} res - Express response object
 */
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      ...(err.errors && { errors: err.errors })
    });
  } 
  // Programming or unknown error: don't leak error details
  else {
    // Log error for debugging
    console.error('💥 ERROR:', err);

    res.status(500).json({
      success: false,
      status: 'error',
      message: 'Something went wrong. Please try again later.'
    });
  }
};

/**
 * Global Error Handler Middleware
 * Central error handling for all routes
 * 
 * @param {Error} err - Error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Set default status code and status
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('🔴 Error:', {
      message: err.message,
      stack: err.stack,
      statusCode: err.statusCode
    });
  }

  // Handle specific error types
  let error = { ...err };
  error.message = err.message;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') error = handleCastError(err);
  
  // Mongoose duplicate key
  if (err.code === 11000) error = handleDuplicateKeyError(err);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') error = handleValidationError(err);
  
  // JWT invalid token
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  
  // JWT expired token
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

  // Send appropriate response based on environment
  if (process.env.NODE_ENV === 'production') {
    sendErrorProd(error, res);
  } else {
    sendErrorDev(error, res);
  }
};

/**
 * 404 Not Found Handler
 * Catches requests to undefined routes
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
const notFoundHandler = (req, res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl}`));
};

module.exports = {
  // Error Classes
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  
  // Middleware
  errorHandler,
  notFoundHandler,
  asyncHandler
};
