# 📘 API CONTRACT — PAWLET (MARINDAL PETSHOP POS)
**Versi:** 1.0.0  
**Target Tim:** Backend (Express + MySQL + Joi), Data Science, Gen AI Engineer  
**Frontend Stack:** React 19 + Vite 8 + Tailwind CSS + Axios  

Dokumen ini merupakan **Single Source of Truth (SSOT)** spesifikasi kontrak REST API untuk integrasi antara Front-End Pawlet dengan Back-End Express, pipeline Data Science, dan layanan Gen AI.

---

## 📑 Daftar Isi
1. [Standar Komunikasi & Arsitektur](#1-standar-komunikasi--arsitektur)
2. [Format Envelope Respon (Standard Envelope)](#2-format-envelope-respon-standard-envelope)
3. [Manajemen Autentikasi & Otorisasi](#3-manajemen-autentikasi--otorisasi)
4. [Endpoint Autentikasi (`/api/v1/auth`)](#4-endpoint-autentikasi-apiv1auth)
5. [Endpoint Produk (`/api/v1/products`)](#5-endpoint-produk-apiv1products)
6. [Endpoint Transaksi & Kasir (`/api/v1/transactions`)](#6-endpoint-transaksi--kasir-apiv1transactions)
7. [Endpoint Dashboard & Laporan (`/api/v1/dashboard`)](#7-endpoint-dashboard--laporan-apiv1dashboard)
8. [Endpoint Data Science Insights (`/api/v1/analytics`)](#8-endpoint-data-science-insights-apiv1analytics)
9. [Endpoint Gen AI Assistant Chat (`/api/v1/ai`)](#9-endpoint-gen-ai-assistant-chat-apiv1ai)
10. [Endpoint Pengaturan Toko & Profil (`/api/v1/settings`)](#10-endpoint-pengaturan-toko--profil-apiv1settings)
11. [Endpoint Notifikasi (`/api/v1/notifications`)](#11-endpoint-notifikasi-apiv1notifications)
12. [Panduan Transisi Mock ke Back-End Live](#12-panduan-transisi-mock-ke-back-end-live)

---

## 1. Standar Komunikasi & Arsitektur

- **Base URL:** `/api/v1`  
  Contoh lokal dev: `http://localhost:5000/api/v1`
- **Content-Type:** `application/json; charset=utf-8`
- **Header Autentikasi:**
  ```http
  Authorization: Bearer <jwt_token>
  ```
- **Prinsip Keamanan Gen AI & Data Science:**  
  Front-End **TIDAK PERNAH** memanggil API provider AI (Google Gemini, OpenAI) atau Flask/FastAPI Python secara langsung. Seluruh interaksi chat AI dan data science wajib melalui server Express Back-End.

---

## 2. Format Envelope Respon (Standard Envelope)

### 2.1 Respon Sukses (`200 OK` / `201 Created`)
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```
*(Properti `meta` opsional, digunakan pada endpoint berpaginasi).*

### 2.2 Respon Gagal (`400`, `401`, `403`, `404`, `422`, `500`, `503`)
```json
{
  "success": false,
  "message": "Pesan deskripsi kesalahan dalam bahasa Indonesia.",
  "errors": {
    "namaField": "Keterangan validasi spesifik untuk field ini."
  }
}
```
*(Objek `errors` digunakan oleh Front-End untuk menampilkan pesan kesalahan inline pada input form yang bersangkutan).*

---

## 3. Manajemen Autentikasi & Otorisasi

Aplikasi menggunakan Role-Based Access Control (RBAC):
- **`Pemilik`** (Owner): Akses penuh ke Dashboard, Analisis Data Science, Laporan, Pengguna, Produk, Kasir, Riwayat, dan Pengaturan.
- **`Karyawan`** (Cashier/Staff): Akses dibatasi ke Catat Transaksi, Riwayat Transaksi, dan Data Produk (read-only atau kelola stok).

---

## 4. Endpoint Autentikasi (`/api/v1/auth`)

### 4.1 Login Pengguna
- **Method / URL:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "email": "pemilik@marindal.id",
    "password": "password123"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "u_01",
        "nama": "Budi Santoso",
        "email": "pemilik@marindal.id",
        "role": "Pemilik",
        "avatar": "https://example.com/avatar.jpg",
        "status": "Aktif"
      }
    }
  }
  ```

### 4.2 Verifikasi Sesi Aktif
- **Method / URL:** `GET /api/v1/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "id": "u_01",
      "nama": "Budi Santoso",
      "email": "pemilik@marindal.id",
      "role": "Pemilik",
      "avatar": "https://example.com/avatar.jpg",
      "status": "Aktif"
    }
  }
  ```

### 4.3 Logout Pengguna
- **Method / URL:** `POST /api/v1/auth/logout`
- **Headers:** `Authorization: Bearer <token>`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": { "message": "Berhasil keluar." }
  }
  ```

---

## 5. Endpoint Produk (`/api/v1/products`)

### 5.1 Daftar Produk (Filter & Pagination)
- **Method / URL:** `GET /api/v1/products`
- **Query Params:**
  - `page` (integer, default: 1)
  - `limit` (integer, default: 10, atau `"all"`)
  - `search` (string, opsional)
  - `kategori` (string, opsional)
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "p_01",
        "kode": "PRD-001",
        "nama": "Whiskas Tuna 1kg",
        "kategori": "Makanan Kucing",
        "hargaModal": 28000,
        "hargaJual": 37000,
        "stok": 24,
        "imageUrl": "https://images.unsplash.com/photo-example",
        "createdAt": "2026-11-01T08:00:00.000Z"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 35,
      "totalPages": 4
    }
  }
  ```

### 5.2 Tambah Produk Baru
- **Method / URL:** `POST /api/v1/products`
- **Request Body:**
  ```json
  {
    "nama": "Royal Canin Maxi Adult 4kg",
    "kategori": "Makanan Anjing",
    "hargaModal": 310000,
    "hargaJual": 385000,
    "stok": 15,
    "imageUrl": "https://example.com/rc-maxi.jpg"
  }
  ```
- **Validation Rules (Joi):**
  - `nama`: `string().trim().min(2).max(100).required()`
  - `kategori`: `string().trim().required()`
  - `hargaModal`: `number().positive().required()`
  - `hargaJual`: `number().positive().required()`
  - `stok`: `number().integer().min(0).required()`
  - `imageUrl`: `string().uri().allow('', null)`
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "data": {
      "id": "p_02",
      "kode": "PRD-002",
      "nama": "Royal Canin Maxi Adult 4kg",
      "kategori": "Makanan Anjing",
      "hargaModal": 310000,
      "hargaJual": 385000,
      "stok": 15,
      "imageUrl": "https://example.com/rc-maxi.jpg",
      "createdAt": "2026-11-21T07:30:00.000Z"
    }
  }
  ```

### 5.3 Ubah Produk
- **Method / URL:** `PUT /api/v1/products/:id`
- **Response `200 OK`:** Produk yang telah diperbarui.

### 5.4 Hapus Produk
- **Method / URL:** `DELETE /api/v1/products/:id`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": { "deleted": 1 }
  }
  ```

---

## 6. Endpoint Transaksi & Kasir (`/api/v1/transactions`)

### 6.1 Simpan Transaksi Penjualan (Kasir)
> **ATURAN KRUSIAL BACKEND (SNAPSHOT HARGA MODAL):**  
> Front-End hanya mengirimkan `productId` dan `qty`. Back-End **WAJIB** mengambil `hargaModal` dan `hargaJual` terkini dari tabel produk dan menyimpannya sebagai **snapshot** pada item transaksi. Dengan demikian, jika di masa depan pemilik toko mengubah harga modal atau harga jual produk, nilai riwayat keuntungan transaksi lampau **TIDAK AKAN PERNAH BERUBAH SECARA RETROAKTIF**.

- **Method / URL:** `POST /api/v1/transactions`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "items": [
      { "productId": "p_01", "qty": 2 },
      { "productId": "p_02", "qty": 1 }
    ]
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "data": {
      "id": "1095",
      "employeeId": "u_02",
      "employeeName": "Siti Rahma",
      "totalModal": 366000,
      "totalPenjualan": 459000,
      "keuntungan": 93000,
      "createdAt": "2026-11-21T07:45:00.000Z",
      "items": [
        {
          "productId": "p_01",
          "name": "Whiskas Tuna 1kg",
          "hargaModal": 28000,
          "hargaJual": 37000,
          "qty": 2
        },
        {
          "productId": "p_02",
          "name": "Royal Canin Maxi Adult 4kg",
          "hargaModal": 310000,
          "hargaJual": 385000,
          "qty": 1
        }
      ]
    }
  }
  ```

### 6.2 Riwayat Transaksi (Filter & Pagination)
- **Method / URL:** `GET /api/v1/transactions`
- **Query Params:**
  - `page` (integer, default: 1)
  - `limit` (integer, default: 10)
  - `month` (string `YYYY-MM`, opsional)
  - `search` (string ID struk / nama produk)
  - `employeeId` (string ID kasir)
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "1095",
        "employeeName": "Siti Rahma",
        "totalModal": 366000,
        "totalPenjualan": 459000,
        "keuntungan": 93000,
        "createdAt": "2026-11-21T07:45:00.000Z",
        "items": [ ... ]
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 128,
      "totalPages": 13
    }
  }
  ```

### 6.3 Hapus / Retur Seluruh Transaksi
- **Method / URL:** `DELETE /api/v1/transactions/:id`
- **Header:** `Authorization: Bearer <token>`
- **Role yang diizinkan:** `Pemilik` saja (`Karyawan` → `403`).
- **Path Params:** `id` (string, ID transaksi, mis. `TRX-1095`).
- **Request Body (opsional):**
  ```json
  { "reason": "Pembeli retur barang / salah input" }
  ```
  `reason`: string, opsional, maksimal 200 karakter.
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": { "transactionId": "TRX-1095", "voided": true },
    "message": "Transaksi berhasil dihapus."
  }
  ```
- **Error:**
  | Status | Kondisi | Contoh `message` |
  |---|---|---|
  | `400` | Format ID tidak valid / body rusak | `"Permintaan tidak valid."` |
  | `401` | Token hilang / kedaluwarsa | `"Sesi Anda berakhir. Silakan masuk kembali."` |
  | `403` | Role bukan Pemilik | `"Hanya Pemilik Usaha yang dapat mengakses fitur ini."` |
  | `404` | Transaksi tidak ditemukan | `"Transaksi tidak ditemukan."` |
  | `422` | `reason` melebihi batas | `"Data belum valid."` + `errors: { "reason": "..." }` |

### 6.4 Hapus / Retur Item Tertentu dalam Transaksi
- **Method / URL:** `DELETE /api/v1/transactions/:id/items/:itemId`
- **Header:** `Authorization: Bearer <token>`
- **Role yang diizinkan:** `Pemilik` saja.
- **Path Params:** `id` (ID transaksi), `itemId` (ID item; pada Front-End = `productId` item di transaksi).
- **Request Body (opsional):**
  ```json
  { "quantity": 1, "reason": "Pembeli retur barang / salah input" }
  ```
  - `quantity`: integer 1..qty item. Jika dikosongkan, seluruh baris item dihapus.
  - `reason`: string, opsional, maksimal 200 karakter.
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "transactionId": "TRX-1095",
      "itemId": "p_12",
      "returnedQty": 1,
      "voided": false,
      "transaction": {
        "id": "TRX-1095",
        "totalModal": 300000,
        "totalPenjualan": 380000,
        "keuntungan": 80000,
        "items": [ ... ]
      }
    },
    "message": "Item berhasil diretur."
  }
  ```
  Jika item terakhir dihapus: `voided: true`, `transaction: null`, `message: "Item terakhir diretur, transaksi dihapus."`.
- **Error:** `400` (ID tidak valid), `401`, `403`, `404` (transaksi/item tidak ada), `422` (`quantity` bukan integer atau melebihi qty item, contoh: `errors: { "quantity": "Jumlah retur harus 1 sampai 3." }`).

### 6.5 Aturan Bisnis Back-End (Retur / Hapus)
1. **Hitung ulang total** transaksi (`totalPenjualan` / `total_penjualan`, `totalModal` / `total_modal`, `keuntungan` / `keuntungan_bersih`) memakai snapshot `harga_modal` & `harga_jual` yang tersimpan pada item transaksi — **bukan** harga produk terbaru.
2. **Void otomatis:** jika item terakhir dihapus, transaksi induk dihapus/di-void.
3. **Kembalikan stok** produk sebesar qty yang diretur (jika pelacakan stok aktif). Lakukan seluruh langkah dalam satu **transaksi database** (atomic).
4. Agregasi **Dashboard** (`/dashboard/summary`, `/dashboard/trend`) dan **Laporan** (`/dashboard/report`) harus langsung mencerminkan perubahan (jangan cache hasil lama).
5. Simpan jejak audit (siapa, kapan, `reason`) bila memungkinkan.

---

## 7. Endpoint Dashboard & Laporan (`/api/v1/dashboard`)

### 7.1 Ringkasan KPI Dashboard
- **Method / URL:** `GET /api/v1/dashboard/summary?month=YYYY-MM`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "month": "2026-11",
      "modal": 14250000,
      "penjualan": 23850000,
      "keuntungan": 9600000,
      "transaksi": 142,
      "change": {
        "modal": 0.052,
        "penjualan": 0.124,
        "keuntungan": 0.181
      }
    }
  }
  ```
*(Catatan: Jika bulan yang dipilih belum memiliki transaksi, kembalikan nilai 0, bukan null/kosong).*

### 7.2 Tren Grafik Harian
- **Method / URL:** `GET /api/v1/dashboard/trend?month=YYYY-MM`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "month": "2026-11",
      "labels": ["1", "2", "3", "...", "30"],
      "penjualan": [450000, 620000, 510000, null],
      "keuntungan": [120000, 180000, 140000, null]
    }
  }
  ```

### 7.3 Rekap Laporan Bulanan (Cetak & Ekspor CSV)
- **Method / URL:** `GET /api/v1/dashboard/report?month=YYYY-MM`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "month": "2026-11",
      "summary": {
        "modal": 14250000,
        "penjualan": 23850000,
        "keuntungan": 9600000,
        "transaksi": 142
      },
      "daily": [
        { "tanggal": 1, "transaksi": 5, "modal": 320000, "penjualan": 450000, "keuntungan": 130000 }
      ],
      "topProducts": [
        { "productId": "p_01", "name": "Whiskas Tuna 1kg", "qty": 45, "penjualan": 1665000, "keuntungan": 405000 }
      ]
    }
  }
  ```

---

## 8. Endpoint Data Science Insights (`/api/v1/analytics`)

Mengembalikan hasil analisis tren penjualan, clustering produk, dan rekomendasi bisnis untuk pemilik toko:
- **Method / URL:** `GET /api/v1/analytics/insights?month=YYYY-MM`
- **Headers:** `Authorization: Bearer <token>`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "generatedAt": "2026-11-21T08:00:00.000Z",
      "source": "data-science-engine",
      "insights": [
        {
          "id": "ins_01",
          "type": "produk",
          "title": "Produk Terlaris Bulan Ini",
          "description": "Whiskas Tuna 1kg berkontribusi sebesar 34% dari total keuntungan toko bulan ini.",
          "metric": "45 unit terjual"
        },
        {
          "id": "ins_02",
          "type": "waktu",
          "title": "Hari Penjualan Paling Ramai",
          "description": "Hari Sabtu mencatatkan kenaikan volume transaksi sebesar 42% dibanding hari kerja.",
          "metric": "Hari Sabtu"
        },
        {
          "id": "ins_03",
          "type": "rekomendasi",
          "title": "Rekomendasi Penyesuaian Harga",
          "description": "Pasir Kucing Bentonite 10L memiliki margin laba paling tipis (8%). Pertimbangkan menaikkan harga jual Rp 2.000/sak.",
          "metric": "Margin 8%"
        }
      ]
    }
  }
  ```

---

## 9. Endpoint Gen AI Assistant Chat (`/api/v1/ai`)

Layanan AI Assistant bertugas menjawab pertanyaan seputar performa keuangan dan inventaris toko secara interaktif.

### 9.1 Memuat Histori Percakapan
- **Method / URL:** `GET /api/v1/ai/chat/history`
- **Headers:** `Authorization: Bearer <token>`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c_01",
        "role": "user",
        "text": "Berapa keuntungan bersih toko bulan ini?",
        "createdAt": "2026-11-21T07:10:00.000Z"
      },
      {
        "id": "c_02",
        "role": "assistant",
        "text": "Total keuntungan bersih Marindal Petshop per November 2026 adalah Rp 9.600.000 dari total penjualan Rp 23.850.000.",
        "createdAt": "2026-11-21T07:10:05.000Z"
      }
    ]
  }
  ```

### 9.2 Mengirim Pertanyaan ke AI Assistant
- **Method / URL:** `POST /api/v1/ai/chat`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "message": "Produk apa yang paling laris minggu ini?"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "id": "c_03",
      "role": "assistant",
      "text": "Produk terlaris minggu ini adalah Whiskas Tuna 1kg dengan 24 unit terjual, diikuti oleh Pasir Gumpal Bentonite 10L.",
      "createdAt": "2026-11-21T07:46:02.000Z"
    }
  }
  ```
- **Respon Jika Layanan AI Sibuk/Timeout (`503` / `504`):**
  ```json
  {
    "success": false,
    "message": "Layanan AI sedang sibuk. Silakan coba kirim ulang pertanyaan Anda."
  }
  ```

---

## 10. Endpoint Pengaturan Toko & Profil (`/api/v1/settings`)

### 10.1 Informasi Toko
- **Method / URL:** `GET /api/v1/settings/store`
- **Method / URL:** `PUT /api/v1/settings/store`
  ```json
  {
    "nama": "Marindal Petshop",
    "alamat": "Jl. Marindal No. 88, Medan",
    "telepon": "081234567890",
    "whatsapp": "081234567890",
    "footerStruk": "Terima kasih telah berbelanja kebutuhan hewan peliharaan Anda!"
  }
  ```

### 10.2 Ubah Password Akun
- **Method / URL:** `PUT /api/v1/settings/password`
  ```json
  {
    "passwordLama": "lama123",
    "passwordBaru": "baruRahasia2026"
  }
  ```

---

## 11. Endpoint Notifikasi (`/api/v1/notifications`)

- `GET /api/v1/notifications` : Mengambil daftar notifikasi stok menipis / transaksi besar.
- `POST /api/v1/notifications/read-all` : Menandai semua notifikasi sudah dibaca.
- `POST /api/v1/notifications/:id/read` : Menandai satu notifikasi sudah dibaca.

---

## 12. Panduan Transisi Mock ke Back-End Live

Untuk menyambungkan Front-End ini ke Back-End Express yang sudah berjalan:
1. Pastikan Back-End Express berjalan pada port target (contoh: `http://localhost:5000`).
2. Buka file `.env` pada folder root Front-End:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api/v1
   VITE_USE_MOCK=false
   ```
3. Restart development server Vite:
   ```bash
   npm run dev
   ```
4. Front-End otomatis menonaktifkan adapter in-browser mock dan mengirimkan seluruh HTTP request sungguhan ke Express Back-End dengan JWT token header terlampir.
