import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Centralized response interceptor — handles all API errors in one place
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.request ? 'No response from server. Is the backend running?' : error.message);

    // Show a toast for any unhandled network/server error
    // Individual components can still override by catching the error themselves
    if (!error.response || error.response.status >= 500) {
      toast.error(`Server error: ${message}`);
    }

    return Promise.reject(error);
  }
);

export const taskAPI = {
  getAll:   (params) => api.get('/tasks', { params }),
  getStats: ()       => api.get('/tasks/stats'),
  create:   (data)   => api.post('/tasks', data),
  update:   (id, data) => api.put(`/tasks/${id}`, data),
  delete:   (id)     => api.delete(`/tasks/${id}`),
};

export default api;
