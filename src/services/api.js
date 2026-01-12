import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// REPLACE WITH YOUR MACHINE'S IP ADDRESS IF RUNNING ON PHYSICAL DEVICE
// For Android Emulator: 'http://10.0.2.2:5000/web/api'
// For iOS Simulator: 'http://localhost:5000/web/api'
const BASE_URL = 'http://192.168.1.46:5000/mobile/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Handle session expiry or errors here
        if (error.response?.status === 401) {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
            // Optional: You could use a navigation ref here to force navigation to Auth
            // For now, we rely on the user restarting or the app state checking content.
        }
        return Promise.reject(error);
    }
);

export default api;
