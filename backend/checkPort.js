import net from 'net';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5002;

// Function to check if a port is in use
const isPortInUse = (port) => {
  return new Promise((resolve) => {
    const server = net.createServer();
    
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Please use a different port.`);
        resolve(true);
      } else {
        console.error(`Error checking port: ${err.message}`);
        resolve(false);
      }
    });
    
    server.once('listening', () => {
      server.close();
      resolve(false);
    });
    
    server.listen(port);
  });
};

// Check if the port is in use
isPortInUse(PORT).then((inUse) => {
  if (inUse) {
    console.log(`Please update the PORT in .env file or close the application using port ${PORT}.`);
    process.exit(1);
  } else {
    console.log(`Port ${PORT} is available.`);
  }
});

export default isPortInUse; 