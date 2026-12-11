import api from './api';
import axios from 'axios';

export const exportService = {
  getExportPreview: async (projectId, scenario = 'base') => {
    return await api.get(`/projects/${projectId}/models/export/preview?scenario=${scenario}`);
  },

  downloadWorkbook: async (projectId, scenario = 'base', projectName = 'Model') => {
    const token = localStorage.getItem('finmodel_token');
    const response = await axios.get(`/api/projects/${projectId}/models/export?scenario=${scenario}`, {
      responseType: 'blob',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanName = (projectName || 'Model').replace(/[^a-zA-Z0-9_-]/g, '_');
    link.setAttribute('download', `FinModelPro_${cleanName}_${scenario.toUpperCase()}_Financial_Model.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
    return true;
  },

  getProjectAuditLogs: async (projectId, params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const query = new URLSearchParams(cleaned).toString();
    return await api.get(`/projects/${projectId}/audit-logs${query ? `?${query}` : ''}`);
  },

  getGlobalAuditLogs: async (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const query = new URLSearchParams(cleaned).toString();
    return await api.get(`/audit${query ? `?${query}` : ''}`);
  },

  revertSnapshot: async (projectId, modelId) => {
    return await api.post(`/audit/projects/${projectId}/revert/${modelId}`);
  }
};
