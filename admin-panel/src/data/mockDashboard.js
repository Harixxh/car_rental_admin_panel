export const mockDashboardData = {
  stats: {
    totalUsers: 1248,
    totalHosts: 342,
    totalCars: 890,
    pendingCarApprovals: 24,
    pendingDocumentVerification: 18,
    activeBookings: 142,
    completedBookings: 1820,
    cancelledBookings: 64,
    totalRevenue: 3845000,
    monthlyRevenue: 1240000
  },
  bookingTrends: [
    { month: 'Jan', bookings: 120, revenue: 380000 },
    { month: 'Feb', bookings: 145, revenue: 490000 },
    { month: 'Mar', bookings: 190, revenue: 620000 },
    { month: 'Apr', bookings: 175, revenue: 580000 },
    { month: 'May', bookings: 210, revenue: 740000 },
    { month: 'Jun', bookings: 260, revenue: 1035000 },
  ],
  userGrowth: [
    { month: 'Jan', users: 120 },
    { month: 'Feb', users: 145 },
    { month: 'Mar', users: 178 },
    { month: 'Apr', users: 201 },
    { month: 'May', users: 234 },
    { month: 'Jun', users: 267 },
  ],
  carRegistration: [
    { month: 'Jan', cars: 15 },
    { month: 'Feb', cars: 22 },
    { month: 'Mar', cars: 18 },
    { month: 'Apr', cars: 25 },
    { month: 'May', cars: 20 },
    { month: 'Jun', cars: 28 },
  ],
  recentActivities: [
    { id: 1, type: 'booking', message: 'New booking #BK-2026-0801 confirmed for Tata Nexon EV', time: '2 minutes ago' },
    { id: 2, type: 'document', message: 'RC document uploaded for vehicle MH-02-EV-4412', time: '15 minutes ago' },
    { id: 3, type: 'user', message: 'New customer registered: aarav.sharma@example.in', time: '1 hour ago' },
    { id: 4, type: 'approval', message: 'Vehicle approved: BMW M4 Competition', time: '2 hours ago' },
    { id: 5, type: 'payment', message: 'Payment received: ₹55,500 via UPI (Google Pay)', time: '3 hours ago' },
  ]
};
