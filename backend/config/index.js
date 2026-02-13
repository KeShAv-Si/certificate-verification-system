/**
 * ============================================================
 * Configuration Index
 * ============================================================
 * 
 * Central configuration module that validates and exports
 * all application settings. Environment variables are validated
 * on startup to fail fast if required configs are missing.
 * 
 * @module config
 */

const config = require('./config');
const connectDB = require('./database');

module.exports = {
  config,
  connectDB
};
