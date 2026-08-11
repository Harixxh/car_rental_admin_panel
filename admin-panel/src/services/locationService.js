import api from './api';

const locationService = {
  searchLocations: async (query) => {
    const response = await api.get('/locations/search', { params: { q: query } });
    return response.data;
  },
  
  reverseGeocode: async (lat, lng) => {
    const response = await api.post('/locations/reverse-geocode', { lat, lng });
    return response.data;
  },
  
  getPopularLocations: async () => {
    const response = await api.get('/locations/popular');
    return response.data;
  },
  
  getRecentLocations: async () => {
    const response = await api.get('/locations/recent');
    return response.data;
  },
  
  saveRecentLocation: async (locationData) => {
    const response = await api.post('/locations/recent', locationData);
    return response.data;
  },
  
  deleteRecentLocation: async (id) => {
    const response = await api.delete(`/locations/recent/${id}`);
    return response.data;
  }
};

export default locationService;
