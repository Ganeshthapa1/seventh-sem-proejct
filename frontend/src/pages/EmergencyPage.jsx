import React from 'react';

const EmergencyPage = () => {
  // Log immediately on render
  console.log('EMERGENCY PAGE RENDERING');
  
  // Force a style reset to eliminate CSS conflicts
  const resetStyle = {
    all: 'initial',
    display: 'block',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '100%',
    margin: '0',
    padding: '0',
    backgroundColor: '#fff'
  };
  
  // Add basic styling without relying on external CSS
  const containerStyle = {
    padding: '20px',
    margin: '20px auto',
    maxWidth: '800px',
    border: '5px solid red',
    backgroundColor: '#fff'
  };
  
  const headingStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'red',
    marginBottom: '20px'
  };
  
  const paragraphStyle = {
    fontSize: '16px',
    lineHeight: '1.5',
    color: '#333',
    margin: '10px 0'
  };
  
  const buttonStyle = {
    display: 'inline-block',
    padding: '10px 20px',
    backgroundColor: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    margin: '10px 5px',
    textAlign: 'center'
  };
  
  return (
    <div style={resetStyle}>
      <div style={containerStyle}>
        <h1 style={headingStyle}>EMERGENCY TEST PAGE</h1>
        <p style={paragraphStyle}>
          This is an emergency test page to diagnose rendering issues.
          If you can see this content, then the problem is specific to the Checkout component
          or its integration with other parts of the application.
        </p>
        
        <p style={paragraphStyle}>
          Current time: {new Date().toLocaleTimeString()}
        </p>
        
        <div>
          <button 
            style={buttonStyle}
            onClick={() => {
              alert('Button clicked!');
            }}
          >
            Test Button
          </button>
          
          <button 
            style={buttonStyle}
            onClick={() => {
              // Try to create an emergency element directly in the DOM
              const emergencyDiv = document.createElement('div');
              emergencyDiv.innerHTML = '<h2 style="color:green">INJECTED HTML</h2>';
              document.body.appendChild(emergencyDiv);
              alert('Emergency content injected!');
            }}
          >
            Inject DOM Content
          </button>
          
          <button 
            style={buttonStyle}
            onClick={() => {
              window.location.href = '/';
            }}
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyPage; 