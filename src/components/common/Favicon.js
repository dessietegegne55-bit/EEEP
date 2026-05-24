// eeep-frontend/src/components/common/Favicon.js

import { useEffect } from 'react';

const Favicon = () => {
  useEffect(() => {
    // Set favicon dynamically
    const favicon = document.querySelector("link[rel~='icon']");
    if (favicon) {
      // Already exists, update if needed
      favicon.href = '/logo192.png';
    } else {
      // Create new favicon link
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.href = '/logo192.png';
      document.head.appendChild(link);
    }
    
    // Set apple touch icon
    const appleIcon = document.querySelector("link[rel~='apple-touch-icon']");
    if (appleIcon) {
      appleIcon.href = '/logo192.png';
    } else {
      const link = document.createElement('link');
      link.rel = 'apple-touch-icon';
      link.href = '/logo192.png';
      document.head.appendChild(link);
    }
  }, []);
  
  return null;
};

export default Favicon;