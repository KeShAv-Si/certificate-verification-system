import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { certificateAPI } from '../services/api';
import { AdminLayout, Card, LoadingSpinner } from '../components';
import toast from 'react-hot-toast';
import {
  DocumentTextIcon,
  CalendarIcon,
  CloudArrowUpIcon,
  ChartBarIcon,
  ArrowRightIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCertificates: 0,
    todayCertificates: 0,
    monthCertificates: 0,
  });
  const [recentCertificates, setRecentCertificates] = useState([]);
  const [domainStats, setDomainStats] = useState([]);
  const [recentBatches, setRecentBatches] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await certificateAPI.getStats();
      const { data } = response.data;
      
      setStats(data.stats);
      setRecentCertificates(data.recentCertificates);
      setDomainStats(data.domainStats);
      setRecentBatches(data.recentBatches);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Overview of your certificate verification system
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/upload" className="btn-primary">
              <CloudArrowUpIcon className="h-5 w-5 mr-2" />
              Upload Excel
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-primary-500 to-primary-600 text-white">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-100 text-sm font-medium">
                    Total Certificates
                  </p>
                  <p className="text-3xl font-bold mt-1">{stats.totalCertificates}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <DocumentTextIcon className="h-8 w-8" />
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">
                    Added Today
                  </p>
                  <p className="text-3xl font-bold mt-1">{stats.todayCertificates}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <CalendarIcon className="h-8 w-8" />
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">
                    This Month
                  </p>
                  <p className="text-3xl font-bold mt-1">{stats.monthCertificates}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">
                  <ChartBarIcon className="h-8 w-8" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Certificates */}
          <Card>
            <Card.Header className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Certificates
              </h2>
              <Link
                to="/admin/certificates"
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
              >
                View All
                <ArrowRightIcon className="h-4 w-4 ml-1" />
              </Link>
            </Card.Header>
            <Card.Body className="p-0">
              {recentCertificates.length > 0 ? (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentCertificates.map((cert) => (
                    <div
                      key={cert._id}
                      className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {cert.studentName}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {cert.internshipDomain}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                            {cert.certificateId}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {formatDate(cert.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                  No certificates yet. Start by uploading an Excel file.
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Domain Statistics */}
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Certificates by Domain
              </h2>
            </Card.Header>
            <Card.Body>
              {domainStats.length > 0 ? (
                <div className="space-y-4">
                  {domainStats.map((domain, index) => {
                    const percentage = Math.round(
                      (domain.count / stats.totalCertificates) * 100
                    );
                    return (
                      <div key={index}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {domain._id}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {domain.count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  No domain statistics available yet.
                </div>
              )}
            </Card.Body>
          </Card>
        </div>

        {/* Recent Upload Batches */}
        {recentBatches.length > 0 && (
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                <ClockIcon className="h-5 w-5 mr-2" />
                Recent Upload History
              </h2>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentBatches.map((batch, index) => (
                  <div
                    key={index}
                    className="px-6 py-4 flex justify-between items-center"
                  >
                    <div>
                      <p className="text-sm font-mono text-gray-600 dark:text-gray-400">
                        {batch._id}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {formatDate(batch.date)}
                      </p>
                    </div>
                    <span className="badge-info">
                      {batch.count} certificates
                    </span>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/admin/upload"
            className="card p-6 hover:shadow-md transition-shadow group"
          >
            <CloudArrowUpIcon className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600">
              Upload Excel
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Bulk upload certificates from Excel file
            </p>
          </Link>

          <Link
            to="/admin/create"
            className="card p-6 hover:shadow-md transition-shadow group"
          >
            <DocumentTextIcon className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-green-600">
              Create Certificate
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manually create a single certificate
            </p>
          </Link>

          <Link
            to="/verify"
            className="card p-6 hover:shadow-md transition-shadow group"
          >
            <ChartBarIcon className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-600">
              Verify Certificate
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Search and verify certificates
            </p>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
