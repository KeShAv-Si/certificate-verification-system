import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { certificateAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Button, LoadingSpinner, Card, Alert } from '../components';
import toast from 'react-hot-toast';
import {
  ShieldCheckIcon,
  CheckBadgeIcon,
  XCircleIcon,
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  SunIcon,
  MoonIcon,
  CalendarIcon,
  AcademicCapIcon,
  EnvelopeIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const CertificateDetails = () => {
  const { certificateId } = useParams();
  const { darkMode, toggleDarkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    verifyCertificate();
  }, [certificateId]);

  const verifyCertificate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await certificateAPI.verify(certificateId);
      setCertificate(response.data.data.certificate);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to verify certificate';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await certificateAPI.download(certificateId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate-${certificateId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Certificate downloaded successfully');
    } catch (err) {
      toast.error('Failed to download certificate');
    } finally {
      setDownloading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <ShieldCheckIcon className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                CertVerify
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {darkMode ? (
                  <SunIcon className="h-5 w-5" />
                ) : (
                  <MoonIcon className="h-5 w-5" />
                )}
              </button>
              <Link to="/verify" className="btn-secondary">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Verify Another
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-12">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="text-center">
            {/* Error State */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full mb-6">
                <XCircleIcon className="h-10 w-10 text-red-500" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Invalid Certificate
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {error}
              </p>
              <Alert
                type="error"
                title="Certificate Not Found"
                message={`No certificate found with ID: ${certificateId}`}
                className="mb-6"
              />
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link to="/verify" className="btn-primary">
                  <ArrowLeftIcon className="h-4 w-4 mr-2" />
                  Try Again
                </Link>
                <Link to="/" className="btn-secondary">
                  Go Home
                </Link>
              </div>
            </div>
          </div>
        ) : certificate ? (
          <div className="space-y-6">
            {/* Success Banner */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                <CheckBadgeIcon className="h-8 w-8 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold text-green-800 dark:text-green-200 mb-2">
                Certificate Verified ✓
              </h1>
              <p className="text-green-600 dark:text-green-400">
                This certificate is authentic and valid.
              </p>
            </div>

            {/* Certificate Details Card */}
            <Card>
              <Card.Header className="bg-primary-600 text-white rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AcademicCapIcon className="h-6 w-6" />
                    <span className="text-lg font-semibold">Certificate of Completion</span>
                  </div>
                  <span className="font-mono text-sm bg-white/20 px-3 py-1 rounded">
                    {certificate.certificateId}
                  </span>
                </div>
              </Card.Header>
              <Card.Body className="space-y-6">
                {/* Student Name */}
                <div className="text-center py-4 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                    This is to certify that
                  </p>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {certificate.studentName}
                  </h2>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-start space-x-3">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {certificate.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <AcademicCapIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Internship Domain</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {certificate.internshipDomain}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Duration</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatDate(certificate.startDate)} - {formatDate(certificate.endDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <ClockIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total Duration</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {certificate.duration}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center justify-center pt-4 border-t border-gray-200 dark:border-gray-700">
                  <span className={`badge ${certificate.status === 'active' ? 'badge-success' : 'badge-danger'} text-sm px-4 py-2`}>
                    Status: {certificate.status === 'active' ? 'Active' : 'Revoked'}
                  </span>
                </div>

                {/* Issue Date */}
                <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                  Issued on: {formatDate(certificate.issuedAt)}
                </div>
              </Card.Body>
            </Card>

            {/* Download Button */}
            <div className="flex justify-center">
              <Button
                onClick={handleDownload}
                loading={downloading}
                size="lg"
                className="px-8"
              >
                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                Download Certificate PDF
              </Button>
            </div>

            {/* Info */}
            <div className="text-center text-sm text-gray-500 dark:text-gray-400">
              <p>
                For any queries regarding this certificate, please contact the issuing organization.
              </p>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default CertificateDetails;
