import api from './axios';

export const returnsService = {
    getRMAs: async () => {
        const response = await api.get('/returns/rma');
        return response.data;
    },

    createRMA: async (data) => {
        const response = await api.post('/returns/rma', data);
        return response.data;
    },

    processDisposition: async (rmaId, itemId, condition, disposition, notes) => {
        const response = await api.post('/returns/disposition', { rmaId, itemId, condition, disposition, notes });
        return response.data;
    }
};
