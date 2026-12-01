/* =========================================================
   Interactive Simulators Part 2 (Courses 3B - 8 & 3D Lab)
   ========================================================= */
(function (global) {
  "use strict";

  const { clamp, lerp, roundRectPath, drawGrid, drawArrow, drawGobot, buildScaffold, addSlider, addToggle, addButton, nodeIcon } = global.SimShared;

  // 13. Camera2D: Drag Margins, Limits, Smoothing & Trauma Shake (B15)
  global.SIM_BUILDERS.camera2d_lab = function (root) {
    const st = { px: 200, py: 165, camX: 200, camY: 165, smooth: 5.0, dragMargin: 36, useLimits: true, trauma: 0, dragging: false };
    const { canvas, controls, legend } = buildScaffold(root, "Camera2D — Kéo Player để xem Drag Margin, Smoothing, Limit & Trauma Shake", () => {
      st.px = 200; st.py = 165; st.camX = 200; st.camY = 165; st.trauma = 0; st.useLimits = true;
    });
    addSlider(controls, "Smoothing Speed", 1, 15, 5, 0.5, v => st.smooth = v);
    addSlider(controls, "Drag Margin", 0, 70, 36, 4, v => st.dragMargin = v);
    addToggle(controls, "Bật Limit Map", true, v => st.useLimits = v);
    addButton(controls, "Kích hoạt Screen Shake (Trauma)", "btn-gold", () => st.trauma = 1.0);

    canvas.addEventListener("mousedown", () => st.dragging = true);
    const onUp = () => st.dragging = false;
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      const r = canvas.getBoundingClientRect();
      st.px = clamp(e.clientX - r.left, 25, canvas.width - 25);
      st.py = clamp(e.clientY - r.top, 25, canvas.height - 25);
    });

    legend.innerHTML = `<strong>Camera2D:</strong> Khung đứt nét vàng là <em>Drag Margin</em> (Player đi trong vùng này Camera chưa đuổi). Viền đỏ là <em>Map Limit</em> chặn Camera không trượt ra ngoài bản đồ. Trauma rung trên <code class="inline">offset</code>!`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 0, 0);
        const mapL = 45, mapR = w - 45, mapT = 25, mapB = h - 25;
        const viewW = 190, viewH = 120;

        // Drag margin tracking
        let targetX = st.camX, targetY = st.camY;
        if (Math.abs(st.px - st.camX) > st.dragMargin) targetX = st.px - Math.sign(st.px - st.camX) * st.dragMargin;
        if (Math.abs(st.py - st.camY) > st.dragMargin) targetY = st.py - Math.sign(st.py - st.camY) * st.dragMargin;

        st.camX = lerp(st.camX, targetX, clamp(dt * st.smooth, 0, 1));
        st.camY = lerp(st.camY, targetY, clamp(dt * st.smooth, 0, 1));
        if (st.useLimits) {
          st.camX = clamp(st.camX, mapL + viewW / 2, mapR - viewW / 2);
          st.camY = clamp(st.camY, mapT + viewH / 2, mapB - viewH / 2);
        }

        st.trauma = Math.max(0, st.trauma - dt * 1.9);
        const shk = st.trauma * st.trauma * 14;
        const offX = (Math.random() - 0.5) * shk, offY = (Math.random() - 0.5) * shk;

        // Map Limit boundary
        ctx.strokeStyle = st.useLimits ? "#ff6b6b" : "rgba(255,107,107,0.25)";
        ctx.lineWidth = 2;
        ctx.strokeRect(mapL, mapT, mapR - mapL, mapB - mapT);

        // Camera Viewport Rect
        const cx = st.camX + offX, cy = st.camY + offY;
        ctx.strokeStyle = "#57b3ff"; ctx.lineWidth = 2.2;
        ctx.strokeRect(cx - viewW / 2, cy - viewH / 2, viewW, viewH);

        // Drag Margin box
        ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffbf3c";
        ctx.strokeRect(cx - st.dragMargin, cy - st.dragMargin, st.dragMargin * 2, st.dragMargin * 2);
        ctx.restore();

        drawGobot(ctx, st.px, st.py, 0, 0.9, 0.9, "#3bf39f");
        ctx.fillStyle = "#eef2ff"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(`Cam offset: (${offX.toFixed(1)}, ${offY.toFixed(1)}) | trauma: ${st.trauma.toFixed(2)}`, 14, h - 10);
      }
    };
  };

  // 14. TileMapLayer, Parallax2D & Y-Sort (B17)
  global.SIM_BUILDERS.tilemap_ysort = function (root) {
    const cols = 12, rows = 7, tileSz = 34;
    const grid = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (r === rows - 1 || c === 0 || c === cols - 1 ? 1 : 0)));
    const st = { ySort: true, footOrigin: true, playerX: 250, playerY: 140, camScroll: 0, dragging: false };

    const { canvas, controls, legend } = buildScaffold(root, "TileMapLayer (Click ô để vẽ gạch) + Y-Sort & Parallax2D", () => {
      st.ySort = true; st.footOrigin = true; st.playerX = 250; st.playerY = 140; st.camScroll = 0;
    });
    addToggle(controls, "y_sort_enabled", true, v => st.ySort = v);
    addToggle(controls, "Gốc Origin dưới chân", true, v => st.footOrigin = v);
    addSlider(controls, "Parallax2D Scroll X", -180, 180, 0, 5, v => st.camScroll = v);
    addSlider(controls, "Player Y (Kéo qua gốc cây)", 70, 210, 140, 2, v => st.playerY = v);

    canvas.addEventListener("click", (e) => {
      const r = canvas.getBoundingClientRect();
      const ox = (canvas.width - cols * tileSz) / 2, oy = 68;
      const c = Math.floor((e.clientX - r.left - ox) / tileSz);
      const row = Math.floor((e.clientY - r.top - oy) / tileSz);
      if (c >= 0 && c < cols && row >= 0 && row < rows) grid[row][c] = grid[row][c] ? 0 : 1;
    });

    legend.innerHTML = `<strong>Y-Sort 2.5D:</strong> Kéo thanh <em>Player Y</em> đi lên trên/xuống dưới gốc cây (Y=145). Khi bật <code class="inline">y_sort_enabled</code> và gốc Origin đặt dưới chân, Player đứng trên sẽ bị tán cây che đúng chiều sâu!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        ctx.fillStyle = "#10162b"; ctx.fillRect(0, 0, w, h);
        // Parallax2D Sky & Mountains at top
        ctx.fillStyle = "#1c274a"; ctx.fillRect(0, 0, w, 66);
        for (let i = -2; i <= 5; i++) {
          const mx = ((i * 150 - st.camScroll * 0.25) % (w + 180)) - 90;
          ctx.fillStyle = "#2b3968";
          ctx.beginPath(); ctx.moveTo(mx, 66); ctx.lineTo(mx + 65, 16); ctx.lineTo(mx + 130, 66); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "#ffbf3c"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(`Parallax2D scroll_scale = (0.25, 0) | offset: ${Math.round(-st.camScroll * 0.25)}`, 12, 20);

        // TileMapLayer Grid
        const ox = (w - cols * tileSz) / 2, oy = 68;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const tx = ox + c * tileSz, ty = oy + r * tileSz;
            ctx.strokeStyle = "rgba(87,179,255,0.16)"; ctx.strokeRect(tx, ty, tileSz, tileSz);
            if (grid[r][c]) {
              ctx.fillStyle = "#2b4a5e"; ctx.fillRect(tx + 1, ty + 1, tileSz - 2, tileSz - 2);
              ctx.fillStyle = "#3bf39f"; ctx.fillRect(tx + 1, ty + 1, tileSz - 2, 5);
            }
          }
        }

        // Y-Sort actors: Tree vs Player
        const treeX = ox + 5.5 * tileSz, treeFootY = 165;
        const drawTree = () => {
          ctx.fillStyle = "#7c5234"; ctx.fillRect(treeX - 8, treeFootY - 40, 16, 40);
          ctx.fillStyle = "#1e9e68"; ctx.beginPath(); ctx.arc(treeX, treeFootY - 48, 28, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffbf3c"; ctx.beginPath(); ctx.arc(treeX, st.footOrigin ? treeFootY : treeFootY - 35, 3.5, 0, Math.PI * 2); ctx.fill();
        };
        const drawPlayer = () => {
          const py = st.footOrigin ? st.playerY - 15 : st.playerY;
          drawGobot(ctx, treeX + 18, py, 0, 1, 1, "#57b3ff");
        };

        const pSortKey = st.footOrigin ? st.playerY : st.playerY - 15;
        const tSortKey = st.footOrigin ? treeFootY : treeFootY - 35;
        if (st.ySort && pSortKey < tSortKey) { drawPlayer(); drawTree(); }
        else { drawTree(); drawPlayer(); }
      }
    };
  };

  // 15. Lighting 2D (CanvasModulate, PointLight2D, LightOccluder2D) + GPUParticles2D (B18, B19)
  global.SIM_BUILDERS.lighting_2d_lab = function (root) {
    const st = { lx: 220, ly: 165, ambient: 0.14, energy: 1.0, showOccluder: true, blendAdd: true, particles: [], emitRate: 0 };
    const pillars = [{ x: 140, y: 105, w: 46, h: 46 }, { x: 315, y: 175, w: 54, h: 40 }];
    const { canvas, controls, legend } = buildScaffold(root, "CanvasModulate + PointLight2D + LightOccluder2D & GPUParticles2D", () => {
      st.ambient = 0.14; st.energy = 1.0; st.showOccluder = true; st.blendAdd = true;
    });
    addSlider(controls, "CanvasModulate Sáng", 0.05, 0.9, 0.14, 0.05, v => st.ambient = v);
    addSlider(controls, "PointLight2D Energy", 0.3, 1.8, 1.0, 0.1, v => st.energy = v);
    addToggle(controls, "LightOccluder2D Bóng đổ", true, v => st.showOccluder = v);
    addToggle(controls, "Blend: ADD (vs MIX)", true, v => st.blendAdd = v);
    addButton(controls, "Bắn GPUParticles2D (one_shot)", "btn-gold", () => {
      for (let i = 0; i < 32; i++) {
        const a = Math.random() * Math.PI * 2, spd = 45 + Math.random() * 140;
        st.particles.push({ x: st.lx, y: st.ly, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1 });
      }
    });

    canvas.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect(); st.lx = e.clientX - r.left; st.ly = e.clientY - r.top;
    });

    legend.innerHTML = `<strong>Bộ ba Ánh sáng 2D:</strong> <code class="inline">CanvasModulate</code> phủ màn đêm; <code class="inline">PointLight2D</code> chiếu sáng theo Texture (Add cộng sáng rực, Mix hòa tự nhiên); <code class="inline">LightOccluder2D</code> tạo bóng đen sau cột.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        // CanvasModulate tint
        ctx.fillStyle = `rgba(8, 10, 26, ${1 - st.ambient})`;
        ctx.fillRect(0, 0, w, h);

        // PointLight2D radial glow
        const grad = ctx.createRadialGradient(st.lx, st.ly, 8, st.lx, st.ly, 210);
        const alpha = clamp(0.68 * st.energy, 0.1, 0.98);
        grad.addColorStop(0, st.blendAdd ? `rgba(255, 224, 130, ${alpha})` : `rgba(180, 220, 255, ${alpha})`);
        grad.addColorStop(0.55, `rgba(255, 160, 70, ${alpha * 0.35})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(st.lx, st.ly, 210, 0, Math.PI * 2); ctx.fill();

        pillars.forEach(b => {
          if (st.showOccluder) {
            const c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
            ctx.fillStyle = "rgba(4, 6, 14, 0.94)";
            for (let i = 0; i < 4; i++) {
              const p1 = c[i], p2 = c[(i + 1) % 4];
              ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
              ctx.lineTo(p2[0] + (p2[0] - st.lx) * 6, p2[1] + (p2[1] - st.ly) * 6);
              ctx.lineTo(p1[0] + (p1[0] - st.lx) * 6, p1[1] + (p1[1] - st.ly) * 6);
              ctx.closePath(); ctx.fill();
            }
          }
          roundRectPath(ctx, b.x, b.y, b.w, b.h, 4);
          ctx.fillStyle = "#475569"; ctx.fill(); ctx.strokeStyle = "#cbd5e1"; ctx.stroke();
        });

        for (let i = st.particles.length - 1; i >= 0; i--) {
          const p = st.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; p.life -= dt * 1.4;
          if (p.life <= 0) { st.particles.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(255, 191, 60, ${p.life})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ffbf3c"; ctx.beginPath(); ctx.arc(st.lx, st.ly, 6, 0, Math.PI * 2); ctx.fill();
      }
    };
  };

  // 16. Audio 2D Spatial & Audio Bus Mixer Dock (B20)
  global.SIM_BUILDERS.audio_2d_lab = function (root) {
    const st = { lx: 220, ly: 170, sx: 270, sy: 165, maxDist: 180, masterVol: 1.0, sfxVol: 0.85, bgmVol: 0.65, dragging: false };
    const { canvas, controls, legend, dockPanel } = buildScaffold(root, "AudioStreamPlayer2D & Audio Bus Mixer Dock (Kéo Player gần/xa nguồn âm)", () => {
      st.lx = 160; st.ly = 170; st.maxDist = 180; st.masterVol = 1.0; st.sfxVol = 0.85; st.bgmVol = 0.65;
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("AudioStreamPlayer", 14)}<span>Audio Bus Dock (Editor)</span></div>`;
      addSlider(dockPanel, "Master Bus", 0, 1, st.masterVol, 0.05, v => st.masterVol = v);
      addSlider(dockPanel, "SFX Bus", 0, 1, st.sfxVol, 0.05, v => st.sfxVol = v);
      addSlider(dockPanel, "BGM Bus", 0, 1, st.bgmVol, 0.05, v => st.bgmVol = v);
    }
    renderDock();
    addSlider(controls, "max_distance (px)", 90, 260, 180, 10, v => st.maxDist = v);

    canvas.addEventListener("mousedown", () => st.dragging = true);
    const onUp = () => st.dragging = false;
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      const r = canvas.getBoundingClientRect();
      st.lx = clamp(e.clientX - r.left, 20, canvas.width - 20);
      st.ly = clamp(e.clientY - r.top, 20, canvas.height - 20);
    });

    legend.innerHTML = `<strong>Âm thanh định vị 2D:</strong> Kéo Player sang trái/phải nguồn <code class="inline">AudioStreamPlayer2D</code> để thấy âm lượng loa Trái/Phải (Stereo Pan) và suy giảm theo <code class="inline">max_distance</code>.`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        st.sx = w * 0.55; st.sy = h * 0.52;
        const dist = Math.hypot(st.lx - st.sx, st.ly - st.sy);
        const atten = clamp(1 - dist / st.maxDist, 0, 1) * st.sfxVol * st.masterVol;
        const pan = clamp((st.sx - st.lx) / 140, -1, 1); // -1 Left, +1 Right
        const leftGain = atten * clamp(1 - pan * 0.5, 0, 1);
        const rightGain = atten * clamp(1 + pan * 0.5, 0, 1);

        // Max distance ring
        ctx.beginPath(); ctx.arc(st.sx, st.sy, st.maxDist, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(87, 179, 255, 0.07)"; ctx.fill();
        ctx.strokeStyle = "#57b3ff"; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);

        // Sound source
        ctx.fillStyle = "#ffbf3c"; ctx.beginPath(); ctx.arc(st.sx, st.sy, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "11px Consolas, monospace"; ctx.textAlign = "center";
        ctx.fillText("AudioStreamPlayer2D (SFX)", st.sx, st.sy - 18);

        drawGobot(ctx, st.lx, st.ly, 0, 0.9, 0.9, "#3bf39f");
        ctx.fillText("Player (Tai nghe)", st.lx, st.ly + 28);

        // Stereo Meters
        ctx.textAlign = "left";
        ctx.fillStyle = "#14152a"; roundRectPath(ctx, 10, 10, 215, 62, 7); ctx.fill();
        ctx.fillStyle = "#eef2ff"; ctx.fillText(`Loa Trai (L): ${Math.round(leftGain * 100)}%`, 18, 29);
        ctx.fillStyle = "#3bf39f"; ctx.fillRect(128, 20, 82 * leftGain, 9);
        ctx.fillStyle = "#eef2ff"; ctx.fillText(`Loa Phai (R): ${Math.round(rightGain * 100)}%`, 18, 49);
        ctx.fillStyle = "#57b3ff"; ctx.fillRect(128, 40, 82 * rightGain, 9);
      }
    };
  };

  // 17. UI Anchors & ALL Containers (Center, Panel, Margin, Box, Grid) (B21)
  global.SIM_BUILDERS.ui_anchors = function (root) {
    const st = { vw: 420, vh: 245, preset: "CENTER", container: "VBOX", margin: 14, useCenter: true, usePanel: true };
    const { controls, legend } = buildScaffold(root, "Control Anchors & CenterContainer / PanelContainer / MarginContainer", () => {
      st.vw = 420; st.vh = 245; st.preset = "CENTER"; st.container = "VBOX"; st.margin = 14; st.useCenter = true; st.usePanel = true;
    });
    addSlider(controls, "Viewport W", 230, 520, 420, 10, v => st.vw = v);
    addSlider(controls, "Viewport H", 160, 285, 245, 5, v => st.vh = v);
    addSlider(controls, "MarginContainer", 4, 28, 14, 2, v => st.margin = v);
    addToggle(controls, "CenterContainer", true, v => st.useCenter = v);
    addToggle(controls, "PanelContainer", true, v => st.usePanel = v);

    const cSel = document.createElement("select"); cSel.className = "btn btn-sm";
    [["VBOX", "VBoxContainer"], ["HBOX", "HBoxContainer"], ["GRID", "GridContainer (2 cols)"]].forEach(([v, t]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = t; cSel.appendChild(o);
    });
    cSel.onchange = () => st.container = cSel.value;
    controls.appendChild(cSel);

    legend.innerHTML = `<strong>Chuỗi UI chuẩn GDQuest:</strong> <code class="inline">CenterContainer</code> căn giữa màn hình; <code class="inline">PanelContainer</code> tự co giãn khung nền vừa khít nội dung; <code class="inline">MarginContainer</code> tạo lề đệm xung quanh!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        ctx.fillStyle = "#0e1022"; ctx.fillRect(0, 0, w, h);
        const vx = (w - st.vw) / 2, vy = (h - st.vh) / 2;
        roundRectPath(ctx, vx, vy, st.vw, st.vh, 8);
        ctx.fillStyle = "#181d38"; ctx.fill(); ctx.strokeStyle = "#57b3ff"; ctx.lineWidth = 2; ctx.stroke();

        const pw = st.container === "HBOX" ? Math.min(st.vw - 24, 280) : 200;
        const ph = st.container === "HBOX" ? 72 + st.margin * 2 : 126 + st.margin * 2;
        const px = st.useCenter ? vx + (st.vw - pw) / 2 : vx + 16;
        const py = st.useCenter ? vy + (st.vh - ph) / 2 : vy + 16;

        // PanelContainer visual
        if (st.usePanel) {
          roundRectPath(ctx, px, py, pw, ph, 10);
          ctx.fillStyle = "#292b47"; ctx.fill(); ctx.strokeStyle = "#8eef97"; ctx.lineWidth = 2; ctx.stroke();
        }
        // MarginContainer inner guide
        const mx = px + st.margin, my = py + st.margin, mw = pw - st.margin * 2, mh = ph - st.margin * 2;
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = "#ffbf3c";
        ctx.strokeRect(mx, my, mw, mh); ctx.restore();

        const items = ["Play", "Shop", "Opt", "Quit"];
        const gap = 6;
        items.forEach((lbl, idx) => {
          let bx, by, bw, bh;
          if (st.container === "HBOX") {
            bw = (mw - gap * 3) / 4; bh = mh; bx = mx + idx * (bw + gap); by = my;
          } else if (st.container === "VBOX") {
            bw = mw; bh = (mh - gap * 3) / 4; bx = mx; by = my + idx * (bh + gap);
          } else {
            bw = (mw - gap) / 2; bh = (mh - gap) / 2;
            bx = mx + (idx % 2) * (bw + gap); by = my + Math.floor(idx / 2) * (bh + gap);
          }
          roundRectPath(ctx, bx, by, Math.max(10, bw), Math.max(10, bh), 5);
          ctx.fillStyle = "#35385c"; ctx.fill(); ctx.strokeStyle = "#57b3ff"; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "11px Segoe UI"; ctx.textAlign = "center";
          ctx.fillText(lbl, bx + bw / 2, by + bh / 2 + 4);
        });
        ctx.textAlign = "left";
      }
    };
  };

  // 18. CanvasLayer HUD & Process Mode Pause Lab (B22)
  global.SIM_BUILDERS.hud_pause_lab = function (root) {
    const st = { paused: false, pauseMenuMode: "ALWAYS", worldX: 80, dir: 1, hp: 80, camX: 0 };
    const { controls, legend, dockPanel } = buildScaffold(root, "CanvasLayer HUD & Inspector Process Mode (Khi Pause Game)", () => {
      st.paused = false; st.pauseMenuMode = "ALWAYS"; st.hp = 80; st.camX = 0;
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("CanvasLayer", 14)}<span>Inspector &gt; PauseMenu</span></div>`;
      const lbl = document.createElement("div"); lbl.style.cssText = "font-size:11.5px;color:#aab2d6;margin-bottom:6px;";
      lbl.textContent = "Node -> Process -> Mode:";
      dockPanel.appendChild(lbl);
      [["INHERIT", "Inherit (Đóng băng khi Pause)"], ["PAUSABLE", "Pausable (Đóng băng)"], ["ALWAYS", "Always (Vẫn bấm được!)"]].forEach(([m, t]) => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "godot-node-btn" + (st.pauseMenuMode === m ? " selected" : "");
        const txt = document.createElement("span"); txt.textContent = t;
        b.innerHTML = nodeIcon("Control", 14);
        b.appendChild(txt);
        b.onclick = () => { st.pauseMenuMode = m; renderDock(); };
        dockPanel.appendChild(b);
      });
    }
    renderDock();
    addButton(controls, "Toggle get_tree().paused", "btn-gold", () => st.paused = !st.paused);
    addButton(controls, "Click 'Resume' trên PauseMenu", "btn-primary", () => {
      if (!st.paused) return;
      if (st.pauseMenuMode === "ALWAYS") st.paused = false;
    });
    addSlider(controls, "Camera2D World X", -80, 80, 0, 5, v => st.camX = v);

    legend.innerHTML = `<strong>CanvasLayer & Process Mode:</strong> Kéo <em>Camera2D</em> sẽ thấy thế giới trôi đi còn HUD trong <code class="inline">CanvasLayer</code> đứng im! Khi bật Pause, nếu PauseMenu để <em>Inherit</em> thì nút Resume bị khóa cứng — phải đổi sang <strong>Always</strong>!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2 - st.camX, h / 2);
        if (!st.paused) {
          st.worldX += st.dir * 80 * dt;
          if (st.worldX > w - 55) { st.worldX = w - 55; st.dir = -1; }
          if (st.worldX < 55) { st.worldX = 55; st.dir = 1; }
        }
        drawGobot(ctx, st.worldX - st.camX, h * 0.65, 0, 1, 1, "#57b3ff");

        // CanvasLayer HUD (immune to Camera2D)
        roundRectPath(ctx, 12, 12, 175, 34, 7);
        ctx.fillStyle = "rgba(20, 21, 42, 0.9)"; ctx.fill(); ctx.strokeStyle = "#8eef97"; ctx.stroke();
        ctx.fillStyle = "#3bf39f"; ctx.fillRect(20, 24, 155 * (st.hp / 100), 10);
        ctx.fillStyle = "#fff"; ctx.font = "11px Consolas, monospace";
        ctx.fillText("CanvasLayer HUD (Cố định)", 18, 22);

        if (st.paused) {
          ctx.fillStyle = "rgba(10, 12, 24, 0.68)"; ctx.fillRect(0, 0, w, h);
          roundRectPath(ctx, w / 2 - 110, h / 2 - 48, 220, 96, 10);
          ctx.fillStyle = "#1f2036"; ctx.fill();
          ctx.strokeStyle = st.pauseMenuMode === "ALWAYS" ? "#3bf39f" : "#ff6b6b"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 13px Segoe UI";
          ctx.fillText("GAME PAUSED", w / 2, h / 2 - 16);
          ctx.fillStyle = st.pauseMenuMode === "ALWAYS" ? "#3bf39f" : "#ff6b6b"; ctx.font = "11.5px Consolas, monospace";
          ctx.fillText(st.pauseMenuMode === "ALWAYS" ? "[Resume] Đang hoạt động!" : "[Resume] BỊ ĐÓNG BĂNG!", w / 2, h / 2 + 16);
          ctx.textAlign = "left";
        }
      }
    };
  };

  // 19. Finite State Machine Node Graph (B23)
  global.SIM_BUILDERS.fsm_visualizer = function (root) {
    const st = { current: "IDLE", trace: ["_ready() -> IDLE.enter()"] };
    const { controls, legend } = buildScaffold(root, "Finite State Machine (FSM) — Theo dõi enter() / exit() khi chuyển trạng thái", () => {
      st.current = "IDLE"; st.trace = ["Reset -> IDLE.enter()"];
    });
    function go(next) {
      if (st.current === next) return;
      st.trace.unshift(`${st.current}.exit() -> ${next}.enter()`);
      if (st.trace.length > 4) st.trace.pop();
      st.current = next;
    }
    ["IDLE", "RUN", "JUMP", "DASH", "ATTACK"].forEach(s => {
      addButton(controls, `transition_to(${s})`, s === "DASH" || s === "ATTACK" ? "btn-gold" : "", () => go(s));
    });
    legend.innerHTML = `<strong>Kiến trúc FSM sạch:</strong> Tại 1 thời điểm chỉ có DUY NHẤT <code class="inline">current_state</code> được chạy <code class="inline">physics_update(delta)</code>, loại bỏ hoàn toàn xung đột giữa biến cờ bool!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 36, w / 2, h / 2);
        const nodes = [
          { name: "IDLE", x: w * 0.2, y: h * 0.35 },
          { name: "RUN", x: w * 0.5, y: h * 0.25 },
          { name: "JUMP", x: w * 0.8, y: h * 0.35 },
          { name: "DASH", x: w * 0.35, y: h * 0.65 },
          { name: "ATTACK", x: w * 0.68, y: h * 0.65 }
        ];
        const edges = [[0,1],[1,2],[1,3],[0,4],[1,4],[2,0],[3,0],[4,0]];
        edges.forEach(([a, b]) => {
          ctx.strokeStyle = "rgba(87, 179, 255, 0.25)"; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
        });
        nodes.forEach(n => {
          const act = n.name === st.current;
          roundRectPath(ctx, n.x - 46, n.y - 20, 92, 40, 9);
          ctx.fillStyle = act ? "#1e9e68" : "#1f2036"; ctx.fill();
          ctx.strokeStyle = act ? "#3bf39f" : "#494d7a"; ctx.lineWidth = act ? 2.5 : 1.5; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "bold 12px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText(n.name, n.x, n.y + 4);
        });
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(17,18,36,0.9)"; roundRectPath(ctx, 14, h - 76, w - 28, 66, 7); ctx.fill();
        ctx.font = "11px Consolas, monospace";
        st.trace.forEach((line, idx) => {
          ctx.fillStyle = idx === 0 ? "#3bf39f" : "#7b84ad";
          ctx.fillText(line, 24, h - 56 + idx * 14);
        });
      }
    };
  };

  // 20. Custom Resource (.tres) & Save/Load JSON user:// Lab (B24, B25)
  global.SIM_BUILDERS.resource_save_lab = function (root) {
    const resources = [
      { id: "sword_fire.tres", title: "Kiếm Lửa", damage: 35, rarity: "Rare" },
      { id: "potion_hp.tres", title: "Bình Máu Lớn", damage: -50, rarity: "Common" },
      { id: "bow_wind.tres", title: "Cung Gió", damage: 24, rarity: "Epic" }
    ];
    const st = { level: 3, gold: 250, inv: ["sword_fire.tres"], savedJson: "(Chưa lưu file user://save.json)" };
    const { controls, legend, dockPanel } = buildScaffold(root, "Custom Resource (.tres) & Lưu/Tải File JSON tại user://save.json", () => {
      st.level = 3; st.gold = 250; st.inv = ["sword_fire.tres"]; st.savedJson = "(Đã đặt lại)";
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("Resource", 14)}<span>Resource (.tres) Files</span></div>`;
      resources.forEach(r => {
        const b = document.createElement("button"); b.type = "button"; b.className = "godot-node-btn";
        const txt = document.createElement("span"); txt.textContent = `+ ${r.id} (dmg:${r.damage})`;
        b.innerHTML = nodeIcon("Object", 14);
        b.appendChild(txt);
        b.onclick = () => { if (st.inv.length < 4) st.inv.push(r.id); };
        dockPanel.appendChild(b);
      });
    }
    renderDock();
    addButton(controls, "gold += 100", "", () => st.gold += 100);
    addButton(controls, "Save -> user://save.json", "btn-success", () => {
      st.savedJson = JSON.stringify({ level: st.level, gold: st.gold, inv: st.inv });
    });
    addButton(controls, "Xóa RAM (Reset)", "", () => { st.level = 1; st.gold = 0; st.inv = []; });
    addButton(controls, "Load <- user://save.json", "btn-primary", () => {
      try {
        const d = JSON.parse(st.savedJson);
        st.level = d.level; st.gold = d.gold; st.inv = d.inv;
      } catch (e) {}
    });

    legend.innerHTML = `<strong>Resource & Save/Load:</strong> Tách dữ liệu Item thành Resource <code class="inline">.tres</code> dùng chung. Khi lưu tiến trình chơi, luôn chuyển thành Dictionary -> <code class="inline">JSON.stringify()</code> và ghi vào <code class="inline">user://</code> (không ghi vào <code class="inline">res://</code>!).`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 36, w / 2, h / 2);
        roundRectPath(ctx, 18, 20, w - 36, 130, 9);
        ctx.fillStyle = "#1f2036"; ctx.fill(); ctx.strokeStyle = "#57b3ff"; ctx.stroke();
        ctx.fillStyle = "#ffbf3c"; ctx.font = "bold 12.5px Consolas, monospace";
        ctx.fillText(`RAM Hiện Tại | Level: ${st.level} | Gold: ${st.gold}`, 30, 46);
        ctx.fillStyle = "#eef2ff"; ctx.font = "12px Consolas, monospace";
        ctx.fillText(`Inventory (${st.inv.length}/4): [${st.inv.join(", ")}]`, 30, 74);

        roundRectPath(ctx, 18, 170, w - 36, 125, 9);
        ctx.fillStyle = "#14152a"; ctx.fill(); ctx.strokeStyle = "#3bf39f"; ctx.stroke();
        ctx.fillStyle = "#3bf39f"; ctx.font = "bold 12px Consolas, monospace";
        ctx.fillText("Nội dung ổ cứng: user://save.json", 30, 196);
        ctx.fillStyle = "#ffe580"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(st.savedJson.slice(0, 62), 30, 224);
        if (st.savedJson.length > 62) ctx.fillText(st.savedJson.slice(62, 124), 30, 244);
      }
    };
  };

  // 21. Interactive Scene Tree + Autoload & EventBus (B26)
  global.SIM_BUILDERS.autoload_tree_lab = function (root) {
    const st = { currentLevel: "Level_1", score: 0, coins: 0, selectedNode: "GameManager", log: "Click Node trong Scene Tree để tương tác hoặc đổi màn!" };
    const { controls, legend, dockPanel } = buildScaffold(root, "Interactive Scene Tree — Autoload sống sót khi change_scene_to_file()", () => {
      st.currentLevel = "Level_1"; st.score = 0; st.coins = 0; st.selectedNode = "GameManager"; renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("Node", 14)}<span>SceneTree (/root)</span></div>`;
      const tree = [
        { id: "root", lbl: "root (Window)", indent: 0, tag: "Root", icon: "Window" },
        { id: "GameManager", lbl: "GameManager", indent: 1, tag: "Autoload", icon: "Node", hasScript: true },
        { id: "EventBus", lbl: "EventBus", indent: 1, tag: "Autoload", icon: "Signals" },
        { id: st.currentLevel, lbl: `${st.currentLevel} (CurrentScene)`, indent: 1, tag: "Scene", icon: "Node2D" },
        { id: "Player", lbl: "Player", indent: 2, tag: "Node2D", icon: "CharacterBody2D" }
      ];
      tree.forEach(n => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "godot-node-btn" + (st.selectedNode === n.id ? " selected" : "");
        b.style.paddingLeft = `${8 + n.indent * 14}px`;
        const txt = document.createElement("span"); txt.textContent = `${n.lbl} [${n.tag}]`;
        b.innerHTML = nodeIcon(n.icon, 15) + (n.hasScript ? nodeIcon("Script", 12) : "");
        b.appendChild(txt);
        b.onclick = () => { st.selectedNode = n.id; renderDock(); };
        dockPanel.appendChild(b);
      });
    }
    renderDock();

    addButton(controls, "EventBus.score_added.emit(50)", "btn-gold", () => { st.score += 50; st.coins += 1; st.log = "EventBus phát tín hiệu -> GameManager giữ điểm: " + st.score; });
    addButton(controls, "change_scene_to_file(Level_2)", "btn-primary", () => {
      st.currentLevel = st.currentLevel === "Level_1" ? "Level_2" : "Level_1";
      st.log = `Đổi cảnh sang ${st.currentLevel}! GameManager & EventBus KHÔNG bị xóa!`;
      renderDock();
    });

    legend.innerHTML = `<strong>Bí quyết Autoload:</strong> Khi gọi <code class="inline">change_scene_to_file()</code>, chỉ nhánh <code class="inline">Level_1</code> bị thay thế; các Autoload nằm trên <code class="inline">/root</code> luôn tồn tại xuyên suốt game!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 36, w / 2, h / 2);
        roundRectPath(ctx, 20, 20, w - 40, 85, 9);
        ctx.fillStyle = "#1f2036"; ctx.fill(); ctx.strokeStyle = "#ffbf3c"; ctx.stroke();
        ctx.fillStyle = "#ffbf3c"; ctx.font = "bold 12px Consolas, monospace";
        ctx.fillText(`Autoload Persistent Nodes (Bất tử qua mọi màn chơi)`, 32, 44);
        ctx.fillStyle = "#3bf39f"; ctx.fillText(`GameManager.score = ${st.score} | coins = ${st.coins}`, 32, 70);

        roundRectPath(ctx, 20, 125, w - 40, 120, 9);
        ctx.fillStyle = "#18243d"; ctx.fill(); ctx.strokeStyle = "#57b3ff"; ctx.stroke();
        ctx.fillStyle = "#57b3ff"; ctx.font = "bold 13px Consolas, monospace";
        ctx.fillText(`Current Scene: ${st.currentLevel}.tscn`, 32, 152);
        drawGobot(ctx, w / 2, 196, 0, 1, 1, st.currentLevel === "Level_1" ? "#3bf39f" : "#a78bfa");

        ctx.fillStyle = "#eef2ff"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(`Node đang chọn: ${st.selectedNode}`, 24, h - 30);
        ctx.fillStyle = "#ffbf3c"; ctx.fillText(st.log, 24, h - 12);
      }
    };
  };

  // 22. Interactive Scene Tree + Navigation2D & Path2D Lab (B27, B28)
  global.SIM_BUILDERS.nav_tree_lab = function (root) {
    const st = { mode: "NAV", baked: true, obstacleOn: true, ratio: 0.2, targetX: 90, targetY: 230, ex: 340, ey: 80, dragging: false };
    const { canvas, controls, legend, dockPanel } = buildScaffold(root, "Interactive Node Tree: NavigationRegion2D / NavigationAgent2D & Path2D", () => {
      st.baked = true; st.obstacleOn = true; st.targetX = 90; st.targetY = 230; st.ex = 340; st.ey = 80; renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("Node2D", 14)}<span>Scene Tree (LevelAI)</span></div>`;
      [
        ["NAV", "NavigationRegion2D (Bake NavMesh)", "NavigationRegion2D"],
        ["OBS", "NavigationObstacle2D (Tường chắn)", "NavigationObstacle2D"],
        ["PATH", "Path2D -> PathFollow2D (Tuần tra)", "Path2D"]
      ].forEach(([k, t, icon]) => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "godot-node-btn" + (st.mode === k ? " selected" : "");
        const txt = document.createElement("span"); txt.textContent = t;
        b.innerHTML = nodeIcon(icon, 15);
        b.appendChild(txt);
        b.onclick = () => { st.mode = k; renderDock(); };
        dockPanel.appendChild(b);
      });
    }
    renderDock();
    addButton(controls, "Bake NavigationPolygon", "btn-success", () => st.baked = true);
    addToggle(controls, "Bật Tường Chướng Ngại", true, v => st.obstacleOn = v);
    addSlider(controls, "PathFollow2D progress_ratio", 0, 1, 0.2, 0.02, v => { st.mode = "PATH"; st.ratio = v; });

    canvas.addEventListener("mousedown", () => st.dragging = true);
    const onUp = () => st.dragging = false;
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      const r = canvas.getBoundingClientRect();
      st.targetX = clamp(e.clientX - r.left, 25, canvas.width - 25);
      st.targetY = clamp(e.clientY - r.top, 25, canvas.height - 25);
    });

    legend.innerHTML = `<strong>Path2D vs NavigationAgent2D:</strong> Chọn <code class="inline">PathFollow2D</code> để trượt theo đường ray cố định; chọn <code class="inline">NavigationRegion2D</code> và kéo mục tiêu xanh để xem AI tự vòng qua tường!`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 0, 0);
        // Walkable NavMesh tint
        if (st.baked) {
          ctx.fillStyle = "rgba(59, 243, 159, 0.09)";
          ctx.fillRect(24, 24, w - 48, h - 48);
        }
        const wall = { x: w * 0.45, y: 80, w: 32, h: 160 };
        if (st.obstacleOn) {
          roundRectPath(ctx, wall.x, wall.y, wall.w, wall.h, 4);
          ctx.fillStyle = "#334155"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.stroke();
        }
        // Path2D curve
        ctx.strokeStyle = "#ffbf3c"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.5, w * 0.34, h * 0.28, 0, 0, Math.PI * 2); ctx.stroke();

        if (st.mode === "PATH") {
          const ang = st.ratio * Math.PI * 2;
          const fx = w * 0.5 + Math.cos(ang) * (w * 0.34), fy = h * 0.5 + Math.sin(ang) * (h * 0.28);
          drawGobot(ctx, fx, fy, ang + Math.PI / 2, 0.9, 0.9, "#ffbf3c");
        } else {
          // Nav path waypoints around wall
          const pts = [[st.ex, st.ey]];
          if (st.obstacleOn && ((st.ex > wall.x && st.targetX < wall.x + wall.w) || (st.ex < wall.x && st.targetX > wall.x))) {
            const topGap = Math.abs(st.ey - 52) + Math.abs(st.targetY - 52);
            const botGap = Math.abs(st.ey - (h - 40)) + Math.abs(st.targetY - (h - 40));
            pts.push([wall.x + 16, topGap < botGap ? 48 : h - 42]);
          }
          pts.push([st.targetX, st.targetY]);
          ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = "#3bf39f"; ctx.lineWidth = 2.2;
          ctx.beginPath(); pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)); ctx.stroke(); ctx.restore();
          if (pts.length > 1) {
            const dx = pts[1][0] - st.ex, dy = pts[1][1] - st.ey, d = Math.hypot(dx, dy);
            if (d > 4) { st.ex += (dx / d) * 65 * dt; st.ey += (dy / d) * 65 * dt; }
          }
          drawGobot(ctx, st.targetX, st.targetY, 0, 0.9, 0.9, "#57b3ff");
          drawGobot(ctx, st.ex, st.ey, 0, 0.9, 0.9, "#ff6b6b");
        }
      }
    };
  };

  // 23. Object Pooling & MultiMeshInstance2D Profiler (B29, B30, B33)
  global.SIM_BUILDERS.pooling_multimesh_lab = function (root) {
    const st = { usePool: true, pool: Array.from({ length: 12 }, () => ({ active: false, x: 40, y: 120 })), allocCount: 0, multiCount: 500, mode: "POOL" };
    const { controls, legend } = buildScaffold(root, "Object Pooling (Tái sử dụng mảng đạn) & MultiMeshInstance2D", () => {
      st.allocCount = 0; st.pool.forEach(p => p.active = false);
    });
    addToggle(controls, "Chế độ Object Pool (Tắt = instantiate mới)", true, v => { st.usePool = v; st.allocCount = 0; });
    addButton(controls, "Bắn loạt 3 viên đạn", "btn-primary", () => {
      st.mode = "POOL";
      for (let k = 0; k < 3; k++) {
        const freeSlot = st.pool.find(s => !s.active);
        if (freeSlot) {
          freeSlot.active = true; freeSlot.x = 55; freeSlot.y = 85 + k * 25;
          if (!st.usePool) st.allocCount += 1;
        }
      }
    });
    addSlider(controls, "MultiMeshInstance2D Count", 100, 4000, 500, 100, v => { st.mode = "MULTI"; st.multiCount = v; });

    legend.innerHTML = `<strong>Hiệu năng 60 FPS:</strong> Với <em>Object Pool</em>, mảng 12 ô đạn tạo sẵn 1 lần duy nhất và tái sử dụng mãi (0 Allocation). Với <code class="inline">MultiMeshInstance2D</code>, vẽ 4.000 vật thể chỉ tốn đúng <strong>1 Draw Call</strong>!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 0, 0);
        if (st.mode === "MULTI") {
          const shown = Math.min(450, Math.round(st.multiCount / 9));
          ctx.fillStyle = "#3bf39f";
          for (let i = 0; i < shown; i++) {
            const gx = 24 + ((i * 37) % (w - 48)), gy = 45 + ((i * 23) % (h - 90));
            ctx.fillRect(gx, gy, 4, 10);
          }
          ctx.fillStyle = "rgba(17,18,36,0.9)"; roundRectPath(ctx, 14, 12, w - 28, 32, 6); ctx.fill();
          ctx.fillStyle = "#ffbf3c"; ctx.font = "12px Consolas, monospace";
          ctx.fillText(`MultiMeshInstance2D: ${st.multiCount} ban sao -> Draw Calls: 1 (vs ${st.multiCount} neu dung Sprite2D!)`, 24, 32);
          return;
        }

        // Object Pool Bullet Arena + VisibleOnScreenNotifier2D boundary
        const screenRight = w - 60;
        ctx.strokeStyle = "#ff6b6b"; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(screenRight, 20); ctx.lineTo(screenRight, h - 85); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = "#ff6b6b"; ctx.font = "10.5px Consolas, monospace";
        ctx.fillText("VisibleOnScreen", screenRight - 96, 34);

        st.pool.forEach(b => {
          if (!b.active) return;
          b.x += 220 * dt;
          if (b.x > screenRight) b.active = false; // recycle on screen_exited!
          ctx.fillStyle = "#ffbf3c"; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
        });

        // Draw Pool Memory Slots at bottom
        ctx.fillStyle = "#eef2ff"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(`Pool Array (12 slots) | New Allocations: ${st.allocCount}`, 20, h - 62);
        const sw = (w - 40) / 12;
        st.pool.forEach((slot, idx) => {
          roundRectPath(ctx, 20 + idx * sw + 2, h - 50, sw - 4, 32, 5);
          ctx.fillStyle = slot.active ? "#1e9e68" : "#1f2036"; ctx.fill();
          ctx.strokeStyle = slot.active ? "#3bf39f" : "#494d7a"; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.textAlign = "center";
          ctx.fillText(slot.active ? "ON" : "FREE", 20 + idx * sw + sw / 2, h - 30);
        });
        ctx.textAlign = "left";
      }
    };
  };

  // 24. Godot Node Tree + Inspector ShaderMaterial & BackBufferCopy & lerp() Lab (B31, B34)
  global.SIM_BUILDERS.shader_editor_lab = function (root) {
    const st = {
      selectedNode: "HeroSprite",
      heroMat: "HIT_FLASH",
      glassMat: "REFRACT",
      useBackBuffer: true,
      flashAmt: 0.7,
      dissolveAmt: 0.3
    };
    const { controls, legend, dockPanel } = buildScaffold(root, "Godot Node Tree + Inspector ShaderMaterial, lerp() & BackBufferCopy", () => {
      st.selectedNode = "HeroSprite"; st.heroMat = "HIT_FLASH"; st.useBackBuffer = true; st.flashAmt = 0.7; st.dissolveAmt = 0.3; renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("CanvasItem", 14)}<span>Scene Tree &amp; Material</span></div>`;
      [
        ["HeroSprite", "Sprite2D (Hero)", "Sprite2D"],
        ["BackBufferCopy", "BackBufferCopy", "BackBufferCopy"],
        ["GlassSprite", "Sprite2D (Mặt nước)", "Sprite2D"]
      ].forEach(([id, lbl, icon]) => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "godot-node-btn" + (st.selectedNode === id ? " selected" : "");
        const txt = document.createElement("span"); txt.textContent = lbl;
        b.innerHTML = nodeIcon(icon, 15);
        b.appendChild(txt);
        b.onclick = () => { st.selectedNode = id; renderDock(); };
        dockPanel.appendChild(b);
      });
      const matSel = document.createElement("select"); matSel.className = "btn btn-sm"; matSel.style.cssText = "width:100%;margin-top:8px;";
      [["NONE", "Material: Empty"], ["HIT_FLASH", "Shader: HitFlash (lerp)"], ["DISSOLVE", "Shader: Dissolve"], ["REFRACT", "Shader: ScreenDistort"]].forEach(([v, t]) => {
        const o = document.createElement("option"); o.value = v; o.textContent = t; matSel.appendChild(o);
      });
      matSel.value = st.selectedNode === "GlassSprite" ? st.glassMat : st.heroMat;
      matSel.onchange = () => {
        if (st.selectedNode === "GlassSprite") st.glassMat = matSel.value; else st.heroMat = matSel.value;
      };
      dockPanel.appendChild(matSel);
    }
    renderDock();
    addSlider(controls, "flash_amount (mix/lerp)", 0, 1, 0.7, 0.05, v => st.flashAmt = v);
    addSlider(controls, "dissolve_cutoff", 0, 1, 0.3, 0.05, v => st.dissolveAmt = v);
    addToggle(controls, "Bật BackBufferCopy", true, v => st.useBackBuffer = v);

    legend.innerHTML = `<strong>Shader & BackBufferCopy:</strong> <code class="inline">mix(a, b, t)</code> trong Shader chính là <code class="inline">lerp()</code> của GDScript! Để kính/nước đọc và bẻ cong nền phía sau, cần bọc dưới <code class="inline">BackBufferCopy</code>!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        // Background colorful stripes behind GlassSprite
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(87,179,255,0.16)" : "rgba(255,191,60,0.14)";
          ctx.fillRect(30 + i * 24, 70, 14, 150);
        }

        // GlassSprite with Screen Distortion Shader
        const gx = 100, gy = 145;
        roundRectPath(ctx, gx - 55, gy - 55, 110, 110, 10);
        if (st.glassMat === "REFRACT") {
          ctx.fillStyle = st.useBackBuffer ? "rgba(59, 243, 159, 0.25)" : "rgba(255, 107, 107, 0.28)";
          ctx.fill();
          ctx.strokeStyle = st.useBackBuffer ? "#3bf39f" : "#ff6b6b"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "10.5px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText(st.useBackBuffer ? "BackBufferCopy OK" : "THIEU BackBufferCopy!", gx, gy);
        } else {
          ctx.fillStyle = "rgba(87,179,255,0.2)"; ctx.fill();
        }

        // HeroSprite with HitFlash / Dissolve
        const hx = w * 0.68, hy = 145;
        ctx.save();
        if (st.heroMat === "DISSOLVE") ctx.globalAlpha = clamp(1 - st.dissolveAmt, 0.08, 1);
        let heroCol = "#478cbf";
        if (st.heroMat === "HIT_FLASH") {
          const r = Math.round(lerp(71, 255, st.flashAmt));
          const g = Math.round(lerp(140, 255, st.flashAmt));
          const b = Math.round(lerp(191, 255, st.flashAmt));
          heroCol = `rgb(${r},${g},${b})`;
        }
        drawGobot(ctx, hx, hy, 0, 1.5, 1.5, heroCol);
        ctx.restore();
        ctx.fillStyle = "#eef2ff"; ctx.textAlign = "center"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(`Hero Material: ${st.heroMat}`, hx, hy + 46);
        ctx.textAlign = "left";
      }
    };
  };

  // 25. 3D Space Lab (Kept for Node3D Dictionary & Playground)
  global.SIM_BUILDERS.space_3d = function (root) {
    const st = { yaw: 0.65, pitch: 0.45, fov: 60, lightAng: 0.7, springWall: false, fog: false, dragging: false, lx: 0, ly: 0 };
    const { canvas, controls, legend } = buildScaffold(root, "Không Gian 3D Godot — Tham khảo cho Từ Điển Node3D (Trục -Z là hướng tới)", () => {
      st.yaw = 0.65; st.pitch = 0.45; st.fov = 60; st.lightAng = 0.7; st.springWall = false; st.fog = false;
    });
    addSlider(controls, "Camera3D FOV", 35, 100, 60, 1, v => st.fov = v);
    addSlider(controls, "DirectionalLight3D", -3.14, 3.14, 0.7, 0.1, v => st.lightAng = v);
    addToggle(controls, "SpringArm3D Chạm Tường", false, v => st.springWall = v);
    addToggle(controls, "WorldEnvironment Fog", false, v => st.fog = v);

    canvas.addEventListener("mousedown", (e) => { st.dragging = true; st.lx = e.clientX; st.ly = e.clientY; });
    const onUp = () => st.dragging = false;
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      st.yaw += (e.clientX - st.lx) * 0.01;
      st.pitch = clamp(st.pitch + (e.clientY - st.ly) * 0.01, -1.2, 1.3);
      st.lx = e.clientX; st.ly = e.clientY;
    });
    function proj(p, w, h, d) {
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const x1 = p[0] * cy - p[2] * sy, z1 = p[0] * sy + p[2] * cy;
      const y2 = p[1] * cp - z1 * sp, z2 = p[1] * sp + z1 * cp + d;
      const s = ((h * 0.85) / Math.tan((st.fov * Math.PI / 180) / 2)) / Math.max(0.2, z2);
      return [w / 2 + x1 * s, h / 2 - y2 * s, z2];
    }
    legend.innerHTML = `<strong>Quy ước 3D:</strong> +X (Đỏ) = Phải, +Y (Lục) = Lên trên, -Z (Lam) = Hướng về phía trước.`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h) {
        ctx.fillStyle = st.fog ? "#252f47" : "#0e1022"; ctx.fillRect(0, 0, w, h);
        const camDist = st.springWall ? 3.2 : 5.4;
        ctx.strokeStyle = "rgba(87, 179, 255, 0.16)";
        for (let g = -3; g <= 3; g++) {
          const a = proj([g, -1, -3], w, h, camDist), b = proj([g, -1, 3], w, h, camDist);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          const c = proj([-3, -1, g], w, h, camDist), d = proj([3, -1, g], w, h, camDist);
          ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
        }
        const s = 0.85;
        const verts = [[-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]].map(v => proj(v, w, h, camDist));
        const faces = [
          { idx: [0,1,2,3], n: [0,0,-1] }, { idx: [5,4,7,6], n: [0,0,1] },
          { idx: [4,0,3,7], n: [-1,0,0] }, { idx: [1,5,6,2], n: [1,0,0] },
          { idx: [3,2,6,7], n: [0,1,0] }, { idx: [4,5,1,0], n: [0,-1,0] }
        ];
        const lv = [Math.cos(st.lightAng), 0.7, Math.sin(st.lightAng)], ll = Math.hypot(...lv);
        faces.map(f => ({ f, pts: f.idx.map(i => verts[i]), z: f.idx.reduce((a, i) => a + verts[i][2], 0) / 4 }))
          .sort((a, b) => b.z - a.z).forEach(({ f, pts }) => {
            if ((pts[1][0]-pts[0][0])*(pts[2][1]-pts[0][1])-(pts[1][1]-pts[0][1])*(pts[2][0]-pts[0][0]) < 0) return;
            const k = clamp((f.n[0]*lv[0] + f.n[1]*lv[1] + f.n[2]*lv[2]) / ll, 0.18, 1);
            ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.closePath();
            ctx.fillStyle = `rgb(${Math.round(71*k)},${Math.round(140*k)},${Math.round(191*k)})`; ctx.fill();
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4; ctx.stroke();
          });
        const o = proj([0,0,0], w, h, camDist), ax = proj([1.6,0,0], w, h, camDist), ay = proj([0,1.6,0], w, h, camDist), az = proj([0,0,-1.6], w, h, camDist);
        drawArrow(ctx, o[0], o[1], ax[0], ax[1], "#ff6b6b", 2.5);
        drawArrow(ctx, o[0], o[1], ay[0], ay[1], "#3bf39f", 2.5);
        drawArrow(ctx, o[0], o[1], az[0], az[1], "#57b3ff", 2.5);
      }
    };
  };
})(window);
