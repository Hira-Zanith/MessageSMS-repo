import api from './api';

export const campaignApi = {
  // Get all campaigns
  getCampaigns: (params) => api.get('/campaigns', { params }),
  
  // Get single campaign with messages
  getCampaign: (id) => api.get(`/campaigns/${id}`),
  
  // Create campaign
  createCampaign: (data) => api.post('/campaigns', data),
  
  // Update campaign
  updateCampaign: (id, data) => api.put(`/campaigns/${id}`, data),
  
  // Delete campaign
  deleteCampaign: (id) => api.delete(`/campaigns/${id}`),
  
  // ✅ កែ: Send campaign (ប្រើ route model binding)
  sendCampaign: (id) => api.post(`/campaigns/${id}/send`),
  
  // Get campaign statistics
  getCampaignStats: (id) => api.get(`/reports/campaigns/${id}`),
};