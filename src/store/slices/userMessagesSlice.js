// eeep-frontend/src/store/slices/userMessagesSlice.js
// Slice for handling user-to-user message exchange

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
    messages: [], // Messages received by the current user
    sentMessages: [], // Messages sent by the current user
    conversations: [], // Grouped messages by sender/recipient
    unreadCount: 0,
    loading: false,
    error: null,
    selectedConversation: null,
    sendingMessage: false
};

// ===========================================
// GET USER MESSAGES (Received messages)
// ===========================================
export const getUserMessages = createAsyncThunk(
    'userMessages/getUserMessages',
    async (params, { rejectWithValue }) => {
        try {
            // Try different endpoints based on user role
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            let endpoint = '/notifications';

            if (user.role === 'admin' || user.role === 'superadmin' || user.role === 'subadmin') {
                endpoint = '/admin/messages';
            } else if (user.role === 'teacher') {
                endpoint = '/teacher/messages';
            } else if (user.role === 'school') {
                endpoint = '/school/messages';
            } else if (user.role === 'student') {
                endpoint = '/student/messages';
            }

            const response = await api.get(endpoint, { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch messages');
        }
    }
);

// ===========================================
// GET SENT MESSAGES
// ===========================================
export const getSentMessages = createAsyncThunk(
    'userMessages/getSentMessages',
    async (params, { rejectWithValue }) => {
        try {
            const response = await api.get('/messages/sent', { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch sent messages');
        }
    }
);

// ===========================================
// SEND MESSAGE
// ===========================================
export const sendMessage = createAsyncThunk(
    'userMessages/sendMessage',
    async (messageData, { rejectWithValue }) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            let endpoint = '/messages';

            // Use role-specific endpoints if available
            if (user.role === 'admin' || user.role === 'superadmin' || user.role === 'subadmin') {
                endpoint = '/admin/messages/send';
            } else if (user.role === 'teacher') {
                endpoint = '/teacher/messages/send';
            } else if (user.role === 'school') {
                endpoint = '/school/messages/send';
            }

            const response = await api.post(endpoint, messageData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to send message');
        }
    }
);

// ===========================================
// MARK MESSAGE AS READ
// ===========================================
export const markMessageAsRead = createAsyncThunk(
    'userMessages/markMessageAsRead',
    async (messageId, { rejectWithValue }) => {
        try {
            const response = await api.put(`/messages/${messageId}/read`);
            return { messageId, data: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to mark message as read');
        }
    }
);

// ===========================================
// DELETE MESSAGE
// ===========================================
export const deleteMessage = createAsyncThunk(
    'userMessages/deleteMessage',
    async (messageId, { rejectWithValue }) => {
        try {
            await api.delete(`/messages/${messageId}`);
            return messageId;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete message');
        }
    }
);

// ===========================================
// GET CONVERSATIONS (Grouped messages)
// ===========================================
export const getConversations = createAsyncThunk(
    'userMessages/getConversations',
    async (params, { rejectWithValue }) => {
        try {
            const response = await api.get('/messages/conversations', { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch conversations');
        }
    }
);

// ===========================================
// GET CONVERSATION WITH USER
// ===========================================
export const getConversationWithUser = createAsyncThunk(
    'userMessages/getConversationWithUser',
    async (userId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/messages/conversations/${userId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch conversation');
        }
    }
);

const userMessagesSlice = createSlice({
    name: 'userMessages',
    initialState,
    reducers: {
        clearUserMessagesError: (state) => {
            state.error = null;
        },
        setSelectedConversation: (state, action) => {
            state.selectedConversation = action.payload;
        },
        clearSelectedConversation: (state) => {
            state.selectedConversation = null;
        },
        addNewMessage: (state, action) => {
            // Add a new message to the messages array (for real-time updates)
            state.messages.unshift(action.payload);
            if (!action.payload.isRead) {
                state.unreadCount += 1;
            }
        },
        clearUserMessages: (state) => {
            state.messages = [];
            state.sentMessages = [];
            state.conversations = [];
            state.unreadCount = 0;
            state.selectedConversation = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get User Messages
            .addCase(getUserMessages.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getUserMessages.fulfilled, (state, action) => {
                state.loading = false;
                state.messages = action.payload.data?.messages || action.payload.data || [];
                state.unreadCount = action.payload.data?.unread ||
                    (action.payload.data || []).filter(m => !m.isRead).length || 0;
            })
            .addCase(getUserMessages.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Get Sent Messages
            .addCase(getSentMessages.fulfilled, (state, action) => {
                state.sentMessages = action.payload.data?.messages || action.payload.data || [];
            })

            // Send Message
            .addCase(sendMessage.pending, (state) => {
                state.sendingMessage = true;
                state.error = null;
            })
            .addCase(sendMessage.fulfilled, (state, action) => {
                state.sendingMessage = false;
                // Add to sent messages
                state.sentMessages.unshift(action.payload.data);
            })
            .addCase(sendMessage.rejected, (state, action) => {
                state.sendingMessage = false;
                state.error = action.payload;
            })

            // Mark Message as Read
            .addCase(markMessageAsRead.fulfilled, (state, action) => {
                const message = state.messages.find(msg => msg.id === action.payload.messageId);
                if (message && !message.isRead) {
                    message.isRead = true;
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }

                // Also update in conversations if present
                state.conversations.forEach(conv => {
                    conv.messages.forEach(msg => {
                        if (msg.id === action.payload.messageId && !msg.isRead) {
                            msg.isRead = true;
                        }
                    });
                });
            })

            // Delete Message
            .addCase(deleteMessage.fulfilled, (state, action) => {
                // Remove from messages
                const deletedMessage = state.messages.find(msg => msg.id === action.payload);
                if (deletedMessage && !deletedMessage.isRead) {
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
                state.messages = state.messages.filter(msg => msg.id !== action.payload);

                // Remove from sent messages
                state.sentMessages = state.sentMessages.filter(msg => msg.id !== action.payload);

                // Remove from conversations
                state.conversations.forEach(conv => {
                    conv.messages = conv.messages.filter(msg => msg.id !== action.payload);
                });
                state.conversations = state.conversations.filter(conv => conv.messages.length > 0);
            })

            // Get Conversations
            .addCase(getConversations.fulfilled, (state, action) => {
                state.conversations = action.payload.data?.conversations || action.payload.data || [];
            })

            // Get Conversation with User
            .addCase(getConversationWithUser.fulfilled, (state, action) => {
                const conversation = action.payload.data;
                if (conversation) {
                    // Update or add the conversation
                    const index = state.conversations.findIndex(c => c.userId === conversation.userId);
                    if (index >= 0) {
                        state.conversations[index] = conversation;
                    } else {
                        state.conversations.push(conversation);
                    }
                }
            });
    }
});

export const {
    clearUserMessagesError,
    setSelectedConversation,
    clearSelectedConversation,
    addNewMessage,
    clearUserMessages
} = userMessagesSlice.actions;

export default userMessagesSlice.reducer;