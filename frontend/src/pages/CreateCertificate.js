import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { certificateAPI } from '../services/api';
import { AdminLayout, Card, Button, Input, Alert } from '../components';
import toast from 'react-hot-toast';
import { PlusCircleIcon } from '@heroicons/react/24/outline';

const CreateCertificate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '',
    email: '',
    internshipDomain: '',
    startDate: '',
    endDate: '',
    certificateId: '',
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Student name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.internshipDomain.trim()) {
      newErrors.internshipDomain = 'Internship domain is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    } else if (formData.startDate && new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const dataToSend = { ...formData };
      if (!dataToSend.certificateId) {
        delete dataToSend.certificateId; // Let backend auto-generate
      }

      const response = await certificateAPI.create(dataToSend);
      toast.success('Certificate created successfully!');
      
      // Navigate to certificate details
      navigate(`/verify/${response.data.data.certificate.certificateId}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create certificate';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      studentName: '',
      email: '',
      internshipDomain: '',
      startDate: '',
      endDate: '',
      certificateId: '',
    });
    setErrors({});
  };

  const domainOptions = [
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'Artificial Intelligence',
    'Cloud Computing',
    'DevOps',
    'Cyber Security',
    'UI/UX Design',
    'Digital Marketing',
    'Backend Development',
    'Frontend Development',
    'Full Stack Development',
    'Software Testing',
    'Database Management',
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create Certificate
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manually create a new certificate
          </p>
        </div>

        {/* Form Card */}
        <Card>
          <Card.Header>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Certificate Details
            </h2>
          </Card.Header>
          <Card.Body>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Certificate ID (Optional) */}
              <Input
                label="Certificate ID"
                name="certificateId"
                value={formData.certificateId}
                onChange={handleChange}
                placeholder="Leave empty to auto-generate"
                error={errors.certificateId}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 -mt-4">
                If left empty, a unique ID will be auto-generated (e.g., CERT-202402-00001)
              </p>

              {/* Student Name */}
              <Input
                label="Student Name"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                placeholder="Enter student's full name"
                required
                error={errors.studentName}
              />

              {/* Email */}
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="student@example.com"
                required
                error={errors.email}
              />

              {/* Internship Domain */}
              <div>
                <label className="label">
                  Internship Domain <span className="text-red-500">*</span>
                </label>
                <select
                  name="internshipDomain"
                  value={formData.internshipDomain}
                  onChange={handleChange}
                  className={`input ${errors.internshipDomain ? 'input-error' : ''}`}
                >
                  <option value="">Select a domain</option>
                  {domainOptions.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
                {errors.internshipDomain && (
                  <p className="mt-1 text-sm text-red-500">{errors.internshipDomain}</p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Or type a custom domain:
                </p>
                <input
                  type="text"
                  name="internshipDomain"
                  value={formData.internshipDomain}
                  onChange={handleChange}
                  placeholder="Enter custom domain"
                  className="input mt-2"
                />
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Start Date"
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  error={errors.startDate}
                />
                <Input
                  label="End Date"
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  error={errors.endDate}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={handleReset}>
                  Reset
                </Button>
                <Button type="submit" loading={loading}>
                  <PlusCircleIcon className="h-5 w-5 mr-2" />
                  Create Certificate
                </Button>
              </div>
            </form>
          </Card.Body>
        </Card>

        {/* Info Alert */}
        <Alert
          type="info"
          title="After Creation"
          message="Once created, you'll be redirected to view the certificate details. You can download the PDF certificate from there."
        />
      </div>
    </AdminLayout>
  );
};

export default CreateCertificate;
