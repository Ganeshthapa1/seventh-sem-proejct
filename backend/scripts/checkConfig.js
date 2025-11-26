import fs from 'fs';
import path from 'path';

// Define paths
const indexFilePath = path.join(process.cwd(), 'index.js');

console.log('Checking backend configuration...');

// Check if index.js exists
if (!fs.existsSync(indexFilePath)) {
  console.error('Error: index.js not found in backend directory.');
  process.exit(1);
}

// Read index.js content
try {
  const indexContent = fs.readFileSync(indexFilePath, 'utf8');
  
  // Check for static file serving configuration
  const hasUploadsStatic = indexContent.includes('app.use(\'/uploads\'') || 
                          indexContent.includes("app.use('/uploads") || 
                          indexContent.includes('app.use("/uploads');
  
  if (!hasUploadsStatic) {
    console.warn('Warning: Express static file serving for uploads directory may not be configured.');
    console.log('Add the following line to your index.js file:');
    console.log("app.use('/uploads', express.static(path.join(__dirname, 'uploads')));");
    
    // Ask to automatically fix it
    console.log('\nWould you like to automatically add this configuration? (y/n)');
    // In an automated script, you would handle user input here
    // For now, we'll just provide instructions
    console.log('\nTo fix manually:');
    console.log('1. Open index.js');
    console.log('2. Add this line after middleware setup:');
    console.log("   app.use('/uploads', express.static(path.join(__dirname, 'uploads')));");
  } else {
    console.log('✓ Static file serving for uploads directory is configured.');
  }
  
  // Check for CORS configuration
  const hasCors = indexContent.includes('cors(') || indexContent.includes('cors (');
  
  if (!hasCors) {
    console.warn('Warning: CORS middleware may not be configured.');
    console.log('Add the following lines to your index.js file:');
    console.log("import cors from 'cors';");
    console.log("app.use(cors());");
  } else {
    console.log('✓ CORS middleware is configured.');
  }
  
  // Check for port configuration
  const portMatch = indexContent.match(/const\s+PORT\s*=\s*.*8088/);
  
  if (!portMatch) {
    console.warn('Warning: Server port may not be set to 8088 as expected.');
    console.log('The frontend is configured to use port 8088. Check your PORT variable.');
  } else {
    console.log('✓ Server port is correctly set to 8088.');
  }
  
} catch (error) {
  console.error('Error reading index.js:', error);
}

console.log('\nConfiguration check complete.');
console.log('If any warnings were shown, please address them to ensure proper functionality.');
console.log('You can run this script again after making changes to verify the configuration.');

// Run this script with: node scripts/checkConfig.js 