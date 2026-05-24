import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gramsehat_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
};

export const patientAPI = {
  getAll: () => api.get('/patients'),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  sync: (patients) => api.post('/patients/sync', { patients }),
};

export const outbreakAPI = {
  check: (village) => api.get(`/outbreak/check/${encodeURIComponent(village)}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getHeatmap: () => api.get('/dashboard/heatmap'),
};

export default api;
