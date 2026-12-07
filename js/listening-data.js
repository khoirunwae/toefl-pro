// ============================================================================
// MODUL PEMBELAJARAN & BANK SOAL LISTENING COMPREHENSION (TOEFL ITP)
// 100% Naskah Original Bergaya TOEFL ITP (Part A, Part B, Part C)
// Dilengkapi Listening X-Ray (Kunci & Jebakan), Transkrip Multi-Pembicara,
// dan Pembahasan Bahasa Indonesia.
// ============================================================================

(function (global) {
  "use strict";

  const LISTENING_MODULES = [
    {
      id: "part-a-restatement",
      part: "Part A — Short Dialogues",
      badge: "Skills 1–3",
      title: "Fokus Pembicara Kedua, Sinonim & Jebakan Bunyi Mirip",
      summary: "Pada Part A, jawaban benar hampir selalu berada di ucapan pembicara kedua dan dinyatakan ulang dengan sinonim—hindari pilihan yang bunyinya persis sama dengan rekaman.",
      principles: [
        "Fokus utama pada kalimat terakhir (pembicara kedua), karena di sanalah inti respons berada.",
        "Cari parafrasa/sinonim: misalnya 'extremely exhausted' di audio menjadi 'very tired' di opsi jawaban.",
        "Waspadai similar-sound trap: jika audio menyebut 'apartment', opsi dengan kata 'department' atau 'appointment' hampir pasti pengecoh."
      ],
      xrayExample: {
        script: [
          { speaker: "Man", voice: "male", text: "Did you manage to finish the chemistry lab report before the deadline?" },
          { speaker: "Woman", voice: "female", text: "Barely! I had to stay up past midnight to get the final graphs done." },
          { speaker: "Narrator", voice: "narrator", text: "What does the woman mean?" }
        ],
        cluePhrase: "Barely! ... stay up past midnight to get the final graphs done",
        trapNote: "Pengecoh sering memakai kata 'midnight' atau 'chemistry' secara harfiah untuk makna yang salah.",
        options: [
          "(A) She missed the deadline for the chemistry report.",
          "(B) She completed the report just in time after working late.",
          "(C) She forgot to include the graphs in her paper.",
          "(D) She finished the lab report early in the evening."
        ],
        correct: 1,
        explanation: "Kata 'Barely' berarti hampir tidak sempat (tepat waktu dengan susah payah), dan 'stay up past midnight' diparafrasakan menjadi 'working late'."
      }
    },
    {
      id: "part-a-negatives",
      part: "Part A — Short Dialogues",
      badge: "Skills 7–10",
      title: "Kalimat Negatif, Double Negative & Almost Negative",
      summary: "TOEFL sangat sering menguji pemahaman makna terbalik dari kalimat negatif, double negative (not impossible = possible), dan kata 'hardly/rarely/seldom'.",
      principles: [
        "Negative + positive word biasanya setara dengan antonim positif: 'not sad' → 'happy', 'not cheap' → 'expensive'.",
        "Double negative ('It isn't uncommon', 'didn't fail to') selalu menghasilkan makna POSITIF.",
        "Kata 'hardly, barely, scarcely, seldom, rarely' bermakna HAMPIR TIDAK (almost negative)."
      ],
      xrayExample: {
        script: [
          { speaker: "Woman", voice: "female", text: "Was Professor Miller's lecture on macroeconomics easy to follow?" },
          { speaker: "Man", voice: "male", text: "It wasn't completely unclear, though he did move through the charts rather quickly." },
          { speaker: "Narrator", voice: "narrator", text: "What does the man say about the lecture?" }
        ],
        cluePhrase: "wasn't completely unclear",
        trapNote: "Double negative 'wasn't' + 'unclear' berarti kuliahnya masih cukup bisa dipahami, bukan 'totally confusing'.",
        options: [
          "(A) The lecture was impossible to understand.",
          "(B) Professor Miller skipped all of the charts.",
          "(C) The lecture was fairly understandable despite the fast pace.",
          "(D) He did not attend the macroeconomics class."
        ],
        correct: 2,
        explanation: "'Wasn't completely unclear' adalah double negative yang bermakna masih dapat dipahami (fairly understandable), sementara 'move rather quickly' = fast pace."
      }
    },
    {
      id: "part-a-functions",
      part: "Part A — Short Dialogues",
      badge: "Skills 11–17",
      title: "Saran, Ketidakpastian, Pengandaian (Wish) & Idiom",
      summary: "Kenali ekspresi fungsi bahasa yang khas di TOEFL: saran ('Why not...'), persetujuan ('You can say that again!'), harapan berlawanan fakta ('I wish...'), dan idiom kampus.",
      principles: [
        "Kalimat 'I wish I had...' selalu berarti kenyataannya TIDAK terjadi di masa lalu.",
        "Ekspresi seperti 'You can say that again' atau 'I'll say!' berarti SANGAT SETUJU, bukan meminta mengulang kalimat.",
        "Untuk idiom ('burn the midnight oil', 'call it a day', 'on the tip of my tongue'), abaikan arti harfiah kata per kata."
      ],
      xrayExample: {
        script: [
          { speaker: "Man", voice: "male", text: "This library is way too noisy today for preparing our presentation." },
          { speaker: "Woman", voice: "female", text: "You can say that again! Why don't we reserve a study room on the third floor?" },
          { speaker: "Narrator", voice: "narrator", text: "What does the woman suggest?" }
        ],
        cluePhrase: "You can say that again! Why don't we reserve a study room",
        trapNote: "Jangan pilih opsi 'repeat what he said'—itu jebakan arti harfiah dari 'You can say that again'.",
        options: [
          "(A) The man should repeat his presentation louder.",
          "(B) They should book a quieter room upstairs.",
          "(C) The third floor is closed for renovation.",
          "(D) They should cancel the presentation today."
        ],
        correct: 1,
        explanation: "'You can say that again' = setuju sepenuhnya; 'Why don't we reserve a study room on the third floor' = saran memesan ruang belajar di lantai atas."
      }
    },
    {
      id: "part-b-conversations",
      part: "Part B — Longer Conversations",
      badge: "Skills 18–22",
      title: "Percakapan Panjang: Antisipasi Topik & Urutan Detail",
      summary: "Part B berisi percakapan 1–2 menit antara dua orang (biasanya mahasiswa & staf/dosen) diikuti 3–4 pertanyaan yang jawabannya muncul BERURUTAN sesuai alur audio.",
      principles: [
        "Manfaatkan jeda sebelum audio untuk memindai pilihan jawaban—dari sana kamu sudah bisa menebak topik percakapan.",
        "Kalimat pertama percakapan hampir selalu menjawab pertanyaan #1 (Topik utama / Tujuan pembicaraan).",
        "Jawaban pertanyaan 1, 2, 3, 4 selalu muncul berurutan dari awal hingga akhir rekaman."
      ],
      xrayExample: {
        script: [
          { speaker: "Man", voice: "male", text: "Excuse me, I'm trying to register for the intermediate statistics workshop, but the online portal says it's full." },
          { speaker: "Woman", voice: "female", text: "Let me check. Yes, the Tuesday morning section is at capacity, but we just opened an extra Thursday afternoon session." },
          { speaker: "Man", voice: "male", text: "Thursday afternoon works great for me! Do I need an instructor's signature to enroll?" },
          { speaker: "Woman", voice: "female", text: "No signature needed—just submit the add-drop form here by Friday at four o'clock." },
          { speaker: "Narrator", voice: "narrator", text: "What does the woman tell the man to do to join the Thursday session?" }
        ],
        cluePhrase: "No signature needed—just submit the add-drop form here by Friday",
        trapNote: "Pengecoh sering menyebut 'get the instructor's signature' padahal wanita tersebut menjawab 'No signature needed'.",
        options: [
          "(A) Wait until next semester to take the workshop.",
          "(B) Ask the professor to sign a permission slip.",
          "(C) Turn in an add-drop form before Friday afternoon.",
          "(D) Attend the Tuesday morning session instead."
        ],
        correct: 2,
        explanation: "Staf menyatakan tidak perlu tanda tangan dosen, cukup menyerahkan formulir add-drop sebelum hari Jumat pukul 4 sore."
      }
    },
    {
      id: "part-c-talks",
      part: "Part C — Academic Talks",
      badge: "Skills 23–27",
      title: "Kuliah Akademik: Main Idea, Proses & Sebab-Akibat",
      summary: "Part C adalah monolog akademik (dosen menjelaskan topik sains, sejarah, psikologi, atau seni). Fokus pada struktur pengantar, contoh kunci, dan simpulan akhir.",
      principles: [
        "Dengarkan kalimat pembuka dosen ('Today we'll examine...', 'Let's look at how...') untuk langsung mengunci jawaban Main Idea.",
        "Perhatikan penanda transisi seperti 'however', 'as a result', 'for instance', dan 'primarily' karena pertanyaan detail sering diambil tepat setelah kata-kata ini.",
        "Pertanyaan terakhir sering menanyakan apa yang akan dibahas selanjutnya ('What will the professor probably discuss next?')."
      ],
      xrayExample: {
        script: [
          { speaker: "Narrator", voice: "narrator", text: "Listen to part of a lecture in a marine biology class." },
          { speaker: "Professor", voice: "male", text: "Today we are examining bioluminescence—the ability of living organisms to produce their own light through a chemical reaction. While we sometimes see fireflies on land, bioluminescence is far more common in the deep ocean, where sunlight cannot penetrate. Deep-sea fish use this glow not only to attract prey, but also to confuse predators with sudden flashes of light." },
          { speaker: "Narrator", voice: "narrator", text: "According to the professor, why is bioluminescence especially common in the deep ocean?" }
        ],
        cluePhrase: "far more common in the deep ocean, where sunlight cannot penetrate",
        trapNote: "Hati-hati dengan opsi yang menyebut 'fireflies'—itu hanya contoh pembanding singkat di darat.",
        options: [
          "(A) Because deep-sea water has higher temperatures.",
          "(B) Because sunlight does not reach those depths.",
          "(C) Because fireflies migrate to coastal waters.",
          "(D) Because predators cannot see light underwater."
        ],
        correct: 1,
        explanation: "Dosen menjelaskan secara eksplisit bahwa bioluminesensi jauh lebih umum di laut dalam karena cahaya matahari tidak dapat menembusnya ('where sunlight cannot penetrate')."
      }
    },
    {
      id: "exam-readiness",
      part: "Strategi Ujian Standar ITP",
      badge: "Exam Protocol",
      title: "Protokol Ujian Listening: Aturan 1x Putar & Manajemen Waktu",
      summary: "Dalam TOEFL ITP asli, rekaman Listening hanya diputar SATU KALI tanpa tombol pause atau ulang. Gunakan ritme yang tepat agar tidak kehilangan fokus di soal berikutnya.",
      principles: [
        "Jangan terpaku pada 1 soal yang terlewat—jika ragu, pilih jawaban terbaik dalam 5 detik lalu segera baca opsi soal berikutnya.",
        "Tidak ada pengurangan nilai untuk jawaban salah di TOEFL ITP, jadi JANGAN PERNAH mengosongkan jawaban.",
        "Di mode Simulasi Penuh aplikasi ini, tombol putar audio akan otomatis terkunci setelah 1 kali pemutaran agar persis seperti ujian resmi."
      ],
      xrayExample: {
        script: [
          { speaker: "Woman", voice: "female", text: "Have you heard whether the campus shuttle schedule is changing during final exam week?" },
          { speaker: "Man", voice: "male", text: "Actually, they're adding extra evening buses every fifteen minutes so students don't have to walk home late." },
          { speaker: "Narrator", voice: "narrator", text: "What does the man say about the campus shuttle?" }
        ],
        cluePhrase: "adding extra evening buses every fifteen minutes",
        trapNote: "Pengecoh sering membalik kata 'extra' menjadi 'fewer buses' atau 'canceling evening service'.",
        options: [
          "(A) Evening shuttle service will be canceled during finals.",
          "(B) Buses will run more frequently in the evening.",
          "(C) Students must walk home after fifteen minutes.",
          "(D) The schedule will remain completely unchanged."
        ],
        correct: 1,
        explanation: "'Adding extra evening buses every fifteen minutes' bermakna bus akan beroperasi lebih sering pada malam hari."
      }
    }
  ];

  // ==========================================================================
  // BANK SOAL LISTENING COMPREHENSION (30 SOAL ORIGINAL BERGAYA TOEFL ITP)
  // Part A: 18 Short Dialogues | Part B: 6 Questions (2 Conversations)
  // Part C: 6 Questions (2 Academic Talks)
  // ==========================================================================
  const LISTENING_BANK = [
    // --- PART A: SHORT DIALOGUES (1–18) ---
    {
      id: "lis-a-1",
      part: "Part A",
      skillTag: "Listening Skill 1: Focus on the Last Line",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Are you going to attend the guest lecture on renewable energy this afternoon?" },
        { speaker: "Woman", voice: "female", text: "I wouldn't miss it for the world—Dr. Chen's research is directly related to my thesis." },
        { speaker: "Narrator", voice: "narrator", text: "What does the woman mean?" }
      ],
      prompt: "1. What does the woman mean?",
      options: [
        "(A) She plans to skip the lecture to work on her thesis.",
        "(B) She definitely intends to attend the lecture.",
        "(C) She thinks Dr. Chen's research is unrelated to her work.",
        "(D) She has already missed the afternoon lecture."
      ],
      correct: 1,
      explanation: "Idiom 'I wouldn't miss it for the world' berarti ia sangat antusias dan pasti akan hadir."
    },
    {
      id: "lis-a-2",
      part: "Part A",
      skillTag: "Listening Skill 2: Synonyms & Restatements",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "How did your interview with the architectural firm go yesterday?" },
        { speaker: "Man", voice: "male", text: "Better than I anticipated! They even asked me to send over my portfolio right away." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man imply?" }
      ],
      prompt: "2. What does the man imply?",
      options: [
        "(A) The interview went quite well.",
        "(B) He forgot to bring his portfolio to the office.",
        "(C) He was disappointed with the firm's questions.",
        "(D) The interview has been postponed until tomorrow."
      ],
      correct: 0,
      explanation: "'Better than I anticipated' dan permintaan mengirim portofolio segera menunjukkan wawancara berjalan sangat baik."
    },
    {
      id: "lis-a-3",
      part: "Part A",
      skillTag: "Listening Skill 3: Avoid Similar Sounds",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Do you know where I can pick up the parking permit for the north garage?" },
        { speaker: "Woman", voice: "female", text: "You'll need to stop by the security office next to the bookstore before noon." },
        { speaker: "Narrator", voice: "narrator", text: "What does the woman tell the man to do?" }
      ],
      prompt: "3. What does the woman tell the man to do?",
      options: [
        "(A) Park his car inside the bookstore lot.",
        "(B) Visit the security office in the morning.",
        "(C) Buy a new book about campus security.",
        "(D) Wait until afternoon to leave the garage."
      ],
      correct: 1,
      explanation: "'Stop by the security office before noon' diparafrasakan menjadi 'Visit the security office in the morning'."
    },
    {
      id: "lis-a-4",
      part: "Part A",
      skillTag: "Listening Skill 7: Negative Expressions",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "Did you enjoy the new documentary playing at the campus theater?" },
        { speaker: "Man", voice: "male", text: "To be honest, it wasn't nearly as engaging as the reviews claimed." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man think of the documentary?" }
      ],
      prompt: "4. What does the man think of the documentary?",
      options: [
        "(A) It was much more exciting than he expected.",
        "(B) He has not read any reviews about it yet.",
        "(C) It was less interesting than the reviews suggested.",
        "(D) The campus theater was too crowded to watch it."
      ],
      correct: 2,
      explanation: "'Wasn't nearly as engaging as the reviews claimed' berarti film dokumenternya kurang menarik dibandingkan ulasannya."
    },
    {
      id: "lis-a-5",
      part: "Part A",
      skillTag: "Listening Skill 8: Double Negatives",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Do you think Professor Alvarez will grant us a two-day extension on the field report?" },
        { speaker: "Woman", voice: "female", text: "Well, it's not out of the question, especially since the weather delayed our data collection." },
        { speaker: "Narrator", voice: "narrator", text: "What does the woman mean?" }
      ],
      prompt: "5. What does the woman mean?",
      options: [
        "(A) The professor will definitely refuse the extension.",
        "(B) An extension might be possible because of the weather.",
        "(C) They should ask a different question in class.",
        "(D) The data collection was completed ahead of schedule."
      ],
      correct: 1,
      explanation: "Double negative 'not out of the question' berarti bukan hal yang mustahil (mungkin diberikan)."
    },
    {
      id: "lis-a-6",
      part: "Part A",
      skillTag: "Listening Skill 9: Almost Negative Expressions",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "Does Kevin still play tennis at the recreation center every weekend?" },
        { speaker: "Man", voice: "male", text: "Since he started his internship downtown, he hardly ever has time to pick up a racket." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man say about Kevin?" }
      ],
      prompt: "6. What does the man say about Kevin?",
      options: [
        "(A) He plays tennis almost every day downtown.",
        "(B) He rarely plays tennis anymore because of his internship.",
        "(C) He works as a tennis coach at the recreation center.",
        "(D) He recently bought a new racket for the weekend."
      ],
      correct: 1,
      explanation: "'Hardly ever' adalah ungkapan almost negative yang setara dengan 'rarely' (sangat jarang)."
    },
    {
      id: "lis-a-7",
      part: "Part A",
      skillTag: "Listening Skill 11: Expressions of Agreement",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "The acoustics in the renovated auditorium are remarkable!" },
        { speaker: "Woman", voice: "female", text: "I'll say! You can hear every note clearly even from the very back row." },
        { speaker: "Narrator", voice: "narrator", text: "What does the woman mean?" }
      ],
      prompt: "7. What does the woman mean?",
      options: [
        "(A) She strongly agrees that the sound quality is excellent.",
        "(B) She prefers sitting in the front row during concerts.",
        "(C) She thinks the renovation is not finished yet.",
        "(D) She could barely hear the music from the back."
      ],
      correct: 0,
      explanation: "Ungkapan 'I'll say!' menyatakan persetujuan penuh terhadap pernyataan pembicara pertama."
    },
    {
      id: "lis-a-8",
      part: "Part A",
      skillTag: "Listening Skill 12: Uncertainty & Suggestion",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "My laptop battery keeps draining in less than an hour, and I have a three-hour exam tomorrow." },
        { speaker: "Man", voice: "male", text: "Why not borrow a loaner laptop from the media center just to be safe?" },
        { speaker: "Narrator", voice: "narrator", text: "What does the man suggest?" }
      ],
      prompt: "8. What does the man suggest?",
      options: [
        "(A) Buying a brand-new battery after the exam.",
        "(B) Borrowing a temporary laptop from the media center.",
        "(C) Taking the exam in the media center instead.",
        "(D) Rescheduling the three-hour exam for next week."
      ],
      correct: 1,
      explanation: "'Why not borrow a loaner laptop...' adalah kalimat saran agar ia meminjam laptop cadangan di media center."
    },
    {
      id: "lis-a-9",
      part: "Part A",
      skillTag: "Listening Skill 14: Wishes",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Are you taking the morning flight to Chicago for the economics conference?" },
        { speaker: "Woman", voice: "female", text: "I wish I had booked earlier—the morning seats were sold out, so I'm stuck on the evening flight." },
        { speaker: "Narrator", voice: "narrator", text: "What can be inferred about the woman?" }
      ],
      prompt: "9. What can be inferred about the woman?",
      options: [
        "(A) She booked her ticket well in advance.",
        "(B) She will fly to Chicago in the evening.",
        "(C) She decided not to attend the conference.",
        "(D) She prefers evening flights over morning ones."
      ],
      correct: 1,
      explanation: "Karena tiket pagi habis, ia harus naik penerbangan malam ('stuck on the evening flight')."
    },
    {
      id: "lis-a-10",
      part: "Part A",
      skillTag: "Listening Skill 15: Untrue Conditions",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "Did Daniel help you move the boxes into the new apartment?" },
        { speaker: "Man", voice: "male", text: "He would have if his car hadn't broken down on the highway." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man mean?" }
      ],
      prompt: "10. What does the man mean?",
      options: [
        "(A) Daniel drove the boxes to the new apartment.",
        "(B) Daniel could not help because of car trouble.",
        "(C) The man's car broke down on the highway.",
        "(D) Daniel refused to help move the boxes."
      ],
      correct: 1,
      explanation: "Pengandaian tipe 3 ('would have if his car hadn't broken down') menunjukkan faktanya mobil Daniel mogok sehingga ia tidak bisa membantu."
    },
    {
      id: "lis-a-11",
      part: "Part A",
      skillTag: "Listening Skill 16: Two- and Three-Part Verbs",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Did the student council approve the budget for the cultural festival?" },
        { speaker: "Woman", voice: "female", text: "Not yet—they put off the final vote until next Tuesday's meeting." },
        { speaker: "Narrator", voice: "narrator", text: "What did the student council do?" }
      ],
      prompt: "11. What did the student council do?",
      options: [
        "(A) Canceled the cultural festival permanently.",
        "(B) Postponed the decision until next Tuesday.",
        "(C) Approved the budget immediately.",
        "(D) Reduced the festival funding by half."
      ],
      correct: 1,
      explanation: "Phrasal verb 'put off' bersinonim langsung dengan 'postpone' (menunda)."
    },
    {
      id: "lis-a-12",
      part: "Part A",
      skillTag: "Listening Skill 17: Idioms",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "We've been analyzing these survey results for six hours straight." },
        { speaker: "Man", voice: "male", text: "You're right—let's call it a day and finish the final section fresh tomorrow morning." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man want to do?" }
      ],
      prompt: "12. What does the man want to do?",
      options: [
        "(A) Make a phone call before continuing work.",
        "(B) Stop working for today and resume tomorrow.",
        "(C) Stay up all night to finish the survey.",
        "(D) Start a brand-new survey tomorrow morning."
      ],
      correct: 1,
      explanation: "Idiom 'call it a day' berarti menyudahi pekerjaan untuk hari ini."
    },
    {
      id: "lis-a-13",
      part: "Part A",
      skillTag: "Listening Skill 4: Draw Conclusions (Who/Where)",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "I'd like to return these three reference journals and check if my interlibrary loan has arrived." },
        { speaker: "Woman", voice: "female", text: "Let me scan your student card. Yes, the book from Boston University is right here on the hold shelf." },
        { speaker: "Narrator", voice: "narrator", text: "Where does this conversation most likely take place?" }
      ],
      prompt: "13. Where does this conversation most likely take place?",
      options: [
        "(A) At a campus bookstore.",
        "(B) At a university library desk.",
        "(C) At a student registration office.",
        "(D) At a post office counter."
      ],
      correct: 1,
      explanation: "Kata kunci 'reference journals', 'interlibrary loan', 'hold shelf' menunjukkan lokasi di perpustakaan universitas."
    },
    {
      id: "lis-a-14",
      part: "Part A",
      skillTag: "Listening Skill 5: Passive Statements",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "Did Mark design the posters for the science exhibition?" },
        { speaker: "Man", voice: "male", text: "Actually, the posters were printed by Mark, but the artwork was created by Sarah." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man say about Sarah?" }
      ],
      prompt: "14. What does the man say about Sarah?",
      options: [
        "(A) She printed the exhibition posters.",
        "(B) She designed the artwork for the posters.",
        "(C) She organized the entire science exhibition.",
        "(D) She asked Mark to draw the illustrations."
      ],
      correct: 1,
      explanation: "Kalimat pasif 'the artwork was created by Sarah' = Sarah yang mendesain ilustrasi/desain posternya."
    },
    {
      id: "lis-a-15",
      part: "Part A",
      skillTag: "Listening Skill 13: Emphatic Expressions of Surprise",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "I just saw Elena carrying a violin case into the music hall." },
        { speaker: "Woman", voice: "female", text: "Then she DID audition for the university orchestra after all!" },
        { speaker: "Narrator", voice: "narrator", text: "What had the woman previously assumed about Elena?" }
      ],
      prompt: "15. What had the woman previously assumed about Elena?",
      options: [
        "(A) That Elena had not auditioned for the orchestra.",
        "(B) That Elena already played in the orchestra.",
        "(C) That Elena sold her violin last semester.",
        "(D) That Elena disliked classical music."
      ],
      correct: 0,
      explanation: "Penekanan 'she DID audition' mengungkapkan keterkejutan karena sebelumnya ia mengira Elena tidak jadi ikut audisi."
    },
    {
      id: "lis-a-16",
      part: "Part A",
      skillTag: "Listening Skill 10: Comparatives with Negatives",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "How is your new apartment compared to the dormitory?" },
        { speaker: "Man", voice: "male", text: "It couldn't be more convenient—it's only a five-minute walk from the engineering building." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man mean?" }
      ],
      prompt: "16. What does the man mean?",
      options: [
        "(A) The apartment is very inconvenient to reach.",
        "(B) The apartment is extremely convenient.",
        "(C) He misses living in the dormitory.",
        "(D) The engineering building is currently closed."
      ],
      correct: 1,
      explanation: "'Couldn't be more convenient' adalah bentuk superlatif bermakna sangat praktis/strategis."
    },
    {
      id: "lis-a-17",
      part: "Part A",
      skillTag: "Listening Skill 16: Phrasal Verbs",
      audioUrl: "",
      script: [
        { speaker: "Man", voice: "male", text: "Have you looked over the draft of our group proposal yet?" },
        { speaker: "Woman", voice: "female", text: "Yes, I went through it last night and only spotted two minor formatting errors." },
        { speaker: "Narrator", voice: "narrator", text: "What did the woman do?" }
      ],
      prompt: "17. What did the woman do?",
      options: [
        "(A) She rewrote the entire proposal from scratch.",
        "(B) She carefully reviewed the draft and found small errors.",
        "(C) She lost the draft before reading it.",
        "(D) She rejected the group's main idea."
      ],
      correct: 1,
      explanation: "'Went through it' berarti memeriksa/membaca dengan saksama, dan ia hanya menemukan dua kesalahan format kecil."
    },
    {
      id: "lis-a-18",
      part: "Part A",
      skillTag: "Listening Skill 17: Idioms",
      audioUrl: "",
      script: [
        { speaker: "Woman", voice: "female", text: "Do you remember the name of the economist who wrote that article on inflation?" },
        { speaker: "Man", voice: "male", text: "It's right on the tip of my tongue, but I'll have to check my syllabus to be sure." },
        { speaker: "Narrator", voice: "narrator", text: "What does the man mean?" }
      ],
      prompt: "18. What does the man mean?",
      options: [
        "(A) He has never heard of that economist.",
        "(B) He almost remembers the name but cannot recall it right now.",
        "(C) He disagrees with the economist's theory on inflation.",
        "(D) He forgot to bring his syllabus to class."
      ],
      correct: 1,
      explanation: "Idiom 'on the tip of my tongue' berarti hampir ingat tetapi belum terucap saat itu."
    },

    // --- PART B: LONGER CONVERSATION 1 (Questions 19–21) ---
    {
      id: "lis-b-1",
      part: "Part B",
      groupId: "conv-1",
      groupTitle: "Part B — Conversation 1 (Questions 19–21) • Campus Research Grant",
      skillTag: "Listening Skill 19: Determine the Topic",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Listen to a conversation between a student and an academic advisor." },
        { speaker: "Woman", voice: "female", text: "Hi Professor Grant, do you have a minute? I wanted to ask about the undergraduate summer research stipend." },
        { speaker: "Man", voice: "male", text: "Of course, Maya. Are you planning to submit a proposal for your urban water-quality project?" },
        { speaker: "Woman", voice: "female", text: "Yes, I've already outlined my methodology, but I'm not sure whether the grant covers laboratory testing supplies or only living expenses." },
        { speaker: "Man", voice: "male", text: "Good question. It actually covers both—up to two thousand dollars for living costs and an additional five hundred dollars specifically for lab materials." },
        { speaker: "Woman", voice: "female", text: "That's a huge relief. When is the application deadline?" },
        { speaker: "Man", voice: "male", text: "The committee needs the complete package by March fifteenth, including a recommendation letter from a faculty sponsor. If you send me your draft by Monday, I'd be happy to review it and write your letter." },
        { speaker: "Narrator", voice: "narrator", text: "Question 19: Why does the woman visit the professor?" }
      ],
      prompt: "19. Why does the woman visit the professor?",
      options: [
        "(A) To ask about funding details for a summer research program.",
        "(B) To drop her urban environmental science course.",
        "(C) To complain about laboratory equipment shortages.",
        "(D) To request an extension on her March exam."
      ],
      correct: 0,
      explanation: "Di awal percakapan, Maya langsung menyatakan tujuannya untuk menanyakan informasi tentang 'undergraduate summer research stipend'."
    },
    {
      id: "lis-b-2",
      part: "Part B",
      groupId: "conv-1",
      groupTitle: "Part B — Conversation 1 (Questions 19–21) • Campus Research Grant",
      skillTag: "Listening Skill 21: Detail in Conversation",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 20: What does the summer research grant cover?" }
      ],
      prompt: "20. What does the summer research grant cover?",
      options: [
        "(A) Only international travel expenses.",
        "(B) Both living expenses and laboratory materials.",
        "(C) Tuition fees for the fall semester only.",
        "(D) Living costs, but not testing supplies."
      ],
      correct: 1,
      explanation: "Profesor menjelaskan hibah menanggung keduanya: hingga $2,000 untuk biaya hidup dan $500 khusus untuk bahan laboratorium."
    },
    {
      id: "lis-b-3",
      part: "Part B",
      groupId: "conv-1",
      groupTitle: "Part B — Conversation 1 (Questions 19–21) • Campus Research Grant",
      skillTag: "Listening Skill 22: Next Action",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 21: What will the woman probably do by Monday?" }
      ],
      prompt: "21. What will the woman probably do by Monday?",
      options: [
        "(A) Submit the final package directly to the committee.",
        "(B) Send her proposal draft to the professor for review.",
        "(C) Purchase five hundred dollars of lab supplies.",
        "(D) Find another faculty member to sponsor her."
      ],
      correct: 1,
      explanation: "Profesor berkata: 'If you send me your draft by Monday, I'd be happy to review it and write your letter.'"
    },

    // --- PART B: LONGER CONVERSATION 2 (Questions 22–24) ---
    {
      id: "lis-b-4",
      part: "Part B",
      groupId: "conv-2",
      groupTitle: "Part B — Conversation 2 (Questions 22–24) • Museum Architecture Tour",
      skillTag: "Listening Skill 19: Determine the Topic",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Listen to a conversation between two students on campus." },
        { speaker: "Man", voice: "male", text: "Hey Lisa, did you hear that our art history class is taking a field trip to the downtown museum this Saturday?" },
        { speaker: "Woman", voice: "female", text: "Yes! I'm really excited about the new glass-dome wing. They designed it to maximize natural daylight without damaging the paintings." },
        { speaker: "Man", voice: "male", text: "That's smart—ultraviolet rays normally fade oil pigments pretty fast. Do we have to arrange our own transportation?" },
        { speaker: "Woman", voice: "female", text: "No, the department chartered a bus. It leaves from the main gate at nine sharp, and museum admission is completely free with our student IDs." },
        { speaker: "Man", voice: "male", text: "Great, I'll make sure to set my alarm early so I don't miss it." },
        { speaker: "Narrator", voice: "narrator", text: "Question 22: What are the students mainly discussing?" }
      ],
      prompt: "22. What are the students mainly discussing?",
      options: [
        "(A) A weekend class field trip to a museum.",
        "(B) How to restore damaged oil paintings.",
        "(C) A new bus route near the campus gate.",
        "(D) An art exhibition they organized themselves."
      ],
      correct: 0,
      explanation: "Keduanya membicarakan detail kunjungan studi (field trip) kelas sejarah seni ke museum hari Sabtu."
    },
    {
      id: "lis-b-5",
      part: "Part B",
      groupId: "conv-2",
      groupTitle: "Part B — Conversation 2 (Questions 22–24) • Museum Architecture Tour",
      skillTag: "Listening Skill 21: Detail in Conversation",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 23: Why is the museum's new glass-dome wing notable?" }
      ],
      prompt: "23. Why is the museum's new glass-dome wing notable?",
      options: [
        "(A) It blocks out all daylight completely.",
        "(B) It uses natural light safely without harming the paintings.",
        "(C) It was built by students from the university.",
        "(D) It is the oldest structure in the downtown area."
      ],
      correct: 1,
      explanation: "Lisa menyebutkan sayap berkubah kaca itu dirancang untuk memaksimalkan cahaya alami tanpa merusak lukisan."
    },
    {
      id: "lis-b-6",
      part: "Part B",
      groupId: "conv-2",
      groupTitle: "Part B — Conversation 2 (Questions 22–24) • Museum Architecture Tour",
      skillTag: "Listening Skill 21: Detail in Conversation",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 24: What do students need to bring for free museum admission?" }
      ],
      prompt: "24. What do students need to bring for free museum admission?",
      options: [
        "(A) A printed ticket from the professor.",
        "(B) Cash for the chartered bus.",
        "(C) Their student identification cards.",
        "(D) A sketchbook for the gallery tour."
      ],
      correct: 2,
      explanation: "Tiket masuk museum gratis dengan menunjukkan kartu mahasiswa ('completely free with our student IDs')."
    },

    // --- PART C: ACADEMIC TALK 1 (Questions 25–27) ---
    {
      id: "lis-c-1",
      part: "Part C",
      groupId: "talk-1",
      groupTitle: "Part C — Academic Talk 1 (Questions 25–27) • Urban Heat Islands",
      skillTag: "Listening Skill 24: Main Idea of a Talk",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Listen to part of a lecture in an environmental geography class." },
        { speaker: "Professor", voice: "male", text: "Today let's examine a phenomenon called the urban heat island effect. Simply put, large metropolitan areas tend to be significantly warmer than the surrounding rural countryside—sometimes by as much as five degrees Celsius at night. Why does this happen? First, dark surfaces like asphalt roads and concrete rooftops absorb solar heat throughout the day and release it slowly after sunset. Second, dense cities have far less vegetation, which normally cools the air through shade and moisture evaporation. Fortunately, city planners are now fighting back using two practical strategies: planting urban tree canopies and installing reflective 'cool roofs' that bounce sunlight back into the atmosphere. Next week, we'll analyze real temperature data from Singapore and Tokyo to see how effective these solutions are." },
        { speaker: "Narrator", voice: "narrator", text: "Question 25: What is the main topic of the lecture?" }
      ],
      prompt: "25. What is the main topic of the lecture?",
      options: [
        "(A) How rural farmers adapt to winter frost.",
        "(B) Causes and solutions of the urban heat island effect.",
        "(C) The history of asphalt road construction.",
        "(D) Why Tokyo has higher rainfall than Singapore."
      ],
      correct: 1,
      explanation: "Dosen membahas definisi, penyebab (aspal/beton & minim vegetasi), serta solusi (kanopi pohon & cool roofs) dari fenomena urban heat island."
    },
    {
      id: "lis-c-2",
      part: "Part C",
      groupId: "talk-1",
      groupTitle: "Part C — Academic Talk 1 (Questions 25–27) • Urban Heat Islands",
      skillTag: "Listening Skill 26: Cause & Effect Detail",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 26: According to the professor, how do 'cool roofs' help reduce city temperatures?" }
      ],
      prompt: "26. According to the professor, how do 'cool roofs' help reduce city temperatures?",
      options: [
        "(A) By absorbing extra moisture during rainstorms.",
        "(B) By reflecting sunlight away from buildings.",
        "(C) By generating electricity for air conditioners.",
        "(D) By trapping heat inside concrete walls."
      ],
      correct: 1,
      explanation: "Dosen menjelaskan reflective 'cool roofs' memantulkan sinar matahari kembali ke atmosfer ('bounce sunlight back into the atmosphere')."
    },
    {
      id: "lis-c-3",
      part: "Part C",
      groupId: "talk-1",
      groupTitle: "Part C — Academic Talk 1 (Questions 25–27) • Urban Heat Islands",
      skillTag: "Listening Skill 27: What Comes Next",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 27: What will the class probably do next week?" }
      ],
      prompt: "27. What will the class probably do next week?",
      options: [
        "(A) Visit a local asphalt manufacturing plant.",
        "(B) Examine temperature data from Singapore and Tokyo.",
        "(C) Plant trees around the university campus.",
        "(D) Take a midterm exam on rural geography."
      ],
      correct: 1,
      explanation: "Kalimat penutup kuliah menyatakan minggu depan mereka akan menganalisis data suhu nyata dari Singapura dan Tokyo."
    },

    // --- PART C: ACADEMIC TALK 2 (Questions 28–30) ---
    {
      id: "lis-c-4",
      part: "Part C",
      groupId: "talk-2",
      groupTitle: "Part C — Academic Talk 2 (Questions 28–30) • The Printing Press & Literacy",
      skillTag: "Listening Skill 24: Main Idea of a Talk",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Listen to a talk in a European history seminar." },
        { speaker: "Professor", voice: "female", text: "Before the mid-fifteenth century, books in Europe were copied entirely by hand—a slow and expensive process that kept literacy limited mostly to scholars and nobility. That changed dramatically around 1440 when Johannes Gutenberg perfected the movable-type printing press in Germany. By casting durable metal letters that could be rearranged and reused, printers could produce hundreds of identical pages in a fraction of the time. As book prices dropped sharply, merchants, artisans, and ordinary citizens gained access to printed texts in their local languages rather than only Latin. This rapid spread of affordable books did not just boost literacy; it also accelerated the Scientific Revolution by allowing researchers across Europe to verify and build upon each other's findings." },
        { speaker: "Narrator", voice: "narrator", text: "Question 28: What is the main point of the talk?" }
      ],
      prompt: "28. What is the main point of the talk?",
      options: [
        "(A) How the movable-type printing press transformed literacy and science in Europe.",
        "(B) Why Latin remained the only language used in printed books.",
        "(C) How medieval scribes improved their handwriting speed.",
        "(D) Why metalworking declined in fifteenth-century Germany."
      ],
      correct: 0,
      explanation: "Kuliah berfokus pada dampak mesin cetak Gutenberg terhadap turunnya harga buku, meningkatnya literasi, dan percepatan Revolusi Ilmiah."
    },
    {
      id: "lis-c-5",
      part: "Part C",
      groupId: "talk-2",
      groupTitle: "Part C — Academic Talk 2 (Questions 28–30) • The Printing Press & Literacy",
      skillTag: "Listening Skill 26: Supporting Detail",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 29: What made Gutenberg's printing press much faster than copying by hand?" }
      ],
      prompt: "29. What made Gutenberg's printing press much faster than copying by hand?",
      options: [
        "(A) It used wooden blocks carved separately for each book.",
        "(B) It used reusable metal letters that could be rearranged.",
        "(C) It employed thousands of scribes working simultaneously.",
        "(D) It printed only short pamphlets instead of full books."
      ],
      correct: 1,
      explanation: "Dosen menyebutkan kunci kecepatannya adalah huruf logam tahan lama yang dapat disusun ulang dan dipakai kembali ('rearranged and reused')."
    },
    {
      id: "lis-c-6",
      part: "Part C",
      groupId: "talk-2",
      groupTitle: "Part C — Academic Talk 2 (Questions 28–30) • The Printing Press & Literacy",
      skillTag: "Listening Skill 26: Cause & Effect Detail",
      audioUrl: "",
      script: [
        { speaker: "Narrator", voice: "narrator", text: "Question 30: How did affordable printed books contribute to the Scientific Revolution?" }
      ],
      prompt: "30. How did affordable printed books contribute to the Scientific Revolution?",
      options: [
        "(A) They allowed scientists to check and expand on one another's work.",
        "(B) They prevented scholars from sharing unverified theories.",
        "(C) They replaced university laboratories with public libraries.",
        "(D) They forced governments to fund astronomy exclusively."
      ],
      correct: 0,
      explanation: "Buku cetak yang terjangkau memungkinkan peneliti di seluruh Eropa memverifikasi dan mengembangkan temuan satu sama lain."
    }
  ];

  global.TOEFLListeningData = {
    MODULES: LISTENING_MODULES,
    BANK: LISTENING_BANK
  };
})(window);
