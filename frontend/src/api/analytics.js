import api from './axios';

export const analyticsService = {
    getOverview: async () => {
        const response = await api.get('/analytics/overview');
        return response.data;
    },

    getForecast: async () => {
        const response = await api.get('/analytics/forecast');
        return response.data;
    },

    getReports: async () => {
        const response = await api.get('/analytics/reports');
        return response.data;
    },

    createReport: async (data) => {
        const response = await api.post('/analytics/reports', data);
        return response.data;
    }
};
