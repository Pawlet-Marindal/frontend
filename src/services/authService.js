import http, { unwrap, setToken, clearToken } from './http';

export const authService = {
  async login({ email, password, remember }) {
    const { data } = unwrap(await http.post('/auth/login', { email, password }));
    setToken(data.token, remember);
    return data.user;
  },
  async me() {
    return unwrap(await http.get('/auth/me')).data;
  },
  async logout() {
    try {
      await http.post('/auth/logout');
    } catch {
      /* tetap keluar secara lokal */
    } finally {
      clearToken();
    }
  },
  async forgotPassword(email) {
    return unwrap(await http.post('/auth/forgot-password', { email })).data;
  },
};
