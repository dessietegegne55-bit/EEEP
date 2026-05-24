// eeep-frontend/src/utils/apiHelper.js
// Helper to get the correct API URL based on environment

/**
 * Get the API base URL
 * - Production/Vercel: https://eeep-backend-3.onrender.com
 * - Local development: http://localhost:5000
 */
export const getApiBaseUrl = () => {
    // Check if running on Vercel
    const isVercel = typeof window !== 'undefined' &&
        (window.location?.hostname?.includes('vercel.app') ||
            window.location?.hostname?.includes('vercel.com'));

    // Check if production build
    const isProduction = process.env.NODE_ENV === 'production';

    // Return production URL if on Vercel or production build
    if (isVercel || isProduction) {
        return 'https://eeep-backend-3.onrender.com';
    }

    // Return localhost for local development
    return 'http://localhost:5000';
};

// Export the base URL as a constant
export const API_BASE_URL = getApiBaseUrl();

// Export API URL with /api path
export const API_URL = `${API_BASE_URL}/api`;

// Export for Socket.IO
export const SOCKET_URL = API_BASE_URL;

// Log in development
if (process.env.NODE_ENV === 'development') {
    console.log('🔧 API Helper:', API_BASE_URL);
}

export default API_BASE_URL;
