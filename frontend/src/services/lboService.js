import api from './api';

export const lboService = {
  getLBO: async (projectId, scenario = 'base') => {
    return await api.get(`/projects/${projectId}/models/lbo?scenario=${scenario}`);
  },

  generateLBO: async (projectId, params = {}) => {
    return await api.post(`/projects/${projectId}/models/lbo`, params);
  }
};
