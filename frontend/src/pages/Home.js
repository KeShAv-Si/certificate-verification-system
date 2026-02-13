import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  ShieldCheckIcon,
  DocumentMagnifyingGlassIcon,
  CloudArrowUpIcon,
  LockClosedIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  const features = [
    {
      icon: ShieldCheckIcon,
      title: 'Secure Verification',
      description: 'Instantly verify the authenticity of certificates with our secure system.',
    },
    {
      icon: DocumentMagnifyingGlassIcon,
      title: 'Quick Search',
      description: 'Simply enter the certificate ID to verify any certificate in seconds.',
    },
    {
      icon: CloudArrowUpIcon,
      title: 'Bulk Upload',
      description: 'Admins can upload multiple certificates at once using Excel files.',
    },
    {
      icon: LockClosedIcon,
      title: 'Encrypted & Safe',
      description: 'All data is encrypted and securely stored in our database.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <ShieldCheckIcon className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                CertVerify
              </span>
            </div>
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
              {isAuthenticated ? (
                <Link to="/admin/dashboard" className="btn-primary">
                  Dashboard
                </Link>
              ) : (
                <Link to="/login" className="btn-primary">
                  Admin Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-200 text-sm font-medium mb-6">
            <ShieldCheckIcon className="h-4 w-4 mr-2" />
            Trusted Certificate Verification
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Certificate Verification
            <span className="text-primary-600"> System</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-10">
            Instantly verify the authenticity of internship certificates.
            Our secure platform ensures trust and transparency.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/verify"
              className="btn-primary text-lg px-8 py-3 w-full sm:w-auto"
            >
              <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2" />
              Verify Certificate
            </Link>
            {isAuthenticated && (
              <Link
                to="/admin/dashboard"
                className="btn-secondary text-lg px-8 py-3 w-full sm:w-auto"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Our System?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our certificate verification system provides a reliable and efficient way
              to validate internship certificates.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 dark:bg-primary-900 rounded-xl mb-4">
                  <feature.icon className="h-7 w-7 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Verify a Certificate?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Enter the certificate ID and get instant verification results.
          </p>
          <Link
            to="/verify"
            className="inline-flex items-center px-8 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-primary-50 transition-colors"
          >
            <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2" />
            Verify Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <ShieldCheckIcon className="h-8 w-8 text-primary-400" />
              <span className="text-xl font-bold">CertVerify</span>
            </div>
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Certificate Verification System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
