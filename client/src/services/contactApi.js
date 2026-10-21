import api from './api';

export const contactApi = {
  // Get all contacts with pagination, search, filter
  getContacts: (params) => api.get('/contacts', { params }),
  
  // Get single contact
  getContact: (id) => api.get(`/contacts/${id}`),
  
  // Create contact
  createContact: (data) => api.post('/contacts', data),
  
  // Update contact
  updateContact: (id, data) => api.put(`/contacts/${id}`, data),
  
  // Delete contact
  deleteContact: (id) => api.delete(`/contacts/${id}`),
  
  // Import contacts (CSV/Excel)
  importContacts: (formData) => 
    api.post('/contact-imports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  

  // Get import history
  getImportHistory: () => api.get('/contact-imports'),

  getImports: () => api.get('/contact-imports'),
  
  // Get import status
  getImportStatus: (id) => api.get(`/contact-imports/${id}`),
  
  // Delete import
  deleteImport: (id) => api.delete(`/contact-imports/${id}`),
};