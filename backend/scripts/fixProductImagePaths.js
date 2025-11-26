import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Import the Product model dynamically to avoid schema registration issues
const getProductModel = async () => {
  try {
    // If the model is already registered, this will return it
    return mongoose.model('Product');
  } catch (error) {
    // If the model isn't registered yet, we need to import it from the file
    try {
      // Dynamic import to get the schema
      const { default: ProductSchema } = await import('../models/Product.js');
      return mongoose.model('Product', ProductSchema);
    } catch (importError) {
      console.error('Error importing Product model:', importError);
      throw importError;
    }
  }
};

// Get list of available image files
const getAvailableImages = () => {
  const backendUploadsDir = path.join(process.cwd(), 'uploads', 'products');
  const frontendPublicDir = path.join(process.cwd(), '..', 'frontend', 'public', 'images', 'products');
  
  let backendImages = [];
  let frontendImages = [];
  
  try {
    if (fs.existsSync(backendUploadsDir)) {
      backendImages = fs.readdirSync(backendUploadsDir)
        .filter(file => !fs.statSync(path.join(backendUploadsDir, file)).isDirectory());
    }
    
    if (fs.existsSync(frontendPublicDir)) {
      frontendImages = fs.readdirSync(frontendPublicDir)
        .filter(file => !fs.statSync(path.join(frontendPublicDir, file)).isDirectory());
    }
  } catch (error) {
    console.error('Error reading image directories:', error);
  }
  
  return {
    backendImages,
    frontendImages,
    allImages: [...new Set([...backendImages, ...frontendImages])]
  };
};

// Fix product image paths
const fixProductImagePaths = async () => {
  try {
    await connectDB();
    
    const Product = await getProductModel();
    const { allImages } = getAvailableImages();
    
    // Get all products
    const products = await Product.find({});
    console.log(`Found ${products.length} products in the database.`);
    
    let updatedCount = 0;
    
    for (const product of products) {
      let needsUpdate = false;
      
      // Check if images is an array and has items
      if (Array.isArray(product.images) && product.images.length > 0) {
        // Fix each image in the array
        const updatedImages = product.images.map(imagePath => {
          // If it's already in the correct format, don't change it
          if (imagePath.startsWith('/images/products/')) {
            return imagePath;
          }
          
          // Extract filename from path
          let filename;
          if (imagePath.includes('/')) {
            filename = imagePath.split('/').pop();
          } else {
            filename = imagePath;
          }
          
          // Check if the file exists in our list
          if (allImages.includes(filename)) {
            needsUpdate = true;
            return `/images/products/${filename}`;
          }
          
          // If we can't find the file, leave it as is
          return imagePath;
        });
        
        if (needsUpdate) {
          // Update the product
          product.images = updatedImages;
          await product.save();
          updatedCount++;
          console.log(`Updated product: ${product.name}`);
        }
      } else if (product.image && typeof product.image === 'string') {
        // Handle single image property if it exists
        let imagePath = product.image;
        
        // Skip if already in correct format
        if (!imagePath.startsWith('/images/products/')) {
          // Extract filename
          let filename;
          if (imagePath.includes('/')) {
            filename = imagePath.split('/').pop();
          } else {
            filename = imagePath;
          }
          
          // Check if file exists
          if (allImages.includes(filename)) {
            product.image = `/images/products/${filename}`;
            await product.save();
            updatedCount++;
            console.log(`Updated product with single image: ${product.name}`);
          }
        }
      }
    }
    
    console.log(`Updated ${updatedCount} products with fixed image paths.`);
  } catch (error) {
    console.error('Error updating product image paths:', error);
  } finally {
    // Close the database connection
    mongoose.connection.close();
    console.log('Database connection closed.');
  }
};

// Run the function
fixProductImagePaths();

// Run this script with: node scripts/fixProductImagePaths.js 