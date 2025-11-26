import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  image: String
}, { _id: false });

const shippingAddressSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  postalCode: {
    type: String,
    required: true
  },
  country: {
    type: String,
    default: 'Nepal'
  }
}, { _id: false });

const paymentInfoSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ['cash', 'esewa', 'khalti', 'imepay', 'fonepay', 'bank_transfer'],
    required: true
  },
  status: {
    type: String,
    enum: [
      'pending', 
      'awaiting_payment', 
      'processing',
      'paid', 
      'failed', 
      'refunded', 
      'cancelled'
    ],
    default: 'pending'
  },
  transactionId: String,
  paidAt: Date,
  paymentDetails: {
    type: mongoose.Schema.Types.Mixed
  }
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },
    items: [orderItemSchema],
    shippingAddress: shippingAddressSchema,
    paymentInfo: paymentInfoSchema,
    subtotal: {
      type: Number,
      required: true
    },
    shipping: {
      type: Number,
      required: true
    },
    tax: {
      type: Number,
      required: true
    },
    total: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: [
        'pending', 
        'processing', 
        'packed',
        'shipped', 
        'delivered', 
        'cancelled',
        'returned'
      ],
      default: 'pending'
    },
    statusHistory: [{
      status: String,
      date: {
        type: Date,
        default: Date.now
      },
      note: String
    }],
    deliveredAt: Date,
    orderNotes: String,
    adminNotes: String,
    discount: {
      type: Number,
      default: 0
    },
    couponCode: String
  },
  {
    timestamps: true
  }
);

// Generate a unique order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    // Generate a unique order number - prefix + timestamp + random digits
    const prefix = 'NM';
    const timestamp = new Date().getTime().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.orderNumber = `${prefix}${timestamp}${random}`;
  }
  
  // Track status changes in history
  if (this.isModified('status')) {
    if (!this.statusHistory) {
      this.statusHistory = [];
    }
    
    this.statusHistory.push({
      status: this.status,
      date: new Date(),
      note: `Status changed to ${this.status}`
    });
  }
  
  next();
});

// Initialize status history for new orders
orderSchema.pre('save', function(next) {
  if (this.isNew) {
    this.statusHistory = [{
      status: this.status,
      date: new Date(),
      note: 'Order created'
    }];
  }
  next();
});

// Update product stock after order is placed
orderSchema.pre('save', async function (next) {
  if (!this.isNew) {
    return next();
  }

  try {
    const Product = mongoose.model('Product');
    for (const item of this.items) {
      const product = await Product.findById(item.product);
      if (!product) {
        throw new Error(`Product not found: ${item.product}`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }
      product.stock -= item.quantity;
      await product.save();
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Restore product stock if order is cancelled
orderSchema.methods.restoreStock = async function () {
  try {
    const Product = mongoose.model('Product');
    for (const item of this.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }
  } catch (error) {
    throw error;
  }
};

const Order = mongoose.model('Order', orderSchema);

export default Order; 