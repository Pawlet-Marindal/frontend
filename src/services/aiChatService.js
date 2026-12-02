import api, { unwrap } from './api';

/**
 * Service Gen AI Chatbot.
 * CATATAN KEAMANAN: Front-End TIDAK PERNAH memanggil API provider AI (Gemini/OpenAI) langsung.
 * Seluruh permintaan chat wajib melalui endpoint Express Back-End: /api/v1/ai/chat.
 */
export const aiChatService = {
  /**
   * GET /api/v1/ai/chat/history
   * Memuat histori pesan chat pengguna
   */
  async history() {
    return unwrap(await api.get('/ai/chat/history')).data;
  },

  /**
   * POST /api/v1/ai/chat
   * Mengirim pertanyaan analisa penjualan ke Back-End AI Assistant
   * @param {string} message
   */
  async send(message) {
    return unwrap(await api.post('/ai/chat', { message }, { timeout: 30000 })).data;
  },
};

export default aiChatService;
