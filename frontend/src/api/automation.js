import api from './axios';

export const automationService = {
    getRobots: async () => {
        const response = await api.get('/automation/robots');
        return response.data;
    },

    registerRobot: async (data) => {
        const response = await api.post('/automation/robots', data);
        return response.data;
    },

    getTasks: async () => {
        const response = await api.get('/automation/tasks');
        return response.data;
    },

    createTask: async (data) => {
        const response = await api.post('/automation/tasks', data);
        return response.data;
    },

    updateTelemetry: async (data) => {
        const response = await api.post('/automation/robots/telemetry', data);
        return response.data;
    }
};
