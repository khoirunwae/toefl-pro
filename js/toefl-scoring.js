// ============================================================================
// TABEL KONVERSI SKOR STANDAR TOEFL ITP / PAPER-BASED TEST (PBT)
// Mengacu pada standar konversi ETS / Longman Complete Course for the TOEFL Test
// ============================================================================

(function (global) {
  "use strict";

  // Section 1: Listening Comprehension (0 - 50 benar -> skala 24 - 68)
  const LISTENING_TABLE = {
    50: 68, 49: 67, 48: 66, 47: 65, 46: 63, 45: 62, 44: 61, 43: 60, 42: 59, 41: 58,
    40: 57, 39: 57, 38: 56, 37: 55, 36: 54, 35: 54, 34: 53, 33: 52, 32: 52, 31: 51,
    30: 51, 29: 50, 28: 49, 27: 49, 26: 48, 25: 48, 24: 47, 23: 47, 22: 46, 21: 45,
    20: 45, 19: 44, 18: 43, 17: 42, 16: 41, 15: 41, 14: 39, 13: 38, 12: 37, 11: 35,
    10: 33,  9: 32,  8: 32,  7: 31,  6: 30,  5: 29,  4: 28,  3: 27,  2: 26,  1: 25,
     0: 24
  };

  // Section 2: Structure & Written Expression (0 - 40 benar -> skala 20 - 68)
  const STRUCTURE_TABLE = {
    40: 68, 39: 67, 38: 65, 37: 63, 36: 61, 35: 60, 34: 58, 33: 57, 32: 56, 31: 55,
    30: 54, 29: 53, 28: 52, 27: 51, 26: 50, 25: 49, 24: 48, 23: 47, 22: 46, 21: 45,
    20: 44, 19: 43, 18: 42, 17: 41, 16: 40, 15: 40, 14: 38, 13: 37, 12: 36, 11: 35,
    10: 33,  9: 31,  8: 29,  7: 27,  6: 26,  5: 25,  4: 23,  3: 22,  2: 21,  1: 20,
     0: 20
  };

  // Section 3: Reading Comprehension (0 - 50 benar -> skala 21 - 67)
  const READING_TABLE = {
    50: 67, 49: 66, 48: 65, 47: 63, 46: 61, 45: 60, 44: 59, 43: 58, 42: 57, 41: 56,
    40: 55, 39: 54, 38: 54, 37: 53, 36: 52, 35: 52, 34: 51, 33: 50, 32: 49, 31: 48,
    30: 48, 29: 47, 28: 46, 27: 46, 26: 45, 25: 44, 24: 43, 23: 43, 22: 42, 21: 41,
    20: 40, 19: 39, 18: 38, 17: 37, 16: 36, 15: 35, 14: 34, 13: 32, 12: 31, 11: 30,
    10: 29,  9: 28,  8: 28,  7: 27,  6: 26,  5: 25,  4: 24,  3: 23,  2: 23,  1: 22,
     0: 21
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function convertRawScore(section, rawCorrect) {
    const sec = String(section || "").toLowerCase();
    if (sec.includes("listen")) {
      const key = clamp(rawCorrect, 0, 50);
      return LISTENING_TABLE[key];
    }
    if (sec.includes("struct")) {
      const key = clamp(rawCorrect, 0, 40);
      return STRUCTURE_TABLE[key];
    }
    const key = clamp(rawCorrect, 0, 50);
    return READING_TABLE[key];
  }

  function convertByRatio(section, correctRatio) {
    const ratio = Math.max(0, Math.min(1, Number(correctRatio) || 0));
    const sec = String(section || "").toLowerCase();
    if (sec.includes("struct")) {
      return convertRawScore("Structure", Math.round(ratio * 40));
    }
    if (sec.includes("listen")) {
      return convertRawScore("Listening", Math.round(ratio * 50));
    }
    return convertRawScore("Reading", Math.round(ratio * 50));
  }

  /**
   * Menghitung Skor Total TOEFL ITP resmi dari 3 Converted Score seksi:
   * Rumus standar: ((S1 + S2 + S3) * 10) / 3, dibulatkan ke bilangan bulat terdekat.
   * Rentang pelaporan resmi TOEFL ITP: 310 - 677.
   */
  function calculateTotalScore(listeningScaled, structureScaled, readingScaled, clampToOfficialMin) {
    const rawTotal = Math.round(((listeningScaled + structureScaled + readingScaled) * 10) / 3);
    if (clampToOfficialMin) {
      return Math.max(310, Math.min(677, rawTotal));
    }
    return Math.min(677, rawTotal);
  }

  /**
   * Pemetaan CEFR resmi ETS untuk skor TOEFL ITP Level 1
   */
  function getCefrLevel(totalScore) {
    if (totalScore >= 627) {
      return { code: "C1", label: "Effective Operational Proficiency (C1)", badgeClass: "bg-emerald-100 text-emerald-800" };
    }
    if (totalScore >= 543) {
      return { code: "B2", label: "Vantage / Upper Intermediate (B2)", badgeClass: "bg-indigo-100 text-indigo-800" };
    }
    if (totalScore >= 460) {
      return { code: "B1", label: "Threshold / Intermediate (B1)", badgeClass: "bg-sky-100 text-sky-800" };
    }
    if (totalScore >= 337) {
      return { code: "A2", label: "Waystage / Elementary (A2)", badgeClass: "bg-amber-100 text-amber-800" };
    }
    return { code: "A1", label: "Dasar / Pemula (< 337)", badgeClass: "bg-slate-200 text-slate-700" };
  }

  global.TOEFLScoring = {
    LISTENING_TABLE,
    STRUCTURE_TABLE,
    READING_TABLE,
    convertRawScore,
    convertByRatio,
    calculateTotalScore,
    getCefrLevel
  };
})(window);
