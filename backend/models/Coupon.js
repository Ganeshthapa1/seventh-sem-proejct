const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Please provide a coupon code'],
      unique: true,
      uppercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a coupon description']
    },
    type: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed'],
      default: 'percentage'
    },
    amount: {
      type: Number,
      required: [true, 'Please provide discount amount']
    },
    minPurchase: {
      type: Number,
      default: 0
    },
    maxDiscount: {
      type: Number
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    expiryDate: {
      type: Date,
      required: [true, 'Please provide expiry date']
    },
    isActive: {
      type: Boolean,
      default: true
    },
    usageLimit: {
      type: Number,
      default: null
    },
    usedCount: {
      type: Number,
      default: 0
    },
    perUserLimit: {
      type: Number,
      default: null
    },
    userUsage: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      usedCount: {
        type: Number,
        default: 1
      },
      lastUsed: {
        type: Date,
        default: Date.now
      }
    }],
    categories: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    }],
    products: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Check if coupon is valid
couponSchema.methods.isValid = function() {
  const now = new Date();
  return (
    this.isActive &&
    now >= this.startDate &&
    now <= this.expiryDate &&
    (!this.usageLimit || this.usedCount < this.usageLimit)
  );
};

// Check if user can use this coupon
couponSchema.methods.canUserUse = function(userId) {
  if (!this.isValid()) return false;
  
  if (!this.perUserLimit) return true;
  
  const userUsage = this.userUsage.find(u => u.user.toString() === userId.toString());
  return !userUsage || userUsage.usedCount < this.perUserLimit;
};

// Calculate discount amount
couponSchema.methods.calculateDiscount = function(subtotal) {
  if (!this.isValid() || subtotal < this.minPurchase) return 0;
  
  let discount;
  if (this.type === 'percentage') {
    discount = (subtotal * this.amount) / 100;
  } else {
    discount = this.amount;
  }
  
  if (this.maxDiscount) {
    discount = Math.min(discount, this.maxDiscount);
  }
  
  return Math.min(discount, subtotal);
};

// Record coupon usage
couponSchema.methods.recordUsage = async function(userId) {
  this.usedCount += 1;
  
  const userUsageIndex = this.userUsage.findIndex(
    u => u.user.toString() === userId.toString()
  );
  
  if (userUsageIndex >= 0) {
    this.userUsage[userUsageIndex].usedCount += 1;
    this.userUsage[userUsageIndex].lastUsed = new Date();
  } else {
    this.userUsage.push({
      user: userId,
      usedCount: 1,
      lastUsed: new Date()
    });
  }
  
  await this.save();
};

module.exports = mongoose.model('Coupon', couponSchema); 