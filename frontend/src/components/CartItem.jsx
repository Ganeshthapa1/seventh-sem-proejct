import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { updateCartQuantity, removeFromCart } from '../utils/cart';
import toast from 'react-hot-toast';

const CartItem = ({ item, onUpdate }) => {
  // Handler for quantity change
  const handleQuantityChange = async (newQuantity) => {
    try {
      if (newQuantity > 0 && newQuantity <= (item.product.stock || 10)) {
        await updateCartQuantity(item.product._id, newQuantity);
        
        // Call the update callback to refresh cart
        if (onUpdate) {
          onUpdate();
        }
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('Failed to update quantity');
    }
  };
  
  // Handler for removing item
  const handleRemove = async () => {
    try {
      await removeFromCart(item.product._id);
      toast.success(`${item.product.name} removed from cart`);
      
      // Call the update callback to refresh cart
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error removing item:', error);
      toast.error('Failed to remove item');
    }
  };
  
  // Safely access product data
  const product = item?.product || {};
  const quantity = item?.quantity || 0;
  
  return (
    <div className="cart-item">
      <div className="item-image">
        {product.image && (
          <img src={product.image} alt={product.name} />
        )}
      </div>
      
      <div className="item-details">
        <h3 className="item-name">
          <Link to={`/products/${product._id}`}>{product.name}</Link>
        </h3>
        
        <p className="item-price">
          {formatPrice(product.price)} × {quantity} = {formatPrice(product.price * quantity)}
        </p>
        
        <div className="item-actions">
          <div className="quantity-selector">
            <button 
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
              className="quantity-btn"
            >
              -
            </button>
            <span className="quantity">{quantity}</span>
            <button 
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= (product.stock || 10)}
              className="quantity-btn"
            >
              +
            </button>
          </div>
          
          <button 
            onClick={handleRemove}
            className="remove-btn"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
