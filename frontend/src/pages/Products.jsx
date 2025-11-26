import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../services/productService';
import '../styles/Products.css';
import { FaFilter, FaSort, FaStar, FaSpinner } from 'react-icons/fa';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
const BASE_URL = API_URL.replace('/api', '');

// Product card component
const ProductCard = ({ product }) => {
  // Format price with commas for better readability
  const formatPrice = (price) => {
    return `रू ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  };

  // Handle image path
  const getImagePath = (imagePath) => {
    if (!imagePath) return '/images/placeholder.jpg';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  };

  return (
    <div className="product-card">
      <div className="product-image-container">
        {product.isBestSeller && (
          <span className="product-badge bestseller">Best Seller</span>
        )}
        {product.isNew && <span className="product-badge new">New</span>}
        <img
          src={getImagePath(product.image)}
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/images/placeholder.jpg';
          }}
        />
      </div>
      <div className="product-info">
        <h3 className="product-title">{product.name}</h3>
        <div className="product-price-container">
          {product.discountPrice > 0 ? (
            <>
              <span className="product-price discount">
                {formatPrice(product.discountPrice)}
              </span>
              <span className="product-price-original">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="product-price">{formatPrice(product.price)}</span>
          )}
        </div>
        <div className="product-rating">
          <span className="rating-stars">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={i < Math.round(product.ratings) ? 'star-filled' : 'star-empty'}
              />
            ))}
          </span>
          <span className="rating-count">({product.numReviews})</span>
        </div>
        <a href={`/products/${product._id}`} className="view-product-btn">
          View Details
        </a>
      </div>
    </div>
  );
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Get filter values from URL params
  const currentCategory = searchParams.get('category') || '';
  const currentSort = searchParams.get('sort') || '';
  const currentSearch = searchParams.get('search') || '';

  useEffect(() => {
    // Load categories 
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [searchParams]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Build query params from searchParams
      const params = Object.fromEntries(searchParams.entries());
      
      // Add pagination
      params.page = params.page || currentPage;
      params.limit = 12; // Show 12 products per page
      
      const response = await getProducts(params);
      
      setProducts(response.products || []);
      setTotalPages(response.totalPages || 1);
      setCurrentPage(Number(response.currentPage) || 1);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    const params = new URLSearchParams(searchParams);
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    params.set('page', 1); // Reset to first page on filter change
    setSearchParams(params);
  };

  const handleSortChange = (e) => {
    const params = new URLSearchParams(searchParams);
    if (e.target.value) {
      params.set('sort', e.target.value);
    } else {
      params.delete('sort');
    }
    params.set('page', 1); // Reset to first page on sort change
    setSearchParams(params);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page);
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="products-page">
      <div className="products-container">
        <div className="products-header">
          <h1 className="products-title">All Products</h1>
          <button className="filter-toggle" onClick={toggleFilters}>
            <FaFilter /> Filters
          </button>
        </div>

        <div className={`filters-section ${showFilters ? 'show' : ''}`}>
          <div className="filter-row">
            <div className="filter-group">
              <label>Category:</label>
              <div className="category-buttons">
                <button
                  className={!currentCategory ? 'active' : ''}
                  onClick={() => handleCategoryChange('')}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category._id}
                    className={currentCategory === category.name ? 'active' : ''}
                    onClick={() => handleCategoryChange(category.name)}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="sort">Sort by:</label>
              <div className="sort-select-container">
                <select
                  id="sort"
                  value={currentSort}
                  onChange={handleSortChange}
                  className="sort-select"
                >
                  <option value="">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating-desc">Top Rated</option>
                  <option value="newest">Newest First</option>
                </select>
                <FaSort className="sort-icon" />
              </div>
            </div>

            {(currentCategory || currentSort || currentSearch) && (
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <FaSpinner className="spinner" />
            <p>Loading products...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p className="error-message">{error}</p>
            <button className="retry-button" onClick={loadProducts}>
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="no-products">
            <h2>No products found</h2>
            <p>
              Try changing your filters or check back later for new products.
            </p>
            {(currentCategory || currentSort || currentSearch) && (
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-button"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Previous
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    className={`page-button ${currentPage === i + 1 ? 'active' : ''}`}
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  className="page-button"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Products; 