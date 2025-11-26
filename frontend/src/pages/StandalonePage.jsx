import React from 'react';
import { Link } from 'react-router-dom';

const StandalonePage = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Standalone Page</h1>
      <p>This page doesn't depend on any context providers.</p>
      
      <div style={{ marginTop: '20px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
        <h2>Diagnostic Information</h2>
        <p>Current Time: {new Date().toLocaleString()}</p>
        <p>URL: {window.location.href}</p>
      </div>
      
      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <Link 
          to="/"
          style={{
            display: 'inline-block',
            padding: '8px 16px',
            backgroundColor: '#4f46e5',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Home
        </Link>
        
        <Link 
          to="/test"
          style={{
            display: 'inline-block',
            padding: '8px 16px',
            backgroundColor: '#10b981',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Test Page
        </Link>
      </div>
    </div>
  );
};

export default StandalonePage; 