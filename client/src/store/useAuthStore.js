import { create } from 'zustand';
import { authApi } from '../services/authApi';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (credentials) => {
    console.log('🔐 Sending login request:', credentials);
    const { data } = await authApi.login(credentials);
    console.log('✅ Login response:', data);
    
    const token = data.token || data.access_token;
    
    if (!token) {
      console.error('❌ No token in response:', data);
      throw new Error('No token received from server');
    }
    
    // ✅ Set default role if null
    const user = {
      ...data.user,
      role: data.user.role || 'admin'
    };
    
    localStorage.setItem('token', token);
    set({ 
      token: token, 
      user: user, 
      isAuthenticated: true 
    });
    
    console.log('✅ Store updated:', get());
    return data;
  },

  register: async (userData) => {
    const { data } = await authApi.register(userData);
    return data;
  },

  fetchUser: async () => {
    try {
      const { data } = await authApi.me();
      set({ user: data, isAuthenticated: true });
    } catch {
      set({ user: null, token: null, isAuthenticated: false });
      localStorage.removeItem('token');
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {}
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));