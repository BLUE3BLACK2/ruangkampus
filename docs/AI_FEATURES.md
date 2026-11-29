# AI Features — RuangKuliah

RuangKuliah memiliki dua fitur AI, yaitu AI Booking Assistant dan AI Room Analytics. Keduanya menggunakan backend Laravel untuk mengelola data dan menghubungkan aplikasi dengan layanan AI.

## 1. AI Booking Assistant

AI Booking Assistant membantu pengguna mencari dan merekomendasikan ruangan berdasarkan kebutuhan yang disampaikan melalui bahasa natural.

### Fitur

- Memahami permintaan ruangan dalam bahasa natural.
- Menginterpretasikan kebutuhan tanggal, waktu, jumlah peserta, dan fasilitas.
- Memberikan rekomendasi ruangan.
- Memberikan alternatif berdasarkan kebutuhan pengguna.

### Alur Kerja

1. Pengguna mengirim pertanyaan melalui frontend.
2. Laravel memproses permintaan melalui RoomBookingAssistantService.
3. Sistem menganalisis kebutuhan dan data ruangan.
4. Sistem menghasilkan rekomendasi dan alternatif.
5. Hasil ditampilkan kepada pengguna.

### API

- `POST /api/room-assistant/ask`
- `POST /api/room-assistant/recommendations`

Endpoint memerlukan autentikasi dan menggunakan rate limiting.

## 2. AI Room Analytics

AI Room Analytics merupakan fitur analisis penggunaan dan permintaan ruangan yang tersedia untuk admin.

### Fitur

- Overview statistik reservasi.
- Prediksi permintaan reservasi.
- AI Insights.
- Heatmap permintaan ruangan.

### API

- `GET /api/admin/analytics/overview`
- `GET /api/admin/analytics/predictions`
- `POST /api/admin/analytics/insights`
- `GET /api/admin/analytics/heatmap`

Seluruh endpoint analytics memerlukan autentikasi dan role admin.

### Prediksi

Prediksi dihitung oleh backend Laravel menggunakan data historis reservasi berdasarkan hari yang sama dalam minggu. AI bukan pihak yang menghitung angka prediksi utama, melainkan membantu menjelaskan hasil analisis.

### Data

Analisis menggunakan data reservasi yang berstatus approved. Data reservasi bukan data kehadiran aktual, sehingga hasil analisis merepresentasikan permintaan reservasi, bukan jumlah pengguna ruangan yang benar-benar hadir.

### AI Insights

AI Insights menggunakan hasil statistik dan prediksi yang sudah dihitung backend untuk menghasilkan penjelasan dan insight dalam bentuk bahasa natural.

## 3. Integrasi AI

Layanan AI terhubung melalui backend Laravel menggunakan konfigurasi environment:

- `DATIO_BASE_URL`
- `DATIO_API_KEY`
- `DATIO_MODEL_ID`

API Key tidak disimpan di frontend dan tidak boleh dimasukkan ke repository.

## 4. Prinsip Penggunaan AI

- Data dan perhitungan utama dikelola backend.
- AI digunakan untuk membantu interpretasi dan rekomendasi.
- Data pribadi pengguna tidak perlu dikirim untuk menghasilkan analisis agregat.
- Fitur statistik tetap menjadi sumber utama data.
- Hasil AI dapat gagal dihasilkan apabila layanan eksternal tidak tersedia.

## 5. Keamanan

- Endpoint menggunakan autentikasi Sanctum.
- Analytics hanya dapat diakses admin.
- Endpoint AI menggunakan rate limiting.
- API Key dan konfigurasi sensitif disimpan di environment backend.