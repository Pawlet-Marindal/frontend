<p align="center">
  <img src="public/pawlet-clear-text-logo.png" alt="Logo Pawlet" height="56" />
</p>

<h1 align="center">Pawlet — Aplikasi Kasir &amp; Pencatatan Penjualan Marindal Petshop</h1>

<p align="center">
  Front-end aplikasi kasir (POS), pengelolaan stok produk, pelacakan modal–penjualan–keuntungan otomatis, laporan bulanan, serta insight analitik untuk <strong>Marindal Petshop</strong> (Capstone Project <code>A26-CS061</code>).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3.4" />
  <img src="https://img.shields.io/badge/Chart.js-4.6-FF6384?logo=chartdotjs&logoColor=white" alt="Chart.js 4.6" />
</p>

<p align="center">
  <img src="public/login-mockup-hd.webp" alt="Pratinjau Dashboard Performa Penjualan Pawlet" width="100%" />
</p>

---

## Tentang Proyek

**Pawlet** adalah antarmuka web modern untuk membantu operasional harian **Marindal Petshop** — mulai dari pencatatan transaksi kasir, manajemen inventaris produk, hingga pemantauan performa keuangan toko secara *real-time*.

### Mengapa Proyek Ini Berguna

- **Perhitungan keuangan otomatis & akurat**: Modal, omzet penjualan, dan keuntungan bersih dihitung otomatis di setiap transaksi. Perubahan harga modal produk di kemudian hari **tidak mengubah histori transaksi lama** (menggunakan *snapshot* harga saat transaksi tercatat).
- **Kontrol akses berbasis peran (RBAC)**: Memisahkan alur kerja **Pemilik Usaha** (akses penuh ke analitik, laporan, dan manajemen pengguna) dan **Karyawan** (fokus operasional produk, kasir, dan riwayat transaksi).
- **Siap dijalankan mandiri maupun terhubung ke Back-End**: Dilengkapi **Mock API in-browser (`localStorage`)** yang mengikuti kontrak response API sungguhan, sehingga front-end dapat langsung diuji dan dipratinjau tanpa harus menyalakan server Back-End terlebih dahulu.
- **Analitik & asisten bisnis**: Menyediakan grafik tren penjualan/keuntungan harian, kartu *Insight & Rekomendasi*, serta widget chatbot interaktif untuk menanyakan ringkasan performa toko.

---

## Fitur Utama

| Modul | Rute | Akses Peran | Ringkasan Fitur |
| --- | --- | --- | --- |
| **Autentikasi** | `/login` | Publik | Login berbasis token, opsi *Ingat Saya*, lupa password, dan deteksi sesi berakhir otomatis. |
| **Dashboard Performa** | `/dashboard` | Pemilik Usaha | Ringkasan KPI (Total Modal, Penjualan, Keuntungan + perbandingan bulan lalu), grafik tren harian interaktif, daftar transaksi terbaru, *Insight & Rekomendasi*, unduh CSV, dan Chatbot Widget. |
| **Kelola Produk** | `/produk` | Pemilik & Karyawan | Ringkasan stok & pembeli 7 hari terakhir, pencarian, filter kategori, tambah/edit/hapus produk (termasuk hapus massal), kalkulator margin otomatis, dan foto produk. |
| **Catat Transaksi (Kasir)** | `/catat-transaksi` | Pemilik & Karyawan | Katalog produk dengan indikator stok (*Habis* / *Menipis*), keranjang belanja interaktif, validasi stok *real-time*, dan penyimpanan transaksi otomatis memotong stok. |
| **Riwayat Transaksi** | `/riwayat-transaksi` | Pemilik & Karyawan | Pencarian struk, filter bulan & karyawan, panel detail struk, ekspor CSV, serta retur item / hapus transaksi dengan pengembalian stok otomatis (khusus Pemilik). |
| **Cetak Laporan** | `/cetak-laporan` | Pemilik Usaha | Rekap bulanan modal, penjualan, keuntungan, rincian harian, daftar produk terlaris, ekspor CSV, dan tampilan siap cetak (*print-friendly*). |
| **Kelola Pengguna** | `/kelola-pengguna` | Pemilik Usaha | Manajemen akun Pemilik & Karyawan (tambah, edit, ubah status Aktif/Nonaktif, hapus dengan proteksi pemilik aktif terakhir). |
| **Pengaturan** | `/pengaturan` | Pemilik & Karyawan | Pengaturan profil toko, profil akun & ganti password, serta preferensi tampilan aplikasi. |

