import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  price: {
    type: Number,
    required: true
  },
  discountedPrice: {
    type: Number
  },
  selectedVariant: {
    type: String
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    items: [cartItemSchema],
    subtotal: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coupon'
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Pre-save middleware to calculate totals
cartSchema.pre('save', function(next) {
  this.subtotal = this.items.reduce((sum, item) => sum + (item.discountedPrice || item.price) * item.quantity, 0);
  this._calculatedTotal = this.subtotal - this.discount;
  this.modifiedAt = new Date();
  next();
});

// Keep the cart items limited to in-stock items
cartSchema.pre('save', async function(next) {
  try {
    const Product = mongoose.model('Product');
    
    // Check each product's stock
    for (const item of this.items) {
      const product = await Product.findById(item.product);
      
      // If product doesn't exist or is out of stock, remove it
      if (!product || product.stock === 0) {
        this.items = this.items.filter(i => i.product.toString() !== item.product.toString());
        continue;
      }
      
      // If quantity is more than stock, adjust it
      if (item.quantity > product.stock) {
        item.quantity = product.stock;
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for calculating total price
cartSchema.virtual('totalAmount').get(function() {
  return this.items.reduce((total, item) => {
    // Handle both populated and non-populated product references
    const price = typeof item.product === 'object' && item.product !== null 
      ? item.product.price 
      : item.price;
    
    return total + (price * item.quantity);
  }, 0);
});

const Cart = mongoose.model('Cart', cartSchema);

export default Cart; 