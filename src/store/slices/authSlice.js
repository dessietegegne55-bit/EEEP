// eeep-frontend/src/store/slices/authSlice.js
// COMPLETE FIXED - Includes all exports

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { API_URL } from '../../config/api.config';

const getStoredAuth = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  return {
    token: token || null,
    user: user ? JSON.parse(user) : null,
    isAuthenticated: !!token
  };
};

const { token: storedToken, user: storedUser, isAuthenticated: storedAuth } = getStoredAuth();

const initialState = {
  user: storedUser,
  token: storedToken,
  isAuthenticated: storedAuth,
  loading: true,
  error: null,
  forcePasswordChange: false,
  redirectAfterLogin: null
};

// ===========================================
// LOGIN
// ===========================================
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, user, forcePasswordChange } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      return { token, user, forcePasswordChange };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Login failed');
    }
  }
);

// ===========================================
// LOGOUT
// ===========================================
export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout error:', error);
  }

  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('persist:auth');
  localStorage.removeItem('persist:root');
  sessionStorage.clear();

  return null;
});

// ===========================================
// GET CURRENT USER
// ===========================================
export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('No token found');
      }

      const response = await api.get('/auth/me');
      const user = response.data.data;
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to get user');
    }
  }
);

// ===========================================
// FORGOT PASSWORD - ADD THIS
// ===========================================
export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async ({ email, role }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/forgot-password', { email, role });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to send reset email');
    }
  }
);

// ===========================================
// RESET PASSWORD - ADD THIS
// ===========================================
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ token, newPassword, confirmPassword }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to reset password');
    }
  }
);

// ===========================================
// FORCE PASSWORD CHANGE
// ===========================================
export const forcePasswordChange = createAsyncThunk(
  'auth/forcePasswordChange',
  async ({ newPassword, confirmPassword, role }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_URL}/auth/force-password-change`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          newPassword,
          confirmPassword,
          role,
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
      } else {
        return rejectWithValue(data.error?.message || 'Password change failed');
      }
    } catch (error) {
      return rejectWithValue('Network error. Please try again.');
    }
  }
);

// ===========================================
// SLICE
// ===========================================
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setForcePasswordChange: (state, action) => {
      state.forcePasswordChange = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
      state.forcePasswordChange = false;
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      if (state.user) {
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    resetAuthState: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.forcePasswordChange = false;
      state.redirectAfterLogin = null;
    },
    setRedirectAfterLogin: (state, action) => {
      state.redirectAfterLogin = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Current User
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.forcePasswordChange = action.payload?.forcePasswordChange || false;
        state.error = null;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.forcePasswordChange = false;
      })

      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.forcePasswordChange = action.payload.forcePasswordChange || false;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
        state.token = null;
        state.user = null;
        state.forcePasswordChange = false;
      })

      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
        state.forcePasswordChange = false;
        state.redirectAfterLogin = null;
      })

      // Forgot Password - ADD THIS
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Reset Password - ADD THIS
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.redirectAfterLogin = action.payload?.role || null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Force Password Change
      .addCase(forcePasswordChange.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forcePasswordChange.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.forcePasswordChange = false;
        state.error = null;

        if (action.payload.token) {
          state.token = action.payload.token;
        }
        if (action.payload.user) {
          state.user = action.payload.user;
        }
      })
      .addCase(forcePasswordChange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  clearError,
  setForcePasswordChange,
  setLoading,
  setCredentials,
  updateUser,
  resetAuthState,
  setRedirectAfterLogin
} = authSlice.actions;

export default authSlice.reducer;