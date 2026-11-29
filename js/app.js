/* =========================================================
   Godot 2D Academy VN — Main Application Controller
   Inspired by GDQuest Learn GDScript (Zero Emojis except Sound)
   ========================================================= */
(function (global) {
  "use strict";

  const ALL_LESSONS = [].concat(
    global.LESSONS_PART1 || [],
    global.LESSONS_PART2 || [],
    global.LESSONS_PART3 || []
  );
  const ALL_NODES = [].concat(global.NODES_2D || [], global.NODES_3D || []);

  const STORAGE_KEY = "godot_2d_academy_vn_v2";

  const SVG_CHECK = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#3bf39f" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
  const SVG_CROSS = `<svg class="ui-svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ff6b6b" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const SVG_DOT = `<svg class="ui-svg" viewBox="0 0 24 24" width="12" height="12" fill="#7b84ad"><circle cx="12" cy="12" r="5"/></svg>`;

  const AppState = {
    view: "lesson",
    activeLessonId: ALL_LESSONS[0] ? ALL_LESSONS[0].id : "B01",
    labTab: "sim", // 'sim' | 'code' | 'quiz'
    activeQuizIdx: 0,
    completedLessons: {},
    solvedChallenges: {},
    solvedQuizItems: {}, // { "B01_0": true, ... }
    expandedCourses: {},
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
        activeLessonId: AppState.activeLessonId
      }));
    } catch (e) {
      // Ignore storage failures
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

  function updateContextBanner() {
    const bc = document.getElementById("context-breadcrumb");
    const goal = document.getElementById("context-goal");
    const actions = document.getElementById("context-actions");
    if (!bc || !goal || !actions) return;
    actions.innerHTML = "";

    if (AppState.view === "lesson") {
      const lesson = getLessonById(AppState.activeLessonId);
      const course = getCourseById(lesson.courseId);
      bc.textContent = `${course.title} > ${lesson.partTitle} > Bài ${lesson.num}/${ALL_LESSONS.length}`;
      goal.innerHTML = `<strong>Bạn đang học về cái gì:</strong> ${esc(lesson.whatYouLearn)}`;
    } else if (AppState.view === "nodes") {
      const n2d = ALL_NODES.filter(n => n.dim === "2D").length;
      const n3d = ALL_NODES.filter(n => n.dim === "3D").length;
      const nComp = ALL_NODES.filter(n => n.dim === "Companion").length;
      bc.textContent = `Từ Điển Node 2D & 3D (${n2d} Node2D • ${n3d} Node3D • ${nComp} Hỗ trợ)`;
      goal.innerHTML = `<strong>Bạn đang xem cái gì:</strong> Tra cứu đầy đủ Node2D và Node3D trong Godot 4 kèm thuộc tính Inspector, Signal, lưu ý và code mẫu.`;
    } else if (AppState.view === "playground") {
      const sim = (global.SIM_CATALOG || []).find(s => s.id === AppState.activePgSim);
      bc.textContent = `Phòng Thí Nghiệm Trực Quan • ${sim ? sim.title : ""}`;
      goal.innerHTML = `<strong>Bạn đang thử nghiệm gì:</strong> ${esc(sim ? sim.desc : "Thử nghiệm các hệ thống Godot 2D trực tiếp.")}`;
    } else if (AppState.view === "bugs") {
      bc.textContent = "Cẩm Nang Né Lỗi Godot 4";
      goal.innerHTML = `<strong>Bạn đang học về cái gì:</strong> Tổng hợp các lỗi phổ biến nhất khi code game Godot 4 và cách phòng tránh triệt để.`;
    }
  }

  function switchView(viewName) {
    AppState.view = viewName;
    global.SimulatorHost.unmount();

    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".app-view").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });

    updateContextBanner();
    if (viewName === "lesson") renderLessonStudio();
    else if (viewName === "nodes") renderNodesEncyclopedia();
    else if (viewName === "playground") renderPlayground();
    else if (viewName === "bugs") renderBugGuide();
  }

  function openLesson(lessonId, initialLabTab) {
    const prevId = AppState.activeLessonId;
    AppState.activeLessonId = lessonId;
    if (initialLabTab) AppState.labTab = initialLabTab;
    if (prevId !== lessonId) AppState.activeQuizIdx = 0;
    const lesson = getLessonById(lessonId);
    AppState.expandedCourses[lesson.courseId] = true;
    saveProgress();
    switchView("lesson");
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
  // VIEW 1: COURSE OUTLINER & INTERACTIVE STUDIO
  // =========================================================
  function renderLessonStudio() {
    const root = document.getElementById("view-lesson");
    const lesson = getLessonById(AppState.activeLessonId);
    const course = getCourseById(lesson.courseId);
    if (AppState.expandedCourses[course.id] === undefined) {
      AppState.expandedCourses[course.id] = true;
    }

    const idx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
    const prevLesson = idx > 0 ? ALL_LESSONS[idx - 1] : null;
    const nextLesson = idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null;
    const isDone = Boolean(AppState.completedLessons[lesson.id]);
    const quizzes = lesson.quizzes || [];
    const quizDoneCount = quizzes.filter((_, qIdx) => AppState.solvedQuizItems[`${lesson.id}_${qIdx}`]).length;

    // Sidebar with Named Courses & Sub-Courses
    const sidebarHtml = (global.COURSES || []).map(c => {
      const isOpen = AppState.expandedCourses[c.id] !== undefined ? AppState.expandedCourses[c.id] : (c.id === lesson.courseId);
      const cLessons = c.parts.flatMap(p => p.lessonIds);
      const cDone = cLessons.filter(id => AppState.completedLessons[id]).length;

      const partsHtml = c.parts.map(part => {
        const btns = part.lessonIds.map(id => {
          const l = getLessonById(id);
          const done = Boolean(AppState.completedLessons[l.id]);
          return `
            <button type="button" class="sidebar-lesson-btn ${l.id === lesson.id ? "active" : ""}" data-side-lesson="${l.id}">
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
          <button type="button" class="sidebar-course-toggle" data-toggle-course="${c.id}">
            <span>${esc(c.title)}</span>
            <span style="color:var(--text-muted);font-size:11px;">${cDone}/${cLessons.length} ${isOpen ? "[-]" : "[+]"}</span>
          </button>
          ${isOpen ? `<div class="sidebar-subcourse">${partsHtml}</div>` : ""}
        </div>
      `;
    }).join("");

    // Scene Tree
    const treeHtml = (lesson.sceneTree || []).map(row => {
      const pad = "&nbsp;&nbsp;&nbsp;".repeat(row.indent);
      return `
        <div class="tree-row">
          <span>${pad}${row.indent > 0 ? "└─ " : ""}<strong>${esc(row.name)}</strong></span>
          <span class="tree-tag">${esc(row.type)}</span>
          <span style="color:var(--text-muted);font-size:12px;">— ${esc(row.note)}</span>
        </div>
      `;
    }).join("");

    // Theory Sections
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
      <div class="lesson-layout">
        <aside class="lesson-sidebar" aria-label="Danh sách khóa học và khóa con">
          <div class="sidebar-header-row">
            <strong>Danh Mục Khóa Học 2D</strong>
            <span class="badge badge-2d">${ALL_LESSONS.length} bài</span>
          </div>
          ${sidebarHtml}
        </aside>

        <article class="lesson-theory-pane">
          <div class="lesson-header-meta">
            <span class="badge ${course.levelClass}">${esc(course.title)}</span>
            <span class="badge badge-2d">${esc(lesson.partTitle)}</span>
            ${isDone ? `<span class="badge badge-done">Đã hoàn thành</span>` : `<span class="badge badge-intermediate">Bài ${lesson.num}/${ALL_LESSONS.length}</span>`}
          </div>
          <h1 class="lesson-title">Bài ${lesson.num}: ${esc(lesson.title)}</h1>

          <div class="what-learning-box">
            <div><strong>Bạn đang học về cái gì:</strong> ${esc(lesson.whatYouLearn)}</div>
            <div style="margin-top:4px;"><strong>Dùng trong game thật:</strong> ${esc(lesson.whyItMatters)}</div>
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

          <div class="lesson-footer-nav">
            <button type="button" class="btn" id="prev-lesson-btn" ${prevLesson ? "" : "disabled"}>
              &lt; ${prevLesson ? `Bài ${prevLesson.num}` : "Bài đầu"}
            </button>
            <button type="button" class="btn ${isDone ? "btn-success" : "btn-gold"}" id="mark-done-btn">
              ${isDone ? "Đã hoàn thành bài này" : "Đánh dấu đã hiểu bài"}
            </button>
            <button type="button" class="btn btn-primary" id="next-lesson-btn" ${nextLesson ? "" : "disabled"}>
              ${nextLesson ? `Bài tiếp: Bài ${nextLesson.num} &gt;` : "Hoàn tất chương trình"}
            </button>
          </div>
        </article>

        <section class="lesson-lab-pane">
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
        </section>
      </div>
    `;

    root.querySelectorAll("[data-toggle-course]").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.toggleCourse;
        AppState.expandedCourses[cid] = !(AppState.expandedCourses[cid] !== undefined ? AppState.expandedCourses[cid] : cid === lesson.courseId);
        renderLessonStudio();
      };
    });

    root.querySelectorAll("[data-side-lesson]").forEach(btn => {
      btn.onclick = () => { global.SoundFX.click(); openLesson(btn.dataset.sideLesson, AppState.labTab); };
    });

    root.querySelectorAll("[data-copy-idx]").forEach(btn => {
      btn.onclick = () => {
        const s = lesson.sections[Number(btn.dataset.copyIdx)];
        if (s && s.code && navigator.clipboard) {
          navigator.clipboard.writeText(s.code).catch(() => {});
          toast("Đã sao chép đoạn code mẫu.");
        }
      };
    });

    document.getElementById("prev-lesson-btn").onclick = () => { if (prevLesson) openLesson(prevLesson.id); };
    document.getElementById("next-lesson-btn").onclick = () => { if (nextLesson) openLesson(nextLesson.id); };
    document.getElementById("mark-done-btn").onclick = () => {
      markLessonComplete(lesson.id);
      renderLessonStudio();
    };

    root.querySelectorAll("[data-lab-tab]").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        AppState.labTab = btn.dataset.labTab;
        renderLessonStudio();
      };
    });

    renderLessonLabBody(lesson);
  }

  function renderLessonLabBody(lesson) {
    const body = document.getElementById("lesson-lab-body");
    if (!body) return;
    global.SimulatorHost.unmount();

    if (AppState.labTab === "sim") {
      global.SimulatorHost.mount(body, lesson.simulatorId);
      return;
    }

    // Unified GDQuest-Inspired Practice View (ALWAYS consistent across every lesson!)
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
        <div id="hint-box" class="tip-callout" style="display:none;margin-top:9px;">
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
        toast("Đã điền đáp án mẫu. Nhấn Chạy Code & Kiểm Tra để xem kết quả.");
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
        } else {
          global.SoundFX.error();
          consoleBox.innerHTML = `<div style="color:#eef2ff">${logsText}</div><div style="color:var(--gd-gold);margin-top:6px;">Một số điều kiện chưa đạt, hãy xem mục Checks bên trên.</div>`;
        }
      };
      return;
    }

    // Multi-Quiz Stepper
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
            <span style="font-size:12px;color:var(--text-muted);font-weight:700;">Câu ${qIdx + 1} / ${quizzes.length}</span>
          </div>
          <div class="quiz-q">${esc(q.question)}</div>
          <div class="quiz-options">${optsHtml}</div>
          <div class="quiz-feedback" id="quiz-feedback"></div>
          <div style="display:flex;justify-content:space-between;margin-top:12px;">
            <button type="button" class="btn btn-sm" id="quiz-prev-btn" ${qIdx === 0 ? "disabled" : ""}>&lt; Câu trước</button>
            <button type="button" class="btn btn-sm btn-primary" id="quiz-next-btn" ${qIdx >= quizzes.length - 1 ? "disabled" : ""}>Câu tiếp &gt;</button>
          </div>
        </div>
      `;

      body.querySelectorAll("[data-q-idx]").forEach(b => {
        b.onclick = () => { AppState.activeQuizIdx = Number(b.dataset.qIdx); renderLessonLabBody(lesson); };
      });
      document.getElementById("quiz-prev-btn").onclick = () => { if (qIdx > 0) { AppState.activeQuizIdx = qIdx - 1; renderLessonLabBody(lesson); } };
      document.getElementById("quiz-next-btn").onclick = () => { if (qIdx < quizzes.length - 1) { AppState.activeQuizIdx = qIdx + 1; renderLessonLabBody(lesson); } };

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
              toast(`Hoàn thành toàn bộ ${quizzes.length} câu trắc nghiệm của Bài ${lesson.num}!`);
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

    root.innerHTML = `
      <div class="nodes-toolbar">
        <input type="search" id="node-search-input" class="search-input" placeholder="Tìm tên Node (VD: CharacterBody2D, TileMapLayer, SpringArm3D, RayCast3D...)" value="${esc(AppState.nodeSearch)}" />
        <div class="filter-chips">${dimChips}</div>
        <div class="filter-chips" style="width:100%">${catChips}</div>
      </div>

      <div class="nodes-split">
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
            <p style="font-size:12.5px;"><strong>Signals chính:</strong> ${selected.signals.map(s => `<code class="inline">${esc(s)}</code>`).join(" ")}</p>
          ` : ""}
          ${selected.methods && selected.methods.length ? `
            <p style="font-size:12.5px;"><strong>Methods hay dùng:</strong> ${selected.methods.map(m => `<code class="inline">${esc(m)}</code>`).join(" ")}</p>
          ` : ""}

          <h4 style="margin:12px 0 6px;color:var(--gd-gold);">Code GDScript 4 mẫu</h4>
          <div class="code-block"><button type="button" class="copy-code-btn" id="copy-node-code">Sao chép</button>${esc(selected.code)}</div>
        </aside>
      </div>
    `;

    const sInp = document.getElementById("node-search-input");
    sInp.oninput = () => {
      AppState.nodeSearch = sInp.value;
      const caret = sInp.selectionStart;
      renderNodesEncyclopedia();
      const el = document.getElementById("node-search-input");
      if (el) { el.focus(); el.setSelectionRange(caret, caret); }
    };

    root.querySelectorAll("[data-dim]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.nodeDimFilter = b.dataset.dim; renderNodesEncyclopedia(); };
    });
    root.querySelectorAll("[data-cat]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.nodeCatFilter = b.dataset.cat; renderNodesEncyclopedia(); };
    });
    root.querySelectorAll("[data-select-node]").forEach(b => {
      b.onclick = () => { global.SoundFX.click(); AppState.selectedNodeName = b.dataset.selectNode; renderNodesEncyclopedia(); };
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
  // VIEW 3: FREE PLAYGROUND LAB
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
        updateContextBanner();
        renderPlayground();
      };
    });

    global.SimulatorHost.mount(document.getElementById("pg-sim-host"), AppState.activePgSim);
  }

  // =========================================================
  // VIEW 4: ZERO-BUG GUIDE
  // =========================================================
  function renderBugGuide() {
    const root = document.getElementById("view-bugs");
    const cards = (global.BUG_GUIDE || []).map(b => `
      <article class="bug-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <h3>${esc(b.title)}</h3>
          <span class="badge badge-advanced">${esc(b.tag)}</span>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:0;">${esc(b.explain)}</p>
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
    updateHeaderStats();

    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.onclick = () => {
        global.SoundFX.click();
        switchView(btn.dataset.view);
      };
    });

    const homeBtn = document.getElementById("brand-home-btn");
    if (homeBtn) homeBtn.onclick = () => switchView("lesson");

    const soundBtn = document.getElementById("sound-toggle-btn");
    if (soundBtn) {
      soundBtn.onclick = () => {
        const on = global.SoundFX.toggle();
        soundBtn.textContent = on ? "🔊" : "🔇";
        toast(on ? "Đã bật âm thanh" : "Đã tắt âm thanh");
      };
    }

    switchView("lesson");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.GodotQuestApp = { AppState, ALL_LESSONS, ALL_NODES, switchView, openLesson };
})(window);
