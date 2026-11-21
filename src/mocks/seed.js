import { pad } from '../utils/format';

/** PRNG deterministik agar data seed konsisten */
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const CATEGORIES = [
  'Makanan Kucing',
  'Obat Kucing',
  'Aksesoris Kucing',
  'Perawatan Kucing',
  'Makanan Anjing',
];

// [nama, kategori, modal, jual, stok]
const PRODUCTS = [
  ['Whiskas Tuna Salmon', 'Makanan Kucing', 52000, 62000, 50],
  ['Whiskas Adult Ocean Fish 1,1 kg', 'Makanan Kucing', 48000, 58000, 40],
  ['Whiskas Pouch Mackerel 85 g', 'Makanan Kucing', 6500, 9000, 200],
  ['Royal Canin Kitten 2 kg', 'Makanan Kucing', 215000, 245000, 18],
  ['Royal Canin Indoor Adult 2 kg', 'Makanan Kucing', 190000, 220000, 22],
  ['Me-O Tuna 1,2 kg', 'Makanan Kucing', 38000, 46000, 60],
  ['Me-O Creamy Treats', 'Makanan Kucing', 3500, 5000, 120],
  ['Friskies Seafood Sensation 1 kg', 'Makanan Kucing', 32000, 40000, 35],
  ['Pro Plan Adult Chicken 1,5 kg', 'Makanan Kucing', 175000, 205000, 14],
  ['Felibite Kitten 1 kg', 'Makanan Kucing', 34000, 42000, 28],
  ['Obat Cacing Kucing', 'Obat Kucing', 26000, 34000, 43],
  ['Obat Combantrin Kucing', 'Obat Kucing', 17000, 23000, 57],
  ['Obat Kutu Kucing', 'Obat Kucing', 20000, 27000, 21],
  ['Vitamin Bulu Kucing', 'Obat Kucing', 30000, 40000, 30],
  ['Obat Tetes Mata Kucing', 'Obat Kucing', 18000, 25000, 25],
  ['Salep Jamur Kucing', 'Obat Kucing', 22000, 30000, 19],
  ['Tas Pink Kucing', 'Aksesoris Kucing', 40000, 55000, 22],
  ['Kalung Lonceng Kucing', 'Aksesoris Kucing', 8000, 15000, 53],
  ['Mainan Tongkat Bulu', 'Aksesoris Kucing', 9000, 16000, 45],
  ['Tempat Makan Keramik', 'Aksesoris Kucing', 22000, 35000, 30],
  ['Kandang Travel Kucing', 'Aksesoris Kucing', 120000, 165000, 8],
  ['Sikat Grooming Kucing', 'Aksesoris Kucing', 25000, 38000, 21],
  ['Cakaran Kucing Karton', 'Aksesoris Kucing', 35000, 50000, 17],
  ['Shampoo Kucing', 'Perawatan Kucing', 32000, 43000, 34],
  ['Pasir Kucing Wangi 5 L', 'Perawatan Kucing', 24000, 34000, 60],
  ['Pasir Kucing Gumpal 10 L', 'Perawatan Kucing', 52000, 68000, 40],
  ['Parfum Kucing', 'Perawatan Kucing', 20000, 30000, 26],
  ['Tisu Basah Hewan', 'Perawatan Kucing', 12000, 19000, 70],
  ['Pedigree Adult 1,5 kg', 'Makanan Anjing', 56000, 68000, 30],
  ['Pedigree Dentastix', 'Makanan Anjing', 8000, 12000, 90],
  ['Royal Canin Maxi Adult 4 kg', 'Makanan Anjing', 380000, 430000, 9],
];

const EMPLOYEES = [
  { id: 'u_1', nama: 'Dini Ayu Lestari', email: 'pemilik@marindal.id', password: 'pemilik123', role: 'Pemilik', status: 'Aktif' },
  { id: 'u_2', nama: 'Rizky Pratama', email: 'karyawan@marindal.id', password: 'karyawan123', role: 'Karyawan', status: 'Aktif' },
  { id: 'u_3', nama: 'Putri Maharani', email: 'putri@marindal.id', password: 'putri12345', role: 'Karyawan', status: 'Aktif' },
  { id: 'u_4', nama: 'Andi Saputra', email: 'andi@marindal.id', password: 'andi123456', role: 'Karyawan', status: 'Nonaktif' },
];

