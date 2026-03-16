import api from './api';

export const getStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const getRevenueChart = async () => {
  const response = await api.get('/dashboard/revenue-chart');
  return response.data;
};

export const getPipelineChart = async () => {
  const response = await api.get('/dashboard/pipeline-chart');
  return response.data;
};
