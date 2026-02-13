const xlsx = require('xlsx');

/**
 * Parse Excel file and extract certificate data
 * @param {string} filePath - Path to the Excel file
 * @returns {Object} - Parsed data and any errors
 */
const parseExcel = async (filePath) => {
  const errors = [];
  const data = [];
  
  try {
    // Read the Excel file
    const workbook = xlsx.readFile(filePath);
    
    // Get the first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = xlsx.utils.sheet_to_json(worksheet, {
      defval: '', // Default value for empty cells
      raw: false // Parse dates as strings
    });
    
    if (jsonData.length === 0) {
      errors.push({ row: 0, message: 'Excel file is empty or has no valid data' });
      return { data, errors };
    }
    
    // Expected columns (case-insensitive matching)
    const columnMappings = {
      certificateid: 'certificateId',
      'certificate id': 'certificateId',
      'cert id': 'certificateId',
      studentname: 'studentName',
      'student name': 'studentName',
      name: 'studentName',
      email: 'email',
      'email address': 'email',
      internshipdomain: 'internshipDomain',
      'internship domain': 'internshipDomain',
      domain: 'internshipDomain',
      startdate: 'startDate',
      'start date': 'startDate',
      'from date': 'startDate',
      from: 'startDate',
      enddate: 'endDate',
      'end date': 'endDate',
      'to date': 'endDate',
      to: 'endDate'
    };
    
    // Process each row
    jsonData.forEach((row, index) => {
      const rowNumber = index + 2; // Account for header row
      const normalizedRow = {};
      
      // Normalize column names
      Object.keys(row).forEach(key => {
        const normalizedKey = key.toLowerCase().trim();
        if (columnMappings[normalizedKey]) {
          normalizedRow[columnMappings[normalizedKey]] = String(row[key]).trim();
        }
      });
      
      // Validate required fields
      const requiredFields = ['studentName', 'email', 'internshipDomain', 'startDate', 'endDate'];
      const missingFields = requiredFields.filter(field => !normalizedRow[field]);
      
      if (missingFields.length > 0) {
        errors.push({
          row: rowNumber,
          message: `Missing required fields: ${missingFields.join(', ')}`
        });
        return;
      }
      
      // Validate email format
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(normalizedRow.email)) {
        errors.push({
          row: rowNumber,
          message: `Invalid email format: ${normalizedRow.email}`
        });
        return;
      }
      
      // Parse and validate dates
      const startDate = parseDate(normalizedRow.startDate);
      const endDate = parseDate(normalizedRow.endDate);
      
      if (!startDate) {
        errors.push({
          row: rowNumber,
          message: `Invalid start date format: ${normalizedRow.startDate}`
        });
        return;
      }
      
      if (!endDate) {
        errors.push({
          row: rowNumber,
          message: `Invalid end date format: ${normalizedRow.endDate}`
        });
        return;
      }
      
      if (endDate <= startDate) {
        errors.push({
          row: rowNumber,
          message: 'End date must be after start date'
        });
        return;
      }
      
      // Add valid row to data
      data.push({
        certificateId: normalizedRow.certificateId || null,
        studentName: normalizedRow.studentName,
        email: normalizedRow.email.toLowerCase(),
        internshipDomain: normalizedRow.internshipDomain,
        startDate: startDate,
        endDate: endDate
      });
    });
    
  } catch (error) {
    errors.push({ row: 0, message: `Error reading Excel file: ${error.message}` });
  }
  
  return { data, errors };
};

/**
 * Parse date string to Date object
 * Supports multiple formats
 */
const parseDate = (dateString) => {
  if (!dateString) return null;
  
  // Try parsing as ISO date
  let date = new Date(dateString);
  if (!isNaN(date.getTime())) {
    return date;
  }
  
  // Try parsing as DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
  const match = dateString.match(ddmmyyyy);
  if (match) {
    date = new Date(match[3], match[2] - 1, match[1]);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  
  // Try parsing as MM/DD/YYYY
  const mmddyyyy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
  const match2 = dateString.match(mmddyyyy);
  if (match2) {
    date = new Date(match2[3], match2[1] - 1, match2[2]);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  
  // Try Excel serial date number
  const serialNumber = parseFloat(dateString);
  if (!isNaN(serialNumber) && serialNumber > 0) {
    // Excel serial date: days since 1900-01-01
    const excelEpoch = new Date(1900, 0, 1);
    date = new Date(excelEpoch.getTime() + (serialNumber - 2) * 24 * 60 * 60 * 1000);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  
  return null;
};

module.exports = {
  parseExcel,
  parseDate
};
