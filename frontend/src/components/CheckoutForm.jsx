import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCartItems, calculateCartTotals, clearCart } from '../utils/cart';
import { formatPrice } from '../utils/format';
import { api } from '../utils/auth';
import toast from 'react-hot-toast';

const CheckoutForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotals, setCartTotals] = useState({
    subtotal: 0,
    shipping: 0,
    tax: 0, 
    total: 0
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'cash'
  });
  
  // Load cart data on mount
  useEffect(() => {
    const loadCartData = async () => {
      try {
        const items = await getCartItems();
        setCartItems(items);
        
        const totals = calculateCartTotals(items);
        setCartTotals(totals);
      } catch (error) {
        console.error('Error loading cart data:', error);
        toast.error('Failed to load cart data');
      }
    };
    
    loadCartData();
  }, []);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    
    try {
      setLoading(true);
      
      // Create order data
      const orderData = {
        orderItems: cartItems.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price
        })),
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          phone: formData.phone
        },
        paymentMethod: formData.paymentMethod,
        itemsPrice: cartTotals.subtotal,
        taxPrice: cartTotals.tax,
        shippingPrice: cartTotals.shipping,
        totalPrice: cartTotals.total
      };
      
      // Create order
      const response = await api.post('/orders', orderData);
      
      if (response.data && response.data._id) {
        // Clear cart after successful order
        await clearCart();
        
        // Redirect to order success page
        navigate(`/order-success/${response.data._id}`);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error(error.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Shipping Information */}
      <div>
        <h3 className="text-lg font-medium leading-6 text-gray-900">Shipping Information</h3>
        <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
          <div className="sm:col-span-6">
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              name="shippingAddress.fullName"
              id="fullName"
              required
              value={formData.shippingAddress.fullName}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700">
              Address Line 1
            </label>
            <input
              type="text"
              name="shippingAddress.addressLine1"
              id="addressLine1"
              required
              value={formData.shippingAddress.addressLine1}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700">
              Address Line 2 (Optional)
            </label>
            <input
              type="text"
              name="shippingAddress.addressLine2"
              id="addressLine2"
              value={formData.shippingAddress.addressLine2}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="city" className="block text-sm font-medium text-gray-700">
              City
            </label>
            <input
              type="text"
              name="shippingAddress.city"
              id="city"
              required
              value={formData.shippingAddress.city}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="state" className="block text-sm font-medium text-gray-700">
              State
            </label>
            <input
              type="text"
              name="shippingAddress.state"
              id="state"
              required
              value={formData.shippingAddress.state}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">
              Postal Code
            </label>
            <input
              type="text"
              name="shippingAddress.postalCode"
              id="postalCode"
              required
              value={formData.shippingAddress.postalCode}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              type="tel"
              name="shippingAddress.phone"
              id="phone"
              required
              value={formData.shippingAddress.phone}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div>
        <h3 className="text-lg font-medium leading-6 text-gray-900">Payment Method</h3>
        <div className="mt-4 space-y-4">
          <div className="flex items-center">
            <input
              id="cash"
              name="paymentMethod"
              type="radio"
              value="cash"
              checked={formData.paymentMethod === 'cash'}
              onChange={handleChange}
              className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="cash" className="ml-3 block text-sm font-medium text-gray-700">
              Cash on Delivery
            </label>
          </div>
          <div className="flex items-center">
            <input
              id="khalti"
              name="paymentMethod"
              type="radio"
              value="khalti"
              checked={formData.paymentMethod === 'khalti'}
              onChange={handleChange}
              className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="khalti" className="ml-3 block text-sm font-medium text-gray-700">
              Khalti
            </label>
          </div>
          <div className="flex items-center">
            <input
              id="esewa"
              name="paymentMethod"
              type="radio"
              value="esewa"
              checked={formData.paymentMethod === 'esewa'}
              onChange={handleChange}
              className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="esewa" className="ml-3 block text-sm font-medium text-gray-700">
              eSewa
            </label>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div>
        <h3 className="text-lg font-medium leading-6 text-gray-900">Order Summary</h3>
        <dl className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <dt className="text-sm text-gray-600">Subtotal</dt>
            <dd className="text-sm font-medium text-gray-900">₹{cartTotals.subtotal}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-sm text-gray-600">Shipping</dt>
            <dd className="text-sm font-medium text-gray-900">₹{cartTotals.shipping}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-sm text-gray-600">Tax</dt>
            <dd className="text-sm font-medium text-gray-900">₹{cartTotals.tax}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 pt-4">
            <dt className="text-base font-medium text-gray-900">Order total</dt>
            <dd className="text-base font-medium text-gray-900">₹{cartTotals.total}</dd>
          </div>
        </dl>
      </div>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md border border-transparent bg-primary px-4 py-3 text-base font-medium text-white shadow-sm hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </form>
  );
};

export default CheckoutForm; 