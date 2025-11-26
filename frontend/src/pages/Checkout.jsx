import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { FaShoppingCart, FaSpinner, FaExclamationTriangle } from 'react-icons/fa';
import '../styles/Checkout.css';

// Import our utility methods
import { isAuthenticated, getCurrentUser } from '../utils/auth';
import { getCartItems, calculateCartTotals } from '../utils/cart';
import { api } from '../utils/auth';
import toast from 'react-hot-toast';

const Checkout = () => {
  console.log('Checkout component rendering');
  
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartTotals, setCartTotals] = useState({
    subtotal: 0,
    shipping: 0,
    tax: 0,
    total: 0
  });
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Bagmati', // Default to Bagmati for Nepal
    postalCode: '',
    paymentMethod: 'cash'
  });
  
  // Pre-fill form with user data if logged in
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setFormData(prevData => ({
        ...prevData,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, []);
  
  // Load cart items
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const items = await getCartItems();
        setCartItems(items);
        
        // Calculate totals
        const totals = calculateCartTotals(items);
        setCartTotals(totals);
        
        setError(null);
      } catch (err) {
        console.error('Error fetching cart:', err);
        setError('Failed to load cart items. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCart();
  }, []);
  
  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    
    try {
      setLoading(true);
      
      // Create order object
      const orderData = {
        items: cartItems.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          image: item.product.image
        })),
        orderNumber: 'ORD-' + Date.now(),
        shippingAddress: {
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode
        },
        paymentInfo: {
          method: formData.paymentMethod,
          status: 'pending'
        },
        subtotal: cartTotals.subtotal,
        tax: cartTotals.tax,
        shipping: cartTotals.shipping,
        total: cartTotals.total
      };
      
      // Submit order
      const response = await api.post('/orders', orderData);
      
      if (response.data && response.data._id) {
        // Clear cart (API will handle this on the backend)
        // Redirect to order success page
        navigate(`/order-success/${response.data._id}`);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Error creating order:', err);
      toast.error(err.response?.data?.message || 'Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Conditional rendering based on cart state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <FaSpinner className="animate-spin text-4xl text-primary" />
        <p className="ml-2 text-xl">Loading checkout...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container mx-auto p-4 text-center">
        <FaExclamationTriangle className="text-4xl text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">Error Loading Checkout</h2>
        <p className="mb-4">{error}</p>
        <button 
          onClick={() => navigate('/cart')}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark"
        >
          Return to Cart
        </button>
      </div>
    );
  }
  
  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto p-4 text-center">
        <FaShoppingCart className="text-4xl text-gray-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
        <p className="mb-4">Add items to your cart before proceeding to checkout.</p>
        <button 
          onClick={() => navigate('/products')}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark"
        >
          Browse Products
        </button>
      </div>
    );
  }
  
  return (
    <div className="checkout-container">
      <h1 className="checkout-title">Checkout</h1>
      
      <div className="checkout-grid">
        {/* Order Summary */}
        <div className="order-summary">
          <h2 className="summary-title">Order Summary</h2>
          
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.product._id} className="cart-item">
                <div className="item-image">
                  {item.product.image && (
                    <img 
                      src={item.product.image} 
                      alt={item.product.name}
                    />
                  )}
                </div>
                <div className="item-details">
                  <h3 className="item-name">{item.product.name}</h3>
                  <p className="item-price">
                    {item.quantity} x {formatPrice(item.product.price)}
                  </p>
                </div>
                <div className="item-total">
                  {formatPrice(item.product.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>
          
          <div className="summary-totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotals.subtotal)}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>{cartTotals.shipping === 0 ? 'Free' : formatPrice(cartTotals.shipping)}</span>
            </div>
            <div className="total-row">
              <span>Tax (13%)</span>
              <span>{formatPrice(cartTotals.tax)}</span>
            </div>
            <div className="total-row final">
              <span>Total</span>
              <span>{formatPrice(cartTotals.total)}</span>
            </div>
          </div>
        </div>
        
        {/* Checkout Form */}
        <div className="shipping-form">
          <h2 className="form-title">Shipping Information</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
            
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">State/Province</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  <option value="">Select State/Province</option>
                  <option value="Bagmati">Bagmati</option>
                  <option value="Gandaki">Gandaki</option>
                  <option value="Karnali">Karnali</option>
                  <option value="Koshi">Koshi</option>
                  <option value="Lumbini">Lumbini</option>
                  <option value="Madhesh">Madhesh</option>
                  <option value="Sudurpashchim">Sudurpashchim</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Postal Code</label>
              <input
                type="text"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="cash">Cash on Delivery</option>
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
              </select>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="place-order-btn"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <FaSpinner className="spinner" />
                  Processing...
                </span>
              ) : (
                'Place Order'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout; 