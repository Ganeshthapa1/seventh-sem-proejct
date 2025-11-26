import express from 'express';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const router = express.Router();

// Middleware to ensure only the logged-in admin can access their own data
const ensureOwnAdminData = async (req, res, next) => {
  try {
    // The user ID is already available from the verifyToken middleware
    const adminId = req.user.id;
    
    // Add the adminId to the request object for use in route handlers
    req.adminId = adminId;
    next();
  } catch (error) {
    console.error('Admin verification error:', error);
    res.status(500).json({ message: 'Server error during admin verification' });
  }
};

// Apply auth middleware to all admin routes
router.use(verifyToken);
router.use(isAdmin);
router.use(ensureOwnAdminData);

// Get dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    const adminId = req.adminId;
    
    // Get statistics
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();
    const orders = await Order.find();
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Get recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');
    
    // Get low stock products
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } })
      .sort({ stock: 1 })
      .limit(5);
    
    res.json({
      stats: {
        revenue: totalRevenue,
        orders: totalOrders,
        users: totalUsers,
        products: totalProducts
      },
      recentOrders,
      lowStockProducts
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { name, email, role } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.adminId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// Get all products
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

// Create product
router.post('/products', async (req, res) => {
  try {
    const { name, description, price, category, stock, image, featured, isBestSeller } = req.body;
    
    // Validate required fields
    if (!name || !description || !price || !category || !stock) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      image: image || 'https://ui-avatars.com/api/?name=Product&size=400&background=random',
      featured: featured || false,
      isBestSeller: isBestSeller || false
    });
    
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update product
router.put('/products/:id', async (req, res) => {
  try {
    const { name, description, price, category, stock, image, featured, isBestSeller } = req.body;
    
    // Validate required fields
    if (!name || !description || !price || !category || !stock) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    const updateData = {
      name,
      description,
      price,
      category,
      stock,
      featured: featured || false,
      isBestSeller: isBestSeller || false
    };
    
    if (image) {
      updateData.image = image;
    }
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Error updating product' });
  }
});

// Delete product
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Error deleting product' });
  }
});

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// Update order status
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Error updating order status' });
  }
});

// Get profit and loss data
router.get('/profit-loss', async (req, res) => {
  try {
    const { timeRange } = req.query;
    
    // Define date range based on timeRange
    let startDate = new Date();
    switch (timeRange) {
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        // All time - set to a very old date
        startDate = new Date(0);
    }
    
    // Get orders within the date range
    const orders = await Order.find({
      createdAt: { $gte: startDate }
    });
    
    // Calculate total sales and commission
    const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalCommission = totalSales * 0.1; // Assuming 10% commission
    const totalProfit = totalSales * 0.2; // Assuming 20% profit
    
    // Group orders by month for monthly sales data
    const monthlySalesMap = {};
    orders.forEach(order => {
      const date = new Date(order.createdAt);
      const monthYear = `${date.getFullYear()}-${date.getMonth() + 1}`;
      
      if (!monthlySalesMap[monthYear]) {
        monthlySalesMap[monthYear] = {
          name: new Date(date.getFullYear(), date.getMonth(), 1).toLocaleString('default', { month: 'short' }),
          sales: 0,
          commission: 0,
          profit: 0
        };
      }
      
      monthlySalesMap[monthYear].sales += order.totalAmount;
      monthlySalesMap[monthYear].commission += order.totalAmount * 0.1;
      monthlySalesMap[monthYear].profit += order.totalAmount * 0.2;
    });
    
    const monthlySales = Object.values(monthlySalesMap).sort((a, b) => {
      return new Date(a.name) - new Date(b.name);
    });
    
    // Sample category breakdown (in a real app, this would be calculated from order items)
    const categoryBreakdown = [
      { name: 'Electronics', value: 35 },
      { name: 'Clothing', value: 25 },
      { name: 'Home & Kitchen', value: 20 },
      { name: 'Books', value: 10 },
      { name: 'Others', value: 10 }
    ];
    
    res.json({
      totalSales,
      totalCommission,
      totalProfit,
      monthlySales,
      categoryBreakdown
    });
  } catch (error) {
    console.error('Error fetching profit and loss data:', error);
    res.status(500).json({ message: 'Error fetching profit and loss data' });
  }
});

export { router as adminRoutes }; 