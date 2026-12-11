import api from './api';

export const modelDirectoryService = {
  getGlobalModels: async (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const query = new URLSearchParams(cleaned).toString();
    return await api.get(`/models${query ? `?${query}` : ''}`);
  }
};
