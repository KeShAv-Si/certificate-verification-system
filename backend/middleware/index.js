/**
 * ============================================================
 * Middleware Index
 * ============================================================
 * 
 * Central export for all middleware modules.
 * 
 * Middleware Categories:
 * - Auth: JWT authentication and role-based authorization
 * - Validation: Request body validation using express-validator
 * - Rate Limiting: Protects against brute force and DoS
 * - Upload: File upload handling with Multer
 * - Error: Centralized error handling
 * 
 * @module middleware
 */

const { authenticate, authorize, optionalAuth } = require('./auth.middleware');
const { 
  loginValidation, 
  registerValidation, 
  certificateValidation, 
  certificateIdValidation 
} = require('./validation.middleware');
const { 
  apiLimiter, 
  authLimiter, 
  searchLimiter, 
  uploadLimiter 
} = require('./rateLimit.middleware');
const { handleExcelUpload } = require('./upload.middleware');
const {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  errorHandler,
  notFoundHandler,
  asyncHandler
} = require('./error.middleware');

module.exports = {
  // Auth middleware
  authenticate,
  authorize,
  optionalAuth,
  
  // Validation middleware
  loginValidation,
  registerValidation,
  certificateValidation,
  certificateIdValidation,
  
  // Rate limiting middleware
  apiLimiter,
  authLimiter,
  searchLimiter,
  uploadLimiter,
  
  // File upload middleware
  handleExcelUpload,
  
  // Error classes
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  
  // Error handlers
  errorHandler,
  notFoundHandler,
  asyncHandler
};
