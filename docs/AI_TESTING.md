# AI Testing — RuangKuliah

Dokumentasi ini menjelaskan pengujian AI Booking Assistant dan AI Room Analytics menggunakan Laravel Tinker dan Postman.

## 1. Persiapan

Pastikan backend Laravel sudah berjalan, database sudah tersedia, serta konfigurasi AI pada `.env` telah diisi.

Konfigurasi yang digunakan:

- `DATIO_BASE_URL`
- `DATIO_API_KEY`
- `DATIO_MODEL_ID`

Setelah mengubah konfigurasi, jalankan:

```bash
php artisan config:clear
```

## 2. Pengujian AI Booking Assistant

### Menggunakan Postman

Endpoint:

```http
POST /api/room-assistant/ask
```

Header:

```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

Contoh request:

```json
{
  "question": "Saya membutuhkan ruangan untuk 30 orang besok pukul 10 pagi dengan proyektor."
}
```

Pengujian yang dilakukan:

- AI memahami kebutuhan pengguna.
- Informasi tanggal dan waktu dapat diinterpretasikan.
- Jumlah peserta dapat dipahami.
- Fasilitas yang diminta dapat diinterpretasikan.
- Sistem memberikan rekomendasi ruangan.
- Sistem memberikan alternatif jika kebutuhan tidak terpenuhi.

### Endpoint Recommendations

```http
POST /api/room-assistant/recommendations
```

Gunakan endpoint ini untuk menguji rekomendasi ruangan melalui request terstruktur sesuai implementasi backend.

## 3. Pengujian AI Room Analytics

Pengujian analytics dilakukan menggunakan akun admin.

| Endpoint | Tujuan |
|---|---|
| `GET /api/admin/analytics/overview` | Menguji ringkasan statistik |
| `GET /api/admin/analytics/predictions` | Menguji hasil prediksi |
| `POST /api/admin/analytics/insights` | Menguji AI Insights |
| `GET /api/admin/analytics/heatmap` | Menguji data heatmap |

### Pengujian Overview

Pastikan response berisi data ringkasan reservasi, data harian, dan informasi ruangan sesuai implementasi.

### Pengujian Predictions

Pastikan:

- Prediksi tersedia untuk periode yang diminta sistem.
- Data historis digunakan untuk menghitung prediksi.
- Status insufficient data ditangani.
- Nilai prediksi dapat ditampilkan frontend.

### Pengujian AI Insights

Pastikan:

- AI menghasilkan penjelasan berdasarkan data analisis.
- Status response dapat ditangani frontend.
- Sistem dapat menangani kondisi AI unavailable.
- Data statistik tetap tersedia meskipun AI gagal.

### Pengujian Heatmap

Pastikan data permintaan ruangan dapat diambil dan ditampilkan berdasarkan hasil endpoint.

## 4. Pengujian Menggunakan Laravel Tinker

Tinker dapat digunakan untuk menguji service AI Booking Assistant secara langsung tanpa frontend.

```bash
php artisan tinker
```

Pengujian service dilakukan dengan memanggil `RoomBookingAssistantService` sesuai implementasi service backend.

## 5. Checklist

- [ ] AI Booking Assistant menerima pertanyaan.
- [ ] AI dapat memahami kebutuhan reservasi.
- [ ] Rekomendasi ruangan dapat dihasilkan.
- [ ] AI Room Analytics overview berhasil.
- [ ] Prediksi dapat dihasilkan.
- [ ] AI Insights berhasil dihasilkan.
- [ ] Heatmap dapat diakses.
- [ ] Error layanan AI ditangani.
- [ ] Endpoint admin tidak dapat diakses pengguna non-admin.
- [ ] Rate limiting berjalan sesuai konfigurasi.

## 6. Troubleshooting

| Masalah | Pemeriksaan |
|---|---|
| AI tidak merespons | Periksa konfigurasi API AI dan koneksi layanan |
| 401 Unauthorized | Periksa token Sanctum |
| 403 Forbidden | Periksa role pengguna |
| 429 Too Many Requests | Periksa rate limit |
| Prediksi tidak tersedia | Periksa data reservasi historis |
| AI unavailable | Periksa layanan eksternal dan konfigurasi |

