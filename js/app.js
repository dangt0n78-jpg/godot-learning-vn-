/* =========================================================
   Godot 2D Learning — Main Application Controller
   - Godot 4 Theme + Full-Web Layout + YouTube-clean Topbar & Drawer
   - 2-Part Curriculum (Part 1: Coding & Game Feel | Part 2: Non-Code Godot Editor)
   - Multi-Exercise Code Stepper + Topic Visual Stage + Strict Completion Gate
   - Preserves existing user progress & shows right-side update notice until completed
   ========================================================= */
(function (global) {
  "use strict";

  const ALL_LESSONS = [].concat(
    global.LESSONS_PART1 || [],
    global.LESSONS_PART2 || [],
    global.LESSONS_PART3 || [],
    global.LESSONS_FEEL || [],
    global.LESSONS_EDITOR || []
  );
  const ALL_NODES = [].concat(global.NODES_2D || [], global.NODES_3D || []);

  const STORAGE_KEY = "godot_2d_learning_v3";

  const SVG_CHECK = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#42ffc2" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
  const SVG_CROSS = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ff7085" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const SVG_DOT = `<svg class="ui-svg" viewBox="0 0 24 24" width="12" height="12" fill="#7f8b9c"><circle cx="12" cy="12" r="5"/></svg>`;

  const NEWLY_ADDED_IDS = new Set([
    "B35", "B36", "B37", "B38",
    "E01", "E02", "E03", "E04", "E05", "E06", "E07", "E08", "E09", "E10", "E11", "E12"
  ]);

  const AppState = {
    view: "lesson",
    activeLessonId: ALL_LESSONS[0] ? ALL_LESSONS[0].id : "B01",
    lessonStage: "read",     // 'read' | 'practice'
    labTab: "sim",           // 'sim' | 'code' | 'quiz'
    activeChallengeIdx: 0,
    activeQuizIdx: 0,
    completedLessons: {},    // Preserved across updates
    solvedChallenges: {},    // Legacy single-challenge flags
    solvedChallengeItems: {},// Granular per-exercise completion: `${lessonId}_${idx}`
    solvedQuizItems: {},     // `${lessonId}_${idx}`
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

  function highlightCodeHtml(code) {
    if (global.GodotCodeEditor && global.GodotCodeEditor.highlightStaticBlock) {
      return global.GodotCodeEditor.highlightStaticBlock(code);
    }
    return esc(code);
  }

  // Authentic Godot 4 Node Type SVG Icons for Scene Dock
  function renderGodotNodeIcon(type) {
    const t = String(type || "Node");
    const isUI = /Control|Container|Panel|Margin|Center|VBox|HBox|Grid|Button|Label|ProgressBar|Theme|StyleBox/.test(t);
    const is3D = /3D$/.test(t);
    const is2D = !isUI && !is3D && (/2D$|Sprite|TileMap|Parallax|Modulate|Occluder|Particle|Camera|AudioStreamPlayer2D|RayCast|ShapeCast|Path|Navigation|BackBuffer|MultiMesh|VisibleOnScreen/.test(t));
    const color = isUI ? "#8eef97" : (is3D ? "#fc7f7f" : (is2D ? "#8da5f3" : "#e0e5eb"));

    let pathSvg = `<circle cx="8" cy="8" r="5" fill="none" stroke="${color}" stroke-width="1.8"/>`;
    if (t.includes("Sprite") || t === "Texture2D") {
      pathSvg = `<rect x="2.2" y="2.5" width="11.6" height="11" rx="2" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="5.7" cy="6.6" r="1.2" fill="${color}"/><circle cx="10.3" cy="6.6" r="1.2" fill="${color}"/><path d="M5 10.2h6" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (t.includes("CharacterBody")) {
      pathSvg = `<circle cx="8" cy="4" r="2.2" fill="${color}"/><path d="M4.5 14v-3.8c0-1.5 1.5-2.6 3.5-2.6s3.5 1.1 3.5 2.6V14" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
    } else if (t.includes("Collision") || t.includes("Area2D") || t.includes("Occluder")) {
      pathSvg = `<polygon points="8,2 14,5.5 14,11 8,14.2 2,11 2,5.5" fill="none" stroke="${color}" stroke-width="1.6" ${t.includes("Area") ? 'stroke-dasharray="2.2 1.5"' : ""}/>`;
    } else if (t.includes("StaticBody") || t.includes("AnimatableBody") || t.includes("RigidBody")) {
      pathSvg = `<rect x="2.5" y="2.5" width="11" height="11" rx="1.8" fill="rgba(141,165,243,0.22)" stroke="${color}" stroke-width="1.7"/>`;
    } else if (t.includes("Camera")) {
      pathSvg = `<rect x="2" y="4.5" width="8.5" height="7" rx="1.4" fill="none" stroke="${color}" stroke-width="1.6"/><polygon points="11,6.5 14.5,4.8 14.5,11.2 11,9.5" fill="${color}"/>`;
    } else if (t.includes("Light") || t.includes("Modulate")) {
      pathSvg = `<circle cx="8" cy="7" r="3.4" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M8 1.5v1.3M8 12.2v1.6M2.8 7h1.4M11.8 7h1.4M6 12h4" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (t.includes("Particles")) {
      pathSvg = `<circle cx="5" cy="5" r="1.5" fill="${color}"/><circle cx="11" cy="4.5" r="1.3" fill="${color}"/><circle cx="8" cy="9.5" r="1.8" fill="${color}"/><circle cx="11.5" cy="12" r="1.2" fill="${color}"/>`;
    } else if (t.includes("Timer")) {
      pathSvg = `<circle cx="8" cy="9" r="5" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M8 6.2V9l2 1.3M6.2 2.2h3.6" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (t.includes("Audio")) {
      pathSvg = `<polygon points="2.5,6.2 5.5,6.2 9.2,3 9.2,13 5.5,9.8 2.5,9.8" fill="${color}"/><path d="M11.5 5.3a4 4 0 0 1 0 5.4" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (t.includes("Animation")) {
      pathSvg = `<rect x="2.2" y="3.2" width="11.6" height="9.6" rx="1.6" fill="none" stroke="${color}" stroke-width="1.6"/><polygon points="6.4,5.7 11,8 6.4,10.3" fill="${color}"/>`;
    } else if (t.includes("TileMap") || t.includes("Grid") || t.includes("MultiMesh")) {
      pathSvg = `<rect x="2.5" y="2.5" width="4.8" height="4.8" fill="none" stroke="${color}" stroke-width="1.5"/><rect x="8.7" y="2.5" width="4.8" height="4.8" fill="none" stroke="${color}" stroke-width="1.5"/><rect x="2.5" y="8.7" width="4.8" height="4.8" fill="none" stroke="${color}" stroke-width="1.5"/><rect x="8.7" y="8.7" width="4.8" height="4.8" fill="none" stroke="${color}" stroke-width="1.5"/>`;
    } else if (t.includes("RayCast") || t.includes("ShapeCast") || t.includes("Path") || t.includes("Navigation")) {
      pathSvg = `<path d="M2.5 12.5 13 3.5" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/><polygon points="13.5,3 9,3.5 12.5,7.2" fill="${color}"/>`;
    } else if (isUI) {
      pathSvg = `<rect x="2.2" y="3.2" width="11.6" height="9.6" rx="2" fill="rgba(142,239,151,0.16)" stroke="${color}" stroke-width="1.6"/><line x1="4.8" y1="8" x2="11.2" y2="8" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (t === "CanvasLayer") {
      pathSvg = `<polygon points="8,2.2 14,5.5 8,8.8 2,5.5" fill="none" stroke="${color}" stroke-width="1.5"/><polyline points="2,8.5 8,11.8 14,8.5" fill="none" stroke="${color}" stroke-width="1.5"/><polyline points="2,11.2 8,14.5 14,11.2" fill="none" stroke="${color}" stroke-width="1.5"/>`;
    } else if (is2D) {
      pathSvg = `<circle cx="8" cy="8" r="4.5" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    }

    return `<span class="godot-node-icon" title="${esc(t)}"><svg viewBox="0 0 16 16" width="15" height="15">${pathSvg}</svg></span>`;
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
        AppState.solvedChallengeItems = parsed.solvedChallengeItems || {};
        AppState.solvedQuizItems = parsed.solvedQuizItems || {};
        // Preserve legacy single-challenge completions seamlessly into index 0
        Object.keys(AppState.solvedChallenges).forEach(lid => {
          if (AppState.solvedChallenges[lid] && !AppState.solvedChallengeItems[`${lid}_0`]) {
            // Note: For redesigned B03 & B05, keep old completedLessons preserved,
            // while B03/B05 multi-exercises will cleanly trigger "Cập nhật mới" until redone!
            if (lid !== "B03" && lid !== "B05") {
              AppState.solvedChallengeItems[`${lid}_0`] = true;
            }
          }
        });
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
        solvedChallengeItems: AppState.solvedChallengeItems,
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

  function getLessonChallenges(lesson) {
    if (!lesson) return [];
    if (Array.isArray(lesson.challenges)) return lesson.challenges;
    if (lesson.challenge) return [lesson.challenge];
    return [];
  }

  function getSolvedChallengeCount(lesson) {
    const chs = getLessonChallenges(lesson);
    return chs.filter((_, idx) => Boolean(AppState.solvedChallengeItems[`${lesson.id}_${idx}`])).length;
  }

  function isChallengeSetComplete(lesson) {
    const chs = getLessonChallenges(lesson);
    if (!chs.length) return true; // Non-code Editor lessons do not require code exercises
    return getSolvedChallengeCount(lesson) === chs.length;
  }

  function isQuizSetComplete(lesson) {
    const qs = lesson.quizzes || [];
    if (!qs.length) return false;
    return qs.every((_, idx) => Boolean(AppState.solvedQuizItems[`${lesson.id}_${idx}`]));
  }

  // Strict completion gate (#6): BOTH all coding exercises AND all quizzes must be completed
  function isLessonMastered(lesson) {
    if (!lesson) return false;
    if (lesson.isEditorOnly || getLessonChallenges(lesson).length === 0) {
      return isQuizSetComplete(lesson);
    }
    return isChallengeSetComplete(lesson) && isQuizSetComplete(lesson);
  }

  // Right-side update notice (#9) on lessons in Course Drawer until user completes updated/new requirements
  function getLessonRightStatus(lesson) {
    const mastered = isLessonMastered(lesson);
    const hadPriorCompletion = Boolean(AppState.completedLessons[lesson.id]);
    const hasAnyPriorUserProgress = Object.keys(AppState.completedLessons).length > 0;

    if (mastered) {
      return { done: true, badgeText: "", badgeClass: "" };
    }
    if (hadPriorCompletion && !mastered) {
      return { done: true, badgeText: "Cập nhật mới", badgeClass: "update-pill" };
    }
    if (NEWLY_ADDED_IDS.has(lesson.id) && hasAnyPriorUserProgress && !mastered) {
      return { done: false, badgeText: "Mới", badgeClass: "update-pill new-pill" };
    }
    return { done: false, badgeText: "", badgeClass: "" };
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
    const doneCount = ALL_LESSONS.filter(l => Boolean(AppState.completedLessons[l.id]) || isLessonMastered(l)).length;
    const progEl = document.getElementById("lessons-progress-text");
    if (progEl) progEl.textContent = `${doneCount} / ${ALL_LESSONS.length} bài`;
  }

  // =========================================================
  // SLIDE-OUT COURSE DRAWER (PART 1: CODE | PART 2: GODOT EDITOR)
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
    const parts = global.COURSE_PARTS || [{ id: "code", title: "Phần 1: Lập Trình Game 2D" }, { id: "editor", title: "Phần 2: Godot Editor" }];

    const html = parts.map(pg => {
      const partCourses = (global.COURSES || []).filter(c => (c.partGroup || "code") === pg.id);
      if (!partCourses.length) return "";
      const coursesHtml = partCourses.map(c => {
        const isOpen = AppState.expandedCourses[c.id] !== undefined ? AppState.expandedCourses[c.id] : (c.id === activeLesson.courseId);
        const cLessons = c.parts.flatMap(p => p.lessonIds);
        const cDone = cLessons.filter(id => Boolean(AppState.completedLessons[id])).length;

        const partsHtml = c.parts.map(part => {
          const btns = part.lessonIds.map(id => {
            const l = getLessonById(id);
            const st = getLessonRightStatus(l);
            return `
              <button type="button" class="sidebar-lesson-btn ${l.id === activeLesson.id ? "active" : ""}" data-drawer-lesson="${l.id}">
                <span>${l.num}.</span>
                <span class="sidebar-lesson-title">${esc(l.title.split("—")[0].split(": ")[0].trim())}</span>
                <span class="lesson-right-tags">
                  ${st.badgeText ? `<span class="${st.badgeClass}">${esc(st.badgeText)}</span>` : ""}
                  ${st.done ? `<span class="done-dot">[Xong]</span>` : ""}
                </span>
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

      return `
        <div class="drawer-part-header ${pg.id === "editor" ? "part-editor" : ""}">${esc(pg.title)}</div>
        ${coursesHtml}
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
        AppState.solvedChallengeItems = {};
        AppState.solvedQuizItems = {};
        saveProgress();
        updateHeaderStats();
        setSettingsOpen(false);
        if (AppState.view === "lesson") renderLessonView();
        toast("Đã đặt lại toàn bộ tiến độ học tập.");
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

  function firstUnsolvedChallengeIdx(lesson) {
    const chs = getLessonChallenges(lesson);
    const idx = chs.findIndex((_, i) => !AppState.solvedChallengeItems[`${lesson.id}_${i}`]);
    return idx >= 0 ? idx : 0;
  }

  function openLesson(lessonId, stage = "read", initialLabTab = "sim") {
    const prevId = AppState.activeLessonId;
    const lesson = getLessonById(lessonId);
    AppState.activeLessonId = lesson.id;
    AppState.lessonStage = stage;
    if (initialLabTab) {
      if (lesson.isEditorOnly && initialLabTab === "code") {
        AppState.labTab = "sim";
      } else {
        AppState.labTab = initialLabTab;
      }
    }
    if (prevId !== lesson.id) {
      AppState.activeQuizIdx = 0;
      AppState.activeChallengeIdx = firstUnsolvedChallengeIdx(lesson);
    }
    AppState.expandedCourses[lesson.courseId] = true;
    saveProgress();
    switchView("lesson");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function tryCompleteLessonIfMastered(lesson) {
    if (!isLessonMastered(lesson)) return false;
    const firstTime = !AppState.completedLessons[lesson.id];
    AppState.completedLessons[lesson.id] = true;
    if (firstTime) {
      global.SoundFX.success();
      toast(`Đã hoàn thành Bài ${lesson.num}: ${lesson.title}`);
    } else {
      global.SoundFX.success();
    }
    saveProgress();
    updateHeaderStats();
    if (AppState.drawerOpen) renderDrawerContent();
    return true;
  }

  // =========================================================
  // VIEW 1: FULL-WEB LESSON READER -> PRACTICE FLOW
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
    const st = getLessonRightStatus(lesson);
    const mastered = isLessonMastered(lesson);

    const treeHtml = (lesson.sceneTree || []).map(row => {
      const guides = Array.from({ length: row.indent }, () => `<span class="scene-guide-step"></span>`).join("");
      return `
        <div class="scene-tree-row">
          <span class="scene-indent-guides">${guides}</span>
          <span class="scene-branch-caret">${row.indent > 0 ? "▾" : "▾"}</span>
          ${renderGodotNodeIcon(row.type)}
          <span class="scene-node-name">${esc(row.name)}</span>
          <span class="scene-node-type">${esc(row.type)}</span>
          <span class="scene-node-note">${esc(row.note)}</span>
        </div>
      `;
    }).join("");

    const sectionsHtml = (lesson.sections || []).map((sec, sIdx) => {
      const hasCode = Boolean(sec.code);
      const codeHtml = hasCode ? `
        <div class="code-block"><button type="button" class="copy-code-btn" data-copy-idx="${sIdx}">Sao chép</button><code>${highlightCodeHtml(sec.code)}</code></div>
      ` : "";
      return `
        <div class="theory-section ${hasCode ? "has-code" : ""}">
          <div class="theory-prose">
            <h3>${esc(sec.heading)}</h3>
            ${sec.bodyHtml}
          </div>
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
          <span class="badge ${lesson.isEditorOnly ? "badge-editor" : "badge-2d"}">${esc(lesson.partTitle)}</span>
          ${mastered ? `<span class="badge badge-done">Đã hoàn thành đầy đủ</span>` : `<span class="badge badge-intermediate">Bài ${lesson.num} / ${ALL_LESSONS.length}</span>`}
          ${st.badgeText ? `<span class="${st.badgeClass}" style="padding:3px 10px;font-size:11.5px;">${esc(st.badgeText)}</span>` : ""}
        </div>

        <h1 class="lesson-title">Bài ${lesson.num}: ${esc(lesson.title)}</h1>
        <p class="lesson-subtitle">${esc(lesson.subtitle)}</p>

        ${lesson.docsUrl ? `
          <a class="docs-source-link" href="${esc(lesson.docsUrl)}" target="_blank" rel="noopener">
            Tài liệu chính thức Godot Stable Docs: ${esc(lesson.docsUrl.replace("https://docs.godotengine.org/en/stable/", ""))}
          </a>
        ` : ""}

        <div class="reader-overview-grid">
          <div class="what-learning-box">
            <div><strong>Mục tiêu bài học:</strong> ${esc(lesson.whatYouLearn)}</div>
            <div><strong>Ứng dụng thực tế:</strong> ${esc(lesson.whyItMatters)}</div>
          </div>

          <div class="godot-scene-dock">
            <div class="scene-dock-header">
              <div class="scene-dock-tabs">
                <span class="scene-dock-tab-active">Scene</span>
                <span style="color:var(--text-dim);">Import</span>
              </div>
              <span class="scene-dock-filter">Filter Nodes</span>
            </div>
            <div class="scene-tree-body">${treeHtml}</div>
          </div>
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
      if (lesson.isEditorOnly && AppState.labTab === "code") {
        AppState.labTab = "sim";
      }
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
    const chs = getLessonChallenges(lesson);
    const chDone = getSolvedChallengeCount(lesson);
    const quizzes = lesson.quizzes || [];
    const quizDoneCount = quizzes.filter((_, qIdx) => AppState.solvedQuizItems[`${lesson.id}_${qIdx}`]).length;
    const mastered = isLessonMastered(lesson);

    if (lesson.isEditorOnly && AppState.labTab === "code") {
      AppState.labTab = "sim";
    }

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
            ${mastered ? `<span class="badge badge-done" style="padding:5px 12px;">Đã đạt toàn bộ yêu cầu</span>` : `<span class="badge badge-intermediate" style="padding:5px 12px;">Đang thực hành</span>`}
          </div>
        </div>

        <div class="lab-tabs">
          <button type="button" class="lab-tab-btn ${AppState.labTab === "sim" ? "active" : ""}" data-lab-tab="sim">
            ${lesson.isEditorOnly ? "Thực hành Godot Editor Trực quan" : "Mô phỏng Trực quan"}
          </button>
          ${chs.length > 0 ? `
            <button type="button" class="lab-tab-btn ${AppState.labTab === "code" ? "active" : ""}" data-lab-tab="code">
              Chạy Code &amp; Kiểm Tra (${chDone}/${chs.length})${chDone === chs.length ? " [Đạt]" : ""}
            </button>
          ` : ""}
          <button type="button" class="lab-tab-btn ${AppState.labTab === "quiz" ? "active" : ""}" data-lab-tab="quiz">
            Trắc nghiệm (${quizDoneCount}/${quizzes.length})${quizDoneCount === quizzes.length ? " [Đạt]" : ""}
          </button>
        </div>

        <div id="lesson-lab-body"></div>

        <div id="next-lesson-slot">
          ${renderNextLessonBannerHtml(lesson, nextLesson, mastered)}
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

    root.querySelectorAll("[data-lab-tab]").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        AppState.labTab = btn.dataset.labTab;
        renderPracticeStage();
      };
    });

    wireNextLessonButtons(lesson, nextLesson);
    renderLessonLabBody(lesson, nextLesson);
  }

  function renderNextLessonBannerHtml(lesson, nextLesson, mastered) {
    const chs = getLessonChallenges(lesson);
    const chDone = getSolvedChallengeCount(lesson);
    const quizzes = lesson.quizzes || [];
    const qDone = quizzes.filter((_, i) => AppState.solvedQuizItems[`${lesson.id}_${i}`]).length;

    if (!mastered) {
      const codeStatus = chs.length > 0 ? `Chạy Code: ${chDone}/${chs.length} bài tập | ` : "";
      const needCode = chs.length > 0 && chDone < chs.length;
      return `
        <div class="next-lesson-banner locked">
          <div>
            <strong>Hoàn thành đầy đủ thực hành để mở nút chuyển bài tiếp theo</strong>
            <div style="font-size:13px;color:var(--text-muted);margin-top:4px;">
              Tiến độ bài hiện tại — ${codeStatus}Trắc nghiệm: ${qDone}/${quizzes.length} câu
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${needCode ? `<button type="button" class="btn btn-sm btn-primary" id="jump-need-code-btn">Tới Chạy Code (${chDone}/${chs.length})</button>` : ""}
            ${qDone < quizzes.length ? `<button type="button" class="btn btn-sm btn-gold" id="jump-need-quiz-btn">Làm Trắc nghiệm (${qDone}/${quizzes.length})</button>` : ""}
          </div>
        </div>
      `;
    }

    if (!nextLesson) {
      return `
        <div class="next-lesson-banner">
          <div>
            <strong>Chúc mừng! Bạn đã hoàn thành bài học cuối cùng của phần học này!</strong>
            <div style="font-size:13px;color:var(--text-muted);margin-top:3px;">Bạn có thể mở Danh mục khóa học bất kỳ lúc nào để học phần tiếp theo hoặc tra cứu Từ Điển Node.</div>
          </div>
          <button type="button" class="btn btn-primary" id="practice-open-drawer-end">Mở Danh mục khóa học</button>
        </div>
      `;
    }
    return `
      <div class="next-lesson-banner">
        <div>
          <strong>Hoàn hảo! Bạn đã vượt qua toàn bộ kiểm tra &amp; trắc nghiệm Bài ${lesson.num}!</strong>
          <div style="font-size:13px;color:var(--text-muted);margin-top:3px;">Tiếp theo: Bài ${nextLesson.num} — ${esc(nextLesson.title)}</div>
        </div>
        <button type="button" class="btn btn-lg btn-success" id="practice-next-lesson-btn">
          Chuyển sang bài học tiếp theo &gt;
        </button>
      </div>
    `;
  }

  function wireNextLessonButtons(lesson, nextLesson) {
    const nextBtn = document.getElementById("practice-next-lesson-btn");
    if (nextBtn && nextLesson) {
      nextBtn.onclick = () => {
        global.SoundFX.click();
        openLesson(nextLesson.id, "read");
      };
    }
    const endBtn = document.getElementById("practice-open-drawer-end");
    if (endBtn) endBtn.onclick = () => setDrawerOpen(true);

    const jCode = document.getElementById("jump-need-code-btn");
    if (jCode) jCode.onclick = () => { AppState.labTab = "code"; renderPracticeStage(); };
    const jQuiz = document.getElementById("jump-need-quiz-btn");
    if (jQuiz) jQuiz.onclick = () => { AppState.labTab = "quiz"; renderPracticeStage(); };
  }

  function refreshNextLessonSlot(lesson, nextLesson) {
    const chs = getLessonChallenges(lesson);
    const chDone = getSolvedChallengeCount(lesson);
    const quizzes = lesson.quizzes || [];
    const qDone = quizzes.filter((_, i) => AppState.solvedQuizItems[`${lesson.id}_${i}`]).length;

    const codeTabBtn = document.querySelector(`[data-lab-tab="code"]`);
    if (codeTabBtn && chs.length) {
      codeTabBtn.textContent = `Chạy Code & Kiểm Tra (${chDone}/${chs.length})${chDone === chs.length ? " [Đạt]" : ""}`;
    }
    const qTabBtn = document.querySelector(`[data-lab-tab="quiz"]`);
    if (qTabBtn) {
      qTabBtn.textContent = `Trắc nghiệm (${qDone}/${quizzes.length})${qDone === quizzes.length ? " [Đạt]" : ""}`;
    }

    const slot = document.getElementById("next-lesson-slot");
    if (slot) {
      slot.innerHTML = renderNextLessonBannerHtml(lesson, nextLesson, isLessonMastered(lesson));
      wireNextLessonButtons(lesson, nextLesson);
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
      const chs = getLessonChallenges(lesson);
      if (!chs.length) return;
      const cIdx = Math.min(AppState.activeChallengeIdx, chs.length - 1);
      const ch = chs[cIdx];
      const hasNextCh = cIdx < chs.length - 1;
      const thisSolved = Boolean(AppState.solvedChallengeItems[`${lesson.id}_${cIdx}`]);

      const stepperPills = chs.map((item, i) => {
        const done = Boolean(AppState.solvedChallengeItems[`${lesson.id}_${i}`]);
        return `
          <button type="button" class="challenge-pill-btn ${i === cIdx ? "active" : ""} ${done ? "solved" : ""}" data-ch-idx="${i}">
            Bài tập ${i + 1}${done ? " [Đạt]" : ""}
          </button>
        `;
      }).join("");

      const initialChecksHtml = (ch.tests || []).map(t => `
        <div class="check-row idle">${SVG_DOT}<span>${esc(t.label)}</span></div>
      `).join("");

      body.innerHTML = `
        <div class="challenge-stepper">
          <div class="challenge-step-pills">${stepperPills}</div>
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:700;">
            ${esc(ch.title || `Bài tập ${cIdx + 1}`)} (${cIdx + 1}/${chs.length})
          </span>
        </div>

        <div class="practice-code-studio">
          <div class="practice-code-left">
            <div class="challenge-goal">
              <strong>Yêu cầu thực hành GDScript 4 (${cIdx + 1}/${chs.length}):</strong><br/>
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
              <div style="margin-top:4px;white-space:pre-wrap;">${esc(ch.hint)}</div>
            </div>
            <div id="next-ch-slot">
              ${(thisSolved && hasNextCh) ? `
                <div class="next-challenge-banner">
                  <strong>Đã đạt Bài tập ${cIdx + 1}/${chs.length}!</strong>
                  <button type="button" class="btn btn-sm btn-primary" id="next-challenge-btn">
                    Chuyển sang Bài tập ${cIdx + 2}/${chs.length} &gt;
                  </button>
                </div>
              ` : ""}
            </div>
          </div>

          <div class="gdquest-right-pane">
            <div class="gdquest-boy-frame">
              <div class="gdquest-boy-screen">
                <canvas id="challenge-stage-canvas"></canvas>
              </div>
              <div class="gdquest-boy-label">GODOT PRACTICE STAGE</div>
            </div>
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

      body.querySelectorAll("[data-ch-idx]").forEach(btn => {
        btn.onclick = () => {
          global.SoundFX.click();
          AppState.activeChallengeIdx = Number(btn.dataset.chIdx);
          renderLessonLabBody(lesson, nextLesson);
        };
      });

      const wireNextChallengeBtn = () => {
        const nb = document.getElementById("next-challenge-btn");
        if (nb && hasNextCh) {
          nb.onclick = () => {
            global.SoundFX.click();
            AppState.activeChallengeIdx = cIdx + 1;
            renderLessonLabBody(lesson, nextLesson);
          };
        }
      };
      wireNextChallengeBtn();

      const ideMount = document.getElementById("gd-ide-mount");
      const editor = global.GodotCodeEditor.createEditor(ideMount, ch.starterCode);
      const stageCanvas = document.getElementById("challenge-stage-canvas");
      const consoleBox = document.getElementById("gdscript-console");
      const checksBox = document.getElementById("gdscript-checks");
      const stageType = ch.stageType || lesson.id;
      global.GDScriptRunner.renderChallengeStage(stageCanvas, null, stageType);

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
        global.GDScriptRunner.renderChallengeStage(stageCanvas, null, stageType);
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
          global.GDScriptRunner.renderChallengeStage(stageCanvas, null, stageType);
          return;
        }

        global.GDScriptRunner.renderChallengeStage(stageCanvas, evalRes.result, stageType);
        checksBox.innerHTML = evalRes.checks.map(c => `
          <div class="check-row ${c.passed ? "pass" : "fail"}">${c.passed ? SVG_CHECK : SVG_CROSS}<span>${esc(c.label)}</span></div>
        `).join("");

        const logsText = evalRes.result.logs.length > 0
          ? evalRes.result.logs.map(esc).join("\n")
          : "(Không có lệnh print() nào chạy)";
        if (evalRes.allPassed) {
          global.SoundFX.success();
          consoleBox.innerHTML = `<div style="color:#eef3f8">${logsText}</div><div style="color:var(--gd-mint);font-weight:800;margin-top:6px;">Hoàn hảo! Bài tập ${cIdx + 1}/${chs.length} đã đạt.</div>`;
          AppState.solvedChallengeItems[`${lesson.id}_${cIdx}`] = true;
          if (isChallengeSetComplete(lesson)) {
            AppState.solvedChallenges[lesson.id] = true;
          }
          saveProgress();
          const pill = body.querySelector(`[data-ch-idx="${cIdx}"]`);
          if (pill) { pill.classList.add("solved"); pill.textContent = `Bài tập ${cIdx + 1} [Đạt]`; }
          if (hasNextCh) {
            const ncSlot = document.getElementById("next-ch-slot");
            if (ncSlot) {
              ncSlot.innerHTML = `
                <div class="next-challenge-banner">
                  <strong>Đạt Bài tập ${cIdx + 1}/${chs.length}!</strong>
                  <button type="button" class="btn btn-sm btn-primary" id="next-challenge-btn">
                    Chuyển sang Bài tập ${cIdx + 2}/${chs.length} &gt;
                  </button>
                </div>
              `;
              wireNextChallengeBtn();
            }
          }
          tryCompleteLessonIfMastered(lesson);
          refreshNextLessonSlot(lesson, nextLesson);
        } else {
          global.SoundFX.error();
          consoleBox.innerHTML = `<div style="color:#eef3f8">${logsText}</div><div style="color:var(--gd-gold);margin-top:6px;">Một số điều kiện chưa đạt, hãy xem mục Checks bên trên.</div>`;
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
            const dotBtn = body.querySelector(`[data-q-idx="${qIdx}"]`);
            if (dotBtn) { dotBtn.classList.add("solved"); dotBtn.textContent = `Câu ${qIdx + 1} [Đạt]`; }
            tryCompleteLessonIfMastered(lesson);
            refreshNextLessonSlot(lesson, nextLesson);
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
            <span class="node-name ${typeCls}">${renderGodotNodeIcon(n.name)} ${esc(n.name)}</span>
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
          <h2 style="margin:0;display:flex;align-items:center;gap:8px;font-family:var(--font-mono);color:${selected.dim === "3D" ? "var(--node-3d)" : (selected.dim === "Companion" ? "var(--node-ui)" : "var(--node-2d)")}">
            ${renderGodotNodeIcon(selected.name)} [${esc(selected.dim)}] ${esc(selected.name)}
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
        <div class="code-block"><button type="button" class="copy-code-btn" id="copy-node-code">Sao chép</button><code>${highlightCodeHtml(selected.code)}</code></div>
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
          <div class="diff-bad"><strong style="color:#ff9eab;">[Sai] Cách viết gây lỗi:</strong>\n<code>${highlightCodeHtml(b.bad)}</code></div>
          <div class="diff-good"><strong style="color:#8fffe0;">[Đúng] Cách viết chuẩn Godot 4:</strong>\n<code>${highlightCodeHtml(b.good)}</code></div>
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
      if (AppState.settingsOpen && panel && anchor && e.target && e.target.isConnected && !anchor.contains(e.target)) {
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
    switchView, openLesson, setDrawerOpen, setSettingsOpen,
    getLessonChallenges, isLessonMastered, isChallengeSetComplete, isQuizSetComplete
  };
})(window);
