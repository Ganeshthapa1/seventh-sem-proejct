import axios from "axios";
import * as authService from "./authService";
import * as productService from "./productService";
import * as cartService from "./cartService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8088/api";

// Set up axios instance with common configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // Don't use withCredentials for token-based auth, as it can cause CORS issues
  withCredentials: false,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle connection refused errors
    if (error.code === "ERR_CONNECTION_REFUSED") {
      console.error(
        "Connection refused. Please check if the server is running."
      );
      return Promise.reject({
        ...error,
        message: "Unable to connect to the server. Please try again later.",
      });
    }

    // Log all API errors for debugging
    console.log("API Error:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
    });

    // Special handling for 401 errors (except login/register)
    if (
      error.response?.status === 401 &&
      !error.config.url.includes("/auth/login") &&
      !error.config.url.includes("/auth/register")
    ) {
      console.log("Authentication error detected:", error.config.url);

      // Only clear tokens if it's not a token validation request
      if (!error.config.url.includes("/auth/me")) {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        localStorage.removeItem("userRole");
        sessionStorage.removeItem("token");
      }

      // Return a specific error object for handling in components
      return Promise.reject({
        ...error,
        isAuthError: true,
        message: "Session expired. Please login again.",
      });
    }
    return Promise.reject(error);
  }
);

// Authentication Services
export const loginUser = async (email, password) => {
  try {
    console.log(`Attempting to login with: ${email} to ${API_URL}/auth/login`);
    const response = await api.post("/auth/login", { email, password });
    console.log("Login response:", response.data);
    return response;
  } catch (error) {
    console.error(
      "Login error details:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const registerUser = (userData) => {
  return api.post("/auth/register", userData);
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get("/auth/me");
    return { data: { user: response.data } };
  } catch (error) {
    console.error("Get current user error:", error);
    throw error;
  }
};

export const updateProfile = (userData) => {
  return api.put("/auth/profile", userData);
};

// Product Services
export const getProducts = (params) => {
  return api.get("/products", { params });
};

export const getProduct = (id) => {
  return api.get(`/products/${id}`);
};

export const getFeaturedProducts = async () => {
  const response = await api.get("/products/featured");
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

// Category API functions
export const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data;
};

export const getCategory = async (id) => {
  const response = await api.get(`/categories/${id}`);
  return response.data;
};

export const createCategory = async (categoryData) => {
  const response = await api.post("/categories", categoryData);
  return response.data;
};

export const updateCategory = async (id, categoryData) => {
  const response = await api.put(`/categories/${id}`, categoryData);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
};

// Payment related API calls
export const initiatePayment = async (orderId, paymentMethod) => {
  const response = await api.post(`/payments/initiate`, {
    orderId,
    paymentMethod,
  });
  return response.data;
};

export const verifyPayment = async (paymentData) => {
  const response = await api.post(`/payments/verify`, paymentData);
  return response.data;
};

// Cart Services
export const getCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};

export const addToCart = async (productId, quantity) => {
  const response = await api.post("/cart/add", { productId, quantity });
  return response.data;
};

export const updateCartItem = async (productId, quantity) => {
  const response = await api.put(`/cart/update/${productId}`, { quantity });
  return response.data;
};

export const removeFromCart = async (productId) => {
  const response = await api.delete(`/cart/remove/${productId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("/cart/clear");
  return response.data;
};

// Order Services
export const createOrder = async (orderData) => {
  try {
    const response = await api.post("/orders", orderData);
    return response.data;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
};

export const getOrder = async (orderId) => {
  try {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching order:", error);
    throw error;
  }
};

// Add alias for compatibility with any components expecting getOrderDetails
export const getOrderDetails = getOrder;

export const getMyOrders = async () => {
  try {
    const response = await api.get("/orders/my-orders");
    return response.data;
  } catch (error) {
    console.error("Error fetching orders:", error);
    throw error;
  }
};

export const cancelOrder = async (orderId) => {
  try {
    const response = await api.put(`/orders/${orderId}/cancel`);
    return response.data;
  } catch (error) {
    console.error("Error cancelling order:", error);
    throw error;
  }
};

export const updatePaymentStatus = async (orderId, paymentData) => {
  try {
    const response = await api.put(`/orders/${orderId}/payment`, paymentData);
    return response.data;
  } catch (error) {
    console.error("Error updating payment status:", error);
    throw error;
  }
};

// Admin Services
export const getAdminDashboard = () => {
  return api.get("/admin/dashboard");
};

export const getAdminUsers = () => {
  return api.get("/admin/users");
};

export const getAdminProducts = () => {
  return api.get("/admin/products");
};

export const getAdminOrders = () => {
  return api.get("/admin/orders");
};

export const getAdminProfitLoss = (timeRange) => {
  return api.get(`/admin/profit-loss`, { params: { timeRange } });
};

// Admin Order Services
export const getAllOrders = async (params = {}) => {
  try {
    const { page = 1, limit = 10, status } = params;
    let url = `/orders?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching all orders:", error);
    throw error;
  }
};

export const updateOrderStatus = async (orderId, statusData) => {
  try {
    const response = await api.put(`/orders/${orderId}/status`, statusData);
    return response.data;
  } catch (error) {
    console.error("Error updating order status:", error);
    throw error;
  }
};

// Export all services
export { authService, productService, cartService };

export default api;
