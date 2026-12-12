import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  // Restore the session from a stored token on first load.
  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = useCallback(async (fn, body) => {
    const { token, user: u } = await fn(body);
    setToken(token);
    setUser(u);
  }, []);

  const login = (body) => authenticate(api.login, body);
  const register = (body) => authenticate(api.register, body);
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  // api.js dispatches this when a protected request gets a 401 (expired/invalid
  // token), so every caller — load, create, edit, status, delete — logs out the
  // same way instead of handling 401s locally. logout is stable (useCallback),
  // so this subscribes exactly once.
  useEffect(() => {
    window.addEventListener('auth:unauthorized', logout);
    return () => window.removeEventListener('auth:unauthorized', logout);
  }, [logout]);

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
