import http, { unwrap } from './http';

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export const transactionService = {
  async list(params = {}) {
    return unwrap(await http.get('/transactions', { params: cleanParams(params) }));
  },
  async get(id) {
    return unwrap(await http.get(`/transactions/${encodeURIComponent(id)}`)).data;
  },
  /**
   * Kirim HANYA productId + qty. Harga modal & harga jual di-snapshot oleh
   * Back-End saat transaksi disimpan (histori tidak berubah retroaktif).
   * @param {{productId: string, qty: number}[]} items
   */
  async create(items) {
    const sanitized = (items || []).map(({ productId, qty }) => ({
      productId: String(productId),
      qty: Number(qty),
    }));
    return unwrap(await http.post('/transactions', { items: sanitized })).data;
  },
  /**
   * Hapus / retur SELURUH transaksi. DELETE /api/v1/transactions/:id
   * @param {string} transactionId
   * @param {{reason?: string}} [payload]
   */
  async deleteTransaction(transactionId, payload = {}) {
    return unwrap(await http.delete(`/transactions/${encodeURIComponent(transactionId)}`, { data: payload })).data;
  },
  /**
   * Hapus / retur satu item di dalam transaksi.
   * DELETE /api/v1/transactions/:id/items/:itemId
   * Jika item terakhir dihapus, transaksi otomatis dihapus (void).
   * @param {string} transactionId
   * @param {string} itemId  productId item pada transaksi
   * @param {{quantity?: number, reason?: string}} [payload]
   */
  async returnTransactionItem(transactionId, itemId, payload = {}) {
    return unwrap(
      await http.delete(`/transactions/${encodeURIComponent(transactionId)}/items/${encodeURIComponent(itemId)}`, { data: payload })
    ).data;
  },
};
