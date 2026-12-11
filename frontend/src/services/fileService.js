import api from './api';

export const fileService = {
  uploadFile: async (projectId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return await api.post(`/projects/${projectId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  getProjectFiles: async (projectId) => {
    return await api.get(`/projects/${projectId}/files`);
  },

  getFilePreview: async (fileId) => {
    return await api.get(`/files/preview/${fileId}`);
  },

  deleteFile: async (fileId) => {
    return await api.delete(`/files/${fileId}`);
  },

  saveMappings: async (projectId, fileId, mappings) => {
    return await api.post(`/projects/${projectId}/mappings`, { fileId, mappings });
  },

  getProjectFinancials: async (projectId) => {
    return await api.get(`/projects/${projectId}/financials`);
  },

  approveFinancials: async (projectId, fileId) => {
    return await api.post(`/projects/${projectId}/financials/approve`, { fileId });
  }
};
