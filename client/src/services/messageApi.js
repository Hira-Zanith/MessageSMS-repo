import api from "./api";


export const messageApi = {
  // Get all messages
  getMessages: (params) => api.get("/messages", { params }),

  // Get single message
  getMessage: (id) => api.get(`/messages/${id}`),

  // Retry failed message
  retryMessage: (id) => api.post(`/messages/${id}/retry`),

  // Cancel message
  cancelMessage: (id) => api.post(`/messages/${id}/cancel`),
};