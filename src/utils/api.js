import axios from 'axios';
import { API_BASE_URL, TOKEN_KEY, USER_KEY } from '../config/app.config';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.includes('/auth/');
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

// Accept a bare array or a common wrapper object.
export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  const inner = data?.data ?? data?.items ?? data?.results ?? data?.docs;
  if (Array.isArray(inner)) return inner;
  for (const v of Object.values(data || {})) if (Array.isArray(v)) return v;
  return [];
}

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err.response) return 'Cannot reach the server. Check your connection and that the backend is running.';
  const d = err.response.data;
  return d?.message || d?.error || (Array.isArray(d?.errors) && d.errors[0]?.msg) || fallback;
}

export default api;
