import api from "./api";

export const reportApi = {
  // Dashboard statistics
  getDashboard: () => api.get("/reports/dashboard"),

  // Campaign report
  getCampaignReport: (id) =>
    api.get(`/reports/campaigns/${id}`),
};