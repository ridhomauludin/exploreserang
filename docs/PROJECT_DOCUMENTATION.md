# Dokumentasi Proyek TripWise

Dokumen ini merangkum arsitektur, cara jalan, konfigurasi, dan antarmuka utama (backend & frontend) untuk proyek TripWise.

## Ikhtisar Singkat
- Fungsi: Platform web untuk mencari dan merekomendasikan destinasi perjalanan, lengkap dengan konten media, ulasan, dan chatbot AI.
- Tech utama: Go + Echo + GORM (backend), MySQL/SQLite (DB), React + Vite (frontend), Gemini API (AI).
- Artefak visual: ERD `assets/ERD.png`, HLA backend `assets/BACKEND.png`.

## Struktur Repo (ringkas)
- `main.go` — bootstrap Echo, load env, init DB, register routes.
- `config/` — inisialisasi DB (GORM), seeding kota default, bootstrap admin.
- `controllers/` — handler REST (auth/login, destinasi, ulasan, dashboard, chat).
- `middlewares/` — JWT parsing, otorisasi user/admin, role-based checks.
- `models/` — definisi entitas GORM (User, Destination, City, Review, Image, VideoContent, VideoContentView).
- `routes/` — registrasi path API.
- `docs/` — swagger (json/yaml) dan panduan dokumentasi.
- `FRONTEND/` — aplikasi React/Vite + Tailwind/Flowbite.
- `docker-compose.yml` — orkestrasi backend, frontend (Nginx), dan MySQL.

## Setup Cepat
1) Persiapan env backend: salin `.env.example` → `.env`, set minimal `DB_*`, `APP_PORT`, `JWT_SECRET_KEY`, kredensial admin, dan `GEMINI_API_KEY`.
2) Persiapan env frontend: set `FRONTEND/.env` untuk `VITE_API_BASE_URL`, `VITE_API_KEY_GEMINI`, `VITE_GEMINI_MODEL`.
3) Jalankan dengan Docker:
   ```bash
   docker compose build
   docker compose up -d
   ```
   - Backend: `http://localhost:8000`
   - Frontend (Nginx serve build): `http://localhost:4173`
   - MySQL: port `3306` (volume `mysql_data`)
4) Jalankan tanpa Docker (opsi dev):
   - Backend: `go run main.go`
   - Frontend: `cd FRONTEND && npm install && npm run dev`

## Konfigurasi Lingkungan
Backend `.env` kunci:
- `APP_PORT`, `APP_BASE`
- `DB_DRIVER` (`mysql` default; `sqlite` didukung via `DB_DSN`)
- `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME`
- `DB_DSN` (override manual / sqlite)
- `JWT_SECRET_KEY`
- `GEMINI_API_KEY`, `GEMINI_BASE_URL`
- `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`, `ADMIN_CITY`

Frontend `.env` kunci:
- `VITE_API_BASE_URL` (arah ke backend)
- `VITE_API_KEY_GEMINI` (ganti nilai publik di repo dengan key milik Anda)
- `VITE_GEMINI_MODEL`

## Arsitektur Singkat
- HLA backend: `assets/BACKEND.png` (Echo REST API ↔ DB MySQL/SQLite ↔ layanan eksternal Gemini).
- ERD: `assets/ERD.png` (User, Destination, City, Image, VideoContent, Review, VideoContentView).
- Backend: layered controller → service/repo (impl sederhana di controller) → GORM.
- Frontend: SPA React dengan React Router, Zustand untuk state, Tailwind/Flowbite untuk UI, Leaflet untuk peta, ApexCharts untuk grafik.

## Backend
- Framework: Echo v4, GORM untuk ORM, JWT untuk auth.
- Database: default MySQL; bisa fallback sqlite via `DB_DRIVER=sqlite` dan `DB_DSN`.
- Auto-migrasi: dijalankan di `config.connectDatabase()` untuk model User, Destination, VideoContent, Image, City, VideoContentView, Review.
- Seeding: `SeedDefaultCities()` menambah kota dasar; `ensureAdminAccount()` membuat/menyelaraskan admin default.
- Middleware: CORS terbuka (`*`), JWT parsing, guard Authorized, AdminOnly, Role-based.
- Integrasi eksternal: Gemini API (chat/rekomendasi).

### Ringkasan Endpoint (routes)
- Auth: `POST /register`, `POST /login`, `GET /logout`, `POST /forgot-password`
- User (auth): `GET /user`, `GET /user/:id`, `PUT /user/:id`, `PUT /user/change-password/:id`, `DELETE /user/:id`, `POST /user/category`
- Destination (auth kecuali admin ops):  
  `GET /destination`, `/personalized`, `/nearby`, `/popular`, `/ai/recommendations`, `/\:id`, `/\:id/reviews`, `POST /:id/reviews`, `POST /destination/assets` (admin), `PUT /destination/assets`, `POST /destination` (admin), `PUT /destination/:id` (admin), `DELETE /destination/:id` (admin)
