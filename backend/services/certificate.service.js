/**
 * ============================================================
 * Certificate Service
 * ============================================================
 * 
 * Handles all certificate-related business logic:
 * - Certificate CRUD operations
 * - Bulk upload processing
 * - PDF generation
 * - Verification
 * - Statistics
 * 
 * This service is consumed by certificate.controller.js
 * 
 * @module services/certificate
 */

const fs = require('fs');
const path = require('path');
const { Certificate } = require('../models');
const { parseExcel } = require('../utils/excelParser');
const { generateCertificatePDF } = require('../utils/pdfGenerator');
const { generateCertificateId } = require('../utils/helpers');
const { 
  NotFoundError, 
  ConflictError,
  ValidationError 
} = require('../middleware/error.middleware');

/**
 * Certificate Service Class
 * Contains all certificate-related business logic
 */
class CertificateService {
  /**
   * Process bulk upload from Excel file
   * 
   * @param {string} filePath - Path to uploaded Excel file
   * @param {string} userId - ID of user performing upload
   * @returns {Promise<Object>} Upload results with success/failure counts
   * 
   * @example
   * const results = await certificateService.processExcelUpload(
   *   '/uploads/certificates.xlsx',
   *   user._id
   * );
   */
  async processExcelUpload(filePath, userId) {
    try {
      // Parse Excel file to extract certificate data
      const { data, errors: parseErrors } = await parseExcel(filePath);

      if (data.length === 0) {
        throw new ValidationError('No valid data found in Excel file', parseErrors);
      }

      // Generate unique batch ID for tracking this upload
      const batchId = `BATCH-${Date.now()}`;

      // Initialize results tracking
      const results = {
        successful: [],
        failed: [],
        duplicates: []
      };

      // Process each row from Excel
      for (const row of data) {
        try {
          // Generate certificate ID if not provided
          let certificateId = row.certificateId || await generateCertificateId();

          // Check for existing certificate with same ID
          const existingCert = await Certificate.findOne({ 
            certificateId: certificateId.toUpperCase() 
          });

          if (existingCert) {
            results.duplicates.push({
              certificateId,
              studentName: row.studentName,
              reason: 'Certificate ID already exists'
            });
            continue;
          }

          // Create the certificate
          const certificate = await Certificate.create({
            certificateId: certificateId.toUpperCase(),
            studentName: row.studentName,
            email: row.email,
            internshipDomain: row.internshipDomain,
            startDate: new Date(row.startDate),
            endDate: new Date(row.endDate),
            issuedBy: userId,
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

      return {
        batchId,
        summary: {
          total: data.length,
          successful: results.successful.length,
          failed: results.failed.length,
          duplicates: results.duplicates.length
        },
        results
      };

    } finally {
      // Always clean up uploaded file
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  /**
   * Create a single certificate
   * 
   * @param {Object} certificateData - Certificate details
   * @param {string} userId - ID of user creating certificate
   * @returns {Promise<Object>} Created certificate document
   * @throws {ConflictError} If certificate ID already exists
   * 
   * @example
   * const certificate = await certificateService.createCertificate({
   *   studentName: 'John Doe',
   *   email: 'john@example.com',
   *   internshipDomain: 'Web Development',
   *   startDate: '2024-01-01',
   *   endDate: '2024-03-31'
   * }, user._id);
   */
  async createCertificate(certificateData, userId) {
    const { studentName, email, internshipDomain, startDate, endDate, certificateId } = certificateData;

    // Generate or validate certificate ID
    let certId = certificateId || await generateCertificateId();

    // Check for duplicate certificate ID
    const existingCert = await Certificate.findOne({ 
      certificateId: certId.toUpperCase() 
    });

    if (existingCert) {
      throw new ConflictError('Certificate ID already exists');
    }

    // Create and return the certificate
    const certificate = await Certificate.create({
      certificateId: certId.toUpperCase(),
      studentName,
      email,
      internshipDomain,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      issuedBy: userId
    });

    return certificate;
  }

  /**
   * Verify a certificate by its ID
   * Public endpoint - does not require authentication
   * 
   * @param {string} certificateId - Certificate ID to verify
   * @returns {Promise<Object>} Certificate details if valid
   * @throws {NotFoundError} If certificate not found
   * 
   * @example
   * const certificate = await certificateService.verifyCertificate('CVS-2024-001');
   */
  async verifyCertificate(certificateId) {
    const certificate = await Certificate.findOne({
      certificateId: certificateId.toUpperCase()
    }).populate('issuedBy', 'name email');

    if (!certificate) {
      throw new NotFoundError('Certificate');
    }

    // Increment verification count for analytics
    certificate.verificationCount += 1;
    certificate.lastVerified = new Date();
    await certificate.save();

    return certificate;
  }

  /**
   * Get certificate by ID (admin view)
   * 
   * @param {string} certificateId - Certificate ID
   * @returns {Promise<Object>} Certificate document
   * @throws {NotFoundError} If certificate not found
   */
  async getCertificateById(certificateId) {
    const certificate = await Certificate.findOne({
      certificateId: certificateId.toUpperCase()
    }).populate('issuedBy', 'name email');

    if (!certificate) {
      throw new NotFoundError('Certificate');
    }

    return certificate;
  }

  /**
   * Get all certificates with pagination and filtering
   * 
   * @param {Object} options - Query options
   * @param {number} options.page - Page number (default: 1)
   * @param {number} options.limit - Items per page (default: 10)
   * @param {string} options.search - Search term for name/ID
   * @param {string} options.domain - Filter by internship domain
   * @param {string} options.sortBy - Sort field (default: createdAt)
   * @param {string} options.sortOrder - Sort direction (asc/desc)
   * @returns {Promise<Object>} Paginated certificates with metadata
   * 
   * @example
   * const result = await certificateService.getAllCertificates({
   *   page: 1,
   *   limit: 10,
   *   search: 'John',
   *   domain: 'Web Development'
   * });
   */
  async getAllCertificates(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      domain = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;

    // Build query filter
    const filter = {};

    // Search by name or certificate ID
    if (search) {
      filter.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { certificateId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by domain
    if (domain) {
      filter.internshipDomain = { $regex: domain, $options: 'i' };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const [certificates, total] = await Promise.all([
      Certificate.find(filter)
        .populate('issuedBy', 'name')
        .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(limit),
      Certificate.countDocuments(filter)
    ]);

    return {
      certificates,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    };
  }

  /**
   * Generate PDF for a certificate
   * 
   * @param {string} certificateId - Certificate ID
   * @returns {Promise<Buffer>} PDF file buffer
   * @throws {NotFoundError} If certificate not found
   * 
   * @example
   * const pdfBuffer = await certificateService.generatePDF('CVS-2024-001');
   * res.set('Content-Type', 'application/pdf');
   * res.send(pdfBuffer);
   */
  async generatePDF(certificateId) {
    const certificate = await this.getCertificateById(certificateId);
    return generateCertificatePDF(certificate);
  }

  /**
   * Update certificate details
   * 
   * @param {string} certificateId - Certificate ID
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object>} Updated certificate document
   * @throws {NotFoundError} If certificate not found
   */
  async updateCertificate(certificateId, updateData) {
    // Fields that can be updated
    const allowedUpdates = ['studentName', 'email', 'internshipDomain', 'startDate', 'endDate'];
    const updates = {};

    // Filter only allowed fields
    for (const key of allowedUpdates) {
      if (updateData[key] !== undefined) {
        updates[key] = updateData[key];
      }
    }

    const certificate = await Certificate.findOneAndUpdate(
      { certificateId: certificateId.toUpperCase() },
      updates,
      { new: true, runValidators: true }
    );

    if (!certificate) {
      throw new NotFoundError('Certificate');
    }

    return certificate;
  }

  /**
   * Delete a certificate
   * 
   * @param {string} certificateId - Certificate ID
   * @returns {Promise<Object>} Deleted certificate document
   * @throws {NotFoundError} If certificate not found
   */
  async deleteCertificate(certificateId) {
    const certificate = await Certificate.findOneAndDelete({
      certificateId: certificateId.toUpperCase()
    });

    if (!certificate) {
      throw new NotFoundError('Certificate');
    }

    return certificate;
  }

  /**
   * Get certificate statistics for dashboard
   * 
   * @returns {Promise<Object>} Statistics object
   * 
   * @example
   * const stats = await certificateService.getStatistics();
   * // Returns: { total, thisMonth, domains: [...], recentVerifications }
   */
  async getStatistics() {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Parallel queries for better performance
    const [total, thisMonth, domainStats, recentCertificates] = await Promise.all([
      // Total certificates
      Certificate.countDocuments(),

      // Certificates issued this month
      Certificate.countDocuments({
        createdAt: { $gte: firstDayOfMonth }
      }),

      // Certificates by domain
      Certificate.aggregate([
        {
          $group: {
            _id: '$internshipDomain',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]),

      // Recent certificates
      Certificate.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('certificateId studentName internshipDomain createdAt')
    ]);

    // Total verifications
    const verificationStats = await Certificate.aggregate([
      {
        $group: {
          _id: null,
          totalVerifications: { $sum: '$verificationCount' }
        }
      }
    ]);

    return {
      total,
      thisMonth,
      totalVerifications: verificationStats[0]?.totalVerifications || 0,
      domains: domainStats.map(d => ({
        name: d._id,
        count: d.count
      })),
      recentCertificates
    };
  }

  /**
   * Get certificates by batch ID
   * 
   * @param {string} batchId - Upload batch ID
   * @returns {Promise<Array>} Array of certificates from that batch
   */
  async getCertificatesByBatch(batchId) {
    return Certificate.find({ uploadBatch: batchId })
      .populate('issuedBy', 'name')
      .sort({ createdAt: -1 });
  }
}

// Export singleton instance
module.exports = new CertificateService();
