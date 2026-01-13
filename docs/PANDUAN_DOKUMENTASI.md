# Panduan Pembuatan Dokumentasi

File ini berisi template ringkas dalam Bahasa Indonesia yang bisa langsung disalin untuk:
- ERD
- Dokumentasi Backend (BE)
- Dokumentasi Frontend (FE)
- Dokumentasi Database

## Cara Pakai
- Salin blok template sesuai kebutuhan dan isi placeholder berawalan `<>`.
- Pertahankan struktur heading agar konsisten antar dokumen.
- Tambahkan gambar (ERD/HLA/flow) ke folder `assets/` dan rujuk dengan path relatif.

---

## Template ERD
Checklist singkat:
- [ ] Gambarkan semua entitas, atribut kunci, dan tipe hubungan (1-1, 1-N, N-N).
- [ ] Jelaskan alasan pemodelan (normalisasi, denormalisasi, historisasi).
- [ ] Cantumkan asumsi bisnis, batasan domain, dan aturan delete/update.
- [ ] Catat indeks dan constraint penting (unique, not null, check, FK).

```markdown
# ERD <Nama Sistem>
## Ringkasan
- Tujuan ERD: <misal: memodelkan data inti untuk fitur rekomendasi destinasi>.
- Cakupan: <entitas utama yang dicakup>.

## Diagram
![ERD](./assets/<nama-file-erd>.png)

## Tabel dan Kolom
### <Nama Tabel>
- Primary key: `<pk>`.
- Kolom utama:
  - `nama_kolom` (<tipe>): <deskripsi singkat>.
- Indeks: <daftar indeks dan alasan>.
- Constraint: <FK, unique, check, on delete/update>.
- Catatan: <misal: strategi soft delete, versioning, audit>.

## Relasi
- `<TabelA> 1-N <TabelB>`: <alasan bisnis dan mekanisme FK>.
- `<TabelX> N-N <TabelY>` via `<TabelJunction>`: <kapan dipakai>.

## Keputusan Desain
- Normalisasi/denormalisasi: <alasan>.
- Pola historisasi: <SCD type, kolom berlaku_mulai/berlaku_sampai jika ada>.
- Batasan domain: <unik, NOT NULL, enum, referensial>.
```

Prompt contoh:
```
Buat dokumentasi ERD untuk <nama sistem>. Cantumkan ringkasan tujuan, diagram (placeholder gambar), detail tabel (PK, kolom utama, indeks, constraint, catatan), relasi 1-N dan N-N beserta alasan bisnis, serta keputusan desain (normalisasi, historisasi, batasan domain). Jawab dalam Markdown berbahasa Indonesia.
```

---

## Template Dokumentasi Backend (BE)
Checklist singkat:
- [ ] Tulis konteks sistem, dependensi utama, dan arsitektur eksekusi.
- [ ] Lengkapi konfigurasi lingkungan (env, secret, port, storage).
- [ ] Sertakan flow penting (auth, pembayaran, job/asynkron).
- [ ] Dokumentasikan API (request/response, status code, contoh).
- [ ] Tambahkan panduan observabilitas (log, metriks, tracing) dan operasional.
- [ ] Jelaskan strategi keamanan (auth, rate limit, CORS, hardening) dan recovery.

```markdown
# Backend - <Nama Layanan>
## Ikhtisar
- Fungsi utama: <misal: REST API untuk katalog destinasi>.
- Stack: <bahasa/framework>, DB: <jenis>, Cache/Queue: <opsional>.

## Arsitektur dan Komponen
- Diagram HLA: ![HLA](./assets/<hla-file>.png)
- Komponen: <controller/service/repo>, <job/worker>, <integrasi eksternal>.
- Pola penting: <misal: layered architecture, CQRS, saga, outbox>.

## Lingkungan dan Konfigurasi
- Env wajib: `APP_PORT=`, `DB_DSN=`, `JWT_SECRET_KEY=`, ...
- Profil run: <dev/staging/prod> dan perbedaan konfigurasi.
- Secret management: <misal: .env lokal, Vault, parameter store>.
- Storage/3rd party: <bucket, CDN, payment provider, dsb>.

## Alur Utama
- Autentikasi/otorisasi: <JWT/OAuth, role/permission>.
- Input validation: <layer dan library>.
- Error handling: <format respons error, mapping HTTP status>.
- Job/asynchronous: <queue, jadwal, idempoten>.

## API Reference (ringkas)
- Endpoint: `GET /v1/...`
  - Deskripsi: <apa yang dilakukan>.
  - Request: header, query, path, body.
  - Response: contoh JSON, status code.
- Endpoint lain ...

## Observabilitas
- Logging: <format, level default, korelasi request-id>.
- Metrics: <counter/histogram>, endpoint health.
- Tracing: <jika ada, header propagasi>.

## Keamanan
- Rate limit/CORS: <aturan>.
- Input sanitization: <mekanisme>.
- Hardening: <headers keamanan, TLS, dsb>.

## Operasional
- Menjalankan lokal: `go run main.go` / `docker compose up backend`.
- Migrasi: <perintah>.
- Backup/restore: <jika relevan>.
- Disaster recovery: <RPO/RTO, langkah singkat>.
- Known issues/limitasi: <daftar>.
```

