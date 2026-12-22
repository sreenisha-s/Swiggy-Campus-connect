import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('scc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  demoLogin: (data = {}) => api.post('/auth/demo-login', data),
  getMe: () => api.get('/auth/me'),
};

export const studentApi = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data) => api.put('/students/profile', data),
  getDashboard: () => api.get('/students/dashboard'),
};

export const foodApi = {
  discover: (params) => api.get('/food/discover', { params }),
  restaurants: (params) => api.get('/food/restaurants', { params }),
  getById: (itemId) => api.get(`/food/${itemId}`),
};

export const groupApi = {
  list: (params) => api.get('/groups', { params }),
  create: (data) => api.post('/groups', data),
  getByCode: (code) => api.get(`/groups/${code}`),
  join: (code) => api.post(`/groups/${code}/join`),
  addItem: (code, data) => api.post(`/groups/${code}/items`, data),
  removeItem: (code, itemSubId) => api.delete(`/groups/${code}/items/${itemSubId}`),
  updateStatus: (code, status) => api.patch(`/groups/${code}/status`, { status }),
  updateSplit: (code, splitMode) => api.patch(`/groups/${code}/split`, { splitMode }),
};

export const lunchApi = {
  list: (params) => api.get('/lunch-slots', { params }),
  create: (data) => api.post('/lunch-slots', data),
  join: (slotId) => api.post(`/lunch-slots/${slotId}/join`),
};

export const aiApi = {
  chat: (message) => api.post('/ai/chat', { message }),
};

export const mcpApi = {
  status: () => api.get('/mcp/status'),
  startAuth: () => api.post('/mcp/auth/start'),
  disconnect: () => api.post('/mcp/disconnect'),
};

export const orderApi = {
  getOffers: () => api.get('/orders/offers'),
  placeQuick: (data) => api.post('/orders/quick', data),
};

export default api;
