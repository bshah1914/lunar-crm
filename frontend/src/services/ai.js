import api from './api';

export const scoreLead = async (id) => {
  const response = await api.post('/ai/score-lead', { lead_id: id });
  return response.data;
};

export const scoreAllLeads = async () => {
  const response = await api.post('/ai/score-all-leads');
  return response.data;
};

export const analyzeLead = async (id) => {
  const response = await api.post(`/ai/analyze-lead/${id}`);
  return response.data;
};

export const generateEmail = async (data) => {
  const response = await api.post('/ai/generate-email', data);
  return response.data;
};

export const getInsights = async () => {
  const response = await api.get('/ai/insights');
  return response.data;
};

export const getRecommendations = async () => {
  const response = await api.get('/ai/recommendations');
  return response.data;
};
