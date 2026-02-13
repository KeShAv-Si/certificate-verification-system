import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  ShieldCheckIcon,
  MagnifyingGlassIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';
import { Button, LoadingSpinner } from '../components';

const VerifyCertificate = () => {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();
  const [certificateId, setCertificateId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setLoading(true);
    // Navigate to certificate details page
    navigate(`/verify/${certificateId.trim().toUpperCase()}`);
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
              <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-primary-600">
                Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg">
          {/* Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full mb-4">
              <ShieldCheckIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Verify Certificate
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Enter the certificate ID to verify its authenticity
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="label">Certificate ID</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={certificateId}
                    onChange={(e) => {
                      setCertificateId(e.target.value.toUpperCase());
                      setError('');
                    }}
                    placeholder="e.g., CERT-202402-00001"
                    className={`input pl-10 text-lg ${error ? 'input-error' : ''}`}
                    autoFocus
                  />
                </div>
                {error && (
                  <p className="mt-2 text-sm text-red-500">{error}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={loading}
              >
                <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
                Verify Certificate
              </Button>
            </form>

            {/* Info */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                The certificate ID is printed on the certificate document.
                <br />
                It typically looks like: <code className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">CERT-YYYYMM-XXXXX</code>
              </p>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <div className="text-2xl mb-2">🔍</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enter the exact certificate ID
              </p>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">⚡</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Instant verification
              </p>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">📄</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download PDF certificate
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-0 left-0 right-0 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
        © {new Date().getFullYear()} Certificate Verification System
      </footer>
    </div>
  );
};

export default VerifyCertificate;