- Video content: `GET /video-content`, `GET /video-content/most`, `DELETE /video-content/:id` (admin)
- City: `POST /city`, `GET /city`
- Dashboard (admin): `/dashboard/count-data`, `/dashboard/graphic`, `/dashboard/destination-stats`
- Chat: `POST /chat`
- Swagger: `/swagger/index.html` (handler `echo-swagger`)

### Keamanan & Operasional
- Auth: JWT; pastikan `JWT_SECRET_KEY` kuat.
- CORS: saat ini `*`; sesuaikan di produksi.
- Rate limit/anti-abuse: belum ada; disarankan tambahkan middleware rate limiter.
- Backup: gunakan backup MySQL pada volume `mysql_data`; belum ada skrip otomatis.
- Logging: default Echo logger; tambahkan struktur log jika perlu.
- Testing: `go test ./...` (tidak ada migrasi SQL terpisah; gunakan sqlite in-memory via `DB_DRIVER=sqlite`, `DB_DSN=file::memory:?cache=shared` untuk test cepat).

## Frontend
- Stack: React 18, Vite, Tailwind + Flowbite, Zustand state, React Router v7, Axios, Leaflet, ApexCharts, React Markdown, Formik/Yup.
- Struktur utama:  
  - `src/pages` (Login, user/Destination, user/ChatBot, dsb)  
  - `src/components`, `src/state`, `src/assets`
- Integrasi API: base URL dari `VITE_API_BASE_URL`; auth kemungkinan via bearer token (lihat store/hook terkait di kode).
- Fitur UI: login, eksplor destinasi (peta Leaflet, list/kategori), chatbot Gemini, grafik (dashboard), upload/gambar destinasi, review.
- Build: `npm run build` → output dist dilayani Nginx di Docker.

## Database
- Engine: MySQL (default) atau SQLite.
- Skema (dari model GORM):
  - `users`: username/email unik, profil, role/category, password hash.
  - `cities`: name, lat, long.
  - `destinations`: relasi ke city, info lokasi/jam/biaya/kategori/fasilitas; relasi 1-N ke images, video_contents, reviews.
  - `images`: FK ke destinations.
  - `video_contents`: FK ke destinations (judul, url, deskripsi).
  - `reviews`: FK ke destination & user, rating, comment, timestamps, soft delete.
  - `video_content_views`: log view per user/video (tracking sederhana).
- Migrasi: menggunakan `DB.AutoMigrate` (belum ada berkas SQL atau tool migrasi versi).
- Seed: kota default (Jakarta, Bandung, Surabaya, Serang, Cilegon, Tangerang, Tangerang Selatan); admin default dari env.

## Deployment & Operasi
- Docker Compose sudah menyiapkan backend, frontend (Nginx serve build), dan MySQL.
- Variabel env untuk produksi harus diset di orchestrator (k8s/ecs) atau secret manager.
- Sertifikat TLS: tambahkan terminasi TLS di reverse proxy (Nginx/Traefik) sebelum backend.

## Deploy Frontend ke Vercel
- Pastikan backend sudah bisa diakses publik (deploy ke VM/Render/Railway/k8s) dan set `VITE_API_BASE_URL` ke URL publik tersebut.
- Di Vercel, set Root Directory ke `FRONTEND`, Framework Vite (auto), Install `npm install`, Build `npm run build`, Output `dist`; file `FRONTEND/vercel.json` sudah ada untuk rewrite SPA.
- Tambah Environment Variables di Project Settings: `VITE_API_BASE_URL`, `VITE_API_KEY_GEMINI`, `VITE_GEMINI_MODEL` (semua prefiks VITE agar tersedia saat build; jangan taruh secret backend di sini karena akan ter-embed ke client).
- Deploy via UI: import repo Git, pilih root `FRONTEND`, isi env, deploy. Deploy via CLI: `npm i -g vercel`, `cd FRONTEND`, `vercel link`, `vercel --prod` (pastikan env sudah diset di Vercel atau lewat `vercel env pull/push`).
- Setelah deploy, cek SPA routing (`/dashboard`, `/destination`, dll.) berjalan karena rewrite sudah aktif; jika pakai domain custom, arahkan DNS ke Vercel dan aktifkan HTTPS.

## Catatan & Rekomendasi Lanjutan
- Tambahkan tool migrasi versi (mis. golang-migrate) agar perubahan skema terkelola.
- Perketat CORS, tambahkan rate limiting & audit log untuk endpoint sensitif.
- Tambahkan structured logging + tracing (OTEL) dan metrics (Prometheus) untuk observabilitas.
- Enkripsi/rotate API key (Gemini) dan JWT secret di secret manager.
