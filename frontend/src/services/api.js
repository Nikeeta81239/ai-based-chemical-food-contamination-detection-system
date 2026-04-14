import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Sensor APIs
export const getSensors = () => api.get('/sensors');
export const getSensorData = (sensorId) => api.get(`/sensors/${sensorId}`);
export const updateSensorStatus = (sensorId, status) => api.put(`/sensors/${sensorId}`, { status });

// Analysis APIs
export const analyzeFood = (data) => api.post('/analyze', data);
export const getAnalysisHistory = () => api.get('/analyze/history');
export const getAnalysisById = (id) => api.get(`/analyze/${id}`);

// Reports APIs
export const getReports = (filters = {}) => api.get('/reports', { params: filters });
export const downloadReport = (format, filters = {}) => api.get(`/reports/download`, {
  params: filters,
  responseType: format === 'pdf' ? 'blob' : 'json'
});

// Admin APIs
export const getAdminStats = () => api.get('/admin/stats');
export const getUsers = () => api.get('/admin/users');
export const addUser = (userData) => api.post('/admin/users', userData);
export const getAlerts = () => api.get('/admin/alerts');
export const sendNotification = (notification) => api.post('/admin/notifications', notification);
export const retrainModel = () => api.post('/admin/retrain-model');

// Auth APIs
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);
export const logout = () => api.post('/auth/logout');
export const refreshToken = (refreshToken) => api.post('/auth/refresh', { refreshToken });
export const getCurrentUser = () => api.get('/auth/me');
export const updateProfile = (userData) => api.put('/auth/update', userData);
export const changePassword = (passwordData) => api.put('/auth/change-password', passwordData);

// Mock data for development
export const mockSensorData = {
  ammonia: { value: 45, unit: 'ppm', status: 'normal', timestamp: new Date() },
  methane: { value: 120, unit: 'ppm', status: 'warning', timestamp: new Date() },
  ethanol: { value: 30, unit: 'ppm', status: 'normal', timestamp: new Date() },
  hydrogenSulfide: { value: 8, unit: 'ppm', status: 'danger', timestamp: new Date() }
};

export const mockAnalysisResult = {
  prediction: 'dangerous',
  confidence: 91,
  safetyScore: 23,
  contaminationType: 'chemical adulteration',
  explanation: 'High ammonia and hydrogen sulfide levels detected in the sample. This may indicate chemical adulteration. Consumption may cause severe health issues.',
  recommendations: [
    'Do not consume this food product',
    'Report to food safety authorities',
    'Check storage conditions and supplier'
  ]
};

export default api;