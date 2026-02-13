/**
 * ============================================================
 * Authentication Service
 * ============================================================
 * 
 * Handles all authentication-related business logic:
 * - User authentication
 * - Token generation and verification
 * - Password operations
 * - User management
 * 
 * This service is consumed by auth.controller.js
 * 
 * @module services/auth
 */

const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { config } = require('../config');
const { 
  AuthenticationError, 
  NotFoundError, 
  ConflictError,
  ValidationError 
} = require('../middleware/error.middleware');

/**
 * Authentication Service Class
 * Contains all auth-related business logic
 */
class AuthService {
  /**
   * Generate a JWT token for a user
   * 
   * @param {string} userId - The user's MongoDB ObjectId
   * @returns {string} Signed JWT token
   * 
   * @example
   * const token = authService.generateToken(user._id);
   */
  generateToken(userId) {
    return jwt.sign(
      { userId },
      config.jwt.secret,
      { 
        expiresIn: config.jwt.expiresIn,
        issuer: config.jwt.issuer
      }
    );
  }

  /**
   * Verify and decode a JWT token
   * 
   * @param {string} token - JWT token to verify
   * @returns {Object} Decoded token payload
   * @throws {AuthenticationError} If token is invalid or expired
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new AuthenticationError('Token has expired. Please log in again.');
      }
      throw new AuthenticationError('Invalid token. Please log in again.');
    }
  }

  /**
   * Authenticate user with email and password
   * 
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<Object>} Object containing token and user data
   * @throws {AuthenticationError} If credentials are invalid
   * 
   * @example
   * const { token, user } = await authService.login('admin@example.com', 'password');
   */
  async login(email, password) {
    // Find user and include password field (normally excluded)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if account is active
    if (!user.isActive) {
      throw new AuthenticationError('Your account has been deactivated. Please contact administrator.');
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate authentication token
    const token = this.generateToken(user._id);

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  /**
   * Register a new admin user
   * 
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User's full name
   * @param {string} userData.email - User's email address
   * @param {string} userData.password - User's password
   * @returns {Promise<Object>} Object containing token and user data
   * @throws {ConflictError} If email already exists
   * 
   * @example
   * const { token, user } = await authService.register({
   *   name: 'John Doe',
   *   email: 'john@example.com',
   *   password: 'SecurePass123'
   * });
   */
  async register({ name, email, password }) {
    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Create new user (password is hashed by pre-save middleware)
    const user = await User.create({
      name,
      email,
      password,
      role: 'admin'
    });

    // Generate token for immediate login
    const token = this.generateToken(user._id);

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  /**
   * Get user by ID
   * 
   * @param {string} userId - User's MongoDB ObjectId
   * @returns {Promise<Object>} User document (without password)
   * @throws {NotFoundError} If user not found
   */
  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  /**
   * Update user profile
   * 
   * @param {string} userId - User's MongoDB ObjectId
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user document
   * @throws {NotFoundError} If user not found
   */
  async updateProfile(userId, updateData) {
    const allowedUpdates = ['name', 'email'];
    const updates = {};

    // Filter only allowed fields
    for (const key of allowedUpdates) {
      if (updateData[key] !== undefined) {
        updates[key] = updateData[key];
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  /**
   * Change user password
   * 
   * @param {string} userId - User's MongoDB ObjectId
   * @param {string} currentPassword - Current password for verification
   * @param {string} newPassword - New password to set
   * @returns {Promise<boolean>} True if password changed successfully
   * @throws {AuthenticationError} If current password is incorrect
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password');
    
    if (!user) {
      throw new NotFoundError('User');
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AuthenticationError('Current password is incorrect');
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword;
    await user.save();

    return true;
  }

  /**
   * Get all admin users
   * 
   * @returns {Promise<Array>} Array of admin users
   */
  async getAllAdmins() {
    return User.find({ role: 'admin' }).select('-password');
  }

  /**
   * Toggle user active status
   * 
   * @param {string} userId - User's MongoDB ObjectId
   * @param {boolean} isActive - New active status
   * @returns {Promise<Object>} Updated user document
   */
  async toggleUserStatus(userId, isActive) {
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    );

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }
}

// Export singleton instance
module.exports = new AuthService();
