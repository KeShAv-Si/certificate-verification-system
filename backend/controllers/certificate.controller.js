const fs = require('fs');
const path = require('path');
const { Certificate } = require('../models');
const { parseExcel } = require('../utils/excelParser');
const { generateCertificatePDF } = require('../utils/pdfGenerator');
const { generateCertificateId } = require('../utils/helpers');

/**
 * @desc    Upload certificates from Excel file
 * @route   POST /api/certificates/upload
 * @access  Private (Admin)
 */
const uploadCertificates = async (req, res) => {
  const filePath = req.file?.path;
  
  try {
    if (!filePath) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    // Parse Excel file
    const { data, errors: parseErrors } = await parseExcel(filePath);
    
    if (data.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      
      return res.status(400).json({
        success: false,
        message: 'No valid data found in Excel file',
        errors: parseErrors
      });
    }
    
    // Generate batch ID for this upload
    const batchId = `BATCH-${Date.now()}`;
    
    const results = {
      successful: [],
      failed: [],
      duplicates: []
    };
    
    // Process each certificate
    for (const row of data) {
      try {
        // Check for duplicate certificate ID
        let certificateId = row.certificateId;
        
        // If no certificate ID provided, generate one
        if (!certificateId) {
          certificateId = await generateCertificateId();
        }
        
        const existingCert = await Certificate.findOne({ certificateId: certificateId.toUpperCase() });
        
        if (existingCert) {
          results.duplicates.push({
            certificateId,
            studentName: row.studentName,
            reason: 'Certificate ID already exists'
          });
          continue;
        }
        
        // Create certificate
        const certificate = await Certificate.create({
          certificateId: certificateId.toUpperCase(),
          studentName: row.studentName,
          email: row.email,
          internshipDomain: row.internshipDomain,
          startDate: new Date(row.startDate),
          endDate: new Date(row.endDate),
          issuedBy: req.user._id,
          uploadBatch: batchId
        });
        
        results.successful.push({
          certificateId: certificate.certificateId,
          studentName: certificate.studentName
        });
        
      } catch (error) {
        results.failed.push({
          studentName: row.studentName || 'Unknown',
          reason: error.message
        });
      }
    }
    
    // Clean up uploaded file
    fs.unlinkSync(filePath);
    
    res.status(201).json({
      success: true,
      message: `Upload complete. ${results.successful.length} certificates created.`,
      data: {
        batchId,
        summary: {
          total: data.length,
          successful: results.successful.length,
          failed: results.failed.length,
          duplicates: results.duplicates.length
        },
        results
      }
    });
    
  } catch (error) {
    // Clean up uploaded file on error
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing Excel file',
      error: error.message
    });
  }
};

/**
 * @desc    Create single certificate
 * @route   POST /api/certificates/create
 * @access  Private (Admin)
 */
const createCertificate = async (req, res) => {
  try {
    const { studentName, email, internshipDomain, startDate, endDate, certificateId } = req.body;
    
    // Generate or use provided certificate ID
    let certId = certificateId;
    if (!certId) {
      certId = await generateCertificateId();
    }
    
    // Check for duplicate
    const existingCert = await Certificate.findOne({ certificateId: certId.toUpperCase() });
    
    if (existingCert) {
      return res.status(400).json({
        success: false,
        message: 'Certificate ID already exists'
      });
    }
    
    // Create certificate
    const certificate = await Certificate.create({
      certificateId: certId.toUpperCase(),
      studentName,
      email,
      internshipDomain,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      issuedBy: req.user._id
    });
    
    res.status(201).json({
      success: true,
      message: 'Certificate created successfully',
      data: { certificate }
    });
    
  } catch (error) {
    console.error('Create certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating certificate',
      error: error.message
    });
  }
};

/**
 * @desc    Verify/Get certificate by ID
 * @route   GET /api/certificates/:certificateId
 * @access  Public
 */
const getCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findOne({ 
      certificateId: certificateId.toUpperCase() 
    });
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Invalid Certificate ID. No certificate found.',
        verified: false
      });
    }
    
    res.json({
      success: true,
      message: 'Certificate verified successfully',
      verified: true,
      data: {
        certificate: {
          certificateId: certificate.certificateId,
          studentName: certificate.studentName,
          email: certificate.email,
          internshipDomain: certificate.internshipDomain,
          startDate: certificate.startDate,
          endDate: certificate.endDate,
          duration: certificate.duration,
          status: certificate.status,
          issuedAt: certificate.createdAt
        }
      }
    });
    
  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching certificate'
    });
  }
};

/**
 * @desc    Download certificate as PDF
 * @route   GET /api/certificates/download/:certificateId
 * @access  Public
 */
const downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findOne({ 
      certificateId: certificateId.toUpperCase() 
    });
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }
    
    // Generate PDF
    const pdfBuffer = await generateCertificatePDF(certificate);
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Certificate-${certificate.certificateId}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Send PDF
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Download certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating certificate PDF'
    });
  }
};

/**
 * @desc    Get all certificates (Admin)
 * @route   GET /api/certificates
 * @access  Private (Admin)
 */
const getAllCertificates = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    
    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { certificateId: { $regex: search, $options: 'i' } },
        { studentName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { internshipDomain: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with pagination
    const total = await Certificate.countDocuments(query);
    const certificates = await Certificate.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('issuedBy', 'name email');
    
    res.json({
      success: true,
      data: {
        certificates,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get all certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching certificates'
    });
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/certificates/stats
 * @access  Private (Admin)
 */
const getDashboardStats = async (req, res) => {
  try {
    // Total certificates
    const totalCertificates = await Certificate.countDocuments();
    
    // Certificates created today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCertificates = await Certificate.countDocuments({
      createdAt: { $gte: today }
    });
    
    // Certificates this month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthCertificates = await Certificate.countDocuments({
      createdAt: { $gte: startOfMonth }
    });
    
    // Recent certificates
    const recentCertificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('certificateId studentName internshipDomain createdAt');
    
    // Certificates by domain
    const domainStats = await Certificate.aggregate([
      {
        $group: {
          _id: '$internshipDomain',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    // Upload batches
    const recentBatches = await Certificate.aggregate([
      { $match: { uploadBatch: { $ne: null } } },
      {
        $group: {
          _id: '$uploadBatch',
          count: { $sum: 1 },
          date: { $first: '$createdAt' }
        }
      },
      { $sort: { date: -1 } },
      { $limit: 5 }
    ]);
    
    res.json({
      success: true,
      data: {
        stats: {
          totalCertificates,
          todayCertificates,
          monthCertificates
        },
        recentCertificates,
        domainStats,
        recentBatches
      }
    });
    
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics'
    });
  }
};

/**
 * @desc    Delete certificate
 * @route   DELETE /api/certificates/:certificateId
 * @access  Private (Admin)
 */
const deleteCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findOneAndDelete({ 
      certificateId: certificateId.toUpperCase() 
    });
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Certificate deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting certificate'
    });
  }
};

/**
 * @desc    Export certificates as CSV
 * @route   GET /api/certificates/export
 * @access  Private (Admin)
 */
const exportCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    
    // Create CSV content
    const headers = ['Certificate ID', 'Student Name', 'Email', 'Domain', 'Start Date', 'End Date', 'Created At'];
    const rows = certificates.map(cert => [
      cert.certificateId,
      cert.studentName,
      cert.email,
      cert.internshipDomain,
      cert.startDate.toISOString().split('T')[0],
      cert.endDate.toISOString().split('T')[0],
      cert.createdAt.toISOString().split('T')[0]
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=certificates-export-${Date.now()}.csv`);
    res.send(csvContent);
    
  } catch (error) {
    console.error('Export certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting certificates'
    });
  }
};

module.exports = {
  uploadCertificates,
  createCertificate,
  getCertificate,
  downloadCertificate,
  getAllCertificates,
  getDashboardStats,
  deleteCertificate,
  exportCertificates
};
