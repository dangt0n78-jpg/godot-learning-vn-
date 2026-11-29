/* =========================================================
   Godot 2D Learning — Main Application Controller
   YouTube-inspired Drawer + Settings + Read -> Practice Flow
   Zero emojis anywhere
   ========================================================= */
(function (global) {
  "use strict";

  const ALL_LESSONS = [].concat(
    global.LESSONS_PART1 || [],
    global.LESSONS_PART2 || [],
    global.LESSONS_PART3 || []
  );
  const ALL_NODES = [].concat(global.NODES_2D || [], global.NODES_3D || []);

  const STORAGE_KEY = "godot_2d_learning_v3";

  const SVG_CHECK = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#3bf39f" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
  const SVG_CROSS = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ff6b6b" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const SVG_DOT = `<svg class="ui-svg" viewBox="0 0 24 24" width="12" height="12" fill="#7b84ad"><circle cx="12" cy="12" r="5"/></svg>`;

  const AppState = {
    view: "lesson",
    activeLessonId: ALL_LESSONS[0] ? ALL_LESSONS[0].id : "B01",
    lessonStage: "read", // 'read' | 'practice'
    labTab: "sim",       // 'sim' | 'code' | 'quiz'
    activeQuizIdx: 0,
    completedLessons: {},
    solvedChallenges: {},
    solvedQuizItems: {},
    expandedCourses: {},
    drawerOpen: false,
    settingsOpen: false,
    fontSize: 16,
    soundEnabled: true,
    selectedNodeName: "CharacterBody2D",
    nodeDimFilter: "ALL",
    nodeCatFilter: "ALL",
    nodeSearch: "",
    activePgSim: "scene_transform"
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applySettings() {
    document.documentElement.style.setProperty("--reader-size", `${AppState.fontSize}px`);
    document.documentElement.style.setProperty("--reader-code-size", `${Math.max(12, AppState.fontSize - 2)}px`);
    if (global.SoundFX) {
      global.SoundFX.enabled = Boolean(AppState.soundEnabled);
    }
  }

  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        AppState.completedLessons = parsed.completedLessons || {};
        AppState.solvedChallenges = parsed.solvedChallenges || {};
        AppState.solvedQuizItems = parsed.solvedQuizItems || {};
        if (parsed.activeLessonId && getLessonById(parsed.activeLessonId)) {
          AppState.activeLessonId = parsed.activeLessonId;
        }
        if ([14, 16, 18, 20].includes(Number(parsed.fontSize))) {
          AppState.fontSize = Number(parsed.fontSize);
        }
        if (typeof parsed.soundEnabled === "boolean") {
          AppState.soundEnabled = parsed.soundEnabled;
        }
      }
    } catch (e) {
      // Safe fallback
    }
  }

  function saveProgress() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedLessons: AppState.completedLessons,
        solvedChallenges: AppState.solvedChallenges,
        solvedQuizItems: AppState.solvedQuizItems,
        activeLessonId: AppState.activeLessonId,
        fontSize: AppState.fontSize,
        soundEnabled: AppState.soundEnabled
      }));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getLessonById(id) {
    return ALL_LESSONS.find(l => l.id === id) || ALL_LESSONS[0];
  }

  function getCourseById(id) {
    return (global.COURSES || []).find(c => c.id === id) || (global.COURSES || [])[0];
  }

  function isQuizSetComplete(lesson) {
    const qs = lesson.quizzes || [];
    if (!qs.length) return false;
    return qs.every((_, idx) => Boolean(AppState.solvedQuizItems[`${lesson.id}_${idx}`]));
  }

  function isPracticeFinished(lesson) {
    return Boolean(
      AppState.completedLessons[lesson.id] ||
      AppState.solvedChallenges[lesson.id] ||
      isQuizSetComplete(lesson)
    );
  }

  function toast(msg) {
    const c = document.getElementById("toast-container");
    if (!c) return;
    c.innerHTML = "";
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => { if (el.isConnected) el.remove(); }, 2500);
  }

  function updateHeaderStats() {
    const doneCount = Object.keys(AppState.completedLessons).filter(k => AppState.completedLessons[k]).length;
    const progEl = document.getElementById("lessons-progress-text");
    if (progEl) progEl.textContent = `${doneCount} / ${ALL_LESSONS.length} bài`;
  }

  // =========================================================
  // SLIDE-OUT COURSE DRAWER
  // =========================================================
  function setDrawerOpen(open) {
    AppState.drawerOpen = Boolean(open);
    const drawer = document.getElementById("course-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const toggleBtn = document.getElementById("drawer-toggle-btn");
    if (drawer) drawer.hidden = !AppState.drawerOpen;
    if (backdrop) backdrop.hidden = !AppState.drawerOpen;
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(AppState.drawerOpen));
    if (AppState.drawerOpen) renderDrawerContent();
  }

  function renderDrawerContent() {
    const container = document.getElementById("drawer-content");
    if (!container) return;
    const activeLesson = getLessonById(AppState.activeLessonId);

    const html = (global.COURSES || []).map(c => {
      const isOpen = AppState.expandedCourses[c.id] !== undefined ? AppState.expandedCourses[c.id] : (c.id === activeLesson.courseId);
      const cLessons = c.parts.flatMap(p => p.lessonIds);
      const cDone = cLessons.filter(id => AppState.completedLessons[id]).length;

      const partsHtml = c.parts.map(part => {
        const btns = part.lessonIds.map(id => {
          const l = getLessonById(id);
          const done = Boolean(AppState.completedLessons[l.id]);
          return `
            <button type="button" class="sidebar-lesson-btn ${l.id === activeLesson.id ? "active" : ""}" data-drawer-lesson="${l.id}">
              <span>${l.num}.</span>
              <span>${esc(l.title.split("—")[0].split(": ")[0].trim())}</span>
              ${done ? `<span class="done-dot">[Xong]</span>` : ""}
            </button>
          `;
        }).join("");
        return `<div class="sidebar-sub-label">${esc(part.title.replace("Khóa con: ", ""))}</div>${btns}`;
      }).join("");

      return `
        <div class="sidebar-course-group">
          <button type="button" class="sidebar-course-toggle" data-drawer-course="${c.id}">
            <span>${esc(c.title)}</span>
            <span style="color:var(--text-muted);font-size:11px;flex-shrink:0;">${cDone}/${cLessons.length} ${isOpen ? "[-]" : "[+]"}</span>
          </button>
          ${isOpen ? `<div class="sidebar-subcourse">${partsHtml}</div>` : ""}
        </div>
      `;
    }).join("");

    container.innerHTML = html;

    container.querySelectorAll("[data-drawer-course]").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.drawerCourse;
        const cur = AppState.expandedCourses[cid] !== undefined ? AppState.expandedCourses[cid] : (cid === activeLesson.courseId);
        AppState.expandedCourses[cid] = !cur;
        renderDrawerContent();
      };
    });

    container.querySelectorAll("[data-drawer-lesson]").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        setDrawerOpen(false);
        openLesson(btn.dataset.drawerLesson, "read");
      };
    });
  }

  // =========================================================
  // SETTINGS PANEL (FONT SIZE & SOUND)
  // =========================================================
  function setSettingsOpen(open) {
    AppState.settingsOpen = Boolean(open);
    const panel = document.getElementById("settings-panel");
    const btn = document.getElementById("settings-btn");
    if (panel) panel.hidden = !AppState.settingsOpen;
    if (btn) btn.setAttribute("aria-expanded", String(AppState.settingsOpen));
    if (AppState.settingsOpen) renderSettingsPanel();
  }

  function renderSettingsPanel() {
    const panel = document.getElementById("settings-panel");
    if (!panel) return;
    const presets = [[14, "Nhỏ"], [16, "Vừa"], [18, "Lớn"], [20, "Rất lớn"]];
    const presetBtns = presets.map(([sz, lbl]) => `
      <button type="button" class="font-preset-btn ${AppState.fontSize === sz ? "active" : ""}" data-font-size="${sz}">${lbl}</button>
    `).join("");

    panel.innerHTML = `
      <div class="settings-title">Cài Đặt Hiển Thị &amp; Âm Thanh</div>
      <div class="settings-group">
        <span class="settings-label">Cỡ chữ bài học &amp; code (${AppState.fontSize}px)</span>
        <div class="font-presets">${presetBtns}</div>
      </div>
      <div class="settings-group">
        <div class="settings-row">
          <span class="settings-label" style="margin:0;">Âm thanh hiệu ứng</span>
          <button type="button" class="btn btn-sm ${AppState.soundEnabled ? "btn-success" : ""}" id="settings-sound-btn">
            ${AppState.soundEnabled ? "Đang Bật" : "Đang Tắt"}
          </button>
        </div>
      </div>
      <div class="settings-group" style="margin-bottom:0;padding-top:10px;border-top:1px solid var(--border);">
        <div class="settings-row">
          <span class="settings-label" style="margin:0;">Tiến độ học tập</span>
          <button type="button" class="btn btn-sm" id="settings-reset-btn">Đặt lại</button>
        </div>
      </div>
    `;

    panel.onclick = (e) => e.stopPropagation();

    panel.querySelectorAll("[data-font-size]").forEach(b => {
      b.onclick = (e) => {
        e.stopPropagation();
        AppState.fontSize = Number(b.dataset.fontSize);
        applySettings();
        saveProgress();
        renderSettingsPanel();
        global.SoundFX.click();
      };
    });

    const sndBtn = document.getElementById("settings-sound-btn");
    if (sndBtn) {
      sndBtn.onclick = (e) => {
        e.stopPropagation();
        AppState.soundEnabled = !AppState.soundEnabled;
        applySettings();
        saveProgress();
        renderSettingsPanel();
        if (AppState.soundEnabled) global.SoundFX.click();
      };
    }

    const rstBtn = document.getElementById("settings-reset-btn");
    if (rstBtn) {
      rstBtn.onclick = () => {
        AppState.completedLessons = {};
        AppState.solvedChallenges = {};
        AppState.solvedQuizItems = {};
        saveProgress();
        updateHeaderStats();
        setSettingsOpen(false);
        if (AppState.view === "lesson") renderLessonView();
        toast("Đã đặt lại tiến độ học tập.");
      };
    }
  }

  // =========================================================
  // NAVIGATION & PROGRESS
  // =========================================================
  function switchView(viewName) {
    AppState.view = viewName;
    global.SimulatorHost.unmount();

    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".app-view").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });

    if (viewName === "lesson") renderLessonView();
    else if (viewName === "nodes") renderNodesEncyclopedia();
    else if (viewName === "playground") renderPlayground();
    else if (viewName === "bugs") renderBugGuide();
  }

  function openLesson(lessonId, stage = "read", initialLabTab = "sim") {
    const prevId = AppState.activeLessonId;
    AppState.activeLessonId = lessonId;
    AppState.lessonStage = stage;
    if (initialLabTab) AppState.labTab = initialLabTab;
    if (prevId !== lessonId) AppState.activeQuizIdx = 0;
    const lesson = getLessonById(lessonId);
    AppState.expandedCourses[lesson.courseId] = true;
    saveProgress();
    switchView("lesson");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markLessonComplete(lessonId) {
    const lesson = getLessonById(lessonId);
    const firstTime = !AppState.completedLessons[lessonId];
    AppState.completedLessons[lessonId] = true;
    if (firstTime) {
      global.SoundFX.success();
      toast(`Đã hoàn thành Bài ${lesson.num}: ${lesson.title}`);
    }
    saveProgress();
    updateHeaderStats();
  }

  // =========================================================
  // VIEW 1: LESSON READER -> PRACTICE FLOW
  // =========================================================
  function renderLessonView() {
    global.SimulatorHost.unmount();
    if (AppState.lessonStage === "practice") {
      renderPracticeStage();
    } else {
      renderReadStage();
    }
  }

  function renderReadStage() {
    const root = document.getElementById("view-lesson");
    const lesson = getLessonById(AppState.activeLessonId);
    const course = getCourseById(lesson.courseId);
    const idx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
    const prevLesson = idx > 0 ? ALL_LESSONS[idx - 1] : null;
    const isDone = Boolean(AppState.completedLessons[lesson.id]);

    const treeHtml = (lesson.sceneTree || []).map(row => {
      const pad = "&nbsp;&nbsp;&nbsp;".repeat(row.indent);
      return `
        <div class="tree-row">
          <span>${pad}${row.indent > 0 ? "└─ " : ""}<strong>${esc(row.name)}</strong></span>
          <span class="tree-tag">${esc(row.type)}</span>
          <span style="color:var(--text-muted);font-size:0.9em;">— ${esc(row.note)}</span>
        </div>
      `;
    }).join("");

    const sectionsHtml = (lesson.sections || []).map((sec, sIdx) => {
      const codeHtml = sec.code ? `
        <div class="code-block"><button type="button" class="copy-code-btn" data-copy-idx="${sIdx}">Sao chép</button>${esc(sec.code)}</div>
      ` : "";
      return `
        <div class="theory-section">
          <h3>${esc(sec.heading)}</h3>
          ${sec.bodyHtml}
          ${codeHtml}
        </div>
      `;
    }).join("");

    root.innerHTML = `
      <article class="lesson-reader">
        <div class="lesson-topbar-actions">
          <button type="button" class="btn btn-sm" id="open-drawer-inline-btn">Mở danh mục khóa học</button>
          <button type="button" class="btn btn-sm btn-primary" id="top-go-practice-btn">Đi thẳng tới Thực hành</button>
        </div>

        <div class="lesson-header-meta">
          <span class="badge ${course.levelClass}">${esc(course.title)}</span>
          <span class="badge badge-2d">${esc(lesson.partTitle)}</span>
          ${isDone ? `<span class="badge badge-done">Đã hoàn thành</span>` : `<span class="badge badge-intermediate">Bài ${lesson.num} / ${ALL_LESSONS.length}</span>`}
        </div>

        <h1 class="lesson-title">Bài ${lesson.num}: ${esc(lesson.title)}</h1>
        <p class="lesson-subtitle">${esc(lesson.subtitle)}</p>

        <div class="what-learning-box">
          <div><strong>Mục tiêu bài học:</strong> ${esc(lesson.whatYouLearn)}</div>
          <div><strong>Ứng dụng thực tế:</strong> ${esc(lesson.whyItMatters)}</div>
        </div>

        <div class="theory-section">
          <h3>Cấu trúc Scene Tree mẫu trong Godot</h3>
          <div class="scene-tree-box">${treeHtml}</div>
        </div>

        ${sectionsHtml}

        <div class="bug-callout">
          <strong>Cảnh báo lỗi thường gặp: ${esc(lesson.commonBug.title)}</strong>
          <div>${esc(lesson.commonBug.detail)}</div>
        </div>

        <div class="reader-bottom-cta">
          <button type="button" class="btn" id="read-prev-btn" ${prevLesson ? "" : "disabled"}>
            &lt; ${prevLesson ? `Bài ${prevLesson.num}` : "Bài đầu"}
          </button>
          <button type="button" class="btn btn-lg btn-primary" id="bottom-go-practice-btn">
            Sang phần Thực hành &gt;
          </button>
        </div>
      </article>
    `;

    document.getElementById("open-drawer-inline-btn").onclick = () => setDrawerOpen(true);
    const goPractice = () => {
      global.SoundFX.click();
      AppState.lessonStage = "practice";
      renderLessonView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.getElementById("top-go-practice-btn").onclick = goPractice;
    document.getElementById("bottom-go-practice-btn").onclick = goPractice;
    document.getElementById("read-prev-btn").onclick = () => { if (prevLesson) openLesson(prevLesson.id, "read"); };

    root.querySelectorAll("[data-copy-idx]").forEach(btn => {
      btn.onclick = () => {
        const s = lesson.sections[Number(btn.dataset.copyIdx)];
        if (s && s.code && navigator.clipboard) {
          navigator.clipboard.writeText(s.code).catch(() => {});
          toast("Đã sao chép code mẫu.");
        }
      };
    });
  }

  function renderPracticeStage() {
    const root = document.getElementById("view-lesson");
    const lesson = getLessonById(AppState.activeLessonId);
    const course = getCourseById(lesson.courseId);
    const idx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
    const nextLesson = idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null;
    const quizzes = lesson.quizzes || [];
    const quizDoneCount = quizzes.filter((_, qIdx) => AppState.solvedQuizItems[`${lesson.id}_${qIdx}`]).length;
    const finished = isPracticeFinished(lesson);

    root.innerHTML = `
      <section class="lesson-practice-wrap">
        <div class="practice-header-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="back-to-read-btn">&lt; Quay lại Lý thuyết</button>
            <span class="badge ${course.levelClass}">${esc(course.title)}</span>
            <strong style="font-size:15px;">Bài ${lesson.num}: ${esc(lesson.title)}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="practice-drawer-btn">Đổi khóa / bài học</button>
            <button type="button" class="btn btn-sm ${finished ? "btn-success" : "btn-gold"}" id="practice-complete-btn">
              ${finished ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}
            </button>
          </div>
        </div>

        <div class="lab-tabs">
          <button type="button" class="lab-tab-btn ${AppState.labTab === "sim" ? "active" : ""}" data-lab-tab="sim">
            Mô phỏng Trực quan
          </button>
          <button type="button" class="lab-tab-btn ${AppState.labTab === "code" ? "active" : ""}" data-lab-tab="code">
            Chạy Code &amp; Kiểm Tra ${AppState.solvedChallenges[lesson.id] ? "[Đạt]" : ""}
          </button>
          <button type="button" class="lab-tab-btn ${AppState.labTab === "quiz" ? "active" : ""}" data-lab-tab="quiz">
            Trắc nghiệm (${quizDoneCount}/${quizzes.length})
          </button>
        </div>

        <div id="lesson-lab-body"></div>

        <div id="next-lesson-slot">
          ${renderNextLessonBannerHtml(lesson, nextLesson, finished)}
        </div>
      </section>
    `;

    document.getElementById("back-to-read-btn").onclick = () => {
      global.SoundFX.click();
      AppState.lessonStage = "read";
      renderLessonView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.getElementById("practice-drawer-btn").onclick = () => setDrawerOpen(true);
    document.getElementById("practice-complete-btn").onclick = () => {
      markLessonComplete(lesson.id);
      renderPracticeStage();
    };

    root.querySelectorAll("[data-lab-tab]").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        AppState.labTab = btn.dataset.labTab;
        renderPracticeStage();
      };
    });

    wireNextLessonButton(nextLesson);
    renderLessonLabBody(lesson, nextLesson);
  }

  function renderNextLessonBannerHtml(lesson, nextLesson, finished) {
    if (!finished) return "";
    if (!nextLesson) {
      return `
        <div class="next-lesson-banner">
          <div>
            <strong>Chúc mừng! Bạn đã hoàn thành bài học cuối cùng của lộ trình Godot 2D!</strong>
            <div style="font-size:13px;color:var(--text-muted);margin-top:3px;">Bạn có thể mở Danh mục khóa học bất kỳ lúc nào để ôn tập hoặc khám phá Từ Điển Node.</div>
          </div>
          <button type="button" class="btn btn-primary" id="practice-open-drawer-end">Mở Danh mục khóa học</button>
        </div>
      `;
    }
    return `
      <div class="next-lesson-banner">
        <div>
          <strong>Bạn đã hoàn thành Bài ${lesson.num}!</strong>
          <div style="font-size:13px;color:var(--text-muted);margin-top:3px;">Tiếp theo: Bài ${nextLesson.num} — ${esc(nextLesson.title)}</div>
        </div>
        <button type="button" class="btn btn-lg btn-success" id="practice-next-lesson-btn">
          Chuyển sang bài học tiếp theo &gt;
        </button>
      </div>
    `;
  }

  function wireNextLessonButton(nextLesson) {
    const nextBtn = document.getElementById("practice-next-lesson-btn");
    if (nextBtn && nextLesson) {
      nextBtn.onclick = () => {
        global.SoundFX.click();
        openLesson(nextLesson.id, "read");
      };
    }
    const endBtn = document.getElementById("practice-open-drawer-end");
    if (endBtn) endBtn.onclick = () => setDrawerOpen(true);
  }

  function refreshNextLessonSlot(lesson, nextLesson) {
    const slot = document.getElementById("next-lesson-slot");
    if (slot) {
      slot.innerHTML = renderNextLessonBannerHtml(lesson, nextLesson, isPracticeFinished(lesson));
      wireNextLessonButton(nextLesson);
    }
    const compBtn = document.getElementById("practice-complete-btn");
    if (compBtn && isPracticeFinished(lesson)) {
      compBtn.className = "btn btn-sm btn-success";
      compBtn.textContent = "Đã hoàn thành";
    }
  }

  function renderLessonLabBody(lesson, nextLesson) {
    const body = document.getElementById("lesson-lab-body");
    if (!body) return;
    global.SimulatorHost.unmount();

    if (AppState.labTab === "sim") {
      global.SimulatorHost.mount(body, lesson.simulatorId);
      return;
    }

    if (AppState.labTab === "code") {
      const ch = lesson.challenge;
      const initialChecksHtml = (ch.tests || []).map(t => `
        <div class="check-row idle">${SVG_DOT}<span>${esc(t.label)}</span></div>
      `).join("");

      body.innerHTML = `
        <div class="challenge-goal">
          <strong>Yêu cầu bài thực hành GDScript 4:</strong><br/>
          ${ch.prompt}
        </div>
        <div id="gd-ide-mount"></div>
        <div class="editor-actions">
          <button type="button" class="btn btn-success" id="run-gdscript-btn">Chạy Code &amp; Kiểm Tra</button>
          <button type="button" class="btn btn-sm" id="hint-gdscript-btn">Gợi ý (Hint)</button>
          <button type="button" class="btn btn-sm" id="solution-gdscript-btn">Xem đáp án</button>
          <button type="button" class="btn btn-sm" id="reset-gdscript-btn">Đặt lại</button>
        </div>
        <div id="hint-box" class="tip-callout" style="display:none;margin-top:10px;">
          <strong>Gợi ý thực hiện:</strong>
          <div style="margin-top:4px;">${esc(ch.hint)}</div>
        </div>

        <div class="gdquest-practice-grid">
          <div class="gdquest-boy-frame">
            <div class="gdquest-boy-screen">
              <canvas id="challenge-stage-canvas"></canvas>
            </div>
            <div class="gdquest-boy-label">GODOT PRACTICE STAGE</div>
          </div>
          <div class="gdquest-right-stack">
            <div class="gdquest-box">
              <div class="gdquest-box-title">Checks (Điều kiện đạt)</div>
              <div class="checks-list" id="gdscript-checks">${initialChecksHtml}</div>
            </div>
            <div class="gdquest-box">
              <div class="gdquest-box-title">Output Console</div>
              <div class="output-console" id="gdscript-console">
                <span style="color:var(--text-muted)">Nhấn "Chạy Code &amp; Kiểm Tra" để kiểm thử script của bạn.</span>
              </div>
            </div>
          </div>
        </div>
      `;

      const ideMount = document.getElementById("gd-ide-mount");
      const editor = global.GodotCodeEditor.createEditor(ideMount, ch.starterCode);
      const stageCanvas = document.getElementById("challenge-stage-canvas");
      const consoleBox = document.getElementById("gdscript-console");
      const checksBox = document.getElementById("gdscript-checks");
      global.GDScriptRunner.renderChallengeStage(stageCanvas, null);

      document.getElementById("hint-gdscript-btn").onclick = () => {
        const hb = document.getElementById("hint-box");
        hb.style.display = hb.style.display === "none" ? "block" : "none";
      };
      document.getElementById("solution-gdscript-btn").onclick = () => {
        editor.setValue(ch.solution);
        toast("Đã điền đáp án mẫu. Nhấn Chạy Code & Kiểm Tra để kiểm thử.");
      };
      document.getElementById("reset-gdscript-btn").onclick = () => {
        editor.setValue(ch.starterCode);
        global.GDScriptRunner.renderChallengeStage(stageCanvas, null);
        checksBox.innerHTML = initialChecksHtml;
        consoleBox.innerHTML = `<span style="color:var(--text-muted)">Đã đặt lại code ban đầu.</span>`;
      };

      document.getElementById("run-gdscript-btn").onclick = () => {
        global.SoundFX.run();
        const evalRes = global.GDScriptRunner.evaluateChallenge(editor.getValue(), ch);
        if (!evalRes.ok) {
          global.SoundFX.error();
          consoleBox.innerHTML = `<div style="color:var(--gd-coral)">Lỗi cú pháp / thực thi:\n${esc(evalRes.error)}</div>`;
          checksBox.innerHTML = (ch.tests || []).map(t => `<div class="check-row fail">${SVG_CROSS}<span>${esc(t.label)}</span></div>`).join("");
          global.GDScriptRunner.renderChallengeStage(stageCanvas, null);
          return;
        }

        global.GDScriptRunner.renderChallengeStage(stageCanvas, evalRes.result);
        checksBox.innerHTML = evalRes.checks.map(c => `
          <div class="check-row ${c.passed ? "pass" : "fail"}">${c.passed ? SVG_CHECK : SVG_CROSS}<span>${esc(c.label)}</span></div>
        `).join("");

        const logsText = evalRes.result.logs.length > 0
          ? evalRes.result.logs.map(esc).join("\n")
          : "(Không có lệnh print() nào chạy)";
        if (evalRes.allPassed) {
          consoleBox.innerHTML = `<div style="color:#eef2ff">${logsText}</div><div style="color:var(--gd-mint);font-weight:800;margin-top:6px;">Hoàn hảo! Tất cả điều kiện kiểm tra đã đạt.</div>`;
          AppState.solvedChallenges[lesson.id] = true;
          markLessonComplete(lesson.id);
          const codeTabBtn = document.querySelector(`[data-lab-tab="code"]`);
          if (codeTabBtn) codeTabBtn.textContent = "Chạy Code & Kiểm Tra [Đạt]";
          refreshNextLessonSlot(lesson, nextLesson);
        } else {
          global.SoundFX.error();
          consoleBox.innerHTML = `<div style="color:#eef2ff">${logsText}</div><div style="color:var(--gd-gold);margin-top:6px;">Một số điều kiện chưa đạt, hãy xem mục Checks bên trên.</div>`;
        }
      };
      return;
    }

    if (AppState.labTab === "quiz") {
      const quizzes = lesson.quizzes || [];
      if (!quizzes.length) return;
      const qIdx = Math.min(AppState.activeQuizIdx, quizzes.length - 1);
      const q = quizzes[qIdx];

      const dotsHtml = quizzes.map((_, i) => {
        const solved = Boolean(AppState.solvedQuizItems[`${lesson.id}_${i}`]);
        return `<button type="button" class="quiz-dot-btn ${i === qIdx ? "active" : ""} ${solved ? "solved" : ""}" data-q-idx="${i}">
          Câu ${i + 1}${solved ? " [Đạt]" : ""}
        </button>`;
      }).join("");

      const optsHtml = q.options.map((op, i) => `
        <button type="button" class="quiz-opt" data-q-opt="${i}">
          <strong>${String.fromCharCode(65 + i)}.</strong> ${esc(op)}
        </button>
      `).join("");

      body.innerHTML = `
        <div class="quiz-box">
          <div class="quiz-header-bar">
            <div class="quiz-dots">${dotsHtml}</div>
            <span style="font-size:12.5px;color:var(--text-muted);font-weight:700;">Câu ${qIdx + 1} / ${quizzes.length}</span>
          </div>
          <div class="quiz-q">${esc(q.question)}</div>
          <div class="quiz-options">${optsHtml}</div>
          <div class="quiz-feedback" id="quiz-feedback"></div>
          <div style="display:flex;justify-content:space-between;margin-top:14px;">
            <button type="button" class="btn btn-sm" id="quiz-prev-btn" ${qIdx === 0 ? "disabled" : ""}>&lt; Câu trước</button>
            <button type="button" class="btn btn-sm btn-primary" id="quiz-next-btn" ${qIdx >= quizzes.length - 1 ? "disabled" : ""}>Câu tiếp &gt;</button>
          </div>
        </div>
      `;

      body.querySelectorAll("[data-q-idx]").forEach(b => {
        b.onclick = () => { AppState.activeQuizIdx = Number(b.dataset.qIdx); renderLessonLabBody(lesson, nextLesson); };
      });
      document.getElementById("quiz-prev-btn").onclick = () => { if (qIdx > 0) { AppState.activeQuizIdx = qIdx - 1; renderLessonLabBody(lesson, nextLesson); } };
      document.getElementById("quiz-next-btn").onclick = () => { if (qIdx < quizzes.length - 1) { AppState.activeQuizIdx = qIdx + 1; renderLessonLabBody(lesson, nextLesson); } };

      body.querySelectorAll("[data-q-opt]").forEach(btn => {
        btn.onclick = () => {
          const picked = Number(btn.dataset.qOpt);
          const fb = document.getElementById("quiz-feedback");
          body.querySelectorAll(".quiz-opt").forEach((b, bIdx) => {
            b.classList.remove("correct", "wrong");
            if (bIdx === q.correctIndex) b.classList.add("correct");
            else if (bIdx === picked) b.classList.add("wrong");
          });
          fb.classList.add("show");
          if (picked === q.correctIndex) {
            fb.className = "quiz-feedback show ok";
            fb.innerHTML = `<strong>Chính xác!</strong><br/>${esc(q.explanation)}`;
            AppState.solvedQuizItems[`${lesson.id}_${qIdx}`] = true;
            saveProgress();
            const qTabBtn = document.querySelector(`[data-lab-tab="quiz"]`);
            const doneNow = quizzes.filter((_, i) => AppState.solvedQuizItems[`${lesson.id}_${i}`]).length;
            if (qTabBtn) qTabBtn.textContent = `Trắc nghiệm (${doneNow}/${quizzes.length})`;
            const dotBtn = body.querySelector(`[data-q-idx="${qIdx}"]`);
            if (dotBtn) { dotBtn.classList.add("solved"); dotBtn.textContent = `Câu ${qIdx + 1} [Đạt]`; }
            if (isQuizSetComplete(lesson)) {
              markLessonComplete(lesson.id);
              refreshNextLessonSlot(lesson, nextLesson);
            }
            global.SoundFX.success();
          } else {
            fb.className = "quiz-feedback show bad";
            fb.innerHTML = `<strong>Chưa đúng!</strong><br/>${esc(q.explanation)}`;
            global.SoundFX.error();
          }
        };
      });
    }
  }

  // =========================================================
  // VIEW 2: NODE2D & NODE3D ENCYCLOPEDIA
  // =========================================================
  function renderNodesEncyclopedia() {
    const root = document.getElementById("view-nodes");
    const categories = ["ALL"].concat(Array.from(new Set(ALL_NODES.map(n => n.category))));

    const dimChips = [
      ["ALL", `Tất cả (${ALL_NODES.length})`],
      ["2D", `Node2D (${ALL_NODES.filter(n => n.dim === "2D").length})`],
      ["3D", `Node3D (${ALL_NODES.filter(n => n.dim === "3D").length})`],
      ["Companion", `Hỗ trợ (${ALL_NODES.filter(n => n.dim === "Companion").length})`]
    ].map(([val, lbl]) => `
      <button type="button" class="chip-btn ${AppState.nodeDimFilter === val ? "active" : ""}" data-dim="${val}">${lbl}</button>
    `).join("");

    const catChips = categories.map(cat => `
      <button type="button" class="chip-btn ${AppState.nodeCatFilter === cat ? "active" : ""}" data-cat="${esc(cat)}">${cat === "ALL" ? "Mọi nhóm" : esc(cat)}</button>
    `).join("");

    if (!document.getElementById("nodes-split-host")) {
      root.innerHTML = `
        <div class="nodes-toolbar">
          <input type="search" id="node-search-input" class="search-input" placeholder="Tìm tên Node (VD: CharacterBody2D, TileMapLayer, SpringArm3D, RayCast3D...)" value="${esc(AppState.nodeSearch)}" />
          <div class="filter-chips" id="node-dim-chips">${dimChips}</div>
          <div class="filter-chips" id="node-cat-chips" style="width:100%">${catChips}</div>
        </div>
        <div class="nodes-split" id="nodes-split-host"></div>
      `;

      const sInp = document.getElementById("node-search-input");
      sInp.oninput = () => {
        AppState.nodeSearch = sInp.value;
        renderNodesBody();
      };
    } else {
      const dimHost = document.getElementById("node-dim-chips");
      const catHost = document.getElementById("node-cat-chips");
      if (dimHost) dimHost.innerHTML = dimChips;
      if (catHost) catHost.innerHTML = catChips;
    }

    root.querySelectorAll("[data-dim]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.nodeDimFilter = b.dataset.dim; renderNodesEncyclopedia(); };
    });
    root.querySelectorAll("[data-cat]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.nodeCatFilter = b.dataset.cat; renderNodesEncyclopedia(); };
    });

    renderNodesBody();
  }

  function renderNodesBody() {
    const splitHost = document.getElementById("nodes-split-host");
    if (!splitHost) return;

    const filtered = ALL_NODES.filter(n => {
      if (AppState.nodeDimFilter !== "ALL" && n.dim !== AppState.nodeDimFilter) return false;
      if (AppState.nodeCatFilter !== "ALL" && n.category !== AppState.nodeCatFilter) return false;
      if (AppState.nodeSearch.trim()) {
        const q = AppState.nodeSearch.toLowerCase();
        return n.name.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q) || n.whenToUse.toLowerCase().includes(q);
      }
      return true;
    });

    let selected = ALL_NODES.find(n => n.name === AppState.selectedNodeName) || filtered[0] || ALL_NODES[0];
    if (filtered.length > 0 && !filtered.some(n => n.name === selected.name)) {
      selected = filtered[0];
      AppState.selectedNodeName = selected.name;
    }

    const cardsHtml = filtered.length ? filtered.map(n => {
      const typeCls = n.dim === "3D" ? "type-3d" : (n.dim === "Companion" ? "type-companion" : "type-2d");
      const badgeCls = n.dim === "3D" ? "badge-3d" : (n.dim === "Companion" ? "badge-beginner" : "badge-2d");
      return `
        <button type="button" class="node-card ${n.name === selected.name ? "selected" : ""}" data-select-node="${esc(n.name)}">
          <div class="node-card-top">
            <span class="node-name ${typeCls}">${esc(n.name)}</span>
            <span class="badge ${badgeCls}">${esc(n.dim)}</span>
          </div>
          <div class="node-summary">${esc(n.summary)}</div>
        </button>
      `;
    }).join("") : `<div class="tip-callout">Không tìm thấy Node nào khớp từ khóa "${esc(AppState.nodeSearch)}".</div>`;

    const inheritHtml = selected.inherits.map((cls, i) =>
      `<span class="inherit-pill">${esc(cls)}</span>${i < selected.inherits.length - 1 ? "<span>&gt;</span>" : ""}`
    ).join("");

    const propsRows = (selected.props || []).map(([p, t, d]) => `
      <tr><td><code>${esc(p)}</code></td><td>${esc(t)}</td><td>${esc(d)}</td></tr>
    `).join("");

    splitHost.innerHTML = `
      <div class="nodes-list-grid">${cardsHtml}</div>

      <aside class="node-detail-pane">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <h2 style="margin:0;font-family:var(--font-mono);color:${selected.dim === "3D" ? "var(--node-3d)" : (selected.dim === "Companion" ? "var(--node-ui)" : "var(--node-2d)")}">
            [${esc(selected.dim)}] ${esc(selected.name)}
          </h2>
          <button type="button" class="btn btn-sm btn-primary" id="try-node-sim-btn">Thử trực quan trong Lab</button>
        </div>
        <div class="inherit-chain">${inheritHtml}</div>
        <p>${esc(selected.summary)}</p>

        <div class="tip-callout">
          <strong>Dùng khi nào?</strong>
          <div>${esc(selected.whenToUse)}</div>
        </div>

        <div class="bug-callout">
          <strong>Lưu ý &amp; Lỗi hay gặp (Godot 4):</strong>
          <div>${esc(selected.pitfall)}</div>
        </div>

        ${selected.props && selected.props.length ? `
          <h4 style="margin:12px 0 6px;color:var(--gd-gold);">Thuộc tính Inspector quan trọng</h4>
          <table class="prop-table">
            <thead><tr><th>Thuộc tính</th><th>Kiểu</th><th>Ý nghĩa</th></tr></thead>
            <tbody>${propsRows}</tbody>
          </table>
        ` : ""}

        ${selected.signals && selected.signals.length ? `
          <p style="font-size:0.9em;"><strong>Signals chính:</strong> ${selected.signals.map(s => `<code class="inline">${esc(s)}</code>`).join(" ")}</p>
        ` : ""}
        ${selected.methods && selected.methods.length ? `
          <p style="font-size:0.9em;"><strong>Methods hay dùng:</strong> ${selected.methods.map(m => `<code class="inline">${esc(m)}</code>`).join(" ")}</p>
        ` : ""}

        <h4 style="margin:12px 0 6px;color:var(--gd-gold);">Code GDScript 4 mẫu</h4>
        <div class="code-block"><button type="button" class="copy-code-btn" id="copy-node-code">Sao chép</button>${esc(selected.code)}</div>
      </aside>
    `;

    splitHost.querySelectorAll("[data-select-node]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.selectedNodeName = b.dataset.selectNode; renderNodesBody(); };
    });

    const tryBtn = document.getElementById("try-node-sim-btn");
    if (tryBtn) {
      tryBtn.onclick = () => {
        AppState.activePgSim = selected.simId || "scene_transform";
        switchView("playground");
      };
    }
    const copyNodeBtn = document.getElementById("copy-node-code");
    if (copyNodeBtn && navigator.clipboard) {
      copyNodeBtn.onclick = () => {
        navigator.clipboard.writeText(selected.code).catch(() => {});
        toast(`Đã sao chép code mẫu cho ${selected.name}.`);
      };
    }
  }

  // =========================================================
  // VIEW 3: PLAYGROUND & VIEW 4: BUG GUIDE
  // =========================================================
  function renderPlayground() {
    const root = document.getElementById("view-playground");
    const menuHtml = (global.SIM_CATALOG || []).map(s => `
      <button type="button" class="pg-btn ${AppState.activePgSim === s.id ? "active" : ""}" data-pg-sim="${s.id}">
        <strong>${esc(s.title)}</strong>
        <small>${esc(s.desc)}</small>
      </button>
    `).join("");

    root.innerHTML = `
      <div class="playground-grid">
        <aside class="playground-menu">${menuHtml}</aside>
        <div id="pg-sim-host"></div>
      </div>
    `;

    root.querySelectorAll("[data-pg-sim]").forEach(b => {
      b.onclick = () => {
        global.SoundFX.click();
        AppState.activePgSim = b.dataset.pgSim;
        renderPlayground();
      };
    });

    global.SimulatorHost.mount(document.getElementById("pg-sim-host"), AppState.activePgSim);
  }

  function renderBugGuide() {
    const root = document.getElementById("view-bugs");
    const cards = (global.BUG_GUIDE || []).map(b => `
      <article class="bug-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <h3>${esc(b.title)}</h3>
          <span class="badge badge-advanced">${esc(b.tag)}</span>
        </div>
        <p style="color:var(--text-muted);margin:0;">${esc(b.explain)}</p>
        <div class="bug-diff">
          <div class="diff-bad"><strong style="color:#ff9e9e;">[Sai] Cách viết gây lỗi:</strong>\n${esc(b.bad)}</div>
          <div class="diff-good"><strong style="color:#7dffbe;">[Đúng] Cách viết chuẩn Godot 4:</strong>\n${esc(b.good)}</div>
        </div>
      </article>
    `).join("");

    root.innerHTML = `
      <div class="tip-callout" style="margin-top:0;">
        <strong>Nguyên tắc tránh lỗi phổ biến trong Godot 4:</strong>
        <div>Đọc kỹ 8 trường hợp hay mắc sai lầm nhất dưới đây để viết code ổn định ngay từ đầu.</div>
      </div>
      <div class="bugs-grid">${cards}</div>
    `;
  }

  // =========================================================
  // BOOTSTRAP
  // =========================================================
  function init() {
    loadProgress();
    applySettings();
    updateHeaderStats();

    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        setSettingsOpen(false);
        setDrawerOpen(false);
        switchView(btn.dataset.view);
      };
    });

    const homeBtn = document.getElementById("brand-home-btn");
    if (homeBtn) homeBtn.onclick = () => { setDrawerOpen(false); setSettingsOpen(false); switchView("lesson"); };

    const drawerToggle = document.getElementById("drawer-toggle-btn");
    if (drawerToggle) drawerToggle.onclick = () => { setSettingsOpen(false); setDrawerOpen(!AppState.drawerOpen); };
    const drawerClose = document.getElementById("drawer-close-btn");
    if (drawerClose) drawerClose.onclick = () => setDrawerOpen(false);
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    if (drawerBackdrop) drawerBackdrop.onclick = () => setDrawerOpen(false);

    const settingsBtn = document.getElementById("settings-btn");
    if (settingsBtn) {
      settingsBtn.onclick = (e) => {
        e.stopPropagation();
        setDrawerOpen(false);
        setSettingsOpen(!AppState.settingsOpen);
      };
    }

    document.addEventListener("click", (e) => {
      const panel = document.getElementById("settings-panel");
      const anchor = document.querySelector(".settings-anchor");
      if (AppState.settingsOpen && panel && anchor && !anchor.contains(e.target)) {
        setSettingsOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (AppState.drawerOpen) setDrawerOpen(false);
        if (AppState.settingsOpen) setSettingsOpen(false);
      }
    });

    switchView("lesson");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.GodotQuestApp = {
    AppState, ALL_LESSONS, ALL_NODES,
    switchView, openLesson, setDrawerOpen, setSettingsOpen
  };
})(window);
