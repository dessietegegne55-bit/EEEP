// eeep-frontend/src/services/authService.js
// COMPLETE FIXED VERSION - forgotPassword with role parameter

import api from './api';

const authService = {
  // Login
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Register student
  register: async (userData) => {
    if (userData instanceof FormData) {
      const response = await api.post('/auth/register', userData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    }
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.post('/auth/change-password', passwordData);
    return response.data;
  },

  // Force password change for Sub Admin
  forcePasswordChangeSubAdmin: async (passwordData) => {
    const response = await api.post('/auth/force-password-change-subadmin', passwordData);
    return response.data;
  },

  // Force password change for Teacher
  forcePasswordChangeTeacher: async (passwordData) => {
    const response = await api.post('/auth/force-password-change-teacher', passwordData);
    return response.data;
  },

  // Force password change for School
  forcePasswordChangeSchool: async (passwordData) => {
    const response = await api.post('/auth/force-password-change-school', passwordData);
    return response.data;
  },

  // ===========================================
  // FIXED: Forgot password with role parameter
  // ===========================================
  forgotPassword: async (email, role = 'student') => {
    const response = await api.post('/auth/forgot-password', { email, role });
    return response.data;
  },

  // Reset password
  resetPassword: async (data) => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  // Create teacher (admin only)
  createTeacher: async (teacherData) => {
    const response = await api.post('/auth/create-teacher', teacherData);
    return response.data;
  },

  // Create school (admin only)
  createSchool: async (schoolData) => {
    const response = await api.post('/auth/create-school', schoolData);
    return response.data;
  },

  // Create sub admin (super admin only)
  createSubAdmin: async (subAdminData) => {
    const response = await api.post('/auth/create-subadmin', subAdminData);
    return response.data;
  }
};

export default authService;