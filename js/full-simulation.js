// ============================================================================
// FULL TOEFL ITP 3-SECTION EXAM SIMULATION ENGINE (FASE 2)
// Section 1: Listening (Audio 1x Putar) -> Section 2: Structure -> Section 3: Reading
// Skor Akhir menggunakan Tabel Konversi Resmi TOEFL ITP (310 - 677) + CEFR
// ============================================================================

(function (global) {
  "use strict";

  const sim = {
    phase: "lobby", // 'lobby' | 'running' | 'result'
    preset: "full", // 'full' | 'mini'
    sectionIndex: 0, // 0: Listening, 1: Structure, 2: Reading
    qIndex: 0,
    sections: [],
    answers: {}, // { qId: optionIndex }
    playedOnce: {}, // { qId: true } -> strict 1x play lock in exam mode
    remainingSec: 0,
    timerHandle: null,
    resultSummary: null,
    activeCertRecord: null
  };

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));
  }

  function formatMMSS(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (sim.timerHandle) {
      clearInterval(sim.timerHandle);
      sim.timerHandle = null;
    }
  }

  function buildSections(preset) {
    const lisBank = (global.TOEFLListeningData && global.TOEFLListeningData.BANK) || [];
    const bridge = global.TOEFLAppBridge || {};
    const structSet = bridge.getFullStructureSet ? bridge.getFullStructureSet() : null;
    const readSet = bridge.getFullReadingSet ? bridge.getFullReadingSet() : null;

    const structQs = structSet ? structSet.questions : [];
    const readQs = readSet ? readSet.questions : [];

    if (preset === "mini") {
      return [
        {
          key: "Listening",
          title: "Section 1: Listening Comprehension (Mini)",
          minutes: 8,
          questions: lisBank.slice(0, 10)
        },
        {
          key: "Structure",
          title: "Section 2: Structure & Written Expression (Mini)",
          minutes: 7,
          questions: structQs.slice(0, 10)
        },
        {
          key: "Reading",
          title: "Section 3: Reading Comprehension (Mini)",
          minutes: 15,
          questions: readQs.slice(0, 15)
        }
      ];
    }

    return [
      {
        key: "Listening",
        title: "Section 1: Listening Comprehension",
        minutes: 25,
        questions: lisBank
      },
      {
        key: "Structure",
        title: "Section 2: Structure & Written Expression",
        minutes: 25,
        questions: structQs
      },
      {
        key: "Reading",
        title: "Section 3: Reading Comprehension",
        minutes: 55,
        questions: readQs
      }
    ];
  }

  function startSimulation(preset) {
    if (global.TOEFLListening) global.TOEFLListening.stopAudio();
    stopTimer();

    sim.preset = preset || "full";
    sim.sections = buildSections(sim.preset);
    sim.sectionIndex = 0;
    sim.qIndex = 0;
    sim.answers = {};
    sim.playedOnce = {};
    sim.resultSummary = null;
    sim.activeCertRecord = null;
    sim.phase = "running";

    startCurrentSectionTimer();
    renderSimulationView();
  }

  function startCurrentSectionTimer() {
    stopTimer();
    const curSec = sim.sections[sim.sectionIndex];
    if (!curSec) return;
    sim.remainingSec = curSec.minutes * 60;
    sim.timerHandle = setInterval(() => {
      sim.remainingSec -= 1;
      const timerEl = document.getElementById("sim-timer-display");
      if (timerEl) {
        timerEl.textContent = formatMMSS(sim.remainingSec);
        if (sim.remainingSec <= 60) {
          timerEl.classList.add("text-rose-600");
        }
      }
      if (sim.remainingSec <= 0) {
        advanceSection(true);
      }
    }, 1000);
  }

  function advanceSection(autoByTimer) {
    if (global.TOEFLListening) global.TOEFLListening.stopAudio();
    stopTimer();

    if (sim.sectionIndex < sim.sections.length - 1) {
      sim.sectionIndex += 1;
      sim.qIndex = 0;
      startCurrentSectionTimer();
      renderSimulationView();
    } else {
      finishFullSimulation(autoByTimer);
    }
  }

  async function finishFullSimulation() {
    if (global.TOEFLListening) global.TOEFLListening.stopAudio();
    stopTimer();

    const breakdown = sim.sections.map((sec) => {
      let correct = 0;
      sec.questions.forEach((q) => {
        if (sim.answers[q.id] === q.correct) correct++;
      });
      const total = sec.questions.length || 1;
      const ratio = correct / total;
      const scaled = global.TOEFLScoring
        ? global.TOEFLScoring.convertByRatio(sec.key, ratio)
        : 31;
      return {
        section: sec.key,
        correct,
        total,
        pct: Math.round(ratio * 100),
        scaled
      };
    });

    const s1 = breakdown[0] ? breakdown[0].scaled : 31;
    const s2 = breakdown[1] ? breakdown[1].scaled : 31;
    const s3 = breakdown[2] ? breakdown[2].scaled : 31;
    const totalToefl = global.TOEFLScoring
      ? global.TOEFLScoring.calculateTotalScore(s1, s2, s3, true)
      : Math.round(((s1 + s2 + s3) * 10) / 3);
    const cefr = global.TOEFLScoring
      ? global.TOEFLScoring.getCefrLevel(totalToefl)
      : { code: "B1", label: "Intermediate", badgeClass: "bg-sky-100 text-sky-800" };

    const totalCorrect = breakdown.reduce((acc, b) => acc + b.correct, 0);
    const totalQuestions = breakdown.reduce((acc, b) => acc + b.total, 0);

    sim.resultSummary = {
      preset: sim.preset,
      breakdown,
      listeningScaled: s1,
      structureScaled: s2,
      readingScaled: s3,
      totalToefl,
      cefr,
      totalCorrect,
      totalQuestions,
      completedAt: new Date().toISOString()
    };
    sim.phase = "result";

    // Simpan ke riwayat lokal & Supabase Cloud via TOEFLAppBridge
    if (global.TOEFLAppBridge && typeof global.TOEFLAppBridge.saveSimulationResult === "function") {
      global.TOEFLAppBridge.saveSimulationResult({
        setId: sim.preset === "mini" ? "full-sim-mini" : "full-sim-itp",
        title: sim.preset === "mini" ? "Simulasi Mini TOEFL ITP (3 Seksi)" : "Simulasi Penuh TOEFL ITP (3 Seksi)",
        section: "Full Simulation",
        mode: "exam",
        correct: totalCorrect,
        total: totalQuestions,
        pct: Math.round((totalCorrect / Math.max(1, totalQuestions)) * 100),
        convertedScore: totalToefl,
        listeningScaled: s1,
        structureScaled: s2,
        readingScaled: s3,
        totalToeflScore: totalToefl,
        date: sim.resultSummary.completedAt
      });
    }

    if (global.TOEFLCertificates && typeof global.TOEFLCertificates.createLockedCertificate === "function") {
      sim.activeCertRecord = await global.TOEFLCertificates.createLockedCertificate(sim.resultSummary);
    }

    renderSimulationView();
  }

  function renderSimulationView() {
    const root = document.getElementById("simulation-app-root");
    if (!root) return;

    if (sim.phase === "lobby") {
      root.innerHTML = renderLobby();
      bindLobbyEvents();
    } else if (sim.phase === "running") {
      root.innerHTML = renderRunning();
      bindRunningEvents();
    } else {
      root.innerHTML = renderResult();
      bindResultEvents();
    }
  }

  function renderLobby() {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">🏆 TOEFL ITP Prediction Test • 3 Seksi Standar</span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">Simulasi Ujian TOEFL ITP Lengkap</h2>
          <p class="text-sm text-slate-600 mt-2 leading-relaxed">Uji kesiapanmu dengan alur standar TOEFL ITP: <strong>Section 1 Listening</strong> (audio hanya 1× putar), <strong>Section 2 Structure &amp; Written Expression</strong>, dan <strong>Section 3 Reading Comprehension</strong>. Skor akhir dihitung memakai tabel konversi resmi skala <strong>310 – 677</strong>.</p>
        </div>

        <!-- AUDIO CHECK -->
        <div class="p-4 rounded-xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-xs font-extrabold text-sky-900">🔊 Cek Audio Sebelum Memulai Ujian</p>
            <p id="sim-audio-test-msg" class="text-xs text-sky-800 mt-0.5">Pastikan volume perangkat atau headset kamu aktif agar Section 1 Listening terdengar jelas.</p>
          </div>
          <button id="btn-sim-test-audio" type="button" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold shadow-sm transition">
            ▶ Tes Suara Sekarang
          </button>
        </div>

        <!-- SIMULATION MODE CARDS -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-5 rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">Rekomendasi Resmi</span>
                <span class="text-xs font-bold text-indigo-700">~105 Menit</span>
              </div>
              <h3 class="text-lg font-extrabold text-slate-900">Simulasi Standar Penuh (3 Seksi)</h3>
              <ul class="text-xs text-slate-700 space-y-1 list-disc pl-4">
                <li><strong>Section 1 Listening:</strong> 30 soal audio (terkalibrasi skala 50) • 25 menit</li>
                <li><strong>Section 2 Structure:</strong> 40 soal resmi • 25 menit</li>
                <li><strong>Section 3 Reading:</strong> 50 soal (5 wacana penuh) • 55 menit</li>
              </ul>
            </div>
            <button id="btn-start-sim-full" type="button" class="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-sm transition">
              Mulai Simulasi Penuh →
            </button>
          </div>

          <div class="p-5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">Pretest Cepat</span>
                <span class="text-xs font-bold text-slate-500">30 Menit</span>
              </div>
              <h3 class="text-lg font-extrabold text-slate-900">Simulasi Mini TOEFL ITP (3 Seksi)</h3>
              <ul class="text-xs text-slate-600 space-y-1 list-disc pl-4">
                <li><strong>Section 1 Listening:</strong> 10 soal audio • 8 menit</li>
                <li><strong>Section 2 Structure:</strong> 10 soal • 7 menit</li>
                <li><strong>Section 3 Reading:</strong> 15 soal • 15 menit</li>
              </ul>
            </div>
            <button id="btn-start-sim-mini" type="button" class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm transition">
              Mulai Simulasi Cepat (30 Menit) →
            </button>
          </div>
        </div>

        <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
          <p class="font-extrabold">📌 Aturan Simulasi Standar:</p>
          <p>1. Audio pada Section 1 Listening hanya dapat diputar <strong>1 kali per soal</strong> tanpa transkrip. 2. Setelah berpindah ke seksi berikutnya, kamu tidak dapat kembali ke seksi sebelumnya. 3. Hasil simulasi otomatis tersimpan ke akunmu.</p>
        </div>
      </div>
    `;
  }

  function renderRunning() {
    const sec = sim.sections[sim.sectionIndex];
    const q = sec.questions[sim.qIndex];
    const isListening = sec.key === "Listening";
    const isReading = sec.key === "Reading";
    const alreadyPlayed = !!sim.playedOnce[q.id];
    const passageHtml = isReading && q.passageId && global.TOEFLAppBridge && global.TOEFLAppBridge.getPassageHtml
      ? global.TOEFLAppBridge.getPassageHtml(q.passageId)
      : "";

    const answeredInSec = sec.questions.filter((item) => sim.answers[item.id] !== undefined).length;

    return `
      <div class="space-y-4">
        <!-- EXAM TOP BAR -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold">${esc(sec.title)}</span>
              <span class="text-xs font-bold text-slate-500">Soal ${sim.qIndex + 1} / ${sec.questions.length}</span>
            </div>
            <p class="text-[11px] text-slate-500 mt-1">Terjawab di seksi ini: <strong>${answeredInSec}/${sec.questions.length}</strong></p>
          </div>

          <div class="flex items-center gap-3">
            <div class="px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-center">
              <p class="text-[10px] font-bold uppercase text-slate-500">Sisa Waktu</p>
              <p id="sim-timer-display" class="text-base font-extrabold text-slate-900 font-mono">${formatMMSS(sim.remainingSec)}</p>
            </div>
            <button id="btn-sim-next-section" type="button" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition">
              ${sim.sectionIndex < 2 ? "Selesai Seksi Ini →" : "Akhiri &amp; Hitung Skor ✓"}
            </button>
          </div>
        </div>

        <!-- QUESTION AREA -->
        <div class="grid grid-cols-1 ${isReading && passageHtml ? "lg:grid-cols-12" : ""} gap-4">
          ${isReading && passageHtml ? `
            <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm max-h-[65vh] overflow-y-auto space-y-3">
              <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-700">${esc(q.passageTitle || "Reading Passage")}</p>
              <div class="prose prose-sm max-w-none text-slate-800 leading-relaxed space-y-3 font-serif">${passageHtml}</div>
            </div>
          ` : ""}

          <div class="${isReading && passageHtml ? "lg:col-span-6" : ""} bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            ${isListening ? `
              <div class="p-4 rounded-xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-extrabold text-sky-900">🎧 Audio Soal #${sim.qIndex + 1} (${esc(q.part || "Listening")})</p>
                  <p id="sim-lis-status" class="text-[11px] text-sky-800 mt-0.5">
                    ${alreadyPlayed ? "Audio sudah diputar (aturan ujian TOEFL: maks. 1× putar)." : "Klik Putar Audio untuk mendengarkan rekaman (1× putar)."}
                  </p>
                </div>
                <button id="btn-sim-play-audio" type="button" ${alreadyPlayed ? "disabled" : ""} class="px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm transition ${alreadyPlayed ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-sky-600 hover:bg-sky-700 text-white"}">
                  ${alreadyPlayed ? "🔒 Sudah Diputar (1/1)" : "▶ Putar Audio (1×)"}
                </button>
              </div>
            ` : ""}

            <div class="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">${esc(q.prompt)}</div>

            <div class="space-y-2.5">
              ${q.options.map((opt, idx) => {
                const selected = sim.answers[q.id] === idx;
                return `
                  <button data-sim-opt="${idx}" type="button" class="w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition ${selected ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-bold shadow-sm" : "bg-slate-50 border-slate-200 hover:border-indigo-300 text-slate-800"}">
                    ${esc(opt)}
                  </button>
                `;
              }).join("")}
            </div>

            <div class="flex items-center justify-between pt-3 border-t border-slate-100">
              <button id="btn-sim-prev-q" type="button" ${sim.qIndex === 0 ? "disabled" : ""} class="px-3.5 py-2 rounded-xl text-xs font-bold border transition ${sim.qIndex === 0 ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed" : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"}">
                ← Sebelumnya
              </button>
              <button id="btn-sim-next-q" type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold transition">
                ${sim.qIndex < sec.questions.length - 1 ? "Soal Berikutnya →" : (sim.sectionIndex < 2 ? "Lanjut ke Seksi Berikutnya →" : "Selesai &amp; Lihat Skor ✓")}
              </button>
            </div>
          </div>
        </div>

        <!-- QUESTION NAVIGATOR -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p class="text-[11px] font-bold text-slate-500 mb-2">Navigasi Nomor Soal (${esc(sec.key)}):</p>
          <div class="flex flex-wrap gap-1.5">
            ${sec.questions.map((item, idx) => {
              const isCur = idx === sim.qIndex;
              const isAns = sim.answers[item.id] !== undefined;
              let cls = "bg-slate-100 text-slate-600 border-slate-200";
              if (isCur) cls = "bg-indigo-600 text-white border-indigo-600";
              else if (isAns) cls = "bg-emerald-100 text-emerald-800 border-emerald-300";
              return `<button data-sim-jump="${idx}" type="button" class="w-8 h-8 rounded-lg border text-xs font-bold transition ${cls}">${idx + 1}</button>`;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderResult() {
    const r = sim.resultSummary;
    const userName = (global.TOEFLAppBridge && global.TOEFLAppBridge.getUserName && global.TOEFLAppBridge.getUserName()) || "Peserta TOEFL";

    return `
      <div class="space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-4">
          <span class="inline-block px-3 py-1 rounded-full text-xs font-extrabold ${r.cefr.badgeClass}">CEFR Level: ${esc(r.cefr.code)} — ${esc(r.cefr.label)}</span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Hasil Simulasi TOEFL ITP</h2>
          <div class="inline-block px-8 py-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200">
            <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Total Converted Score</p>
            <p class="text-5xl font-black text-indigo-900 mt-1">${r.totalToefl}</p>
            <p class="text-[11px] text-slate-500 mt-1">Skala Standar TOEFL ITP (310 – 677)</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-2 text-left">
            ${r.breakdown.map((b) => `
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p class="text-xs font-bold text-slate-500">${esc(b.section)}</p>
                <p class="text-2xl font-extrabold text-slate-900 mt-1">${b.scaled} <span class="text-xs font-semibold text-slate-400">/ ${b.section === "Reading" ? "67" : "68"}</span></p>
                <p class="text-[11px] text-slate-600 mt-1">Benar: <strong>${b.correct}/${b.total}</strong> (${b.pct}%)</p>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- PREVIEW SERTIFIKAT BER-WATERMARK (PONDASI FASE 3) -->
        <div class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border-4 border-amber-400/60 shadow-lg">
          <div class="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-10 rotate-[-18deg] text-5xl sm:text-6xl font-black tracking-widest">
            PREVIEW SERTIFIKAT
          </div>
          <div class="relative z-10 text-center space-y-3">
            <p class="text-xs uppercase tracking-[0.25em] text-amber-300 font-bold">Certificate of Achievement • TOEFL ITP Prediction</p>
            <h3 class="text-2xl sm:text-3xl font-serif font-bold">${esc(userName)}</h3>
            <p class="text-xs text-slate-300">Telah menyelesaikan Simulasi Standar TOEFL ITP 3 Seksi dengan skor resmi:</p>
            <div class="flex flex-wrap justify-center gap-4 text-xs pt-1">
              <span class="px-3 py-1 rounded-lg bg-white/10">Listening: <strong>${r.listeningScaled}</strong></span>
              <span class="px-3 py-1 rounded-lg bg-white/10">Structure: <strong>${r.structureScaled}</strong></span>
              <span class="px-3 py-1 rounded-lg bg-white/10">Reading: <strong>${r.readingScaled}</strong></span>
              <span class="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold">Total: ${r.totalToefl}</span>
            </div>
            ${sim.activeCertRecord ? `<p class="text-[11px] font-mono text-amber-300">No. Seri Sertifikat: ${esc(sim.activeCertRecord.certificate_number)}</p>` : ""}
            <div class="pt-4 flex flex-wrap justify-center gap-3">
              <button id="btn-sim-cert-unlock" type="button" class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow transition">
                ${sim.activeCertRecord && sim.activeCertRecord.status === "paid" ? "✅ Buka &amp; Unduh Sertifikat PDF Resmi" : "🔓 Buka Kunci &amp; Unduh Sertifikat PDF Resmi"}
              </button>
              <button id="btn-sim-restart" type="button" class="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm transition">
                ↺ Ulangi Simulasi
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindLobbyEvents() {
    const btnTest = document.getElementById("btn-sim-test-audio");
    const msgEl = document.getElementById("sim-audio-test-msg");
    if (btnTest) {
      btnTest.onclick = () => {
        if (!global.TOEFLListening) return;
        global.TOEFLListening.playItem({
          script: [
            { speaker: "Narrator", voice: "narrator", text: "Audio check. Welcome to the TOEFL ITP Listening Comprehension section. If you can hear this clearly, you are ready to begin." }
          ]
        }, {
          rate: 1.0,
          onSpeakerChange: () => { if (msgEl) msgEl.textContent = "🔊 Memutar tes suara bahasa Inggris..."; },
          onEnd: () => { if (msgEl) msgEl.textContent = "✓ Tes suara selesai! Audio perangkatmu siap untuk ujian."; },
          onError: (m) => { if (msgEl) msgEl.textContent = m; }
        });
      };
    }

    const btnFull = document.getElementById("btn-start-sim-full");
    const btnMini = document.getElementById("btn-start-sim-mini");
    if (btnFull) btnFull.onclick = () => startSimulation("full");
    if (btnMini) btnMini.onclick = () => startSimulation("mini");
  }

  function bindRunningEvents() {
    const sec = sim.sections[sim.sectionIndex];
    const q = sec.questions[sim.qIndex];

    const btnPlay = document.getElementById("btn-sim-play-audio");
    const statusEl = document.getElementById("sim-lis-status");
    if (btnPlay && !sim.playedOnce[q.id]) {
      btnPlay.onclick = () => {
        sim.playedOnce[q.id] = true;
        btnPlay.disabled = true;
        btnPlay.className = "px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm bg-slate-200 text-slate-500 cursor-not-allowed";
        btnPlay.textContent = "🔊 Sedang Diputar...";
        global.TOEFLListening.playItem(q, {
          rate: 1.0,
          onSpeakerChange: (spk) => {
            if (statusEl && spk) statusEl.textContent = `Sedang berbicara: ${spk}...`;
          },
          onEnd: () => {
            btnPlay.textContent = "🔒 Sudah Diputar (1/1)";
            if (statusEl) statusEl.textContent = "Rekaman selesai diputar (1/1). Pilih jawaban terbaikmu.";
          },
          onError: (m) => {
            if (statusEl) statusEl.textContent = m;
          }
        });
      };
    }

    document.querySelectorAll("[data-sim-opt]").forEach((btn) => {
      btn.onclick = () => {
        sim.answers[q.id] = parseInt(btn.getAttribute("data-sim-opt"), 10);
        renderSimulationView();
      };
    });

    const btnPrev = document.getElementById("btn-sim-prev-q");
    if (btnPrev && sim.qIndex > 0) {
      btnPrev.onclick = () => {
        if (global.TOEFLListening) global.TOEFLListening.stopAudio();
        sim.qIndex -= 1;
        renderSimulationView();
      };
    }

    const btnNext = document.getElementById("btn-sim-next-q");
    if (btnNext) {
      btnNext.onclick = () => {
        if (global.TOEFLListening) global.TOEFLListening.stopAudio();
        if (sim.qIndex < sec.questions.length - 1) {
          sim.qIndex += 1;
          renderSimulationView();
        } else {
          if (confirm(sim.sectionIndex < 2
            ? "Pindah ke seksi berikutnya? Kamu tidak dapat kembali ke seksi ini."
            : "Akhiri simulasi dan hitung skor TOEFL ITP sekarang?")) {
            advanceSection(false);
          }
        }
      };
    }

    const btnNextSec = document.getElementById("btn-sim-next-section");
    if (btnNextSec) {
      btnNextSec.onclick = () => {
        if (confirm(sim.sectionIndex < 2
          ? "Selesaikan seksi ini dan lanjut ke seksi berikutnya? Kamu tidak dapat kembali."
          : "Akhiri seluruh simulasi dan lihat hasil skor TOEFL ITP?")) {
          advanceSection(false);
        }
      };
    }

    document.querySelectorAll("[data-sim-jump]").forEach((btn) => {
      btn.onclick = () => {
        if (global.TOEFLListening) global.TOEFLListening.stopAudio();
        sim.qIndex = parseInt(btn.getAttribute("data-sim-jump"), 10);
        renderSimulationView();
      };
    });
  }

  function bindResultEvents() {
    const btnRestart = document.getElementById("btn-sim-restart");
    if (btnRestart) {
      btnRestart.onclick = () => {
        sim.phase = "lobby";
        renderSimulationView();
      };
    }
    const btnUnlock = document.getElementById("btn-sim-cert-unlock");
    if (btnUnlock) {
      btnUnlock.onclick = () => {
        if (global.TOEFLCertificates && sim.activeCertRecord) {
          global.TOEFLCertificates.openPaymentModal(sim.activeCertRecord, () => {
            renderSimulationView();
          });
        }
      };
    }
  }

  global.TOEFLSimulation = {
    renderSimulationView,
    stopTimer
  };
})(window);
