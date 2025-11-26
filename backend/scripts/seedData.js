import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/userModel.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

dotenv.config();

const dummyUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    phone: '1234567890',
    address: '123 Admin St'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'user123',
    role: 'user',
    phone: '9876543210',
    address: '456 User Ave'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'user123',
    role: 'user',
    phone: '5555555555',
    address: '789 Customer Rd'
  }
];

const dummyCategories = [
  {
    name: 'Electronics',
    description: 'Electronic devices and accessories',
    image: '/uploads/categories/electronics.jpg',
    isActive: true,
    featuredOrder: 1
  },
  {
    name: 'Clothing',
    description: 'Fashion items and accessories',
    image: '/uploads/categories/clothing.jpg',
    isActive: true,
    featuredOrder: 2
  },
  {
    name: 'Home & Living',
    description: 'Home decor and furniture',
    image: '/uploads/categories/home-living.jpg',
    isActive: true,
    featuredOrder: 3
  }
];

const dummyProducts = [
  {
    name: 'Smartphone X',
    description: 'Latest smartphone with advanced features',
    price: 999.99,
    stock: 50,
    image: '/uploads/products/smartphone-1.jpg',
    images: ['/uploads/products/smartphone-1.jpg', '/uploads/products/smartphone-2.jpg'],
    specifications: {
      screen: '6.5 inch',
      processor: 'Snapdragon 888',
      ram: '8GB',
      storage: '128GB'
    },
    isActive: true,
    featured: true
  },
  {
    name: 'Classic T-Shirt',
    description: 'Comfortable cotton t-shirt',
    price: 29.99,
    stock: 100,
    image: '/uploads/products/tshirt-1.jpg',
    images: ['/uploads/products/tshirt-1.jpg', '/uploads/products/tshirt-2.jpg'],
    specifications: {
      material: '100% Cotton',
      size: 'M, L, XL',
      color: 'Black, White, Gray'
    },
    isActive: true,
    featured: false
  },
  {
    name: 'Modern Coffee Table',
    description: 'Elegant coffee table for your living room',
    price: 199.99,
    stock: 20,
    image: '/uploads/products/coffee-table-1.jpg',
    images: ['/uploads/products/coffee-table-1.jpg', '/uploads/products/coffee-table-2.jpg'],
    specifications: {
      material: 'Wood, Metal',
      dimensions: '120x60x45 cm',
      weight: '15 kg'
    },
    isActive: true,
    featured: true
  }
];

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});

    // Seed users with hashed passwords
    const createdUsers = await Promise.all(
      dummyUsers.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        return new User({ ...user, password: hashedPassword }).save();
      })
    );

    // Seed categories
    const createdCategories = await Category.insertMany(dummyCategories);

    // Map categories by name for easy reference
    const categoryMap = {};
    createdCategories.forEach((category) => {
      categoryMap[category.name] = category._id;
    });

    // Assign categories to products
    const productsWithCategories = dummyProducts.map((product, index) => {
      // Assign the appropriate category to each product
      if (index === 0) {
        return { ...product, category: categoryMap['Electronics'] };
      } else if (index === 1) {
        return { ...product, category: categoryMap['Clothing'] };
      } else {
        return { ...product, category: categoryMap['Home & Living'] };
      }
    });

    // Seed products
    await Product.insertMany(productsWithCategories);

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // mongoose.disconnect();
  }
};

seedDatabase(); 