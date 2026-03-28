import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ============================================================================
// CONFIGURE THIS: Change to your deployed backend URL before building APK
// ============================================================================
// Local development: 'http://192.168.1.100:5000/api' (your computer's IP)
// Render.com:      'https://your-app.onrender.com/api'
// Railway.app:     'https://your-app.up.railway.app/api'
// Heroku:          'https://your-app.herokuapp.com/api'
// ============================================================================

const PRODUCTION_API_URL = null; // <-- SET THIS: 'https://your-app.onrender.com/api'

const API_BASE_URL = PRODUCTION_API_URL || 
  (Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Add request interceptor for token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
