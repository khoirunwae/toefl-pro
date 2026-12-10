# TOEFL ITP Interactive E-Learning & Full Simulation (Fase 3 — Merged)

Proyek ini menggabungkan arsitektur **Fase 3** (Supabase Cloud Auth & Database, Admin Dashboard, Sertifikat PDF + Verifikasi QR, serta Simulasi Ujian Penuh 3 Seksi) dengan modul **Listening Comprehension & Listening Lab** dari `Toefl Rev2.html`.

## Fitur Utama
- **Supabase Cloud & Admin Panel**: Login/Daftar (Email & Google OAuth), sinkronisasi progres & riwayat skor otomatis, serta halaman khusus admin (`admin.html`).
- **Sertifikat & Verifikasi QR**: Penerbitan sertifikat skor TOEFL ITP (`certificate.html`) dan halaman verifikasi publik (`verify.html`).
- **Listening Lab Interaktif (10 Skills / 4 Grup)**: X-Ray transkrip (Kata Kunci, Petunjuk, Jebakan), sorotan kalimat aktif (termasuk Part C yang sudah dipecah per kalimat), kontrol kecepatan audio, auto-fallback jika TTS gagal, dan dukungan `audioSrc` untuk MP3/WAV asli.
- **Bank Soal Listening 90 Soal (3 Paket)**:
  1. `Listening Diagnostic Pre-Test (Paper)` — **Full 50 Soal** (Part A: 30, Part B: 8, Part C: 12)
  2. `Paket Listening 1: Short Dialogues` — **10 Soal**
  3. `Paket Listening 2: Bank Latihan Tambahan` — **30 Soal** (Part A, B, C)
- **Simulasi Ujian Penuh 140 Soal (`🏆 Simulasi`)**: 50 Listening (35 menit, terkunci tidak bisa mundur) + 40 Structure (25 menit) + 50 Reading (55 menit), lengkap dengan tombol **Bendera Ragu-ragu** dan konversi skor resmi TOEFL ITP (310–677).
- **Perbaikan Tambahan**: Focus Mode & Font Zoom sudah mendukung Listening, Quick Diagnostic 12 soal mencakup 3 seksi (Listening, Structure, Reading), dan aturan tidak bisa mundur pada Mode Ujian Listening aktif di runner latihan maupun simulasi penuh.

## Cara Deploy (Vercel / Static Hosting)
1. Pastikan kredensial Supabase (`SUPABASE_URL` dan `SUPABASE_ANON_KEY`) sudah diisi di `js/supabase-config.js`.
2. Jalankan `supabase/schema.sql` di Supabase SQL Editor (jika belum).
3. Upload seluruh isi folder ini ke Vercel / Netlify / GitHub Pages.
