// eeep-frontend/src/config/api.config.js
// Centralized API configuration for all environments

/**
 * Detects if the app is running on Vercel production
 */
const isVercel = typeof window !== 'undefined' &&
    (window.location?.hostname?.includes('vercel.app') ||
        window.location?.hostname?.includes('vercel.com'));

/**
 * Detects if running in production mode
 */
const isProduction = process.env.NODE_ENV === 'production' ||
    process.env.REACT_APP_ENVIRONMENT === 'production';

/**
 * Get the API base URL based on environment
 */
export const getApiBaseUrl = () => {
    // Priority 1: Explicit environment variable
    if (process.env.REACT_APP_API_BASE_URL) {
        return process.env.REACT_APP_API_BASE_URL;
    }

    // Priority 2: Check if on Vercel or production
    if (isVercel || isProduction) {
        return 'https://eeep-backend-3.onrender.com';
    }

    // Priority 3: Local development
    return 'http://localhost:5000';
};

/**
 * Get the full API URL with /api path
 */
export const getApiUrl = () => {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}/api`;
};

/**
 * Get WebSocket URL (for Socket.IO)
 */
export const getSocketUrl = () => {
    return getApiBaseUrl();
};

// Export constants - THESE ARE THE ONES TO USE IN YOUR COMPONENTS
export const API_BASE_URL = getApiBaseUrl();
export const API_URL = getApiUrl();
export const SOCKET_URL = getSocketUrl();

// Log configuration in development
if (process.env.NODE_ENV === 'development') {
    console.log('🔧 API Configuration:');
    console.log(`   Base URL: ${API_BASE_URL}`);
    console.log(`   API URL: ${API_URL}`);
    console.log(`   Socket URL: ${SOCKET_URL}`);
    console.log(`   Environment: ${isVercel ? 'Vercel' : isProduction ? 'Production' : 'Development'}`);
}

export default {
    API_BASE_URL,
    API_URL,
    SOCKET_URL,
    isVercel,
    isProduction,
};