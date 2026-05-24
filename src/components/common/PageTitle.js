// eeep-frontend/src/components/common/PageTitle.js

import React from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * Component to set page title and meta tags
 * Usage: <PageTitle title="Student Dashboard" subtitle="Natural Science" />
 */
const PageTitle = ({ title, subtitle, role, description, keywords }) => {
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
  
  const defaultDescription = `${fullName} - Prepare for Ethiopian National Entrance Exam with practice tests, study materials, and mock exams.`;
  const defaultKeywords = 'EEEP, Ethiopian Entrance Exam, Grade 12, NEAEA, Exam Preparation, Ethiopia Education';
  
  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={description || defaultDescription} />
      <meta name="keywords" content={keywords || defaultKeywords} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={description || defaultDescription} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={description || defaultDescription} />
    </Helmet>
  );
};

export default PageTitle;