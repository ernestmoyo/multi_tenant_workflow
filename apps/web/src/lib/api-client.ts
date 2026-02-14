import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach auth token and tenant ID
api.interceptors.request.use((config) => {
  const authRaw = localStorage.getItem('auth-storage');
  if (authRaw) {
    try {
      const auth = JSON.parse(authRaw);
      const token = auth?.state?.accessToken;
      const tenantId = auth?.state?.user?.tenantId;
      if (token) config.headers.Authorization = `Bearer ${token}`;
      if (tenantId) config.headers['X-Tenant-ID'] = tenantId;
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

// Response interceptor — handle 401 by clearing auth
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export { api };
