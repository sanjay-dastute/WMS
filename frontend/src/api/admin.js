import api from './axios';

export const adminService = {
    getTenantSettings: async () => {
        const response = await api.get('/admin/tenant');
        return response.data;
    },

    updateTenantSettings: async (data) => {
        const response = await api.put('/admin/tenant', data);
        return response.data;
    },

    getRules: async () => {
        const response = await api.get('/admin/rules');
        return response.data;
    },

    createRule: async (data) => {
        const response = await api.post('/admin/rules', data);
        return response.data;
    }
};
