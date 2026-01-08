import api from './axios';

export const orderService = {
    getOrders: async () => {
        const response = await api.get('/orders');
        return response.data;
    },

    createOrder: async (data) => {
        const response = await api.post('/orders', data);
        return response.data;
    },

    allocateOrder: async (orderId) => {
        const response = await api.post('/orders/allocate', { orderId });
        return response.data;
    },

    shipOrder: async (orderId, carrier) => {
        const response = await api.post('/orders/ship', { orderId, carrier });
        return response.data;
    }
};
