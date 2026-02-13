/**
 * ============================================================
 * Services Layer - Index
 * ============================================================
 * 
 * The services layer contains the business logic of the application.
 * This separates concerns between:
 * - Controllers: Handle HTTP requests/responses
 * - Services: Contain business logic and data operations
 * - Models: Define data structure and database interactions
 * 
 * Benefits:
 * - Reusable business logic
 * - Easier unit testing
 * - Cleaner controllers
 * - Better code organization
 * 
 * @module services
 */

const authService = require('./auth.service');
const certificateService = require('./certificate.service');

module.exports = {
  authService,
  certificateService
};
