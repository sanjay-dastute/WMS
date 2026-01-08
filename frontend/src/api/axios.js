import axios from 'axios';

// Create Axios Instance
const api = axios.create({
    baseURL: 'http://localhost:8000/api', // Hits Gateway
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor
api.interceptors.request.use(
    (config) => {
        // Add Token
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Add Tenant ID (Mocked for now or from user profile)
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.tenantId) {
            config.headers['x-tenant-id'] = user.tenantId;
        } else {
            config.headers['x-tenant-id'] = 'default-tenant';
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
