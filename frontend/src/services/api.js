import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  verifyToken: () => api.get('/auth/verify'),
  updatePassword: (data) => api.put('/auth/password', data),
};

// Certificate API
export const certificateAPI = {
  // Public endpoints
  verify: (certificateId) => api.get(`/certificates/verify/${certificateId}`),
  download: (certificateId) => 
    api.get(`/certificates/download/${certificateId}`, { responseType: 'blob' }),
  
  // Admin endpoints
  getAll: (params) => api.get('/certificates', { params }),
  getStats: () => api.get('/certificates/stats'),
  create: (data) => api.post('/certificates/create', data),
  upload: (formData) => api.post('/certificates/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (certificateId) => api.delete(`/certificates/${certificateId}`),
  export: () => api.get('/certificates/export', { responseType: 'blob' }),
};

export default api;
