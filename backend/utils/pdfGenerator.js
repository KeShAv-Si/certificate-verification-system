const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

/**
 * Generate certificate PDF
 * @param {Object} certificate - Certificate data
 * @returns {Promise<Buffer>} - PDF buffer
 */
const generateCertificatePDF = async (certificate) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Create PDF document
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });
      
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);
      
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      
      // Background gradient effect (light blue to white)
      doc.rect(0, 0, pageWidth, pageHeight)
         .fill('#f8fafc');
      
      // Decorative border
      const borderMargin = 30;
      doc.lineWidth(3)
         .strokeColor('#1e40af')
         .rect(borderMargin, borderMargin, pageWidth - 2 * borderMargin, pageHeight - 2 * borderMargin)
         .stroke();
      
      // Inner decorative border
      doc.lineWidth(1)
         .strokeColor('#3b82f6')
         .rect(borderMargin + 10, borderMargin + 10, pageWidth - 2 * (borderMargin + 10), pageHeight - 2 * (borderMargin + 10))
         .stroke();
      
      // Header decorative elements
      doc.fillColor('#1e40af')
         .rect(borderMargin, borderMargin, pageWidth - 2 * borderMargin, 8)
         .fill();
      
      // Certificate title
      doc.fontSize(42)
         .fillColor('#1e3a8a')
         .font('Helvetica-Bold')
         .text('CERTIFICATE', 0, 80, { align: 'center' });
      
      doc.fontSize(24)
         .fillColor('#3b82f6')
         .font('Helvetica')
         .text('OF INTERNSHIP COMPLETION', 0, 130, { align: 'center' });
      
      // Decorative line
      const lineY = 170;
      doc.strokeColor('#3b82f6')
         .lineWidth(2)
         .moveTo(pageWidth / 2 - 150, lineY)
         .lineTo(pageWidth / 2 + 150, lineY)
         .stroke();
      
      // "This is to certify that" text
      doc.fontSize(14)
         .fillColor('#374151')
         .font('Helvetica')
         .text('This is to certify that', 0, 200, { align: 'center' });
      
      // Student name
      doc.fontSize(32)
         .fillColor('#1e3a8a')
         .font('Helvetica-Bold')
         .text(certificate.studentName, 0, 230, { align: 'center' });
      
      // Decorative line under name
      doc.strokeColor('#d1d5db')
         .lineWidth(1)
         .moveTo(pageWidth / 2 - 200, 275)
         .lineTo(pageWidth / 2 + 200, 275)
         .stroke();
      
      // Has successfully completed text
      doc.fontSize(14)
         .fillColor('#374151')
         .font('Helvetica')
         .text('has successfully completed the internship program in', 0, 295, { align: 'center' });
      
      // Domain
      doc.fontSize(24)
         .fillColor('#1e40af')
         .font('Helvetica-Bold')
         .text(certificate.internshipDomain, 0, 325, { align: 'center' });
      
      // Duration
      const startDate = formatDate(certificate.startDate);
      const endDate = formatDate(certificate.endDate);
      
      doc.fontSize(12)
         .fillColor('#6b7280')
         .font('Helvetica')
         .text(`Duration: ${startDate} to ${endDate}`, 0, 365, { align: 'center' });
      
      // Certificate ID
      doc.fontSize(11)
         .fillColor('#374151')
         .font('Helvetica')
         .text(`Certificate ID: ${certificate.certificateId}`, 0, 390, { align: 'center' });
      
      // Generate QR Code
      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${certificate.certificateId}`;
      const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
        width: 80,
        margin: 1,
        color: {
          dark: '#1e40af',
          light: '#ffffff'
        }
      });
      
      // Add QR code to PDF
      const qrImage = qrDataUrl.split(',')[1];
      const qrBuffer = Buffer.from(qrImage, 'base64');
      doc.image(qrBuffer, pageWidth - 130, pageHeight - 130, { width: 70 });
      
      doc.fontSize(8)
         .fillColor('#6b7280')
         .text('Scan to verify', pageWidth - 130, pageHeight - 55, { width: 70, align: 'center' });
      
      // Signature section
      const signatureY = 430;
      
      // Signature line
      doc.strokeColor('#374151')
         .lineWidth(1)
         .moveTo(pageWidth / 2 - 80, signatureY)
         .lineTo(pageWidth / 2 + 80, signatureY)
         .stroke();
      
      doc.fontSize(10)
         .fillColor('#374151')
         .font('Helvetica')
         .text('Authorized Signature', 0, signatureY + 5, { align: 'center' });
      
      // Issue date
      const issueDate = formatDate(certificate.createdAt);
      doc.fontSize(10)
         .fillColor('#6b7280')
         .text(`Issued on: ${issueDate}`, 0, signatureY + 30, { align: 'center' });
      
      // Footer decorative element
      doc.fillColor('#1e40af')
         .rect(borderMargin, pageHeight - borderMargin - 8, pageWidth - 2 * borderMargin, 8)
         .fill();
      
      // Corner decorations
      const cornerSize = 20;
      const corners = [
        { x: borderMargin + 5, y: borderMargin + 15 },
        { x: pageWidth - borderMargin - cornerSize - 5, y: borderMargin + 15 },
        { x: borderMargin + 5, y: pageHeight - borderMargin - cornerSize - 15 },
        { x: pageWidth - borderMargin - cornerSize - 5, y: pageHeight - borderMargin - cornerSize - 15 }
      ];
      
      doc.fillColor('#3b82f6');
      corners.forEach(corner => {
        doc.circle(corner.x + cornerSize / 2, corner.y + cornerSize / 2, 5).fill();
      });
      
      // Finalize PDF
      doc.end();
      
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Format date to readable string
 */
const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return d.toLocaleDateString('en-US', options);
};

module.exports = {
  generateCertificatePDF
};
