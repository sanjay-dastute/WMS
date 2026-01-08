import api from './axios';

export const laborService = {
    getWorkers: async () => {
        const response = await api.get('/labor/workers');
        return response.data;
    },

    createWorker: async (data) => {
        const response = await api.post('/labor/workers', data);
        return response.data;
    },

    getShifts: async () => {
        const response = await api.get('/labor/shifts');
        return response.data;
    },

    createShift: async (data) => {
        const response = await api.post('/labor/shifts', data);
        return response.data;
    },

    assignToShift: async (data) => {
        const response = await api.post('/labor/shifts/assign', data);
        return response.data;
    },

    getLeaderboard: async () => {
        const response = await api.get('/labor/performance/leaderboard');
        return response.data;
    }
};
