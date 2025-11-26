import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated } from '../utils/auth';

/**
 * Protected route component that redirects to login if user is not authenticated
 */
const PrivateRoute = () => {
  // Check if user is authenticated using our utility
  const authenticated = isAuthenticated();
  
  // If not authenticated, redirect to login page
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // If authenticated, render the child routes
  return <Outlet />;
};

export default PrivateRoute; 