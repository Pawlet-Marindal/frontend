import http, { unwrap } from './http';

export const transactionService = {
  async list(params = {}) {
    return unwrap(await http.get('/transactions', { params }));
  },
  async get(id) {
    return unwrap(await http.get(`/transactions/${id}`)).data;
  },
  /**
   * Kirim HANYA productId + qty. Harga modal & harga jual di-snapshot oleh
   * Back-End saat transaksi disimpan (histori tidak berubah retroaktif).
   * @param {{productId: string, qty: number}[]} items
   */
  async create(items) {
    return unwrap(await http.post('/transactions', { items })).data;
  },
};
