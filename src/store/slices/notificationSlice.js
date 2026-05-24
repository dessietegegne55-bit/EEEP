// eeep-frontend/src/store/slices/notificationSlice.js

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null
};

export const getNotifications = createAsyncThunk(
    'notifications/getNotifications',
    async (params, { rejectWithValue }) => {
        try {
            const response = await api.get('/notifications', { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch notifications');
        }
    }
);

export const markAsRead = createAsyncThunk(
    'notifications/markAsRead',
    async (id, { rejectWithValue }) => {
        try {
            const response = await api.put(`/notifications/${id}/read`);
            return { id, data: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to mark as read');
        }
    }
);

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        clearNotifications: (state) => {
            state.notifications = [];
            state.unreadCount = 0;
        },
        addNotification: (state, action) => {
            state.notifications.unshift(action.payload);
            if (!action.payload.isRead) state.unreadCount++;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getNotifications.fulfilled, (state, action) => {
                state.notifications = action.payload.data || [];
                state.unreadCount = action.payload.data?.filter(n => !n.isRead).length || 0;
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                const notification = state.notifications.find(n => n.id === action.payload.id);
                if (notification && !notification.isRead) {
                    notification.isRead = true;
                    state.unreadCount--;
                }
            });
    }
});

export const { clearNotifications, addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;