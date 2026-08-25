import api from './api';

const policyService = {
    getAllPolicies: async (options = {}) => {
        const { signal, forceRefresh = false } = options;
        const response = await api.getCached('/policies', { signal, forceRefresh, ttlMs: 15000 });
        const payload = response.data?.data || response.data || [];
        return { data: Array.isArray(payload) ? payload : [] };
    },

    getPolicyByType: async (policyType, options = {}) => {
        const { signal } = options;
        const response = await api.get(`/policies/${policyType}`, { signal });
        return { data: response.data?.data || response.data || null };
    },

    updatePolicy: async (policyType, policyData) => {
        api.clearCache('/policies');
        const response = await api.put(`/policies/${policyType}`, policyData);
        return {
            success: true,
            data: response.data?.data || response.data
        };
    }
};

export default policyService;
