import api from './api';

const paymentService = {
  getAllPayments: async (options = {}) => {
    const { params = {}, forceRefresh = false } = options;
    try {
      const response = await api.getCached('/bookings', { params, forceRefresh, ttlMs: 15000 });
      const payload = response?.data?.data || response?.data || [];
      const list = Array.isArray(payload) ? payload : [];
      return {
        data: list.map((booking, index) => ({
          id: booking.id || `txn-${index + 1}`,
          transaction_id: booking.id || `txn-${index + 1}`,
          customer_name: booking.renter?.full_name || 'Renter User',
          booking_id: booking.id,
          amount: booking.total_price || 0,
          payment_status: booking.payment_status || 'unpaid',
          payment_method: booking.payment_method || 'Online',
          created_at: booking.created_at || new Date().toISOString(),
          status: booking.payment_status || 'unpaid',
        }))
      };
    } catch (error) {
      console.error('Error fetching payments ledger:', error);
      return { data: [] };
    }
  },

  getRevenueStats: async (options = {}) => {
    try {
      const response = await api.getCached('/bookings', { ttlMs: 30000 });
      const payload = response?.data?.data || response?.data || [];
      const list = Array.isArray(payload) ? payload : [];
      
      const totalRevenue = list
        .filter(b => b.payment_status === 'paid' || b.status === 'completed' || b.status === 'confirmed')
        .reduce((sum, booking) => sum + Number(booking.total_price || 0), 0);

      const refunds = list
        .filter(b => b.payment_status === 'refunded')
        .reduce((sum, booking) => sum + Number(booking.refund_amount || 0), 0);

      return {
        data: {
          totalRevenue,
          todayRevenue: 0,
          monthlyRevenue: totalRevenue,
          pendingPayments: list.filter(b => b.payment_status === 'unpaid').reduce((sum, b) => sum + Number(b.total_price || 0), 0),
          refunds,
        }
      };
    } catch (error) {
      console.error('Error fetching revenue stats:', error);
      return {
        data: { totalRevenue: 0, todayRevenue: 0, monthlyRevenue: 0, pendingPayments: 0, refunds: 0 }
      };
    }
  }
};

export default paymentService;
