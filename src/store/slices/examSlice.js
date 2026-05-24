// eeep-frontend/src/store/slices/examSlice.js
// COMPLETE FIXED VERSION - Correct API endpoints

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  exams: [],
  currentExam: null,
  currentAttempt: null,
  currentResult: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 1
};

// ===========================================
// GET STUDENT EXAMS - FIXED ENDPOINT ✅
// ===========================================
export const getStudentExams = createAsyncThunk(
  'exams/getStudentExams',
  async (params, { rejectWithValue }) => {
    try {
      // ✅ FIX: Change from '/exams/student' to '/student/exams'
      const response = await api.get('/student/exams', { params });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch student exams');
    }
  }
);

// ===========================================
// GET TEACHER EXAMS
// ===========================================
export const getTeacherExams = createAsyncThunk(
  'exams/getTeacherExams',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/exams/teacher', { params });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch teacher exams');
    }
  }
);

// ===========================================
// GET EXAM BY ID
// ===========================================
export const getExamById = createAsyncThunk(
  'exams/getExamById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/exams/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch exam');
    }
  }
);

// ===========================================
// GET EXAM QUESTIONS
// ===========================================
export const getExamQuestions = createAsyncThunk(
  'exams/getExamQuestions',
  async (examId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/exams/${examId}/questions`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch questions');
    }
  }
);

// ===========================================
// START EXAM
// ===========================================
export const startExam = createAsyncThunk(
  'exams/startExam',
  async (examId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/student/exams/${examId}/start`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to start exam');
    }
  }
);

// ===========================================
// SUBMIT EXAM
// ===========================================
export const submitExam = createAsyncThunk(
  'exams/submitExam',
  async ({ examId, answers }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/student/exams/${examId}/submit`, { answers });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to submit exam');
    }
  }
);

// ===========================================
// GET EXAM RESULT
// ===========================================
export const getExamResult = createAsyncThunk(
  'exams/getExamResult',
  async (examId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/student/exams/${examId}/result`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to get exam result');
    }
  }
);

// ===========================================
// CREATE EXAM
// ===========================================
export const createExam = createAsyncThunk(
  'exams/createExam',
  async (examData, { rejectWithValue }) => {
    try {
      const response = await api.post('/exams', examData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to create exam');
    }
  }
);

// ===========================================
// UPDATE EXAM
// ===========================================
export const updateExam = createAsyncThunk(
  'exams/updateExam',
  async ({ id, examData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/exams/${id}`, examData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to update exam');
    }
  }
);

// ===========================================
// PUBLISH EXAM
// ===========================================
export const publishExam = createAsyncThunk(
  'exams/publishExam',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/exams/${id}/publish`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to publish exam');
    }
  }
);

// ===========================================
// DELETE EXAM
// ===========================================
export const deleteExam = createAsyncThunk(
  'exams/deleteExam',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/exams/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete exam');
    }
  }
);

// ===========================================
// ADD QUESTIONS
// ===========================================
export const addQuestions = createAsyncThunk(
  'exams/addQuestions',
  async ({ examId, questions }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/exams/${examId}/questions`, { questions });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to add questions');
    }
  }
);

const examSlice = createSlice({
  name: 'exams',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentExam: (state) => {
      state.currentExam = null;
    },
    clearResult: (state) => {
      state.currentResult = null;
    },
    clearExams: (state) => {
      state.exams = [];
      state.total = 0;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Student Exams
      .addCase(getStudentExams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStudentExams.fulfilled, (state, action) => {
        state.loading = false;
        state.exams = action.payload.exams || [];
        state.total = action.payload.total || 0;
        state.page = action.payload.page || 1;
        state.totalPages = action.payload.totalPages || 1;
        console.log('✅ Exams loaded in Redux:', state.exams.length);
      })
      .addCase(getStudentExams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.exams = [];
        console.error('❌ Failed to load exams:', action.payload);
      })

      // Get Teacher Exams
      .addCase(getTeacherExams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherExams.fulfilled, (state, action) => {
        state.loading = false;
        state.exams = action.payload.exams || [];
        state.total = action.payload.total || 0;
      })
      .addCase(getTeacherExams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.exams = [];
      })

      // Get Exam By ID
      .addCase(getExamById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExamById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentExam = action.payload;
      })
      .addCase(getExamById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.currentExam = null;
      })

      // Start Exam
      .addCase(startExam.fulfilled, (state, action) => {
        state.currentAttempt = action.payload;
      })

      // Submit Exam
      .addCase(submitExam.fulfilled, (state, action) => {
        state.currentResult = action.payload;
        state.currentAttempt = null;
      })

      // Create Exam
      .addCase(createExam.fulfilled, (state, action) => {
        state.exams.unshift(action.payload);
      })

      // Update Exam
      .addCase(updateExam.fulfilled, (state, action) => {
        const index = state.exams.findIndex(e => e.id === action.payload.id);
        if (index !== -1) state.exams[index] = action.payload;
        if (state.currentExam?.id === action.payload.id) state.currentExam = action.payload;
      })

      // Delete Exam
      .addCase(deleteExam.fulfilled, (state, action) => {
        state.exams = state.exams.filter(e => e.id !== action.payload);
        if (state.currentExam?.id === action.payload) state.currentExam = null;
      });
  }
});

export const { clearError, clearCurrentExam, clearResult, clearExams } = examSlice.actions;
export default examSlice.reducer;