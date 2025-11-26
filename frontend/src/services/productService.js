import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';

// Get all products with filters
export const getProducts = async (params = {}) => {
  const response = await axios.get(`${API_URL}/products`, { params });
  return response.data;
};

// Get a single product by ID
export const getProduct = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/products/${id}`);
    if (!response.data) {
      throw new Error('No data returned from API');
    }
    return { data: response.data };
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    throw error;
  }
};

// Get featured products
export const getFeaturedProducts = async () => {
  try {
    const response = await axios.get(`${API_URL}/products?featured=true`);
    return response.data.products || [];
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
};

// Get products by category
export const getProductsByCategory = async (categoryId) => {
  const response = await axios.get(`${API_URL}/products/category/${categoryId}`);
  return response.data;
};

// Search products
export const searchProducts = async (query) => {
  const response = await axios.get(`${API_URL}/products/search`, {
    params: { query }
  });
  return response.data;
};

// Create a new product (Admin only)
export const createProduct = async (productData) => {
  const response = await axios.post(`${API_URL}/products`, productData);
  return response.data;
};

// Update a product (Admin only)
export const updateProduct = async (id, productData) => {
  const response = await axios.put(`${API_URL}/products/${id}`, productData);
  return response.data;
};

// Delete a product (Admin only)
export const deleteProduct = async (id) => {
  const response = await axios.delete(`${API_URL}/products/${id}`);
  return response;
};

// Add a product review
export const addReview = async (productId, reviewData) => {
  const response = await axios.post(
    `${API_URL}/products/${productId}/reviews`,
    reviewData,
    {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }
  );
  return response.data;
};

// Get product reviews
export const getProductReviews = async (productId) => {
  try {
    const response = await axios.get(`${API_URL}/products/${productId}/reviews`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching reviews for product ${productId}:`, error);
    throw error;
  }
};

// Delete a product review (Admin or Review Owner only)
export const deleteReview = async (productId, reviewId) => {
  const response = await axios.delete(
    `${API_URL}/products/${productId}/reviews/${reviewId}`,
    {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }
  );
  return response.data;
}; 