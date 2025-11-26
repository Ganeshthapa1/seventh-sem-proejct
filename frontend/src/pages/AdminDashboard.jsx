import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { formatPrice, formatDate } from "../utils/format";
import toast from "react-hot-toast";
import "../styles/AdminDashboard.css";

// Import Recharts components
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Import icons
import {
  CurrencyDollarIcon,
  ShoppingBagIcon,
  UserGroupIcon,
  ChartBarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Stats data with percentage changes
  const [stats, setStats] = useState({
    revenue: { value: 125000, change: 10.25 },
    orders: { value: 24, change: 12.2 },
    users: { value: 156, change: -2.4 },
    visitors: { value: 14623, change: 5.6 },
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  // Email chart data
  const emailData = [
    { month: "Jan", sent: 4000, opened: 2400, clicked: 1800 },
    { month: "Feb", sent: 3000, opened: 1398, clicked: 900 },
    { month: "Mar", sent: 2000, opened: 1200, clicked: 800 },
    { month: "Apr", sent: 2780, opened: 1908, clicked: 1400 },
    { month: "May", sent: 1890, opened: 1200, clicked: 900 },
    { month: "Jun", sent: 2390, opened: 1600, clicked: 1100 },
    { month: "Jul", sent: 3490, opened: 2300, clicked: 1700 },
  ];

  // Revenue chart data
  const revenueData = [
    { month: "Jan", product: 4000, service: 2400, affiliate: 1800 },
    { month: "Feb", product: 3000, service: 1398, affiliate: 900 },
    { month: "Mar", product: 2000, service: 1200, affiliate: 800 },
    { month: "Apr", product: 2780, service: 1908, affiliate: 1400 },
    { month: "May", product: 1890, service: 1200, affiliate: 900 },
    { month: "Jun", product: 2390, service: 1600, affiliate: 1100 },
    { month: "Jul", product: 3490, service: 2300, affiliate: 1700 },
  ];

  // Earnings chart data
  const earningsData = [
    { name: "Marketplace", value: 42 },
    { name: "Last Week", value: 28 },
    { name: "Last Month", value: 30 },
  ];

  const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444"];

  // Candidates data
  const candidatesData = [
    {
      id: 1,
      name: "Tiger Nixon",
      position: "System Architect",
      status: "Active",
      age: 61,
      startDate: "2011/04/25",
      salary: "$320,800",
    },
    {
      id: 2,
      name: "Garrett Winters",
      position: "Accountant",
      status: "Active",
      age: 63,
      startDate: "2011/07/25",
      salary: "$170,750",
    },
    {
      id: 3,
      name: "Ashton Cox",
      position: "Junior Technical Author",
      status: "Inactive",
      age: 66,
      startDate: "2009/01/12",
      salary: "$86,000",
    },
    {
      id: 4,
      name: "Cedric Kelly",
      position: "Senior Javascript Developer",
      status: "Active",
      age: 22,
      startDate: "2012/03/29",
      salary: "$433,060",
    },
    {
      id: 5,
      name: "Airi Satou",
      position: "Accountant",
      status: "Inactive",
      age: 33,
      startDate: "2008/11/28",
      salary: "$162,700",
    },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const API_URL =
          import.meta.env.VITE_API_URL || "http://localhost:8088/api";
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        // Fetch dashboard stats
        const response = await axios.get(`${API_URL}/admin/stats`, config);

        if (response.data) {
          // Transform the data to include change percentages
          setStats({
            revenue: {
              value: response.data.stats.revenue,
              change: 10.25, // Example change value
            },
            orders: {
              value: response.data.stats.orders,
              change: 12.2,
            },
            users: {
              value: response.data.stats.users,
              change: -2.4,
            },
            visitors: {
              value: 14623, // Example value
              change: 5.6,
            },
          });
          setRecentOrders(response.data.recentOrders || []);
          setLowStockProducts(response.data.lowStockProducts || []);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Failed to load dashboard data");
        // Load demo data if API fails
        loadDemoData();
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // For demo purposes, if the API call fails or we're in development
  const loadDemoData = () => {
    // Sample data for demonstration
    setRecentOrders([
      {
        _id: "1",
        user: { name: "John Doe" },
        totalAmount: 12500,
        status: "delivered",
        createdAt: new Date(),
      },
      {
        _id: "2",
        user: { name: "Jane Smith" },
        totalAmount: 8750,
        status: "processing",
        createdAt: new Date(Date.now() - 86400000),
      },
      {
        _id: "3",
        user: { name: "Bob Johnson" },
        totalAmount: 5000,
        status: "pending",
        createdAt: new Date(Date.now() - 172800000),
      },
      {
        _id: "4",
        user: { name: "Alice Brown" },
        totalAmount: 15000,
        status: "cancelled",
        createdAt: new Date(Date.now() - 259200000),
      },
    ]);

    setLowStockProducts([
      {
        _id: "1",
        name: "Handmade Pashmina Shawl",
        stock: 3,
        image:
          "https://images.unsplash.com/photo-1606913419164-a8b1227fc98c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
      },
      {
        _id: "2",
        name: "Nepali Tea Collection",
        stock: 5,
        image:
          "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
      },
      {
        _id: "3",
        name: "Handcrafted Singing Bowl",
        stock: 2,
        image:
          "https://images.unsplash.com/photo-1535063406830-27dfae9a1e88?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
      },
    ]);

    setStats({
      revenue: { value: 125000, change: 10.25 },
      orders: { value: 24, change: 12.2 },
      users: { value: 156, change: -2.4 },
      visitors: { value: 14623, change: 5.6 },
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Dashboard</h1>
            <p className="admin-subtitle">
              Welcome back, {user?.name || "Admin"}
            </p>
          </div>
          <Link to="/admin/products/new" className="action-button">
            <PlusIcon className="w-4 h-4 mr-1 inline-block" />
            Add Product
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon revenue">
                <CurrencyDollarIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="stat-value">{formatPrice(stats.revenue.value)}</div>
            <div className="stat-label">Total Sales</div>
            <div
              className={`stat-change ${
                stats.revenue.change >= 0 ? "positive" : "negative"
              }`}
            >
              {stats.revenue.change >= 0 ? (
                <ArrowUpIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.revenue.change)}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon orders">
                <ShoppingBagIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="stat-value">{stats.orders.value}</div>
            <div className="stat-label">New Orders</div>
            <div
              className={`stat-change ${
                stats.orders.change >= 0 ? "positive" : "negative"
              }`}
            >
              {stats.orders.change >= 0 ? (
                <ArrowUpIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.orders.change)}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon users">
                <UserGroupIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="stat-value">{stats.users.value}</div>
            <div className="stat-label">New Users</div>
            <div
              className={`stat-change ${
                stats.users.change >= 0 ? "positive" : "negative"
              }`}
            >
              {stats.users.change >= 0 ? (
                <ArrowUpIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.users.change)}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon visitors">
                <ChartBarIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="stat-value">
              {stats.visitors.value.toLocaleString()}
            </div>
            <div className="stat-label">Unique Visitors</div>
            <div
              className={`stat-change ${
                stats.visitors.change >= 0 ? "positive" : "negative"
              }`}
            >
              {stats.visitors.change >= 0 ? (
                <ArrowUpIcon className="w-4 h-4" />
              ) : (
                <ArrowDownIcon className="w-4 h-4" />
              )}
              <span>{Math.abs(stats.visitors.change)}%</span>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Email Sent</h3>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={emailData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="sent"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                  />
                  <Area
                    type="monotone"
                    dataKey="opened"
                    stackId="1"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                  />
                  <Area
                    type="monotone"
                    dataKey="clicked"
                    stackId="1"
                    stroke="#ffc658"
                    fill="#ffc658"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Revenue</h3>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={revenueData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="product" fill="#8884d8" />
                  <Bar dataKey="service" fill="#82ca9d" />
                  <Bar dataKey="affiliate" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Candidates Table and Earnings Chart */}
        <div className="dashboard-bottom">
          <div className="candidates-card">
            <div className="card-header">
              <h3 className="card-title">Recent Candidates</h3>
              <Link to="/admin/candidates" className="view-all">
                View All
              </Link>
            </div>
            <div className="candidates-table-wrapper">
              <table className="candidates-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Position</th>
                    <th>Status</th>
                    <th>Age</th>
                    <th>Start Date</th>
                    <th>Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {candidatesData.map((candidate) => (
                    <tr key={candidate.id}>
                      <td>{candidate.name}</td>
                      <td>{candidate.position}</td>
                      <td>
                        <span
                          className={`status-badge ${candidate.status.toLowerCase()}`}
                        >
                          {candidate.status}
                        </span>
                      </td>
                      <td>{candidate.age}</td>
                      <td>{candidate.startDate}</td>
                      <td>{candidate.salary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="earnings-card">
            <div className="card-header">
              <h3 className="card-title">Monthly Earnings</h3>
            </div>
            <div className="earnings-content">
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
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {earningsData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="earnings-info">
                <div className="earnings-value">$42,500</div>
                <div className="earnings-label">Monthly Earnings</div>
              </div>
            </div>
          </div>
        </div>

        {/* Original Recent Orders Section */}
        <div className="admin-sections">
          <div className="admin-section">
            <div className="section-header">
              <h2 className="section-title">Recent Orders</h2>
              <Link to="/admin/orders" className="view-all">
                View All
              </Link>
            </div>

            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.substring(0, 8)}</td>
                    <td>{order.user.name}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatPrice(order.totalAmount)}</td>
                    <td>
                      <span className={`order-status status-${order.status}`}>
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-section">
            <div className="section-header">
              <h2 className="section-title">Low Stock Products</h2>
              <Link to="/admin/products" className="view-all">
                View All
              </Link>
            </div>

            <div className="low-stock-list">
              {lowStockProducts.map((product) => (
                <div key={product._id} className="stock-item">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="stock-image"
                  />
                  <div className="stock-info">
                    <div className="stock-name">{product.name}</div>
                    <div
                      className={`stock-count ${
                        product.stock < 5 ? "critical" : ""
                      }`}
                    >
                      {product.stock} items left
                    </div>
                  </div>
                  <Link
                    to={`/admin/products/${product._id}/edit`}
                    className="action-button"
                  >
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
