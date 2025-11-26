import express from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { verifyToken as auth } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private
 */
router.post('/', auth, async (req, res) => {
  try {
    const { 
      shippingAddress, 
      paymentInfo, 
      items,
      orderNotes,
      subtotal,
      shipping,
      tax,
      total,
      couponCode,
      orderNumber
    } = req.body;

    console.log('Order creation request received:', {
      userId: req.user._id,
      items: items?.length,
      shippingAddress,
      paymentInfo,
      orderNumber
    });

    // If items are provided directly (for buy now), use them
    let orderItems = [];
    let orderTotal = 0;
    let orderSubtotal = 0;
    let orderShipping = 0;
    let orderTax = 0;
    
    // If we have items sent from the frontend, use those
    if (items && items.length > 0) {
      orderItems = items;
      orderSubtotal = subtotal || 0;
      orderShipping = shipping || 0;
      orderTax = tax || 0;
      orderTotal = total || 0;
    } 
    // If no specific items are provided, get them from user's cart
    else {
      const cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product');

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
      }

      // Check stock availability
      for (const item of cart.items) {
        if (!item.product) {
          return res.status(400).json({
            message: `Invalid product in cart`
          });
        }
        
        if (item.product.stock < item.quantity) {
          return res.status(400).json({
            message: `Not enough stock for ${item.product.name}`
          });
        }
      }

      // Format cart items for order
      orderItems = cart.items.map(item => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        image: item.product.image || (item.product.images && item.product.images.length > 0 ? item.product.images[0] : null)
      }));
      
      // Use provided values or calculate from cart
      orderSubtotal = subtotal || cart.items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
      orderShipping = shipping || (orderSubtotal > 1500 ? 0 : 150); // Free shipping over 1500
      orderTax = tax || (orderSubtotal * 0.13); // 13% VAT
      orderTotal = total || (orderSubtotal + orderShipping + orderTax);
      
      // Clear cart after successful order
      cart.items = [];
      await cart.save();
    }

    // Validate payment method
    const validPaymentMethods = ['cash', 'esewa', 'khalti', 'imepay', 'fonepay', 'bank_transfer'];
    if (!validPaymentMethods.includes(paymentInfo.method)) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }

    // Set appropriate payment status based on method
    let paymentStatus = 'pending';
    if (paymentInfo.method !== 'cash') {
      paymentStatus = 'awaiting_payment';
    }

    // Create order
    const order = new Order({
      user: req.user._id,
      orderNumber: orderNumber || `ORD-${Date.now()}`,
      items: orderItems,
      shippingAddress,
      paymentInfo: {
        method: paymentInfo.method,
        status: paymentStatus
      },
      subtotal: orderSubtotal,
      shipping: orderShipping,
      tax: orderTax,
      total: orderTotal,
      orderNotes,
      couponCode,
      status: 'pending'
    });

    console.log('About to save order:', {
      user: order.user,
      orderNumber: order.orderNumber,
      itemsCount: order.items.length,
      total: order.total
    });

    const savedOrder = await order.save();
    console.log('Order saved successfully:', savedOrder._id);

    res.status(201).json(savedOrder);
  } catch (error) {
    console.error('Error creating order:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get all orders for the logged in user
 * @access  Private
 */
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get a single order by ID
 * @access  Private
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is authorized to view this order
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private
 */
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is authorized to cancel this order
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    // Check if order can be cancelled
    if (['delivered', 'shipped'].includes(order.status)) {
      return res.status(400).json({ message: 'Order cannot be cancelled in its current state' });
    }

    // Update order status
    order.status = 'cancelled';
    order.paymentInfo.status = 'cancelled';
    
    // Restore stock
    await order.restoreStock();
    
    // Save changes
    await order.save();

    res.json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/orders
 * @desc    Get all orders
 * @access  Admin
 */
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = {};
    if (status) query.status = status;
    
    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: { createdAt: -1 },
      populate: { path: 'user', select: 'name email' }
    };
    
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit);
    
    const count = await Order.countDocuments(query);
    
    res.json({
      orders,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalOrders: count
    });
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status
 * @access  Admin
 */
router.put('/:id/status', auth, isAdmin, async (req, res) => {
  try {
    const { status, note } = req.body;
    
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }
    
    const validStatuses = ['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update status
    order.status = status;
    
    // Add to status history with note if provided
    order.statusHistory.push({
      status,
      date: new Date(),
      note: note || `Status updated to ${status}`
    });
    
    // Special handling for delivery
    if (status === 'delivered') {
      order.deliveredAt = Date.now();
    }
    
    // Save changes
    await order.save();
    
    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   PUT /api/orders/:id/payment
 * @desc    Update payment status
 * @access  Admin
 */
router.put('/:id/payment', auth, isAdmin, async (req, res) => {
  try {
    const { status, transactionId } = req.body;
    
    if (!status) {
      return res.status(400).json({ message: 'Payment status is required' });
    }
    
    const validStatuses = ['pending', 'awaiting_payment', 'processing', 'paid', 'failed', 'refunded', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid payment status' });
    }
    
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update payment info
    order.paymentInfo.status = status;
    
    if (transactionId) {
      order.paymentInfo.transactionId = transactionId;
    }
    
    if (status === 'paid') {
      order.paymentInfo.paidAt = Date.now();
    }
    
    // Save changes
    await order.save();
    
    res.json({ message: 'Payment status updated successfully', order });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/orders/all
 * @desc    Get all orders (admin only)
 * @access  Admin
 */
router.get('/all', auth, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export { router as orderRoutes }; 