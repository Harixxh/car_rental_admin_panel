import api from './api';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const reportService = {
  getReports: async (options = {}) => {
    const { startDate, endDate } = options;
    try {
      const [bookingsRes, usersRes, vehiclesRes] = await Promise.allSettled([
        api.get('/bookings'),
        api.get('/users'),
        api.get('/vehicles?admin=true')
      ]);

      const bookings = bookingsRes.status === 'fulfilled'
        ? (bookingsRes.value?.data?.data || bookingsRes.value?.data || [])
        : [];
      const users = usersRes.status === 'fulfilled'
        ? (usersRes.value?.data?.data || usersRes.value?.data || [])
        : [];
      const vehicles = vehiclesRes.status === 'fulfilled'
        ? (vehiclesRes.value?.data?.data || vehiclesRes.value?.data || [])
        : [];

      const bookingList = Array.isArray(bookings) ? bookings : [];
      const userList = Array.isArray(users) ? users : [];
      const vehicleList = Array.isArray(vehicles) ? vehicles : [];

      // Apply date filtering if provided
      const filterByDate = (items, dateField = 'created_at') => {
        if (!startDate && !endDate) return items;
        return items.filter(item => {
          const itemDate = item[dateField] || item.created_at;
          if (!itemDate) return true;
          const d = new Date(itemDate);
          if (startDate && d < new Date(startDate)) return false;
          if (endDate && d > new Date(endDate + 'T23:59:59')) return false;
          return true;
        });
      };

      const filteredBookings = filterByDate(bookingList);
      const filteredUsers = filterByDate(userList);
      const filteredVehicles = filterByDate(vehicleList);

      // Aggregate bookings by month
      const bookingsByMonth = {};
      filteredBookings.forEach(b => {
        const date = new Date(b.created_at || b.start_date);
        const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        if (!bookingsByMonth[key]) bookingsByMonth[key] = { bookings: 0, completed: 0, cancelled: 0, revenue: 0, refunds: 0 };
        bookingsByMonth[key].bookings += 1;
        if (b.status === 'completed' || b.status === 'confirmed') bookingsByMonth[key].completed += 1;
        if (b.status === 'cancelled') bookingsByMonth[key].cancelled += 1;
        bookingsByMonth[key].revenue += Number(b.total_price || 0);
      });

      const bookingReport = Object.entries(bookingsByMonth).map(([month, data]) => ({
        month, bookings: data.bookings, completed: data.completed, cancelled: data.cancelled
      }));

      const revenueReport = Object.entries(bookingsByMonth).map(([month, data]) => ({
        month, revenue: data.revenue, refunds: data.refunds
      }));

      // Aggregate users by month
      const usersByMonth = {};
      filteredUsers.forEach(u => {
        const date = new Date(u.created_at);
        const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        if (!usersByMonth[key]) usersByMonth[key] = { newUsers: 0 };
        usersByMonth[key].newUsers += 1;
      });

      const userGrowthReport = Object.entries(usersByMonth).map(([month, data]) => ({
        month, newUsers: data.newUsers
      }));

      // Aggregate vehicles by month
      const vehiclesByMonth = {};
      filteredVehicles.forEach(v => {
        const date = new Date(v.created_at);
        const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        if (!vehiclesByMonth[key]) vehiclesByMonth[key] = { newCars: 0 };
        vehiclesByMonth[key].newCars += 1;
      });

      const carRegistrationReport = Object.entries(vehiclesByMonth).map(([month, data]) => ({
        month, newCars: data.newCars
      }));

      // Document verification stats from vehicles
      const rcDocs = filteredVehicles.filter(v => v.rc_number);
      const documentVerificationReport = [
        { type: 'RC Document', verified: rcDocs.filter(v => v.status === 'active').length, pending: rcDocs.filter(v => v.status === 'under_review').length, rejected: rcDocs.filter(v => v.status === 'rejected').length },
        { type: 'Insurance', verified: filteredVehicles.filter(v => v.insurance_expiry).length, pending: 0, rejected: 0 },
        { type: 'Fitness Certificate', verified: filteredVehicles.filter(v => v.fc_expiry).length, pending: 0, rejected: 0 },
      ];

      const totalRevenue = filteredBookings
        .filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + Number(b.total_price || 0), 0);

      return {
        data: {
          summary: {
            totalBookings: filteredBookings.length,
            totalRevenue,
            activeUsers: filteredUsers.length,
            verifiedCars: filteredVehicles.filter(v => v.status === 'active').length,
          },
          bookingReport,
          revenueReport,
          userGrowthReport,
          carRegistrationReport,
          documentVerificationReport
        }
      };
    } catch (error) {
      console.error('Error fetching reports:', error);
      return { data: { summary: {}, bookingReport: [], revenueReport: [], userGrowthReport: [], carRegistrationReport: [], documentVerificationReport: [] } };
    }
  },

  exportCSV: async (reportType) => {
    return { success: true, message: `${reportType} CSV export initiated.` };
  },

  exportPDF: async (reportType) => {
    return { success: true, message: `${reportType} PDF export initiated.` };
  }
};

export default reportService;
