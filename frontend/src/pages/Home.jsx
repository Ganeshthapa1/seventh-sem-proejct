import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatPrice } from '../utils/format';
import '../styles/Home.css';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

// Use the correct API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8088/api';
const BASE_URL = API_URL.replace('/api', '');

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselItems = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
      title: 'Welcome to Nepali Mart',
      description: 'Discover authentic Nepali products at great prices'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80',
      title: 'Traditional Handicrafts',
      description: 'Handcrafted with love by local artisans'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1469&q=80',
      title: 'Quality Products',
      description: 'Curated selection of the best Nepali products'
    }
  ];

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Fetch featured products
        const featuredResponse = await axios.get(`${API_URL}/products?featured=true`);
        setFeaturedProducts(featuredResponse.data.products || []);
        
        // Fetch best sellers
        const bestSellersResponse = await axios.get(`${API_URL}/products?isBestSeller=true`);
        setBestSellers(bestSellersResponse.data.products || []);
        
        // Fetch categories
        const categoriesResponse = await axios.get(`${API_URL}/categories`);
        setCategories(categoriesResponse.data || []);
      } catch (error) {
        console.error('Error loading data:', error);
        // Set sample data if API fails
        setSampleData();
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Sample data for demonstration
  const setSampleData = () => {
    setFeaturedProducts([
      {
        _id: '1',
        name: 'Handmade Pashmina Shawl',
        price: 2500,
        image: 'https://ui-avatars.com/api/?name=Pashmina&size=400&background=random',
        category: 'Clothing'
      },
      {
        _id: '2',
        name: 'Nepali Tea Collection',
        price: 850,
        image: 'https://ui-avatars.com/api/?name=Tea&size=400&background=random',
        category: 'Food'
      },
      {
        _id: '3',
        name: 'Traditional Thangka Painting',
        price: 15000,
        image: 'https://ui-avatars.com/api/?name=Thangka&size=400&background=random',
        category: 'Art'
      }
    ]);
    
    setBestSellers([
      {
        _id: '4',
        name: 'Himalayan Rock Salt Lamp',
        price: 1200,
        image: 'https://ui-avatars.com/api/?name=Salt+Lamp&size=400&background=random',
        category: 'Home Decor'
      },
      {
        _id: '5',
        name: 'Handcrafted Copper Vessel',
        price: 3500,
        image: 'https://ui-avatars.com/api/?name=Copper&size=400&background=random',
        category: 'Kitchen'
      },
      {
        _id: '6',
        name: 'Nepali Spice Set',
        price: 750,
        image: 'https://ui-avatars.com/api/?name=Spices&size=400&background=random',
        category: 'Food'
      }
    ]);
    
    setCategories([
      { _id: '1', name: 'Clothing' },
      { _id: '2', name: 'Food' },
      { _id: '3', name: 'Art' },
      { _id: '4', name: 'Home Decor' },
      { _id: '5', name: 'Kitchen' }
    ]);
  };

  // Carousel controls
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === carouselItems.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselItems.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? carouselItems.length - 1 : prev - 1));
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev === carouselItems.length - 1 ? 0 : prev + 1));
  };

  // Helper function to get proper image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    
    // If it's a relative path, make it absolute
    return `${BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  };

  // Product card component
  const ProductCard = ({ product }) => (
    <div className="product-card">
      <Link to={`/products/${product._id}`}>
        <div className="product-image">
          <img 
            src={product.images && product.images.length > 0 
              ? getImageUrl(product.images[0]) 
              : product.image && !product.image.includes('ui-avatars.com') 
                ? getImageUrl(product.image)
                : product.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&size=400&background=random`
            }
            alt={product.name} 
          />
        </div>
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-category">{product.category}</p>
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </div>
  );

  return (
    <div className="home-container">
      {/* Hero Carousel */}
      <div className="hero-carousel">
        <div className="carousel-container">
          {carouselItems.map((item, index) => (
            <div
              key={item.id}
              className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${item.image})` }}
            >
              <div className="carousel-content">
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <Link to="/products" className="btn-primary">
                  Shop Now
                </Link>
              </div>
            </div>
          ))}
          
          {/* Carousel Navigation */}
          <button className="carousel-nav carousel-nav-prev" onClick={goToPrevSlide}>
            <ChevronLeftIcon className="nav-icon" />
          </button>
          <button className="carousel-nav carousel-nav-next" onClick={goToNextSlide}>
            <ChevronRightIcon className="nav-icon" />
          </button>
          
          <div className="carousel-indicators">
            {carouselItems.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="featured-products">
        <div className="section-header">
          <h2>Featured Products</h2>
          <Link to="/products?featured=true" className="view-all">
            View All
          </Link>
        </div>
        {loading ? (
          <div className="loading-spinner">Loading...</div>
        ) : (
          <div className="products-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers */}
      <section className="best-sellers">
        <div className="section-header">
          <h2>Best Sellers</h2>
          <Link to="/products?bestSeller=true" className="view-all">
            View All
          </Link>
        </div>
        {loading ? (
          <div className="loading-spinner">Loading...</div>
        ) : (
          <div className="products-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Shop by Category */}
      <section className="shop-by-category">
        <div className="section-header">
          <h2>Shop by Category</h2>
        </div>
        {loading ? (
          <div className="loading-spinner">Loading...</div>
        ) : (
          <div className="categories-grid">
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/products?category=${category.name}`}
                className="category-card"
              >
                <div className="category-icon">
                  <img 
                    src={`https://ui-avatars.com/api/?name=${category.name}&background=random&color=fff`} 
                    alt={category.name} 
                  />
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home; 