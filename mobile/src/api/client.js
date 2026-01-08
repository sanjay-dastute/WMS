import axios from 'axios';

// NOTE: In Android Emulator, localhost is 10.0.2.2.
// In iOS Simulator, it is 127.0.0.1.
// In physical device, use your machine's LAN IP (e.g., 192.168.1.5).
const BASE_URL = 'http://10.0.2.2:8000/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(async (config) => {
    // In real app, use AsyncStorage to get token
    // const token = await AsyncStorage.getItem('token');
    // if(token) config.headers.Authorization = `Bearer ${token}`;

    config.headers['x-tenant-id'] = 'default-tenant'; // Mock
    return config;
});

export const loginWorker = async (email, password) => {
    return api.post('/auth/login', { email, password });
};

export const getPickTasks = async () => {
    return api.get('/picking/tasks');
};

export const completePickTask = async (taskId) => {
    return api.post(`/picking/tasks/${taskId}/complete`);
};

export default api;
