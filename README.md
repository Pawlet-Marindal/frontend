# Pawlet — Front-End Marindal Petshop

Front-End aplikasi web pencatatan penjualan dengan perhitungan otomatis **modal, penjualan, keuntungan**, dan rekap bulanan (Capstone Project A26-CS061).
Hanya Front-End: Back-End (Node.js/MySQL), Data Science, dan AI Engineer dikerjakan terpisah.

**Stack:** React + Vite · Tailwind CSS 3 · Chart.js (`react-chartjs-2`) · Framer Motion · Axios · Nunito Sans.

## Menjalankan secara lokal

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build produksi → dist/
npm run preview    # uji hasil build
```

> Di PowerShell yang memblokir script, gunakan `npm.cmd` sebagai pengganti `npm`.

### Akun demo (mode mock)

| Peran | Email | Password | Halaman awal |
| --- | --- | --- | --- |
| Pemilik Usaha | `pemilik@marindal.id` | `pemilik123` | Dashboard |
| Karyawan | `karyawan@marindal.id` | `karyawan123` | Catat Transaksi |

Halaman login juga menyediakan tombol "Masuk sebagai Pemilik/Karyawan" saat mode mock aktif.

## Mode Mock vs Back-End Sungguhan

Diatur lewat `.env` (salin dari `.env.example`):

```env
VITE_USE_MOCK_API=true                       # true = data mock (localStorage)
VITE_API_BASE_URL=http://localhost:3000/api/v1   # dipakai saat mock = false
```

- **Mock (`true`)**: Axios memakai *custom adapter* (`src/mocks/mockApi.js`) yang meniru Back-End (latensi, validasi, 401/403/404/422, stok, snapshot harga). Data tersimpan di `localStorage` (kunci `marindal:mock-db`) dan bertahan setelah reload. Reset data: jalankan `window.__resetMockDb()` di console browser.
- **Live (`false`)**: seluruh service memanggil `VITE_API_BASE_URL` apa adanya — tidak ada perubahan kode di halaman/komponen. Restart `npm run dev` setelah mengubah `.env`.
- **Simulasi gagal (mock)**: di console jalankan `localStorage.setItem('marindal:mock-fail','dashboard,chatbot')` (kata kunci = potongan path; tambahkan `network` untuk simulasi putus koneksi). Hapus dengan `localStorage.removeItem('marindal:mock-fail')`.

## Struktur

```
src/
  components/  UI reusable (Modal, States, Field, Pagination, TrendChart, ChatbotWidget, …)
  context/     Auth, Toast, Notification, Prefs
  hooks/       useFetch, useDebounce, useMediaQuery, useClickOutside
  layouts/     AppLayout, Sidebar, Topbar (+ pencarian global, notifikasi, menu pengguna)
  mocks/       seed data, db (localStorage), mockApi (adapter Axios)
  pages/       Login, Dashboard, Products, Cashier, History, Report, Users, Settings
  services/    http.js (Axios + error handling terpusat) + service per domain
  utils/       format (Rp, tanggal), calc (hitung keranjang), report (CSV)
