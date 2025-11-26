import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct, addReview, getProductReviews } from '../services/productService';
import { formatPrice } from '../utils/format';
import toast from 'react-hot-toast';
import { StarIcon } from '@heroicons/react/20/solid';
import LoadingSkeleton from '../components/LoadingSkeleton';
import '../styles/ProductDetails.css';

// Import auth and cart utilities
import { isAuthenticated, getCurrentUser } from '../utils/auth';
import { addToCart as addToCartUtil } from '../utils/cart';

// For image loading
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
const BASE_URL = API_URL.replace('/api', '');

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  });
  const [addingToCart, setAddingToCart] = useState(false);
  const [user, setUser] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Load auth state
  useEffect(() => {
    const auth = isAuthenticated();
    setAuthenticated(auth);
    
    if (auth) {
      const userData = getCurrentUser();
      setUser(userData);
    }
  }, []);

  useEffect(() => {
    loadProduct();
  }, [id]);

  useEffect(() => {
    if (product) {
      loadReviews();
    }
  }, [product]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      console.log(`Fetching product with ID: ${id}`);
      const response = await getProduct(id);
      if (!response.data) {
        console.error('Product data not found in response');
        toast.error('Product not found');
        navigate('/404');
        return;
      }
      setProduct(response.data);
      console.log('Product loaded:', response.data);
    } catch (error) {
      console.error('Error loading product:', error.response?.status, error.message);
      toast.error('Error loading product. Please try again.');
      navigate('/404');
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      const response = await getProductReviews(id);
      if (response && response.data) {
        setReviews(response.data);
        console.log('Reviews loaded:', response.data);
      } else {
        setReviews([]);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && (product?.stock ? value <= product.stock : true)) {
      setQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    try {
      setAddingToCart(true);
      
      if (!product) {
        toast.error('Product not found');
        return;
      }
      
      await addToCartUtil(product._id, quantity);
      
      // Toast is shown inside addToCartUtil function
      setAddingToCart(false);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart. Please try again.');
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    try {
      setAddingToCart(true);
      
      if (!product) {
        toast.error('Product not found');
        return;
      }
      
      await addToCartUtil(product._id, quantity);
      
      // Navigate to cart
      navigate('/cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart. Please try again.');
      setAddingToCart(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    if (!authenticated) {
      toast.error('Please log in to submit a review');
      navigate('/login');
      return;
    }
    
    try {
      await addReview(id, reviewForm.rating, reviewForm.comment);
      toast.success('Review submitted successfully!');
      
      // Reset form
      setReviewForm({
        rating: 5,
        comment: ''
      });
      
      // Reload reviews
      loadReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review. Please try again.');
    }
  };

  // Try different image sources in order of preference
  const getProductImage = () => {
    if (imgError || !product) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(product?.name || 'Product')}&size=300&background=random`;
    }

    // Check for images array first
    if (product.images && product.images.length > 0) {
      const imagePath = product.images[0];
      
      // Try the public images folder first
      if (imagePath.startsWith('/images/')) {
        return imagePath;
      }
      
      // If it's a full URL, return it
      if (imagePath.startsWith('http')) {
        return imagePath;
      }
      
      // If it has a specific path format
      if (imagePath.includes('uploads/products')) {
        return `${BASE_URL}${imagePath}`;
      }
      
      // Try the frontend public path
      return `/images/products/${imagePath.split('/').pop()}`;
    }
    
    // Fallback to placeholder
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&size=300&background=random`;
  };

  const handleImageError = () => {
    console.log('Image failed to load, using fallback');
    setImgError(true);
  };

  // Render loading skeleton
  if (loading) {
    return (
      <div className="product-details-loading">
        <LoadingSkeleton type="productDetails" />
      </div>
    );
  }

  // Render product not found message
  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
        <button 
          onClick={() => navigate('/products')}
          className="bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700 transition"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  return (
    <div className="product-details">
      <div className="product-container">
        {/* Product Image */}
        <div className="product-image-container">
          <img
            src={getProductImage()}
            alt={product.name}
            className="product-image"
            onError={handleImageError}
          />
        </div>

        {/* Product Info */}
        <div className="product-info">
          <h1 className="product-title">{product.name}</h1>
          <p className="product-price">
            {formatPrice(product.price)}
          </p>

          {/* Rating */}
          <div className="product-rating">
            <div className="rating-stars">
              {[0, 1, 2, 3, 4].map((rating) => (
                <StarIcon
                  key={rating}
                  className={`star-icon ${
                    rating < (product.averageRating || 0)
                      ? 'text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="rating-count">
              {(product.averageRating || 0).toFixed(1)} out of 5 stars
            </p>
          </div>

          {/* Stock Status */}
          <p className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          {/* Description */}
          <div className="product-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          {/* Quantity Selector */}
          <div className="quantity-selector">
            <label htmlFor="quantity" className="quantity-label">
              Quantity
            </label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={handleQuantityChange}
              className="quantity-input"
              disabled={product.stock === 0}
            />
          </div>
       <div className="product-actionss">
          <button
            onClick={handleBuyNow}
            disabled={product.stock === 0 || buyingNow}
            className="buy-now-btn"
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '1.25rem',
              width: '100%',
              borderRadius: '8px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              border: 'none'
            }}
          >
            {product.stock === 0 ? 'OUT OF STOCK' : buyingNow ? 'PROCESSING...' : 'BUY NOW'}
          </button>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || addingToCart}
            className="add-to-cart-btn"
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '1.25rem',
              width: '100%',
              borderRadius: '8px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              border: 'none'
            }}
          >
            {product.stock === 0 ? 'OUT OF STOCK' : addingToCart ? 'ADDING...' : 'ADD TO CART'}
          </button>
       </div>
    
       
          
          {/* User Status */}
          {!authenticated && (
            <p className="login-reminder">
              Please <span className="login-link" onClick={() => navigate('/login')}>login</span> to purchase this item
            </p>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="product-tabs">
        <h2 className="tabs-header">Customer Reviews</h2>

        {/* Review Form */}
        {authenticated ? (
          <form onSubmit={handleReviewSubmit} className="review-form">
            <div className="form-group">
              <label className="form-label">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                className="form-select"
              >
                {[5, 4, 3, 2, 1].map(num => (
                  <option key={num} value={num}>{num} stars</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Comment</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                rows={4}
                required
                className="form-textarea"
              />
            </div>
            <button
              type="submit"
              className="submit-review-btn"
            >
              Submit Review
            </button>
          </form>
        ) : (
          <div className="login-to-review">
            <p>Please <span className="login-link" onClick={() => navigate('/login')}>login</span> to submit a review</p>
          </div>
        )}

        {/* Reviews List */}
        <div className="reviews-list">
          {reviewsLoading ? (
            <div className="reviews-loading">Loading reviews...</div>
          ) : reviews && reviews.length > 0 ? (
            reviews.map((review, index) => (
              <div key={index} className="review-item">
                <div className="review-header">
                  <span className="review-rating">{'★'.repeat(review.rating)}</span>
                  <span className="review-author">by {review.user?.name || 'Anonymous'}</span>
                </div>
                <p className="review-comment">{review.comment}</p>
                <p className="review-date">
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently'}
                </p>
              </div>
            ))
          ) : (
            <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails; 