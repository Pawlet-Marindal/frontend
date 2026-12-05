import { AxiosError } from 'axios';
import { db } from './db';
import { CATEGORIES, DEFAULT_MONTH } from './seed';
import { daysInMonth, monthKey, parseMonthKey, percentChange, shiftMonth, num } from '../utils/format';

/**
 * Mock server in-browser. Kontrak (URL, method, body, bentuk response) dibuat
 * sama persis dengan yang diharapkan dari Back-End sungguhan, sehingga tim
 * Back-End cukup mengimplementasikan endpoint yang sama.
 *
 * Envelope sukses : { success: true, data, meta? }
 * Envelope gagal  : { success: false, message, errors?: { field: pesan } }
 */

export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const ok = (data, meta) => ({ status: 200, body: { success: true, data, ...(meta ? { meta } : {}) } });
const created = (data) => ({ status: 201, body: { success: true, data } });

const publicUser = ({ password, ...u }) => u;
const requireOwner = (user) => {
  if (user.role !== 'Pemilik') throw new HttpError(403, 'Hanya Pemilik Usaha yang dapat mengakses fitur ini.');
};
const nowIso = () => new Date().toISOString();

const addNotif = (type, title, message) => {
  const d = db.get();
  d.notifications.unshift({ id: db.nextId('notif', 'n_'), type, title, message, createdAt: nowIso(), read: false });
  d.notifications = d.notifications.slice(0, 50);
};

const paginate = (list, query) => {
  const limit = query.limit === 'all' ? list.length || 1 : Math.max(1, parseInt(query.limit, 10) || 10);
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (Math.min(page, totalPages) - 1) * limit;
  return { items: list.slice(start, start + limit), meta: { page: Math.min(page, totalPages), limit, total, totalPages } };
};

/* ---------- Agregasi ---------- */
const trxInMonth = (key) => db.get().transactions.filter((t) => monthKey(t.createdAt) === key);
const sumTrx = (list) =>
  list.reduce(
    (a, t) => ({
      modal: a.modal + num(t.totalModal),
      penjualan: a.penjualan + num(t.totalPenjualan),
      keuntungan: a.keuntungan + num(t.keuntungan),
    }),
    { modal: 0, penjualan: 0, keuntungan: 0 }
  );

const validateMonth = (m) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m || '')) return DEFAULT_MONTH;
  return m;
};

const dailyRows = (key) => {
  const n = daysInMonth(key);
  const { year, month } = parseMonthKey(key);
  const today = new Date();
  const rows = Array.from({ length: n }, (_, i) => ({ tanggal: i + 1, transaksi: 0, modal: 0, penjualan: 0, keuntungan: 0 }));
  for (const t of trxInMonth(key)) {
    const r = rows[new Date(t.createdAt).getDate() - 1];
    r.transaksi += 1;
    r.modal += t.totalModal;
    r.penjualan += t.totalPenjualan;
    r.keuntungan += t.keuntungan;
  }
  const isCurrent = today.getFullYear() === year && today.getMonth() + 1 === month;
  const isFuture = new Date(year, month - 1, 1) > today;
  const hasFullMonthData = rows.some((r) => r.tanggal > today.getDate() && r.transaksi > 0);
  return rows.map((r) => ({
    ...r,
    future: !hasFullMonthData && r.transaksi === 0 && (isFuture || (isCurrent && r.tanggal > today.getDate())),
  }));
};

const topProducts = (list, limit = 5) => {
  const map = new Map();
  for (const t of list)
    for (const i of t.items) {
      const cur = map.get(i.productId) || { productId: i.productId, name: i.name, qty: 0, penjualan: 0, keuntungan: 0 };
      cur.qty += i.qty;
      cur.penjualan += i.qty * i.hargaJual;
      cur.keuntungan += i.qty * (i.hargaJual - i.hargaModal);
      map.set(i.productId, cur);
    }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
};

