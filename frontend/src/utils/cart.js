/**
 * Simple cart utility that manages shopping cart operations without context
 */
import { api } from './auth';
import toast from 'react-hot-toast';

/**
 * Get the user's cart items from localStorage or API
 * @returns {Promise<Array>} Cart items
 */
export const getCartItems = async () => {
  try {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    
    if (token) {
      // Authenticated user: get cart from API
      const response = await api.get('/cart');
      
      if (response.data && response.data.items) {
        // Filter out invalid items (without product reference)
        const validItems = response.data.items.filter(item => item.product && item.product._id);
        return validItems;
      }
      return [];
    } else {
      // Guest user: get cart from localStorage
      try {
        const guestCart = localStorage.getItem('guestCart');
        return guestCart ? JSON.parse(guestCart) : [];
      } catch (error) {
        console.error('Error parsing guest cart:', error);
        return [];
      }
    }
  } catch (error) {
    console.error('Error fetching cart:', error);
    toast.error('Failed to load your cart');
    return [];
  }
};

/**
 * Add an item to the cart
 * @param {string} productId Product ID
 * @param {number} quantity Quantity to add
 * @param {Object} variant Optional variant information
 * @returns {Promise<Array>} Updated cart items
 */
export const addToCart = async (productId, quantity = 1, variant = null) => {
  try {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    
    if (token) {
      // Authenticated user: add to cart via API
      const response = await api.post('/cart/add', { productId, quantity, variant });
      
      if (response.data && response.data.items) {
        toast.success('Item added to cart!');
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        return response.data.items.filter(item => item.product && item.product._id);
      }
      return [];
    } else {
      // Guest user: add to local storage cart
      try {
        // Get existing cart
        const guestCart = localStorage.getItem('guestCart');
        const cart = guestCart ? JSON.parse(guestCart) : [];
        
        // Check if product already exists in cart
        const existingItem = cart.find(item => item.product._id === productId);
        
        if (existingItem) {
          // Update existing item quantity
          existingItem.quantity += quantity;
        } else {
          // Fetch product details
          const productResponse = await api.get(`/products/${productId}`);
          
          if (productResponse.data) {
            // Add new item to cart
            cart.push({
              product: productResponse.data,
              quantity,
              variant
            });
          }
        }
        
        // Save updated cart to localStorage
        localStorage.setItem('guestCart', JSON.stringify(cart));
        toast.success('Item added to cart!');
        
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        
        return cart;
      } catch (error) {
        console.error('Error adding to guest cart:', error);
        toast.error('Failed to add item to cart');
        return [];
      }
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    toast.error(error.response?.data?.message || 'Failed to add item to cart');
    return [];
  }
};

/**
 * Update quantity of an item in the cart
 * @param {string} productId Product ID
 * @param {number} quantity New quantity
 * @returns {Promise<Array>} Updated cart items
 */
export const updateCartQuantity = async (productId, quantity) => {
  try {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    
    if (token) {
      // Authenticated user: update via API
      const response = await api.put(`/cart/update/${productId}`, { quantity });
      
      if (response.data && response.data.items) {
        toast.success('Cart updated!');
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        return response.data.items.filter(item => item.product && item.product._id);
      }
      return [];
    } else {
      // Guest user: update in localStorage
      try {
        // Get existing cart
        const guestCart = localStorage.getItem('guestCart');
        let cart = guestCart ? JSON.parse(guestCart) : [];
        
        // Update quantity of matching product
        cart = cart.map(item => {
          if (item.product._id === productId) {
            return { ...item, quantity };
          }
          return item;
        });
        
        // Save updated cart to localStorage
        localStorage.setItem('guestCart', JSON.stringify(cart));
        toast.success('Cart updated!');
        
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        
        return cart;
      } catch (error) {
        console.error('Error updating guest cart:', error);
        toast.error('Failed to update cart');
        return [];
      }
    }
  } catch (error) {
    console.error('Error updating cart:', error);
    toast.error(error.response?.data?.message || 'Failed to update cart');
    return [];
  }
};

/**
 * Remove an item from the cart
 * @param {string} productId Product ID
 * @returns {Promise<Array>} Updated cart items
 */
export const removeFromCart = async (productId) => {
  try {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    
    if (token) {
      // Authenticated user: remove via API
      const response = await api.delete(`/cart/remove/${productId}`);
      
      if (response.data && response.data.items) {
        toast.success('Item removed from cart!');
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        return response.data.items.filter(item => item.product && item.product._id);
      }
      return [];
    } else {
      // Guest user: remove from localStorage
      try {
        // Get existing cart
        const guestCart = localStorage.getItem('guestCart');
        let cart = guestCart ? JSON.parse(guestCart) : [];
        
        // Filter out the product to remove
        cart = cart.filter(item => item.product._id !== productId);
        
        // Save updated cart to localStorage
        localStorage.setItem('guestCart', JSON.stringify(cart));
        toast.success('Item removed from cart!');
        
        // Dispatch event to notify cart update
        window.dispatchEvent(new Event('cart-updated'));
        
        return cart;
      } catch (error) {
        console.error('Error removing from guest cart:', error);
        toast.error('Failed to remove item from cart');
        return [];
      }
    }
  } catch (error) {
    console.error('Error removing from cart:', error);
    toast.error(error.response?.data?.message || 'Failed to remove item from cart');
    return [];
  }
};

/**
 * Clear all items from the cart
 * @returns {Promise<Array>} Empty cart
 */
export const clearCart = async () => {
  try {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    
    if (token) {
      // Authenticated user: clear via API
      await api.delete('/cart/clear');
      toast.success('Cart cleared!');
    } else {
      // Guest user: clear localStorage
      localStorage.removeItem('guestCart');
      toast.success('Cart cleared!');
    }
    
    // Dispatch event to notify cart update
    window.dispatchEvent(new Event('cart-updated'));
    
    return [];
  } catch (error) {
    console.error('Error clearing cart:', error);
    toast.error(error.response?.data?.message || 'Failed to clear cart');
    return [];
  }
};

/**
 * Calculate cart total
 * @param {Array} cartItems Cart items
 * @returns {Object} Cart totals (subtotal, shipping, tax, total)
 */
export const calculateCartTotals = (cartItems = []) => {
  try {
    // Calculate subtotal
    const subtotal = cartItems.reduce(
      (total, item) => total + ((item?.product?.price || 0) * (item?.quantity || 0)), 
      0
    );
    
    // Calculate shipping (free over Rs. 1500)
    const shipping = subtotal > 1500 ? 0 : 150;
    
    // Calculate tax (13% VAT)
    const tax = subtotal * 0.13;
    
    // Calculate total
    const total = subtotal + shipping + tax;
    
    return {
      subtotal,
      shipping,
      tax,
      total
    };
  } catch (error) {
    console.error('Error calculating cart totals:', error);
    return {
      subtotal: 0,
      shipping: 0,
      tax: 0,
      total: 0
    };
  }
};

/**
 * Get the total count of items in cart
 * @returns {Promise<number>} Total item count
 */
export const getCartItemCount = async () => {
  try {
    const cartItems = await getCartItems();
    return cartItems.reduce((total, item) => total + (item?.quantity || 0), 0);
  } catch (error) {
    console.error('Error calculating cart count:', error);
    return 0;
  }
}; 