import api from './api';

export const settingsService = {
  getSettings: async () => {
    return await api.get('/settings');
  },

  updateProfile: async (data) => {
    return await api.put('/settings/profile', data);
  },

  changePassword: async (data) => {
    return await api.put('/settings/password', data);
  }
};
