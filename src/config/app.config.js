// Everything that depends on how your backend is shaped lives in src/config.
// If something does not match your API, change it here and nowhere else.

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
};

// Read the token and user out of a login or register response.
export function readAuthResponse(data) {
  return {
    token: data?.token || data?.accessToken || data?.data?.token || null,
    user: data?.user || data?.data?.user || null,
  };
}
