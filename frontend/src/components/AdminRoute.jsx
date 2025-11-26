import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated, isAdmin } from '../utils/auth';

/**
 * Protected route component that restricts access to admin users only
 */
const AdminRoute = () => {
  // Check if user is authenticated and is an admin
  const authenticated = isAuthenticated();
  const admin = isAdmin();
  
  // If not authenticated, redirect to login
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // If authenticated but not admin, redirect to home page
  if (!admin) {
    return <Navigate to="/" replace />;
  }
  
  // If authenticated and admin, render the child routes
  return <Outlet />;
};

export default AdminRoute; 