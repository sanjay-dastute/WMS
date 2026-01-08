import api from './axios';

export const inboundService = {
    getASNs: async () => {
        const response = await api.get('/inbound/asn');
        return response.data;
    },

    createASN: async (data) => {
        const response = await api.post('/inbound/asn', data);
        return response.data;
    },

    receiveItem: async (data) => {
        const response = await api.post('/inbound/receive', data);
        return response.data;
    },

    getPutawayTasks: async () => {
        const response = await api.get('/inbound/putaway');
        return response.data;
    },

    completePutaway: async (data) => {
        const response = await api.post('/inbound/putaway/complete', data);
        return response.data;
    }
};
