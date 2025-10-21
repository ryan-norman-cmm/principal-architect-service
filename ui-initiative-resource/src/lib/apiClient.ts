import axios from 'axios';

/**
 * Get API base URL at runtime to support dynamic configuration
 * Resolves to API on port 3001 on the same host as the UI
 */
const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    // Always use port 3001 for the API, same host as UI
    url.port = '3001';
    // Include /api prefix for all requests
    return `${url.origin}/api`;
  }
  return 'http://localhost:3001/api';
};

/**
 * Axios instance configured for the principal-architect-service API
 * Includes automatic JWT token injection and error handling
 */
export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

/**
 * Request interceptor for adding JWT auth token
 * Token is retrieved from localStorage and added to Authorization header
 */
apiClient.interceptors.request.use(
  config => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for handling common errors
 * - 401: Redirect to login page
 * - Other errors: Pass through for component-level handling
 */
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Clear invalid token
      localStorage.removeItem('jwt_token');
      // Redirect to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
