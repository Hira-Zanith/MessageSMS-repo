import api from './api';

export const reportApi = {
  // Dashboard statistics
  getDashboardStats: () => api.get('/reports/dashboard'),
  
  // Sent messages report
  getSentMessages: (params) => api.get('/reports/messages/sent', { params }),
  
  // Failed messages report
  getFailedMessages: (params) => api.get('/reports/messages/failed', { params }),
  
  // Campaign-specific report
  getCampaignReport: (id) => api.get(`/reports/campaigns/${id}`),
};