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

// [nama, kategori, modal, jual, stok, imageUrl]
const PRODUCTS = [
  [
    'Whiskas Tuna Salmon',
    'Makanan Kucing',
    52000,
    62000,
    50,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/103/MTA-167036187/whiskas_whiskas_tuna_-_salmon_1-2_kg_full01_pjswf872.jpg',
  ],
  [
    'Whiskas Adult Ocean Fish 1,1 kg',
    'Makanan Kucing',
    48000,
    58000,
    40,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-3370847/whiskas_whiskas_ocean_fish_kucing_400gr_full01_dv35lrng.jpg',
  ],
  [
    'Whiskas Pouch Mackerel 85 g',
    'Makanan Kucing',
    6500,
    9000,
    200,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-26452801/whiskas_whiskas_pouch_mackerel_80gr_full01_lpi72zv3.jpg',
  ],
  [
    'Royal Canin Kitten 2 kg',
    'Makanan Kucing',
    215000,
    245000,
    18,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//100/MTA-35713945/royal_canin_royal_canin_kitten_-2kg_-_0-4kg-_dry_makanan_anak_kucing_full01_egfh41jn.jpg',
  ],
  [
    'Royal Canin Indoor Adult 2 kg',
    'Makanan Kucing',
    190000,
    220000,
    22,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-48573166/royal_canin_royal_canin_indoor_27_-4_kg-_makanan_kucing_full01_yoyoa8j.webp',
  ],
  [
    'Me-O Tuna 1,2 kg',
    'Makanan Kucing',
    38000,
    46000,
    60,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//94/MTA-6353850/meo_makanan_kucing_meo_tuna_1-2kg_full02_ircpahw4.jpg',
  ],
  [
    'Me-O Creamy Treats',
    'Makanan Kucing',
    3500,
    5000,
    120,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/99/MTA-184071284/br-m036969-11834_me-o-creamy-t-tuna-w-scallop-4x15gr_full01-09835b17.webp',
  ],
  [
    'Friskies Seafood Sensation 1 kg',
    'Makanan Kucing',
    32000,
    40000,
    35,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/108/MTA-184089536/br-m036969-11408_friskies-seafood-sensation-1kg-ns_full01-ffd11393.webp',
  ],
  [
    'Pro Plan Adult Chicken 1,5 kg',
    'Makanan Kucing',
    175000,
    205000,
    14,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//113/MTA-41699867/brd-44261_proplan-adult-chicken-flavor-repack-1-kg-purina-makanan-kucing-dry-foo_full01.jpg',
  ],
  [
    'Felibite Kitten 1 kg',
    'Makanan Kucing',
    34000,
    42000,
    28,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/97/MTA-182560371/felibite_felibite_mother_kitten_cat_food_kitten_makanan_anak_kucing_full01_b267v3qb.jpg',
  ],
  [
    'Obat Cacing Kucing',
    'Obat Kucing',
    26000,
    34000,
    43,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//106/MTA-23679358/drontal_drontal_cat_obat_cacing_kucing_dewormer_per_tablet_bayer_original_asli_full01_j0xb24dd.jpg',
  ],
  [
    'Obat Combantrin Kucing',
    'Obat Kucing',
    17000,
    23000,
    57,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//101/MTA-86950225/br-m036969-10250_combantrin-125-mg-strip-4-tablet_full01.jpg',
  ],
  [
    'Obat Kutu Kucing',
    'Obat Kucing',
    20000,
    27000,
    21,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-70665607/frontline_plus_frontline_plus_cat_1_tube_-_obat_kutu_-_caplak_untuk_kucing_-usia_8_minggu_ke_atas-_full01_wdr7avia.jpg',
  ],
  [
    'Vitamin Bulu Kucing',
    'Obat Kucing',
    30000,
    40000,
    30,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//105/MTA-44909267/no_brand_vitamin_bulu_kucing_dan_anjing_megaderm_virbac_4ml_mega_derm_4_ml_full01_kq5owbkq.jpg',
  ],
  [
    'Obat Tetes Mata Kucing',
    'Obat Kucing',
    18000,
    25000,
    25,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//103/MTA-38299035/brd-44261_trixin-drop-cat-10-ml-obat-tetes-mata-hidung-kucing_full01.jpg',
  ],
  [
    'Salep Jamur Kucing',
    'Obat Kucing',
    22000,
    30000,
    19,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-28158600/brand_ketovar_10gr_-_salep_antijamur_-_scabies_kucing_anjing_full01_t2g494jk.webp',
  ],
  [
    'Tas Pink Kucing',
    'Aksesoris Kucing',
    40000,
    55000,
    22,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//93/MTA-72524442/tidak_ada_merk_tas_hewan_kucing_anjing_ransel_astronot_full01_fd61ae72.jpg',
  ],
  [
    'Kalung Lonceng Kucing',
    'Aksesoris Kucing',
    8000,
    15000,
    53,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//104/MTA-56295760/oem_oem_sk-c566_kalung_kucing_lonceng_motif_jejak_kucing_cat_paw_-_kalung_lonceng_kucing_kitten_aksesoris_hewan_peliharaan_full16_h6xeqch7.jpg',
  ],
  [
    'Mainan Tongkat Bulu',
    'Aksesoris Kucing',
    9000,
    16000,
    45,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//catalog-image/103/MTA-109542459/no_brand_cat_toys_stick_teaser_tongkat_interaktif_lonceng_bulu_mainan_kucing_cat_scrather_full01_pfg6ir3.jpg',
  ],
  [
    'Tempat Makan Keramik',
    'Aksesoris Kucing',
    22000,
    35000,
    30,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-160987256/petkit_petkit_ceramic_bowl_cherry_pink_full01_u8mj7361.webp',
  ],
  [
    'Kandang Travel Kucing',
    'Aksesoris Kucing',
    120000,
    165000,
    8,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//catalog-image/102/MTA-100838629/no_brand_pet-cargo-pet-carrier-kandang-kucing-untuk-membawa-hewan-peliharaan_full00_850BEACA-1C0D-4F8C-A4D2-67F29CF655F1.jpg',
  ],
  [
    'Sikat Grooming Kucing',
    'Aksesoris Kucing',
    25000,
    38000,
    21,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/103/MTA-182937063/brd-33364_blow-oval-slicker-brush-bl04-sisir-grooming-hewan_full01-60f0ceab.webp',
  ],
  [
    'Cakaran Kucing Karton',
    'Aksesoris Kucing',
    35000,
    50000,
    17,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/99/MTA-180784241/angola_angola-garukan-kucing-m33-m35-cat-scratcher-papan-garukan-kucing_full01.jpg',
  ],
  [
    'Shampoo Kucing',
    'Perawatan Kucing',
    32000,
    43000,
    34,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//catalog-image/79/MTA-22123411/raid_all_shampoo_kucing_raid_all_cat_medicated_shampoo_250_ml_full01_gauy99t1.jpg',
  ],
  [
    'Pasir Kucing Wangi 5 L',
    'Perawatan Kucing',
    24000,
    34000,
    60,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/119/MTA-185566889/coucou_full01.webp',
  ],
  [
    'Pasir Kucing Gumpal 10 L',
    'Perawatan Kucing',
    52000,
    68000,
    40,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//98/MTA-22299245/markotops_pasir_kucing_gumpal_wangi_markotop_10lt_cat_sand_10_lt_non_cub_n_kit_full01_hw0zbfkc.jpg',
  ],
  [
    'Parfum Kucing',
    'Perawatan Kucing',
    20000,
    30000,
    26,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/104/MTA-179308291/catpow_catpow_parfum_pow_mawlone_sniffy_eau_de_pawpume_100ml-parfum_spray_kucing_-_anjing_full01_mhd3lavl.jpg',
  ],
  [
    'Tisu Basah Hewan',
    'Perawatan Kucing',
    12000,
    19000,
    70,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/100/MTA-183074463/hagen_-_logan_hahale_kill_bacteria_pet_wet_wipes_tissue_80pcs_pet_care_wipes_kill_bacteria_pet_wet_tissue_pet_cleaning_-_tisu_basah_anjing_kucing_80_lembar_full01_bqwxio23.webp',
  ],
  [
    'Pedigree Adult 1,5 kg',
    'Makanan Anjing',
    56000,
    68000,
    30,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/108/MTA-183499155/pedigree_pedigree_beef_-_veg_1-5kg_-_dog_dry_food_rasa_daging_-_sayur_untuk_anjing_dewasa_full25_j53f053d.webp',
  ],
  [
    'Pedigree Dentastix',
    'Makanan Anjing',
    8000,
    12000,
    90,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//115/MTA-46946779/br-m036969-04258_pedigree-dentastix-for-adult-dog-snack-treat-camilan-anjing-dewasa_full01.jpg',
  ],
  [
    'Royal Canin Maxi Adult 4 kg',
    'Makanan Anjing',
    380000,
    430000,
    9,
    'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-116658588/royal_canin_royal_canin_maxi_adult_-10kg-_dry_makanan_anjing_dewasa_-_size_health_nutrition_full01_ij83i512.jpg',
  ],
];