Prompt contoh:
```
Buat dokumentasi backend untuk layanan <nama>. Sertakan: ikhtisar (fungsi utama, stack), arsitektur dan komponen (plus tautan HLA), konfigurasi lingkungan (env, secret, profil), alur utama (auth, validasi, error handling, job), API reference ringkas dengan contoh request/response, observabilitas (log, metrics, tracing), keamanan (rate limit, CORS, hardening), serta operasional (run lokal, migrasi, backup, disaster recovery). Format Markdown, bahasa Indonesia.
```

---

## Template Dokumentasi Frontend (FE)
Checklist singkat:
- [ ] Jelaskan tujuan UI, target pengguna, dan platform (web/mobile).
- [ ] Dokumentasikan struktur proyek, dependency utama, dan standar styling.
- [ ] Sertakan alur layar (navigasi), state management, dan integrasi API.
- [ ] Tambahkan panduan aksesibilitas dan strategi testing.
- [ ] Uraikan strategi performance (code splitting, caching) dan error boundary.

```markdown
# Frontend - <Nama Aplikasi>
## Ikhtisar
- Platform: <web/mobile>.
- Stack: <misal: Vite + React + TypeScript>.
- Tujuan: <misal: UI pencarian destinasi dan rekomendasi personal>.

## Struktur dan Standar
- Folder utama: `src/components`, `src/pages`, `src/state`, `src/assets`.
- Styling: <misal: Tailwind/SCSS/CSS Modules>, design tokens: <warna/typografi>.
- Naming dan pattern: <atomic, feature-sliced, atau lain>.

## Alur UI dan Navigasi
- Diagram/flow: ![UI Flow](./assets/<ui-flow>.png)
- User journey ringkas: <masuk -> cari destinasi -> detail -> simpan>.
- State global vs lokal: <tool state mgmt, kapan dipakai>.

## Integrasi API
- Base URL dan auth header: <contoh>.
- Daftar endpoint yang dipakai + mapping ke layanan BE.
- Error dan loading state: <pattern>.

## Aksesibilitas dan i18n
- Checklist: fokus jelas, label form, kontras warna, keyboard navigation.
- Bahasa: <default dan opsi lain>.

## Performance
- Code splitting: <strategi>.
- Caching: <HTTP cache/service worker>.
- Error boundary: <komponen/kasus>.

## Testing dan Build
- Jenis test: <unit, component, e2e> + tool.
- Menjalankan: `npm test`, `npm run build`, `npm run preview`.
- Deployment: <target env, CDN, cache strategy>.
```

Prompt contoh:
```
Buat dokumentasi frontend untuk aplikasi <nama>. Jelaskan ikhtisar (platform, stack, tujuan), struktur dan standar (folder, styling, naming), alur UI/navigasi dengan diagram placeholder dan user journey, integrasi API (base URL, endpoint yang dipakai, error/loading pattern), aksesibilitas dan i18n, performance (code splitting, caching, error boundary), serta testing/build/deployment. Format Markdown berbahasa Indonesia.
```

---

## Template Dokumentasi Database
Checklist singkat:
- [ ] Catat topologi (primary/replica), versi engine, dan opsi HA/backup.
- [ ] Rinci skema (tabel, kolom, indeks, constraint) beserta rasionalnya.
- [ ] Jelaskan pola akses, query kritis, dan SLA kinerja.
- [ ] Sertakan prosedur migrasi, seeding, backup/restore, retensi, dan arsip.

```markdown
# Database - <Nama Sistem>
## Ringkasan
- Engine dan versi: <MySQL 8/PostgreSQL>.
- Topologi: <single/primary-replica/cluster>, lokasi/region.
- Kapasitas dan SLA: <perkiraan data, QPS, latency target>.

## Skema dan Indeks
- Tabel utama + deskripsi singkat per tabel.
- Detail kolom: `nama` (<tipe>) [NOT NULL/UNIQUE/DEFAULT], deskripsi.
- Indeks: <kolom, tipe (BTREE/HASH), alasan>.
- Constraint dan FK: <on delete/update>, validasi enum/check.

## Pola Akses dan Query Kritis
- Query dominan: <read-heavy/write-heavy, contoh SQL>.
- Optimasi: <caching, pagination, prepared stmt, limit penggunaan LIKE>.
- View/materialized view: <jika ada>.

## Migrasi dan Data Lifecycle
- Tool migrasi: <misal: golang-migrate>, perintah: `<cmd>`.
- Seeding: <skrip/path>.
- Retensi dan arsip: <kebijakan TTL, tabel arsip>.
- Backup/restore: <jadwal, media, uji pemulihan>.
```

Prompt contoh:
```
Buat dokumentasi database untuk <nama sistem>. Sertakan ringkasan engine, topologi, kapasitas/SLA; detail skema (tabel, kolom, indeks, constraints dengan alasan); pola akses dan query kritis plus optimasi; prosedur migrasi, seeding, retensi/arsip, serta backup/restore. Format Markdown berbahasa Indonesia.
```
