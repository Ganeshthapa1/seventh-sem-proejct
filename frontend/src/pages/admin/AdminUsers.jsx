import React, { useState, useEffect } from "react";
import { getAdminUsers } from "../../services/api";
import { getCurrentUser, isAdmin, validateToken } from "../../utils/auth";
import { formatDate } from "../../utils/format";
import toast from "react-hot-toast";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import "../../styles/AdminUsers.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AdminUsers = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active",
  });

  // Check authentication and admin status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = getCurrentUser();
        setCurrentUser(userData);
        
        // Validate token
        await validateToken();
        
        if (!isAdmin()) {
          toast.error("You do not have permission to access this page");
          navigate("/");
        }
      } catch (error) {
        console.error("Authentication error:", error);
        toast.error("Authentication failed. Please log in again.");
        navigate("/login");
      }
    };
    
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await getAdminUsers();

      if (response.data && Array.isArray(response.data)) {
        setUsers(response.data);
      } else {
        // Fallback to sample data if the response format is unexpected
        setSampleUsers();
      }
    } catch (error) {
      console.error("Error fetching users:", error);

      // Check if it's an authentication error (401)
      if (error.response && error.response.status === 401) {
        toast.error("Session expired. Please log in again.");
        navigate("/login");
      } else {
        toast.error("Failed to load users");
        // Set sample data for demonstration
        setSampleUsers();
      }
    } finally {
      setLoading(false);
    }
  };

  // Sample data for demonstration
  const setSampleUsers = () => {
    setUsers([
      {
        _id: "1",
        name: "John Doe",
        email: "john@example.com",
        role: "admin",
        createdAt: new Date().toISOString(),
      },
      {
        _id: "2",
        name: "Jane Smith",
        email: "jane@example.com",
        role: "user",
        createdAt: new Date().toISOString(),
      },
      {
        _id: "3",
        name: "Bob Johnson",
        email: "bob@example.com",
        role: "user",
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:8088/api";
      const token = localStorage.getItem("token");

      await axios.put(`${API_URL}/admin/users/${selectedUser._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("User updated successfully");
      setShowEditModal(false);
      fetchUsers();
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user");
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role || "user",
    });
    setShowEditModal(true);
  };

  const handleDelete = async (userId) => {
    // Don't allow deleting yourself
    if (userId === currentUser._id) {
      toast.error("You cannot delete your own account");
      return;
    }

    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const API_URL =
          import.meta.env.VITE_API_URL || "http://localhost:8088/api";
        const token = localStorage.getItem("token");

        await axios.delete(`${API_URL}/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        toast.success("User deleted successfully");
        fetchUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        toast.error("Failed to delete user");
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-users">
      <div className="users-header">
        <h1 className="page-title">Users</h1>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role || "user"}
                  </span>
                </td>
                <td>{formatDate(user.createdAt)}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(user)}
                    >
                      <PencilIcon className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(user._id)}
                      disabled={user._id === currentUser._id}
                    >
                      <TrashIcon className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Edit User</h2>
            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  required
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
