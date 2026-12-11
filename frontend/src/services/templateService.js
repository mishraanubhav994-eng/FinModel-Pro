import api from './api';

export const templateService = {
  getTemplates: async () => {
    return await api.get('/templates');
  },

  createProjectFromTemplate: async (data) => {
    return await api.post('/templates/apply', data);
  }
};
