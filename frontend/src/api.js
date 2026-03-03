import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData) => api.post('/register', userData),
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
};

export const userAPI = {
  getUsers: () => api.get('/users'),
};

export const conversationAPI = {
  getConversations: () => api.get('/conversations'),
  createConversation: (userId) => api.post('/conversations', { user_id: userId }),
  getConversation: (conversationId) => api.get(`/conversations/${conversationId}`),
};

export const messageAPI = {
  getMessages: (conversationId) => api.get(`/messages/${conversationId}`),
  sendMessage: (messageData) => api.post('/messages', messageData),
};

export default api;
