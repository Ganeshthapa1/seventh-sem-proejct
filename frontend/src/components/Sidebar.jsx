import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCategories } from '../services/categoryService';

const Sidebar = () => {
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get('minPrice') || '',
    max: searchParams.get('maxPrice') || ''
  });
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || ''
  );

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setPriceRange(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    updateFilters({ category });
  };

  const handlePriceFilter = () => {
    updateFilters({
      minPrice: priceRange.min,
      maxPrice: priceRange.max
    });
  };

  const updateFilters = (newFilters) => {
    const current = Object.fromEntries(searchParams.entries());
    setSearchParams({
      ...current,
      ...newFilters
    });
  };

  const clearFilters = () => {
    setSearchParams({});
    setPriceRange({ min: '', max: '' });
    setSelectedCategory('');
  };

  return (
    <div className="w-64 flex-shrink-0">
      <h3 className="text-lg font-semibold mb-4">Filters</h3>
      
      <div className="space-y-6">
        {/* Category Filter */}
        <div>
          <h4 className="font-medium mb-2">Category</h4>
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="w-full rounded-md border border-gray-300 py-2 px-3"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Filter */}
        <div>
          <h4 className="font-medium mb-2">Price Range</h4>
          <div className="space-y-2">
            <input
              type="number"
              name="min"
              value={priceRange.min}
              onChange={handlePriceChange}
              placeholder="Min Price"
              className="w-full rounded-md border border-gray-300 py-2 px-3"
            />
            <input
              type="number"
              name="max"
              value={priceRange.max}
              onChange={handlePriceChange}
              placeholder="Max Price"
              className="w-full rounded-md border border-gray-300 py-2 px-3"
            />
            <button
              onClick={handlePriceFilter}
              className="w-full bg-gray-100 text-gray-800 py-2 rounded-md hover:bg-gray-200"
            >
              Apply Price Filter
            </button>
          </div>
        </div>

        {/* Clear Filters */}
        <button
          onClick={clearFilters}
          className="w-full bg-red-100 text-red-600 py-2 rounded-md hover:bg-red-200"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 