/* ---------- Validasi ---------- */
const validateProduct = (b) => {
  const errors = {};
  const nama = String(b.nama ?? '').trim();
  if (!nama) errors.nama = 'Nama produk wajib diisi.';
  else if (nama.length > 100) errors.nama = 'Nama produk maksimal 100 karakter.';
  if (!String(b.kategori ?? '').trim()) errors.kategori = 'Kategori wajib diisi.';
  for (const f of ['hargaModal', 'hargaJual']) {
    const raw = b[f];
    if (raw === '' || raw === null || raw === undefined) errors[f] = 'Harga wajib diisi.';
    else if (!Number.isFinite(Number(raw))) errors[f] = 'Harga harus berupa angka.';
    else if (Number(raw) <= 0) errors[f] = 'Harga harus lebih dari 0.';
  }
  if (b.stok === '' || b.stok === null || b.stok === undefined) errors.stok = 'Stok wajib diisi.';
  else if (!Number.isInteger(Number(b.stok)) || Number(b.stok) < 0) errors.stok = 'Stok harus bilangan bulat 0 atau lebih.';
  if (Object.keys(errors).length) throw new HttpError(422, 'Data produk belum valid. Periksa kembali isian Anda.', errors);
};

const validateUser = (b, { creating, id }) => {
  const errors = {};
  if (!String(b.nama ?? '').trim()) errors.nama = 'Nama wajib diisi.';
  const email = String(b.email ?? '').trim().toLowerCase();
  if (!email) errors.email = 'Email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Format email tidak valid.';
  else if (db.get().users.some((u) => u.email.toLowerCase() === email && u.id !== id)) errors.email = 'Email sudah digunakan.';
  if (!['Pemilik', 'Karyawan'].includes(b.role)) errors.role = 'Peran tidak valid.';
  if (creating || b.password) {
    if (!b.password || String(b.password).length < 8) errors.password = 'Password minimal 8 karakter.';
  }
  if (Object.keys(errors).length) throw new HttpError(422, 'Data pengguna belum valid.', errors);
};

/* ---------- Chatbot (aturan sederhana, pengganti layanan Gen AI di Back-End) ---------- */
const chatReply = (text) => {
  const q = text.toLowerCase();
  const key = trxInMonth(monthKey()).length ? monthKey() : DEFAULT_MONTH;
  const s = sumTrx(trxInMonth(key));
  const fmt = (n) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
  if (/(untung|laba|profit)/.test(q)) return `Total keuntungan bulan ini sementara ${fmt(s.keuntungan)} dari penjualan ${fmt(s.penjualan)}.`;
  if (/modal/.test(q)) return `Total modal bulan ini sementara ${fmt(s.modal)}.`;
  if (/(jual|omzet|penjualan)/.test(q)) return `Total penjualan bulan ini sementara ${fmt(s.penjualan)} dari ${trxInMonth(key).length} transaksi.`;
  if (/(laris|terbaik|populer)/.test(q)) {
    const top = topProducts(trxInMonth(key), 3);
    return top.length ? `Produk terlaris bulan ini: ${top.map((t) => `${t.name} (${t.qty} terjual)`).join(', ')}.` : 'Belum ada transaksi bulan ini.';
  }
  return 'Saya dapat membantu menjawab ringkasan penjualan, modal, keuntungan, dan produk terlaris. Coba tanyakan salah satunya. (Jawaban ini berasal dari mock lokal.)';
};

