import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaShoppingCart, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import '../styles/Navbar.css';

// Import utility functions instead of contexts
import { isAuthenticated, isAdmin, getCurrentUser, logout } from '../utils/auth';
import { getCartItemCount } from '../utils/cart';

const Navbar = () => {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminStatus, setAdminStatus] = useState(false);
  const [itemCount, setItemCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Load auth state and cart count on component mount
  useEffect(() => {
    const loadUserData = () => {
      const authStatus = isAuthenticated();
      setAuthenticated(authStatus);
      
      if (authStatus) {
        const userData = getCurrentUser();
        setUser(userData);
        setAdminStatus(isAdmin());
      }
    };
    
    loadUserData();
    
    // Set up an interval to refresh auth status
    const intervalId = setInterval(loadUserData, 60000); // Check every minute
    
    return () => clearInterval(intervalId);
  }, []);
  
  // Load cart item count - this would normally be in a different hook
  // but for simplicity, we're doing it here
  useEffect(() => {
    const loadCartCount = async () => {
      try {
        const cartItems = await getCartItemCount();
        setItemCount(cartItems);
      } catch (error) {
        console.error('Error loading cart count:', error);
        setItemCount(0);
      }
    };
    
    loadCartCount();
    
    // Set up event listener for cart updates
    window.addEventListener('cart-updated', loadCartCount);
    
    return () => {
      window.removeEventListener('cart-updated', loadCartCount);
    };
  }, []);

  // Don't render navbar on admin routes
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    setAuthenticated(false);
    setUser(null);
    setAdminStatus(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Nepali Mart
        </Link>

        <div className="menu-icon" onClick={toggleMenu}>
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </div>

        <ul className={isMenuOpen ? 'nav-menu active' : 'nav-menu'}>
          <li className="nav-item">
            <Link to="/" className="nav-link" onClick={() => setIsMenuOpen(false)}>
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/products" className="nav-link" onClick={() => setIsMenuOpen(false)}>
              Products
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/about" className="nav-link" onClick={() => setIsMenuOpen(false)}>
              About
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/contact" className="nav-link" onClick={() => setIsMenuOpen(false)}>
              Contact
            </Link>
          </li>
        </ul>

        <div className="navbar-icons">
          <Link to="/cart" className="icon-item">
            <FaShoppingCart />
            {itemCount > 0 && (
              <span className="cart-badge">{itemCount}</span>
            )}
          </Link>

          {authenticated ? (
            <div className="user-dropdown">
              <button className="dropdown-btn">
                <FaUser />
                <span className="user-name">{user?.name?.split(' ')[0]}</span>
              </button>
              <div className="dropdown-content">
                <Link to="/profile" onClick={() => setIsMenuOpen(false)}>Profile</Link>
                <Link to="/orders" onClick={() => setIsMenuOpen(false)}>Orders</Link>
                {adminStatus && (
                  <Link to="/admin/dashboard" onClick={() => setIsMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <button onClick={handleLogout}>Logout</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="icon-item">
              <FaUser />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 