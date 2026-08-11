import api from './api';

const normalizeBooking = (booking) => {
  if (!booking || typeof booking !== 'object') return booking;

  const brandName = booking.vehicle?.brand || '';
  const modelName = booking.vehicle?.model || '';
  const vehicleTitle = `${brandName} ${modelName}`.trim() || 'Vehicle';

  return {
    ...booking,
    id: booking.id,
    booking_code: booking.id,
    customer_name: booking.renter?.full_name || 'Renter User',
    user: booking.renter?.full_name || 'Renter User',
    car_name: vehicleTitle,
    car: vehicleTitle,
    reg_number: booking.vehicle?.registration_number || booking.vehicle?.rc_number || '—',
    owner_name: booking.vehicle?.owner?.full_name || 'Verified Host',
    owner: booking.vehicle?.owner?.full_name || 'Verified Host',
    pickup_location: booking.vehicle?.pickup_location || booking.vehicle?.city || 'India',
    amount: booking.total_price || 0,
    total_amount: booking.total_price || 0,
    payment_status: booking.payment_status || 'unpaid',
    status: booking.status || 'pending',
    booking_status: booking.status || 'pending',
    start_date: booking.start_date,
    end_date: booking.end_date,
  };
};

const bookingService = {
  getAllBookings: async (options = {}) => {
    const { params = {}, forceRefresh = false } = options;
    const response = await api.getCached('/bookings', { params, forceRefresh, ttlMs: 15000 });
    const payload = response?.data?.data || response?.data || [];
    const list = Array.isArray(payload) ? payload : [];
    return { data: list.map(normalizeBooking) };
  },

  getMyBookings: async (options = {}) => {
    const { forceRefresh = false } = options;
    const response = await api.getCached('/bookings/my-bookings', { forceRefresh, ttlMs: 15000 });
    const payload = response?.data?.data || response?.data || [];
    const list = Array.isArray(payload) ? payload : [];
    return { data: list.map(normalizeBooking) };
  },

  getBookingById: async (id, options = {}) => {
    const response = await api.getCached(`/bookings/${id}`, { ttlMs: 30000 });
    const payload = response?.data?.data || response?.data;
    return { data: payload ? normalizeBooking(payload) : null };
  },

  createBooking: async (bookingData) => {
    api.clearCache('/bookings');
    const response = await api.post('/bookings', bookingData);
    const payload = response.data?.data || response.data;
    return { success: true, data: normalizeBooking(payload), message: 'Booking created successfully' };
  },

  updateBooking: async (id, bookingData) => {
    api.clearCache('/bookings');
    const response = await api.put(`/bookings/${id}`, bookingData);
    const payload = response.data?.data || response.data;
    return { success: true, data: normalizeBooking(payload), message: 'Booking updated successfully' };
  },

  confirmBooking: async (id) => {
    api.clearCache('/bookings');
    const response = await api.patch(`/bookings/${id}/confirm`);
    return { success: true, message: 'Booking confirmed successfully', data: response.data };
  },

  cancelBooking: async (id, reason = '') => {
    api.clearCache('/bookings');
    const response = await api.patch(`/bookings/${id}/cancel`, { reason });
    return { success: true, message: 'Booking cancelled successfully', data: response.data };
  }
};

export default bookingService;
