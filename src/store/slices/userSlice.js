// eeep-frontend/src/store/slices/userSlice.js
// COMPLETE CAMELCASE VERSION

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  users: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null
};

// ===========================================
// GET USERS (camelCase response)
// ===========================================
export const getUsers = createAsyncThunk(
  'users/getUsers',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch users');
    }
  }
);

// ===========================================
// APPROVE USER
// ===========================================
export const approveUser = createAsyncThunk(
  'users/approveUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${userId}/approve`);
      return { userId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to approve user');
    }
  }
);

// ===========================================
// REJECT USER (camelCase)
// ===========================================
export const rejectUser = createAsyncThunk(
  'users/rejectUser',
  async ({ userId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${userId}/reject`, { reason });
      return { userId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to reject user');
    }
  }
);

// ===========================================
// DELETE USER
// ===========================================
export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${userId}`);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete user');
    }
  }
);

// ===========================================
// RESET USER PASSWORD
// ===========================================
export const resetUserPassword = createAsyncThunk(
  'users/resetUserPassword',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${userId}/reset-password`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to reset password');
    }
  }
);

// ===========================================
// SUSPEND USER
// ===========================================
export const suspendUser = createAsyncThunk(
  'users/suspendUser',
  async ({ userId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${userId}/suspend`, { reason });
      return { userId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to suspend user');
    }
  }
);

// ===========================================
// ACTIVATE USER
// ===========================================
export const activateUser = createAsyncThunk(
  'users/activateUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${userId}/activate`);
      return { userId, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to activate user');
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearUsers: (state) => {
      state.users = [];
      state.total = 0;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Users
      .addCase(getUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.data.users || [];
        state.total = action.payload.data.total || 0;
        state.page = action.payload.data.page || 1;
        state.totalPages = action.payload.data.totalPages || 1;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Approve User
      .addCase(approveUser.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload.userId);
        if (user) user.status = 'active';
      })

      // Reject User
      .addCase(rejectUser.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload.userId);
        if (user) user.status = 'rejected';
      })

      // Suspend User
      .addCase(suspendUser.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload.userId);
        if (user) user.status = 'suspended';
      })

      // Activate User
      .addCase(activateUser.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload.userId);
        if (user) user.status = 'active';
      })

      // Delete User
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(u => u.id !== action.payload);
      });
  }
});

export const { clearError, clearUsers } = userSlice.actions;
export default userSlice.reducer;