export const mockReportsData = {
  summary: {
    totalBookings: 1100,
    totalRevenue: 3845000,
    activeUsers: 1234,
    verifiedCars: 890
  },
  bookingReport: [
    { month: 'Jan', bookings: 120, completed: 112, cancelled: 8 },
    { month: 'Feb', bookings: 145, completed: 135, cancelled: 10 },
    { month: 'Mar', bookings: 190, completed: 178, cancelled: 12 },
    { month: 'Apr', bookings: 175, completed: 165, cancelled: 10 },
    { month: 'May', bookings: 210, completed: 198, cancelled: 12 },
    { month: 'Jun', bookings: 260, completed: 246, cancelled: 14 },
  ],
  revenueReport: [
    { month: 'Jan', revenue: 380000, refunds: 12000 },
    { month: 'Feb', revenue: 490000, refunds: 18000 },
    { month: 'Mar', revenue: 620000, refunds: 24000 },
    { month: 'Apr', revenue: 580000, refunds: 15000 },
    { month: 'May', revenue: 740000, refunds: 32000 },
    { month: 'Jun', revenue: 1035000, refunds: 45000 },
  ],
  userGrowthReport: [
    { month: 'Jan', newUsers: 120 },
    { month: 'Feb', newUsers: 145 },
    { month: 'Mar', newUsers: 178 },
    { month: 'Apr', newUsers: 201 },
    { month: 'May', newUsers: 234 },
    { month: 'Jun', newUsers: 267 },
  ],
  carRegistrationReport: [
    { month: 'Jan', newCars: 15 },
    { month: 'Feb', newCars: 22 },
    { month: 'Mar', newCars: 18 },
    { month: 'Apr', newCars: 25 },
    { month: 'May', newCars: 20 },
    { month: 'Jun', newCars: 28 },
  ],
  documentVerificationReport: [
    { type: 'RC', verified: 420, pending: 15, rejected: 12 },
    { type: 'Insurance', verified: 395, pending: 22, rejected: 18 },
    { type: 'FC', verified: 310, pending: 8, rejected: 14 },
    { type: 'PUC', verified: 450, pending: 10, rejected: 5 },
    { type: 'Permit', verified: 280, pending: 14, rejected: 6 },
  ]
};
