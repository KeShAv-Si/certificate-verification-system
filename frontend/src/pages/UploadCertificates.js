import React, { useState } from 'react';
import { certificateAPI } from '../services/api';
import { AdminLayout, Card, Button, FileUpload, Alert } from '../components';
import toast from 'react-hot-toast';
import {
  CloudArrowUpIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

const UploadCertificates = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select an Excel file');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await certificateAPI.upload(formData);
      setResult(response.data.data);
      toast.success(response.data.message);
      setFile(null);
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
      if (error.response?.data?.errors) {
        setResult({
          summary: { successful: 0, failed: error.response.data.errors.length },
          results: { failed: error.response.data.errors.map(e => ({ reason: e.message || e })) }
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadSample = () => {
    // Create sample Excel data
    const sampleData = `certificateId,studentName,email,internshipDomain,startDate,endDate
CERT-2024-001,John Doe,john@example.com,Web Development,2024-01-01,2024-03-31
CERT-2024-002,Jane Smith,jane@example.com,Data Science,2024-02-01,2024-04-30
,Mike Johnson,mike@example.com,Mobile Development,2024-03-01,2024-05-31`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_certificates.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('Sample file downloaded');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Upload Certificates
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Bulk upload certificates from an Excel file
          </p>
        </div>

        {/* Upload Card */}
        <Card>
          <Card.Header className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Excel File Upload
            </h2>
            <Button variant="ghost" size="sm" onClick={downloadSample}>
              <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
              Download Sample
            </Button>
          </Card.Header>
          <Card.Body className="space-y-6">
            {/* Instructions */}
            <Alert
              type="info"
              title="Excel File Format"
              message="Your Excel file should contain the following columns: certificateId (optional), studentName, email, internshipDomain, startDate, endDate"
            />

            {/* File Upload */}
            <FileUpload
              file={file}
              setFile={setFile}
              accept=".xlsx,.xls"
              label="Select Excel File"
              description="Drag and drop your Excel file here, or click to browse"
            />

            {/* Upload Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleUpload}
                loading={loading}
                disabled={!file}
              >
                <CloudArrowUpIcon className="h-5 w-5 mr-2" />
                Upload Certificates
              </Button>
            </div>
          </Card.Body>
        </Card>

        {/* Results */}
        {result && (
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Upload Results
              </h2>
            </Card.Header>
            <Card.Body className="space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                  <CheckCircleIcon className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                    {result.summary?.successful || 0}
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-500">
                    Successful
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 text-center">
                  <XCircleIcon className="h-8 w-8 text-red-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-700 dark:text-red-400">
                    {result.summary?.failed || 0}
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-500">
                    Failed
                  </p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 text-center">
                  <ExclamationTriangleIcon className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">
                    {result.summary?.duplicates || 0}
                  </p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-500">
                    Duplicates
                  </p>
                </div>
              </div>

              {/* Successful Entries */}
              {result.results?.successful?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Successfully Added ({result.results.successful.length})
                  </h3>
                  <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                            Certificate ID
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                            Student Name
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {result.results.successful.map((item, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 text-sm font-mono text-gray-900 dark:text-white">
                              {item.certificateId}
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                              {item.studentName}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Failed Entries */}
              {result.results?.failed?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">
                    Failed Entries ({result.results.failed.length})
                  </h3>
                  <div className="max-h-48 overflow-y-auto border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
                    <ul className="divide-y divide-red-200 dark:divide-red-800">
                      {result.results.failed.map((item, index) => (
                        <li key={index} className="px-4 py-2 text-sm text-red-700 dark:text-red-300">
                          <strong>{item.studentName || 'Unknown'}:</strong> {item.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Duplicate Entries */}
              {result.results?.duplicates?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-yellow-600 dark:text-yellow-400 mb-3">
                    Duplicate Entries ({result.results.duplicates.length})
                  </h3>
                  <div className="max-h-48 overflow-y-auto border border-yellow-200 dark:border-yellow-800 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                    <ul className="divide-y divide-yellow-200 dark:divide-yellow-800">
                      {result.results.duplicates.map((item, index) => (
                        <li key={index} className="px-4 py-2 text-sm text-yellow-700 dark:text-yellow-300">
                          <strong>{item.certificateId}:</strong> {item.studentName} - {item.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        )}

        {/* Format Guide */}
        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Excel File Format Guide
            </h2>
          </Card.Header>
          <Card.Body>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Column
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Required
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Format
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Example
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      certificateId
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-warning">Optional</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      Auto-generated if empty
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      CERT-2024-001
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      studentName
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-danger">Required</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      Text
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      John Doe
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      email
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-danger">Required</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      Valid email
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      john@example.com
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      internshipDomain
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-danger">Required</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      Text
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      Web Development
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      startDate
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-danger">Required</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      YYYY-MM-DD
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      2024-01-01
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">
                      endDate
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="badge-danger">Required</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      YYYY-MM-DD
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      2024-03-31
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default UploadCertificates;
