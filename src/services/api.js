import axios from 'axios';
import toast from 'react-hot-toast';

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? '/api' : 'http://localhost:8080');

const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl : `${rawBaseUrl}/`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // AI inference (especially first request) can exceed 10s, so allow ~45s
  timeout: 45000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      const status = error.response.status;
      const message = error.response.data?.message || error.response.data?.error || 'An error occurred';
      
      if (status === 404) {
        return Promise.reject(new Error('Resource not found'));
      } else if (status >= 500) {
        return Promise.reject(new Error('Server error. Please try again later.'));
      } else {
        return Promise.reject(new Error(message));
      }
    } else if (error.request) {
      // Request made but no response (network error)
      console.error('Network error:', error);
      return Promise.reject(new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:8080'));
    } else {
      return Promise.reject(new Error('An unexpected error occurred'));
    }
  }
);

export default api;
