import axios from 'axios';
import { mockAuthApi, mockIncidentsApi, mockUsersApi } from './mockApi';
import { mockUsers } from './mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const useMockApi = import.meta.env.VITE_USE_FAKE_API === 'true';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests (same pattern as assist/boards/taffnet)
// Uses x-auth-token header instead of Authorization
api.interceptors.request.use((config) => {
  if (typeof window === 'undefined') {
    return config;
  }
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

const mockUser = mockUsers[0];

// API methods
export const authApi = useMockApi
  ? {
      verifyToken: (_token: string) => mockAuthApi.fakeToken().then((res) => res),
      exchangeToken: (_token: string, user: any) =>
        Promise.resolve({
          data: {
            token: `mock-token-${user?.id || mockUser.id}`,
            user: user || mockUser,
          },
        }),
      getCurrentUser: () => Promise.resolve({ data: mockUser }),
    }
  : {
      verifyToken: (token: string) => api.post('/auth/verify', { token }),
      exchangeToken: (token: string, user: any) => api.post('/auth/exchange', { token, user }),
      getCurrentUser: () => api.get('/auth/me'),
    };

export const incidentsApi = useMockApi
  ? mockIncidentsApi
  : {
      getAll: () => api.get('/incidents'),
      getActive: () => api.get('/incidents/active'),
      getById: (id: string) => api.get(`/incidents/${id}`),
      create: (data: any) => api.post('/incidents', data),
      update: (id: string, data: any) => api.patch(`/incidents/${id}`, data),
      resolve: (id: string, notes: string) => api.post(`/incidents/${id}/resolve`, { notes }),
      getResponses: (id: string) => api.get(`/incidents/${id}/responses`),
      getStats: (id: string) => api.get(`/incidents/${id}/stats`),
      updateResponse: (id: string, data: any) => api.post(`/incidents/${id}/responses`, data),
    };

export const usersApi = useMockApi
  ? mockUsersApi
  : {
      getAll: () => api.get('/users'),
      getById: (id: string) => api.get(`/users/${id}`),
      create: (data: any) => api.post('/users', data),
      update: (id: string, data: any) => api.patch(`/users/${id}`, data),
      updateLocation: (id: string, latitude: number, longitude: number) =>
        api.patch(`/users/${id}/location`, { latitude, longitude }),
      delete: (id: string) => api.delete(`/users/${id}`),
    };

export const alertsApi = {
  broadcast: (title: string, message: string) => api.post('/alerts/broadcast', { title, message }),
  zone: (latitude: number, longitude: number, radius: number, message: string) =>
    api.post('/alerts/zone', { latitude, longitude, radius, message }),
  department: (department: string, message: string) =>
    api.post('/alerts/department', { department, message }),
};

export const settingsApi = {
  getEmergencyInfo: () => api.get('/settings/emergency-info'),
  updateEmergencyInfo: (data: {
    heading?: string;
    subheading?: string;
    email?: string;
    instructions?: string;
  }) => api.post('/settings/emergency-info', data),
  // Cards
  listCards: (scope: 'user' | 'admin' = 'user') =>
    api.get(`/settings/cards${scope === 'admin' ? '?scope=admin' : ''}`),
  createCard: (data: any) => api.post('/settings/cards', data),
  updateCard: (id: string, data: any) => api.patch(`/settings/cards/${id}`, data),
  deleteCard: (id: string) => api.delete(`/settings/cards/${id}`),
  uploadAttachment: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/settings/upload', form);
  },
};
