// ============================================================================
// CERTIFICATE & FREEMIUM PAYMENT ENGINE (FASE 3)
// Mengelola penerbitan nomor seri sertifikat, pengajuan pembayaran QRIS/transfer,
// pengecekan status verifikasi Admin, dan peluncuran halaman cetak PDF ber-QR.
// ============================================================================

(function (global) {
  "use strict";

  const LOCAL_CERTS_KEY = "toefl_local_certificates_v1";

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));
  }

  function formatRupiah(amount) {
    return "Rp " + Number(amount || 0).toLocaleString("id-ID");
  }

  function generateSerialNumber() {
    const year = new Date().getFullYear();
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `TOEFL-ITP-${year}-${rand}`;
  }

  function loadLocalCerts() {
    try {
      const raw = localStorage.getItem(LOCAL_CERTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalCerts(list) {
    try {
      localStorage.setItem(LOCAL_CERTS_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (e) {}
  }

  function getCertConfig() {
    return Object.assign(
      {
        ORG_NAME: "TOEFL Prep Indonesia",
        ORG_SUBTITLE: "Language Assessment & E-Learning Center",
        SIGNER_NAME: "Program Director",
        SIGNER_TITLE: "Lead Assessor",
        CERT_PRICE_IDR: 50000,
        BANK_NAME: "Transfer Bank / QRIS",
        BANK_ACCOUNT: "1234-5678-9012",
        BANK_HOLDER: "TOEFL Prep Indonesia",
        QRIS_IMAGE_URL: "",
        ADMIN_WHATSAPP: ""
      },
      global.TOEFL_CERT_CONFIG || {}
    );
  }

  /**
   * Membuat record sertifikat berstatus 'locked' setelah simulasi selesai.
   */
  async function createLockedCertificate(summary) {
    const user = (global.TOEFLAppBridge && global.TOEFLAppBridge.getCurrentUser && global.TOEFLAppBridge.getCurrentUser()) || null;
    const participantName = (user && user.name) || (global.TOEFLAppBridge && global.TOEFLAppBridge.getUserName && global.TOEFLAppBridge.getUserName()) || "Peserta TOEFL";

    const certRecord = {
      id: "local-" + Date.now(),
      certificate_number: generateSerialNumber(),
      user_id: user && user.id ? user.id : null,
      participant_name: participantName,
      listening_score: summary.listeningScaled,
      structure_score: summary.structureScaled,
      reading_score: summary.readingScaled,
      total_score: summary.totalToefl,
      cefr_level: summary.cefr ? summary.cefr.code : "B1",
      status: "locked",
      issued_at: summary.completedAt || new Date().toISOString()
    };

    // Simpan lokal sebagai cache & fallback
    const localList = loadLocalCerts();
    localList.unshift(certRecord);
    saveLocalCerts(localList);

    // Jika Supabase aktif & user login, simpan ke tabel certificates
    if (global.TOEFLCloud && global.TOEFLCloud.isConfigured() && user && user.id) {
      try {
        const sb = global.TOEFLCloud.getClient();
        const { data, error } = await sb
          .from("certificates")
          .insert({
            certificate_number: certRecord.certificate_number,
            user_id: user.id,
            participant_name: certRecord.participant_name,
            listening_score: certRecord.listening_score,
            structure_score: certRecord.structure_score,
            reading_score: certRecord.reading_score,
            total_score: certRecord.total_score,
            cefr_level: certRecord.cefr_level,
            status: "locked"
          })
          .select("*")
          .maybeSingle();

        if (!error && data) {
          certRecord.id = data.id;
          const updated = loadLocalCerts().map((c) =>
            c.certificate_number === certRecord.certificate_number ? Object.assign({}, c, data) : c
          );
          saveLocalCerts(updated);
        }
      } catch (e) {
        console.warn("Create certificate cloud warning:", e);
      }
    }

    return certRecord;
  }

  async function fetchUserCertificates() {
    const localList = loadLocalCerts();
    const user = (global.TOEFLAppBridge && global.TOEFLAppBridge.getCurrentUser && global.TOEFLAppBridge.getCurrentUser()) || null;
    if (!global.TOEFLCloud || !global.TOEFLCloud.isConfigured() || !user || !user.id) {
      return localList;
    }
    try {
      const sb = global.TOEFLCloud.getClient();
      const { data, error } = await sb
        .from("certificates")
        .select("*")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: false })
        .limit(20);
      if (!error && Array.isArray(data)) {
        saveLocalCerts(data);
        return data;
      }
    } catch (e) {
      console.warn("Fetch certs warning:", e);
    }
    return localList;
  }

  async function getCertificateByNumber(certNo) {
    if (!certNo) return null;
    if (global.TOEFLCloud && global.TOEFLCloud.isConfigured()) {
      try {
        const sb = global.TOEFLCloud.getClient();
        const { data, error } = await sb
          .from("certificates")
          .select("*")
          .eq("certificate_number", certNo)
          .maybeSingle();
        if (!error && data) return data;
      } catch (e) {
        console.warn("Lookup cert warning:", e);
      }
    }
    return loadLocalCerts().find((c) => c.certificate_number === certNo) || null;
  }

  async function submitCertificateOrder(certRecord, formValues) {
    const cfg = getCertConfig();
    const user = (global.TOEFLAppBridge && global.TOEFLAppBridge.getCurrentUser && global.TOEFLAppBridge.getCurrentUser()) || null;

    if (!global.TOEFLCloud || !global.TOEFLCloud.isConfigured() || !user || !user.id) {
      // Mode lokal: simpan status pending lokal
      const list = loadLocalCerts().map((c) => {
        if (c.certificate_number === certRecord.certificate_number) {
          return Object.assign({}, c, {
            participant_name: formValues.participantName || c.participant_name,
            order_status: "pending",
            payment_note: formValues.paymentNote
          });
        }
        return c;
      });
      saveLocalCerts(list);
      return { ok: true, localOnly: true, message: "Konfirmasi tersimpan (Mode Lokal). Kamu dapat menguji cetak PDF lewat tombol Buka Kunci Demo." };
    }

    const sb = global.TOEFLCloud.getClient();

    // Update nama peserta di sertifikat jika diedit sebelum verifikasi
    if (formValues.participantName && formValues.participantName !== certRecord.participant_name) {
      await sb
        .from("certificates")
        .update({ participant_name: formValues.participantName })
        .eq("id", certRecord.id);
    }

    const { error } = await sb.from("certificate_orders").insert({
      user_id: user.id,
      certificate_id: certRecord.id,
      amount_idr: cfg.CERT_PRICE_IDR,
      payment_method: formValues.paymentMethod || "qris_manual",
      payment_proof_url: formValues.proofUrl || "",
      payment_note: formValues.paymentNote || "",
      payment_status: "pending"
    });

    if (error) {
      return { ok: false, message: "Gagal mengirim konfirmasi pembayaran: " + error.message };
    }
    return {
      ok: true,
      message: "Konfirmasi pembayaran berhasil dikirim! Admin akan memverifikasi dan membuka kunci PDF sertifikatmu segera."
    };
  }

  function unlockLocalDemoCert(certNo) {
    const list = loadLocalCerts().map((c) =>
      c.certificate_number === certNo ? Object.assign({}, c, { status: "paid" }) : c
    );
    saveLocalCerts(list);
  }

  // ==========================================================================
  // MODAL PEMBAYARAN & UNDUH SERTIFIKAT (ALA GLOBALOPERATION)
  // ==========================================================================
  function ensureModalElement() {
    let modal = document.getElementById("cert-unlock-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "cert-unlock-modal";
    modal.className = "fixed inset-0 z-50 hidden bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4";
    document.body.appendChild(modal);
    return modal;
  }

  function openPaymentModal(certRecord, onStatusUpdated) {
    const cfg = getCertConfig();
    const modal = ensureModalElement();
    const isLive = global.TOEFLCloud && global.TOEFLCloud.isConfigured();
    const isPaid = certRecord.status === "paid";

    const waText = encodeURIComponent(
      `Halo Admin ${cfg.ORG_NAME}, saya ingin konfirmasi pembayaran sertifikat TOEFL ITP.\nNo. Sertifikat: ${certRecord.certificate_number}\nNama: ${certRecord.participant_name}\nSkor: ${certRecord.total_score}`
    );
    const waHref = cfg.ADMIN_WHATSAPP ? `https://wa.me/${cfg.ADMIN_WHATSAPP}?text=${waText}` : "";

    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-lg font-extrabold text-slate-900">${isPaid ? "🎉 Sertifikat Resmi Siap Diunduh" : "🔓 Buka Kunci Sertifikat PDF Resmi"}</h3>
            <p class="text-xs text-slate-500 mt-0.5">No. Seri: <strong class="font-mono text-indigo-700">${esc(certRecord.certificate_number)}</strong></p>
          </div>
          <button id="btn-close-cert-modal" type="button" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">✕</button>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
          <div>
            <p class="font-bold text-slate-800">${esc(certRecord.participant_name)}</p>
            <p class="text-slate-500">L: ${certRecord.listening_score} • S: ${certRecord.structure_score} • R: ${certRecord.reading_score} • CEFR ${esc(certRecord.cefr_level)}</p>
          </div>
          <div class="text-right">
            <p class="text-[10px] font-bold uppercase text-slate-400">Total Skor</p>
            <p class="text-xl font-black text-indigo-700">${certRecord.total_score}</p>
          </div>
        </div>

        ${isPaid ? `
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-3 text-center">
            <p class="font-bold">✅ Pembayaran terverifikasi! Sertifikat PDF resmi dengan QR Code verifikasi sudah aktif.</p>
            <div class="flex flex-wrap justify-center gap-2">
              <a href="./certificate.html?no=${encodeURIComponent(certRecord.certificate_number)}" target="_blank" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow transition">
                🖨️ Buka &amp; Unduh PDF Sertifikat
              </a>
              <a href="./verify.html?no=${encodeURIComponent(certRecord.certificate_number)}" target="_blank" class="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-emerald-800 border border-emerald-300 font-bold text-xs transition">
                🔍 Cek Halaman Verifikasi QR
              </a>
            </div>
          </div>
        ` : `
          <div class="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-bold text-indigo-900">Biaya Penerbitan Sertifikat Resmi</span>
              <span class="text-base font-black text-indigo-700">${formatRupiah(cfg.CERT_PRICE_IDR)}</span>
            </div>
            <p class="text-slate-600">Transfer / scan QRIS ke rekening berikut, lalu kirim konfirmasi di formulir bawah agar Admin segera membuka akses PDF sertifikatmu:</p>
            <div class="p-3 rounded-lg bg-white border border-indigo-100 space-y-1">
              <p><strong>Metode:</strong> ${esc(cfg.BANK_NAME)}</p>
              <p><strong>No. Rekening:</strong> <span class="font-mono font-bold text-indigo-700">${esc(cfg.BANK_ACCOUNT)}</span></p>
              <p><strong>Atas Nama:</strong> ${esc(cfg.BANK_HOLDER)}</p>
            </div>
            ${cfg.QRIS_IMAGE_URL ? `<img src="${esc(cfg.QRIS_IMAGE_URL)}" alt="QRIS Pembayaran" class="w-44 h-44 object-contain mx-auto rounded-xl border border-slate-200 bg-white p-2 mt-2" />` : ""}
          </div>

          <form id="form-cert-payment" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nama Lengkap pada Sertifikat</label>
              <input id="cert-input-name" type="text" value="${esc(certRecord.participant_name)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                <select id="cert-input-method" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="qris_manual">QRIS</option>
                  <option value="bank_transfer">Transfer Bank</option>
                  <option value="ewallet">E-Wallet (GoPay/OVO/DANA)</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Nama Pengirim / No. Referensi</label>
                <input id="cert-input-note" type="text" placeholder="Contoh: BCA a.n. Budi" class="w-full px-3 py-2 rounded-xl border border-slate-300" required />
              </div>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Tautan Bukti Transfer (Opsional)</label>
              <input id="cert-input-proof" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-300" />
            </div>
            <div id="cert-order-feedback" class="hidden p-3 rounded-xl font-bold text-center"></div>
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="submit" class="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-sm transition">
                Kirim Konfirmasi Pembayaran
              </button>
              ${waHref ? `<a href="${waHref}" target="_blank" class="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition">💬 Konfirmasi WA</a>` : ""}
            </div>
          </form>

          ${!isLive ? `
            <div class="pt-2 border-t border-slate-100 text-center space-y-2">
              <p class="text-[11px] text-amber-700 font-semibold">Mode Lokal aktif (Supabase belum diisi). Ingin langsung menguji tampilan PDF Sertifikat &amp; QR Verifikasi?</p>
              <button id="btn-demo-unlock-cert" type="button" class="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-xs transition">
                🧪 Simulasi Pembayaran Berhasil (Mode Demo Lokal)
              </button>
            </div>
          ` : ""}
        `}
      </div>
    `;

    modal.classList.remove("hidden");

    const btnClose = document.getElementById("btn-close-cert-modal");
    if (btnClose) btnClose.onclick = () => modal.classList.add("hidden");

    const form = document.getElementById("form-cert-payment");
    const fb = document.getElementById("cert-order-feedback");
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const btn = form.querySelector("button[type='submit']");
        if (btn) { btn.disabled = true; btn.textContent = "Mengirim..."; }
        const res = await submitCertificateOrder(certRecord, {
          participantName: document.getElementById("cert-input-name").value.trim(),
          paymentMethod: document.getElementById("cert-input-method").value,
          paymentNote: document.getElementById("cert-input-note").value.trim(),
          proofUrl: document.getElementById("cert-input-proof").value.trim()
        });
        if (btn) { btn.disabled = false; btn.textContent = "Kirim Konfirmasi Pembayaran"; }
        if (fb) {
          fb.classList.remove("hidden");
          fb.className = res.ok
            ? "p-3 rounded-xl font-bold text-center bg-emerald-50 border border-emerald-200 text-emerald-800"
            : "p-3 rounded-xl font-bold text-center bg-rose-50 border border-rose-200 text-rose-800";
          fb.textContent = res.message;
        }
        if (res.ok && typeof onStatusUpdated === "function") onStatusUpdated();
      };
    }

    const btnDemo = document.getElementById("btn-demo-unlock-cert");
    if (btnDemo) {
      btnDemo.onclick = () => {
        unlockLocalDemoCert(certRecord.certificate_number);
        certRecord.status = "paid";
        openPaymentModal(certRecord, onStatusUpdated);
        if (typeof onStatusUpdated === "function") onStatusUpdated();
      };
    }
  }

  global.TOEFLCertificates = {
    getCertConfig,
    createLockedCertificate,
    fetchUserCertificates,
    getCertificateByNumber,
    openPaymentModal
  };
})(window);
