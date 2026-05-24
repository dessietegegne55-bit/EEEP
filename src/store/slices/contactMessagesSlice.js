// eeep-frontend/src/store/slices/contactMessagesSlice.js
// Slice for handling contact messages from public

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
    messages: [],
    stats: {
        total: 0,
        unread: 0,
        read: 0,
        responded: 0
    },
    loading: false,
    error: null,
    selectedMessage: null
};

// ===========================================
// GET CONTACT MESSAGES
// ===========================================
export const getContactMessages = createAsyncThunk(
    'contactMessages/getContactMessages',
    async (params, { rejectWithValue }) => {
        try {
            const response = await api.get('/admin/contact-messages', { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch contact messages');
        }
    }
);

// ===========================================
// GET CONTACT MESSAGES STATS
// ===========================================
export const getContactMessagesStats = createAsyncThunk(
    'contactMessages/getContactMessagesStats',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/admin/contact-messages/stats');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch contact messages stats');
        }
    }
);

// ===========================================
// MARK CONTACT MESSAGE AS READ
// ===========================================
export const markContactMessageAsRead = createAsyncThunk(
    'contactMessages/markContactMessageAsRead',
    async (messageId, { rejectWithValue }) => {
        try {
            const response = await api.put(`/admin/contact-messages/${messageId}/read`);
            return { messageId, data: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to mark contact message as read');
        }
    }
);

// ===========================================
// RESPOND TO CONTACT MESSAGE
// ===========================================
export const respondToContactMessage = createAsyncThunk(
    'contactMessages/respondToContactMessage',
    async ({ messageId, response }, { rejectWithValue }) => {
        try {
            const apiResponse = await api.put(`/admin/contact-messages/${messageId}/respond`, { response });
            return { messageId, response, data: apiResponse.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to respond to contact message');
        }
    }
);

// ===========================================
// DELETE CONTACT MESSAGE
// ===========================================
export const deleteContactMessage = createAsyncThunk(
    'contactMessages/deleteContactMessage',
    async (messageId, { rejectWithValue }) => {
        try {
            await api.delete(`/admin/contact-messages/${messageId}`);
            return messageId;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete contact message');
        }
    }
);

const contactMessagesSlice = createSlice({
    name: 'contactMessages',
    initialState,
    reducers: {
        clearContactMessagesError: (state) => {
            state.error = null;
        },
        setSelectedContactMessage: (state, action) => {
            state.selectedMessage = action.payload;
        },
        clearSelectedContactMessage: (state) => {
            state.selectedMessage = null;
        },
        clearContactMessages: (state) => {
            state.messages = [];
            state.stats = { total: 0, unread: 0, read: 0, responded: 0 };
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Contact Messages
            .addCase(getContactMessages.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getContactMessages.fulfilled, (state, action) => {
                state.loading = false;
                state.messages = action.payload.data.messages || [];
                state.stats = action.payload.data.stats || { total: 0, unread: 0, read: 0, responded: 0 };
            })
            .addCase(getContactMessages.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Get Contact Messages Stats
            .addCase(getContactMessagesStats.fulfilled, (state, action) => {
                state.stats = action.payload.data || { total: 0, unread: 0, read: 0, responded: 0 };
            })

            // Mark Contact Message as Read
            .addCase(markContactMessageAsRead.fulfilled, (state, action) => {
                const message = state.messages.find(msg => msg.id === action.payload.messageId);
                if (message && message.status === 'unread') {
                    message.status = 'read';
                    state.stats.unread = Math.max(0, state.stats.unread - 1);
                    state.stats.read = state.stats.read + 1;

                    // Update selected message if it's the same
                    if (state.selectedMessage && state.selectedMessage.id === action.payload.messageId) {
                        state.selectedMessage.status = 'read';
                    }
                }
            })

            // Respond to Contact Message
            .addCase(respondToContactMessage.fulfilled, (state, action) => {
                const message = state.messages.find(msg => msg.id === action.payload.messageId);
                if (message) {
                    message.status = 'responded';
                    message.response = action.payload.response;
                    message.respondedAt = new Date().toISOString();

                    // Update stats
                    if (message.status === 'read') {
                        state.stats.read = Math.max(0, state.stats.read - 1);
                    } else if (message.status === 'unread') {
                        state.stats.unread = Math.max(0, state.stats.unread - 1);
                    }
                    state.stats.responded = state.stats.responded + 1;

                    // Update selected message if it's the same
                    if (state.selectedMessage && state.selectedMessage.id === action.payload.messageId) {
                        state.selectedMessage.status = 'responded';
                        state.selectedMessage.response = action.payload.response;
                        state.selectedMessage.respondedAt = new Date().toISOString();
                    }
                }
            })

            // Delete Contact Message
            .addCase(deleteContactMessage.fulfilled, (state, action) => {
                const deletedMessage = state.messages.find(msg => msg.id === action.payload);
                if (deletedMessage) {
                    // Remove from messages array
                    state.messages = state.messages.filter(msg => msg.id !== action.payload);

                    // Update stats
                    if (deletedMessage.status === 'unread') {
                        state.stats.unread = Math.max(0, state.stats.unread - 1);
                    } else if (deletedMessage.status === 'read') {
                        state.stats.read = Math.max(0, state.stats.read - 1);
                    } else if (deletedMessage.status === 'responded') {
                        state.stats.responded = Math.max(0, state.stats.responded - 1);
                    }
                    state.stats.total = Math.max(0, state.stats.total - 1);

                    // Clear selected message if it's the deleted one
                    if (state.selectedMessage && state.selectedMessage.id === action.payload) {
                        state.selectedMessage = null;
                    }
                }
            });
    }
});

export const {
    clearContactMessagesError,
    setSelectedContactMessage,
    clearSelectedContactMessage,
    clearContactMessages
} = contactMessagesSlice.actions;

export default contactMessagesSlice.reducer;