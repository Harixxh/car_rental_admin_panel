import api from './api';

const authService = {
  sendOtp: async (phone) => {
    const response = await api.post('/auth/send-otp', { phoneNumber: phone });
    return response.data;
  },
  
  loginWithEmail: async (email, password) => {
    try {
      console.log('Attempting backend login with:', email);
      const response = await api.post('/auth/login', { email, password });
      console.log('Backend login response:', response.data);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        console.log('Token saved from backend');
      }
      return response.data;
    } catch (error) {
      console.error('Backend login failed:', error?.response?.status, error?.response?.data, error.message);
      // Fallback for development/demo credentials
      if (email === 'admin@carrental.com' && password === 'Admin@123') {
        console.log('Using demo token fallback');
        const demoToken = 'demo-admin-token-' + Date.now();
        localStorage.setItem('token', demoToken);
        return { token: demoToken, user: { email, name: 'Admin User', role: 'admin' } };
      }
      throw error;
    }
  },

  verifyOtp: async (phone, otp) => {
    const response = await api.post('/auth/verify-otp', { phoneNumber: phone, otp });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  completeProfile: async (profileData) => {
    const response = await api.post('/auth/complete-profile', profileData);
    return response.data;
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
  },
  
  getToken: () => {
    return localStorage.getItem('token');
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export default authService;
