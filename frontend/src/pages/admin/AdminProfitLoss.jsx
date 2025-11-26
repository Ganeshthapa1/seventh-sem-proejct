import React, { useState, useEffect } from "react";
import axios from "axios";
import { formatPrice, formatNumber } from "../../utils/format";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "../../styles/AdminProfitLoss.css";

const AdminProfitLoss = () => {
  const [loading, setLoading] = useState(true);
  const [profitData, setProfitData] = useState({
    totalSales: 0,
    totalCommission: 0,
    totalProfit: 0,
    monthlySales: [],
    categoryBreakdown: [],
  });
  const [timeRange, setTimeRange] = useState("year");

  useEffect(() => {
    fetchProfitData();
  }, [timeRange]);

  const fetchProfitData = async () => {
    try {
      setLoading(true);
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/admin/profit-loss?timeRange=${timeRange}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setProfitData(response.data);
    } catch (error) {
      console.error("Error fetching profit data:", error);
      toast.error("Failed to load profit and loss data");

      // Set sample data for demonstration
      setSampleData();
    } finally {
      setLoading(false);
    }
  };

  const setSampleData = () => {
    // Sample data for demonstration purposes
    const monthlySales = [
      { name: "Jan", sales: 45000, commission: 4500, profit: 9000 },
      { name: "Feb", sales: 52000, commission: 5200, profit: 10400 },
      { name: "Mar", sales: 49000, commission: 4900, profit: 9800 },
      { name: "Apr", sales: 63000, commission: 6300, profit: 12600 },
      { name: "May", sales: 58000, commission: 5800, profit: 11600 },
      { name: "Jun", sales: 71000, commission: 7100, profit: 14200 },
      { name: "Jul", sales: 85000, commission: 8500, profit: 17000 },
      { name: "Aug", sales: 79000, commission: 7900, profit: 15800 },
      { name: "Sep", sales: 94000, commission: 9400, profit: 18800 },
      { name: "Oct", sales: 102000, commission: 10200, profit: 20400 },
      { name: "Nov", sales: 110000, commission: 11000, profit: 22000 },
      { name: "Dec", sales: 125000, commission: 12500, profit: 25000 },
    ];

    const categoryBreakdown = [
      { name: "Electronics", value: 35 },
      { name: "Clothing", value: 25 },
      { name: "Home & Kitchen", value: 20 },
      { name: "Books", value: 10 },
      { name: "Others", value: 10 },
    ];

    const totalSales = monthlySales.reduce(
      (sum, month) => sum + month.sales,
      0
    );
    const totalCommission = monthlySales.reduce(
      (sum, month) => sum + month.commission,
      0
    );
    const totalProfit = monthlySales.reduce(
      (sum, month) => sum + month.profit,
      0
    );

    setProfitData({
      totalSales,
      totalCommission,
      totalProfit,
      monthlySales,
      categoryBreakdown,
    });
  };

  const COLORS = [
    "#4f46e5",
    "#3b82f6",
    "#0ea5e9",
    "#06b6d4",
    "#14b8a6",
    "#10b981",
  ];

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-profit-loss">
      <div className="profit-header">
        <h1 className="page-title">Profit & Loss</h1>
        <div className="time-filter">
          <label htmlFor="timeRange">Time Range:</label>
          <select
            id="timeRange"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-content">
            <h3 className="stat-title">Total Sales</h3>
            <p className="stat-value">{formatPrice(profitData.totalSales)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <h3 className="stat-title">Commission Earned</h3>
            <p className="stat-value">
              {formatPrice(profitData.totalCommission)}
            </p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <h3 className="stat-title">Total Profit</h3>
            <p className="stat-value">{formatPrice(profitData.totalProfit)}</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Monthly Sales & Profit</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={profitData.monthlySales}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatPrice(value)}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Legend />
                <Bar dataKey="sales" name="Sales" fill="#4f46e5" />
                <Bar dataKey="commission" name="Commission" fill="#10b981" />
                <Bar dataKey="profit" name="Profit" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Sales by Category</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={profitData.categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {profitData.categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="profit-details">
        <h3 className="section-title">Detailed Breakdown</h3>
        <div className="details-table-container">
          <table className="details-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Sales</th>
                <th>Commission</th>
                <th>Profit</th>
                <th>Profit Margin</th>
              </tr>
            </thead>
            <tbody>
              {profitData.monthlySales.map((month, index) => (
                <tr key={index}>
                  <td>{month.name}</td>
                  <td>{formatPrice(month.sales)}</td>
                  <td>{formatPrice(month.commission)}</td>
                  <td>{formatPrice(month.profit)}</td>
                  <td>{((month.profit / month.sales) * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <strong>Total</strong>
                </td>
                <td>
                  <strong>{formatPrice(profitData.totalSales)}</strong>
                </td>
                <td>
                  <strong>{formatPrice(profitData.totalCommission)}</strong>
                </td>
                <td>
                  <strong>{formatPrice(profitData.totalProfit)}</strong>
                </td>
                <td>
                  <strong>
                    {(
                      (profitData.totalProfit / profitData.totalSales) *
                      100
                    ).toFixed(2)}
                    %
                  </strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProfitLoss;
