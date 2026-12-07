// ============================================================================
// CLOUD SYNC & AUTH ENGINE (SUPABASE + GRACEFUL LOCAL FALLBACK)
// Menangani Sign Up, Log In, Google OAuth, Log Out, sinkronisasi progres belajar,
// serta penyimpanan riwayat skor ujian secara permanen di PostgreSQL Supabase.
// ============================================================================

(function (global) {
  "use strict";

  let client = null;
  let configured = false;

  function initClient() {
    if (client) return client;
    const cfg = global.TOEFL_SUPABASE_CONFIG || {};
    const url = (cfg.SUPABASE_URL || "").trim();
    const key = (cfg.SUPABASE_ANON_KEY || "").trim();

    const isPlaceholder =
      !url ||
      !key ||
      url.includes("GANTI-DENGAN") ||
      key.includes("GANTI-DENGAN") ||
      !url.startsWith("https://");

    if (isPlaceholder || !global.supabase || typeof global.supabase.createClient !== "function") {
      configured = false;
      return null;
    }

    client = global.supabase.createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    configured = true;
    return client;
  }

  function isConfigured() {
    if (!client) initClient();
    return configured;
  }

  function getClient() {
    return initClient();
  }

  async function getCurrentSessionUser() {
    const sb = initClient();
    if (!sb) return null;

    const { data, error } = await sb.auth.getSession();
    if (error || !data || !data.session || !data.session.user) {
      return null;
    }
    const authUser = data.session.user;
    const profile = await fetchOrCreateProfile(authUser);
    return {
      id: authUser.id,
      email: authUser.email,
      name: (profile && profile.full_name) || (authUser.user_metadata && authUser.user_metadata.full_name) || authUser.email.split("@")[0],
      role: (profile && profile.role) || "student",
      provider: (authUser.app_metadata && authUser.app_metadata.provider) || "email",
      loginAt: new Date().toISOString()
    };
  }

  async function fetchOrCreateProfile(authUser) {
    const sb = initClient();
    if (!sb || !authUser) return null;

    const { data: existing } = await sb
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("id", authUser.id)
      .maybeSingle();

    if (existing) return existing;

    const fullName =
      (authUser.user_metadata && (authUser.user_metadata.full_name || authUser.user_metadata.name)) ||
      (authUser.email ? authUser.email.split("@")[0] : "Peserta TOEFL");

    const { data: inserted } = await sb
      .from("profiles")
      .upsert(
        {
          id: authUser.id,
          email: authUser.email,
          full_name: fullName,
          role: "student"
        },
        { onConflict: "id" }
      )
      .select("id, full_name, email, role")
      .maybeSingle();

    return inserted || { id: authUser.id, email: authUser.email, full_name: fullName, role: "student" };
  }

  async function signUp(fullName, email, password) {
    const sb = initClient();
    if (!sb) {
      return { ok: false, fallbackLocal: true, message: "Supabase belum dikonfigurasi." };
    }
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });
    if (error) {
      return { ok: false, message: translateAuthError(error.message) };
    }
    // Jika verifikasi email aktif di Supabase, session bisa null sampai klik tautan email
    if (!data.session) {
      return {
        ok: true,
        needsEmailConfirm: true,
        message: "Pendaftaran berhasil! Cek inbox/spam email kamu untuk verifikasi, lalu silakan masuk."
      };
    }
    const profile = await fetchOrCreateProfile(data.user);
    return {
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: (profile && profile.full_name) || fullName,
        role: (profile && profile.role) || "student",
        provider: "email",
        loginAt: new Date().toISOString()
      }
    };
  }

  async function signIn(email, password) {
    const sb = initClient();
    if (!sb) {
      return { ok: false, fallbackLocal: true, message: "Supabase belum dikonfigurasi." };
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      return { ok: false, message: translateAuthError(error.message) };
    }
    const profile = await fetchOrCreateProfile(data.user);
    return {
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: (profile && profile.full_name) || email.split("@")[0],
        role: (profile && profile.role) || "student",
        provider: "email",
        loginAt: new Date().toISOString()
      }
    };
  }

  async function signInWithGoogle() {
    const sb = initClient();
    if (!sb) {
      return { ok: false, fallbackLocal: true, message: "Supabase belum dikonfigurasi." };
    }
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: global.location.origin + global.location.pathname
      }
    });
    if (error) {
      return { ok: false, message: translateAuthError(error.message) };
    }
    return { ok: true, redirecting: true };
  }

  async function signOut() {
    const sb = initClient();
    if (sb) {
      await sb.auth.signOut();
    }
    return { ok: true };
  }

  async function saveLearningProgress(userId, progressPayload) {
    const sb = initClient();
    if (!sb || !userId) return { ok: false };

    const { error } = await sb.from("learning_progress").upsert(
      {
        user_id: userId,
        target_score: progressPayload.targetScore || 550,
        preferred_learn_style: progressPayload.preferredLearnStyle || "formula",
        module_mastery: progressPayload.moduleMastery || {},
        mistake_bank: (progressPayload.mistakeBank || []).slice(0, 60),
        ci_user_answers: progressPayload.ciUserAnswers || {},
        reading_mini_quiz: progressPayload.readingMiniQuizAnswered || {},
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    );
    return { ok: !error, error };
  }

  async function loadLearningProgress(userId) {
    const sb = initClient();
    if (!sb || !userId) return null;

    const { data, error } = await sb
      .from("learning_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) return null;
    return {
      targetScore: data.target_score || 550,
      preferredLearnStyle: data.preferred_learn_style || "formula",
      moduleMastery: data.module_mastery || {},
      mistakeBank: Array.isArray(data.mistake_bank) ? data.mistake_bank : [],
      ciUserAnswers: data.ci_user_answers || {},
      readingMiniQuizAnswered: data.reading_mini_quiz || {},
      updatedAt: data.updated_at
    };
  }

  async function saveExamAttempt(userId, record) {
    const sb = initClient();
    if (!sb || !userId || !record) return { ok: false };

    const sec = String(record.section || "Structure");
    const conv = Number(record.convertedScore) || 0;

    const row = {
      user_id: userId,
      set_id: record.setId || "custom",
      title: record.title || "Latihan TOEFL",
      section: sec,
      mode: record.mode || "practice",
      raw_correct: Number(record.correct) || 0,
      total_questions: Number(record.total) || 0,
      accuracy_pct: Number(record.pct) || 0,
      converted_score: conv,
      listening_scaled: sec.toLowerCase().includes("listen") ? conv : (record.listeningScaled || null),
      structure_scaled: sec.toLowerCase().includes("struct") ? conv : (record.structureScaled || null),
      reading_scaled: sec.toLowerCase().includes("read") ? conv : (record.readingScaled || null),
      total_toefl_score: record.totalToeflScore || null,
      created_at: record.date || new Date().toISOString()
    };

    const { data, error } = await sb.from("exam_attempts").insert(row).select("id").maybeSingle();
    return { ok: !error, data, error };
  }

  async function loadExamHistory(userId, limit) {
    const sb = initClient();
    if (!sb || !userId) return [];

    const { data, error } = await sb
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit || 50);

    if (error || !Array.isArray(data)) return [];

    return data.map((row) => ({
      id: row.id,
      setId: row.set_id,
      title: row.title,
      section: row.section,
      mode: row.mode,
      correct: row.raw_correct,
      total: row.total_questions,
      pct: row.accuracy_pct,
      convertedScore: row.converted_score,
      totalToeflScore: row.total_toefl_score,
      date: row.created_at
    }));
  }

  function translateAuthError(msg) {
    const m = String(msg || "").toLowerCase();
    if (m.includes("invalid login credentials")) return "Email atau kata sandi salah.";
    if (m.includes("user already registered")) return "Email ini sudah terdaftar. Silakan langsung masuk.";
    if (m.includes("email not confirmed")) return "Email belum diverifikasi. Cek inbox atau folder spam kamu.";
    if (m.includes("password should be at least")) return "Kata sandi minimal harus 6 karakter.";
    return msg || "Terjadi kesalahan autentikasi. Coba lagi.";
  }

  global.TOEFLCloud = {
    isConfigured,
    getClient,
    getCurrentSessionUser,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    saveLearningProgress,
    loadLearningProgress,
    saveExamAttempt,
    loadExamHistory
  };
})(window);
