const express = require('express');
const router = express.Router();
const { authController } = require('../controllers');
const { 
  authenticate, 
  authorize, 
  loginValidation, 
  registerValidation,
  authLimiter 
} = require('../middleware');

// Public routes
router.post('/login', authLimiter, loginValidation, authController.login);

// Protected routes
router.post('/register', authenticate, authorize('admin'), registerValidation, authController.register);
router.get('/me', authenticate, authController.getProfile);
router.get('/verify', authenticate, authController.verifyToken);
router.put('/password', authenticate, authController.updatePassword);

module.exports = router;
