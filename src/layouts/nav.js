import { Calculator, FileText, History, LayoutDashboard, LineChart, Package, User } from 'lucide-react';

/** Menu sesuai desain Figma. `roles` menentukan siapa yang melihat menu tersebut. */
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Pemilik'] },
  { to: '/produk', label: 'Produk', icon: Package, roles: ['Pemilik', 'Karyawan'] },
  { to: '/catat-transaksi', label: 'Transaksi', icon: Calculator, roles: ['Pemilik', 'Karyawan'] },
  { to: '/riwayat-transaksi', label: 'Riwayat', icon: History, roles: ['Pemilik', 'Karyawan'] },
  { to: '/cetak-laporan', label: 'Laporan', icon: FileText, roles: ['Pemilik'] },
  { to: '/analisis-data', label: 'Analisis Data', icon: LineChart, roles: ['Pemilik'] },
  { to: '/kelola-pengguna', label: 'Pengguna', icon: User, roles: ['Pemilik'] },
];

export const roleLabel = (role) => (role === 'Pemilik' ? 'Pemilik Usaha' : 'Karyawan');
