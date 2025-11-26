import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create uploads directory if it doesn't exist
const uploadDir = path.join(process.cwd(), 'uploads');
const productImagesDir = path.join(uploadDir, 'products');

// Create frontend public images directory
const frontendPublicDir = path.join(process.cwd(), '..', 'frontend', 'public', 'images', 'products');

// Create directories if they don't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

if (!fs.existsSync(productImagesDir)) {
  fs.mkdirSync(productImagesDir, { recursive: true });
}

if (!fs.existsSync(frontendPublicDir)) {
  fs.mkdirSync(frontendPublicDir, { recursive: true });
}

// Configure multer for disk storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, productImagesDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = file.fieldname + '-' + uniqueSuffix + ext;
    cb(null, filename);
    
    // Also copy the file to the frontend public folder
    req.on('end', () => {
      const sourcePath = path.join(productImagesDir, filename);
      const destPath = path.join(frontendPublicDir, filename);
      
      // Check if the source file exists after upload is complete
      if (fs.existsSync(sourcePath)) {
        // Create a readable stream from the source file
        const sourceStream = fs.createReadStream(sourcePath);
        // Create a writable stream to the destination file
        const destStream = fs.createWriteStream(destPath);
        
        // Pipe the source stream to the destination stream
        sourceStream.pipe(destStream);
        
        // Log any errors in the copy process
        destStream.on('error', (err) => {
          console.error('Error copying file to frontend public folder:', err);
        });
      }
    });
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allow only images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload only images.'), false);
  }
};

// Configure upload
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

export { upload };