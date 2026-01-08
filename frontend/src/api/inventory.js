import api from './axios';

export const inventoryService = {
    // Master Data
    getWarehouses: async () => {
        const response = await api.get('/inventory/master/warehouse');
        return response.data;
    },

    // Stock
    getStock: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        const response = await api.get(`/inventory/stock?${params}`);
        return response.data;
    },

    createWarehouse: async (data) => {
        const response = await api.post('/inventory/master/warehouse', data);
        return response.data;
    }
};
