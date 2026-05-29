import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

// Request interceptor – attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor – handle 401
api.interceptors.response.use(
  res => res,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Transcript API helpers ───────────────────────────────────────────────────
export const transcriptAPI = {
  // Upload audio file for transcription
  uploadFile: (formData, onProgress) =>
    api.post('/transcripts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
    }),

  // Save a live-recorded transcript
  saveLive: (data) => api.post('/transcripts/live', data),

  // Get all transcripts for current user
  getAll: (params) => api.get('/transcripts', { params }),

  // Get single transcript
  getOne: (id) => api.get(`/transcripts/${id}`),

  // Update (edit) a transcript
  update: (id, data) => api.put(`/transcripts/${id}`, data),

  // Delete a transcript
  delete: (id) => api.delete(`/transcripts/${id}`),

  // Generate AI summary via backend
  summarize: (id) => api.post(`/transcripts/${id}/summarize`),

  // Download transcript
  download: (id, format) => api.get(`/transcripts/${id}/download`, {
    params: { format },
    responseType: 'blob',
  }),
};

// ─── Auth API helpers ─────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};
