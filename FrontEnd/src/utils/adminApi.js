import axios from 'axios';

/**
 * Separate Axios instance for Admin API calls.
 * Uses lmt_admin_token (NOT lmt_token) and redirects to /admin/login on 401.
 * This prevents the customer-token interceptor in api.js from interfering.
 */
const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach admin JWT to every request
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lmt_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle admin-specific errors
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    if (error.response?.status === 401) {
      localStorage.removeItem('lmt_admin_token');
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject({ message, status: error.response?.status });
  }
);

export default adminApi;
