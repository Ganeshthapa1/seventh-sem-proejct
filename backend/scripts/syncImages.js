import fs from 'fs';
import path from 'path';

// Define paths
const backendUploadsDir = path.join(process.cwd(), 'uploads', 'products');
const frontendPublicDir = path.join(process.cwd(), '..', 'frontend', 'public', 'images', 'products');

// Ensure directories exist
if (!fs.existsSync(backendUploadsDir)) {
  fs.mkdirSync(backendUploadsDir, { recursive: true });
  console.log(`Created backend uploads directory: ${backendUploadsDir}`);
}

if (!fs.existsSync(frontendPublicDir)) {
  fs.mkdirSync(frontendPublicDir, { recursive: true });
  console.log(`Created frontend public directory: ${frontendPublicDir}`);
}

// Sync backend to frontend
console.log('Syncing images from backend to frontend...');
let backendFiles = fs.readdirSync(backendUploadsDir);
let syncedToFrontend = 0;

backendFiles.forEach(file => {
  const sourcePath = path.join(backendUploadsDir, file);
  const destPath = path.join(frontendPublicDir, file);
  
  // Skip directories
  if (fs.statSync(sourcePath).isDirectory()) return;
  
  // Copy files that don't exist in frontend or are newer
  if (!fs.existsSync(destPath) || 
      fs.statSync(sourcePath).mtime > fs.statSync(destPath).mtime) {
    try {
      fs.copyFileSync(sourcePath, destPath);
      syncedToFrontend++;
      console.log(`Copied to frontend: ${file}`);
    } catch (err) {
      console.error(`Error copying ${file} to frontend:`, err);
    }
  }
});

// Sync frontend to backend
console.log('Syncing images from frontend to backend...');
let frontendFiles = fs.readdirSync(frontendPublicDir);
let syncedToBackend = 0;

frontendFiles.forEach(file => {
  const sourcePath = path.join(frontendPublicDir, file);
  const destPath = path.join(backendUploadsDir, file);
  
  // Skip directories
  if (fs.statSync(sourcePath).isDirectory()) return;
  
  // Copy files that don't exist in backend or are newer
  if (!fs.existsSync(destPath) || 
      fs.statSync(sourcePath).mtime > fs.statSync(destPath).mtime) {
    try {
      fs.copyFileSync(sourcePath, destPath);
      syncedToBackend++;
      console.log(`Copied to backend: ${file}`);
    } catch (err) {
      console.error(`Error copying ${file} to backend:`, err);
    }
  }
});

console.log('Image synchronization complete.');
console.log(`${syncedToFrontend} files copied to frontend.`);
console.log(`${syncedToBackend} files copied to backend.`);

// Run this script with: node scripts/syncImages.js 