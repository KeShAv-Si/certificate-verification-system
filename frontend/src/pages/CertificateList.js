import React, { useState, useEffect } from 'react';
import { certificateAPI } from '../services/api';
import { AdminLayout, Card, Button, Table, LoadingSpinner, Modal, Alert } from '../components';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentArrowDownIcon,
} from '@heroicons/react/24/outline';

const CertificateList = () => {
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, certificate: null });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCertificates();
  }, [pagination.page, search]);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const response = await certificateAPI.getAll({
        page: pagination.page,
        limit: pagination.limit,
        search,
      });
      setCertificates(response.data.data.certificates);
      setPagination((prev) => ({
        ...prev,
        ...response.data.data.pagination,
      }));
    } catch (error) {
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 }));
    fetchCertificates();
  };

  const handleDownload = async (certificateId) => {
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
      toast.success('Certificate downloaded');
    } catch (error) {
      toast.error('Failed to download certificate');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.certificate) return;

    setDeleting(true);
    try {
      await certificateAPI.delete(deleteModal.certificate.certificateId);
      toast.success('Certificate deleted successfully');
      setDeleteModal({ open: false, certificate: null });
      fetchCertificates();
    } catch (error) {
      toast.error('Failed to delete certificate');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await certificateAPI.export();
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificates-export-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Certificates exported');
    } catch (error) {
      toast.error('Failed to export certificates');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              All Certificates
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage and view all issued certificates
            </p>
          </div>
          <Button onClick={handleExport} variant="secondary">
            <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Search */}
        <Card>
          <Card.Body>
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by certificate ID, name, email, or domain..."
                  className="input pl-10"
                />
              </div>
              <Button type="submit">Search</Button>
            </form>
          </Card.Body>
        </Card>

        {/* Table */}
        <Card>
          <Card.Body className="p-0">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
              </div>
            ) : certificates.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  {search ? 'No certificates found matching your search.' : 'No certificates yet.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <Table.Head>
                    <Table.Row>
                      <Table.Header>Certificate ID</Table.Header>
                      <Table.Header>Student Name</Table.Header>
                      <Table.Header>Email</Table.Header>
                      <Table.Header>Domain</Table.Header>
                      <Table.Header>Duration</Table.Header>
                      <Table.Header>Created</Table.Header>
                      <Table.Header>Actions</Table.Header>
                    </Table.Row>
                  </Table.Head>
                  <Table.Body>
                    {certificates.map((cert) => (
                      <Table.Row key={cert._id}>
                        <Table.Cell>
                          <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                            {cert.certificateId}
                          </span>
                        </Table.Cell>
                        <Table.Cell className="font-medium">
                          {cert.studentName}
                        </Table.Cell>
                        <Table.Cell className="text-gray-500 dark:text-gray-400">
                          {cert.email}
                        </Table.Cell>
                        <Table.Cell>
                          <span className="badge-info">{cert.internshipDomain}</span>
                        </Table.Cell>
                        <Table.Cell className="text-gray-500 dark:text-gray-400 text-xs">
                          {formatDate(cert.startDate)} - {formatDate(cert.endDate)}
                        </Table.Cell>
                        <Table.Cell className="text-gray-500 dark:text-gray-400 text-xs">
                          {formatDate(cert.createdAt)}
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex items-center gap-2">
                            <a
                              href={`/verify/${cert.certificateId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                              title="View"
                            >
                              <EyeIcon className="h-4 w-4 text-gray-500" />
                            </a>
                            <button
                              onClick={() => handleDownload(cert.certificateId)}
                              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                              title="Download PDF"
                            >
                              <ArrowDownTrayIcon className="h-4 w-4 text-primary-600" />
                            </button>
                            <button
                              onClick={() => setDeleteModal({ open: true, certificate: cert })}
                              className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                              title="Delete"
                            >
                              <TrashIcon className="h-4 w-4 text-red-500" />
                            </button>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} results
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page === 1}
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page === pagination.pages}
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Delete Modal */}
        <Modal
          isOpen={deleteModal.open}
          onClose={() => setDeleteModal({ open: false, certificate: null })}
          title="Delete Certificate"
        >
          <div className="space-y-4">
            <Alert
              type="warning"
              title="Warning"
              message="This action cannot be undone. The certificate will be permanently deleted."
            />
            {deleteModal.certificate && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Certificate ID:</strong> {deleteModal.certificate.certificateId}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Student:</strong> {deleteModal.certificate.studentName}
                </p>
              </div>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setDeleteModal({ open: false, certificate: null })}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                loading={deleting}
              >
                Delete Certificate
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default CertificateList;