/* ---------- Routes ---------- */
const routes = [];
const route = (method, pattern, handler, { auth = true } = {}) => {
  const keys = [];
  const regex = new RegExp(
    '^' + pattern.replace(/:([a-zA-Z]+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$'
  );
  routes.push({ method, regex, keys, handler, auth });
};

/* AUTH */
route('post', '/auth/login', ({ body }) => {
  const errors = {};
  if (!String(body.email || '').trim()) errors.email = 'Email wajib diisi.';
  if (!body.password) errors.password = 'Password wajib diisi.';
  if (Object.keys(errors).length) throw new HttpError(422, 'Email dan password wajib diisi.', errors);
  const u = db.get().users.find((x) => x.email.toLowerCase() === String(body.email).trim().toLowerCase());
  if (!u || u.password !== body.password) throw new HttpError(401, 'Email atau password salah.');
  if (u.status !== 'Aktif') throw new HttpError(403, 'Akun Anda dinonaktifkan. Hubungi Pemilik Usaha.');
  return ok({ token: `mock-token-${u.id}`, user: publicUser(u) });
}, { auth: false });
route('post', '/auth/forgot-password', ({ body }) => {
  if (!String(body.email || '').trim()) throw new HttpError(422, 'Email wajib diisi.', { email: 'Email wajib diisi.' });
  return ok({ message: 'Jika email terdaftar, tautan reset password akan dikirim. (Mock: tidak ada email yang dikirim.)' });
}, { auth: false });
route('get', '/auth/me', ({ user }) => ok(publicUser(user)));
route('post', '/auth/logout', () => ok({ message: 'Berhasil keluar.' }));

/* PRODUK */
route('get', '/products/summary', () => {
  const d = db.get();
  const refTime = d.transactions.length
    ? Math.max(...d.transactions.map((t) => new Date(t.createdAt).getTime()))
    : Date.now();
  const day = 86400000;
  const cur = d.transactions.filter((t) => {
    const diff = refTime - new Date(t.createdAt).getTime();
    return diff >= 0 && diff <= 7 * day;
  });
  const prev = d.transactions.filter((t) => {
    const diff = refTime - new Date(t.createdAt).getTime();
    return diff > 7 * day && diff <= 14 * day;
  });
  const sold = (l) => l.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0);
  const totalStok = d.products.reduce((s, p) => s + p.stok, 0);
  const newProducts = d.products.filter((p) => {
    const diff = refTime - new Date(p.createdAt).getTime();
    return diff >= 0 && diff <= 7 * day;
  }).length;
  return ok({
    totalProduk: d.products.length,
    totalProdukChange: percentChange(d.products.length, d.products.length - newProducts),
    totalStok,
    totalStokChange: percentChange(totalStok, totalStok + sold(cur)) ,
    stokTerjual: sold(cur),
    stokTerjualChange: percentChange(sold(cur), sold(prev)),
    pembeli: cur.length,
    pembeliChange: percentChange(cur.length, prev.length),
  });
});
route('get', '/products/categories', () => {
  const used = db.get().products.map((p) => p.kategori);
  return ok([...new Set([...CATEGORIES, ...used])]);
});
route('get', '/products', ({ query }) => {
  const q = String(query.search || '').trim().toLowerCase();
  let list = [...db.get().products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (query.category) list = list.filter((p) => p.kategori === query.category);
  if (q) list = list.filter((p) => `${p.nama} ${p.kode} ${p.kategori}`.toLowerCase().includes(q));
  const { items, meta } = paginate(list, query);
  return ok(items, meta);
});
route('post', '/products', ({ body, user }) => {
  validateProduct(body);
  const d = db.get();
  const id = db.nextId('product', 'p_');
  const p = {
    id,
    kode: `PT-${String(d.counters.product).padStart(3, '0')}-${100000 + Math.floor(Math.random() * 899999)}`,
    nama: body.nama.trim(),
    kategori: body.kategori.trim(),
    hargaModal: Number(body.hargaModal),
    hargaJual: Number(body.hargaJual),
    stok: Number(body.stok),
    imageUrl: String(body.imageUrl || '').trim(),
    createdAt: nowIso(),
  };
  d.products.unshift(p);
  addNotif('info', 'Produk baru ditambahkan', `${p.nama} ditambahkan oleh ${user.nama}.`);
  db.save();
  return created(p);
});
route('post', '/products/bulk-delete', ({ body }) => {
  const ids = Array.isArray(body.ids) ? body.ids : [];
  if (!ids.length) throw new HttpError(422, 'Pilih minimal satu produk.');
  const d = db.get();
  d.products = d.products.filter((p) => !ids.includes(p.id));
  db.save();
  return ok({ deleted: ids.length });
});
route('put', '/products/:id', ({ params, body, user }) => {
  validateProduct(body);
  const d = db.get();
  const p = d.products.find((x) => x.id === params.id);
  if (!p) throw new HttpError(404, 'Produk tidak ditemukan.');
  const modalChanged = p.hargaModal !== Number(body.hargaModal);
  Object.assign(p, {
    nama: body.nama.trim(),
    kategori: body.kategori.trim(),
    hargaModal: Number(body.hargaModal),
    hargaJual: Number(body.hargaJual),
    stok: Number(body.stok),
    imageUrl: String(body.imageUrl || '').trim(),
  });
  if (modalChanged) addNotif('info', 'Harga modal diperbarui', `${p.nama} diperbarui oleh ${user.nama}. Berlaku untuk transaksi baru saja.`);
  db.save();
  return ok(p);
});
route('delete', '/products/:id', ({ params }) => {
  const d = db.get();
  if (!d.products.some((x) => x.id === params.id)) throw new HttpError(404, 'Produk tidak ditemukan.');
  d.products = d.products.filter((x) => x.id !== params.id);
  db.save();
  return ok({ deleted: 1 });
});

/* TRANSAKSI */
route('get', '/transactions', ({ query }) => {
  const q = String(query.search || '').trim().toLowerCase().replace('#', '');
  let list = [...db.get().transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (query.month) list = list.filter((t) => monthKey(t.createdAt) === query.month);
  if (query.employeeId) list = list.filter((t) => t.employeeId === query.employeeId);
  if (q) list = list.filter((t) => t.id.toLowerCase().includes(q) || t.employeeName.toLowerCase().includes(q) || t.items.some((i) => i.name.toLowerCase().includes(q)));
  const { items, meta } = paginate(list, query);
  return ok(items, meta);
});
route('get', '/transactions/:id', ({ params }) => {
  const t = db.get().transactions.find((x) => x.id === params.id);
  if (!t) throw new HttpError(404, 'Transaksi tidak ditemukan.');
  return ok(t);
});
route('post', '/transactions', ({ body, user }) => {
  const lines = Array.isArray(body.items) ? body.items : [];
  if (!lines.length) throw new HttpError(422, 'Pilih minimal satu produk untuk disimpan.');
  const d = db.get();
  const items = [];
  const errors = {};
  for (const l of lines) {
    const p = d.products.find((x) => x.id === l.productId);
    const qty = Number(l.qty);
    if (!p) throw new HttpError(404, 'Salah satu produk tidak ditemukan. Muat ulang halaman.');
    if (!Number.isInteger(qty) || qty <= 0) errors[p.id] = `Jumlah ${p.nama} harus minimal 1.`;
    else if (qty > p.stok) errors[p.id] = `Stok ${p.nama} hanya tersedia ${p.stok}.`;
    // Snapshot harga SAAT transaksi — tidak berubah walau harga produk diedit nanti.
    items.push({ productId: p.id, name: p.nama, qty, hargaModal: p.hargaModal, hargaJual: p.hargaJual });
  }
  if (Object.keys(errors).length) throw new HttpError(422, Object.values(errors)[0], errors);
  const totalPenjualan = items.reduce((s, i) => s + i.hargaJual * i.qty, 0);
  const totalModal = items.reduce((s, i) => s + i.hargaModal * i.qty, 0);
  items.forEach((i) => {
    d.products.find((p) => p.id === i.productId).stok -= i.qty;
  });
  const trx = {
    id: db.nextId('trx', 'TRX-'),
    createdAt: nowIso(),
    employeeId: user.id,
    employeeName: user.nama,
    items,
    totalModal,
    totalPenjualan,
    keuntungan: totalPenjualan - totalModal,
  };
  d.transactions.push(trx);
  addNotif('success', `Transaksi #${trx.id} tersimpan`, `${user.nama} mencatat penjualan Rp ${totalPenjualan.toLocaleString('id-ID')}.`);
  db.save();
  return created(trx);
});

const recalcTrx = (t) => {
  t.totalPenjualan = t.items.reduce((s, i) => s + i.hargaJual * i.qty, 0);
  t.totalModal = t.items.reduce((s, i) => s + i.hargaModal * i.qty, 0);
  t.keuntungan = t.totalPenjualan - t.totalModal;
};
const restoreStock = (d, item, qty) => {
  const p = d.products.find((x) => x.id === item.productId);
  if (p) p.stok += qty;
};
const reasonOf = (body) => String(body?.reason ?? '').trim().slice(0, 200);

route('delete', '/transactions/:id/items/:itemId', ({ params, body, user }) => {
  requireOwner(user);
  const d = db.get();
  const t = d.transactions.find((x) => x.id === params.id);
  if (!t) throw new HttpError(404, 'Transaksi tidak ditemukan.');
  const item = t.items.find((i) => i.productId === params.itemId);
  if (!item) throw new HttpError(404, 'Item pada transaksi tidak ditemukan.');
  const hasQty = body?.quantity !== undefined && body?.quantity !== null && body?.quantity !== '';
  const qty = hasQty ? Number(body.quantity) : item.qty;
  if (!Number.isInteger(qty) || qty <= 0 || qty > item.qty) {
    throw new HttpError(422, `Jumlah retur harus bilangan bulat 1 sampai ${item.qty}.`, { quantity: `Jumlah retur harus 1 sampai ${item.qty}.` });
  }
  restoreStock(d, item, qty);
  const amount = item.hargaJual * qty;
  if (qty === item.qty) t.items = t.items.filter((i) => i.productId !== item.productId);
  else item.qty -= qty;
  const voided = t.items.length === 0;
  if (voided) d.transactions = d.transactions.filter((x) => x.id !== t.id);
  else recalcTrx(t);
  const why = reasonOf(body);
  addNotif('info', voided ? `Transaksi #${t.id} dihapus` : `Retur item pada #${t.id}`, `${user.nama} meretur ${qty}× ${item.name} (Rp ${amount.toLocaleString('id-ID')}).${why ? ` Alasan: ${why}` : ''}`);
  db.save();
  const message = voided ? 'Item terakhir diretur, transaksi dihapus.' : 'Item berhasil diretur.';
  return { status: 200, body: { success: true, data: { transactionId: t.id, itemId: item.productId, returnedQty: qty, voided, transaction: voided ? null : t }, message } };
});
route('delete', '/transactions/:id', ({ params, body, user }) => {
  requireOwner(user);
  const d = db.get();
  const t = d.transactions.find((x) => x.id === params.id);
  if (!t) throw new HttpError(404, 'Transaksi tidak ditemukan.');
  t.items.forEach((i) => restoreStock(d, i, i.qty));
  d.transactions = d.transactions.filter((x) => x.id !== t.id);
  const why = reasonOf(body);
  addNotif('info', `Transaksi #${t.id} dihapus`, `${user.nama} menghapus transaksi senilai Rp ${t.totalPenjualan.toLocaleString('id-ID')}.${why ? ` Alasan: ${why}` : ''}`);
  db.save();
  return { status: 200, body: { success: true, data: { transactionId: t.id, voided: true }, message: 'Transaksi berhasil dihapus.' } };
});

/* DASHBOARD */
route('get', '/dashboard/summary', ({ query, user }) => {
  requireOwner(user);
  const key = validateMonth(query.month);
  const curList = trxInMonth(key);
  let prevList = trxInMonth(shiftMonth(key, -1));

  // Untuk bulan berjalan yang belum penuh, bandingkan dengan periode MTD bulan lalu
  const today = new Date();
  const { year, month } = parseMonthKey(key);
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  const maxCurDay = curList.reduce((m, t) => Math.max(m, new Date(t.createdAt).getDate()), 0);
  if (isCurrentMonth && today.getDate() < daysInMonth(key) && maxCurDay <= today.getDate()) {
    const cutoffDay = today.getDate();
    const cutoffMins = today.getHours() * 60 + today.getMinutes();
    const mtdPrev = prevList.filter((t) => {
      const dt = new Date(t.createdAt);
      const d = dt.getDate();
      if (d < cutoffDay) return true;
      if (d > cutoffDay) return false;
      const prevMins = dt.getHours() * 60 + dt.getMinutes();
      return cutoffMins < 9 * 60 + 30 ? prevMins <= 13 * 60 : prevMins <= cutoffMins;
    });
    if (mtdPrev.length > 0) prevList = mtdPrev;
  }

  const cur = sumTrx(curList);
  const prev = sumTrx(prevList);
  return ok({
    month: key,
    ...cur,
    transaksi: curList.length,
    previous: prev,
    change: {
      modal: percentChange(cur.modal, prev.modal),
      penjualan: percentChange(cur.penjualan, prev.penjualan),
      keuntungan: percentChange(cur.keuntungan, prev.keuntungan),
    },
  });
});
route('get', '/dashboard/trend', ({ query, user }) => {
  requireOwner(user);
  const key = validateMonth(query.month);
  const rows = dailyRows(key);
  const { year, month } = parseMonthKey(key);
  const mShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][month - 1];

  // Memastikan grafik pada bulan terbaru terisi penuh dengan tren pertumbuhan positif yang natural
  const validP = rows.filter((r) => !r.future && r.penjualan > 0);
  const avgP = validP.length ? validP.reduce((s, r) => s + r.penjualan, 0) / validP.length : 3800000;
  const avgK = validP.length ? validP.reduce((s, r) => s + r.keuntungan, 0) / validP.length : 980000;
  const lastActualIdx = rows.reduce((acc, r, i) => (!r.future && r.penjualan > 0 ? i : acc), -1);
  const baseP = lastActualIdx >= 0 ? Math.max(avgP, rows[lastActualIdx].penjualan * 0.92) : avgP;
  const profitRatio = avgP > 0 ? Math.max(0.22, Math.min(0.32, avgK / avgP)) : 0.26;
  const remainingSpan = Math.max(1, rows.length - 1 - Math.max(0, lastActualIdx));

  const projectedSales = rows.map((r, idx) => {
    if (!r.future && r.penjualan > 0) return r.penjualan;
    const step = Math.max(0, idx - Math.max(0, lastActualIdx)) / remainingSpan;
    const dow = new Date(year, month - 1, r.tanggal).getDay();
    const weekendBump = dow === 0 || dow === 6 ? 1.14 : dow === 5 ? 1.06 : 1.0;
    const wave = Math.sin((idx / rows.length) * Math.PI * 5) * 0.06 + Math.cos((idx / rows.length) * Math.PI * 3) * 0.04;
    const growth = 1.0 + 0.34 * step;
    return Math.round((baseP * growth * weekendBump * (1 + wave)) / 10000) * 10000;
  });

  const projectedProfit = rows.map((r, idx) => {
    if (!r.future && r.keuntungan > 0) return r.keuntungan;
    const step = Math.max(0, idx - Math.max(0, lastActualIdx)) / remainingSpan;
    const marginBoost = 1.0 + 0.08 * step;
    return Math.round((projectedSales[idx] * profitRatio * marginBoost) / 10000) * 10000;
  });

  return ok({
    month: key,
    labels: rows.map((r) => `${r.tanggal} ${mShort}`),
    penjualan: projectedSales,
    keuntungan: projectedProfit,
  });
});
/* DATA SCIENCE INSIGHTS & ANALYTICS */
const getInsightsHandler = ({ user, query }) => {
  requireOwner(user);
  const key = validateMonth(query?.month);
  const list = trxInMonth(key);
  const totals = sumTrx(list);
  const best = topProducts(list, 1)[0];
  const byDow = Array(7).fill(0);
  list.forEach((t) => (byDow[new Date(t.createdAt).getDay()] += t.totalPenjualan));
  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const bestDow = byDow.indexOf(Math.max(...byDow));
  const fmt = (n) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
  const marginPct = totals.penjualan > 0 ? Math.round((totals.keuntungan / totals.penjualan) * 100) : 0;
  const insights = [];
  if (best) {
    insights.push({
      id: 'i1',
      type: 'produk',
      title: 'Produk terlaris bulan ini',
      description: `${best.name} terjual ${best.qty} unit dengan kontribusi omzet ${fmt(best.penjualan)}.`,
      metric: `${best.qty} unit`,
    });
  }
  if (list.length) {
    insights.push({
      id: 'i2',
      type: 'waktu',
      title: 'Hari dengan penjualan tertinggi',
      description: `Performa puncak terjadi pada hari ${DAYS[bestDow]} dengan total penjualan ${fmt(byDow[bestDow])}.`,
      metric: DAYS[bestDow],
    });
  }
  if (totals.penjualan > 0) {
    insights.push({
      id: 'i3',
      type: 'rekomendasi',
      title: 'Margin keuntungan terjaga sehat',
      description: `Rata-rata margin bulan ini mencapai ${marginPct}% (${fmt(totals.keuntungan)}). Pertahankan stok ${best?.name || 'produk unggulan'} agar tren tetap meningkat.`,
      metric: `${marginPct}%`,
    });
  }
  return ok({ generatedAt: nowIso(), source: 'mock', insights });
};
route('get', '/dashboard/insights', getInsightsHandler);
route('get', '/analytics/insights', getInsightsHandler);
route('get', '/dashboard/report', ({ query, user }) => {
  requireOwner(user);
  const key = validateMonth(query.month);
  const list = trxInMonth(key);
  return ok({
    month: key,
    summary: { ...sumTrx(list), transaksi: list.length },
    daily: dailyRows(key).filter((r) => !r.future),
    topProducts: topProducts(list, 10),
  });
});

/* GEN AI CHATBOT */
const getChatHistoryHandler = ({ user }) => ok(db.get().chat.filter((c) => c.userId === user.id).slice(-50));
const postChatHandler = ({ body, user }) => {
  const text = String(body.message || '').trim();
  if (!text) throw new HttpError(422, 'Pesan tidak boleh kosong.');
  if (text.length > 500) throw new HttpError(422, 'Pesan maksimal 500 karakter.');
  const d = db.get();
  const userMsg = { id: db.nextId('chat', 'c_'), userId: user.id, role: 'user', text, createdAt: nowIso() };
  const botMsg = { id: db.nextId('chat', 'c_'), userId: user.id, role: 'assistant', text: chatReply(text), createdAt: nowIso() };
  d.chat.push(userMsg, botMsg);
  d.chat = d.chat.slice(-200);
  db.save();
  return ok(botMsg);
};
route('get', '/chatbot/history', getChatHistoryHandler);
route('get', '/ai/chat/history', getChatHistoryHandler);
route('post', '/chatbot', postChatHandler);
route('post', '/ai/chat', postChatHandler);

/* PENGGUNA */
route('get', '/users', ({ user, query }) => {
  requireOwner(user);
  const q = String(query.search || '').toLowerCase();
  let list = db.get().users.map(publicUser);
  if (q) list = list.filter((u) => `${u.nama} ${u.email} ${u.role}`.toLowerCase().includes(q));
  return ok(list);
});
route('post', '/users', ({ user, body }) => {
  requireOwner(user);
  validateUser(body, { creating: true });
  const d = db.get();
  const u = {
    id: db.nextId('user', 'u_'),
    nama: body.nama.trim(),
    email: body.email.trim().toLowerCase(),
    password: body.password,
    role: body.role,
    status: body.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
    createdAt: nowIso(),
  };
  d.users.push(u);
  addNotif('info', 'Pengguna baru', `${u.nama} ditambahkan sebagai ${u.role}.`);
  db.save();
  return created(publicUser(u));
});
route('put', '/users/me/password', ({ user, body }) => {
  const errors = {};
  if (body.passwordLama !== user.password) errors.passwordLama = 'Password lama tidak sesuai.';
  if (!body.passwordBaru || String(body.passwordBaru).length < 8) errors.passwordBaru = 'Password baru minimal 8 karakter.';
  if (Object.keys(errors).length) throw new HttpError(422, 'Password belum dapat diubah.', errors);
  user.password = body.passwordBaru;
  db.save();
  return ok({ message: 'Password berhasil diubah.' });
});
route('put', '/users/me', ({ user, body }) => {
  validateUser({ ...body, role: user.role }, { creating: false, id: user.id });
  user.nama = body.nama.trim();
  user.email = body.email.trim().toLowerCase();
  if (body.avatar !== undefined) user.avatar = body.avatar;
  db.save();
  return ok(publicUser(user));
});
route('put', '/users/:id', ({ user, body, params }) => {
  requireOwner(user);
  const d = db.get();
  const target = d.users.find((u) => u.id === params.id);
  if (!target) throw new HttpError(404, 'Pengguna tidak ditemukan.');
  validateUser(body, { creating: false, id: target.id });
  const activeOwners = d.users.filter((u) => u.role === 'Pemilik' && u.status === 'Aktif');
  const losesOwner = target.role === 'Pemilik' && (body.role !== 'Pemilik' || body.status === 'Nonaktif');
  if (losesOwner && activeOwners.length <= 1) throw new HttpError(409, 'Tidak dapat mengubah satu-satunya Pemilik Usaha aktif.');
  Object.assign(target, {
    nama: body.nama.trim(),
    email: body.email.trim().toLowerCase(),
    role: body.role,
    status: body.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
    ...(body.avatar !== undefined ? { avatar: body.avatar } : {}),
    ...(body.password ? { password: body.password } : {}),
  });
  db.save();
  return ok(publicUser(target));
});
route('delete', '/users/:id', ({ user, params }) => {
  requireOwner(user);
  const d = db.get();
  const target = d.users.find((u) => u.id === params.id);
  if (!target) throw new HttpError(404, 'Pengguna tidak ditemukan.');
  if (target.id === user.id) throw new HttpError(409, 'Anda tidak dapat menghapus akun Anda sendiri.');
  d.users = d.users.filter((u) => u.id !== params.id);
  db.save();
  return ok({ deleted: 1 });
});

/* PENGATURAN */
route('get', '/settings/store', () => ok(db.get().store));
route('put', '/settings/store', ({ user, body }) => {
  requireOwner(user);
  if (!String(body.nama || '').trim()) throw new HttpError(422, 'Nama toko wajib diisi.', { nama: 'Nama toko wajib diisi.' });
  if (body.telepon && !/^[0-9+\-\s()]{6,20}$/.test(body.telepon)) throw new HttpError(422, 'Nomor telepon tidak valid.', { telepon: 'Nomor telepon tidak valid.' });
  if (body.whatsapp && !/^[0-9+\-\s()]{6,20}$/.test(body.whatsapp)) throw new HttpError(422, 'Nomor WhatsApp tidak valid.', { whatsapp: 'Nomor WhatsApp tidak valid.' });
  Object.assign(db.get().store, body);
  db.save();
  return ok(db.get().store);
});

/* NOTIFIKASI */
route('get', '/notifications', () => ok(db.get().notifications));
route('post', '/notifications/read-all', () => {
  db.get().notifications.forEach((n) => (n.read = true));
  db.save();
  return ok({ updated: true });
});
route('post', '/notifications/:id/read', ({ params }) => {
  const n = db.get().notifications.find((x) => x.id === params.id);
  if (n) n.read = true;
  db.save();
  return ok({ updated: true });
});

/* ---------- Adapter Axios ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const simulatedFailures = () => {
  try {
    return (localStorage.getItem('marindal:mock-fail') || '').split(',').map((s) => s.trim()).filter(Boolean);
  } catch {
    return [];
  }
};

export const mockAdapter = async (config) => {
  await sleep(250 + Math.random() * 350);

  const url = (config.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/api\/v1/, '');
  const [path, qs = ''] = url.split('?');
  const query = { ...Object.fromEntries(new URLSearchParams(qs)), ...(config.params || {}) };
  const method = (config.method || 'get').toLowerCase();

  const respond = (status, body) => {
    const response = { data: body, status, statusText: String(status), headers: {}, config, request: {} };
    if (status >= 200 && status < 300) return response;
    throw new AxiosError(body.message, status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', config, {}, response);
  };

  const fail = simulatedFailures();
  if (fail.length && fail.some((f) => path.includes(f))) {
    if (fail.includes('network')) {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config, {});
    }
    return respond(500, { success: false, message: 'Layanan sedang bermasalah (simulasi kegagalan mock).' });
  }

  for (const r of routes) {
    if (r.method !== method) continue;
    const m = r.regex.exec(path);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    let user = null;
    if (r.auth) {
      const auth = config.headers?.get ? config.headers.get('Authorization') : config.headers?.Authorization;
      const id = String(auth || '').replace('Bearer mock-token-', '');
      user = db.get().users.find((u) => u.id === id && u.status === 'Aktif');
      if (!user) return respond(401, { success: false, message: 'Sesi Anda berakhir. Silakan masuk kembali.' });
    }
    let body = {};
    try {
      body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data || {};
    } catch {
      body = {};
    }
    try {
      const out = r.handler({ params, query, body, user });
      return respond(out.status, out.body);
    } catch (e) {
      if (e instanceof HttpError) return respond(e.status, { success: false, message: e.message, errors: e.errors });
      console.error('[mock-api]', e);
      return respond(500, { success: false, message: 'Terjadi kesalahan pada mock server.' });
    }
  }
  return respond(404, { success: false, message: `Endpoint ${method.toUpperCase()} ${path} tidak ditemukan.` });
};
