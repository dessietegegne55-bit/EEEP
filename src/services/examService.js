// eeep-frontend/src/services/examService.js
// COMPLETE CAMELCASE VERSION

import api from './api';

const examService = {
  // Get all exams (camelCase response)
  getExams: async (params) => {
    const response = await api.get('/exams', { params });
    return response.data;
  },

  // Get student exams (camelCase)
  getStudentExams: async (params) => {
    const response = await api.get('/exams/student', { params });
    return response.data;
  },

  // Get teacher exams (camelCase)
  getTeacherExams: async (params) => {
    const response = await api.get('/exams/teacher', { params });
    return response.data;
  },

  // Get past exams (camelCase)
  getPastExams: async (params) => {
    const response = await api.get('/exams/past', { params });
    return response.data;
  },

  // Get model exams (camelCase)
  getModelExams: async (params) => {
    const response = await api.get('/exams/model', { params });
    return response.data;
  },

  // Get quizzes (camelCase)
  getQuizzes: async (params) => {
    const response = await api.get('/exams/quiz', { params });
    return response.data;
  },

  // Get exam by ID (camelCase response - totalMarks, passingMarks, etc.)
  getExamById: async (id) => {
    const response = await api.get(`/exams/${id}`);
    return response.data;
  },

  // Get exam questions (camelCase - questionText, questionType, correctAnswer)
  getExamQuestions: async (examId) => {
    const response = await api.get(`/exams/${examId}/questions`);
    return response.data;
  },

  // Create exam (camelCase data)
  createExam: async (examData) => {
    const response = await api.post('/exams', examData);
    return response.data;
  },

  // Update exam (camelCase data)
  updateExam: async (id, examData) => {
    const response = await api.put(`/exams/${id}`, examData);
    return response.data;
  },

  // Delete exam
  deleteExam: async (id) => {
    const response = await api.delete(`/exams/${id}`);
    return response.data;
  },

  // Publish exam
  publishExam: async (id) => {
    const response = await api.put(`/exams/${id}/publish`);
    return response.data;
  },

  // Archive exam
  archiveExam: async (id) => {
    const response = await api.put(`/exams/${id}/archive`);
    return response.data;
  },

  // Start exam (camelCase)
  startExam: async (examId) => {
    const response = await api.post(`/exams/${examId}/start`);
    return response.data;
  },

  // Submit exam (camelCase answers)
  submitExam: async (attemptId, answers) => {
    const response = await api.post(`/exams/attempts/${attemptId}/submit`, { answers });
    return response.data;
  },

  // Get exam result (camelCase - totalMarks, passingMarks, isPassed)
  getExamResult: async (attemptId) => {
    const response = await api.get(`/exams/attempts/${attemptId}/result`);
    return response.data;
  },

  // Get user attempts (camelCase)
  getUserAttempts: async () => {
    const response = await api.get('/exams/attempts');
    return response.data;
  },

  // Add questions to exam (camelCase - questionText, questionType, correctAnswer)
  addQuestions: async (examId, questions) => {
    const response = await api.post(`/exams/${examId}/questions`, { questions });
    return response.data;
  },

  // Update question (camelCase)
  updateQuestion: async (questionId, questionData) => {
    const response = await api.put(`/exams/questions/${questionId}`, questionData);
    return response.data;
  },

  // Delete question
  deleteQuestion: async (questionId) => {
    const response = await api.delete(`/exams/questions/${questionId}`);
    return response.data;
  }
};

export default examService;