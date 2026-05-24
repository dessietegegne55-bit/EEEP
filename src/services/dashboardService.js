// eeep-frontend/src/services/dashboardService.js
// COMPLETE CAMELCASE VERSION

import api from './api';

const dashboardService = {
    // Get student dashboard (camelCase response)
    getStudentDashboard: async () => {
        const response = await api.get('/dashboard/student');
        return response.data;
    },

    // Get teacher dashboard (camelCase response)
    getTeacherDashboard: async () => {
        const response = await api.get('/dashboard/teacher');
        return response.data;
    },

    // Get school dashboard (camelCase response)
    getSchoolDashboard: async () => {
        const response = await api.get('/dashboard/school');
        return response.data;
    },

    // Get admin dashboard (camelCase response)
    getAdminDashboard: async () => {
        const response = await api.get('/dashboard/admin');
        return response.data;
    }
};

export default dashboardService;