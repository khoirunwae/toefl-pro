// ============================================================================
// LISTENING AUDIO ENGINE (MP3 + MULTI-SPEAKER WEB SPEECH API)
// & RENDERER MODUL PEMBELAJARAN LISTENING COMPREHENSION
// ============================================================================

(function (global) {
  "use strict";

  let activeAudioEl = null;
  let speakingFlag = false;
  let activePlaybackId = 0;
  const keepAlive = [];

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));
  }

  function normalizeScript(item) {
    if (!item) return [];
    const raw = Array.isArray(item.script) && item.script.length
      ? item.script
      : (Array.isArray(item.audioLines) && item.audioLines.length
          ? item.audioLines
          : (Array.isArray(item.lines) ? item.lines : []));
    return raw
      .map((line) => {
        if (!line) return null;
        const text = String(line.text !== undefined ? line.text : (line.t !== undefined ? line.t : "")).trim();
        if (!text) return null;
        const sRaw = String(line.s || "").toUpperCase();
        const vRaw = String(line.voice || "").toLowerCase();
        const spRaw = String(line.speaker || "").toLowerCase();
        let code = "N";
        if (sRaw === "W" || vRaw === "female" || spRaw.includes("woman")) code = "W";
        else if (sRaw === "M" || vRaw === "male" || spRaw.includes("man")) code = "M";
        const speaker = line.speaker || (code === "W" ? "Woman" : code === "M" ? "Man" : "Narrator");
        const voice = line.voice || (code === "W" ? "female" : code === "M" ? "male" : "narrator");
        return { speaker, voice, s: code, t: text, text };
      })
      .filter(Boolean);
  }

  function stopAudio() {
    activePlaybackId++;
    speakingFlag = false;
    keepAlive.length = 0;
    if (global.ListeningAudioEngine && typeof global.ListeningAudioEngine.stop === "function") {
      try {
        global.ListeningAudioEngine.stop();
      } catch (e) {}
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (e) {}
      activeAudioEl = null;
    }
    if (global.speechSynthesis) {
      try {
        if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
          global.speechSynthesis.cancel();
        }
      } catch (e) {}
    }
  }

  function isSpeaking() {
    return speakingFlag || !!(global.ListeningAudioEngine && global.ListeningAudioEngine.isPlaying());
  }

  function pickVoice(voiceRole) {
    if (!global.speechSynthesis) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    const enVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang || ""));
    if (enVoices.length === 0) return null;
    const score = (v) => {
      let s = 0;
      if (/^en[-_]US/i.test(v.lang)) s += 3;
      else if (/^en[-_]GB/i.test(v.lang)) s += 2;
      if (v.localService) s += 4;
      return s;
    };
    const pool = enVoices.slice().sort((a, b) => score(b) - score(a));

    if (voiceRole === "female") {
      return pool.find((v) => /female|woman|samantha|victoria|zira|aria|jenny|google us english/i.test(v.name)) || pool[0];
    }
    if (voiceRole === "male") {
      return pool.find((v) => !/female|woman/i.test(v.name) && /male|alex|daniel|david|guy|mark|fred/i.test(v.name)) || pool[Math.min(1, pool.length - 1)];
    }
    return pool[0];
  }

  /**
   * Memutar audio item Listening:
   * - Jika audioUrl / audioSrc tersedia, memutar file MP3/WAV langsung.
   * - Jika tidak, otomatis memanfaatkan ListeningAudioEngine (Web Speech API yang tahan error)
   *   dengan fallback ke SpeechSynthesis langsung.
   */
  function playItem(item, options) {
    const opts = options || {};
    const rate = opts.rate || 1.0;
    const onSpeakerChange = opts.onSpeakerChange || function () {};
    const onEnd = opts.onEnd || function () {};
    const onError = opts.onError || function () {};

    const hasAudioSrc = !!(item && (item.audioUrl || item.audioSrc));
    const useMainEngine = !hasAudioSrc && !!(global.ListeningAudioEngine && typeof global.ListeningAudioEngine.play === "function");
    if (useMainEngine) {
      activePlaybackId++;
      if (activeAudioEl) {
        try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (e) {}
        activeAudioEl = null;
      }
    } else {
      stopAudio();
    }
    const myId = activePlaybackId;
    speakingFlag = true;

    const audioSrc = item && (item.audioUrl || item.audioSrc);
    if (audioSrc) {
      const audio = new Audio(audioSrc);
      audio.playbackRate = rate;
      activeAudioEl = audio;
      onSpeakerChange("Audio Rekaman", "narrator");
      audio.onended = () => {
        if (myId !== activePlaybackId) return;
        speakingFlag = false;
        onSpeakerChange("", "");
        onEnd();
      };
      audio.onerror = () => {
        if (myId !== activePlaybackId) return;
        speakingFlag = false;
        onError("Gagal memutar file audio rekaman. Coba ulangi atau gunakan transkrip darurat.");
      };
      audio.play().catch(() => {
        if (myId !== activePlaybackId) return;
        speakingFlag = false;
        onError("Browser memblokir pemutaran otomatis. Klik tombol Putar Audio kembali.");
      });
      return;
    }

    const script = normalizeScript(item);
    if (script.length === 0) {
      speakingFlag = false;
      onError("Naskah audio untuk soal ini tidak ditemukan.");
      return;
    }

    const ttsSupported = typeof global.speechSynthesis !== "undefined" && !!global.speechSynthesis && typeof global.SpeechSynthesisUtterance === "function";
    if (!ttsSupported) {
      speakingFlag = false;
      onError("Browser ini tidak mendukung Web Speech API. Coba buka di Chrome atau Edge terbaru, atau gunakan transkrip darurat di bawah.");
      return;
    }

    // Delegasikan ke ListeningAudioEngine (memiliki prioritas suara lokal, keepAlive, watchdog 3 detik, dan retry otomatis)
    if (global.ListeningAudioEngine && typeof global.ListeningAudioEngine.play === "function") {
      const clipKey = "sim-" + ((item && (item.id || item.audioKey)) || myId) + "-" + myId;
      const startedOk = global.ListeningAudioEngine.play(
        clipKey,
        script.map((l) => ({ s: l.s, t: l.t })),
        {
          rate,
          onLine: (lineIdx) => {
            if (myId !== activePlaybackId) return;
            const ln = script[lineIdx];
            if (ln) onSpeakerChange(ln.speaker, ln.voice);
          },
          onEnd: () => {
            if (myId !== activePlaybackId) return;
            speakingFlag = false;
            onSpeakerChange("", "");
            onEnd();
          },
          onFail: () => {
            if (myId !== activePlaybackId) return;
            speakingFlag = false;
            onSpeakerChange("", "");
            onError("Suara TTS perangkat tidak merespons. Pastikan volume/suara bahasa Inggris aktif (atau gunakan Chrome/Edge), lalu coba putar ulang atau buka transkrip darurat.");
          }
        }
      );
      if (startedOk === false) {
        speakingFlag = false;
        onError("Browser tidak dapat memulai pemutaran suara. Coba buka di Chrome atau Edge terbaru, atau gunakan transkrip darurat di bawah.");
      }
      return;
    }

    // Fallback Web Speech API langsung (jika engine utama tidak dimuat)
    let idx = 0;
    let startedAny = false;
    let useDefaultVoice = false;

    function speakNext() {
      if (myId !== activePlaybackId) return;
      if (idx >= script.length) {
        speakingFlag = false;
        onSpeakerChange("", "");
        onEnd();
        return;
      }
      const line = script[idx];
      onSpeakerChange(line.speaker, line.voice);

      const utter = new SpeechSynthesisUtterance(line.text);
      utter.lang = "en-US";
      utter.rate = rate;
      utter.pitch = line.voice === "female" ? 1.15 : (line.voice === "male" ? 0.85 : 1.0);
      const voice = useDefaultVoice ? null : pickVoice(line.voice);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "en-US";
      }

      let lineStarted = false;
      utter.onstart = () => {
        if (myId !== activePlaybackId) return;
        lineStarted = true;
        startedAny = true;
      };
      utter.onend = () => {
        if (myId !== activePlaybackId) return;
        idx++;
        setTimeout(speakNext, 260);
      };
      utter.onerror = (e) => {
        if (myId !== activePlaybackId) return;
        if (e && (e.error === "interrupted" || e.error === "canceled")) return;
        if (!startedAny && !useDefaultVoice) {
          useDefaultVoice = true;
          try { global.speechSynthesis.cancel(); } catch (err) {}
          setTimeout(speakNext, 150);
          return;
        }
        speakingFlag = false;
        onError("Gagal memutar suara TTS di browser ini. Coba ulangi atau gunakan transkrip darurat.");
      };
      keepAlive.push(utter);
      try {
        if (global.speechSynthesis.paused) global.speechSynthesis.resume();
      } catch (e) {}
      global.speechSynthesis.speak(utter);

      setTimeout(() => {
        if (myId === activePlaybackId && !lineStarted && !startedAny) {
          if (!useDefaultVoice) {
            useDefaultVoice = true;
            try { global.speechSynthesis.cancel(); } catch (err) {}
            setTimeout(speakNext, 150);
          } else {
            speakingFlag = false;
            onError("Suara TTS tidak merespons di perangkat ini. Coba gunakan Chrome/Edge atau buka transkrip darurat.");
          }
        }
      }, 3000);
    }

    speakNext();
  }

  // ==========================================================================
  // INTERACTIVE LISTENING LEARNING VIEW RENDERER (#view-listening)
  // ==========================================================================
  const lState = {
    activeModuleIdx: 0,
    rate: 1.0,
    showTranscript: false,
    xrayAnswer: null,
    drillMode: false,
    drillPart: "ALL",
    drillAnswers: {},
    drillRevealed: {}
  };

  function renderListeningView() {
    const root = document.getElementById("listening-app-root");
    if (!root || !global.TOEFLListeningData) return;

    const modules = global.TOEFLListeningData.MODULES;
    const bank = global.TOEFLListeningData.BANK;
    const activeMod = modules[lState.activeModuleIdx] || modules[0];

    const filteredBank = lState.drillPart === "ALL"
      ? bank
      : bank.filter((q) => q.part === lState.drillPart);

    root.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold">🎧 Section 1 • Listening Comprehension</span>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5">Modul Strategi &amp; Latihan Audio TOEFL ITP</h2>
          <p class="text-xs sm:text-sm text-slate-600 mt-1">Pelajari pola jebakan Part A, B, dan C dengan <strong>Listening X-Ray</strong>, atau berlatih langsung dengan 30 soal audio multi-pembicara.</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button id="btn-lis-mode-learn" class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${!lState.drillMode ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}">
            📘 Materi &amp; X-Ray (${modules.length})
          </button>
          <button id="btn-lis-mode-drill" class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${lState.drillMode ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}">
            🎧 Bank Latihan (${bank.length} Soal)
          </button>
        </div>
      </div>

      ${!lState.drillMode ? renderLearnPanel(modules, activeMod) : renderDrillPanel(filteredBank)}
    `;

    bindListeningEvents(modules, activeMod, filteredBank);
  }

  function renderLearnPanel(modules, mod) {
    const ex = mod.xrayExample;
    const answered = lState.xrayAnswer !== null;
    const isCorrect = lState.xrayAnswer === ex.correct;

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <aside class="lg:col-span-4 space-y-2">
          ${modules.map((m, idx) => `
            <button data-lis-mod="${idx}" class="w-full text-left p-3.5 rounded-xl border transition ${idx === lState.activeModuleIdx ? "bg-indigo-50 border-indigo-300 shadow-sm" : "bg-white border-slate-200 hover:border-indigo-200"}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider ${idx === lState.activeModuleIdx ? "text-indigo-700" : "text-slate-500"}">${esc(m.part)}</span>
                <span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-700">${esc(m.badge)}</span>
              </div>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 mt-1">${esc(m.title)}</p>
            </button>
          `).join("")}
        </aside>

        <div class="lg:col-span-8 space-y-5">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold">${esc(mod.part)} • ${esc(mod.badge)}</span>
              <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-2">${esc(mod.title)}</h3>
              <p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">${esc(mod.summary)}</p>
            </div>

            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p class="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Prinsip Kunci:</p>
              <ul class="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                ${mod.principles.map((p) => `<li>${esc(p)}</li>`).join("")}
              </ul>
            </div>

            <!-- LISTENING X-RAY PLAYER & MINI DRILL -->
            <div class="p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p class="text-xs font-extrabold text-sky-900 uppercase tracking-wider">🔬 Listening X-Ray Lab</p>
                  <p class="text-[11px] text-sky-800">Dengarkan audio terlebih dahulu tanpa melihat transkrip, lalu jawab pertanyaannya.</p>
                </div>
                <div class="flex items-center gap-1.5">
                  <button id="btn-lis-play-xray" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold shadow-sm transition">▶ Putar Audio</button>
                  <button id="btn-lis-stop-xray" class="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold transition">⏹ Stop</button>
                  <select id="sel-lis-rate" class="px-2 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700">
                    <option value="0.85" ${lState.rate === 0.85 ? "selected" : ""}>0.85x</option>
                    <option value="1" ${lState.rate === 1.0 ? "selected" : ""}>1.0x</option>
                    <option value="1.15" ${lState.rate === 1.15 ? "selected" : ""}>1.15x</option>
                  </select>
                </div>
              </div>

              <div id="lis-xray-speaker-status" class="hidden px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-sky-800 flex items-center gap-2">
                <span class="animate-pulse">🔊</span>
                <span id="lis-xray-speaker-text">Sedang berbicara...</span>
              </div>

              <div class="space-y-2">
                ${ex.options.map((opt, idx) => {
                  let cls = "bg-white border-slate-200 hover:border-indigo-400 text-slate-800";
                  if (answered) {
                    if (idx === ex.correct) cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                    else if (idx === lState.xrayAnswer) cls = "bg-rose-50 border-rose-400 text-rose-900";
                  }
                  return `<button data-xray-opt="${idx}" class="w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition ${cls}">${esc(opt)}</button>`;
                }).join("")}
              </div>

              <div class="flex items-center justify-between pt-1">
                <button id="btn-toggle-transcript" class="text-xs font-bold text-indigo-700 hover:underline">
                  ${lState.showTranscript ? "🙈 Sembunyikan Transkrip &amp; X-Ray" : "👁️ Tampilkan Transkrip &amp; Listening X-Ray"}
                </button>
                ${answered ? `<span class="text-xs font-extrabold ${isCorrect ? "text-emerald-700" : "text-rose-700"}">${isCorrect ? "✓ Jawaban Benar!" : "✕ Belum Tepat — Cek X-Ray"}</span>` : ""}
              </div>

              ${(lState.showTranscript || answered) ? `
                <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs">
                  <div class="space-y-1.5">
                    ${ex.script.map((s) => `<p><strong class="text-indigo-700">${esc(s.speaker)}:</strong> ${esc(s.text)}</p>`).join("")}
                  </div>
                  <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <strong>🎯 Frasa Kunci (Clue):</strong> "${esc(ex.cluePhrase)}"
                  </div>
                  <div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    <strong>⚠️ Jebakan Umum:</strong> ${esc(ex.trapNote)}
                  </div>
                  <p class="text-slate-700 leading-relaxed"><strong>Pembahasan:</strong> ${esc(ex.explanation)}</p>
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDrillPanel(questions) {
    const answeredCount = Object.keys(lState.drillAnswers).length;
    let correctCount = 0;
    global.TOEFLListeningData.BANK.forEach((q) => {
      if (lState.drillAnswers[q.id] === q.correct) correctCount++;
    });

    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex flex-wrap items-center gap-1.5">
            ${["ALL", "Part A", "Part B", "Part C"].map((p) => `
              <button data-drill-part="${p}" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${lState.drillPart === p ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}">
                ${p === "ALL" ? "Semua (30 Soal)" : p}
              </button>
            `).join("")}
          </div>
          <div class="text-xs font-bold text-slate-700">
            Terjawab: <span class="text-indigo-700">${answeredCount}/30</span> • Benar: <span class="text-emerald-700">${correctCount}</span>
          </div>
        </div>

        <div class="space-y-4">
          ${questions.map((q) => {
            const uAns = lState.drillAnswers[q.id];
            const revealed = !!lState.drillRevealed[q.id] || uAns !== undefined;
            return `
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-bold">${esc(q.part)}</span>
                    <span class="text-[11px] font-semibold text-slate-500 ml-1.5">${esc(q.skillTag)}</span>
                    ${q.groupTitle ? `<p class="text-xs font-extrabold text-indigo-700 mt-1">${esc(q.groupTitle)}</p>` : ""}
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button data-play-qid="${q.id}" class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition">▶ Putar Audio</button>
                    <button data-stop-audio="1" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">⏹</button>
                  </div>
                </div>

                <p class="text-sm font-bold text-slate-900">${esc(q.prompt)}</p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${q.options.map((opt, idx) => {
                    let cls = "bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-800";
                    if (uAns !== undefined) {
                      if (idx === q.correct) cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                      else if (idx === uAns) cls = "bg-rose-50 border-rose-400 text-rose-900";
                    }
                    return `<button data-drill-qid="${q.id}" data-drill-opt="${idx}" class="text-left px-3 py-2 rounded-xl border text-xs transition ${cls}">${esc(opt)}</button>`;
                  }).join("")}
                </div>

                ${revealed ? `
                  <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div class="space-y-1 text-slate-700">
                      ${q.script.map((s) => `<p><strong class="text-indigo-700">${esc(s.speaker)}:</strong> ${esc(s.text)}</p>`).join("")}
                    </div>
                    <p class="text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg"><strong>Pembahasan:</strong> ${esc(q.explanation)}</p>
                  </div>
                ` : `
                  <button data-reveal-qid="${q.id}" class="text-[11px] font-bold text-indigo-600 hover:underline">👁️ Lihat Transkrip</button>
                `}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function bindListeningEvents(modules, activeMod, filteredBank) {
    const btnLearn = document.getElementById("btn-lis-mode-learn");
    const btnDrill = document.getElementById("btn-lis-mode-drill");
    if (btnLearn) btnLearn.onclick = () => { stopAudio(); lState.drillMode = false; renderListeningView(); };
    if (btnDrill) btnDrill.onclick = () => { stopAudio(); lState.drillMode = true; renderListeningView(); };

    document.querySelectorAll("[data-lis-mod]").forEach((btn) => {
      btn.onclick = () => {
        stopAudio();
        lState.activeModuleIdx = parseInt(btn.getAttribute("data-lis-mod"), 10);
        lState.xrayAnswer = null;
        lState.showTranscript = false;
        renderListeningView();
      };
    });

    const playXray = document.getElementById("btn-lis-play-xray");
    const stopXray = document.getElementById("btn-lis-stop-xray");
    const selRate = document.getElementById("sel-lis-rate");
    const statusBox = document.getElementById("lis-xray-speaker-status");
    const statusTxt = document.getElementById("lis-xray-speaker-text");

    if (selRate) {
      selRate.onchange = () => { lState.rate = parseFloat(selRate.value) || 1.0; };
    }
    if (playXray) {
      playXray.onclick = () => {
        if (statusBox) statusBox.classList.remove("hidden");
        playItem(activeMod.xrayExample, {
          rate: lState.rate,
          onSpeakerChange: (spk) => {
            if (statusTxt) statusTxt.textContent = spk ? `Sedang berbicara: ${spk}` : "Selesai diputar.";
          },
          onEnd: () => {
            if (statusTxt) statusTxt.textContent = "Audio selesai diputar.";
          },
          onError: (msg) => {
            if (statusTxt) statusTxt.textContent = msg;
          }
        });
      };
    }
    if (stopXray) {
      stopXray.onclick = () => {
        stopAudio();
        if (statusBox) statusBox.classList.add("hidden");
      };
    }

    document.querySelectorAll("[data-xray-opt]").forEach((btn) => {
      btn.onclick = () => {
        lState.xrayAnswer = parseInt(btn.getAttribute("data-xray-opt"), 10);
        renderListeningView();
      };
    });

    const btnToggleTr = document.getElementById("btn-toggle-transcript");
    if (btnToggleTr) {
      btnToggleTr.onclick = () => {
        lState.showTranscript = !lState.showTranscript;
        renderListeningView();
      };
    }

    document.querySelectorAll("[data-drill-part]").forEach((btn) => {
      btn.onclick = () => {
        stopAudio();
        lState.drillPart = btn.getAttribute("data-drill-part");
        renderListeningView();
      };
    });

    document.querySelectorAll("[data-play-qid]").forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute("data-play-qid");
        const q = filteredBank.find((item) => item.id === qid);
        if (!q) return;
        playItem(q, { rate: 1.0 });
      };
    });

    document.querySelectorAll("[data-stop-audio]").forEach((btn) => {
      btn.onclick = () => stopAudio();
    });

    document.querySelectorAll("[data-drill-qid]").forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute("data-drill-qid");
        const opt = parseInt(btn.getAttribute("data-drill-opt"), 10);
        lState.drillAnswers[qid] = opt;
        renderListeningView();
      };
    });

    document.querySelectorAll("[data-reveal-qid]").forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute("data-reveal-qid");
        lState.drillRevealed[qid] = true;
        renderListeningView();
      };
    });
  }

  global.TOEFLListening = {
    playItem,
    stopAudio,
    isSpeaking,
    normalizeScript,
    renderListeningView
  };
})(window);
