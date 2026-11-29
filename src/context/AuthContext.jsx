import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api from '../utils/api';
import { AUTH_ENDPOINTS, TOKEN_KEY, USER_KEY, readAuthResponse } from '../config/app.config';

const AuthContext = createContext(null);

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(loadUser);

  const persist = useCallback((data, fallbackUser) => {
    const { token: t, user: u } = readAuthResponse(data);
    if (!t) throw new Error('The server did not return a token.');
    const nextUser = u || fallbackUser || null;
    localStorage.setItem(TOKEN_KEY, t);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(t);
    setUser(nextUser);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post(AUTH_ENDPOINTS.login, { email, password });
    persist(data, { email });
  }, [persist]);

  const register = useCallback(async (payload) => {
    const { data } = await api.post(AUTH_ENDPOINTS.register, payload);
    const { token: t } = readAuthResponse(data);
    // Some backends sign the user in on registration, others expect a separate login.
    if (t) persist(data, { name: payload.name, email: payload.email });
    return Boolean(t);
  }, [persist]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
