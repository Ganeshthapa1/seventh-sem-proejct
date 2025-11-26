import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  TruckIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  TagIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import '../styles/AdminSidebar.css';

const AdminSidebar = ({ isOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const navItems = [
    {
      name: 'Dashboard',
      icon: <HomeIcon className="nav-icon" />,
      path: '/admin/dashboard'
    },
    {
      name: 'Users',
      icon: <UsersIcon className="nav-icon" />,
      path: '/admin/users'
    },
    {
      name: 'Products',
      icon: <ShoppingBagIcon className="nav-icon" />,
      path: '/admin/products'
    },
    {
      name: 'Orders',
      icon: <TruckIcon className="nav-icon" />,
      path: '/admin/orders'
    },
    {
      name: 'Categories',
      icon: <TagIcon className="nav-icon" />,
      path: '/admin/categories'
    },
    {
      name: 'Analytics',
      icon: <ChartBarIcon className="nav-icon" />,
      path: '/admin/analytics'
    },
    {
      name: 'Settings',
      icon: <Cog6ToothIcon className="nav-icon" />,
      path: '/admin/settings'
    }
  ];
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <Link to="/admin/dashboard" className="logo-link">
          {isOpen ? (
            <h1 className="sidebar-title">Nepali Mart</h1>
          ) : (
            <h1 className="sidebar-title-small">NM</h1>
          )}
        </Link>
      </div>
      
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navItems.map((item) => (
            <li key={item.path} className="nav-item">
              <Link
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                title={!isOpen ? item.name : ''}
              >
                {item.icon}
                {isOpen && <span className="nav-text">{item.name}</span>}
              </Link>
            </li>
          ))}
          
          <li className="nav-item logout">
            <button
              className="nav-link"
              onClick={handleLogout}
              title={!isOpen ? 'Logout' : ''}
            >
              <ArrowRightOnRectangleIcon className="nav-icon" />
              {isOpen && <span className="nav-text">Logout</span>}
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;