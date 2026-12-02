import { monthLabel, num, numberId, rupiah, toCsv } from './format';

/** Mengubah respons /dashboard/report menjadi CSV yang bisa dibuka di Excel. */
export const reportToCsv = (report) => {
  const rows = [
    ['Laporan Penjualan Marindal Petshop'],
    ['Periode', monthLabel(report.month)],
    [],
    ['Total Modal', num(report.summary.modal)],
    ['Total Penjualan', num(report.summary.penjualan)],
    ['Total Keuntungan', num(report.summary.keuntungan)],
    ['Jumlah Transaksi', num(report.summary.transaksi)],
    [],
    ['Rekap Harian'],
    ['Tanggal', 'Jumlah Transaksi', 'Total Modal', 'Total Penjualan', 'Keuntungan'],
    ...report.daily.map((d) => [d.tanggal, d.transaksi, d.modal, d.penjualan, d.keuntungan]),
    [],
    ['Produk Terlaris'],
    ['Produk', 'Qty Terjual', 'Penjualan', 'Keuntungan'],
    ...report.topProducts.map((p) => [p.name, p.qty, p.penjualan, p.keuntungan]),
  ];
  return toCsv(rows);
};

export { rupiah, numberId };
