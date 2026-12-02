import { num } from './format';

/**
 * Perhitungan keranjang (dipakai kasir secara real-time).
 *  - Total Penjualan = Σ harga jual × qty
 *  - Total Modal     = Σ harga modal × qty
 *  - Keuntungan      = Total Penjualan − Total Modal
 * `cart` = [{ product, qty }]
 */
export const calcCart = (cart) => {
  let penjualan = 0;
  let modal = 0;
  let itemCount = 0;
  for (const line of cart) {
    const qty = Math.max(0, Math.floor(num(line.qty)));
    penjualan += num(line.product.hargaJual) * qty;
    modal += num(line.product.hargaModal) * qty;
    itemCount += qty;
  }
  return { penjualan, modal, keuntungan: penjualan - modal, itemCount };
};

/** Ringkasan satu transaksi tersimpan: nama item pertama + "+N" */
export const summarizeItems = (items = []) => {
  if (!items.length) return { label: '-', count: 0 };
  const count = items.reduce((s, i) => s + num(i.qty), 0);
  const first = items[0].name;
  return { label: items.length > 1 ? `${first} +${items.length - 1}` : first, count };
};

/** Validasi kuantitas dari input teks. Mengembalikan pesan error atau null. */
export const validateQty = (raw, stock) => {
  if (raw === '' || raw === null || raw === undefined) return 'Jumlah wajib diisi.';
  const n = Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n)) return 'Jumlah harus bilangan bulat.';
  if (n <= 0) return 'Jumlah minimal 1.';
  if (stock !== undefined && n > stock) return `Stok hanya tersedia ${stock}.`;
  return null;
};
