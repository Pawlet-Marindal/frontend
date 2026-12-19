import api, { unwrap } from './api';

/**
 * Service untuk Data Science Insights & Rekomendasi bisnis.
 */
export const analyticsService = {
  /**
   * GET /api/v1/analytics/insights?month=YYYY-MM
   * @param {string} [month] - Format YYYY-MM
   * @returns {Promise<{ insights: Array<{ id: string, type: 'produk'|'waktu'|'rekomendasi', title: string, description: string }> }>}
   */
  async insights(month) {
    return unwrap(await api.get('/analytics/insights', { params: month ? { month } : {} })).data;
  },

  /**
   * GET /api/v1/analytics/prediksi?month=YYYY-MM
   * Prediksi penjualan 7 hari ke depan dari Data Science API (lewat backend).
   * @param {string} [month] - Format YYYY-MM
   * @returns {Promise<{ model: string, data_sampai: string, total_prediksi_7hari: number, prediksi: Array<{ tanggal, produk, prediksi_qty }> }>}
   */
  async prediksi(month) {
    return unwrap(await api.get('/analytics/prediksi', { params: month ? { month } : {} })).data;
  },
};

export default analyticsService;
