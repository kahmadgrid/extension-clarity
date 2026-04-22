// Debug script to identify why the extension is blank
console.log('Debug script loaded');

// Check if React is loading
if (typeof React !== 'undefined') {
  console.log('React is loaded');
} else {
  console.error('React is not loaded');
}

// Check if the root element exists
const rootElement = document.getElementById('root');
if (rootElement) {
  console.log('Root element found');
} else {
  console.error('Root element not found');
}

// Check for any JavaScript errors
window.addEventListener('error', (event) => {
  console.error('JavaScript error:', event.error);
});

// Check for any unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

console.log('Debug script initialized');
