const express = require('express');
const router = express.Router();
const { certificateController } = require('../controllers');
const { 
  authenticate, 
  authorize, 
  certificateValidation,
  certificateIdValidation,
  searchLimiter,
  uploadLimiter,
  handleExcelUpload
} = require('../middleware');

// Public routes
router.get('/verify/:certificateId', searchLimiter, certificateIdValidation, certificateController.getCertificate);
router.get('/download/:certificateId', searchLimiter, certificateIdValidation, certificateController.downloadCertificate);

// Protected routes (Admin only)
router.get('/stats', authenticate, authorize('admin'), certificateController.getDashboardStats);
router.get('/export', authenticate, authorize('admin'), certificateController.exportCertificates);
router.get('/', authenticate, authorize('admin'), certificateController.getAllCertificates);
router.post('/upload', authenticate, authorize('admin'), uploadLimiter, handleExcelUpload, certificateController.uploadCertificates);
router.post('/create', authenticate, authorize('admin'), certificateValidation, certificateController.createCertificate);
router.delete('/:certificateId', authenticate, authorize('admin'), certificateIdValidation, certificateController.deleteCertificate);

module.exports = router;
