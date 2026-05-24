// eeep-frontend/src/services/materialService.js
// COMPLETE CAMELCASE VERSION

import api from './api';

const materialService = {
  // Get all materials (camelCase response - createdAt, updatedAt, fileUrl, linkUrl)
  getMaterials: async (params = {}) => {
    const response = await api.get('/materials', { params });
    return response.data;
  },

  // Get student materials (camelCase)
  getStudentMaterials: async (params = {}) => {
    const response = await api.get('/materials/student', { params });
    return response.data;
  },

  // Get teacher materials (camelCase)
  getTeacherMaterials: async (params = {}) => {
    const response = await api.get('/materials/teacher', { params });
    return response.data;
  },

  // Get material by ID (camelCase)
  getMaterialById: async (materialId) => {
    const response = await api.get(`/materials/${materialId}`);
    return response.data;
  },

  // Download material
  downloadMaterial: async (materialId) => {
    const response = await api.get(`/materials/${materialId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Upload material (camelCase form data)
  uploadMaterial: async (formData) => {
    const response = await api.post('/materials/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Add YouTube link (camelCase - linkUrl)
  addYouTubeLink: async (linkData) => {
    const response = await api.post('/materials/link', linkData);
    return response.data;
  },

  // Update material (camelCase)
  updateMaterial: async (materialId, materialData) => {
    const response = await api.put(`/materials/${materialId}`, materialData);
    return response.data;
  },

  // Delete material
  deleteMaterial: async (materialId) => {
    const response = await api.delete(`/materials/${materialId}`);
    return response.data;
  },

  // Publish material
  publishMaterial: async (materialId) => {
    const response = await api.put(`/materials/${materialId}/publish`);
    return response.data;
  },

  // Archive material
  archiveMaterial: async (materialId) => {
    const response = await api.put(`/materials/${materialId}/archive`);
    return response.data;
  },

  // Submit feedback (camelCase)
  submitFeedback: async (materialId, feedbackData) => {
    const response = await api.post(`/materials/${materialId}/feedback`, feedbackData);
    return response.data;
  },

  // Get material feedback (camelCase)
  getMaterialFeedback: async (materialId) => {
    const response = await api.get(`/materials/${materialId}/feedback`);
    return response.data;
  },

  // Get materials by type (camelCase)
  getMaterialsByType: async (type, params = {}) => {
    const response = await api.get(`/materials/types/${type}`, { params });
    return response.data;
  }
};

export default materialService;