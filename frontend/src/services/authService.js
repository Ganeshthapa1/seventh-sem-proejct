import axios from "axios";

// Use the environment variable or fallback to a default URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8088/api";

console.log("Using API URL:", API_URL); // Debug log to verify the URL

// Create an axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // Add timeout to prevent hanging requests
  timeout: 10000,
});

// Add a request interceptor to include the token in all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If 401 response returned from api, logout user
      logout();
    }
    return Promise.reject(error);
  }
);

export const login = async (email, password) => {
  try {
    console.log(
      `Attempting to login with email: ${email} to ${API_URL}/auth/login`
    );

    const response = await api.post(`/auth/login`, { email, password });
    console.log("Login response:", response.data);

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
        })
      );
    }
    return response.data;
  } catch (error) {
    console.error("Login error details:", {
      message: error.message,
      code: error.code,
      response: error.response,
      request: error.request
        ? "Request was made but no response received"
        : "No request was made",
    });
    throw error;
  }
};

export const register = async (userData) => {
  try {
    const response = await api.post(`/auth/register`, userData);
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
        })
      );
    }
    return response.data;
  } catch (error) {
    console.error("Registration error:", error.response?.data || error.message);
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Error parsing user from localStorage:", error);
    // If there's an error parsing, clear the corrupted data
    localStorage.removeItem("user");
    return null;
  }
};

export const updateProfile = async (userData) => {
  try {
    const response = await api.put(`/auth/profile`, userData);

    // Update user in localStorage
    const currentUser = getCurrentUser();
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        ...response.data,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }

    return response.data;
  } catch (error) {
    console.error(
      "Update profile error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const changePassword = async (passwords) => {
  try {
    const response = await api.put(`/auth/change-password`, passwords);
    return response.data;
  } catch (error) {
    console.error(
      "Change password error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await api.post(`/auth/forgot-password`, { email });
    return response.data;
  } catch (error) {
    console.error(
      "Forgot password error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const resetPassword = async (token, password) => {
  try {
    const response = await api.post(`/auth/reset-password`, {
      token,
      password,
    });
    return response.data;
  } catch (error) {
    console.error(
      "Reset password error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
