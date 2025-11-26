import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getOrder } from '../services/api';
import { formatPrice } from '../utils/format';
import '../styles/OrderSuccess.css';
import { FaCheckCircle, FaShippingFast, FaBoxOpen, FaUser, FaPhone, FaMapMarkerAlt, FaRegClock } from 'react-icons/fa';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const response = await getOrder(orderId);
        setOrder(response);
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError('Failed to load order details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="order-success-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-success-page">
        <div className="error-container">
          <h2>Something went wrong</h2>
          <p>{error || "Couldn't find the order details"}</p>
          <div className="action-buttons">
            <Link to="/profile" className="primary-button">
              View My Orders
            </Link>
            <Link to="/products" className="secondary-button">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <div className="order-success-container">
        <div className="success-header">
          <FaCheckCircle className="success-icon" />
          <h1 className="success-title">Order Placed Successfully!</h1>
          <p className="success-message">
            Thank you for your order. Your order has been placed and is being processed.
          </p>
        </div>

        <div className="order-details-card">
          <div className="order-info-section">
            <h2 className="section-title">Order Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Order Number:</span>
                <span className="info-value">{order.orderNumber}</span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Date:</span>
                <span className="info-value">{formatDate(order.createdAt)}</span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Payment Method:</span>
                <span className="info-value">{order.paymentInfo.method.replace('_', ' ').toUpperCase()}</span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Payment Status:</span>
                <span className={`info-value status ${order.paymentInfo.status}`}>
                  {order.paymentInfo.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Order Status:</span>
                <span className={`info-value status ${order.status}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          <div className="order-items-section">
            <h2 className="section-title">Order Items</h2>
            <div className="order-items-list">
              {order.items.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-info">
                    <h3 className="item-name">{item.name}</h3>
                    <p className="item-details">
                      {item.quantity} × {formatPrice(item.price)} = {formatPrice(item.quantity * item.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</span>
              </div>
              <div className="summary-row">
                <span>Tax:</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              <div className="summary-total">
                <span>Total:</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="shipping-info-section">
            <h2 className="section-title">Shipping Information</h2>
            <div className="shipping-info">
              <div className="info-row">
                <FaUser className="info-icon" />
                <p>{order.shippingAddress.fullName}</p>
              </div>
              <div className="info-row">
                <FaPhone className="info-icon" />
                <p>{order.shippingAddress.phone}</p>
              </div>
              <div className="info-row">
                <FaMapMarkerAlt className="info-icon" />
                <p>
                  {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state} {order.shippingAddress.postalCode},{' '}
                  {order.shippingAddress.country}
                </p>
              </div>
            </div>
          </div>

          <div className="delivery-info-section">
            <h2 className="section-title">Delivery Information</h2>
            <div className="delivery-timeline">
              <div className={`timeline-step ${order.status !== 'cancelled' ? 'active' : ''}`}>
                <div className="step-icon">
                  <FaBoxOpen />
                </div>
                <div className="step-content">
                  <h3>Order Placed</h3>
                  <p>{formatDate(order.createdAt)}</p>
                </div>
              </div>
              
              <div className={`timeline-step ${['processing', 'shipped', 'delivered'].includes(order.status) ? 'active' : ''}`}>
                <div className="step-icon">
                  <FaRegClock />
                </div>
                <div className="step-content">
                  <h3>Processing</h3>
                  <p>Your order is being prepared</p>
                </div>
              </div>
              
              <div className={`timeline-step ${['shipped', 'delivered'].includes(order.status) ? 'active' : ''}`}>
                <div className="step-icon">
                  <FaShippingFast />
                </div>
                <div className="step-content">
                  <h3>Shipped</h3>
                  <p>{order.status === 'shipped' || order.status === 'delivered' ? 'Your order is on the way' : 'Waiting for shipment'}</p>
                </div>
              </div>
              
              <div className={`timeline-step ${order.status === 'delivered' ? 'active' : ''}`}>
                <div className="step-icon">
                  <FaCheckCircle />
                </div>
                <div className="step-content">
                  <h3>Delivered</h3>
                  <p>{order.status === 'delivered' ? formatDate(order.deliveredAt) : 'Waiting for delivery'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <Link to="/profile" className="primary-button">
            View My Orders
          </Link>
          <Link to="/products" className="secondary-button">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess; 