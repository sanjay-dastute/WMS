import api from './axios';

export const integrationService = {
    getIntegrations: async () => {
        const response = await api.get('/integration/config');
        return response.data;
    },

    createIntegration: async (data) => {
        const response = await api.post('/integration/config', data);
        return response.data;
    },

    triggerSync: async (integrationId) => {
        const response = await api.post('/integration/sync', { integrationId });
        return response.data;
    },

    getLogs: async () => {
        const response = await api.get('/integration/logs');
        return response.data;
    }
};
