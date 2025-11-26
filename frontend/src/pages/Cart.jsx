import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { FaTrash, FaArrowLeft, FaShoppingCart } from "react-icons/fa";
import { toast } from "react-hot-toast";
import "../styles/Cart.css";

// Import cart utils
import { getCartItems, removeFromCart, updateCartQuantity, clearCart, calculateCartTotals } from "../utils/cart";

// For image loading
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
const BASE_URL = API_URL.replace('/api', '');

// Image component to handle loading and errors gracefully
const ProductImage = ({ product }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const imageSrc = useMemo(() => {
    if (!product || !product.image) return '/placeholder.jpg';
    return product.image.startsWith('http') 
      ? product.image 
      : `${BASE_URL}${product.image.startsWith('/') ? '' : '/'}${product.image}`;
  }, [product]);
  
  const handleImageLoad = () => setImageLoaded(true);
  const handleImageError = () => {
    console.log("Image load error for:", product?.name);
    setImageError(true);
  };
  
  // If there's an error or no product/image, show placeholder
  if (imageError || !product || !product.image) {
    return (
      <div className="item-image" style={{
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        backgroundColor: '#f3f4f6', 
        color: '#6b7280',
        width: '100px',
        height: '100px'
      }}>
        <span>{product ? 'No Image' : 'Invalid Product'}</span>
      </div>
    );
  }
  
  return (
    <div className="item-image-container">
      {!imageLoaded && (
        <div className="image-placeholder">
          <div className="spinner-small"></div>
        </div>
      )}
      <img
        className="item-image"
        src={imageSrc}
        alt={product.name}
        style={{ display: imageLoaded ? 'block' : 'none' }}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </div>
  );
};

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [itemCount, setItemCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  
  // Load cart data when component mounts
  useEffect(() => {
    console.log("Cart component mounted, refreshing cart");
    refreshCart();
  }, []);
  
  // Function to refresh cart data
  const refreshCart = async () => {
    try {
      setLoading(true);
      const items = await getCartItems();
      setCartItems(items);
      
      // Calculate item count
      const count = items.reduce((total, item) => total + (item?.quantity || 0), 0);
      setItemCount(count);
      
      // Calculate cart total
      const total = items.reduce(
        (total, item) => total + ((item?.product?.price || 0) * (item?.quantity || 0)), 
        0
      );
      setCartTotal(total);
    } catch (error) {
      console.error("Error refreshing cart:", error);
      toast.error("Failed to load your cart");
    } finally {
      setLoading(false);
    }
  };

  // Memoize handlers to prevent unnecessary re-renders
  const handleQuantityChange = useCallback(async (item, newQuantity) => {
    if (item && item.product && newQuantity > 0 && newQuantity <= (item.product.stock || 10)) {
      await updateCartQuantity(item.product._id, newQuantity);
      refreshCart(); // Refresh cart after update
    }
  }, []);

  const handleRemoveItem = useCallback(async (productId, productName) => {
    await removeFromCart(productId);
    toast.success(`${productName} removed from cart`);
    refreshCart(); // Refresh cart after removal
  }, []);

  const handleClearCart = useCallback(async () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      await clearCart();
      toast.success("Cart cleared successfully");
      refreshCart(); // Refresh cart after clearing
    }
  }, []);

  // Memoize calculated values
  const cartCalculations = useMemo(() => {
    const totals = calculateCartTotals(cartItems);
    return {
      shippingEstimate: totals.shipping,
      taxEstimate: totals.tax,
      totalEstimate: totals.total
    };
  }, [cartItems]);

  const { shippingEstimate, taxEstimate, totalEstimate } = cartCalculations;

  // Memoize the cart items to prevent re-rendering
  const memoizedCartItems = useMemo(() => cartItems, [cartItems]);

  if (loading) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-items">
            <h1 className="cart-title">Shopping Cart</h1>
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p className="loading-text">Loading your cart...</p>
            </div>
            
            {/* Skeleton loaders for cart items */}
            {[1, 2].map(i => (
              <div key={`skeleton-${i}`} className="cart-item skeleton-item">
                <div className="skeleton-image"></div>
                <div className="skeleton-details">
                  <div className="skeleton-name"></div>
                  <div className="skeleton-price"></div>
                  <div className="skeleton-actions"></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <h2 className="summary-title">Order Summary</h2>
            <div className="skeleton-summary-row"></div>
            <div className="skeleton-summary-row"></div>
            <div className="skeleton-summary-row"></div>
            <div className="skeleton-total"></div>
            <div className="skeleton-button"></div>
          </div>
        </div>
      </div>
    );
  }

  // Safety check for cartItems
  if (!memoizedCartItems || !Array.isArray(memoizedCartItems)) {
    console.error("Cart items is not an array:", memoizedCartItems);
    return (
      <div className="empty-cart">
        <div className="empty-cart-icon">⚠️</div>
        <h2 className="empty-cart-text">Something went wrong</h2>
        <p className="empty-cart-text">
          We couldn't load your cart. Please try again later.
        </p>
        <Link
          to="/products"
          className="continue-shopping"
        >
          <FaArrowLeft /> Continue Shopping
        </Link>
      </div>
    );
  }

  if (memoizedCartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="empty-cart">
            <FaShoppingCart className="empty-cart-icon" />
            <h2 className="empty-cart-text">Your cart is empty</h2>
            <p className="empty-cart-text">
              Add some items to your cart to continue shopping.
            </p>
            <Link
              to="/products"
              className="continue-shopping"
            >
              <FaArrowLeft /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-items">
          <h1 className="cart-title">
            Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h1>
          <button
            onClick={handleClearCart}
            className="remove-item"
          >
            <FaTrash /> Clear Cart
          </button>

          {memoizedCartItems.map((item, index) => {
            // Skip rendering if item or product is invalid
            if (!item || !item.product) {
              return null;
            }
            
            return (
              <div key={item.product._id || index} className="cart-item">
                <ProductImage product={item.product} />

                <div className="item-details">
                  <h3 className="item-name">
                    <Link to={`/products/${item.product._id}`}>
                      {item.product.name}
                    </Link>
                  </h3>
                  <p className="item-price">
                    {formatPrice(item.product.price)} each × {item.quantity} = {formatPrice(item.product.price * item.quantity)}
                  </p>
                  
                  <div className="item-quantity">
                    <label
                      htmlFor={`quantity-${item.product._id}`}
                      className="quantity-label"
                    >
                      Qty
                    </label>
                    <select
                      id={`quantity-${item.product._id}`}
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(item, Number(e.target.value))
                      }
                      className="quantity-input"
                    >
                      {[...Array(Math.min(10, item.product.stock || 10))].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.product._id, item.product.name)}
                      className="remove-item"
                    >
                      <FaTrash /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          
          <div style={{padding: '1rem'}}>
            <Link
              to="/products"
              className="continue-shopping"
            >
              <FaArrowLeft /> Continue Shopping
            </Link>
          </div>
        </div>

        <div className="cart-summary">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-item">
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
          
          <div className="summary-item">
            <span>Shipping estimate</span>
            <span>{formatPrice(shippingEstimate)}</span>
          </div>
          
          <div className="summary-item">
            <span>Tax estimate (13% VAT)</span>
            <span>{formatPrice(taxEstimate)}</span>
          </div>
          
          <div className="summary-total">
            <span>Order total</span>
            <span>{formatPrice(totalEstimate)}</span>
          </div>

          <div className="checkout-buttons">
            <Link to="/checkout" className="checkout-button">
              Proceed to Checkout
            </Link>
            
            <p className="text-center text-gray-600 mt-2">
              <Link to="/checkout-simple" className="text-indigo-600 hover:text-indigo-800">
                Having trouble? Try simple checkout
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Cart); 