import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Store token in memory
let authToken = null;
let currentUser = null;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  console.log('Making request to:', config.url);
  console.log('Auth token:', authToken);
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
    console.log('Authorization header set');
  } else {
    console.log('No auth token available!');
  }
  return config;
});

export const setAuthData = (token, user) => {
  console.log('Setting auth token:', token);
  console.log('Setting user:', user);
  authToken = token;
  currentUser = user;
};

export const getAuthData = () => {
  return { token: authToken, user: currentUser };
};

export const clearAuthData = () => {
  authToken = null;
  currentUser = null;
};

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
};

export const userAPI = {
  getAllUsers: () => api.get('/users/'),
  getUser: (id) => api.get(`/users/${id}`),
  getOnlineUsers: () => api.get('/users/online'),
};

export const messageAPI = {
  sendMessage: (data) => api.post('/messages/send', data),
  getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
  getUnreadMessages: () => api.get('/messages/unread'),
  markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
};

export default api;