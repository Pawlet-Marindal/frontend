import http, { unwrap } from './http';

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export const userService = {
  async list(params = {}) {
    return unwrap(await http.get('/users', { params: cleanParams(params) })).data;
  },
  async create(payload) {
    return unwrap(await http.post('/users', payload)).data;
  },
  async update(id, payload) {
    return unwrap(await http.put(`/users/${id}`, payload)).data;
  },
  async remove(id) {
    return unwrap(await http.delete(`/users/${id}`)).data;
  },
  async updateMe(payload) {
    return unwrap(await http.put('/users/me', payload)).data;
  },
  async changePassword(payload) {
    return unwrap(await http.put('/users/me/password', payload)).data;
  },
};

export const settingsService = {
  async getStore() {
    return unwrap(await http.get('/settings/store')).data;
  },
  async updateStore(payload) {
    const footer = payload.catatanStruk ?? payload.footerStruk ?? '';
    const body = {
      nama: String(payload.nama ?? '').trim(),
      alamat: payload.alamat ?? '',
      telepon: payload.telepon ?? '',
      whatsapp: payload.whatsapp ?? '',
      jamOperasional: payload.jamOperasional ?? '',
      footerStruk: footer,
      catatanStruk: footer,
    };
    return unwrap(await http.put('/settings/store', body)).data;
  },
};

export const notificationService = {
  async list() {
    return unwrap(await http.get('/notifications')).data;
  },
  async markRead(id) {
    return unwrap(await http.post(`/notifications/${id}/read`)).data;
  },
  async markAllRead() {
    return unwrap(await http.post('/notifications/read-all')).data;
  },
};
