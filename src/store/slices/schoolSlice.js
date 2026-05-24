// eeep-frontend/src/store/slices/schoolSlice.js

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
    schoolData: null,
    studentLists: [],
    examAssignments: [],
    loading: false,
    error: null
};

export const getSchoolProfile = createAsyncThunk(
    'school/getSchoolProfile',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/school/profile');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch school profile');
        }
    }
);

export const updateSchoolProfile = createAsyncThunk(
    'school/updateSchoolProfile',
    async (profileData, { rejectWithValue }) => {
        try {
            const response = await api.put('/school/profile', profileData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error?.message || 'Failed to update school profile');
        }
    }
);

const schoolSlice = createSlice({
    name: 'school',
    initialState,
    reducers: {
        clearSchoolData: (state) => {
            state.schoolData = null;
            state.studentLists = [];
            state.examAssignments = [];
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getSchoolProfile.fulfilled, (state, action) => {
                state.schoolData = action.payload.data;
            })
            .addCase(updateSchoolProfile.fulfilled, (state, action) => {
                state.schoolData = action.payload.data;
            });
    }
});

export const { clearSchoolData } = schoolSlice.actions;
export default schoolSlice.reducer;