import React, { useState, useEffect } from "react";
import axios from "axios";
import { formatPrice, formatDate } from "../../utils/format";
import toast from "react-hot-toast";
import { EyeIcon } from "@heroicons/react/24/outline";
import "../../styles/AdminOrders.css";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/orders/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/admin/orders/${orderId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Order status updated successfully");

      // Update local state
      setOrders(
        orders.map((order) =>
          order._id === orderId ? { ...order, status } : order
        )
      );

      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status });
      }
    } catch (error) {
      console.error("Error updating order status:", error);
      toast.error("Failed to update order status");
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-orders">
      <div className="orders-header">
        <h1 className="page-title">Orders</h1>
        <div className="status-filter">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="orders-table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id}>
                <td className="order-id">
                  {order.orderNumber || order._id.substring(order._id.length - 8)}
                </td>
                <td>
                  {order.shippingAddress?.fullName || order.user?.name || "Guest"}
                </td>
                <td>{formatDate(order.createdAt)}</td>
                <td className="order-total">
                  {formatPrice(order.total)}
                </td>
                <td>
                  <span className={`status-badge ${order.status}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="view-btn"
                      onClick={() => handleViewDetails(order)}
                    >
                      <EyeIcon className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDetailsModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content order-details-modal">
            <h2 className="modal-title">Order Details</h2>

            <div className="order-info">
              <div className="info-group">
                <span className="info-label">Order ID:</span>
                <span className="info-value">{selectedOrder._id}</span>
              </div>
              <div className="info-group">
                <span className="info-label">Date:</span>
                <span className="info-value">
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>
              <div className="info-group">
                <span className="info-label">Customer:</span>
                <span className="info-value">
                  {selectedOrder.user?.name || "Guest"}
                </span>
              </div>
              <div className="info-group">
                <span className="info-label">Email:</span>
                <span className="info-value">
                  {selectedOrder.user?.email || "N/A"}
                </span>
              </div>
            </div>

            <div className="order-status-update">
              <span className="info-label">Status:</span>
              <select
                value={selectedOrder.status}
                onChange={(e) =>
                  updateOrderStatus(selectedOrder._id, e.target.value)
                }
                className="status-select"
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="shipping-address">
              <h3 className="section-title">Shipping Address</h3>
              <p>{selectedOrder.shippingAddress?.fullName}</p>
              <p>{selectedOrder.shippingAddress?.email}</p>
              <p>{selectedOrder.shippingAddress?.phone}</p>
              <p>{selectedOrder.shippingAddress?.address}</p>
              <p>
                {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.postalCode}
              </p>
              <p>{selectedOrder.shippingAddress?.country || "Nepal"}</p>
            </div>

            <div className="order-items">
              <h3 className="section-title">Order Items</h3>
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
                  {selectedOrder.items.map((item, index) => (
                    <tr key={index}>
                      <td className="product-cell">
                        <div className="product-info">
                          {item.product?.image && (
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="product-image"
                            />
                          )}
                          <span>
                            {item.product?.name || "Product Unavailable"}
                          </span>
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

            <div className="order-summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>{formatPrice(selectedOrder.shippingCost)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount:</span>
                  <span>-{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="summary-row total">
                <span>Total:</span>
                <span>{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
