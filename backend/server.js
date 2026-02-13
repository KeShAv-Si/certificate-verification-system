/**
 * ============================================================
 * Certificate Verification System - Main Server
 * ============================================================
 * 
 * Entry point for the Express.js backend server.
 * 
 * Architecture Overview:
 * ├── config/          - Application configuration
 * ├── models/          - Mongoose schemas (Data Layer)
 * ├── services/        - Business logic (Service Layer)
 * ├── controllers/     - Request handlers (Controller Layer)
 * ├── routes/          - API route definitions
 * ├── middleware/      - Express middleware
 * └── utils/           - Helper functions and utilities
 * 
 * @module server
 */

// ============================================================
// Module Dependencies
// ============================================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

// Local modules
const { config, connectDB } = require('./config');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');

// ============================================================
// Express App Initialization
// ============================================================

const app = express();

// Connect to MongoDB
connectDB();

// ============================================================
// Security Middleware
// ============================================================

/**
 * Helmet: Sets various HTTP headers for security
 */
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: config.server.isProduction ? undefined : false
}));

/**
 * CORS: Cross-Origin Resource Sharing
 */
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (config.cors.origins.includes(origin)) {
      callback(null, true);
    } else if (!config.server.isProduction) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: config.cors.credentials,
  methods: config.cors.methods,
  allowedHeaders: config.cors.allowedHeaders
}));

// ============================================================
// Body Parsing Middleware
// ============================================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================================
// Static Files
// ============================================================

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================================
// API Routes
// ============================================================

/**
 * Health Check Endpoint - Used by deployment platforms
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Certificate Verification System API is running',
    environment: config.server.env,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * API Info Endpoint
 */
app.get('/api', (req, res) => {
  res.json({
    name: config.app.name,
    version: config.app.version,
    apiVersion: config.app.apiVersion
  });
});

// Mount all API routes
app.use('/api', routes);

// ============================================================
// Error Handling
// ============================================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================================
// Server Startup
// ============================================================

const PORT = config.server.port;

const server = app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════');
  console.log('   Certificate Verification System - Backend Server');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`   🚀 Server running on port ${PORT}`);
  console.log(`   📊 Environment: ${config.server.env}`);
  console.log(`   🔗 API URL: http://localhost:${PORT}/api`);
  console.log(`   ❤️  Health Check: http://localhost:${PORT}/api/health`);
  console.log('═══════════════════════════════════════════════════════');
});

// ============================================================
// Graceful Shutdown
// ============================================================

const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('Forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err);
  server.close(() => process.exit(1));
});

module.exports = app;
