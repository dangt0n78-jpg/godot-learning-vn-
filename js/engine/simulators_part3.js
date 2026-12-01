/* =========================================================
   Interactive Simulators Part 3:
   - Hollow Knight Game Feel Sandbox (Course 9: B35 - B38)
   - Godot 4 Editor & Inspector Labs (Part 2: E01 - E12)
   ========================================================= */
(function (global) {
  "use strict";

  const { clamp, lerp, roundRectPath, drawGrid, drawArrow, drawGobot, buildScaffold, addSlider, addToggle, addButton, nodeIcon } = global.SimShared;

  // 26. Hollow Knight Game Feel Interactive Sandbox (B35 - B38)
  global.SIM_BUILDERS.hollow_knight_feel = function (root) {
    const st = {
      x: 130, y: 270, vx: 0, vy: 0,
      facing: 1,
      onFloor: false,
      onWall: false,
      wallDir: 0,
      coyote: 0,
      buffer: 0,
      dashTimer: 0,
      dashCd: 0,
      wallLock: 0,
      slashTimer: 0,
      pogoFlash: 0,
      hitstop: 0,
      shake: 0,
      camLeadX: 0,
      ghosts: [],
      sparks: [],
      // Tunable Hollow Knight feel params
      maxSpeed: 230,
      accel: 1950,
      decel: 2200,
      turnMult: 2.0,
      coyoteMax: 0.13,
      bufferMax: 0.12,
      apexGravityMult: 0.48,
      hitstopSec: 0.065,
      jumpHeld: false,
      keys: { left: false, right: false }
    };

    const { canvas, controls, legend } = buildScaffold(root, "Hollow Knight Game Feel Studio — [A/D] Chạy | [Space] Nhảy | [Shift] Dash | [J] Pogo Slash", () => {
      st.x = 130; st.y = 220; st.vx = 0; st.vy = 0; st.facing = 1;
      st.dashTimer = 0; st.dashCd = 0; st.hitstop = 0; st.shake = 0;
      st.ghosts = []; st.sparks = [];
    });

    addSlider(controls, "Accel (Tăng tốc)", 600, 3200, 1950, 50, v => st.accel = v);
    addSlider(controls, "Decel (Phanh dừng)", 600, 3400, 2200, 50, v => st.decel = v);
    addSlider(controls, "Coyote Time (s)", 0.0, 0.25, 0.13, 0.01, v => st.coyoteMax = v);
    addSlider(controls, "Jump Buffer (s)", 0.0, 0.25, 0.12, 0.01, v => st.bufferMax = v);
    addSlider(controls, "Apex Hang (0.2-1)", 0.25, 1.0, 0.48, 0.05, v => st.apexGravityMult = v);
    addSlider(controls, "Hitstop (s)", 0.0, 0.14, 0.065, 0.005, v => st.hitstopSec = v);

    function triggerJump() {
      st.buffer = st.bufferMax;
      st.jumpHeld = true;
    }
    function triggerDash() {
      if (st.dashCd <= 0 && st.dashTimer <= 0) {
        st.dashTimer = 0.16;
        st.dashCd = 0.55;
        st.vy = 0;
        st.vx = st.facing * 520;
      }
    }
    function triggerDownSlash() {
      st.slashTimer = 0.18;
      // Check spike / enemy orb hit below
      if (st.y > 165 && st.x > 250 && st.x < 520) {
        st.vy = -410; // Hollow Knight Pogo bounce!
        st.dashCd = 0; // Reset dash on Pogo hit!
        st.hitstop = st.hitstopSec;
        st.shake = 0.75;
        st.pogoFlash = 0.22;
        for (let i = 0; i < 10; i++) {
          st.sparks.push({ x: st.x, y: st.y + 18, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 220, life: 0.35 });
        }
      }
    }

    addButton(controls, "Nhảy [Space]", "btn-primary", triggerJump);
    addButton(controls, "Dash [Shift]", "btn-gold", triggerDash);
    addButton(controls, "Chém Pogo [J]", "btn-success", triggerDownSlash);

    const onKeyDown = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) st.keys.left = true;
      if (["ArrowRight", "KeyD"].includes(e.code)) st.keys.right = true;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code) && !e.repeat) {
        triggerJump();
      }
      if (["ShiftLeft", "ShiftRight", "KeyK"].includes(e.code) && !e.repeat) triggerDash();
      if (["KeyJ", "KeyX"].includes(e.code) && !e.repeat) triggerDownSlash();
    };
    const onKeyUp = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) st.keys.left = false;
      if (["ArrowRight", "KeyD"].includes(e.code)) {
        st.keys.right = false;
      }
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        st.jumpHeld = false;
        if (st.vy < -100) st.vy *= 0.45; // Variable jump release cut
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    legend.innerHTML = `<strong>Chuẩn Hollow Knight Game Feel:</strong> Di chuyển có <strong>Acceleration + Turnaround Snap (x2 khi đảo chiều)</strong>; gần đỉnh nhảy giảm trọng lực (<strong>Apex Hang</strong>); tường bên phải thử <strong>Wall Slide + Wall Jump</strong>; bấm <strong>Chém Pogo [J]</strong> phía trên dãy gai đỏ để bật nhảy & hồi chiêu Dash ngay giữa không trung!`;

    return {
      cleanup: () => {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      },
      draw(ctx, w, h, dt) {
        if (st.hitstop > 0) {
          st.hitstop = Math.max(0, st.hitstop - dt);
          dt = dt * 0.04; // Hitstop slow-freeze while shake decays lightly
        }

        const floorY = h - 54;
        const wallX = w - 82;
        const gapLeft = 240, gapRight = Math.min(w - 190, 460);

        // Physics simulation
        st.dashCd = Math.max(0, st.dashCd - dt);
        st.slashTimer = Math.max(0, st.slashTimer - dt);
        st.pogoFlash = Math.max(0, st.pogoFlash - dt);
        st.wallLock = Math.max(0, st.wallLock - dt);
        st.shake = Math.max(0, st.shake - 2.6 * dt);

        if (st.dashTimer > 0) {
          st.dashTimer -= dt;
          if (Math.random() < 0.7) st.ghosts.push({ x: st.x, y: st.y, alpha: 0.6 });
        } else {
          const inputDir = (st.keys.right ? 1 : 0) - (st.keys.left ? 1 : 0);
          if (inputDir !== 0) st.facing = inputDir;
          if (st.wallLock <= 0) {
            const targetVx = inputDir * st.maxSpeed;
            const turning = inputDir !== 0 && Math.sign(st.vx) !== 0 && Math.sign(inputDir) !== Math.sign(st.vx);
            const rate = inputDir !== 0 ? st.accel * (turning ? st.turnMult : 1) : st.decel;
            const step = rate * (st.onFloor ? 1 : 0.72) * dt;
            if (Math.abs(targetVx - st.vx) <= step) st.vx = targetVx;
            else st.vx += Math.sign(targetVx - st.vx) * step;
          }

          // Gravity + Apex Hang + Wall Slide clamp
          const isApex = !st.onFloor && Math.abs(st.vy) < 75;
          const gMult = isApex ? st.apexGravityMult : (st.vy > 0 ? 1.35 : 1.0);
          st.vy += 1180 * gMult * dt;
          if (st.onWall && st.vy > 110) st.vy = 110;
          if (st.vy > 620) st.vy = 620;
        }

        // Execute buffered jump with Coyote / Wall Jump
        st.buffer = Math.max(0, st.buffer - dt);
        if (st.onFloor) st.coyote = st.coyoteMax;
        else st.coyote = Math.max(0, st.coyote - dt);

        if (st.buffer > 0) {
          if (st.coyote > 0) {
            st.vy = -450;
            st.coyote = 0;
            st.buffer = 0;
            st.onFloor = false;
          } else if (st.onWall) {
            st.vy = -420;
            st.vx = -290;
            st.wallLock = 0.14;
            st.facing = -1;
            st.buffer = 0;
          }
        }

        st.x = clamp(st.x + st.vx * dt, 24, wallX - 16);
        st.y += st.vy * dt;

        st.onWall = st.x >= wallX - 18 && st.y < floorY;
        const overSpikeGap = st.x > gapLeft + 10 && st.x < gapRight - 10;
        if (!overSpikeGap && st.y >= floorY - 15) {
          st.y = floorY - 15;
          st.vy = 0;
          st.onFloor = true;
        } else if (overSpikeGap && st.y >= floorY + 8) {
          // Bounce gently out of spike bed
          st.y = floorY - 40;
          st.vy = -340;
          st.hitstop = st.hitstopSec * 0.8;
          st.shake = 0.6;
        } else {
          st.onFloor = false;
        }

        st.camLeadX = lerp(st.camLeadX, st.facing * 26, 6 * dt);
        const sx = (Math.random() - 0.5) * st.shake * 14;
        const sy = (Math.random() - 0.5) * st.shake * 14;

        ctx.save();
        ctx.translate(sx, sy);
        drawGrid(ctx, w, h, 36, w / 2 - st.camLeadX * 0.4, floorY);

        // Platforms (Left & Right + Right Wall for Wall Slide)
        ctx.fillStyle = "#2d3540";
        ctx.strokeStyle = "#478cbf";
        ctx.lineWidth = 2;
        ctx.fillRect(0, floorY, gapLeft, 54);
        ctx.strokeRect(0, floorY, gapLeft, 54);
        ctx.fillRect(gapRight, floorY, w - gapRight, 54);
        ctx.strokeRect(gapRight, floorY, w - gapRight, 54);

        // Wall Slide Pillar
        ctx.fillRect(wallX, 55, 82, floorY - 55);
        ctx.strokeRect(wallX, 55, 82, floorY - 55);
        ctx.fillStyle = "#8da5f3";
        ctx.font = "bold 11px Consolas, monospace";
        ctx.fillText("WALL SLIDE", wallX + 6, 48);

        // Spikes / Pogo Target Pit
        ctx.fillStyle = st.pogoFlash > 0 ? "#ffffff" : "#ff7085";
        for (let px = gapLeft + 6; px < gapRight - 10; px += 18) {
          ctx.beginPath();
          ctx.moveTo(px, floorY + 26);
          ctx.lineTo(px + 9, floorY + 2);
          ctx.lineTo(px + 18, floorY + 26);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#ffca63";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText("Nhấn [J] Pogo Slash trên gai!", gapLeft + 22, floorY + 44);

        // Dash Ghosts
        for (let i = st.ghosts.length - 1; i >= 0; i--) {
          const g = st.ghosts[i];
          g.alpha -= 2.8 * dt;
          if (g.alpha <= 0) { st.ghosts.splice(i, 1); continue; }
          ctx.globalAlpha = g.alpha;
          drawGobot(ctx, g.x, g.y, 0, 1, 1, "#63b3ed");
        }
        ctx.globalAlpha = 1;

        // Sparks
        for (let i = st.sparks.length - 1; i >= 0; i--) {
          const sp = st.sparks[i];
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
          if (sp.life <= 0) { st.sparks.splice(i, 1); continue; }
          ctx.fillStyle = "#ffca63";
          ctx.fillRect(sp.x - 3, sp.y - 3, 6, 6);
        }

        // Player Knight
        const squashX = st.dashTimer > 0 ? 1.25 : (Math.abs(st.vy) > 220 ? 0.86 : 1);
        const squashY = st.dashTimer > 0 ? 0.78 : (Math.abs(st.vy) > 220 ? 1.15 : 1);
        drawGobot(ctx, st.x, st.y, st.vx * 0.0005, squashX, squashY, st.pogoFlash > 0 ? "#42ffc2" : "#478cbf");

        // Down-slash crescent arc
        if (st.slashTimer > 0) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(st.x, st.y + 12, 26, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
        ctx.restore();

        // Telemetry Overlay
        ctx.fillStyle = "rgba(24, 28, 35, 0.9)";
        roundRectPath(ctx, 12, 12, 315, 78, 8);
        ctx.fill();
        ctx.strokeStyle = "#39424f"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "#eef3f8"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(`vel: (${Math.round(st.vx)}, ${Math.round(st.vy)}) | DashCD: ${st.dashCd.toFixed(2)}s`, 22, 31);
        ctx.fillStyle = st.coyote > 0 ? "#42ffc2" : "#7f8b9c";
        ctx.fillText(`Coyote Timer: ${st.coyote.toFixed(2)}s / ${st.coyoteMax}s`, 22, 50);
        ctx.fillStyle = st.buffer > 0 ? "#ffca63" : "#7f8b9c";
        ctx.fillText(`Jump Buffer: ${st.buffer.toFixed(2)}s | WallSlide: ${st.onWall}`, 22, 69);
      }
    };
  };

  // 27. Godot 4 Editor Workspace, Gizmos & Import Nearest vs Linear Lab (E01 - E03)
  global.SIM_BUILDERS.editor_workspace_lab = function (root) {
    const st = {
      tool: "W", // Q=Select, W=Move, E=Rotate, R=Scale
      gridSnap: true,
      smartSnap: true,
      showGuides: true,
      texFilter: "Nearest", // Nearest vs Linear
      sx: 160, sy: 120, srot: 0, sscale: 2.2
    };
    const { canvas, controls, legend, dockPanel } = buildScaffold(root, "Godot 4 Editor — Viewport 2D Tools (Q/W/E/R), Snapping & Import Texture Filter", () => {
      st.tool = "W"; st.gridSnap = true; st.texFilter = "Nearest"; st.sx = 160; st.sy = 120; st.srot = 0; st.sscale = 2.2;
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `
        <div class="godot-dock-title">${nodeIcon("Node2D", 14)}<span>2D Toolbar &amp; Import Dock</span></div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;">
          ${[["Q", "Select (Q)"], ["W", "Move (W)"], ["E", "Rotate (E)"], ["R", "Scale (R)"]].map(([k, lbl]) => `
            <button type="button" class="btn btn-sm ${st.tool === k ? "btn-primary" : ""}" data-tool="${k}">${lbl}</button>
          `).join("")}
        </div>
        <div class="godot-inspector-row"><span>Grid Snap (16px)</span><button type="button" class="btn btn-sm ${st.gridSnap ? "btn-success" : ""}" id="ed-grid-btn">${st.gridSnap ? "ON" : "OFF"}</button></div>
        <div class="godot-inspector-row"><span>Smart Snap</span><button type="button" class="btn btn-sm ${st.smartSnap ? "btn-success" : ""}" id="ed-smart-btn">${st.smartSnap ? "ON" : "OFF"}</button></div>
        <div class="godot-inspector-row"><span>Rulers &amp; Guides</span><button type="button" class="btn btn-sm ${st.showGuides ? "btn-success" : ""}" id="ed-guide-btn">${st.showGuides ? "ON" : "OFF"}</button></div>
        <div class="godot-inspector-row"><span>Texture Filter</span><button type="button" class="btn btn-sm btn-gold" id="ed-tex-btn">${st.texFilter}</button></div>
      `;
      dockPanel.querySelectorAll("[data-tool]").forEach(b => {
        b.onclick = () => { st.tool = b.dataset.tool; renderDock(); };
      });
      dockPanel.querySelector("#ed-grid-btn").onclick = () => { st.gridSnap = !st.gridSnap; renderDock(); };
      dockPanel.querySelector("#ed-smart-btn").onclick = () => { st.smartSnap = !st.smartSnap; renderDock(); };
      dockPanel.querySelector("#ed-guide-btn").onclick = () => { st.showGuides = !st.showGuides; renderDock(); };
      dockPanel.querySelector("#ed-tex-btn").onclick = () => { st.texFilter = st.texFilter === "Nearest" ? "Linear" : "Nearest"; renderDock(); };
    }
    renderDock();
    addSlider(controls, "Rotation (deg)", -180, 180, 0, 5, v => st.srot = v);
    addSlider(controls, "Scale Zoom", 1.0, 3.6, 2.2, 0.2, v => st.sscale = v);

    let dragging = false;
    canvas.addEventListener("mousedown", () => dragging = true);
    const up = () => dragging = false;
    window.addEventListener("mouseup", up);
    canvas.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const r = canvas.getBoundingClientRect();
      let nx = e.clientX - r.left;
      let ny = e.clientY - r.top;
      if (st.gridSnap) { nx = Math.round(nx / 24) * 24; ny = Math.round(ny / 24) * 24; }
      st.sx = clamp(nx, 48, 360);
      st.sy = clamp(ny, 48, 360);
    });

    legend.innerHTML = `<strong>Mẹo Godot Docs:</strong> Kéo Sprite trong Viewport để thấy tác dụng <strong>Grid Snap</strong>; đổi <strong>Texture Filter</strong> giữa <em>Nearest</em> (Pixel Art sắc nét không nhòe) và <em>Linear</em> (làm mịn cho tranh vẽ HD).`;

    return {
      cleanup: () => window.removeEventListener("mouseup", up),
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 24, 24, 24);
        if (st.showGuides) {
          ctx.fillStyle = "#252b34";
          ctx.fillRect(0, 0, w, 18); ctx.fillRect(0, 0, 20, h);
          ctx.fillStyle = "#7f8b9c"; ctx.font = "9.5px Consolas, monospace";
          for (let rx = 24; rx < w; rx += 48) ctx.fillText(String(rx), rx - 8, 12);
          ctx.strokeStyle = "rgba(99, 179, 237, 0.5)"; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(st.sx, 18); ctx.lineTo(st.sx, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(20, st.sy); ctx.lineTo(w, st.sy); ctx.stroke();
          ctx.setLineDash([]);
        }
        drawGobot(ctx, st.sx, st.sy, st.srot * Math.PI / 180, st.sscale, st.sscale, "#478cbf");

        // Gizmo overlay by active tool
        if (st.tool === "W") {
          drawArrow(ctx, st.sx, st.sy, st.sx + 56, st.sy, "#ff7085", 2.5);
          drawArrow(ctx, st.sx, st.sy, st.sx, st.sy + 56, "#42ffc2", 2.5);
        } else if (st.tool === "E") {
          ctx.strokeStyle = "#ffca63"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(st.sx, st.sy, 46, 0, Math.PI * 2); ctx.stroke();
        } else if (st.tool === "R") {
          ctx.strokeStyle = "#8da5f3"; ctx.lineWidth = 1.5;
          ctx.strokeRect(st.sx - 20 * st.sscale, st.sy - 20 * st.sscale, 40 * st.sscale, 40 * st.sscale);
        }

        // Right-side Zoomed Texture Filter Comparison Box
        const bx = w - 210, by = 28;
        roundRectPath(ctx, bx, by, 192, 165, 8);
        ctx.fillStyle = "rgba(24, 28, 35, 0.94)"; ctx.fill();
        ctx.strokeStyle = "#4b5668"; ctx.stroke();
        ctx.fillStyle = "#ffca63"; ctx.font = "bold 11.5px Segoe UI, sans-serif";
        ctx.fillText(`Zoom 8x: ${st.texFilter}`, bx + 12, by + 22);
        const grid = [[1,0,1],[0,1,0],[1,1,1]];
        const cs = 26;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const on = grid[r][c];
            ctx.fillStyle = on ? (st.texFilter === "Nearest" ? "#63b3ed" : "#4b7b9e") : (st.texFilter === "Nearest" ? "#1d2229" : "#2f3e4f");
            ctx.fillRect(bx + 20 + c * cs, by + 34 + r * cs, cs, cs);
          }
        }
        ctx.fillStyle = "#b3becd"; ctx.font = "11px Segoe UI, sans-serif";
        ctx.fillText(st.texFilter === "Nearest" ? "Cạnh pixel sắc nét 100%!" : "Mép ảnh được làm mờ (Bilinear)", bx + 12, by + 138);
      }
    };
  };

  // 28. Godot 4 Inspector Dock, Revert & Project Stretch Simulator (E04 - E06)
  global.SIM_BUILDERS.editor_inspector_lab = function (root) {
    const DEFAULTS = { zIndex: 0, modulate: "#ffffff", oneWay: false, sharedRes: true, stretch: "canvas_items", aspect: "expand" };
    const st = Object.assign({}, DEFAULTS);
    const { controls, legend, dockPanel } = buildScaffold(root, "Godot 4 Inspector (Revert Arrows, Sub-Resource Unique & Stretch Mode)", () => {
      Object.assign(st, DEFAULTS);
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `
        <div class="godot-dock-title">${nodeIcon("Node", 14)}<span>Inspector Dock</span></div>
        <div class="godot-inspector-row">
          <span>Z Index: <strong>${st.zIndex}</strong></span>
          <div style="display:flex;gap:4px;">
            <button type="button" class="btn btn-sm" id="ins-z-dec">-</button>
            <button type="button" class="btn btn-sm" id="ins-z-inc">+</button>
            ${st.zIndex !== 0 ? `<button type="button" class="btn btn-sm btn-gold" id="rev-z" title="Revert">↺</button>` : ""}
          </div>
        </div>
        <div class="godot-inspector-row">
          <span>One Way Collision</span>
          <div>
            <button type="button" class="btn btn-sm ${st.oneWay ? "btn-success" : ""}" id="ins-ow">${st.oneWay ? "ON" : "OFF"}</button>
            ${st.oneWay ? `<button type="button" class="btn btn-sm btn-gold" id="rev-ow">↺</button>` : ""}
          </div>
        </div>
        <div class="godot-inspector-row">
          <span>Sub-Resource</span>
          <button type="button" class="btn btn-sm ${st.sharedRes ? "" : "btn-success"}" id="ins-uniq">${st.sharedRes ? "Shared" : "Unique"}</button>
        </div>
        <div class="godot-inspector-row">
          <span>Stretch Mode</span>
          <button type="button" class="btn btn-sm btn-primary" id="ins-str">${st.stretch}</button>
        </div>
        <div class="godot-inspector-row">
          <span>Aspect</span>
          <button type="button" class="btn btn-sm btn-primary" id="ins-asp">${st.aspect}</button>
        </div>
      `;
      dockPanel.querySelector("#ins-z-dec").onclick = () => { st.zIndex--; renderDock(); };
      dockPanel.querySelector("#ins-z-inc").onclick = () => { st.zIndex++; renderDock(); };
      if (dockPanel.querySelector("#rev-z")) dockPanel.querySelector("#rev-z").onclick = () => { st.zIndex = 0; renderDock(); };
      dockPanel.querySelector("#ins-ow").onclick = () => { st.oneWay = !st.oneWay; renderDock(); };
      if (dockPanel.querySelector("#rev-ow")) dockPanel.querySelector("#rev-ow").onclick = () => { st.oneWay = false; renderDock(); };
      dockPanel.querySelector("#ins-uniq").onclick = () => { st.sharedRes = !st.sharedRes; renderDock(); };
      dockPanel.querySelector("#ins-str").onclick = () => {
        const m = ["disabled", "canvas_items", "viewport"];
        st.stretch = m[(m.indexOf(st.stretch) + 1) % m.length];
        renderDock();
      };
      dockPanel.querySelector("#ins-asp").onclick = () => {
        const a = ["keep", "expand", "ignore"];
        st.aspect = a[(a.indexOf(st.aspect) + 1) % a.length];
        renderDock();
      };
    }
    renderDock();
    addButton(controls, "Đổi màu Sprite 1", "btn-gold", () => {
      st.modulate = st.modulate === "#ffffff" ? "#ffca63" : "#ffffff";
      renderDock();
    });

    legend.innerHTML = `<strong>Inspector Docs:</strong> Khi giá trị khác mặc định, biểu tượng <strong>Revert (↺)</strong> xuất hiện để đặt lại nhanh. Nếu <strong>Shared Sub-Resource</strong>, đổi màu Sprite 1 sẽ đổi luôn Sprite 2 cho đến khi bấm <strong>Make Unique</strong>!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        // Show 2 sprites demonstrating Z-Index + Sub-Resource sharing
        const boxColor = st.modulate === "#ffffff" ? "#478cbf" : st.modulate;
        const c2 = st.sharedRes ? boxColor : "#478cbf";
        const sprites = [
          { label: `Sprite A (Z=${st.zIndex})`, z: st.zIndex, x: w * 0.34, y: h * 0.42, c: boxColor },
          { label: "Sprite B (Z=0)", z: 0, x: w * 0.44, y: h * 0.48, c: c2 }
        ].sort((a, b) => a.z - b.z);

        sprites.forEach(s => {
          roundRectPath(ctx, s.x - 42, s.y - 42, 84, 84, 12);
          ctx.fillStyle = s.c; ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#181c23"; ctx.font = "bold 11px Segoe UI, sans-serif";
          ctx.fillText(s.label, s.x - 36, s.y + 4);
        });

        // Window Stretch Preview box on right
        const px = w * 0.6, py = 36, pw = w * 0.36, ph = h - 76;
        ctx.fillStyle = "#0f1318"; ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = "#63b3ed"; ctx.font = "bold 11.5px Consolas, monospace";
        ctx.fillText(`Stretch: ${st.stretch} | Aspect: ${st.aspect}`, px + 10, py + 22);
        if (st.aspect === "keep") {
          ctx.fillStyle = "#000"; ctx.fillRect(px + 6, py + 34, 24, ph - 44); ctx.fillRect(px + pw - 30, py + 34, 24, ph - 44);
          ctx.fillStyle = "#2d3540"; ctx.fillRect(px + 30, py + 34, pw - 60, ph - 44);
        } else {
          ctx.fillStyle = "#2d3540"; ctx.fillRect(px + 6, py + 34, pw - 12, ph - 44);
        }
        ctx.fillStyle = "#eef3f8"; ctx.font = "11.5px Segoe UI, sans-serif";
        ctx.fillText(st.aspect === "keep" ? "Giữ tỉ lệ (có viền đen)" : (st.aspect === "expand" ? "Mở rộng phủ kín" : "Kéo giãn méo hình"), px + 40, py + ph / 2 + 12);
      }
    };
  };

  // 29. TileSet Auto-Tiling, Animation Curves & UI StyleBoxFlat Lab (E07 - E09)
  global.SIM_BUILDERS.editor_tileset_theme_lab = function (root) {
    const st = {
      mode: "tileset", // tileset | stylebox | animcurve
      tiles: Array.from({ length: 6 }, () => Array(9).fill(0)),
      radius: 12, border: 3, bgHue: "#478cbf",
      curve: "Cubic", t: 0
    };
    st.tiles[3][2] = 1; st.tiles[3][3] = 1; st.tiles[3][4] = 1; st.tiles[4][2] = 1; st.tiles[4][3] = 1;

    const { canvas, controls, legend } = buildScaffold(root, "Godot Editor Không Code — TileSet Terrains / Animation Curves / Theme StyleBoxFlat", () => {
      st.radius = 12; st.border = 3; st.curve = "Cubic";
    });

    addButton(controls, "1. TileSet Terrains", "btn-primary", () => st.mode = "tileset");
    addButton(controls, "2. Theme StyleBoxFlat", "btn-gold", () => st.mode = "stylebox");
    addButton(controls, "3. Animation Curves", "btn-success", () => st.mode = "animcurve");
    addSlider(controls, "Bo góc (Corner Radius)", 0, 28, 12, 1, v => st.radius = v);
    addSlider(controls, "Viền (Border Width)", 0, 8, 3, 1, v => st.border = v);
    addButton(controls, "Đổi Curve (Nearest/Linear/Cubic)", "", () => {
      const c = ["Nearest", "Linear", "Cubic"];
      st.curve = c[(c.indexOf(st.curve) + 1) % c.length];
    });

    canvas.addEventListener("mousedown", (e) => {
      if (st.mode !== "tileset") return;
      const r = canvas.getBoundingClientRect();
      const gx = Math.floor((e.clientX - r.left - 40) / 48);
      const gy = Math.floor((e.clientY - r.top - 40) / 48);
      if (gy >= 0 && gy < 6 && gx >= 0 && gx < 9) {
        st.tiles[gy][gx] = st.tiles[gy][gx] ? 0 : 1;
      }
    });

    legend.innerHTML = `<strong>Thực hành Editor không code:</strong> Mục 1 bấm chuột lên lưới để sơn/xóa gạch <strong>TileSet Terrains</strong>; Mục 2 kéo thanh bo góc/viền cho <strong>StyleBoxFlat UI</strong>; Mục 3 so sánh nội suy Keyframe <strong>Nearest / Linear / Cubic</strong>.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        if (st.mode === "tileset") {
          ctx.fillStyle = "#ffca63"; ctx.font = "bold 12px Segoe UI, sans-serif";
          ctx.fillText("Click lên ô bất kỳ để bật/tắt Terrain Tile & Physics Layer:", 40, 24);
          for (let y = 0; y < 6; y++) {
            for (let x = 0; x < 9; x++) {
              const px = 40 + x * 48, py = 40 + y * 48;
              ctx.strokeStyle = "rgba(99,179,237,0.22)"; ctx.strokeRect(px, py, 48, 48);
              if (st.tiles[y][x]) {
                const topEmpty = y === 0 || !st.tiles[y - 1][x];
                ctx.fillStyle = "#5c4b3b"; ctx.fillRect(px, py, 48, 48);
                if (topEmpty) { ctx.fillStyle = "#42ffc2"; ctx.fillRect(px, py, 48, 10); }
                ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = 2; ctx.strokeRect(px + 2, py + 2, 44, 44);
              }
            }
          }
        } else if (st.mode === "stylebox") {
          const bw = 280, bh = 120, bx = w / 2 - bw / 2, by = h / 2 - bh / 2;
          roundRectPath(ctx, bx + 4, by + 6, bw, bh, st.radius);
          ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
          roundRectPath(ctx, bx, by, bw, bh, st.radius);
          ctx.fillStyle = "#2d3540"; ctx.fill();
          if (st.border > 0) {
            ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = st.border; ctx.stroke();
          }
          ctx.fillStyle = "#eef3f8"; ctx.font = "bold 15px Segoe UI, sans-serif";
          ctx.fillText("StyleBoxFlat UI Button", bx + 54, by + 56);
          ctx.fillStyle = "#b3becd"; ctx.font = "12px Consolas, monospace";
          ctx.fillText(`radius=${st.radius}px | border=${st.border}px`, bx + 56, by + 84);
        } else {
          st.t = (st.t + dt * 0.65) % 1;
          let prog = st.t;
          if (st.curve === "Nearest") prog = st.t < 0.5 ? 0 : 1;
          else if (st.curve === "Cubic") prog = st.t * st.t * (3 - 2 * st.t);
          const xStart = 80, xEnd = w - 90;
          ctx.strokeStyle = "#4b5668"; ctx.beginPath(); ctx.moveTo(xStart, h / 2); ctx.lineTo(xEnd, h / 2); ctx.stroke();
          drawGobot(ctx, lerp(xStart, xEnd, prog), h / 2, 0, 1.1, 1.1, "#42ffc2");
          ctx.fillStyle = "#ffca63"; ctx.font = "bold 14px Segoe UI, sans-serif";
          ctx.fillText(`Track Interpolation: ${st.curve} (t = ${st.t.toFixed(2)})`, 80, h / 2 - 50);
        }
      }
    };
  };

  // 30. Audio Bus, VisualShader Graph & Debugger/Export Simulator (E10 - E12)
  global.SIM_BUILDERS.editor_audio_shader_export_lab = function (root) {
    const st = {
      masterDb: 0, sfxDb: -6, reverb: true,
      shaderMix: 0.35, debugShapes: true, target: "Windows (.exe)"
    };
    const { controls, legend } = buildScaffold(root, "Godot 4 Bottom Panel — Audio Bus Dock, VisualShader & Debugger/Export", () => {
      st.masterDb = 0; st.sfxDb = -6; st.reverb = true; st.shaderMix = 0.35; st.debugShapes = true;
    });
    addSlider(controls, "Master (dB)", -40, 0, 0, 1, v => st.masterDb = v);
    addSlider(controls, "SFX (dB)", -40, 0, -6, 1, v => st.sfxDb = v);
    addToggle(controls, "Audio Reverb FX", true, v => st.reverb = v);
    addSlider(controls, "VisualShader Mix", 0, 1, 0.35, 0.05, v => st.shaderMix = v);
    addToggle(controls, "Visible Collision Shapes", true, v => st.debugShapes = v);
    addButton(controls, "Đổi Export Preset", "btn-primary", () => {
      const p = ["Windows (.exe)", "Web (HTML5 Wasm)", "Android (.apk)"];
      st.target = p[(p.indexOf(st.target) + 1) % p.length];
    });

    legend.innerHTML = `<strong>Tổng hợp công cụ không Code:</strong> Trái: kênh trộn âm <strong>Audio Bus</strong> (Master/SFX + Reverb); Giữa: đồ thị <strong>VisualShader</strong>; Phải: <strong>Debug Collision Shapes</strong> & <strong>Export Preset</strong>.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        // 1. Audio Buses (left)
        const b1 = (st.masterDb + 40) / 40, b2 = (st.sfxDb + 40) / 40;
        [["Master", b1, "#42ffc2"], ["SFX", b2, "#63b3ed"]].forEach(([lbl, pct, col], i) => {
          const x = 34 + i * 74;
          ctx.fillStyle = "#181c23"; ctx.fillRect(x, 42, 42, h - 96);
          ctx.fillStyle = col; ctx.fillRect(x + 4, 42 + (1 - pct) * (h - 96), 34, pct * (h - 96));
          ctx.fillStyle = "#eef3f8"; ctx.font = "bold 11px Consolas, monospace";
          ctx.fillText(lbl, x + 2, h - 32);
        });
        ctx.fillStyle = st.reverb ? "#ffca63" : "#7f8b9c"; ctx.font = "11px Segoe UI, sans-serif";
        ctx.fillText(st.reverb ? "FX: Reverb [ON]" : "FX: Dry", 34, 28);

        // 2. VisualShader Graph (center)
        const gx = w * 0.34, gw = w * 0.32;
        roundRectPath(ctx, gx, 28, gw, h - 56, 10);
        ctx.fillStyle = "#222831"; ctx.fill(); ctx.strokeStyle = "#4b5668"; ctx.stroke();
        ctx.fillStyle = "#ff8ccc"; ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.fillText("VisualShader (Fragment)", gx + 14, 52);
        drawGobot(ctx, gx + gw / 2, h / 2 + 12, 0, 1.5, 1.5, `rgb(${Math.round(lerp(71, 255, st.shaderMix))}, ${Math.round(lerp(140, 255, st.shaderMix))}, ${Math.round(lerp(191, 255, st.shaderMix))})`);
        if (st.debugShapes) {
          ctx.strokeStyle = "rgba(66, 255, 194, 0.85)"; ctx.lineWidth = 2;
          ctx.strokeRect(gx + gw / 2 - 26, h / 2 - 14, 52, 52);
        }

        // 3. Export & Monitors (right)
        const ex = w * 0.7, ew = w * 0.27;
        roundRectPath(ctx, ex, 28, ew, h - 56, 10);
        ctx.fillStyle = "#222831"; ctx.fill(); ctx.strokeStyle = "#42ffc2"; ctx.stroke();
        ctx.fillStyle = "#42ffc2"; ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.fillText("Debugger & Export", ex + 12, 52);
        ctx.fillStyle = "#eef3f8"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText("FPS: 60.0 | DrawCalls: 12", ex + 12, 84);
        ctx.fillText(`Preset: ${st.target}`, ex + 12, 112);
        ctx.fillStyle = "#ffca63";
        ctx.fillText("Main Scene: OK", ex + 12, 140);
      }
    };
  };
})(window);
