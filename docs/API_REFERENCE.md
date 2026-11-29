# API Reference — RuangKuliah

Base URL development: `http://127.0.0.1:8000/api`

Backend menggunakan Laravel REST API dengan format JSON. Endpoint tertentu memerlukan autentikasi Sanctum dan otorisasi role admin.

## 1. Authentication

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/register` | Publik + Turnstile |
| POST | `/login` | Publik + Turnstile |
| POST | `/logout` | Authenticated |
| GET | `/me` | Authenticated |
| PUT | `/me` | Authenticated |
| PUT | `/me/password` | Authenticated |

Token Sanctum dikirim melalui header:

```http
Authorization: Bearer <token>
```

Register dan login menggunakan Cloudflare Turnstile melalui field `turnstile_token`. Token Turnstile berbeda dari token Sanctum.

Role yang digunakan:

- `admin`
- `mahasiswa`
- `dosen`

## 2. Rooms

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/rooms` | Publik |
| GET | `/rooms/popular` | Publik |
| GET | `/rooms/{room}` | Publik |
| GET | `/admin/rooms` | Admin |
| POST | `/rooms` | Admin |
| PUT/PATCH | `/rooms/{room}` | Admin |
| DELETE | `/rooms/{room}` | Admin |

Fitur API ruangan meliputi pencarian, filter, pagination, detail, pengelolaan ruangan, dan daftar ruangan populer.

Data ruangan mencakup:

- `room_code`
- `room_name`
- `building`
- `floor`
- `capacity`
- `description`
- `image`
- `status`
- `facilities`

Status ruangan: `available`, `maintenance`, `inactive`.

## 3. Facilities

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/facilities` | Publik |
| GET | `/facilities/{facility}` | Admin |
| POST | `/facilities` | Admin |
| PUT/PATCH | `/facilities/{facility}` | Admin |
| DELETE | `/facilities/{facility}` | Admin |
| PUT | `/facilities/{facility}/rooms` | Admin |

Fasilitas dapat dikelola dan dihubungkan dengan ruangan melalui relasi many-to-many.

## 4. Reservations

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/reservations` | Authenticated |
| POST | `/reservations` | Mahasiswa, Dosen |
| GET | `/reservations/{reservation}` | Pemilik/Admin |
| PATCH | `/reservations/{reservation}/cancel` | Pemilik |
| GET | `/admin/reservations` | Admin |
| PATCH | `/admin/reservations/{reservation}/approve` | Admin |
| PATCH | `/admin/reservations/{reservation}/reject` | Admin |

Data reservasi meliputi:

- `reservation_code`
- `user_id`
- `room_id`
- `reservation_date`
- `start_time`
- `end_time`
- `purpose`
- `participant_count`
- `status`
- `admin_notes`
- `reviewed_by`
- `reviewed_at`

Status reservasi: `pending`, `approved`, `rejected`, `cancelled`.

Aturan utama:

- Reservasi pending dan approved memblokir jadwal.
- Jadwal tidak boleh bentrok.
- Jumlah peserta tidak boleh melebihi kapasitas ruangan.
- Pengajuan reservasi hanya dilakukan mahasiswa dan dosen.
- Admin menangani persetujuan dan penolakan.

## 5. Room Favorites

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/room-favorites` | Authenticated |
| POST | `/room-favorites/{room}/toggle` | Authenticated |

Pengguna dapat melihat dan mengubah daftar ruangan favorit.

## 6. Room Demand

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/room-demand` | Publik |

Endpoint untuk menampilkan indikator permintaan ruangan.

## 7. Room Booking Assistant

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/room-assistant/ask` | Authenticated |
| POST | `/room-assistant/recommendations` | Authenticated |

AI Booking Assistant membantu memahami permintaan ruangan menggunakan bahasa natural dan memberikan rekomendasi berdasarkan kebutuhan pengguna.

Endpoint menggunakan rate limiting.

## 8. Admin Analytics

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/admin/analytics/overview` | Admin |
| GET | `/admin/analytics/predictions` | Admin |
| POST | `/admin/analytics/insights` | Admin |
| GET | `/admin/analytics/heatmap` | Admin |

Fitur analytics meliputi:

- Ringkasan data reservasi.
- Prediksi permintaan reservasi.
- AI Insights.
- Heatmap permintaan ruangan.

## 9. User Management

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/admin/users` | Admin |
| POST | `/admin/users` | Admin |
| GET | `/admin/users/{user}` | Admin |
| PUT/PATCH | `/admin/users/{user}` | Admin |
| DELETE | `/admin/users/{user}` | Admin |

Admin dapat mengelola data pengguna.

## 10. API Response dan Error

API menggunakan JSON. Bentuk response menyesuaikan implementasi endpoint.

Error umum:

| HTTP Status | Keterangan |
|---|---|
| 401 | Belum login atau token tidak valid |
| 403 | Tidak memiliki hak akses |
| 404 | Data tidak ditemukan |
| 422 | Validasi atau aturan bisnis gagal |
| 429 | Rate limit tercapai |
| 500 | Kesalahan server |

Response validasi umumnya menggunakan:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field": ["Validation message"]
  }
}
```

Endpoint list dapat menggunakan pagination Laravel dengan `data`, `links`, dan `meta`.

## 11. Keamanan

- Autentikasi menggunakan Laravel Sanctum.
- Role authorization menggunakan middleware backend.
- Register dan login menggunakan Cloudflare Turnstile.
- Endpoint admin memerlukan role `admin`.
- API Key AI dan secret disimpan pada environment backend.
- Token dan secret tidak boleh dimasukkan ke repository.