import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('interview_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle unauthorized / 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
      // Clear token and redirect to login if session expired
      localStorage.removeItem('interview_token');
      localStorage.removeItem('interview_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

export const resumeApi = {
  uploadResume: (formDataOrData, isFile = false) => {
    if (isFile) {
      return api.post('/resume/upload', formDataOrData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return api.post('/resume/upload', formDataOrData);
  },
  getResume: () => api.get('/resume')
};

export const jobApi = {
  analyzeJob: (data) => api.post('/jobs/analyze', data),
  getJobs: () => api.get('/jobs'),
  getJobById: (id) => api.get(`/jobs/${id}`)
};

export const interviewApi = {
  createInterview: (data) => api.post('/interviews/create', data),
  startInterview: (id) => api.post(`/interviews/${id}/start`),
  submitAnswer: (id, transcript) => api.post(`/interviews/${id}/answer`, { transcript }),
  finishInterview: (id) => api.post(`/interviews/${id}/finish`),
  getInterview: (id) => api.get(`/interviews/${id}`),
  getResults: (id) => api.get(`/interviews/${id}/results`),
  getHistory: () => api.get('/interviews/history'),
  getDashboard: () => api.get('/dashboard')
};

export default api;
