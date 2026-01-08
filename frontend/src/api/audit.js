import api from './axios';

export const auditService = {
    getLogs: async (filters) => {
        // Convert object filters to query params
        const params = new URLSearchParams(filters).toString();
        const response = await api.get(`/audit/logs?${params}`);
        return response.data;
    },

    logEvent: async (data) => {
        const response = await api.post('/audit/logs', data);
        return response.data;
    },

    getComplianceReport: async () => {
        const response = await api.get('/audit/compliance');
        return response.data;
    }
};
