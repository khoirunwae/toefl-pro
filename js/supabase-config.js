// ============================================================================
// KONFIGURASI SUPABASE & SERTIFIKAT — TOEFL Prep Platform (Lengkap Fase 1–3)
// ============================================================================
// 1. Isi SUPABASE_URL dan SUPABASE_ANON_KEY dari Dashboard Supabase:
//    Project Settings -> API -> Project URL & anon/public key
// 2. Sesuaikan identitas lembaga, harga sertifikat, dan rekening/QRIS di bawah.
//
// Selama SUPABASE_URL masih berisi placeholder, aplikasi tetap berjalan
// normal dalam "Mode Lokal" (localStorage) agar bisa dicoba langsung.
// ============================================================================

window.TOEFL_SUPABASE_CONFIG = {
  SUPABASE_URL: "https://oizzqfxuwwsetowkzhqp.supabase.co/rest/v1/",
  SUPABASE_ANON_KEY: "sb_publishable_hJ7pc3zYQcbNbfikS3asxQ_BCk0M5na"
};

window.TOEFL_CERT_CONFIG = {
  ORG_NAME: "TOEFL Prep Indonesia",
  ORG_SUBTITLE: "Language Assessment & E-Learning Center",
  SIGNER_NAME: "Khoirun Ibnu Farid",
  SIGNER_TITLE: "Program Director & Lead Assessor",
  CERT_PRICE_IDR: 50000,
  BANK_NAME: "Bank Mandiri / BCA / QRIS",
  BANK_ACCOUNT: "1234-5678-9012",
  BANK_HOLDER: "TOEFL Prep Indonesia",
  QRIS_IMAGE_URL: "", // Opsional: tempel URL gambar QRIS Anda
  ADMIN_WHATSAPP: "6281234567890" // Format 628xxx tanpa tanda +
};
