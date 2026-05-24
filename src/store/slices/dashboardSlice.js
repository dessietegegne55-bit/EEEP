// eeep-frontend/src/store/slices/dashboardSlice.js
// COMPLETE UPDATED VERSION - With better error handling and loading states

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  dashboard: null,
  stats: null,
  recentExams: [],
  recentMaterials: [],
  recentActivities: [],
  progress: [],
  notifications: [],
  loading: false,
  error: null,
  lastFetched: null
};

// ===========================================
// GET STUDENT DASHBOARD
// ===========================================
export const getStudentDashboard = createAsyncThunk(
  'dashboard/getStudentDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/student');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch student dashboard');
    }
  }
);

// ===========================================
// GET TEACHER DASHBOARD
// ===========================================
export const getTeacherDashboard = createAsyncThunk(
  'dashboard/getTeacherDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/teacher');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch teacher dashboard');
    }
  }
);

// ===========================================
// GET SCHOOL DASHBOARD
// ===========================================
export const getSchoolDashboard = createAsyncThunk(
  'dashboard/getSchoolDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/school');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch school dashboard');
    }
  }
);

// ===========================================
// GET ADMIN DASHBOARD
// ===========================================
export const getAdminDashboard = createAsyncThunk(
  'dashboard/getAdminDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/admin');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch admin dashboard');
    }
  }
);

// ===========================================
// REFRESH DASHBOARD (Generic)
// ===========================================
export const refreshDashboard = createAsyncThunk(
  'dashboard/refreshDashboard',
  async (role, { rejectWithValue }) => {
    try {
      let endpoint = '/dashboard/student';
      if (role === 'teacher') endpoint = '/dashboard/teacher';
      else if (role === 'school') endpoint = '/dashboard/school';
      else if (role === 'admin') endpoint = '/dashboard/admin';

      const response = await api.get(endpoint);
      return { data: response.data, role };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to refresh dashboard');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearDashboardError: (state) => {
      state.error = null;
    },
    clearDashboard: (state) => {
      state.dashboard = null;
      state.stats = null;
      state.recentExams = [];
      state.recentMaterials = [];
      state.recentActivities = [];
      state.progress = [];
      state.notifications = [];
      state.loading = false;
      state.error = null;
      state.lastFetched = null;
    },
    updateDashboardStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    addRecentExam: (state, action) => {
      state.recentExams = [action.payload, ...state.recentExams].slice(0, 10);
    },
    addRecentMaterial: (state, action) => {
      state.recentMaterials = [action.payload, ...state.recentMaterials].slice(0, 10);
    }
  },
  extraReducers: (builder) => {
    builder
      // Student Dashboard
      .addCase(getStudentDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload.data;
        state.stats = action.payload.data?.stats || null;
        state.recentExams = action.payload.data?.recentExams || [];
        state.recentMaterials = action.payload.data?.recentMaterials || [];
        state.recentActivities = action.payload.data?.recentActivities || [];
        state.progress = action.payload.data?.progress || [];
        state.notifications = action.payload.data?.notifications || [];
        state.lastFetched = Date.now();
        state.error = null;
      })
      .addCase(getStudentDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Teacher Dashboard
      .addCase(getTeacherDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload.data;
        state.stats = action.payload.data?.stats || null;
        state.recentExams = action.payload.data?.recentExams || [];
        state.recentActivities = action.payload.data?.recentActivities || [];
        state.lastFetched = Date.now();
        state.error = null;
      })
      .addCase(getTeacherDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // School Dashboard
      .addCase(getSchoolDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSchoolDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload.data;
        state.stats = action.payload.data?.stats || null;
        state.recentActivities = action.payload.data?.recentActivities || [];
        state.lastFetched = Date.now();
        state.error = null;
      })
      .addCase(getSchoolDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Admin Dashboard
      .addCase(getAdminDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAdminDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload.data;
        state.stats = action.payload.data?.stats || null;
        state.recentActivities = action.payload.data?.recentActivities || [];
        state.lastFetched = Date.now();
        state.error = null;
      })
      .addCase(getAdminDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Refresh Dashboard
      .addCase(refreshDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload.data.data;
        state.stats = action.payload.data.data?.stats || null;
        state.lastFetched = Date.now();
        state.error = null;
      })
      .addCase(refreshDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  clearDashboardError,
  clearDashboard,
  updateDashboardStats,
  addRecentExam,
  addRecentMaterial
} = dashboardSlice.actions;

export default dashboardSlice.reducer;