---

## Teknologi yang Digunakan

- **Framework & Build**: [React 19](https://react.dev/), [Vite 8](https://vite.dev/), [React Router 7](https://reactrouter.com/)
- **Styling & Animasi**: [Tailwind CSS 3.4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lenis](https://lenis.darkroom.engineering/), [Lucide React](https://lucide.dev/), `@fontsource-variable/nunito-sans`
- **Visualisasi Data**: [Chart.js](https://www.chartjs.org/) & `react-chartjs-2`
- **HTTP Client**: [Axios](https://axios-http.com/) dengan normalisasi error terpusat dan dukungan switch Mock Adapter

---

## Memulai (Getting Started)

### Prasyarat

Pastikan perangkat Anda telah terpasang:

- [Node.js](https://nodejs.org/) versi **18 LTS** atau lebih baru (disarankan **Node.js 20+**)
- **npm** (terpasang otomatis bersama Node.js)

### 1. Kloning Repositori

```bash
git clone https://github.com/kaelumi17/pawlet-marindal-petshop.git
cd pawlet-marindal-petshop
```

### 2. Instalasi Dependensi

```bash
npm install
```

### 3. Konfigurasi Variabel Lingkungan

Salin berkas [`.env.example`](.env.example) menjadi `.env`:

```bash
cp .env.example .env
```

> [!NOTE]
> Di Windows PowerShell, gunakan `Copy-Item .env.example .env`.

Daftar variabel lingkungan yang didukung:

| Variabel | Nilai Default | Keterangan |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:5000/api/v1` | URL dasar Express Back-End API saat terhubung ke server sungguhan. |
| `VITE_USE_MOCK` | `true` | `true` untuk memakai mock data lokal (`localStorage`), `false` untuk mengirim request ke Back-End API. |

### 4. Menjalankan Server Pengembangan

```bash
npm run dev
```

Buka browser dan kunjungi `http://localhost:5173`.

---

## Akun Demo (Mode Mock)

Saat `VITE_USE_MOCK=true`, aplikasi menyediakan data dummy siap pakai (31 produk petshop beserta gambarnya dan histori transaksi 4 bulan penuh September–Desember 2026). Gunakan salah satu akun berikut pada halaman `/login`:

| Peran | Nama | Email | Password | Status |
| --- | --- | --- | --- | --- |
| **Pemilik Usaha** | Dini Ayu Lestari | `pemilik@marindal.id` | `pemilik123` | Aktif |
| **Karyawan** | Rizky Pratama | `karyawan@marindal.id` | `karyawan123` | Aktif |
| **Karyawan** | Putri Maharani | `putri@marindal.id` | `putri12345` | Aktif |
| **Karyawan** | Andi Saputra | `andi@marindal.id` | `andi123456` | Nonaktif (untuk uji blokir akun) |

> [!TIP]
> Untuk mengatur ulang seluruh data mock ke kondisi awal kapan saja, buka DevTools Console browser lalu jalankan:
> ```js
> window.__resetMockDb()
> ```

---

## Skrip yang Tersedia

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite di `http://localhost:5173` dengan *Hot Module Replacement*. |
| `npm run build` | Mem-build aplikasi untuk produksi ke direktori `dist/`. |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil build produksi di `dist/`. |

---

## Struktur Proyek

```text
.
├── public/                     # Aset statis publik, logo, gambar login, _headers, _redirects
├── src/
│   ├── assets/                 # Aset gambar & ikon SVG yang dibundle oleh Vite
│   ├── components/             # Komponen UI reusable (Modal, Field, TrendChart, ProductThumb, dll.)
│   ├── context/                # React Context (Auth, Notification, Prefs, Toast)
│   ├── hooks/                  # Custom hooks (useFetch, useDebounce, useClickOutside, useSmoothScroll)
│   ├── layouts/                # Layout aplikasi (AppLayout, Sidebar, Topbar, konfigurasi navigasi)
│   ├── mocks/                  # Mock database in-browser (db.js, seed.js, mockApi.js)
│   ├── pages/                  # Halaman utama (Login, Dashboard, Products, Cashier, History, Report, Users, Settings)
│   ├── services/               # Abstraksi panggilan API Axios (auth, dashboard, product, transaction, user, analytics, chatbot)
│   ├── utils/                  # Utilitas format Rupiah/tanggal, kalkulasi keranjang, dan generator CSV
│   ├── App.jsx                 # Definisi rute & proteksi peran (lazy loading halaman)
│   ├── index.css               # Konfigurasi Tailwind CSS & utility styling global
│   └── main.jsx                # Entry point aplikasi React
├── .env.example                # Template variabel lingkungan
├── index.html                  # Template HTML utama beserta preload aset penting
├── package.json                # Metadata proyek, dependensi, dan skrip npm
├── tailwind.config.js          # Konfigurasi tema warna & tipografi Tailwind CSS
└── vite.config.js              # Konfigurasi build dan server Vite
```

---

## Integrasi Back-End & Deployment

### Menghubungkan ke Back-End API

1. Ubah `VITE_USE_MOCK=false` dan arahkan `VITE_API_BASE_URL` ke alamat server Express API Anda di berkas `.env`.
2. Seluruh service di [`src/services/`](src/services/) mengharapkan format *envelope* JSON berikut:
   - **Sukses**: `{ "success": true, "data": ..., "meta": { ... } }`
   - **Gagal**: `{ "success": false, "message": "...", "errors": { "field": "pesan" } }`
3. Daftar endpoint yang digunakan dapat dilihat langsung pada [`src/mocks/mockApi.js`](src/mocks/mockApi.js) (`/auth/*`, `/products/*`, `/transactions/*`, `/dashboard/*`, `/analytics/insights`, `/chatbot/*`, `/users/*`, `/settings/store`, dan `/notifications/*`).

### Deployment (SPA Hosting)

Proyek ini sudah menyertakan konfigurasi siap pakai di direktori `public/`:

- [`public/_redirects`](public/_redirects): Mengarahkan semua rute SPA ke `/index.html` (mendukung Netlify / Cloudflare Pages).
- [`public/_headers`](public/_headers): Mengatur *cache immutable* jangka panjang untuk aset statis di `/assets/*` dan gambar mockup halaman login.

---

## Bantuan & Pelaporan Masalah

Jika menemukan bug, kendala instalasi, atau memiliki pertanyaan terkait penggunaan aplikasi:

- Buka tiket baru melalui [GitHub Issues](https://github.com/kaelumi17/pawlet-marindal-petshop/issues).
- Sertakan langkah reproduksi, tangkapan layar (jika relevan), versi Node.js, dan mode yang digunakan (`VITE_USE_MOCK=true` atau `false`).

---

## Kontribusi & Pemelihara

Proyek ini dikembangkan dan dipelihara oleh tim **Capstone Project `A26-CS061`** untuk **Marindal Petshop**.

Kontribusi dan saran perbaikan sangat terbuka:

1. *Fork* repositori ini.
2. Buat *branch* fitur baru (`git checkout -b feat/nama-fitur`).
3. *Commit* perubahan Anda dengan pesan yang jelas (`git commit -m "feat: tambah fitur X"`).
4. *Push* ke *branch* tersebut (`git push origin feat/nama-fitur`).
5. Ajukan *Pull Request* ke branch `main`.

> [!IMPORTANT]
> Sebelum mengajukan *Pull Request*, pastikan `npm run build` berjalan sukses tanpa error dan tidak ada berkas sensitif (seperti `.env`) yang ikut ter-commit.
