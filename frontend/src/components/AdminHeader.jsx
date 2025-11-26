import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../utils/auth';
import '../styles/AdminHeader.css';

// Import icons
import {
  BellIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';

const AdminHeader = ({ toggleSidebar }) => {
  const [user, setUser] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Load user data on mount
  useEffect(() => {
    const userData = getCurrentUser();
    setUser(userData);
  }, []);

  const notifications = [
    {
      id: 1,
      title: 'New Order',
      message: 'You have a new order from John Doe',
      time: '5 min ago',
      read: false,
    },
    {
      id: 2,
      title: 'Low Stock Alert',
      message: 'Handmade Pashmina Shawl is running low on stock',
      time: '1 hour ago',
      read: false,
    },
    {
      id: 3,
      title: 'Payment Received',
      message: 'Payment of $125 received for order #1234',
      time: '3 hours ago',
      read: true,
    },
  ];

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (showSettings) setShowSettings(false);
  };

  const toggleSettings = () => {
    setShowSettings(!showSettings);
    if (showNotifications) setShowNotifications(false);
  };

  return (
    <header className="admin-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <Bars3Icon className="w-6 h-6" />
        </button>
        <div className="search-bar">
          <MagnifyingGlassIcon className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            className="search-input"
          />
        </div>
      </div>
      <div className="header-right">
        <div className="header-item">
          <button
            className="notification-button"
            onClick={toggleNotifications}
          >
            <BellIcon className="w-6 h-6" />
            <span className="notification-badge">
              {notifications.filter(n => !n.read).length}
            </span>
          </button>
          {showNotifications && (
            <div className="dropdown-menu notifications-menu">
              <div className="dropdown-header">
                <h3>Notifications</h3>
                <button className="mark-all-read">Mark all as read</button>
              </div>
              <div className="dropdown-content">
                {notifications.length > 0 ? (
                  notifications.map(notification => (
                    <div
                      key={notification.id}
                      className={`notification-item ${
                        notification.read ? 'read' : ''
                      }`}
                    >
                      <div className="notification-content">
                        <h4 className="notification-title">
                          {notification.title}
                        </h4>
                        <p className="notification-message">
                          {notification.message}
                        </p>
                        <span className="notification-time">
                          {notification.time}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-notifications">
                    No notifications
                  </div>
                )}
              </div>
              <div className="dropdown-footer">
                <button className="view-all">View all notifications</button>
              </div>
            </div>
          )}
        </div>
        <div className="header-item">
          <button className="settings-button" onClick={toggleSettings}>
            <Cog6ToothIcon className="w-6 h-6" />
          </button>
          {showSettings && (
            <div className="dropdown-menu settings-menu">
              <div className="dropdown-header">
                <h3>Settings</h3>
              </div>
              <div className="dropdown-content">
                <div className="settings-item">
                  <h4>Theme</h4>
                  <div className="theme-options">
                    <button className="theme-option light active">Light</button>
                    <button className="theme-option dark">Dark</button>
                  </div>
                </div>
                <div className="settings-item">
                  <h4>Notifications</h4>
                  <div className="toggle-option">
                    <span>Email Notifications</span>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="toggle-option">
                    <span>Push Notifications</span>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="header-item user-profile">
          <div className="user-avatar">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name || 'Admin'}</div>
            <div className="user-role">{user?.role || 'Administrator'}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;