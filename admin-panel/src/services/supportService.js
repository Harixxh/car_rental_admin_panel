import api from './api';

const supportService = {
    getAllSupportContacts: async (options = {}) => {
        const { signal, forceRefresh = false } = options;
        const response = await api.getCached('/support-contacts', { signal, forceRefresh, ttlMs: 15000 });
        const payload = response.data?.data || response.data || [];
        return { data: Array.isArray(payload) ? payload : [] };
    },

    createSupportContact: async (contactData) => {
        api.clearCache('/support-contacts');
        const response = await api.post('/support-contacts', contactData);
        return {
            success: true,
            data: response.data?.data || response.data
        };
    },

    updateSupportContact: async (id, contactData) => {
        api.clearCache('/support-contacts');
        const response = await api.put(`/support-contacts/${id}`, contactData);
        return {
            success: true,
            data: response.data?.data || response.data
        };
    },

    deleteSupportContact: async (id) => {
        api.clearCache('/support-contacts');
        await api.delete(`/support-contacts/${id}`);
        return { success: true };
    }
};

export default supportService;
