import axios from 'axios';
import { mockAdapter } from '../mocks/mockApi';

/**
 * Switch Mock API:
 * Default false agar seluruh request terhubung langsung ke Express Back-End API.
 * Set VITE_USE_MOCK=true hanya jika ingin preview mandiri dengan mock lokal.
 */
export const USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK ?? import.meta.env.VITE_USE_MOCK_API ?? 'false').toLowerCase() === 'true';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const TOKEN_KEY = 'marindal:token';
export const SESSION_EXPIRED_EVENT = 'marindal:session-expired';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

export const setToken = (token, remember = true) => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};

/**
 * ApiError: Normalisasi error terpusat dengan pesan bahasa Indonesia ramah pengguna.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors; // Map error inline misal: { nama: 'Nama wajib diisi' }
  }
}

/**
 * Menormalisasi error Axios / Joi / Back-End / AI / Data Science menjadi ApiError bahasa Indonesia.
 */
export const normalizeError = (error) => {
  if (axios.isCancel(error)) {
    return new ApiError('Permintaan dibatalkan.', { code: 'CANCELED' });
  }

  if (error.response) {
    const { status, data } = error.response;

    // Normalisasi struktur error validasi Joi / Express
    let validationErrors = data?.errors || null;
    if (Array.isArray(validationErrors)) {
      const map = {};
      validationErrors.forEach((e) => {
        const key = Array.isArray(e.path) ? e.path.join('.') : e.field || e.path || 'error';
        map[key] = e.message;
      });
      validationErrors = map;
    }

    const serverMessage = data?.message || data?.error;
    const fallback =
      {
        400: 'Permintaan tidak valid. Periksa kembali isian formulir Anda.',
        401: 'Sesi Anda berakhir atau tidak sah. Silakan masuk kembali.',
        403: 'Anda tidak memiliki hak akses ke fitur ini.',
        404: 'Data yang dicari tidak ditemukan di server.',
        409: 'Terjadi konflik data pada server. Muat ulang halaman lalu coba lagi.',
        422: 'Validasi data gagal. Periksa kembali kolom yang bertanda merah.',
        429: 'Terlalu banyak permintaan ke server. Silakan tunggu beberapa saat.',
        500: 'Server internal sedang mengalami gangguan. Coba lagi beberapa saat.',
        502: 'Server gateway tidak dapat merespons.',
        503: 'Layanan Back-End / AI / Data Science sedang tidak tersedia. Silakan coba sesaat lagi.',
        504: 'Layanan AI / Data Science terlalu lama merespons (Gateway Timeout). Silakan coba lagi.',
      }[status] || (status >= 500 ? 'Server sedang bermasalah. Coba lagi beberapa saat.' : 'Terjadi kesalahan pada sistem.');

    return new ApiError(serverMessage || fallback, {
      status,
      code: 'HTTP_' + status,
      errors: validationErrors,
    });
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError('Server terlalu lama merespons (Request Timeout). Periksa koneksi internet Anda lalu coba lagi.', { code: 'TIMEOUT' });
  }

  if (error.code === 'ERR_NETWORK' || error.request) {
    return new ApiError('Tidak dapat terhubung ke server Express API. Pastikan Back-End aktif dan koneksi internet stabil.', { code: 'NETWORK' });
  }

  return new ApiError(error.message || 'Terjadi kesalahan tak terduga.', { code: 'UNKNOWN' });
};

/**
 * Axios instance terpusat.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  ...(USE_MOCK ? { adapter: mockAdapter } : {}),
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const apiError = normalizeError(error);
    const isLogin = String(error.config?.url || '').includes('/auth/login');
    if (apiError.status === 401 && !isLogin) {
      clearToken();
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(apiError);
  }
);

/**
 * Membuka response envelope Back-End: { success: true, data, meta?, message? } → { data, meta, message }
 */
export const unwrap = (res) => ({
  data: res.data?.data,
  meta: res.data?.meta,
  message: res.data?.message,
});

export default api;
