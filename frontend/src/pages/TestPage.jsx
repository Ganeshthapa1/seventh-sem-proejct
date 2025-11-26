import React from 'react';

const TestPage = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Test Page</h1>
      <p>This is a test page to check if basic rendering works.</p>
      
      <div style={{ marginTop: '20px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
        <h2>Current Time</h2>
        <p>{new Date().toLocaleString()}</p>
      </div>
      
      <button
        onClick={() => alert('Button clicked!')}
        style={{
          marginTop: '20px',
          padding: '8px 16px',
          backgroundColor: '#4f46e5',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Click Me
      </button>
    </div>
  );
};

export default TestPage; 