const { supabase } = require('../../config/supabase');

const getStats = async (req, res, next) => {
  try {
    // 1. Run database-optimized counts (O(1) head count) in parallel
    const [
      { count: totalUsers, error: usersError },
      { count: totalCars, error: carsError },
      { count: pendingCarApprovals, error: pendingError }
    ] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact', head: true }),
      supabase.from('vehicles').select('id', { count: 'exact', head: true }),
      supabase.from('vehicles').select('id', { count: 'exact', head: true }).eq('status', 'under_review')
    ]);

    if (usersError) throw usersError;
    if (carsError) throw carsError;
    if (pendingError) throw pendingError;

    // 2. Fetch only required fields from bookings to compute platform financials and trend charts
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('status, total_price, created_at, start_date');

    if (bookingsError) throw bookingsError;

    const pendingDocumentVerification = pendingCarApprovals || 0;
    const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
    
    const totalRevenue = bookings
      .filter(b => b.status === 'completed' || b.status === 'confirmed' || b.status === 'active')
      .reduce((sum, b) => sum + Number(b.total_price || 0), 0);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = {};

    bookings.forEach(b => {
      const dateStr = b.created_at || b.start_date;
      if (!dateStr) return;
      const date = new Date(dateStr);
      const monthName = months[date.getMonth()];
      if (!monthlyData[monthName]) {
        monthlyData[monthName] = { bookings: 0, revenue: 0 };
      }
      monthlyData[monthName].bookings += 1;
      if (b.status !== 'cancelled') {
        monthlyData[monthName].revenue += Number(b.total_price || 0);
      }
    });

    const bookingTrends = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      bookings: data.bookings,
      revenue: data.revenue
    }));

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers: totalUsers || 0,
          totalCars: totalCars || 0,
          pendingCarApprovals: pendingCarApprovals || 0,
          pendingDocumentVerification,
          activeBookings,
          completedBookings,
          cancelledBookings,
          totalRevenue,
        },
        bookingTrends: bookingTrends.length > 0 ? bookingTrends : [
          { month: 'Jun', bookings: activeBookings + completedBookings, revenue: totalRevenue },
        ],
        userGrowth: [
          { month: 'Jun', users: totalUsers || 0 }
        ],
        carRegistration: [
          { month: 'Jun', cars: totalCars || 0 }
        ]
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats
};
