import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Fixed: Removed trailing slash to avoid double slashes
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach token automatically
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log('🚀 API Request:', config.method?.toUpperCase(), config.baseURL + config.url);
        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Handle responses
api.interceptors.response.use(
    (response) => {
        console.log('✅ API Response:', response.status, response.config.url);
        return response;
    },
    (error) => {
        console.error('❌ API Error:', error.response?.status, error.response?.data || error.message);

        // Fixed: Handle 401 for expired/invalid tokens, as backend may not always send "TOKEN_EXPIRED" code
        if (error.response?.status === 401) {
            console.log('🔄 Token expired or invalid, logging out');

            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');

            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);

export default api;