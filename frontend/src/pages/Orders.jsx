import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaShoppingBag, FaChevronDown, FaChevronUp, FaExclamationCircle, FaSpinner } from 'react-icons/fa';
import { formatPrice, formatDate } from '../utils/format';
import '../styles/Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState({});

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Authentication token not found');
      }
      
      const response = await axios.get(`${API_URL}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError(error.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const statusMap = {
      'pending': 'status-pending',
      'processing': 'status-processing',
      'packed': 'status-processing',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled',
      'returned': 'status-cancelled'
    };
    
    return statusMap[status] || 'status-pending';
  };

  const toggleOrderDetails = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationCircle className="error-icon" />
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button className="retry-button" onClick={fetchOrders}>
          Try Again
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="empty-orders">
        <FaShoppingBag className="empty-icon" />
        <h2>No orders yet</h2>
        <p>You haven't placed any orders yet. Start shopping to see your order history here.</p>
        <Link to="/products" className="shop-button">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <h1 className="orders-title">My Orders</h1>
      
      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <div className="order-header-left">
                <div className="order-id">
                  <span className="label">Order ID:</span>
                  <span className="value">{order.orderNumber || order._id.substring(order._id.length - 8)}</span>
                </div>
                <div className="order-date">
                  <span className="label">Date:</span>
                  <span className="value">{formatDate(order.createdAt)}</span>
                </div>
              </div>
              
              <div className="order-header-right">
                <div className="order-total">
                  <span className="label">Total:</span>
                  <span className="value">{formatPrice(order.total)}</span>
                </div>
                <div>
                  <span className={`status-badge ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="order-summary">
              <div>
                <span>{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</span>
              </div>
              <button 
                className="details-toggle"
                onClick={() => toggleOrderDetails(order._id)}
              >
                {expandedOrders[order._id] ? (
                  <>
                    Hide Details
                    <FaChevronUp />
                  </>
                ) : (
                  <>
                    View Details
                    <FaChevronDown />
                  </>
                )}
              </button>
            </div>
            
            {expandedOrders[order._id] && (
              <div className="order-details">
                <div className="items-list">
                  <h3>Items</h3>
                  <div className="items-table-container">
                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item, index) => (
                          <tr key={index}>
                            <td className="product-cell">
                              <div className="product-info">
                                {item.image && (
                                  <img 
                                    src={item.image} 
                                    alt={item.name} 
                                    className="product-image"
                                  />
                                )}
                                <span className="product-name">{item.name}</span>
                              </div>
                            </td>
                            <td>{formatPrice(item.price)}</td>
                            <td>{item.quantity}</td>
                            <td>{formatPrice(item.price * item.quantity)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="order-info-grid">
                  <div className="shipping-address">
                    <h3>Shipping Address</h3>
                    <p>{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.address}</p>
                    <p>
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                    </p>
                    <p>{order.shippingAddress.country}</p>
                    <p>Phone: {order.shippingAddress.phone}</p>
                    <p>Email: {order.shippingAddress.email}</p>
                  </div>
                  
                  <div className="payment-info">
                    <h3>Payment Information</h3>
                    <p>Method: {order.paymentInfo.method.replace('_', ' ').toUpperCase()}</p>
                    <p>Status: {order.paymentInfo.status.replace('_', ' ').toUpperCase()}</p>
                    {order.paymentInfo.transactionId && (
                      <p>Transaction ID: {order.paymentInfo.transactionId}</p>
                    )}
                  </div>
                  
                  <div className="order-summary-details">
                    <h3>Order Summary</h3>
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Shipping:</span>
                      <span>{formatPrice(order.shipping)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Tax:</span>
                      <span>{formatPrice(order.tax)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="summary-row">
                        <span>Discount:</span>
                        <span>-{formatPrice(order.discount)}</span>
                      </div>
                    )}
                    <div className="summary-row total">
                      <span>Total:</span>
                      <span>{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </div>
                
                {/* Only show cancel button if order is in a cancellable state */}
                {['pending', 'processing'].includes(order.status) && (
                  <div className="order-actions">
                    <button 
                      className="cancel-order-btn"
                      onClick={() => {
                        // Implement order cancellation functionality
                        if (window.confirm('Are you sure you want to cancel this order?')) {
                          // Call cancel API endpoint
                          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
                          const token = localStorage.getItem('token');
                          
                          axios.put(`${API_URL}/orders/${order._id}/cancel`, {}, {
                            headers: { Authorization: `Bearer ${token}` }
                          })
                          .then(() => {
                            // Update the order in state
                            setOrders(orders.map(o => 
                              o._id === order._id ? {...o, status: 'cancelled'} : o
                            ));
                            alert('Order cancelled successfully');
                          })
                          .catch(err => {
                            console.error('Error cancelling order:', err);
                            alert('Failed to cancel order: ' + (err.response?.data?.message || err.message));
                          });
                        }
                      }}
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders; 