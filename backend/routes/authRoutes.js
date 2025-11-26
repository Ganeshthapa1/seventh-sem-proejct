import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken as auth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Test endpoint to check if the server is responding
router.get('/test', (req, res) => {
  res.json({ message: 'Auth server is running!' });
});

// Test endpoint to check if authentication is working
router.get('/test-auth', auth, (req, res) => {
  res.json({ 
    message: 'Authentication is working!',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// Register user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user with password field explicitly selected
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = name || user.name;
      user.email = email || user.email;
      if (password) {
        user.password = password;
      }

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Route to check token validity
router.get('/check-token', auth, (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Calculate expiration
    const expirationDate = new Date(decoded.exp * 1000);
    const now = new Date();
    const remainingTime = Math.floor((expirationDate - now) / 1000 / 60); // minutes
    
    res.json({
      valid: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      },
      token: {
        issuedAt: new Date(decoded.iat * 1000),
        expiresAt: expirationDate,
        remainingMinutes: remainingTime
      }
    });
  } catch (error) {
    res.status(401).json({
      valid: false,
      message: 'Invalid token',
      error: error.message
    });
  }
});

// Special route to ensure admin exists (for testing purposes only)
router.get('/seed-admin', async (req, res) => {
  try {
    // Check if admin user exists
    const adminExists = await User.findOne({ email: 'admin@nepalimart.com' });
    
    if (adminExists) {
      return res.json({ 
        message: 'Admin user already exists',
        adminEmail: 'admin@nepalimart.com'
      });
    }
    
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@nepalimart.com',
      password: 'admin123',
      role: 'admin'
    });
    
    res.json({ 
      message: 'Admin user created successfully',
      adminEmail: admin.email
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({ message: error.message });
  }
});

export { router as authRoutes }; 