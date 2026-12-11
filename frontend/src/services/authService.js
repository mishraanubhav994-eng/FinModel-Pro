import api from './api';

export const authService = {
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },
  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },
  getMe: async () => {
    return await api.get('/auth/me');
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('finmodel_token');
      localStorage.removeItem('finmodel_user');
    }
  }
};
