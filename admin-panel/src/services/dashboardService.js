import api from './api';

const dashboardService = {
  getDashboardStats: async (options = {}) => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      return {
        data: {
          stats: {
            totalUsers: 0,
            totalCars: 0,
            pendingCarApprovals: 0,
            pendingDocumentVerification: 0,
            activeBookings: 0,
            completedBookings: 0,
            cancelledBookings: 0,
            totalRevenue: 0,
          },
          bookingTrends: [],
          userGrowth: [],
          carRegistration: []
        }
      };
    }
  },

  getRecentActivities: async (options = {}) => {
    try {
      // Request only the 6 newest cars to minimize data payload sizes
      const response = await api.get('/vehicles?admin=true&limit=6&sort=newest');
      const list = response?.data?.data || response?.data || [];
      return { data: Array.isArray(list) ? list : [] };
    } catch (error) {
      console.error('Error getting recent activities:', error);
      return { data: [] };
    }
  }
};

export default dashboardService;
