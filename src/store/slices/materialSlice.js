// frontend/src/store/slices/materialSlice.js
// COMPLETE FIXED VERSION - Correct API endpoints

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  materials: [],
  currentMaterial: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 1
};

// ===========================================
// GET STUDENT MATERIALS - Fixed endpoint
// ===========================================
export const getStudentMaterials = createAsyncThunk(
  'materials/getStudentMaterials',
  async (params = {}, { rejectWithValue }) => {
    try {
      // Correct endpoint: /student/materials (matches backend route)
      const response = await api.get('/student/materials', { params });
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch student materials:', error);
      // Return empty data instead of error to prevent white screen
      return { materials: [], total: 0, page: 1, totalPages: 1 };
    }
  }
);

// ===========================================
// GET TEACHER MATERIALS
// ===========================================
export const getTeacherMaterials = createAsyncThunk(
  'materials/getTeacherMaterials',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/teacher/materials', { params });
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch teacher materials:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch teacher materials');
    }
  }
);

// ===========================================
// GET ALL MATERIALS (Public)
// ===========================================
export const getAllMaterials = createAsyncThunk(
  'materials/getAllMaterials',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/materials', { params });
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch all materials:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch materials');
    }
  }
);

// ===========================================
// GET MATERIAL BY ID
// ===========================================
export const getMaterialById = createAsyncThunk(
  'materials/getMaterialById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/materials/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch material by ID:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch material');
    }
  }
);

// ===========================================
// UPLOAD MATERIAL
// ===========================================
export const uploadMaterial = createAsyncThunk(
  'materials/uploadMaterial',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post('/materials/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data.data;
    } catch (error) {
      console.error('Failed to upload material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to upload material');
    }
  }
);

// ===========================================
// UPDATE MATERIAL
// ===========================================
export const updateMaterial = createAsyncThunk(
  'materials/updateMaterial',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/materials/${id}`, data);
      return response.data.data;
    } catch (error) {
      console.error('Failed to update material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to update material');
    }
  }
);

// ===========================================
// DELETE MATERIAL
// ===========================================
export const deleteMaterial = createAsyncThunk(
  'materials/deleteMaterial',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/materials/${id}`);
      return id;
    } catch (error) {
      console.error('Failed to delete material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete material');
    }
  }
);

// ===========================================
// PUBLISH MATERIAL
// ===========================================
export const publishMaterial = createAsyncThunk(
  'materials/publishMaterial',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/materials/${id}/publish`);
      return response.data.data;
    } catch (error) {
      console.error('Failed to publish material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to publish material');
    }
  }
);

// ===========================================
// ARCHIVE MATERIAL
// ===========================================
export const archiveMaterial = createAsyncThunk(
  'materials/archiveMaterial',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/materials/${id}/archive`);
      return response.data.data;
    } catch (error) {
      console.error('Failed to archive material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to archive material');
    }
  }
);

// ===========================================
// SUBMIT FEEDBACK
// ===========================================
export const submitMaterialFeedback = createAsyncThunk(
  'materials/submitMaterialFeedback',
  async ({ materialId, rating, feedback }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/materials/${materialId}/feedback`, { rating, feedback });
      return response.data.data;
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to submit feedback');
    }
  }
);

// ===========================================
// DOWNLOAD MATERIAL
// ===========================================
export const downloadMaterial = createAsyncThunk(
  'materials/downloadMaterial',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/materials/${id}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Failed to download material:', error);
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to download material');
    }
  }
);

const materialSlice = createSlice({
  name: 'materials',
  initialState,
  reducers: {
    clearError: (state) => { 
      state.error = null; 
    },
    clearCurrentMaterial: (state) => { 
      state.currentMaterial = null; 
    },
    clearMaterials: (state) => { 
      state.materials = []; 
      state.total = 0;
      state.page = 1;
      state.totalPages = 1;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // ========== GET STUDENT MATERIALS ==========
      .addCase(getStudentMaterials.pending, (state) => { 
        state.loading = true; 
        state.error = null; 
      })
      .addCase(getStudentMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.materials = action.payload?.materials || [];
        state.total = action.payload?.total || 0;
        state.page = action.payload?.page || 1;
        state.totalPages = action.payload?.totalPages || 1;
      })
      .addCase(getStudentMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.materials = [];
        state.total = 0;
      })
      
      // ========== GET TEACHER MATERIALS ==========
      .addCase(getTeacherMaterials.pending, (state) => { 
        state.loading = true; 
        state.error = null; 
      })
      .addCase(getTeacherMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.materials = action.payload?.materials || [];
        state.total = action.payload?.total || 0;
      })
      .addCase(getTeacherMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.materials = [];
      })
      
      // ========== GET ALL MATERIALS ==========
      .addCase(getAllMaterials.pending, (state) => { 
        state.loading = true; 
      })
      .addCase(getAllMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.materials = action.payload?.materials || [];
        state.total = action.payload?.total || 0;
      })
      .addCase(getAllMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ========== GET MATERIAL BY ID ==========
      .addCase(getMaterialById.pending, (state) => { 
        state.loading = true; 
      })
      .addCase(getMaterialById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentMaterial = action.payload;
      })
      .addCase(getMaterialById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ========== UPLOAD MATERIAL ==========
      .addCase(uploadMaterial.fulfilled, (state, action) => {
        state.materials.unshift(action.payload);
        state.total += 1;
      })
      
      // ========== UPDATE MATERIAL ==========
      .addCase(updateMaterial.fulfilled, (state, action) => {
        const index = state.materials.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.materials[index] = action.payload;
        }
        if (state.currentMaterial?.id === action.payload.id) {
          state.currentMaterial = action.payload;
        }
      })
      
      // ========== DELETE MATERIAL ==========
      .addCase(deleteMaterial.fulfilled, (state, action) => {
        state.materials = state.materials.filter(m => m.id !== action.payload);
        state.total -= 1;
      })
      
      // ========== PUBLISH MATERIAL ==========
      .addCase(publishMaterial.fulfilled, (state, action) => {
        const index = state.materials.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.materials[index] = action.payload;
        }
      })
      
      // ========== ARCHIVE MATERIAL ==========
      .addCase(archiveMaterial.fulfilled, (state, action) => {
        const index = state.materials.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.materials[index] = action.payload;
        }
      });
  }
});

export const { clearError, clearCurrentMaterial, clearMaterials, setLoading } = materialSlice.actions;
export default materialSlice.reducer;