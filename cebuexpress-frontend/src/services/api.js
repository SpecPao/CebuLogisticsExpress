import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data)
};

export const parcelService = {
  createParcel: (data) => api.post('/parcels', data),
  getParcelByTracking: (code) => api.get(`/parcels/track/${code}`),
  getSenderParcels: () => api.get('/parcels/sender/list'),
  getAllParcels: () => api.get('/parcels'),
  getParcelById: (id) => api.get(`/parcels/${id}`),
  updateParcelStatus: (id, data) => api.put(`/parcels/${id}/status`, data),
  getAddressSuggestions: (query) => api.get('/parcels/suggestions/addresses', { params: { query } })
};

export const deliveryService = {
  acceptParcel: (data) => api.post('/deliveries/accept', data),
  getDriverDeliveries: () => api.get('/deliveries/driver/list'),
  updateDeliveryStatus: (id, data) => api.put(`/deliveries/${id}/status`, data)
};

export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark/all-read')
};

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data)
};

export const adminService = {
  getAllUsers: () => api.get('/admin/users'),
  getAllDrivers: () => api.get('/admin/drivers'),
  updateUserStatus: (id, data) => api.put(`/admin/users/${id}/status`, data),
  getStats: () => api.get('/admin/stats')
};

export default api;