const EMPLOYEES = [
  { id: 'u_1', nama: 'Dini Ayu Lestari', email: 'pemilik@marindal.id', password: 'pemilik123', role: 'Pemilik', status: 'Aktif' },
  { id: 'u_2', nama: 'Rizky Pratama', email: 'karyawan@marindal.id', password: 'karyawan123', role: 'Karyawan', status: 'Aktif' },
  { id: 'u_3', nama: 'Putri Maharani', email: 'putri@marindal.id', password: 'putri12345', role: 'Karyawan', status: 'Aktif' },
  { id: 'u_4', nama: 'Andi Saputra', email: 'andi@marindal.id', password: 'andi123456', role: 'Karyawan', status: 'Nonaktif' },
];

const roundTo500 = (n) => Math.round(n / 500) * 500;

export const SEED_VERSION = 3;

export const buildSeed = () => {
  const rand = mulberry32(202604);
  const now = new Date();
  const dayMs = 86400000;

  const users = EMPLOYEES.map((u, i) => ({
    ...u,
    createdAt: new Date(now.getTime() - (200 - i * 10) * dayMs).toISOString(),
  }));

  const products = PRODUCTS.map(([nama, kategori, hargaModal, hargaJual, stok, imageUrl], i) => ({
    id: `p_${pad(i + 1)}`,
    kode: `PT-${String(i + 1).padStart(3, '0')}-${100000 + Math.floor(rand() * 899999)}`,
    nama,
    kategori,
    hargaModal,
    hargaJual,
    stok,
    imageUrl: imageUrl || '',
    createdAt: new Date(now.getTime() - Math.floor(rand() * 120 + 1) * dayMs).toISOString(),
  }));

  // Transaksi 125 hari terakhir dengan tren pertumbuhan penjualan yang sehat & konsisten
  // dari bulan ke bulan serta momentum naik sepanjang bulan berjalan.
  const staff = users.filter((u) => u.role === 'Karyawan' && u.status === 'Aktif').concat(users[0]);
  const transactions = [];
  let seq = 1000;
  const totalDays = 125;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // Produk unggulan dengan margin sehat & permintaan tinggi di petshop
  const featuredIndices = [0, 1, 2, 5, 6, 7, 10, 12, 13, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 29];

  for (let d = totalDays; d >= 0; d--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
    const dow = day.getDay();
    const weekend = dow === 0 || dow === 6;
    const friday = dow === 5;

    const progress = (totalDays - d) / totalDays; // 0.0 (4 bulan lalu) -> 1.0 (hari ini)
    const daysInThisMonth = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
    const monthProgress = (day.getDate() - 1) / Math.max(1, daysInThisMonth - 1);

    // Pertumbuhan bertahap ~20-25% antar bulan + tren naik intra-bulan + lonjakan akhir pekan
    const macroGrowth = 0.60 + 0.50 * progress;
    const intraGrowth = 0.88 + 0.24 * monthProgress;
    const recentMomentum = d <= 6 ? 1.14 : 1.0;
    const dayBoost = weekend ? 1.22 : friday ? 1.08 : 1.0;
    let count = Math.max(3, Math.round((4.3 + rand() * 1.4) * macroGrowth * intraGrowth * recentMomentum * dayBoost));
    if (d === 0 && nowMinutes < 9 * 60 + 30) {
      count = Math.max(2, Math.round(count * 0.45));
    }

    const times = Array.from({ length: count }, (_, idx) => {
      if (d === 0 && nowMinutes < 9 * 60 + 30) {
        const span = Math.max(15, nowMinutes - 10);
        return Math.min(nowMinutes - 2, Math.floor(((idx + 1) / (count + 1)) * span));
      }
      return 9 * 60 + Math.floor(rand() * 11 * 60);
    }).sort((a, b) => a - b);

    // Efisiensi biaya modal membaik pada bulan terbaru sehingga rasio keuntungan meningkat
    const modalFactor = d > 62 ? 1.08 : d > 30 ? 1.04 : 1;

    for (const minutes of times) {
      if (minutes < 0) continue;
      const when = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minutes / 60), minutes % 60);
      if (when.getTime() > now.getTime()) continue;

      const lineCount = 2 + Math.floor(rand() * (1.8 + 0.7 * progress));
      const picked = new Set();
      const items = [];
      for (let k = 0; k < lineCount; k++) {
        const useFeatured = rand() < 0.45 + 0.2 * progress;
        const p = useFeatured
          ? products[featuredIndices[Math.floor(rand() * featuredIndices.length)]]
          : products[Math.floor(rand() * products.length)];
        if (picked.has(p.id)) continue;
        picked.add(p.id);
        const baseMaxQty = p.hargaJual < 20000 ? 5 : p.hargaJual < 70000 ? 3 : 2;
        const qty = 1 + Math.floor(rand() * (baseMaxQty + (progress > 0.7 ? 0.5 : 0)));
        items.push({
          productId: p.id,
          name: p.nama,
          qty,
          hargaModal: roundTo500(p.hargaModal * modalFactor),
          hargaJual: p.hargaJual,
        });
      }
      if (!items.length) continue;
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
