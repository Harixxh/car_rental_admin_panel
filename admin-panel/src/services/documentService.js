import api from './api';

const documentService = {
  getAllDocuments: async (options = {}) => {
    const { params = {}, forceRefresh = false } = options;
    try {
      // Force admin query parameters so the backend returns vehicles under review
      const adminParams = { ...params, admin: true };
      const response = await api.getCached('/vehicles', { params: adminParams, forceRefresh, ttlMs: 15000 });
      const payload = response?.data?.data || response?.data || [];
      const list = Array.isArray(payload) ? payload : [];
      
      // Map vehicles to document verification items
      return {
        data: list.map((vehicle, index) => {
          const ownerName = vehicle.owner?.full_name || vehicle.owner_name || 'Verified Host';
          const regNumber = vehicle.registration_number || vehicle.rc_number || '—';
          return {
            id: vehicle.id || `doc-${index + 1}`,
            document_type: 'RC',
            vehicle_name: `${vehicle.brand || ''} ${vehicle.model || ''}`.trim() || 'Vehicle',
            reg_number: regNumber,
            owner_name: ownerName,
            owner_email: '',
            uploaded_date: vehicle.created_at || null,
            expiry_date: null,
            verification_score: 90,
            status: vehicle.status === 'active' ? 'verified' : (vehicle.status === 'rejected' ? 'rejected' : 'pending'),
            document_url: vehicle.images?.[0] || null // Reference image as doc preview if single doc table not present
          };
        })
      };
    } catch (error) {
      console.error('Error fetching documents:', error);
      return { data: [] };
    }
  },

  getDocumentById: async (id, options = {}) => {
    try {
      const response = await api.getCached(`/vehicles/${id}`, { ttlMs: 30000 });
      const payload = response?.data?.data || response?.data;
      return { data: payload };
    } catch (error) {
      console.error('Error fetching document detail:', error);
      return { data: null };
    }
  },

  verifyDocumentAdmin: async (id, status, notes = '') => {
    try {
      await api.patch(`/vehicles/admin/${id}/verify-document`, {
        documentType: 'rc_book',
        verificationStatus: status === 'verified' ? 'verified' : 'rejected',
        rejectionReason: notes || undefined
      });
      api.clearCache('/vehicles');
      return { success: true, message: `Document marked as ${status}` };
    } catch (error) {
      console.error('Verify document failed:', error);
      return { success: false, message: error.response?.data?.message || 'Unable to update document' };
    }
  },

  requestReupload: async (id, reason = '') => {
    try {
      await api.patch(`/vehicles/admin/${id}/verify-document`, {
        documentType: 'rc_book',
        verificationStatus: 'rejected',
        rejectionReason: reason || 'Re-upload requested'
      });
      api.clearCache('/vehicles');
      return { success: true, message: 'Re-upload request sent to vehicle host' };
    } catch (error) {
      console.error('Request reupload failed:', error);
      return { success: false, message: error.response?.data?.message || 'Unable to request re-upload' };
    }
  },

  deleteDocument: async (id) => {
    try {
      await api.delete(`/vehicles/${id}`);
      api.clearCache('/vehicles');
      return { success: true, message: 'Document removed from queue' };
    } catch (error) {
      console.error('Delete document failed:', error);
      return { success: false, message: 'Unable to delete document' };
    }
  }
};

export default documentService;
