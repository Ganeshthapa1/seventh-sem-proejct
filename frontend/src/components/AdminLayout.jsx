import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { Bars3Icon, BellIcon, UserCircleIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import '../styles/AdminLayout.css';

// Import auth utilities
import { getCurrentUser, logout } from '../utils/auth';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  
  // Load user data on mount
  useEffect(() => {
    const userData = getCurrentUser();
    setUser(userData);
  }, []);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  return (
    <div className="admin-layout">
      <AdminSidebar isOpen={sidebarOpen} />
      
      <div 
        className={`admin-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`} 
        style={{ 
          marginLeft: sidebarOpen ? '250px' : '80px', 
          width: `calc(100% - ${sidebarOpen ? '250px' : '80px'})`, 
          transition: 'margin-left 0.3s ease, width 0.3s ease',
          minHeight: '100vh'
        }}
      >
        <div className="admin-header">
          <div className="header-left">
            <button 
              className="sidebar-toggle"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            <h1 className="admin-title">Admin Dashboard</h1>
          </div>
          
          <div className="header-right">
            <div className="notification-icon">
              <BellIcon className="w-6 h-6" />
              <span className="notification-badge">3</span>
            </div>
            
            <div className="admin-user-dropdown">
              <div className="admin-user">
                <img 
                  src={user?.avatar || "https://ui-avatars.com/api/?name=Admin&background=random"}
                  alt="Admin"
                  className="admin-avatar"
                />
                <span className="admin-name">{user?.name || "Admin User"}</span>
              </div>
              
              <div className="dropdown-menu">
                <button className="dropdown-item">
                  <UserCircleIcon className="w-5 h-5" />
                  <span>Profile</span>
                </button>
                <button className="dropdown-item" onClick={handleLogout}>
                  <ArrowRightOnRectangleIcon className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <main className="admin-main p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;