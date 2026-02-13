/**
 * ============================================================
 * Application Configuration
 * ============================================================
 * 
 * This module handles all environment configuration with:
 * - Validation of required environment variables
 * - Default values for optional settings
 * - Environment-specific configurations
 * 
 * All configuration values are validated at startup.
 * Missing required values will throw an error.
 * 
 * @module config/config
 */

require('dotenv').config();

/**
 * Validates that all required environment variables are present
 * @throws {Error} If any required variable is missing
 */
const validateEnv = () => {
  const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET'
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file or environment configuration.'
    );
  }

  // Warn about insecure JWT secret in production
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.JWT_SECRET === 'your_super_secret_jwt_key_here_change_in_production'
  ) {
    console.warn('⚠️  WARNING: Using default JWT secret in production is insecure!');
  }
};

// Validate environment on module load
validateEnv();

/**
 * Application configuration object
 * @type {Object}
 */
const config = {
  /**
   * Server Configuration
   */
  server: {
    port: parseInt(process.env.PORT, 10) || 5000,
    env: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV !== 'production',
  },

  /**
   * Database Configuration
   * MongoDB connection settings
   */
  database: {
    uri: process.env.MONGODB_URI,
    options: {
      // Mongoose 6+ handles these automatically, but kept for reference
      maxPoolSize: parseInt(process.env.DB_POOL_SIZE, 10) || 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },

  /**
   * JWT Authentication Configuration
   */
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: process.env.JWT_ISSUER || 'certificate-verification-system',
  },

  /**
   * CORS Configuration
   * Allows requests from specified frontend origins
   */
  cors: {
    // Support multiple origins in production (comma-separated)
    origins: process.env.FRONTEND_URL 
      ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
      : ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  },

  /**
   * Rate Limiting Configuration
   * Protects against brute force and DoS attacks
   */
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
    // Stricter limits for authentication endpoints
    auth: {
      windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
      maxRequests: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS, 10) || 5,
    }
  },

  /**
   * File Upload Configuration
   */
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ],
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
  },

  /**
   * Admin Seed Configuration
   * Initial admin user creation
   */
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    name: process.env.ADMIN_NAME || 'System Administrator',
  },

  /**
   * Logging Configuration
   */
  logging: {
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'error' : 'debug'),
    format: process.env.LOG_FORMAT || 'combined',
  },

  /**
   * Application Metadata
   */
  app: {
    name: process.env.APP_NAME || 'Certificate Verification System',
    version: process.env.npm_package_version || '1.0.0',
    apiVersion: 'v1',
  }
};

module.exports = config;
