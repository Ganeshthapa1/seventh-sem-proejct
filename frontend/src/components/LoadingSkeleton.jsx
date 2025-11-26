import React from 'react';
import '../styles/LoadingSkeleton.css';

const LoadingSkeleton = ({ type = 'product' }) => {
  if (type === 'productDetails') {
    return (
      <div className="product-details-skeleton">
        <div className="skeleton-container">
          {/* Product image skeleton */}
          <div className="skeleton-image pulse-animation"></div>
          
          {/* Product info skeleton */}
          <div className="skeleton-info">
            <div className="skeleton-title pulse-animation"></div>
            <div className="skeleton-price pulse-animation"></div>
            <div className="skeleton-rating pulse-animation"></div>
            <div className="skeleton-description pulse-animation"></div>
            <div className="skeleton-description-lines">
              <div className="skeleton-line pulse-animation"></div>
              <div className="skeleton-line pulse-animation"></div>
              <div className="skeleton-line pulse-animation"></div>
            </div>
            <div className="skeleton-quantity pulse-animation"></div>
            <div className="skeleton-actions">
              <div className="skeleton-button pulse-animation"></div>
              <div className="skeleton-button pulse-animation"></div>
            </div>
          </div>
        </div>
        
        {/* Reviews skeleton */}
        <div className="skeleton-reviews">
          <div className="skeleton-review-title pulse-animation"></div>
          <div className="skeleton-review-form pulse-animation"></div>
          <div className="skeleton-review-items">
            <div className="skeleton-review-item pulse-animation"></div>
            <div className="skeleton-review-item pulse-animation"></div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'product') {
    return (
      <div className="animate-pulse">
        <div className="bg-gray-200 h-48 w-full rounded-t-lg"></div>
        <div className="p-4">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-6 bg-gray-200 rounded w-1/4 mt-2"></div>
        </div>
      </div>
    );
  }

  if (type === 'cart') {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center space-x-4 p-4 bg-white rounded-lg">
            <div className="bg-gray-200 h-20 w-20 rounded-md"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'checkout') {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>
  );
};

export default LoadingSkeleton; 