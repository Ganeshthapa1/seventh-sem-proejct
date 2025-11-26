import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';

const ProductList = ({ products, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
        {[...Array(8)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200" />
            <div className="mt-4 h-4 bg-gray-200 rounded w-3/4" />
            <div className="mt-1 h-4 bg-gray-200 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">No products found</h3>
        <p className="mt-1 text-sm text-gray-500">
          Try adjusting your filters or search criteria
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
      {products.map((product) => (
        <Link key={product._id} to={`/products/${product._id}`} className="group">
          <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200">
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover object-center group-hover:opacity-75"
            />
          </div>
          <h3 className="mt-4 text-sm text-gray-700">{product.name}</h3>
          <div className="flex items-center justify-between mt-1">
            <p className="text-lg font-medium text-gray-900">
              {formatPrice(product.price)}
            </p>
            {product.averageRating > 0 && (
              <div className="flex items-center">
                <span className="text-yellow-400">★</span>
                <span className="ml-1 text-sm text-gray-600">
                  {product.averageRating.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          {product.stock <= 0 && (
            <p className="mt-1 text-sm text-red-600">Out of stock</p>
          )}
        </Link>
      ))}
    </div>
  );
};

export default ProductList; 