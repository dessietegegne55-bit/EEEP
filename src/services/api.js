// eeep-frontend/src/services/api.js
// COMPLETE FIXED VERSION - Auto-detects Vercel environment

import axios from 'axios';
import { API_URL } from '../config/api.config';

// ============================================
// USE CENTRALIZED API CONFIGURATION
// ============================================
const API_BASE_URL = API_URL;

// ============================================
// AXIOS INSTANCE
// ============================================
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: parseInt(process.env.REACT_APP_API_TIMEOUT) || 30000,
});

// ============================================
// TOKEN REFRESH HANDLING
// ============================================
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ============================================
// REQUEST INTERCEPTOR
// ============================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log requests in development only
    if (process.env.NODE_ENV === 'development') {
      console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================
api.interceptors.response.use(
  (response) => {
    // Log responses in development only
    if (process.env.NODE_ENV === 'development') {
      console.log(`📥 ${response.status} ${response.config.url}`);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't handle 401 on auth pages
    const isAuthPage = window.location.pathname.includes('/auth/');
    const isForcePasswordPage = window.location.pathname.includes('/force-password-change');

    if (isAuthPage || isForcePasswordPage) {
      return Promise.reject(error);
    }

    // Handle 401 - Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {}, {
          withCredentials: true,
        });

        if (response.data.success) {
          const newToken = response.data.data.token;
          localStorage.setItem('token', newToken);

          if (response.data.data.refreshToken) {
            localStorage.setItem('refreshToken', response.data.data.refreshToken);
          }

          api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          processQueue(null, newToken);

          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } else {
          throw new Error('Token refresh failed');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);

        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refreshToken');
        sessionStorage.clear();

        const currentPath = window.location.pathname;

        if (currentPath.includes('/teacher')) {
          window.location.href = '/auth/teacher-login?session=expired';
        } else if (currentPath.includes('/school')) {
          window.location.href = '/auth/school-login?session=expired';
        } else if (currentPath.includes('/admin')) {
          window.location.href = '/auth/admin-login?session=expired';
        } else {
          window.location.href = '/auth/student-login?session=expired';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle 403 errors
    if (error.response?.status === 403) {
      if (error.response?.data?.error === 'Account pending approval.') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/auth/pending-approval';
      }
    }

    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server may be slow');
    }

    if (!error.response) {
      console.error('Network error - check your connection');
    }

    return Promise.reject(error);
  }
);

// ============================================
// API SERVICE METHODS
// ============================================
export const apiService = {
  // Auth endpoints
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
  forcePasswordChange: (data) => api.post('/auth/force-password-change', data),
  forgotPassword: (email, role) => api.post('/auth/forgot-password', { email, role }),
  resetPassword: (token, newPassword, confirmPassword) =>
    api.post('/auth/reset-password', { token, newPassword, confirmPassword }),

  // User endpoints
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),

  // Exam endpoints
  getExams: (params) => api.get('/exams', { params }),
  getExam: (id) => api.get(`/exams/${id}`),
  createExam: (data) => api.post('/exams', data),
  updateExam: (id, data) => api.put(`/exams/${id}`, data),
  deleteExam: (id) => api.delete(`/exams/${id}`),
  publishExam: (id) => api.put(`/exams/${id}/publish`),

  // Exam taking endpoints
  startExam: (id) => api.post(`/exams/${id}/start`),
  submitExam: (id, answers) => api.post(`/exams/${id}/submit`, { answers }),
  getExamResult: (id) => api.get(`/exams/${id}/result`),

  // Question endpoints
  addQuestions: (examId, questions) => api.post(`/exams/${examId}/questions`, { questions }),
  updateQuestion: (questionId, data) => api.put(`/exams/questions/${questionId}`, data),
  deleteQuestion: (questionId) => api.delete(`/exams/questions/${questionId}`),
  uploadQuestionImage: (examId, file) => {
    const formData = new FormData();
    formData.append('questionImage', file);
    return api.post(`/exams/${examId}/question-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Material endpoints
  getMaterials: (params) => api.get('/materials', { params }),
  getMaterial: (id) => api.get(`/materials/${id}`),
  uploadMaterial: (data) => api.post('/materials/upload', data),
  deleteMaterial: (id) => api.delete(`/materials/${id}`),

  // Subject endpoints
  getSubjects: () => api.get('/subjects'),
  getSubject: (id) => api.get(`/subjects/${id}`),

  // Dashboard endpoints
  getStudentDashboard: () => api.get('/student/dashboard'),
  getTeacherDashboard: () => api.get('/teacher/dashboard'),
  getAdminDashboard: () => api.get('/admin/dashboard'),

  // Feedback endpoints
  submitFeedback: (data) => api.post('/feedback/submit', data),
  getFeedbacks: () => api.get('/feedback/all'),

  // Live Session endpoints
  getLiveSessions: () => api.get('/live-sessions'),
  createLiveSession: (data) => api.post('/live-sessions', data),
  joinLiveSession: (sessionId) => api.post(`/live-sessions/${sessionId}/join`),

  // File uploads
  uploadFile: (file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export default api;