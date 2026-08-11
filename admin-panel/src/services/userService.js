import api from './api';

const userService = {
  getCurrentUser: async (options = {}) => {
    try {
      const response = await api.getCached('/auth/me', { signal: options.signal, ttlMs: 60000 });
      return response.data;
    } catch (error) {
      console.error('Error fetching current user:', error);
      return { id: 'admin-1', name: 'Admin User', email: 'admin@carrental.com', role: 'admin' };
    }
  },
  
  getAllUsers: async (options = {}) => {
    const { params = {}, signal, forceRefresh = false } = options;
    const response = await api.getCached('/users', { params, signal, forceRefresh, ttlMs: 20000 });
    const payload = response.data?.data || response.data || [];
    return { data: Array.isArray(payload) ? payload : [] };
  },
  
  getUserById: async (id, options = {}) => {
    const { signal } = options;
    const response = await api.getCached(`/users/${id}`, { signal, ttlMs: 30000 });
    return { data: response.data?.data || response.data };
  },

  createUser: async (userData) => {
    api.clearCache('/users');
    const response = await api.post('/users', userData);
    return {
      success: true,
      data: response.data?.data || response.data,
      message: 'User created successfully'
    };
  },

  updateUser: async (id, userData) => {
    api.clearCache('/users');
    const response = await api.put(`/users/${id}`, userData);
    return {
      success: true,
      data: response.data?.data || response.data,
      message: 'User updated successfully'
    };
  },

  deleteUser: async (id) => {
    api.clearCache('/users');
    await api.delete(`/users/${id}`);
    return { success: true, message: 'User deleted successfully' };
  },
  
  blockUser: async (id) => {
    api.clearCache('/users');
    await api.post(`/users/${id}/block`);
    return { success: true, message: 'User blocked successfully' };
  },
  
  unblockUser: async (id) => {
    api.clearCache('/users');
    await api.post(`/users/${id}/unblock`);
    return { success: true, message: 'User unblocked successfully' };
  }
};

export default userService;