```

## Kontrak API yang diharapkan

Base URL `/api/v1`. Header `Authorization: Bearer <token>`.
Sukses: `{ "success": true, "data": …, "meta"?: { page, limit, total, totalPages } }`
Gagal: `{ "success": false, "message": "pesan Bahasa Indonesia", "errors"?: { "field": "pesan" } }` (HTTP 401/403/404/409/422/5xx).

| Method & Path | Keterangan |
| --- | --- |
| `POST /auth/login` `{email,password}` | → `{ token, user:{id,nama,email,role:'Pemilik'\|'Karyawan',status} }` |
| `GET /auth/me`, `POST /auth/logout`, `POST /auth/forgot-password` | |
| `GET /products?search&category&page&limit` | list + meta (`limit` maksimum 500 dipakai kasir) |
| `GET /products/summary` | `totalProduk, totalProdukChange, totalStok, totalStokChange, stokTerjual, stokTerjualChange, pembeli, pembeliChange` (7 hari terakhir) |
| `GET /products/categories` | `string[]` |
| `POST /products`, `PUT /products/:id`, `DELETE /products/:id`, `POST /products/bulk-delete {ids}` | produk: `nama, kategori, hargaModal, hargaJual, stok, imageUrl?` |
| `GET /transactions?search&month=YYYY-MM&employeeId&page&limit` | list (terbaru dulu), tiap item memuat `items[]` snapshot |
| `GET /transactions/:id` | |
| `POST /transactions` `{items:[{productId,qty}]}` | **Front-End hanya mengirim productId & qty.** Back-End mengambil harga modal/jual saat itu, menyimpan *snapshot* di tiap item, mengurangi stok, dan menghitung `totalModal, totalPenjualan, keuntungan` |
| `GET /dashboard/summary?month` | `{ month, modal, penjualan, keuntungan, transaksi, previous:{…}, change:{modal,penjualan,keuntungan} }` (persen vs bulan lalu) — Pemilik |
| `GET /dashboard/trend?month` | `{ month, labels:[1..n], penjualan:[…], keuntungan:[…] }` (`null` untuk hari yang belum terjadi) |
| `GET /dashboard/insights` | **Data Science**: `{ generatedAt, source, insights:[{id,type,title,description,metric}] }` |
| `GET /dashboard/report?month` | `{ month, summary, daily:[{tanggal,transaksi,modal,penjualan,keuntungan}], topProducts:[…] }` |
| `GET /chatbot/history`, `POST /chatbot {message}` | **Gen AI**: Front-End tidak pernah memanggil LLM langsung. `POST` → `{ id, role:'assistant', text, createdAt }` |
| `GET/POST /users`, `PUT/DELETE /users/:id` | Pemilik saja |
| `PUT /users/me`, `PUT /users/me/password {passwordLama,passwordBaru}` | |
| `GET/PUT /settings/store` | profil toko (PUT: Pemilik) |
| `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all` | |

## Aturan bisnis yang diterapkan di UI

- Total Penjualan = Σ harga jual × qty · Total Modal = Σ harga modal × qty · Keuntungan = Penjualan − Modal (real-time di kasir).
- Mengedit harga modal produk hanya berlaku untuk transaksi **baru**; transaksi lama memakai snapshot harga saat dicatat.
- Validasi: nama/harga produk tidak boleh kosong/negatif/0; transaksi ditolak bila keranjang kosong atau qty kosong/0/melebihi stok.
- Bulan tanpa transaksi tampil `Rp 0` dan grafik datar (tanpa `NaN`).
- Error API/DS/Gen AI ditangani terpusat di `src/services/http.js` (`ApiError` berpesan Bahasa Indonesia) dan ditampilkan sebagai state error dengan tombol *Coba Lagi*.

## Di luar cakupan

Peringatan stok menipis, pembayaran digital, integrasi printer struk (tombol cetak memakai `window.print()` browser), absensi/gaji, program member, sinkronisasi harga supplier, dan prediksi AI/ML.

## Catatan desain

- Menu & layout mengikuti desain Figma (Login, Dashboard, Daftar Produk, Catat Transaksi, Riwayat Transaksi). Halaman **Kelola Pengguna**, **Pengaturan**, **Cetak Laporan**, dan **Modal Notifikasi** belum ada di Figma yang diberikan sehingga dibuat mengikuti gaya yang sama — silakan dicocokkan saat desainnya tersedia.
- Foto produk memakai ikon kategori; isi kolom "Tautan Gambar" pada form produk untuk memakai foto.
- Referensi gaya (Sightline) diterapkan lewat pill sidebar `layoutId`, kartu dengan border halus, tabel bersih, dan garis hijau putus-putus pada grafik.
