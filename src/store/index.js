// eeep-frontend/src/store/index.js
// COMPLETE CAMELCASE VERSION - ENHANCED

import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// Import all reducers
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import examReducer from './slices/examSlice';
import materialReducer from './slices/materialSlice';
import dashboardReducer from './slices/dashboardSlice';
import progressReducer from './slices/progressSlice';
import notificationReducer from './slices/notificationSlice';
import schoolReducer from './slices/schoolSlice';
import contactMessagesReducer from './slices/contactMessagesSlice';
import userMessagesReducer from './slices/userMessagesSlice';

const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['user', 'token', 'isAuthenticated'],
  blacklist: ['loading', 'error', 'forcePasswordChange']
};

const progressPersistConfig = {
  key: 'progress',
  storage,
  whitelist: ['overallProgress', 'subjectProgress'],
  blacklist: ['loading', 'error']
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedProgressReducer = persistReducer(progressPersistConfig, progressReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    progress: persistedProgressReducer,
    users: userReducer,
    exams: examReducer,
    materials: materialReducer,
    dashboard: dashboardReducer,
    notifications: notificationReducer,
    school: schoolReducer,
    contactMessages: contactMessagesReducer,
    userMessages: userMessagesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        ignoredActionPaths: ['payload.timestamp', 'meta.arg'],
        ignoredPaths: ['auth.user']
      },
      immutableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

export const getRootState = (state) => state;
export const getAppDispatch = () => store.dispatch;

export const clearStore = () => {
  store.dispatch({ type: 'RESET_APP' });
  persistor.purge();
};

export const getAuthState = () => store.getState().auth;
export const getCurrentUser = () => store.getState().auth.user;
export const isAuthenticated = () => store.getState().auth.isAuthenticated;
export const getUserRole = () => store.getState().auth.user?.role || null;

export default store;