const roundTo500 = (n) => Math.round(n / 500) * 500;

export const SEED_VERSION = 1;

export const buildSeed = () => {
  const rand = mulberry32(2026);
  const now = new Date();
  const dayMs = 86400000;

  const users = EMPLOYEES.map((u, i) => ({
    ...u,
    createdAt: new Date(now.getTime() - (200 - i * 10) * dayMs).toISOString(),
  }));

  const products = PRODUCTS.map(([nama, kategori, hargaModal, hargaJual, stok], i) => ({
    id: `p_${pad(i + 1)}`,
    kode: `PT-${String(i + 1).padStart(3, '0')}-${100000 + Math.floor(rand() * 899999)}`,
    nama,
    kategori,
    hargaModal,
    hargaJual,
    stok,
    imageUrl: '',
    createdAt: new Date(now.getTime() - Math.floor(rand() * 120 + 1) * dayMs).toISOString(),
  }));

  // Transaksi 100 hari terakhir. Harga modal historis untuk transaksi lama dibuat
  // sedikit lebih rendah agar terlihat bahwa histori tidak dihitung ulang.
  const staff = users.filter((u) => u.role === 'Karyawan' && u.status === 'Aktif').concat(users[0]);
  const transactions = [];
  let seq = 1000;
  for (let d = 100; d >= 0; d--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const count = Math.floor(2 + rand() * (weekend ? 7 : 5));
    const times = Array.from({ length: count }, () => 9 * 60 + Math.floor(rand() * 11 * 60)).sort((a, b) => a - b);
    for (const minutes of times) {
      const when = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minutes / 60), minutes % 60);
      if (when.getTime() > now.getTime()) continue;
      const lineCount = 1 + Math.floor(rand() * 3.4);
      const picked = new Set();
      const items = [];
      for (let k = 0; k < lineCount; k++) {
        const p = products[Math.floor(rand() * products.length)];
        if (picked.has(p.id)) continue;
        picked.add(p.id);
        const qty = 1 + Math.floor(rand() * (p.hargaJual < 20000 ? 5 : p.hargaJual < 70000 ? 3 : 2));
        const factor = d > 60 ? 0.95 : d > 30 ? 0.98 : 1;
        items.push({
          productId: p.id,
          name: p.nama,
          qty,
          hargaModal: roundTo500(p.hargaModal * factor),
          hargaJual: p.hargaJual,
        });
      }
      const totalPenjualan = items.reduce((s, i) => s + i.hargaJual * i.qty, 0);
      const totalModal = items.reduce((s, i) => s + i.hargaModal * i.qty, 0);
      const emp = staff[Math.floor(rand() * staff.length)];
      seq += 1;
      transactions.push({
        id: `TRX-${seq}`,
        createdAt: when.toISOString(),
        employeeId: emp.id,
        employeeName: emp.nama,
        items,
        totalModal,
        totalPenjualan,
        keuntungan: totalPenjualan - totalModal,
      });
    }
  }

  const notifications = [
    {
      id: 'n_1',
      type: 'info',
      title: 'Selamat datang di Pawlet',
      message: 'Catat transaksi harian dan pantau modal, penjualan, serta keuntungan secara otomatis.',
      createdAt: new Date(now.getTime() - 2 * dayMs).toISOString(),
      read: false,
    },
    {
      id: 'n_2',
      type: 'info',
      title: 'Rekap bulanan siap',
      message: 'Rekap penjualan bulan lalu sudah tersedia di menu Cetak Laporan.',
      createdAt: new Date(now.getTime() - 5 * dayMs).toISOString(),
      read: false,
    },
  ];

  return {
    version: SEED_VERSION,
    users,
    products,
    transactions,
    notifications,
    chat: [],
    counters: { trx: seq, product: products.length, user: users.length, notif: notifications.length, chat: 0 },
    store: {
      nama: 'Marindal Petshop',
      alamat: 'Medan Amplas, Kota Medan, Sumatera Utara',
      telepon: '',
      whatsapp: '',
      jamOperasional: '09.00 – 20.00 WIB',
      catatanStruk: 'Terima kasih sudah berbelanja di Marindal Petshop!',
    },
  };
};
