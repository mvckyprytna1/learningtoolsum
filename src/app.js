const App = {
  ui: {
    route: "#/dashboard",
    activeTab: "ringkasan",
    galleryMaterial: null,
    galleryIndex: 0,
    mobileMenuOpen: false,
    quizSession: null,
    activeQuestion: null,
    dragOrder: [],
    lastTrackedMaterial: null,
  },

  init() {
    this.applySettings();
    this.seedFirstVisit();
    window.addEventListener("hashchange", () => this.render());
    document.addEventListener("click", (event) => this.handleClick(event));
    document.addEventListener("input", (event) => this.handleInput(event));
    document.addEventListener("change", (event) => this.handleChange(event));
    this.render();
  },

  render() {
    this.ui.route = window.location.hash || "#/dashboard";
    if (!window.location.hash) window.location.hash = "#/dashboard";
    document.getElementById("app").innerHTML = this.layout(this.pageForRoute());
    this.afterRender();
  },

  layout(pageHtml) {
    const settings = Store.settings();
    const collapsed = settings.sidebarCollapsed;
    const nav = this.navigation();
    return `
      <aside class="sidebar ${collapsed ? "is-collapsed" : ""} ${this.ui.mobileMenuOpen ? "is-open" : ""}" aria-label="Navigasi utama">
        <div class="sidebar-brand">
          <a href="#/dashboard" class="brand-mark" aria-label="Learning Tools">
            ${icon("graduation-cap", "h-5 w-5")}
          </a>
          <div class="brand-copy">
            <strong>Learning Tools</strong>
            <span>Aritmatika modern</span>
          </div>
        </div>
        <nav class="sidebar-nav">
          ${nav
            .map(
              (item) => `
                <a class="nav-link ${this.isActiveRoute(item.href) ? "active" : ""}" href="${item.href}" title="${item.label}">
                  ${icon(item.icon, "h-5 w-5")}
                  <span>${item.label}</span>
                </a>
              `,
            )
            .join("")}
        </nav>
        <div class="sidebar-footer">
          <button class="icon-button w-full justify-center" data-action="toggle-sidebar" title="Toggle sidebar">
            ${icon(collapsed ? "panel-left-open" : "panel-left-close", "h-5 w-5")}
            <span class="collapse-label">${collapsed ? "Buka sidebar" : "Tutup sidebar"}</span>
          </button>
        </div>
      </aside>
      <button class="mobile-scrim ${this.ui.mobileMenuOpen ? "is-visible" : ""}" data-action="close-mobile-menu" aria-label="Tutup menu"></button>
      <main class="main ${collapsed ? "sidebar-collapsed" : ""}">
        <header class="topbar">
          <button class="icon-button" data-action="toggle-mobile-menu" aria-label="Buka menu">
            ${icon("menu", "h-5 w-5")}
          </button>
          <div>
            <p class="eyebrow">Learning workspace</p>
            <h1>${this.currentTitle()}</h1>
          </div>
          <div class="topbar-actions">
            <button class="icon-button" data-action="toggle-theme" title="Tema terang/gelap">
              ${icon(settings.theme === "dark" ? "sun" : "moon", "h-5 w-5")}
            </button>
            <a href="#/quiz" class="primary-button compact">
              ${icon("zap", "h-4 w-4")}
              Kuis Cepat
            </a>
          </div>
        </header>
        <section id="page" class="page-shell fade-up">
          ${pageHtml}
        </section>
      </main>
      <nav class="bottom-nav">
        ${nav
          .filter((item) => ["Dashboard", "Materi", "Kuis", "Progress", "Laporan"].includes(item.label))
          .map(
            (item) => `
              <a class="${this.isActiveRoute(item.href) ? "active" : ""}" href="${item.href}" aria-label="${item.label}">
                ${icon(item.icon, "h-5 w-5")}
                <span>${item.label}</span>
              </a>
            `,
          )
          .join("")}
      </nav>
    `;
  },

  navigation() {
    return [
      { label: "Dashboard", href: "#/dashboard", icon: "layout-dashboard" },
      { label: "Materi", href: "#/materi", icon: "book-open" },
      { label: "Infografis", href: "#/infografis", icon: "image" },
      { label: "Video", href: "#/video", icon: "play-square" },
      { label: "Kuis", href: "#/quiz", icon: "brain" },
      { label: "Penilaian", href: "#/penilaian", icon: "clipboard-list" },
      { label: "Progress", href: "#/progress", icon: "line-chart" },
      { label: "Lencana", href: "#/badges", icon: "award" },
      { label: "Riwayat", href: "#/riwayat", icon: "history" },
      { label: "Laporan", href: "#/laporan", icon: "file-spreadsheet" },
      { label: "Pengaturan", href: "#/settings", icon: "settings" },
    ];
  },

  pageForRoute() {
    const parts = this.routeParts();
    const section = parts[0] || "dashboard";
    const id = parts[1];

    if (section === "materi" && id) return this.materialDetailPage(id);
    if (section === "quiz" && id) return this.quizPage(id);

    const pages = {
      dashboard: () => this.dashboardPage(),
      materi: () => this.materialsPage(),
      infografis: () => this.infographicsPage(),
      video: () => this.videosPage(),
      quiz: () => this.quizHubPage(),
      penilaian: () => this.assessmentPage(),
      progress: () => this.progressPage(),
      badges: () => this.badgesPage(),
      riwayat: () => this.historyPage(),
      laporan: () => this.reportsPage(),
      settings: () => this.settingsPage(),
    };

    return (pages[section] || pages.dashboard)();
  },

  dashboardPage() {
    const stats = getStats();
    const next = recommendMaterial();
    const latestBadges = Store.state().badges.slice(0, 3).map((id) => badgeById(id)).filter(Boolean);
    const topMaterials = [...materials]
      .sort((a, b) => getMaterialPercent(b.id) - getMaterialPercent(a.id))
      .slice(0, 4);
    return `
      <div class="dashboard-grid">
        <section class="hero-panel glass-card">
          <div class="hero-content">
            <p class="eyebrow">Selamat datang kembali</p>
            <h2>${escapeHtml(Store.settings().userName)}, lanjutkan ritme belajar hari ini.</h2>
            <p>Rekomendasi berikutnya: <strong>${next.title}</strong>. Pelajari ringkasan, lihat infografis, lalu kunci pemahaman lewat kuis adaptif.</p>
            <div class="hero-actions">
              <a class="primary-button" href="#/materi/${next.id}">${icon("book-open-check", "h-4 w-4")} Lanjutkan Belajar</a>
              <a class="secondary-button" href="#/quiz/${next.id}">${icon("zap", "h-4 w-4")} Mulai Kuis Cepat</a>
            </div>
          </div>
          <div class="learning-visual" aria-hidden="true">
            <div class="visual-board">
              <span>38 + 47</span>
              <strong>85</strong>
              <small>strategi pecah angka</small>
            </div>
            <div class="visual-strip"></div>
          </div>
        </section>

        <section class="stats-grid">
          ${statCard("Total Materi", `${materials.length}`, "book-copy", "blue")}
          ${statCard("Materi Selesai", `${stats.completed}/${materials.length}`, "badge-check", "green")}
          ${statCard("Rata-rata Nilai", `${stats.averageScore}%`, "gauge", "yellow")}
          ${statCard("Kuis Selesai", `${stats.quizDone}`, "clipboard-check", "blue")}
          ${statCard("Waktu Belajar", formatMinutes(stats.totalMinutes), "timer", "coral")}
          ${statCard("Streak", `${stats.streak} hari`, "flame", "yellow")}
        </section>

        <section class="glass-card panel-span">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Progress belajar</p>
              <h3>Per materi</h3>
            </div>
            <a href="#/progress" class="text-link">Lihat analisis</a>
          </div>
          <div class="progress-list compact-list">
            ${materials.map((material) => progressRow(material)).join("")}
          </div>
        </section>

        <section class="glass-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Badge terbaru</p>
              <h3>Pencapaian</h3>
            </div>
            <a href="#/badges" class="text-link">Semua</a>
          </div>
          <div class="mini-badge-list">
            ${
              latestBadges.length
                ? latestBadges.map((badge) => badgeCard(badge, true)).join("")
                : emptyState("Belum ada badge", "Selesaikan materi atau kuis pertama untuk membuka badge.")
            }
          </div>
        </section>

        <section class="glass-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Aktivitas</p>
              <h3>Terakhir</h3>
            </div>
            <a href="#/riwayat" class="text-link">Riwayat</a>
          </div>
          ${activityTimeline(Store.state().activityHistory.slice(0, 5))}
        </section>

        <section class="glass-card panel-span">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Materi populer</p>
              <h3>Teruskan dari sini</h3>
            </div>
          </div>
          <div class="material-mini-grid">
            ${topMaterials.map((material) => miniMaterialCard(material)).join("")}
          </div>
        </section>
      </div>
    `;
  },

  materialsPage() {
    const categories = ["Semua", ...new Set(materials.map((item) => item.category))];
    return `
      <section class="glass-card toolbar-card">
        <div>
          <p class="eyebrow">Katalog materi</p>
          <h2>Materi Aritmatika</h2>
        </div>
        <div class="filter-grid">
          <label class="field">
            <span>Cari materi</span>
            <input id="material-search" type="search" placeholder="Cari penjumlahan, pecahan..." />
          </label>
          <label class="field">
            <span>Kategori</span>
            <select id="material-category">
              ${categories.map((category) => `<option value="${category}">${category}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>Urutkan</span>
            <select id="material-sort">
              <option value="newest">Terbaru</option>
              <option value="progress">Progress tertinggi</option>
              <option value="unfinished">Belum dipelajari</option>
              <option value="finished">Sudah selesai</option>
            </select>
          </label>
        </div>
      </section>
      <div id="materials-grid" class="materials-grid">
        ${skeletonCards(6)}
      </div>
    `;
  },

  materialDetailPage(id) {
    const material = materialById(id);
    if (!material) return notFoundPage("Materi tidak ditemukan", "#/materi");
    this.trackMaterialOpen(material);
    const progress = Store.getProgress(material.id);
    const active = this.ui.activeTab;
    return `
      <section class="detail-hero glass-card">
        <div class="material-cover">
          ${imageOrFallback(material.thumbnail, material.title, "thumbnail")}
        </div>
        <div class="detail-copy">
          <p class="eyebrow">${material.category} - ${material.level}</p>
          <h2>${material.title}</h2>
          <p>${material.description}</p>
          <div class="progress-meter">
            <div class="progress-bar"><span style="width:${progress.percent || 0}%"></span></div>
            <strong>${progress.percent || 0}% selesai</strong>
          </div>
          <div class="hero-actions">
            <button class="primary-button" data-action="complete-material" data-id="${material.id}">
              ${icon("check-circle", "h-4 w-4")} Tandai selesai
            </button>
            <a class="secondary-button" href="#/quiz/${material.id}">
              ${icon("brain", "h-4 w-4")} Mulai kuis
            </a>
            <button class="ghost-button" data-action="download-all" data-id="${material.id}">
              ${icon("download", "h-4 w-4")} Download semua
            </button>
          </div>
        </div>
      </section>

      <section class="tabs-card glass-card">
        <div class="tabs" role="tablist">
          ${["ringkasan", "infografis", "video", "kuis", "catatan"]
            .map((tab) => `<button class="tab ${active === tab ? "active" : ""}" data-action="switch-tab" data-tab="${tab}">${titleCase(tab)}</button>`)
            .join("")}
        </div>
        <div class="tab-panel">
          ${this.renderMaterialTab(material, active)}
        </div>
      </section>
    `;
  },

  renderMaterialTab(material, tab) {
    if (tab === "infografis") return this.infographicGrid(material);
    if (tab === "video") return this.videoList(material);
    if (tab === "kuis") return this.quizTeaser(material);
    if (tab === "catatan") return this.notesPanel(material);
    return `
      <div class="summary-grid">
        <article>
          <h3>Ringkasan konsep</h3>
          <p>${material.summary}</p>
          <ul class="concept-list">
            ${material.concepts.map((concept) => `<li>${icon("check", "h-4 w-4")} ${concept}</li>`).join("")}
          </ul>
        </article>
        <aside class="study-card">
          <p class="eyebrow">Fokus kuis</p>
          <h4>${material.quizFocus}</h4>
          <a href="#/quiz/${material.id}" class="primary-button compact">${icon("arrow-right", "h-4 w-4")} Latihan sekarang</a>
        </aside>
      </div>
    `;
  },

  infographicGrid(material) {
    return `
      <div class="infographic-grid">
        ${material.infographics
          .map(
            (item, index) => `
              <article class="media-card">
                <div class="image-frame skeleton-wrap">
                  ${imageOrFallback(getDrivePreviewUrl(item.imageUrl), item.title, "infographic")}
                </div>
                <div class="media-card-body">
                  <h4>${item.title}</h4>
                  <div class="button-row">
                    <button class="secondary-button compact" data-action="open-image" data-id="${material.id}" data-index="${index}">
                      ${icon("maximize-2", "h-4 w-4")} Lihat Fullscreen
                    </button>
                    <button class="ghost-button compact" data-action="download-image" data-id="${material.id}" data-index="${index}">
                      ${icon("download", "h-4 w-4")} Download
                    </button>
                  </div>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  },

  videoList(material) {
    return `
      <div class="video-list">
        ${material.videos
          .map((video, index) => {
            const src = getDriveEmbedUrl(video.videoUrl);
            const isPlaceholder = !src || src.includes("PASTE_GOOGLE_DRIVE");
            const watched = Boolean(Store.state().videoProgress[`${material.id}:${index}`]);
            return `
              <article class="video-card">
                <div class="video-frame">
                  ${
                    isPlaceholder
                      ? `<div class="video-fallback">${icon("play-square", "h-10 w-10")}<strong>Embed video belum diatur</strong><span>Ganti videoUrl di src/data.js dengan link Google Drive embed.</span></div>`
                      : `<iframe src="${src}" title="${video.title}" allow="autoplay; encrypted-media" allowfullscreen loading="lazy"></iframe>
                         <div class="video-error">Video gagal dimuat. Coba buka ulang atau periksa izin file Google Drive.</div>`
                  }
                </div>
                <div class="media-card-body horizontal">
                  <div>
                    <h4>${video.title}</h4>
                    <p>${watched ? "Ditandai selesai ditonton." : "Belum ditandai selesai."}</p>
                  </div>
                  <button class="${watched ? "secondary-button" : "primary-button"} compact" data-action="mark-video" data-id="${material.id}" data-index="${index}">
                    ${icon(watched ? "check" : "circle-play", "h-4 w-4")} ${watched ? "Selesai" : "Tandai"}
                  </button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  },

  quizTeaser(material) {
    const questions = quizBank[material.id] || [];
    const best = Store.getProgress(material.id).quizBestScore || 0;
    return `
      <div class="quiz-teaser">
        <div>
          <p class="eyebrow">Kuis adaptif</p>
          <h3>${questions.length} soal tersedia</h3>
          <p>Level soal akan naik setelah 3 jawaban benar beruntun dan turun jika 2 kali salah beruntun.</p>
        </div>
        <div class="score-ring" style="--value:${best}">
          <span>${best}%</span>
          <small>Skor terbaik</small>
        </div>
        <a href="#/quiz/${material.id}" class="primary-button">${icon("brain", "h-4 w-4")} Mulai kuis</a>
      </div>
    `;
  },

  notesPanel(material) {
    const note = Store.state().notes[material.id]?.body || "";
    return `
      <div class="notes-panel">
        <label class="field">
          <span>Catatan belajar</span>
          <textarea id="note-input" data-material="${material.id}" rows="8" placeholder="Tulis rumus, kesalahan umum, atau strategi yang ingin diingat...">${escapeHtml(note)}</textarea>
        </label>
        <button class="primary-button" data-action="save-note" data-id="${material.id}">
          ${icon("save", "h-4 w-4")} Simpan catatan
        </button>
      </div>
    `;
  },

  infographicsPage() {
    return `
      <section class="glass-card page-intro">
        <p class="eyebrow">Galeri</p>
        <h2>Infografis semua materi</h2>
        <p>Buka gambar fullscreen atau unduh satu per satu setelah link Google Drive diganti di <code>src/data.js</code>.</p>
      </section>
      <div class="infographic-grid">
        ${materials
          .flatMap((material) =>
            material.infographics.map(
              (info, index) => `
                <article class="media-card">
                  <div class="image-frame">${imageOrFallback(getDrivePreviewUrl(info.imageUrl), info.title, "infographic")}</div>
                  <div class="media-card-body">
                    <p class="eyebrow">${material.title}</p>
                    <h4>${info.title}</h4>
                    <div class="button-row">
                      <button class="secondary-button compact" data-action="open-image" data-id="${material.id}" data-index="${index}">
                        ${icon("maximize-2", "h-4 w-4")} Fullscreen
                      </button>
                      <button class="ghost-button compact" data-action="download-image" data-id="${material.id}" data-index="${index}">
                        ${icon("download", "h-4 w-4")} Download
                      </button>
                    </div>
                  </div>
                </article>
              `,
            ),
          )
          .join("")}
      </div>
    `;
  },

  videosPage() {
    return `
      <section class="glass-card page-intro">
        <p class="eyebrow">Playlist</p>
        <h2>Video Pembelajaran</h2>
        <p>Semua video berasal dari data materi. Gunakan link embed Google Drive agar player dapat tampil langsung.</p>
      </section>
      <div class="video-list">
        ${materials.map((material) => this.videoList(material)).join("")}
      </div>
    `;
  },

  quizHubPage() {
    return `
      <section class="glass-card page-intro">
        <p class="eyebrow">Latihan</p>
        <h2>Pilih kuis materi</h2>
        <p>Setiap kuis memakai level adaptif 1 sampai 5 dengan feedback langsung, XP, dan histori nilai.</p>
      </section>
      <div class="materials-grid">
        ${materials.map((material) => quizHubCard(material)).join("")}
      </div>
    `;
  },

  quizPage(id) {
    const material = materialById(id);
    if (!material) return notFoundPage("Kuis tidak ditemukan", "#/quiz");
    if (!this.ui.quizSession || this.ui.quizSession.materialId !== id || this.ui.quizSession.completed) {
      this.ui.quizSession = QuizEngine.createSession(id);
      this.ui.activeQuestion = QuizEngine.nextQuestion(this.ui.quizSession);
      this.ui.dragOrder = this.ui.activeQuestion?.type === "drag-drop" ? shuffle([...this.ui.activeQuestion.options]) : [];
    }
    const session = this.ui.quizSession;
    const question = this.ui.activeQuestion;
    if (!question) return emptyState("Belum ada soal", "Tambahkan soal di quizBank pada src/data.js.");
    return `
      <section class="quiz-shell glass-card">
        <div class="quiz-topline">
          <div>
            <p class="eyebrow">${material.title}</p>
            <h2>Kuis Adaptif</h2>
          </div>
          <div class="level-pill">Level ${session.currentLevel}</div>
        </div>
        <div class="quiz-progress">
          <span style="width:${Math.min(100, (session.answered / Math.min(6, session.questions.length)) * 100)}%"></span>
        </div>
        <article id="quiz-card" class="quiz-card" data-question-index="${question.index}">
          <div class="question-meta">
            <span>${typeLabel(question.type)}</span>
            <span>Soal ${session.answered + 1}/${Math.min(6, session.questions.length)}</span>
          </div>
          <h3>${question.question}</h3>
          ${this.answerInput(question)}
          <div id="quiz-feedback"></div>
          <div class="quiz-actions">
            <button class="primary-button" data-action="check-answer" data-id="${material.id}">
              ${icon("check", "h-4 w-4")} Cek jawaban
            </button>
            <button class="secondary-button" data-action="skip-question" data-id="${material.id}">
              ${icon("skip-forward", "h-4 w-4")} Lewati
            </button>
          </div>
        </article>
        <aside class="quiz-side">
          ${statCard("Benar", session.correct, "check-circle", "green")}
          ${statCard("XP", session.xp, "sparkles", "yellow")}
          ${statCard("Skor", `${QuizEngine.score(session)}%`, "gauge", "blue")}
        </aside>
      </section>
    `;
  },

  answerInput(question) {
    if (question.type === "multiple-choice") {
      return `<div class="choice-grid">${question.options
        .map(
          (option) => `
            <label class="choice">
              <input type="radio" name="quiz-answer" value="${escapeHtml(option)}" />
              <span>${option}</span>
            </label>
          `,
        )
        .join("")}</div>`;
    }
    if (question.type === "true-false") {
      return `<div class="choice-grid two">
        ${["Benar", "Salah"]
          .map(
            (option) => `
              <label class="choice">
                <input type="radio" name="quiz-answer" value="${option}" />
                <span>${option}</span>
              </label>
            `,
          )
          .join("")}
      </div>`;
    }
    if (question.type === "drag-drop") {
      return `<div class="drag-zone">
        <p>Susun urutan dengan tombol naik/turun.</p>
        ${this.ui.dragOrder
          .map(
            (option, index) => `
              <div class="drag-item" data-index="${index}">
                <span>${option}</span>
                <div>
                  <button class="icon-button small" data-action="move-drag" data-dir="up" data-index="${index}" title="Naik">${icon("arrow-up", "h-4 w-4")}</button>
                  <button class="icon-button small" data-action="move-drag" data-dir="down" data-index="${index}" title="Turun">${icon("arrow-down", "h-4 w-4")}</button>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>`;
    }
    return `<label class="field answer-field"><span>Jawaban</span><input id="text-answer" type="text" placeholder="Ketik jawaban..." /></label>`;
  },

  assessmentPage() {
    const history = Store.state().quizHistory;
    const byMaterial = materials.map((material) => {
      const scores = history.filter((item) => item.materialId === material.id).map((item) => item.score);
      const avg = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
      return { material, avg, count: scores.length };
    });
    return `
      <section class="glass-card page-intro">
        <p class="eyebrow">Penilaian</p>
        <h2>Ringkasan skor kuis</h2>
        <p>Nilai otomatis tersimpan setiap kuis selesai dan dipakai untuk rekomendasi belajar.</p>
      </section>
      <div class="analysis-grid">
        ${byMaterial.map(({ material, avg, count }) => assessmentCard(material, avg, count)).join("")}
      </div>
    `;
  },

  progressPage() {
    const stats = getStats();
    const strengths = getStrengthWeakness();
    return `
      <section class="analysis-layout">
        <div class="glass-card analysis-hero">
          <div>
            <p class="eyebrow">Progress & Analisis</p>
            <h2>${stats.overall}% progress keseluruhan</h2>
            <p>Materi kuat: <strong>${strengths.strong?.title || "Belum ada"}</strong>. Materi yang perlu diulang: <strong>${strengths.weak?.title || "Belum ada"}</strong>.</p>
          </div>
          <div class="donut" style="--value:${stats.overall}"><span>${stats.overall}%</span></div>
        </div>
        <div class="glass-card">
          <div class="section-heading"><h3>Grafik nilai kuis</h3></div>
          ${barChart(Store.state().quizHistory.slice(0, 8).reverse())}
        </div>
        <div class="glass-card">
          <div class="section-heading"><h3>Heatmap aktivitas</h3></div>
          ${heatmap()}
        </div>
        <div class="glass-card panel-span">
          <div class="section-heading"><h3>Penyelesaian tiap materi</h3></div>
          <div class="progress-list">${materials.map((material) => progressRow(material)).join("")}</div>
        </div>
      </section>
    `;
  },

  badgesPage() {
    const earned = Store.state().badges;
    return `
      <section class="glass-card page-intro">
        <p class="eyebrow">Pencapaian</p>
        <h2>Lencana / Badge</h2>
        <p>${earned.length} dari ${badges.length} badge sudah terbuka.</p>
      </section>
      <div class="badge-grid">
        ${badges.map((badge) => badgeCard(badge, false, earned.includes(badge.id))).join("")}
      </div>
    `;
  },

  historyPage() {
    return `
      <section class="glass-card toolbar-card">
        <div>
          <p class="eyebrow">Riwayat</p>
          <h2>Aktivitas Belajar</h2>
        </div>
        <div class="filter-grid two">
          <label class="field"><span>Cari</span><input id="history-search" type="search" placeholder="Cari materi atau aktivitas..." /></label>
          <label class="field"><span>Jenis</span><select id="history-type"><option value="Semua">Semua</option><option>Materi dibuka</option><option>Infografis</option><option>Video</option><option>Kuis</option></select></label>
        </div>
      </section>
      <div id="history-list" class="glass-card table-card"></div>
    `;
  },

  reportsPage() {
    return `
      <section class="glass-card toolbar-card">
        <div>
          <p class="eyebrow">Laporan</p>
          <h2>Export Performa</h2>
        </div>
        <div class="filter-grid three">
          <label class="field"><span>Materi</span><select id="report-material"><option value="Semua">Semua</option>${materials.map((m) => `<option value="${m.id}">${m.title}</option>`).join("")}</select></label>
          <label class="field"><span>Nilai minimum</span><input id="report-score" type="number" min="0" max="100" placeholder="0" /></label>
          <label class="field"><span>Tanggal</span><input id="report-date" type="date" /></label>
        </div>
        <button class="primary-button" data-action="export-csv">${icon("download", "h-4 w-4")} Export CSV</button>
      </section>
      <div id="report-table" class="glass-card table-card"></div>
    `;
  },

  settingsPage() {
    const settings = Store.settings();
    return `
      <section class="settings-grid">
        <div class="glass-card settings-card">
          <p class="eyebrow">Profil</p>
          <h2>Pengaturan</h2>
          <label class="field"><span>Nama user</span><input id="setting-name" value="${escapeHtml(settings.userName)}" /></label>
          <label class="field"><span>Tema</span><select id="setting-theme"><option value="light" ${settings.theme === "light" ? "selected" : ""}>Terang</option><option value="dark" ${settings.theme === "dark" ? "selected" : ""}>Gelap</option></select></label>
          <label class="field"><span>Ukuran font</span><select id="setting-font"><option value="small" ${settings.fontSize === "small" ? "selected" : ""}>Kecil</option><option value="normal" ${settings.fontSize === "normal" ? "selected" : ""}>Normal</option><option value="large" ${settings.fontSize === "large" ? "selected" : ""}>Besar</option></select></label>
          <label class="switch-row"><input id="setting-animations" type="checkbox" ${settings.animations ? "checked" : ""} /> <span>Aktifkan animasi</span></label>
          <button class="primary-button" data-action="save-settings">${icon("save", "h-4 w-4")} Simpan pengaturan</button>
        </div>
        <div class="glass-card settings-card">
          <p class="eyebrow">Data lokal</p>
          <h3>Backup dan reset</h3>
          <div class="button-stack">
            <button class="secondary-button" data-action="export-local">${icon("database-backup", "h-4 w-4")} Export data lokal</button>
            <label class="secondary-button file-button">${icon("upload", "h-4 w-4")} Import data lokal<input id="import-local" type="file" accept="application/json" /></label>
            <button class="danger-button" data-action="reset-progress">${icon("rotate-ccw", "h-4 w-4")} Reset progress</button>
            <button class="danger-button" data-action="reset-history">${icon("trash-2", "h-4 w-4")} Reset riwayat</button>
          </div>
        </div>
      </section>
    `;
  },

  afterRender() {
    document.body.classList.toggle("dark-mode", Store.settings().theme === "dark");
    document.body.dataset.font = Store.settings().fontSize;
    document.body.classList.toggle("reduce-motion", !Store.settings().animations);
    if (window.lucide) lucide.createIcons();

    if (this.routeParts()[0] === "materi" && !this.routeParts()[1]) {
      window.setTimeout(() => this.renderMaterialGrid(), 260);
    }
    if (this.routeParts()[0] === "riwayat") this.renderHistory();
    if (this.routeParts()[0] === "laporan") this.renderReport();
    this.observeReveal();
  },

  handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) {
      if (event.target.closest("a")) this.ui.mobileMenuOpen = false;
      return;
    }
    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "toggle-sidebar") this.toggleSidebar();
    if (action === "toggle-mobile-menu") this.toggleMobileMenu();
    if (action === "close-mobile-menu") this.closeMobileMenu();
    if (action === "toggle-theme") this.toggleTheme();
    if (action === "switch-tab") this.switchTab(target.dataset.tab);
    if (action === "complete-material") this.completeMaterial(id);
    if (action === "open-image") this.openImage(id, Number(target.dataset.index || 0));
    if (action === "close-modal") this.closeModal();
    if (action === "next-image") this.stepImage(1);
    if (action === "prev-image") this.stepImage(-1);
    if (action === "download-image") this.downloadImage(id, Number(target.dataset.index || 0));
    if (action === "download-all") this.downloadAll(id);
    if (action === "mark-video") this.markVideo(id, Number(target.dataset.index || 0));
    if (action === "save-note") this.saveNote(id);
    if (action === "check-answer") this.checkAnswer(id);
    if (action === "skip-question") this.skipQuestion(id);
    if (action === "next-question") this.nextQuizQuestion(id);
    if (action === "restart-quiz") this.restartQuiz(id);
    if (action === "move-drag") this.moveDrag(Number(target.dataset.index), target.dataset.dir);
    if (action === "export-csv") exportCSV();
    if (action === "save-settings") this.saveSettings();
    if (action === "reset-progress") this.resetProgress();
    if (action === "reset-history") this.resetHistory();
    if (action === "export-local") this.exportLocal();
  },

  handleInput(event) {
    if (["material-search", "material-category", "material-sort"].includes(event.target.id)) this.renderMaterialGrid();
    if (["history-search", "history-type"].includes(event.target.id)) this.renderHistory();
    if (["report-material", "report-score", "report-date"].includes(event.target.id)) this.renderReport();
  },

  handleChange(event) {
    if (event.target.id === "import-local") this.importLocal(event.target.files[0]);
  },

  renderMaterialGrid() {
    const grid = document.getElementById("materials-grid");
    if (!grid) return;
    const search = document.getElementById("material-search")?.value.toLowerCase() || "";
    const category = document.getElementById("material-category")?.value || "Semua";
    const sort = document.getElementById("material-sort")?.value || "newest";
    let items = materials.filter((material) => {
      const matchesSearch = `${material.title} ${material.description} ${material.category}`.toLowerCase().includes(search);
      const matchesCategory = category === "Semua" || material.category === category;
      return matchesSearch && matchesCategory;
    });
    if (sort === "progress") items.sort((a, b) => getMaterialPercent(b.id) - getMaterialPercent(a.id));
    if (sort === "unfinished") items = items.filter((item) => getMaterialPercent(item.id) < 100);
    if (sort === "finished") items = items.filter((item) => getMaterialPercent(item.id) >= 100);
    if (sort === "newest") items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    grid.innerHTML = items.length ? items.map((material) => materialCard(material)).join("") : emptyState("Materi tidak ditemukan", "Coba ubah kata kunci atau filter kategori.");
    if (window.lucide) lucide.createIcons();
    grid.querySelectorAll(".material-card").forEach((card) => card.classList.add("is-visible"));
    this.observeReveal();
  },

  renderHistory() {
    const root = document.getElementById("history-list");
    if (!root) return;
    const search = document.getElementById("history-search")?.value.toLowerCase() || "";
    const type = document.getElementById("history-type")?.value || "Semua";
    const rows = Store.state().activityHistory.filter((item) => {
      const matchesSearch = `${item.materialTitle} ${item.type} ${item.notes}`.toLowerCase().includes(search);
      const matchesType = type === "Semua" || item.type === type;
      return matchesSearch && matchesType;
    });
    root.innerHTML = rows.length ? activityTable(rows) : emptyState("Belum ada riwayat", "Aktivitas belajar akan muncul setelah Anda membuka materi, melihat infografis, menonton video, atau mengerjakan kuis.");
  },

  renderReport() {
    const root = document.getElementById("report-table");
    if (!root) return;
    root.innerHTML = reportTable(getFilteredReportRows());
  },

  toggleSidebar() {
    const settings = Store.settings();
    Store.saveSettings({ sidebarCollapsed: !settings.sidebarCollapsed });
    this.render();
  },

  toggleMobileMenu() {
    this.ui.mobileMenuOpen = !this.ui.mobileMenuOpen;
    this.render();
  },

  closeMobileMenu() {
    this.ui.mobileMenuOpen = false;
    this.render();
  },

  toggleTheme() {
    const theme = Store.settings().theme === "dark" ? "light" : "dark";
    Store.saveSettings({ theme });
    toast(`Tema ${theme === "dark" ? "gelap" : "terang"} aktif`);
    this.render();
  },

  switchTab(tab) {
    this.ui.activeTab = tab;
    this.render();
  },

  trackMaterialOpen(material) {
    if (this.ui.lastTrackedMaterial === material.id) return;
    this.ui.lastTrackedMaterial = material.id;
    if (!Store.getProgress(material.id).percent) updateMaterialPercent(material.id);
    Store.addActivity({
      materialId: material.id,
      materialTitle: material.title,
      type: "Materi dibuka",
      duration: 3,
      status: "dibuka",
      notes: "Membuka halaman detail materi",
    });
    Store.addBadge("mulai-belajar");
  },

  completeMaterial(id) {
    Store.updateProgress(id, { percent: 100, completed: true });
    Store.addBadge("materi-pertama");
    const material = materialById(id);
    Store.addActivity({ materialId: id, materialTitle: material.title, type: "Materi selesai", duration: 12, status: "selesai", notes: "Ditandai selesai manual" });
    awardBadges();
    toast("Progress tersimpan");
    this.render();
  },

  openImage(id, index) {
    const material = materialById(id);
    this.ui.galleryMaterial = id;
    this.ui.galleryIndex = index;
    const info = material.infographics[index];
    const viewed = Math.max(Store.getProgress(id).infographicViewed || 0, index + 1);
    updateMaterialPercent(id, { infographicViewed: viewed });
    Store.addActivity({ materialId: id, materialTitle: material.title, type: "Infografis", duration: 4, status: "dilihat", notes: info.title });
    this.renderImageModal(material, index);
    toast("Infografis dibuka");
  },

  renderImageModal(material, index) {
    const item = material.infographics[index];
    const modal = document.getElementById("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${item.title}">
        <div class="image-modal">
          <div class="modal-toolbar">
            <div>
              <p class="eyebrow">${material.title}</p>
              <h3>${item.title}</h3>
            </div>
            <button class="icon-button" data-action="close-modal" aria-label="Tutup">${icon("x", "h-5 w-5")}</button>
          </div>
          <div class="modal-image-frame">
            ${imageOrFallback(getDrivePreviewUrl(item.imageUrl), item.title, "infographic large")}
          </div>
          <div class="modal-actions">
            <button class="secondary-button" data-action="prev-image">${icon("chevron-left", "h-4 w-4")} Sebelumnya</button>
            <button class="primary-button" data-action="download-image" data-id="${material.id}" data-index="${index}">${icon("download", "h-4 w-4")} Download</button>
            <button class="secondary-button" data-action="next-image">Berikutnya ${icon("chevron-right", "h-4 w-4")}</button>
          </div>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  },

  closeModal() {
    document.getElementById("modal-root").innerHTML = "";
  },

  stepImage(direction) {
    const material = materialById(this.ui.galleryMaterial);
    if (!material) return;
    this.ui.galleryIndex = (this.ui.galleryIndex + direction + material.infographics.length) % material.infographics.length;
    this.renderImageModal(material, this.ui.galleryIndex);
  },

  downloadImage(id, index) {
    const material = materialById(id);
    const item = material.infographics[index];
    const raw = item.downloadUrl && !item.downloadUrl.includes("PASTE_GOOGLE_DRIVE") ? item.downloadUrl : item.imageUrl;
    const href = getDriveDownloadUrl(raw);
    if (!href || href.includes("PASTE_GOOGLE_DRIVE")) {
      toast("Link download belum diatur di data.js", "warning");
      return;
    }
    const a = document.createElement("a");
    a.href = href;
    a.download = `${material.id}-${index + 1}`;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("Gambar berhasil diunduh");
  },

  downloadAll(id) {
    const material = materialById(id);
    material.infographics.forEach((_, index) => window.setTimeout(() => this.downloadImage(id, index), index * 200));
  },

  markVideo(id, index) {
    const state = Store.state();
    const material = materialById(id);
    state.videoProgress[`${id}:${index}`] = true;
    Store.saveState(state);
    updateMaterialPercent(id, { videoWatched: Object.keys(state.videoProgress).filter((key) => key.startsWith(`${id}:`)).length });
    Store.addActivity({ materialId: id, materialTitle: material.title, type: "Video", duration: 10, status: "selesai", notes: material.videos[index].title });
    toast("Progress video tersimpan");
    this.render();
  },

  saveNote(id) {
    const note = document.getElementById("note-input")?.value || "";
    Store.saveNote(id, note);
    Store.addActivity({ materialId: id, materialTitle: materialById(id).title, type: "Catatan", duration: 2, status: "tersimpan", notes: "Catatan diperbarui" });
    toast("Catatan tersimpan");
  },

  checkAnswer(id) {
    const session = this.ui.quizSession;
    const question = this.ui.activeQuestion;
    if (!session || !question) return;
    const answer = this.collectAnswer(question);
    if (answer === null || answer === "") {
      toast("Isi jawaban dulu", "warning");
      return;
    }
    const result = QuizEngine.submitAnswer(session, question, answer);
    const feedback = document.getElementById("quiz-feedback");
    feedback.innerHTML = feedbackHtml(result, materialById(id));
    document.querySelector('[data-action="check-answer"]').disabled = true;
    document.querySelector('[data-action="skip-question"]').disabled = true;
    const actions = document.querySelector(".quiz-actions");
    actions.insertAdjacentHTML(
      "beforeend",
      `<button class="primary-button" data-action="next-question" data-id="${id}">${result.completed ? "Lihat skor" : "Soal berikutnya"} ${icon("arrow-right", "h-4 w-4")}</button>`,
    );
    if (result.correct && question.level === 5) Store.addBadge("anti-jebakan");
    if (window.lucide) lucide.createIcons();
  },

  collectAnswer(question) {
    if (question.type === "drag-drop") return this.ui.dragOrder;
    if (["multiple-choice", "true-false"].includes(question.type)) return document.querySelector('input[name="quiz-answer"]:checked')?.value || null;
    return document.getElementById("text-answer")?.value || "";
  },

  nextQuizQuestion(id) {
    const session = this.ui.quizSession;
    if (session.completed) {
      this.finishQuiz(id);
      return;
    }
    this.ui.activeQuestion = QuizEngine.nextQuestion(session);
    this.ui.dragOrder = this.ui.activeQuestion?.type === "drag-drop" ? shuffle([...this.ui.activeQuestion.options]) : [];
    this.render();
  },

  skipQuestion(id) {
    const session = this.ui.quizSession;
    const question = this.ui.activeQuestion;
    QuizEngine.submitAnswer(session, question, "");
    this.nextQuizQuestion(id);
  },

  finishQuiz(id) {
    const material = materialById(id);
    const session = this.ui.quizSession;
    const score = QuizEngine.score(session);
    Store.addQuizResult({
      materialId: id,
      materialTitle: material.title,
      score,
      correct: session.correct,
      total: session.answered,
      xp: session.xp,
      duration: Math.max(4, Math.round((Date.now() - session.startedAt) / 60000)),
    });
    const best = Math.max(Store.getProgress(id).quizBestScore || 0, score);
    updateMaterialPercent(id, { quizBestScore: best });
    Store.addBadge("kuis-pertama");
    if (score === 100) Store.addBadge("nilai-100");
    if (score >= 90 && id === "penjumlahan") Store.addBadge("master-penjumlahan");
    if (score >= 90 && id === "pecahan") Store.addBadge("master-pecahan");
    if (score >= 90 && id === "desimal") Store.addBadge("master-desimal");
    awardBadges();
    this.showQuizResult(material, session, score);
    toast("Kuis selesai");
  },

  showQuizResult(material, session, score) {
    document.getElementById("page").innerHTML = `
      <section class="glass-card result-card fade-up">
        <p class="eyebrow">${material.title}</p>
        <h2>Skor akhir ${score}%</h2>
        <div class="score-ring large" style="--value:${score}"><span>${score}%</span><small>${session.correct}/${session.answered} benar</small></div>
        <p>${score >= 80 ? "Pemahaman sudah kuat. Lanjutkan ke materi berikutnya." : "Masih ada ruang latihan. Buka kembali ringkasan atau infografis sebelum mengulang kuis."}</p>
        <div class="hero-actions">
          <button class="primary-button" data-action="restart-quiz" data-id="${material.id}">${icon("refresh-cw", "h-4 w-4")} Ulangi kuis</button>
          <a class="secondary-button" href="#/materi/${material.id}">${icon("book-open", "h-4 w-4")} Pelajari ulang</a>
          <a class="ghost-button" href="#/progress">${icon("line-chart", "h-4 w-4")} Lihat analisis</a>
        </div>
      </section>
    `;
    if (window.lucide) lucide.createIcons();
  },

  restartQuiz(id) {
    this.ui.quizSession = null;
    window.location.hash = `#/quiz/${id}`;
    this.render();
  },

  moveDrag(index, direction) {
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= this.ui.dragOrder.length) return;
    const copy = [...this.ui.dragOrder];
    [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
    this.ui.dragOrder = copy;
    this.render();
  },

  saveSettings() {
    Store.saveSettings({
      userName: document.getElementById("setting-name").value.trim() || "Pelajar Hebat",
      theme: document.getElementById("setting-theme").value,
      fontSize: document.getElementById("setting-font").value,
      animations: document.getElementById("setting-animations").checked,
    });
    this.applySettings();
    toast("Pengaturan tersimpan");
    this.render();
  },

  resetProgress() {
    if (!confirm("Reset semua progress dan nilai kuis?")) return;
    Store.resetProgress();
    toast("Progress berhasil direset");
    this.render();
  },

  resetHistory() {
    if (!confirm("Reset seluruh riwayat belajar?")) return;
    Store.resetHistory();
    toast("Riwayat berhasil direset");
    this.render();
  },

  exportLocal() {
    downloadText("learning-tools-data.json", JSON.stringify(Store.exportLocalData(), null, 2), "application/json");
    toast("Data lokal diexport");
  },

  importLocal(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        Store.importLocalData(JSON.parse(reader.result));
        toast("Data lokal berhasil diimport");
        this.render();
      } catch (error) {
        toast("File import tidak valid", "error");
      }
    };
    reader.readAsText(file);
  },

  applySettings() {
    const settings = Store.settings();
    document.body.classList.toggle("dark-mode", settings.theme === "dark");
    document.body.dataset.font = settings.fontSize;
    document.body.classList.toggle("reduce-motion", !settings.animations);
  },

  seedFirstVisit() {
    if (!Storage.get("hasSeeded", false)) {
      Store.addActivity({
        materialId: "penjumlahan",
        materialTitle: "Penjumlahan",
        type: "Awal",
        duration: 0,
        status: "siap",
        notes: "Learning Tools siap digunakan",
      });
      Storage.set("hasSeeded", true);
    }
  },

  routeParts() {
    return this.ui.route.replace(/^#\//, "").split("/").filter(Boolean);
  },

  isActiveRoute(href) {
    const current = this.routeParts()[0] || "dashboard";
    const target = href.replace(/^#\//, "").split("/")[0];
    return current === target;
  },

  currentTitle() {
    const section = this.routeParts()[0] || "dashboard";
    const map = {
      dashboard: "Dashboard",
      materi: "Materi",
      infografis: "Infografis",
      video: "Video Pembelajaran",
      quiz: "Kuis",
      penilaian: "Penilaian",
      progress: "Progress & Analisis",
      badges: "Lencana",
      riwayat: "Riwayat Belajar",
      laporan: "Laporan",
      settings: "Pengaturan",
    };
    return map[section] || "Learning Tools";
  },

  observeReveal() {
    const items = document.querySelectorAll(".glass-card, .material-card, .media-card");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.08 },
    );
    items.forEach((item) => observer.observe(item));
  },
};

function icon(name, classes = "h-5 w-5") {
  return `<i data-lucide="${name}" class="${classes}" aria-hidden="true"></i>`;
}

function materialById(id) {
  return materials.find((item) => item.id === id);
}

function badgeById(id) {
  return badges.find((badge) => badge.id === id);
}

function getMaterialPercent(id) {
  return Store.getProgress(id).percent || 0;
}

function updateMaterialPercent(id, patch = {}) {
  const material = materialById(id);
  const current = { ...Store.getProgress(id), ...patch };
  const infoPart = Math.min(20, ((current.infographicViewed || 0) / material.infographics.length) * 20);
  const videoPart = Math.min(20, ((current.videoWatched || 0) / material.videos.length) * 20);
  const quizPart = Math.min(35, ((current.quizBestScore || 0) / 100) * 35);
  const openedPart = 10;
  const completedPart = current.completed ? 15 : 0;
  const percent = Math.min(100, Math.round(openedPart + infoPart + videoPart + quizPart + completedPart));
  return Store.updateProgress(id, { ...patch, percent });
}

function getStats() {
  const state = Store.state();
  const completed = materials.filter((material) => Store.getProgress(material.id).completed || getMaterialPercent(material.id) >= 100).length;
  const averageScore = state.quizHistory.length
    ? Math.round(state.quizHistory.reduce((sum, item) => sum + Number(item.score || 0), 0) / state.quizHistory.length)
    : 0;
  const overall = Math.round(materials.reduce((sum, item) => sum + getMaterialPercent(item.id), 0) / materials.length);
  return {
    completed,
    averageScore,
    quizDone: state.quizHistory.length,
    totalMinutes: state.totalStudyMinutes || 0,
    streak: state.streak || 1,
    overall,
  };
}

function recommendMaterial() {
  return materials.find((material) => getMaterialPercent(material.id) < 100) || materials[0];
}

function getStrengthWeakness() {
  const sorted = [...materials].sort((a, b) => getMaterialPercent(b.id) - getMaterialPercent(a.id));
  return { strong: sorted[0], weak: sorted[sorted.length - 1] };
}

function awardBadges() {
  const stats = getStats();
  const state = Store.state();
  if (stats.streak >= 3) Store.addBadge("konsisten-3");
  if (stats.streak >= 7) Store.addBadge("konsisten-7");
  if (state.activityHistory.length >= 10) Store.addBadge("pelajar-aktif");
}

function statCard(label, value, iconName, tone = "blue") {
  return `
    <article class="stat-card tone-${tone}">
      <div class="stat-icon">${icon(iconName, "h-5 w-5")}</div>
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `;
}

function materialCard(material) {
  const progress = getMaterialPercent(material.id);
  return `
    <article class="material-card glass-card">
      <div class="material-thumb">${imageOrFallback(material.thumbnail, material.title, "thumbnail")}</div>
      <div class="material-body">
        <div class="material-meta">
          <span>${material.category}</span>
          <span>${material.minutes} menit</span>
        </div>
        <h3>${material.title}</h3>
        <p>${material.description}</p>
        <div class="material-counts">
          <span>${icon("image", "h-4 w-4")} ${material.infographics.length} infografis</span>
          <span>${icon("play-square", "h-4 w-4")} ${material.videos.length} video</span>
        </div>
        <div class="progress-meter">
          <div class="progress-bar"><span style="width:${progress}%"></span></div>
          <strong>${progress}%</strong>
        </div>
        <div class="button-row">
          <a href="#/materi/${material.id}" class="primary-button compact">${icon("book-open", "h-4 w-4")} Buka Materi</a>
          <a href="#/quiz/${material.id}" class="secondary-button compact">${icon("brain", "h-4 w-4")} Mulai Kuis</a>
        </div>
      </div>
    </article>
  `;
}

function miniMaterialCard(material) {
  return `
    <a class="mini-material" href="#/materi/${material.id}">
      <span>${material.title}</span>
      <div class="progress-bar"><span style="width:${getMaterialPercent(material.id)}%"></span></div>
      <small>${getMaterialPercent(material.id)}% selesai</small>
    </a>
  `;
}

function quizHubCard(material) {
  const best = Store.getProgress(material.id).quizBestScore || 0;
  return `
    <article class="material-card glass-card">
      <div class="material-thumb compact-thumb">${imageOrFallback(material.thumbnail, material.title, "thumbnail")}</div>
      <div class="material-body">
        <h3>${material.title}</h3>
        <p>${(quizBank[material.id] || []).length} soal adaptif. Skor terbaik ${best}%.</p>
        <a href="#/quiz/${material.id}" class="primary-button compact">${icon("play", "h-4 w-4")} Mulai Kuis</a>
      </div>
    </article>
  `;
}

function assessmentCard(material, avg, count) {
  return `
    <article class="glass-card assessment-card">
      <div class="section-heading">
        <div>
          <p class="eyebrow">${count} percobaan</p>
          <h3>${material.title}</h3>
        </div>
        <strong>${avg}%</strong>
      </div>
      <div class="progress-bar"><span style="width:${avg}%"></span></div>
      <p>${avg >= 80 ? "Kuat" : avg ? "Perlu latihan ulang" : "Belum dinilai"}</p>
    </article>
  `;
}

function progressRow(material) {
  const percent = getMaterialPercent(material.id);
  return `
    <div class="progress-row">
      <div>
        <strong>${material.title}</strong>
        <span>${material.category}</span>
      </div>
      <div class="progress-bar"><span style="width:${percent}%"></span></div>
      <b>${percent}%</b>
    </div>
  `;
}

function badgeCard(badge, compact = false, earned = true) {
  return `
    <article class="badge-card tone-${badge.tone} ${earned ? "earned" : "locked"} ${compact ? "compact" : ""}">
      <div class="badge-icon">${icon(earned ? badge.icon : "lock", "h-5 w-5")}</div>
      <div>
        <h4>${badge.title}</h4>
        <p>${badge.description}</p>
      </div>
    </article>
  `;
}

function activityTimeline(items) {
  if (!items.length) return emptyState("Belum ada aktivitas", "Mulai buka materi untuk mengisi timeline.");
  return `
    <ol class="timeline">
      ${items
        .map(
          (item) => `
            <li>
              <span></span>
              <div>
                <strong>${item.type}</strong>
                <p>${item.materialTitle || "-"} - ${item.notes || item.status}</p>
                <small>${formatDate(item.date)}</small>
              </div>
            </li>
          `,
        )
        .join("")}
    </ol>
  `;
}

function activityTable(rows) {
  return `
    <div class="responsive-table">
      <table>
        <thead><tr><th>Tanggal</th><th>Materi</th><th>Aktivitas</th><th>Skor</th><th>Durasi</th><th>Status</th><th>Catatan</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (row) => `<tr><td>${formatDate(row.date)}</td><td>${row.materialTitle || "-"}</td><td>${row.type}</td><td>${row.score || "-"}</td><td>${row.duration || 0} menit</td><td>${row.status}</td><td>${row.notes || "-"}</td></tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function reportTable(rows) {
  if (!rows.length) return emptyState("Belum ada data laporan", "Kerjakan kuis atau buka materi agar laporan terisi.");
  return `
    <div class="responsive-table">
      <table>
        <thead><tr><th>Tanggal</th><th>Nama materi</th><th>Jenis aktivitas</th><th>Skor</th><th>Waktu belajar</th><th>Status selesai</th><th>Catatan</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (row) => `<tr><td>${formatDate(row.date)}</td><td>${row.materialTitle || "-"}</td><td>${row.type}</td><td>${row.score || "-"}</td><td>${row.duration || 0} menit</td><td>${row.status}</td><td>${row.notes || "-"}</td></tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function getFilteredReportRows() {
  const material = document.getElementById("report-material")?.value || "Semua";
  const score = Number(document.getElementById("report-score")?.value || 0);
  const date = document.getElementById("report-date")?.value || "";
  return Store.state().activityHistory.filter((row) => {
    const matchesMaterial = material === "Semua" || row.materialId === material;
    const matchesScore = !score || Number(row.score || 0) >= score;
    const matchesDate = !date || row.date.slice(0, 10) === date;
    return matchesMaterial && matchesScore && matchesDate;
  });
}

function exportCSV() {
  const rows = getFilteredReportRows();
  const headers = ["Tanggal", "Nama materi", "Jenis aktivitas", "Skor", "Waktu belajar", "Status selesai", "Catatan"];
  const body = rows.map((row) => [
    formatDate(row.date),
    row.materialTitle || "",
    row.type || "",
    row.score || "",
    `${row.duration || 0} menit`,
    row.status || "",
    row.notes || "",
  ]);
  const csv = [headers, ...body].map((row) => row.map(csvCell).join(",")).join("\n");
  downloadText("learning-tools-laporan.csv", csv, "text/csv;charset=utf-8");
  toast("Laporan CSV berhasil diexport");
}

function csvCell(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function barChart(rows) {
  if (!rows.length) return emptyState("Belum ada nilai", "Selesaikan kuis pertama untuk melihat grafik.");
  return `
    <div class="bar-chart">
      ${rows
        .map(
          (row) => `<div class="bar-item"><span style="height:${Math.max(8, row.score)}%"></span><small>${row.score}</small></div>`,
        )
        .join("")}
    </div>
  `;
}

function heatmap() {
  const days = Array.from({ length: 28 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (27 - index));
    const iso = date.toISOString().slice(0, 10);
    const count = Store.state().activityHistory.filter((item) => item.date.slice(0, 10) === iso).length;
    return { iso, count };
  });
  return `<div class="heatmap">${days.map((day) => `<span class="heat-${Math.min(4, day.count)}" title="${day.iso}: ${day.count} aktivitas"></span>`).join("")}</div>`;
}

function imageOrFallback(src, title, variant = "") {
  const usable = src && !src.includes("PASTE_GOOGLE_DRIVE");
  if (!usable) return fallbackVisual(title, variant);
  return `
    <img src="${src}" alt="${title}" loading="lazy" onerror="this.classList.add('is-hidden'); this.nextElementSibling.classList.remove('is-hidden');" />
    <div class="image-error is-hidden">${fallbackVisual(title, variant)}<small>Gambar gagal dimuat. Pastikan izin Google Drive dapat diakses publik.</small></div>
  `;
}

function fallbackVisual(title, variant = "") {
  return `
    <div class="fallback-visual ${variant}">
      <span>${icon("image", "h-7 w-7")}</span>
      <strong>${title}</strong>
      <small>Google Drive placeholder</small>
    </div>
  `;
}

function feedbackHtml(result, material) {
  return `
    <div class="feedback ${result.correct ? "correct" : "wrong"}">
      <strong>${result.correct ? "Benar!" : "Belum tepat"}</strong>
      <p>${result.correct ? `XP +${result.xp}.` : `Jawaban benar: ${Array.isArray(result.answer) ? result.answer.join(" -> ") : result.answer}.`} ${result.explanation}</p>
      ${
        result.correct
          ? ""
          : `<a class="text-link" href="#/materi/${material.id}">Pelajari ulang dari infografis/video</a>`
      }
    </div>
  `;
}

function typeLabel(type) {
  const labels = {
    "multiple-choice": "Pilihan ganda",
    "fill-blank": "Isi bagian kosong",
    "true-false": "Benar / Salah",
    scenario: "Skenario",
    "drag-drop": "Seret dan lepas",
  };
  return labels[type] || "Soal";
}

function skeletonCards(count) {
  return Array.from({ length: count }, () => `<div class="skeleton-card"><span></span><b></b><p></p><p></p></div>`).join("");
}

function emptyState(title, body) {
  return `<div class="empty-state">${icon("inbox", "h-8 w-8")}<strong>${title}</strong><p>${body}</p></div>`;
}

function notFoundPage(title, href) {
  return `<section class="glass-card page-intro">${emptyState(title, "Kembali ke daftar untuk memilih item yang tersedia.")}<a href="${href}" class="primary-button compact">Kembali</a></section>`;
}

function toast(message, type = "success") {
  const root = document.getElementById("toast-root");
  const item = document.createElement("div");
  item.className = `toast ${type}`;
  item.innerHTML = `${icon(type === "error" ? "circle-alert" : type === "warning" ? "triangle-alert" : "check-circle", "h-4 w-4")} <span>${message}</span>`;
  root.appendChild(item);
  if (window.lucide) lucide.createIcons();
  window.setTimeout(() => item.remove(), 3200);
}

function downloadText(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function formatMinutes(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} jam ${m} menit` : `${m} menit`;
}

function formatDate(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function shuffle(values) {
  return values
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

window.addEventListener("DOMContentLoaded", () => App.init());
