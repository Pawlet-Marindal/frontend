import http, { unwrap } from './http';

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export const productService = {
  /** @returns {Promise<{data: Product[], meta}>} */
  async list(params = {}) {
    return unwrap(await http.get('/products', { params: cleanParams(params) }));
  },
  async summary() {
    return unwrap(await http.get('/products/summary')).data;
  },
  async categories() {
    return unwrap(await http.get('/products/categories')).data;
  },
  async create(payload) {
    return unwrap(await http.post('/products', payload)).data;
  },
  async update(id, payload) {
    return unwrap(await http.put(`/products/${id}`, payload)).data;
  },
  async remove(id) {
    return unwrap(await http.delete(`/products/${id}`)).data;
  },
  async bulkRemove(ids) {
    return unwrap(await http.post('/products/bulk-delete', { ids })).data;
  },
};
