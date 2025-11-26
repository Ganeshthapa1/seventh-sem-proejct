import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8088/api";

// Set up axios instance with common configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Guest cart functions

// Create a new guest ID
export const createGuestId = async () => {
  try {
    const response = await api.post("/guest-cart/create");
    return response.data;
  } catch (error) {
    console.error("Cart service - Error creating guest ID:", error);
    throw error;
  }
};

// Get guest cart by guestId
export const getGuestCart = async (guestId) => {
  try {
    console.log("Cart service - Getting guest cart for:", guestId);
    const response = await api.get(`/guest-cart/${guestId}`);
    console.log("Cart service - getGuestCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error getting guest cart:", error);
    throw error;
  }
};

// Add item to guest cart
export const addToGuestCart = async (guestId, productId, quantity = 1, variant = null) => {
  try {
    const payload = { productId, quantity };
    if (variant) payload.variant = variant;
    
    console.log("Cart service - Adding to guest cart:", { guestId, ...payload });
    const response = await api.post(`/guest-cart/${guestId}/add`, payload);
    console.log("Cart service - addToGuestCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error adding to guest cart:", error);
    throw error;
  }
};

// Update guest cart item quantity
export const updateGuestCartItem = async (guestId, productId, quantity) => {
  try {
    console.log("Cart service - Updating guest cart item:", { guestId, productId, quantity });
    const response = await api.put(`/guest-cart/${guestId}/update/${productId}`, { quantity });
    console.log("Cart service - updateGuestCartItem response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error updating guest cart item:", error);
    throw error;
  }
};

// Remove item from guest cart
export const removeFromGuestCart = async (guestId, productId) => {
  try {
    console.log("Cart service - Removing from guest cart:", { guestId, productId });
    const response = await api.delete(`/guest-cart/${guestId}/remove/${productId}`);
    console.log("Cart service - removeFromGuestCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error removing from guest cart:", error);
    throw error;
  }
};

// Clear guest cart
export const clearGuestCart = async (guestId) => {
  try {
    console.log("Cart service - Clearing guest cart:", guestId);
    const response = await api.delete(`/guest-cart/${guestId}/clear`);
    console.log("Cart service - clearGuestCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error clearing guest cart:", error);
    throw error;
  }
};

// Transfer guest cart to user cart
export const transferGuestCart = async (guestId, userId) => {
  try {
    console.log("Cart service - Transferring guest cart:", { guestId, userId });
    const response = await api.post(`/guest-cart/${guestId}/transfer/${userId}`);
    console.log("Cart service - transferGuestCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error transferring guest cart:", error);
    throw error;
  }
};

// Regular cart functions (for authenticated users)

// Get user's cart
export const getCart = async () => {
  try {
    console.log("Cart service - Getting cart");
    const response = await api.get("/cart");
    console.log("Cart service - getCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error getting cart:", error);
    throw error;
  }
};

// Add item to cart
export const addToCart = async (productId, quantity = 1, variant = null) => {
  try {
    const payload = { productId, quantity };
    if (variant) payload.variant = variant;
    
    console.log("Cart service - Adding to cart:", payload);
    const response = await api.post("/cart/add", payload);
    console.log("Cart service - addToCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error adding to cart:", error);
    throw error;
  }
};

// Update cart item quantity
export const updateCartItem = async (productId, quantity) => {
  try {
    console.log("Cart service - Updating cart item:", { productId, quantity });
    const response = await api.put(`/cart/update/${productId}`, { quantity });
    console.log("Cart service - updateCartItem response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error updating cart item:", error);
    throw error;
  }
};

// Remove item from cart
export const removeFromCart = async (productId) => {
  try {
    console.log("Cart service - Removing from cart:", productId);
    const response = await api.delete(`/cart/remove/${productId}`);
    console.log("Cart service - removeFromCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error removing from cart:", error);
    throw error;
  }
};

// Clear cart
export const clearCart = async () => {
  try {
    console.log("Cart service - Clearing cart");
    const response = await api.delete("/cart/clear");
    console.log("Cart service - clearCart response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Cart service - Error clearing cart:", error);
    throw error;
  }
};

// Apply coupon to cart
export const applyCoupon = async (couponCode) => {
  try {
    const response = await api.post(
      "/cart/apply-coupon",
      { couponCode },
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error applying coupon:", error);
    throw error;
  }
};

// Remove coupon from cart
export const removeCoupon = async () => {
  try {
    const response = await api.delete("/cart/remove-coupon");
    return response.data;
  } catch (error) {
    console.error("Error removing coupon:", error);
    throw error;
  }
};
