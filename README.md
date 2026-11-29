# RuangKuliah

Sistem reservasi ruangan kampus berbasis web untuk mempermudah pencarian ruangan, pengajuan reservasi, serta pengelolaan ruangan dan fasilitas.

## Fitur

- Autentikasi pengguna dengan Cloudflare Turnstile.
- Role pengguna: Admin, Mahasiswa, dan Dosen.
- Pencarian dan detail ruangan.
- Favorit ruangan dan daftar ruangan populer.
- Reservasi ruangan dan pengelolaan status reservasi.
- Pengelolaan ruangan, fasilitas, dan pengguna oleh admin.
- AI Booking Assistant untuk membantu pencarian dan rekomendasi ruangan.
- AI Room Analytics untuk melihat statistik, prediksi, insights, dan heatmap penggunaan ruangan.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js, React, Tailwind CSS |
| Backend | Laravel 12, PHP |
| API & Authentication | REST API, Sanctum |
| Database | MySQL |
| AI | Dattio API |

## Struktur Proyek

```text
ruangkuliah/
├── frontend/    # Next.js
├── backend/     # Laravel API
├── docs/       # Dokumentasi proyek
└── README.md
```

## Persyaratan

- PHP 8.2 atau lebih baru
- Composer
- Node.js dan npm
- MySQL
- Git

## Instalasi

### 1. Clone repository

```bash
git clone https://github.com/BLUE3BLACK2/ruangkampus.git
cd ruangkuliah
```

### 2. Setup Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Konfigurasi database pada file `.env`, lalu jalankan:

```bash
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

### 3. Setup Frontend

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:3000` dan backend di `http://127.0.0.1:8000`.

## Dokumentasi

Dokumentasi lebih lanjut tersedia di folder [docs/](docs/):

- [API Reference](docs/API_REFERENCE.md)
- [AI Features](docs/AI_FEATURES.md)
- [AI Testing](docs/AI_TESTING.md)

## Pengembang

Proyek UAS Teknologi Web — Kelompok 4.