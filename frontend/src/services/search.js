import api from './api';

export const globalSearch = async (q) => {
  const response = await api.get('/dashboard/search', { params: { q } });
  return response.data;
};

export const getAuditLogs = async (params = {}) => {
  const response = await api.get('/dashboard/audit-logs', { params });
  return response.data;
};
