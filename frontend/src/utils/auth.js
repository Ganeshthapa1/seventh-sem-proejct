/**
 * Simple authentication utility that manages user authentication without context
 */
import axios from 'axios';
import toast from 'react-hot-toast';

// API URL configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';

// Create axios instance with authentication interceptor
const authApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token in requests
authApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Login a user with email and password
 * @param {string} email User email
 * @param {string} password User password
 * @returns {Promise<Object>} Response containing user data or error
 */
export const login = async (email, password) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password });
    const { token, user } = response.data;

    // Store token and user data in localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('userData', JSON.stringify(user));

    toast.success('Logged in successfully');
    
    return { success: true, user };
  } catch (error) {
    console.error('Login error:', error);
    toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    return { success: false, error: error.response?.data?.message || 'Login failed' };
  }
};

/**
 * Register a new user
 * @param {Object} userData User data including name, email, password
 * @returns {Promise<Object>} Response containing user data or error
 */
export const register = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    const { token, user } = response.data;

    // Store token and user data in localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('userData', JSON.stringify(user));

    toast.success('Registered successfully');
    
    return { success: true, user };
  } catch (error) {
    console.error('Registration error:', error);
    toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    return { success: false, error: error.response?.data?.message || 'Registration failed' };
  }
};

/**
 * Logout the current user
 */
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userData');
  toast.success('Logged out successfully');
  
  // Redirect to home page
  window.location.href = '/';
};

/**
 * Check if user is logged in
 * @returns {boolean} True if user is authenticated
 */
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  return !!token;
};

/**
 * Get current user data from localStorage
 * @returns {Object|null} User data or null if not logged in
 */
export const getCurrentUser = () => {
  try {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Check if current user is an admin
 * @returns {boolean} True if user is an admin
 */
export const isAdmin = () => {
  const user = getCurrentUser();
  return user?.role === 'admin' || user?.isAdmin === true;
};

/**
 * Validate the current authentication token with the server
 * @returns {Promise<boolean>} True if token is valid
 */
export const validateToken = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;

    const response = await authApi.get('/auth/me');
    
    if (response.data && response.data.user) {
      // Update stored user data
      localStorage.setItem('userData', JSON.stringify(response.data.user));
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Token validation error:', error);
    
    // Clear token if it's invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
    }
    
    return false;
  }
};

// Export the axios instance with auth interceptor
export const api = authApi; 