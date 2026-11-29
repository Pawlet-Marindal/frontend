import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { SESSION_EXPIRED_EVENT, clearToken, getToken } from '../services/http';

const AuthContext = createContext(null);

export const ROLE_HOME = { Pemilik: '/dashboard', Karyawan: '/catat-transaksi' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(Boolean(getToken()));
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!getToken()) return undefined;
    authService
      .me()
      .then((u) => alive && setUser(u))
      .catch((err) => {
        if (err?.status === 401 || err?.status === 403) {
          clearToken();
        }
      })
      .finally(() => alive && setBooting(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setSessionExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    const u = await authService.login(credentials);
    setSessionExpired(false);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, setUser, booting, login, logout, sessionExpired, clearExpired: () => setSessionExpired(false) }),
    [user, booting, login, logout, sessionExpired]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
