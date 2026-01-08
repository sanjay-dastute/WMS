import api from './axios';

export const pickingService = {
    getWaves: async () => {
        const response = await api.get('/picking/waves');
        return response.data;
    },

    createWave: async (orderIds) => {
        const response = await api.post('/picking/waves', { orderIds });
        return response.data;
    },

    releaseWave: async (waveId) => {
        const response = await api.post('/picking/waves/release', { waveId });
        return response.data;
    },

    getTasks: async () => {
        const response = await api.get('/picking/tasks');
        return response.data;
    },

    confirmPick: async (taskId, quantityPicked) => {
        const response = await api.post('/picking/tasks/confirm', { taskId, quantityPicked });
        return response.data;
    }
};
