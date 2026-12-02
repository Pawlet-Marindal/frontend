import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { notificationService } from '../services/userService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      setItems(await notificationService.list());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return undefined;
    }
    reload();
    const t = setInterval(reload, 60000);
    return () => clearInterval(t);
  }, [user, reload]);

  const markRead = useCallback(async (id) => {
    setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await notificationService.markRead(id);
    } catch {
      /* optimistik: abaikan */
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setItems((l) => l.map((n) => ({ ...n, read: true })));
    try {
      await notificationService.markAllRead();
    } catch {
      /* optimistik: abaikan */
    }
  }, []);

  const value = useMemo(
    () => ({ items, loading, error, reload, markRead, markAllRead, unread: items.filter((n) => !n.read).length }),
    [items, loading, error, reload, markRead, markAllRead]
  );
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
