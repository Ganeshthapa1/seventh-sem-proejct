import express from 'express';
import { upload } from '../middleware/uploadMiddleware.js';
import { verifyToken as auth } from '../middleware/authMiddleware.js';
import { isAdmin } from '../middleware/authMiddleware.js';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Upload single image
router.post('/image', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    // Create URLs for the uploaded file
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const backendPath = `/uploads/products/${req.file.filename}`;
    const backendUrl = `${baseUrl}${backendPath}`;
    const frontendPath = `/images/products/${req.file.filename}`;

    res.json({
      filename: req.file.filename,
      backendUrl: backendUrl,
      frontendPath: frontendPath
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({ message: 'Error uploading file', error: error.message });
  }
});

// Upload multiple images
router.post('/images', auth, upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload files' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploads = req.files.map(file => {
      const backendPath = `/uploads/products/${file.filename}`;
      const backendUrl = `${baseUrl}${backendPath}`;
      const frontendPath = `/images/products/${file.filename}`;
      
      return {
        filename: file.filename,
        backendUrl: backendUrl,
        frontendPath: frontendPath
      };
    });

    res.json(uploads);
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ message: 'Error uploading files', error: error.message });
  }
});

// Delete image
router.delete('/image/:filename', auth, isAdmin, async (req, res) => {
  try {
    const filename = req.params.filename;
    const backendPath = path.join(process.cwd(), 'uploads', 'products', filename);
    const frontendPath = path.join(process.cwd(), '..', 'frontend', 'public', 'images', 'products', filename);
    
    // Check if backend file exists and delete it
    if (fs.existsSync(backendPath)) {
      fs.unlinkSync(backendPath);
    }
    
    // Check if frontend file exists and delete it
    if (fs.existsSync(frontendPath)) {
      fs.unlinkSync(frontendPath);
    }
    
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ message: 'Error deleting image', error: error.message });
  }
});

export { router as uploadRoutes }; 