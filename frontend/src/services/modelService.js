import api from './api';

export const modelService = {
  generateThreeStatement: async (projectId, data = {}) => {
    return await api.post(`/projects/${projectId}/models/three-statement`, data);
  },

  getProjectModels: async (projectId) => {
    return await api.get(`/projects/${projectId}/models`);
  },

  getModelById: async (modelId) => {
    return await api.get(`/models/detail/${modelId}`);
  },

  getAssumptions: async (projectId, scenario = 'base') => {
    return await api.get(`/projects/${projectId}/models/assumptions`, {
      params: { scenario }
    });
  },

  updateAssumptions: async (projectId, data) => {
    return await api.put(`/projects/${projectId}/models/assumptions`, data);
  },

  generateDCF: async (projectId, data = {}) => {
    return await api.post(`/projects/${projectId}/models/dcf`, data);
  },

  getDCF: async (projectId, scenario = 'base') => {
    return await api.get(`/projects/${projectId}/models/dcf`, {
      params: { scenario }
    });
  }
};
