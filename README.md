# TOEFL ITP E-Learning & Certification Platform — Lengkap (Fase 1, 2 & 3)

Platform e-learning & simulasi ujian TOEFL ITP full-stack siap pakai untuk **GitHub + Vercel + Supabase**, mencakup pembelajaran interaktif 3 seksi, simulasi ujian standar skor 310–677, sistem sertifikat PDF ber-QR verifikasi, alur pembayaran QRIS/transfer manual ala GlobalOperation, dan Dashboard Admin.

## Daftar File & Fungsinya
- `index.html` — Aplikasi utama peserta (Beranda, Listening, Structure, Reading, Latihan, Simulasi Penuh 3 Seksi, Sign Up/Log In Supabase, Riwayat Skor & Sertifikat Saya).
- `admin.html` — Dashboard Admin lengkap (Verifikasi Pembayaran & Penerbitan Sertifikat, Rekap Riwayat Skor + Ekspor CSV, dan Daftar Peserta).
- `certificate.html` — Halaman cetak/simpan PDF Sertifikat Resmi (A4 Landscape) dilengkapi nomor seri unik dan QR Code verifikasi otomatis.
- `verify.html` — Halaman publik untuk mengecek keaslian sertifikat melalui scan QR Code atau input nomor seri.
- `js/supabase-config.js` — Pengaturan `SUPABASE_URL`, `SUPABASE_ANON_KEY`, nama lembaga, penandatangan, harga sertifikat, dan rekening/QRIS.
- `js/toefl-scoring.js` — Tabel konversi skor resmi TOEFL ITP 3 seksi (skala 310–677) & pemetaan level CEFR.
- `js/cloud-sync.js` — Engine Auth & sinkronisasi database Supabase.
- `js/listening-data.js` & `js/listening-engine.js` — 6 modul Listening X-Ray + 30 soal audio multi-pembicara (Web Speech API + dukungan MP3).
- `js/full-simulation.js` — Engine Simulasi TOEFL ITP 3 Seksi (mode Penuh & Mini 30 menit, kunci audio 1× putar).
- `js/certificate-engine.js` — Engine nomor seri sertifikat, modal pembayaran QRIS/transfer, dan status unlock.
- `supabase/schema.sql` — Skema database PostgreSQL + kebijakan keamanan RLS lengkap.
- `vercel.json` — Konfigurasi deployment statis Vercel.

## Cara Setup & Tayang di Vercel (5 Langkah)
1. **Buat proyek Supabase gratis** di [supabase.com](https://supabase.com) (region Singapore), buka **SQL Editor → New Query**, jalankan seluruh isi `supabase/schema.sql`.
2. **Isi konfigurasi** di `js/supabase-config.js`: tempel `SUPABASE_URL` & `SUPABASE_ANON_KEY` (dari **Project Settings → API**), serta sesuaikan nama lembaga, rekening/QRIS, dan harga sertifikat.
3. **Upload / Replace** seluruh isi folder ini ke repositori GitHub `khoirunif/toefl-prep` (Vercel otomatis build & tayang).
4. **Aktifkan akun Admin**: daftar di aplikasi dengan email kamu, lalu jalankan di Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'email-kamu@gmail.com';
   ```
5. **Uji Alur Sertifikat**: selesaikan Simulasi Mini 30 Menit → klik **Buka Kunci Sertifikat** → kirim konfirmasi pembayaran → buka `/admin.html` untuk klik **Setujui** → peserta langsung bisa cetak PDF resmi dan memindai QR Code ke `/verify.html`.
