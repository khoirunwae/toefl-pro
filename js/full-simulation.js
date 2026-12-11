// ============================================================================
// FULL TOEFL ITP 3-SECTION EXAM SIMULATION ENGINE (UPGRADED CBT EXAM LAYOUT)
// - Layout Ujian CBT Profesional (Header 3 Seksi, Progress Bar, Sidebar Navigator)
// - Section 1 Listening: STRICT FORWARD-ONLY (Tidak Bisa Mundur) + Audio 1x Putar
// - Section 2 Structure & Section 3 Reading: Fitur Bendera Ragu-Ragu (Flagging)
// - Skor Akhir Resmi TOEFL ITP (310 - 677) + CEFR + Sertifikat PDF ber-QR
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
    flagged: {}, // { qId: true } -> bendera ragu-ragu
    playedOnce: {}, // { qId: true } -> strict 1x play lock in exam mode
    playedTalks: {}, // { talkId: true } -> track Part B/C conversation/talk playback
    audioErrorMsg: {}, // { qId: string } -> error message if TTS fails
    transcriptOpen: {}, // { qId: true } -> emergency transcript toggle on audio failure
    playingQId: null,
    activeAudioStatus: "",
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
    const bridge = global.TOEFLAppBridge || {};
    const bridgeLis = (bridge.getFullListeningQuestions && bridge.getFullListeningQuestions()) || [];
    const fallbackLis = (global.TOEFLListeningData && global.TOEFLListeningData.BANK) || [];
    const lisBank = bridgeLis.length >= 50 ? bridgeLis : fallbackLis;
    const structSet = bridge.getFullStructureSet ? bridge.getFullStructureSet() : null;
    const readSet = bridge.getFullReadingSet ? bridge.getFullReadingSet() : null;

    const structQs = structSet ? structSet.questions : [];
    const readQs = readSet ? readSet.questions : [];

    if (preset === "mini") {
      return [
        {
          key: "Listening",
          shortLabel: "1. Listening",
          title: "Section 1: Listening Comprehension (Mini)",
          minutes: 8,
          questions: lisBank.slice(0, 10)
        },
        {
          key: "Structure",
          shortLabel: "2. Structure",
          title: "Section 2: Structure & Written Expression (Mini)",
          minutes: 7,
          questions: structQs.slice(0, 10)
        },
        {
          key: "Reading",
          shortLabel: "3. Reading",
          title: "Section 3: Reading Comprehension (Mini)",
          minutes: 15,
          questions: readQs.slice(0, 15)
        }
      ];
    }

    return [
      {
        key: "Listening",
        shortLabel: "1. Listening",
        title: "Section 1: Listening Comprehension",
        minutes: 35,
        questions: lisBank
      },
      {
        key: "Structure",
        shortLabel: "2. Structure",
        title: "Section 2: Structure & Written Expression",
        minutes: 25,
        questions: structQs
      },
      {
        key: "Reading",
        shortLabel: "3. Reading",
        title: "Section 3: Reading Comprehension",
        minutes: 55,
        questions: readQs
      }
    ];
  }

  function startSimulation(preset) {
    sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
    stopTimer();

    sim.preset = preset || "full";
    sim.sections = buildSections(sim.preset);
    sim.sectionIndex = 0;
    sim.qIndex = 0;
    sim.answers = {};
    sim.flagged = {};
    sim.playedOnce = {};
    sim.playedTalks = {};
    sim.audioErrorMsg = {};
    sim.transcriptOpen = {};
    sim.playingQId = null;
    sim.activeAudioStatus = "";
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
          timerEl.classList.add("text-rose-400", "animate-pulse");
        }
      }
      if (sim.remainingSec <= 0) {
        advanceSection(true);
      }
    }, 1000);
  }

  function advanceSection(autoByTimer) {
    sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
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
    sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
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
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">🏆 TOEFL ITP Prediction Test • CBT Exam Environment</span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">Simulasi Ujian TOEFL ITP Standar</h2>
          <p class="text-sm text-slate-600 mt-2 leading-relaxed">Dirancang menyerupai ruang ujian CBT TOEFL asli: <strong>Section 1 Listening</strong> hanya bisa maju (tidak bisa kembali ke soal sebelumnya) dengan audio 1× putar, sedangkan <strong>Section 2 Structure</strong> dan <strong>Section 3 Reading</strong> dilengkapi fitur <strong>Bendera Ragu-Ragu (🚩)</strong> untuk meninjau soal sebelum waktu habis.</p>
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
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">Standar Resmi</span>
                <span class="text-xs font-bold text-indigo-700">115 Menit</span>
              </div>
              <h3 class="text-lg font-extrabold text-slate-900">Simulasi Standar Penuh (3 Seksi)</h3>
              <ul class="text-xs text-slate-700 space-y-1 list-disc pl-4">
                <li><strong>Section 1 Listening:</strong> 50 soal audio (1× putar, tidak bisa mundur) • 35 menit</li>
                <li><strong>Section 2 Structure:</strong> 40 soal resmi (bisa tandai ragu-ragu) • 25 menit</li>
                <li><strong>Section 3 Reading:</strong> 50 soal / 5 wacana penuh (bisa tandai ragu-ragu) • 55 menit</li>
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
                <li><strong>Section 1 Listening:</strong> 10 soal audio (1× putar, tidak bisa mundur) • 8 menit</li>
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
          <p class="font-extrabold">📌 Tata Tertib Ujian TOEFL ITP:</p>
          <p>1. Pada <strong>Section 1 Listening</strong>, audio hanya diputar <strong>1 kali</strong> dan kamu <strong>tidak bisa kembali ke soal sebelumnya</strong>. 2. Pada <strong>Structure &amp; Reading</strong>, gunakan tombol <strong>🚩 Tandai Ragu-Ragu</strong> untuk menandai soal yang ingin dicek ulang di panel nomor soal. 3. Setelah pindah seksi, kamu tidak bisa kembali ke seksi sebelumnya.</p>
        </div>
      </div>
    `;
  }

  function renderNavigatorPanel(sec, isListening) {
    const answeredCount = sec.questions.filter((item) => sim.answers[item.id] !== undefined).length;
    const flaggedCount = sec.questions.filter((item) => !!sim.flagged[item.id]).length;
    const unansweredCount = sec.questions.length - answeredCount;

    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
          <p class="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Navigator Soal</p>
          <span class="text-[11px] font-bold text-slate-500">${answeredCount}/${sec.questions.length}</span>
        </div>

        <div class="grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold">
          <div class="p-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            <div class="text-sm font-black">${answeredCount}</div>Dijawab
          </div>
          <div class="p-1.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
            <div class="text-sm font-black">${flaggedCount}</div>🚩 Ragu
          </div>
          <div class="p-1.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
            <div class="text-sm font-black">${unansweredCount}</div>Kosong
          </div>
        </div>

        ${isListening ? `
          <div class="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-[11px] text-sky-900 leading-snug">
            🔒 <strong>Aturan Listening TOEFL:</strong> Soal berjalan satu arah (tidak bisa klik mundur atau lompat nomor).
          </div>
        ` : `
          <p class="text-[11px] text-slate-500">Klik nomor soal untuk melompat atau meninjau soal bertanda bendera kuning.</p>
        `}

        <div class="grid grid-cols-5 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
          ${sec.questions.map((item, idx) => {
            const isCur = idx === sim.qIndex;
            const isAns = sim.answers[item.id] !== undefined;
            const isFlag = !!sim.flagged[item.id];
            const isPast = idx < sim.qIndex;

            let cls = "bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-400";
            if (isCur) {
              cls = "bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-300";
            } else if (isFlag) {
              cls = "bg-amber-400 text-slate-950 border-amber-500 font-extrabold";
            } else if (isAns) {
              cls = "bg-emerald-100 text-emerald-900 border-emerald-300";
            }

            if (isListening) {
              const lockCls = isCur
                ? "bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-300"
                : isPast
                ? (isAns ? "bg-emerald-50 text-emerald-700 border-emerald-200 opacity-75" : "bg-rose-50 text-rose-500 border-rose-200 opacity-75")
                : "bg-slate-100 text-slate-400 border-slate-200 opacity-60";
              return `<div class="h-8 rounded-lg border text-xs font-bold flex items-center justify-center cursor-not-allowed select-none ${lockCls}" title="${isPast ? "Sudah terlewati (terkunci)" : (isCur ? "Soal aktif" : "Belum dibuka")}">${idx + 1}</div>`;
            }

            return `
              <button data-sim-jump="${idx}" type="button" class="relative h-8 rounded-lg border text-xs font-bold transition flex items-center justify-center ${cls}" title="${isFlag ? "Ditandai ragu-ragu" : (isAns ? "Sudah dijawab" : "Belum dijawab")}">
                ${idx + 1}${isFlag ? `<span class="absolute -top-1 -right-1 text-[9px]">🚩</span>` : ""}
              </button>
            `;
          }).join("")}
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
    const isFlagged = !!sim.flagged[q.id];
    const passageHtml = isReading && q.passageId && global.TOEFLAppBridge && global.TOEFLAppBridge.getPassageHtml
      ? global.TOEFLAppBridge.getPassageHtml(q.passageId)
      : "";

    const answeredInSec = sec.questions.filter((item) => sim.answers[item.id] !== undefined).length;
    const progressPct = Math.round(((sim.qIndex + 1) / Math.max(1, sec.questions.length)) * 100);

    return `
      <div class="space-y-4">
        <!-- OFFICIAL CBT EXAM DARK HEADER -->
        <div class="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-700 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                ${sim.sections.map((s, idx) => {
                  let pill = "bg-slate-800 text-slate-400 border-slate-700";
                  let icon = "🔒";
                  if (idx < sim.sectionIndex) { pill = "bg-emerald-900/60 text-emerald-300 border-emerald-700"; icon = "✓"; }
                  else if (idx === sim.sectionIndex) { pill = "bg-indigo-600 text-white border-indigo-400"; icon = "●"; }
                  return `<span class="px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${pill}">${icon} ${esc(s.shortLabel)}</span>`;
                }).join("")}
              </div>
              <h3 class="text-sm sm:text-base font-extrabold text-white pt-0.5">${esc(sec.title)}</h3>
            </div>

            <div class="flex items-center gap-3">
              <div class="px-4 py-1.5 rounded-xl bg-slate-800 border border-slate-600 text-center min-w-[96px]">
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sisa Waktu</p>
                <p id="sim-timer-display" class="text-lg font-black text-amber-300 font-mono">${formatMMSS(sim.remainingSec)}</p>
              </div>
              <button id="btn-sim-next-section" type="button" class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow transition">
                ${sim.sectionIndex < 2 ? "Selesai Seksi Ini →" : "Kumpulkan Ujian ✓"}
              </button>
            </div>
          </div>

          <!-- Progress bar -->
          <div class="space-y-1">
            <div class="flex justify-between text-[11px] text-slate-300 font-semibold">
              <span>Soal ${sim.qIndex + 1} dari ${sec.questions.length}</span>
              <span>Terjawab: ${answeredInSec}/${sec.questions.length}</span>
            </div>
            <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-indigo-400 transition-all duration-300" style="width: ${progressPct}%"></div>
            </div>
          </div>
        </div>

        <!-- MAIN CBT WORKSPACE -->
        ${isReading && passageHtml ? `
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <!-- Passage Column -->
            <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm max-h-[68vh] overflow-y-auto space-y-3">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-700">${esc(q.passageTitle || "Reading Passage")}</p>
                <span class="text-[10px] font-bold text-slate-400 uppercase">Official Text</span>
              </div>
              <div class="prose prose-sm max-w-none text-slate-800 leading-relaxed space-y-3 font-serif text-[15px]">${passageHtml}</div>
            </div>

            <!-- Question + Navigator Column -->
            <div class="lg:col-span-6 space-y-4">
              ${renderQuestionCard(sec, q, isListening, alreadyPlayed, isFlagged)}
              ${renderNavigatorPanel(sec, isListening)}
            </div>
          </div>
        ` : `
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div class="lg:col-span-8">
              ${renderQuestionCard(sec, q, isListening, alreadyPlayed, isFlagged)}
            </div>
            <div class="lg:col-span-4">
              ${renderNavigatorPanel(sec, isListening)}
            </div>
          </div>
        `}
      </div>
    `;
  }

  function renderQuestionCard(sec, q, isListening, alreadyPlayed, isFlagged) {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <!-- Question Top Meta & Flag Button -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold">No. ${sim.qIndex + 1}</span>
            <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">${esc(isListening ? (q.part || "Listening") : sec.key)}</span>
          </div>

          ${!isListening ? `
            <button id="btn-sim-flag-q" type="button" class="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition flex items-center gap-1.5 ${isFlagged ? "bg-amber-400 text-slate-950 border-amber-500 shadow-sm" : "bg-white hover:bg-amber-50 text-slate-600 border-slate-300"}">
              <span>${isFlagged ? "🚩" : "🏳️"}</span>
              <span>${isFlagged ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}</span>
            </button>
          ` : `
            <span class="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
              🔒 Hanya Maju • Tidak Bisa Kembali
            </span>
          `}
        </div>

        <!-- Listening Audio Box -->
        ${isListening ? (() => {
          const isCurrentlyPlaying = sim.playingQId === q.id && global.TOEFLListening && global.TOEFLListening.isSpeaking && global.TOEFLListening.isSpeaking();
          const hasTalkAlreadyPlayed = !!(q.talkId && sim.playedTalks[q.talkId] && !alreadyPlayed && q.questionText);
          const errMsg = sim.audioErrorMsg[q.id] || "";
          const showEmergencyTranscript = !!sim.transcriptOpen[q.id];
          const statusText = isCurrentlyPlaying
            ? (sim.activeAudioStatus || "🔊 Sedang memutar rekaman...")
            : errMsg
              ? errMsg
              : alreadyPlayed
                ? "Rekaman sudah diputar (batas resmi TOEFL: 1× putar)."
                : hasTalkAlreadyPlayed
                  ? "Percakapan/talk sudah diputar pada soal sebelumnya (batas 1×). Klik tombol untuk memutar pertanyaan soal ini."
                  : "Klik Putar Audio. Rekaman hanya bisa didengarkan 1 kali.";
          const btnLabel = isCurrentlyPlaying
            ? "🔊 Sedang Diputar..."
            : alreadyPlayed
              ? "🔒 Sudah Diputar (1/1)"
              : hasTalkAlreadyPlayed
                ? "▶ Putar Pertanyaan (1×)"
                : "▶ Putar Audio (1×)";
          const scriptLines = (global.TOEFLListening && global.TOEFLListening.normalizeScript) ? global.TOEFLListening.normalizeScript(q) : (q.script || []);
          return `
          <div class="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="space-y-0.5 min-w-0 flex-1">
                <p class="text-xs font-extrabold text-sky-950">🎧 Rekaman Audio Soal #${sim.qIndex + 1}${q.groupTitle ? " • " + esc(q.groupTitle) : ""}</p>
                <p id="sim-lis-status" class="text-[11px] ${errMsg ? "text-rose-700 font-semibold" : "text-sky-800"}">
                  ${esc(statusText)}
                </p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${errMsg && scriptLines.length > 0 ? `
                  <button id="btn-sim-toggle-transcript" type="button" class="px-3 py-2.5 rounded-xl text-xs font-bold border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 transition">
                    ${showEmergencyTranscript ? "🙈 Sembunyikan Transkrip" : "📄 Transkrip Darurat"}
                  </button>
                ` : ""}
                <button id="btn-sim-play-audio" type="button" ${(alreadyPlayed || isCurrentlyPlaying) ? "disabled" : ""} class="px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-sm transition ${(alreadyPlayed || isCurrentlyPlaying) ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-sky-600 hover:bg-sky-700 text-white"}">
                  ${btnLabel}
                </button>
              </div>
            </div>
            ${errMsg && showEmergencyTranscript && scriptLines.length > 0 ? `
              <div class="p-3 rounded-lg bg-white border border-amber-200 text-xs text-slate-800 space-y-1.5 max-h-48 overflow-y-auto">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">Transkrip Darurat (Audio Perangkat Tidak Tersedia)</p>
                ${scriptLines.map((ln) => `<p><strong class="text-slate-950">${esc(ln.speaker)}:</strong> ${esc(ln.text)}</p>`).join("")}
              </div>
            ` : ""}
          </div>
          `;
        })() : ""}

        <!-- Prompt -->
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          ${q.promptHtml ? q.promptHtml : esc(q.prompt)}
        </div>

        <!-- Options -->
        <div class="space-y-2.5">
          ${q.options.map((opt, idx) => {
            const selected = sim.answers[q.id] === idx;
            return `
              <button data-sim-opt="${idx}" type="button" class="w-full text-left px-4 py-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center gap-3 ${selected ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-extrabold ring-2 ring-indigo-500/20" : "bg-white border-slate-300 hover:border-indigo-400 hover:bg-slate-50 text-slate-800"}">
                <span class="w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-extrabold shrink-0 ${selected ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 text-slate-400"}">${selected ? "✓" : String.fromCharCode(65 + idx)}</span>
                <span>${esc(String(opt || "").replace(/^\([A-D]\)\s*/i, ""))}</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- Bottom Action Bar -->
        <div class="flex items-center justify-between pt-4 border-t border-slate-100">
          ${!isListening ? `
            <button id="btn-sim-prev-q" type="button" ${sim.qIndex === 0 ? "disabled" : ""} class="px-4 py-2.5 rounded-xl text-xs font-bold border transition ${sim.qIndex === 0 ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed" : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"}">
              ← Soal Sebelumnya
            </button>
          ` : `
            <span class="text-[11px] font-semibold text-slate-400">Pastikan jawaban sebelum lanjut — tidak bisa mundur.</span>
          `}

          <button id="btn-sim-next-q" type="button" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition">
            ${sim.qIndex < sec.questions.length - 1 ? "Soal Berikutnya →" : (sim.sectionIndex < 2 ? "Lanjut ke Seksi Berikutnya →" : "Selesai &amp; Hitung Skor ✓")}
          </button>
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

        <!-- PREVIEW SERTIFIKAT BER-WATERMARK -->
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
    const isListening = sec.key === "Listening";

    const btnFlag = document.getElementById("btn-sim-flag-q");
    if (btnFlag && !isListening) {
      btnFlag.onclick = () => {
        if (sim.flagged[q.id]) delete sim.flagged[q.id];
        else sim.flagged[q.id] = true;
        renderSimulationView();
      };
    }

    const btnToggleTr = document.getElementById("btn-sim-toggle-transcript");
    if (btnToggleTr) {
      btnToggleTr.onclick = () => {
        sim.transcriptOpen[q.id] = !sim.transcriptOpen[q.id];
        renderSimulationView();
      };
    }

    const btnPlay = document.getElementById("btn-sim-play-audio");
    if (btnPlay && !sim.playedOnce[q.id]) {
      btnPlay.onclick = () => {
        if (!global.TOEFLListening) return;
        const activeQId = q.id;
        const playTalkWithQuestion = !!(q.talkId && !sim.playedTalks[q.talkId]);
        const playOnlyQuestion = !!(q.talkId && sim.playedTalks[q.talkId] && q.questionText);
        let payload = q;
        if (playOnlyQuestion) {
          payload = { ...q, audioUrl: "", audioSrc: "", script: [{ speaker: "Narrator", voice: "narrator", s: "N", text: q.questionText }] };
        } else if (playTalkWithQuestion && q.questionText && Array.isArray(q.script) && q.script.length > 0) {
          const lastText = String(q.script[q.script.length - 1].text || q.script[q.script.length - 1].t || "").trim();
          if (lastText.toLowerCase() !== q.questionText.toLowerCase()) {
            payload = {
              ...q,
              script: [...q.script, { speaker: "Narrator", voice: "narrator", s: "N", text: "Question. " + q.questionText }]
            };
          }
        }

        sim.playedOnce[activeQId] = true;
        if (playTalkWithQuestion && q.talkId) sim.playedTalks[q.talkId] = true;
        delete sim.audioErrorMsg[activeQId];
        sim.playingQId = activeQId;
        sim.activeAudioStatus = "Memulai pemutaran audio...";
        btnPlay.disabled = true;
        btnPlay.className = "px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-sm bg-slate-200 text-slate-500 cursor-not-allowed";
        btnPlay.textContent = "🔊 Sedang Diputar...";
        const stInit = document.getElementById("sim-lis-status");
        if (stInit) {
          stInit.className = "text-[11px] text-sky-800";
          stInit.textContent = sim.activeAudioStatus;
        }

        global.TOEFLListening.playItem(payload, {
          rate: 1.0,
          onSpeakerChange: (spk) => {
            if (!spk || sim.playingQId !== activeQId) return;
            sim.activeAudioStatus = `Sedang berbicara: ${spk}...`;
            const curSec = sim.sections[sim.sectionIndex];
            const curQ = curSec && curSec.questions[sim.qIndex];
            if (curQ && curQ.id === activeQId) {
              const st = document.getElementById("sim-lis-status");
              if (st) st.textContent = sim.activeAudioStatus;
            }
          },
          onEnd: () => {
            if (sim.playingQId === activeQId) {
              sim.playingQId = null;
              sim.activeAudioStatus = "";
            }
            const curSec = sim.sections[sim.sectionIndex];
            const curQ = curSec && curSec.questions[sim.qIndex];
            if (curQ && curQ.id === activeQId) {
              const b = document.getElementById("btn-sim-play-audio");
              const st = document.getElementById("sim-lis-status");
              if (b) b.textContent = "🔒 Sudah Diputar (1/1)";
              if (st) st.textContent = "Rekaman selesai diputar (1/1). Pilih jawaban terbaikmu lalu klik Soal Berikutnya.";
            }
          },
          onError: (m) => {
            // Refund 1x play lock & talk lock so user isn't permanently locked out on failure
            delete sim.playedOnce[activeQId];
            if (playTalkWithQuestion && q.talkId) delete sim.playedTalks[q.talkId];
            sim.playingQId = null;
            sim.activeAudioStatus = "";
            sim.audioErrorMsg[activeQId] = m || "Audio gagal diputar di browser ini.";
            const curSec = sim.sections[sim.sectionIndex];
            const curQ = curSec && curSec.questions[sim.qIndex];
            if (curQ && curQ.id === activeQId) {
              renderSimulationView();
            }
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
    if (btnPrev && !isListening && sim.qIndex > 0) {
      btnPrev.onclick = () => {
        sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
        sim.qIndex -= 1;
        renderSimulationView();
      };
    }

    const btnNext = document.getElementById("btn-sim-next-q");
    if (btnNext) {
      btnNext.onclick = () => {
        sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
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
        const flaggedInSec = sec.questions.filter((item) => !!sim.flagged[item.id]).length;
        const flagWarn = (!isListening && flaggedInSec > 0)
          ? `\n\nPerhatian: masih ada ${flaggedInSec} soal bertanda 🚩 Ragu-Ragu di seksi ini.`
          : "";
        if (confirm((sim.sectionIndex < 2
          ? "Selesaikan seksi ini dan lanjut ke seksi berikutnya? Kamu tidak dapat kembali."
          : "Akhiri seluruh simulasi dan lihat hasil skor TOEFL ITP?") + flagWarn)) {
          advanceSection(false);
        }
      };
    }

    if (!isListening) {
      document.querySelectorAll("[data-sim-jump]").forEach((btn) => {
        btn.onclick = () => {
          sim.playingQId = null; sim.activeAudioStatus = ""; if (global.TOEFLListening) global.TOEFLListening.stopAudio();
          sim.qIndex = parseInt(btn.getAttribute("data-sim-jump"), 10);
          renderSimulationView();
        };
      });
    }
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
