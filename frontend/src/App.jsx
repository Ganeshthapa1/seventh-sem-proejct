import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './styles/index.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import TestPage from './pages/TestPage';
import StandalonePage from './pages/StandalonePage';
import EmergencyPage from './pages/EmergencyPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCategories from './pages/admin/AdminCategories';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';
import NotFound from './pages/NotFound';

function App() {
  // Create a simple layout component that doesn't depend on context
  const SimpleLayout = ({ children }) => (
    <div className="flex flex-col min-h-screen">
      <header className="bg-gray-800 text-white p-4">
        <h1>Simple Header</h1>
      </header>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-gray-800 text-white p-4 text-center">
        <p>Simple Footer</p>
      </footer>
    </div>
  );

  // Standard layout with Navbar and Footer
  const StandardLayout = ({ children }) => (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );

  // Emergency layout with minimal styling
  const EmergencyLayout = ({ children }) => (
    <div className="flex flex-col min-h-screen">
      <header className="bg-gray-800 text-white p-4">
        <h1>Emergency Header</h1>
      </header>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-gray-800 text-white p-4 text-center">
        <p>Emergency Footer</p>
      </footer>
    </div>
  );

  return (
    <Router>
      {/* Global toast notifications without context dependency */}
      <Toaster position="top-right" />
      
      <Routes>
        {/* Standalone routes without authentication */}
        <Route path="/standalone" element={
          <SimpleLayout>
            <StandalonePage />
          </SimpleLayout>
        } />
        
        <Route path="/emergency" element={<EmergencyPage />} />
        
        {/* Emergency direct access routes */}
        <Route path="/emergency-checkout" element={
          <EmergencyLayout>
            <Checkout />
          </EmergencyLayout>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        
        {/* Redirect /home to / */}
        <Route path="/home" element={<Navigate to="/" replace />} />
        
        {/* Test Page Route - No Auth Required */}
        <Route path="/test" element={
          <StandardLayout>
            <TestPage />
          </StandardLayout>
        } />
        
        {/* Regular Routes with standard layout (with footer) */}
        <Route path="/" element={
          <StandardLayout>
            <Home />
          </StandardLayout>
        } />
        
        <Route path="/login" element={
          <StandardLayout>
            <Login />
          </StandardLayout>
        } />
        
        <Route path="/register" element={
          <StandardLayout>
            <Register />
          </StandardLayout>
        } />
        
        <Route path="/products" element={
          <StandardLayout>
            <Products />
          </StandardLayout>
        } />
        
        <Route path="/products/:id" element={
          <StandardLayout>
            <ProductDetails />
          </StandardLayout>
        } />
        
        {/* Cart Route (accessible to all users) */}
        <Route path="/cart" element={
          <StandardLayout>
            <Cart />
          </StandardLayout>
        } />
        
        {/* TEMPORARILY make Checkout directly accessible */}
        <Route path="/checkout" element={
          <StandardLayout>
            <Checkout />
          </StandardLayout>
        } />
        
        {/* Protected User Routes */}
        <Route element={<PrivateRoute />}>
          <Route path="/order-success/:orderId" element={
            <StandardLayout>
              <OrderSuccess />
            </StandardLayout>
          } />
          
          <Route path="/profile" element={
            <StandardLayout>
              <Profile />
            </StandardLayout>
          } />
          
          <Route path="/orders" element={
            <StandardLayout>
              <Orders />
            </StandardLayout>
          } />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={
          <StandardLayout>
            <NotFound />
          </StandardLayout>
        } />
      </Routes>
    </Router>
  );
}

export default App;
