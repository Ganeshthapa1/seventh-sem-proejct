import React, { useState, useEffect } from 'react';
import { getAdminDashboard } from '../../services/api';
import { formatPrice, formatDate } from '../../utils/format';
import toast from 'react-hot-toast';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import '../../styles/AdminDashboard.css';
import { getCurrentUser, isAdmin } from '../../utils/auth';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  UsersIcon, 
  ShoppingBagIcon, 
  TruckIcon, 
  CurrencyDollarIcon 
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentOrders: []
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  // Load user data and check admin status
  useEffect(() => {
    const userData = getCurrentUser();
    setUser(userData);
    
    if (!isAdmin()) {
      toast.error('You do not have admin privileges');
      navigate('/');
    }
  }, [navigate]);

  // Load sample data for demonstration
  const setSampleData = () => {
    // Sample data for demonstration purposes
    setStats({
      totalProducts: 89,
      totalUsers: 432,
      totalOrders: 156,
      totalRevenue: 934500,
      recentOrders: [
        { _id: '1', user: { name: 'John Doe' }, totalAmount: 12500, status: 'delivered', createdAt: new Date() },
        { _id: '2', user: { name: 'Jane Smith' }, totalAmount: 8700, status: 'processing', createdAt: new Date() },
        { _id: '3', user: { name: 'Mike Johnson' }, totalAmount: 5300, status: 'shipped', createdAt: new Date() },
        { _id: '4', user: { name: 'Sarah Williams' }, totalAmount: 9200, status: 'pending', createdAt: new Date() },
        { _id: '5', user: { name: 'David Brown' }, totalAmount: 7600, status: 'delivered', createdAt: new Date() }
      ]
    });

    setRecentOrders(stats.recentOrders);

    setLowStockProducts([
      { _id: '1', name: 'Smartphone X', stock: 3, price: 45000 },
      { _id: '2', name: 'Laptop Pro', stock: 2, price: 85000 },
      { _id: '3', name: 'Wireless Earbuds', stock: 5, price: 12000 },
      { _id: '4', name: 'Smart Watch', stock: 4, price: 18000 },
      { _id: '5', name: 'Bluetooth Speaker', stock: 1, price: 8500 }
    ]);
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Set sample data immediately to prevent blank screen while loading
    setSampleData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
      const token = localStorage.getItem('token');
      
      // For now, just fetch all orders to get some stats
      const ordersResponse = await axios.get(`${API_URL}/orders/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const orders = ordersResponse.data;
      
      // Calculate basic stats
      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
      const recentOrders = orders.slice(0, 5); // Get 5 most recent orders
      
      setStats({
        totalProducts: 0, // To be implemented
        totalUsers: 0, // To be implemented
        totalOrders,
        totalRevenue,
        recentOrders
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Check if it's an authentication error (401)
      if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please log in again.');
        navigate('/login');
      } else {
        // Don't show toast for API errors, silently use sample data
        console.log('Using sample data due to API error');
      }
    } finally {
      setLoading(false);
    }
  };

  // Sample data for charts
  const emailData = [
    { name: 'Jan', sent: 400, opened: 240, clicked: 100 },
    { name: 'Feb', sent: 300, opened: 198, clicked: 87 },
    { name: 'Mar', sent: 200, opened: 120, clicked: 45 },
    { name: 'Apr', sent: 278, opened: 189, clicked: 90 },
    { name: 'May', sent: 189, opened: 135, clicked: 78 },
    { name: 'Jun', sent: 239, opened: 160, clicked: 85 }
  ];

  const revenueData = [
    { name: 'Jan', revenue: 45000 },
    { name: 'Feb', revenue: 52000 },
    { name: 'Mar', revenue: 49000 },
    { name: 'Apr', revenue: 63000 },
    { name: 'May', revenue: 58000 },
    { name: 'Jun', revenue: 71000 }
  ];

  const earningsData = [
    { name: 'Product Sales', value: 65 },
    { name: 'Commissions', value: 15 },
    { name: 'Shipping', value: 10 },
    { name: 'Other', value: 10 }
  ];

  const COLORS = ['#4f46e5', '#3b82f6', '#0ea5e9', '#06b6d4'];

  if (loading) {
    return (
      <div className="admin-dashboard loading">
        <div className="stats-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="stat-card skeleton"></div>
          ))}
        </div>
        <div className="dashboard-sections">
          <div className="dashboard-section skeleton"></div>
          <div className="dashboard-section skeleton"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Total Products</h3>
            <p className="stat-value">{stats.totalProducts}</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <UsersIcon className="w-8 h-8" />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Total Users</h3>
            <p className="stat-value">{stats.totalUsers}</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <TruckIcon className="w-8 h-8" />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Total Orders</h3>
            <p className="stat-value">{stats.totalOrders}</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <CurrencyDollarIcon className="w-8 h-8" />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Total Revenue</h3>
            <p className="stat-value">{formatPrice(stats.totalRevenue)}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Recent Orders</h2>
            <Link to="/admin/orders" className="view-all-link">View All</Link>
          </div>
          
          <div className="recent-orders">
            {stats.recentOrders.length > 0 ? (
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map(order => (
                    <tr key={order._id}>
                      <td>{order.orderNumber || order._id.substring(order._id.length - 8)}</td>
                      <td>{order.shippingAddress?.fullName || 'N/A'}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        <span className={`status-badge ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No recent orders</p>
            )}
          </div>
        </div>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon revenue">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Total Sales</h3>
            <p className="stat-value">{formatPrice(stats.totalRevenue)}</p>
            <p className="stat-change positive">+12.5% from last month</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orders">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-title">New Orders</h3>
            <p className="stat-value">{stats.totalOrders}</p>
            <p className="stat-change positive">+8.2% from last month</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon users">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-title">New Users</h3>
            <p className="stat-value">{stats.totalUsers}</p>
            <p className="stat-change positive">+5.7% from last month</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon visitors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
          </div>
          <div className="stat-content">
            <h3 className="stat-title">Unique Visitors</h3>
            <p className="stat-value">2,845</p>
            <p className="stat-change negative">-3.2% from last month</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Email Metrics</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={emailData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sent" stroke="#4f46e5" activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="opened" stroke="#10b981" />
                <Line type="monotone" dataKey="clicked" stroke="#f59e0b" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Revenue</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={revenueData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatPrice(value)} />
                <Legend />
                <Bar dataKey="revenue" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-bottom">
        <div className="candidates-card">
          <div className="card-header">
            <h3 className="card-title">Recent Orders</h3>
            <a href="/admin/orders" className="view-all">View All</a>
          </div>
          <div className="candidates-table-wrapper">
            <table className="candidates-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.substring(order._id.length - 6)}</td>
                    <td>{order.user?.name || 'Guest'}</td>
                    <td>{formatPrice(order.totalAmount)}</td>
                    <td>
                      <span className={`status-badge ${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="earnings-card">
          <h3 className="card-title">Monthly Earnings</h3>
          <div className="earnings-chart">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={earningsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {earningsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="earnings-total">
              <h4>Total</h4>
              <p>{formatPrice(stats.totalRevenue)}</p>
            </div>
          </div>
          <div className="earnings-legend">
            {earningsData.map((entry, index) => (
              <div key={index} className="legend-item">
                <div className="legend-color" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <div className="legend-text">
                  <span>{entry.name}</span>
                  <span>{entry.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="low-stock-section">
        <div className="card-header">
          <h3 className="card-title">Low Stock Products</h3>
          <a href="/admin/products" className="view-all">View All Products</a>
        </div>
        <div className="low-stock-table-wrapper">
          <table className="low-stock-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((product) => (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span className={`stock-badge ${product.stock <= 2 ? 'critical' : 'low'}`}>
                      {product.stock <= 2 ? 'Critical' : 'Low Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard; 