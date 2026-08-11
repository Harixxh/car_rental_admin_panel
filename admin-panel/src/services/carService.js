import api from './api';

const normalizeVehicle = (vehicle) => {
  if (!vehicle || typeof vehicle !== 'object') return vehicle;

  const brandName = vehicle.brand || vehicle.make || '';
  const modelName = vehicle.model || '';
  const title = vehicle.name || `${brandName} ${modelName}`.trim() || 'Vehicle';
  const imageUrl = vehicle.image_url || vehicle.image || vehicle.images?.[0] || null;

  return {
    ...vehicle,
    id: vehicle.id,
    name: title,
    brand: vehicle.brand || vehicle.make || '',
    model: vehicle.model || '',
    registrationNumber: vehicle.registration_number || vehicle.rc_number || '',
    registration_number: vehicle.registration_number || vehicle.rc_number || '',
    pricePerDay: vehicle.price_per_day || 0,
    price_per_day: vehicle.price_per_day || 0,
    availability: vehicle.is_available ? 'available' : 'unavailable',
    availability_status: vehicle.is_available ? 'available' : 'unavailable',
    approval_status: vehicle.status === 'active' ? 'approved' : (vehicle.status === 'rejected' ? 'rejected' : 'pending'),
    approvalStatus: vehicle.status === 'active' ? 'approved' : (vehicle.status === 'rejected' ? 'rejected' : 'pending'),
    location: vehicle.pickup_location || vehicle.city || 'India',
    city: vehicle.city || vehicle.pickup_location || 'India',
    owner: vehicle.owner?.full_name || vehicle.owner_name || 'Verified Host',
    ownerName: vehicle.owner?.full_name || vehicle.owner_name || 'Verified Host',
    image: imageUrl,
    image_url: imageUrl,
    images: vehicle.images || [],
    fuelType: vehicle.fuel_type || 'Petrol',
    fuel_type: vehicle.fuel_type || 'Petrol',
    transmission: vehicle.transmission || 'Automatic',
    seats: vehicle.seats || 5,
    year: vehicle.manufacturing_year || 2024,
    manufacturing_year: vehicle.manufacturing_year || 2024,
    pickup_location: vehicle.pickup_location || vehicle.city || 'India',
  };
};

const carService = {
  getAllCars: async (options = {}) => {
    const { params = {}, signal, forceRefresh = false } = options;
    try {
      const adminParams = { ...params, admin: true };
      const response = await api.getCached('/vehicles', { params: adminParams, forceRefresh, ttlMs: 20000 });
      const payload = response?.data;
      let list = [];
      
      if (Array.isArray(payload)) {
        list = payload;
      } else if (payload?.data && Array.isArray(payload.data)) {
        list = payload.data;
      } else if (payload?.vehicles && Array.isArray(payload.vehicles)) {
        list = payload.vehicles;
      }
      
      return { data: list.map(normalizeVehicle) };
    } catch (error) {
      if (error.code === 'ERR_CANCELED' || error.message === 'canceled') {
        return { data: [] };
      }
      console.error('Error fetching cars:', error.message);
    }
    return { data: [] };
  },

  getCarById: async (id, options = {}) => {
    const { signal } = options;
    try {
      const response = await api.getCached(`/vehicles/${id}`, { signal, ttlMs: 30000 });
      const payload = response?.data?.data || response?.data;
      if (payload && typeof payload === 'object') {
        return { data: normalizeVehicle(payload) };
      }
    } catch (error) {
      console.error('Error fetching car by id:', error);
    }
    return { data: null };
  },

  createCar: async (carData) => {
    api.clearCache('/vehicles');
    try {
      const response = await api.post('/vehicles', carData);
      const payload = response?.data?.data || response?.data || response;
      if (payload) return { success: true, data: normalizeVehicle(payload), message: 'Vehicle created successfully' };
    } catch (error) {
      console.error('Create car failed:', error);
    }
    return { success: false, message: 'Unable to create vehicle listing' };
  },

  updateCar: async (id, carData) => {
    api.clearCache('/vehicles');
    try {
      const response = await api.patch(`/vehicles/${id}`, carData);
      const payload = response?.data?.data || response?.data || response;
      if (payload) return { success: true, data: normalizeVehicle(payload), message: 'Vehicle updated successfully' };
    } catch (error) {
      console.error('Update car failed:', error);
    }
    return { success: false, message: 'Unable to update vehicle listing' };
  },

  deleteCar: async (id) => {
    api.clearCache('/vehicles');
    try {
      await api.delete(`/vehicles/${id}`);
      return { success: true, message: 'Vehicle listing deleted successfully' };
    } catch (error) {
      console.error('Delete car failed:', error);
    }
    return { success: false, message: 'Unable to delete vehicle listing' };
  },

  approveCar: async (id) => {
    api.clearCache('/vehicles');
    try {
      await api.patch(`/vehicles/${id}`, { status: 'active' });
      return { success: true, message: 'Vehicle listing approved successfully' };
    } catch (error) {
      console.error('Approve car failed:', error);
    }
    return { success: false, message: 'Unable to approve vehicle listing' };
  },

  rejectCar: async (id, reason = '') => {
    api.clearCache('/vehicles');
    try {
      await api.patch(`/vehicles/${id}`, { status: 'rejected' });
      return { success: true, message: 'Vehicle listing rejected successfully' };
    } catch (error) {
      console.error('Reject car failed:', error);
    }
    return { success: false, message: 'Unable to reject vehicle listing' };
  },

  suspendCar: async (id) => {
    api.clearCache('/vehicles');
    try {
      await api.patch(`/vehicles/${id}`, { is_available: false });
      return { success: true, message: 'Vehicle listing suspended successfully' };
    } catch (error) {
      console.error('Suspend car failed:', error);
    }
    return { success: false, message: 'Unable to suspend vehicle listing' };
  },

  toggleAvailability: async (id, availability) => {
    api.clearCache('/vehicles');
    try {
      await api.patch(`/vehicles/${id}/availability`, { isAvailable: availability === 'available' });
      return { success: true, message: `Vehicle availability set to ${availability}` };
    } catch (error) {
      console.error('Toggle availability failed:', error);
    }
    return { success: false, message: `Unable to set availability to ${availability}` };
  }
};

export default carService;
