// eeep-frontend/src/config/index.js
// COMPLETE CAMELCASE VERSION

const config = {
    // API Configuration
    api: {
        baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
        baseUrlRaw: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000',
        timeout: parseInt(process.env.REACT_APP_API_TIMEOUT || '30000', 10),
    },

    // Environment
    env: process.env.REACT_APP_NODE_ENV || 'development',
    isDevelopment: process.env.REACT_APP_NODE_ENV === 'development',
    isProduction: process.env.REACT_APP_NODE_ENV === 'production',
    isStaging: process.env.REACT_APP_ENVIRONMENT === 'staging',

    // App Info
    appName: process.env.REACT_APP_APP_NAME || 'EEEP',
    appVersion: process.env.REACT_APP_APP_VERSION || '1.0.0',
    defaultTitle: process.env.REACT_APP_DEFAULT_TITLE || 'EEEP - Ethiopian Entrance Exam Preparation',

    // Auth
    auth: {
        tokenKey: process.env.REACT_APP_TOKEN_KEY || 'token',
        refreshTokenKey: process.env.REACT_APP_REFRESH_TOKEN_KEY || 'refreshToken',
        userKey: process.env.REACT_APP_USER_KEY || 'user',
    },

    // Features
    features: {
        enableAnalytics: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
        enablePwa: process.env.REACT_APP_ENABLE_PWA === 'true',
    },

    // File Upload
    upload: {
        maxFileSize: parseInt(process.env.REACT_APP_MAX_FILE_SIZE || '5242880', 10),
        allowedFileTypes: (process.env.REACT_APP_ALLOWED_FILE_TYPES || 'image/jpeg,image/png,application/pdf').split(','),
    },

    // Pagination
    pagination: {
        defaultPageSize: parseInt(process.env.REACT_APP_DEFAULT_PAGE_SIZE || '10', 10),
        maxPageSize: parseInt(process.env.REACT_APP_MAX_PAGE_SIZE || '100', 10),
    },

    // UI Colors (camelCase)
    colors: {
        primary: process.env.REACT_APP_PRIMARY_COLOR || '#27ae60',
        secondary: process.env.REACT_APP_SECONDARY_COLOR || '#3498db',
        success: process.env.REACT_APP_SUCCESS_COLOR || '#2ecc71',
        error: process.env.REACT_APP_ERROR_COLOR || '#e74c3c',
        warning: process.env.REACT_APP_WARNING_COLOR || '#f39c12',
        info: process.env.REACT_APP_INFO_COLOR || '#3498db',
    },

    // Debug
    debug: {
        enabled: process.env.REACT_APP_DEBUG_MODE === 'true',
        logLevel: process.env.REACT_APP_LOG_LEVEL || 'info',
    },
};

export default config;