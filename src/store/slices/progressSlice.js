// eeep-frontend/src/store/slices/progressSlice.js
// COMPLETE CAMELCASE VERSION

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  progress: [],
  subjectProgress: [],
  overallProgress: 0,
  loading: false,
  error: null
};

// ===========================================
// GET STUDENT PROGRESS (camelCase response)
// ===========================================
export const getStudentProgress = createAsyncThunk(
  'progress/getStudentProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/student');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch progress');
    }
  }
);

// ===========================================
// GET SUBJECT PROGRESS (camelCase)
// ===========================================
export const getSubjectProgress = createAsyncThunk(
  'progress/getSubjectProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/progress/subjects');
      return response.data;
    } catch (error) {
      // If endpoint doesn't exist, return empty array
      return { data: [] };
    }
  }
);

// ===========================================
// UPDATE PROGRESS (camelCase)
// ===========================================
export const updateProgress = createAsyncThunk(
  'progress/updateProgress',
  async ({ subjectId, completedExams, averageScore }, { rejectWithValue }) => {
    try {
      const response = await api.put('/progress/update', {
        subjectId,
        completedExams,
        averageScore
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to update progress');
    }
  }
);

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearProgress: (state) => {
      state.progress = [];
      state.subjectProgress = [];
      state.overallProgress = 0;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Student Progress
      .addCase(getStudentProgress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentProgress.fulfilled, (state, action) => {
        state.loading = false;
        // Extract progress from dashboard data (camelCase)
        if (action.payload?.data?.progress) {
          state.progress = action.payload.data.progress;
        }
        if (action.payload?.data?.stats?.averageScore) {
          state.overallProgress = action.payload.data.stats.averageScore;
        }
      })
      .addCase(getStudentProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Subject Progress
      .addCase(getSubjectProgress.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSubjectProgress.fulfilled, (state, action) => {
        state.loading = false;
        state.subjectProgress = action.payload.data || [];
      })
      .addCase(getSubjectProgress.rejected, (state) => {
        state.loading = false;
        state.subjectProgress = [];
      });
  }
});

export const { clearProgress, clearError } = progressSlice.actions;
export default progressSlice.reducer;