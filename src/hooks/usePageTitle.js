// eeep-frontend/src/hooks/usePageTitle.js

import { useEffect } from 'react';

/**
 * Custom hook to dynamically update page title
 * @param {string} title - Main title for the page
 * @param {string} subtitle - Optional subtitle/department/subject
 * @param {string} role - Optional role (Student, Teacher, Admin, School)
 */
const usePageTitle = (title, subtitle = '', role = '') => {
  useEffect(() => {
    const appName = 'EEEP';
    const fullName = 'Ethio Entrance Exam Preparation';
    
    let finalTitle = '';
    
    if (title) {
      finalTitle = title;
      
      if (subtitle) {
        finalTitle = `${finalTitle} - ${subtitle}`;
      }
      
      if (role) {
        finalTitle = `${finalTitle} (${role})`;
      }
      
      finalTitle = `${finalTitle} | ${appName}`;
    } else {
      finalTitle = `${appName} - ${fullName}`;
    }
    
    document.title = finalTitle;
    
    // Optional: Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && title) {
      metaDescription.setAttribute('content', `${title} | ${fullName} - Prepare for Ethiopian National Entrance Exam`);
    }
    
    // Cleanup: Reset title when component unmounts (optional)
    return () => {
      // Uncomment if you want to reset to default
      // document.title = `${appName} - ${fullName}`;
    };
  }, [title, subtitle, role]);
};

export default usePageTitle;