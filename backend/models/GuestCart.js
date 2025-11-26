import mongoose from "mongoose";

const guestCartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity cannot be less than 1"],
    default: 1,
  },
  price: {
    type: Number,
    required: true,
  },
  discountedPrice: {
    type: Number,
  },
  selectedVariant: {
    type: Object,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

const guestCartSchema = new mongoose.Schema({
  guestId: {
    type: String,
    required: true,
    unique: true,
  },
  items: [guestCartItemSchema],
  subtotal: {
    type: Number,
    default: 0,
  },
  discount: {
    type: Number,
    default: 0,
  },
  coupon: {
    type: String,
  },
  modifiedAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: function() {
      // Set expiration to 30 days from now
      const date = new Date();
      date.setDate(date.getDate() + 30);
      return date;
    },
    index: { expires: 0 } // This will make MongoDB automatically delete expired documents
  }
}, {
  timestamps: true,
});

// Pre-save middleware to calculate subtotal
guestCartSchema.pre("save", async function (next) {
  try {
    // Calculate subtotal based on items
    let subtotal = 0;
    
    // Make sure we have populated product references before calculating
    if (this.items && this.items.length > 0) {
      // Filter out items with invalid products
      this.items = this.items.filter(item => item.product);
      
      // Calculate subtotal
      subtotal = this.items.reduce((total, item) => {
        // Use discountedPrice if available, otherwise use price
        const itemPrice = item.discountedPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);
    }
    
    this.subtotal = subtotal;
    this.modifiedAt = new Date();
    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for total amount
guestCartSchema.virtual("totalAmount").get(function () {
  return this.subtotal - this.discount;
});

// Make virtuals accessible when converting to JSON
guestCartSchema.set("toJSON", { virtuals: true });
guestCartSchema.set("toObject", { virtuals: true });

const GuestCart = mongoose.model("GuestCart", guestCartSchema);

export default GuestCart; 