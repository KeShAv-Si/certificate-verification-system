const { Certificate } = require('../models');

/**
 * Generate unique certificate ID
 * Format: CERT-YYYYMM-XXXXX
 */
const generateCertificateId = async () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const prefix = `CERT-${year}${month}`;
  
  // Find the latest certificate with this prefix
  const lastCertificate = await Certificate.findOne({
    certificateId: { $regex: `^${prefix}` }
  }).sort({ certificateId: -1 });
  
  let sequence = 1;
  
  if (lastCertificate) {
    // Extract sequence number from last certificate
    const lastSequence = parseInt(lastCertificate.certificateId.split('-')[2], 10);
    if (!isNaN(lastSequence)) {
      sequence = lastSequence + 1;
    }
  }
  
  const sequenceStr = String(sequence).padStart(5, '0');
  return `${prefix}-${sequenceStr}`;
};

/**
 * Format date for display
 */
const formatDate = (date, format = 'long') => {
  if (!date) return 'N/A';
  
  const d = new Date(date);
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  if (format === 'iso') {
    return d.toISOString().split('T')[0];
  }
  
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Calculate duration between two dates
 */
const calculateDuration = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    const days = diffDays % 30;
    let duration = `${months} month${months !== 1 ? 's' : ''}`;
    if (days > 0) {
      duration += ` ${days} day${days !== 1 ? 's' : ''}`;
    }
    return duration;
  } else {
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    let duration = `${years} year${years !== 1 ? 's' : ''}`;
    if (months > 0) {
      duration += ` ${months} month${months !== 1 ? 's' : ''}`;
    }
    return duration;
  }
};

/**
 * Sanitize string for safe use
 */
const sanitizeString = (str) => {
  if (!str) return '';
  return String(str).trim().replace(/[<>]/g, '');
};

/**
 * Validate email format
 */
const isValidEmail = (email) => {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

/**
 * Sleep function for async delays
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
  generateCertificateId,
  formatDate,
  calculateDuration,
  sanitizeString,
  isValidEmail,
  sleep
};
