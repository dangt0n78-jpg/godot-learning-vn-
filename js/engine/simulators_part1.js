/* =========================================================
   Interactive Simulators Part 1 (Courses 1 - 3: B01 - B16)
   ========================================================= */
(function (global) {
  "use strict";

  const { clamp, lerp, roundRectPath, drawGrid, drawArrow, drawGobot, buildScaffold, addSlider, addToggle, addButton, nodeIcon } = global.SimShared;

  // 1. Scene Tree & Node2D Transform (B01, B02)
  global.SIM_BUILDERS.scene_transform = function (root) {
    const st = { px: 0, py: 0, prot: 0, pscale: 1.0, cx: 76, cy: 0, crot: 0, dragging: false };
    const { canvas, controls, legend } = buildScaffold(root, "Node2D Cha -> Sprite2D Con (Kéo chuột để di chuyển Cha)", () => {
      st.px = 0; st.py = 0; st.prot = 0; st.pscale = 1.0; st.cx = 76; st.cy = 0; st.crot = 0;
      sPx.set(0); sPy.set(0); sProt.set(0); sPscale.set(1.0); sCx.set(76); sCrot.set(0);
    });
    const sPx = addSlider(controls, "Parent X", -130, 130, 0, 1, v => st.px = v);
    const sPy = addSlider(controls, "Parent Y", -85, 85, 0, 1, v => st.py = v);
    const sProt = addSlider(controls, "Parent Rot (deg)", -180, 180, 0, 1, v => st.prot = v);
    const sPscale = addSlider(controls, "Parent Scale", 0.5, 1.8, 1.0, 0.05, v => st.pscale = v);
    const sCx = addSlider(controls, "Child Local X", 30, 115, 76, 1, v => st.cx = v);
    const sCrot = addSlider(controls, "Child Rot (deg)", -180, 180, 0, 1, v => st.crot = v);

    canvas.addEventListener("mousedown", () => { st.dragging = true; });
    const onUp = () => { st.dragging = false; };
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      const r = canvas.getBoundingClientRect();
      st.px = clamp(Math.round(e.clientX - r.left - canvas.width / 2), -130, 130);
      st.py = clamp(Math.round(e.clientY - r.top - canvas.height / 2), -85, 85);
      sPx.set(st.px); sPy.set(st.py);
    });

    legend.innerHTML = `<strong>Quy tắc Godot:</strong> Node Con kế thừa xoay, phóng to và vị trí từ Cha. <code class="inline">position</code> là cục bộ so với Cha; <code class="inline">global_position</code> là tọa độ thực trên màn hình.`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h) {
        const ox = w / 2, oy = h / 2;
        drawGrid(ctx, w, h, 32, ox, oy);
        const radP = st.prot * Math.PI / 180;
        const radC = st.crot * Math.PI / 180;
        const pScreenX = ox + st.px, pScreenY = oy + st.py;
        const cosP = Math.cos(radP), sinP = Math.sin(radP);
        const cgx = st.px + (st.cx * cosP - st.cy * sinP) * st.pscale;
        const cgy = st.py + (st.cx * sinP + st.cy * cosP) * st.pscale;
        const cScreenX = ox + cgx, cScreenY = oy + cgy;

        ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = "#ffbf3c"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(pScreenX, pScreenY); ctx.lineTo(cScreenX, cScreenY); ctx.stroke(); ctx.restore();

        drawArrow(ctx, pScreenX, pScreenY, pScreenX + cosP * 46 * st.pscale, pScreenY + sinP * 46 * st.pscale, "#ff6b6b", 2);
        drawArrow(ctx, pScreenX, pScreenY, pScreenX - sinP * 46 * st.pscale, pScreenY + cosP * 46 * st.pscale, "#3bf39f", 2);
        drawGobot(ctx, pScreenX, pScreenY, radP, st.pscale, st.pscale, "#478cbf");

        ctx.save();
        ctx.translate(cScreenX, cScreenY); ctx.rotate(radP + radC); ctx.scale(st.pscale, st.pscale);
        roundRectPath(ctx, -12, -10, 24, 20, 5); ctx.fillStyle = "#a78bfa"; ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ffbf3c"; ctx.fillRect(10, -4, 9, 8);
        ctx.restore();

        ctx.fillStyle = "rgba(17, 18, 36, 0.88)";
        roundRectPath(ctx, 10, 10, 280, 62, 8); ctx.fill();
        ctx.font = "11.5px Consolas, monospace";
        ctx.fillStyle = "#e4ecff"; ctx.fillText(`Parent global_pos: (${st.px}, ${st.py})`, 18, 28);
        ctx.fillStyle = "#ffbf3c"; ctx.fillText(`Child local position: (${st.cx}, ${st.cy})`, 18, 45);
        ctx.fillStyle = "#3bf39f"; ctx.fillText(`Child global_pos: (${Math.round(cgx)}, ${Math.round(cgy)})`, 18, 62);
      }
    };
  };

  // 2. Inspector @export Live Simulator (B03)
  global.SIM_BUILDERS.inspector_export = function (root) {
    const st = { heroName: "Gobot", speed: 140, maxHp: 100, scale: 1.2, tint: "#478cbf", x: 0, dir: 1 };
    const { controls, legend, dockPanel } = buildScaffold(root, "Godot Inspector (@export) — Chỉnh thuộc tính trực tiếp không cần sửa code", () => {
      st.heroName = "Gobot"; st.speed = 140; st.maxHp = 100; st.scale = 1.2; st.tint = "#478cbf";
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("Script", 14)}<span>Inspector (Hero.gd)</span></div>`;
      const addField = (lbl, el) => {
        const r = document.createElement("div"); r.className = "godot-inspector-row";
        const s = document.createElement("span"); s.textContent = lbl;
        r.append(s, el); dockPanel.appendChild(r);
      };
      const inpName = document.createElement("input");
      inpName.type = "text"; inpName.value = st.heroName;
      inpName.style.cssText = "width:100px;background:#111224;color:#fff;border:1px solid #494d7a;border-radius:4px;padding:2px 6px;font-size:11.5px;";
      inpName.oninput = () => st.heroName = inpName.value || "Hero";
      addField("@export hero_name", inpName);

      const inpSpeed = document.createElement("input");
      inpSpeed.type = "number"; inpSpeed.value = String(st.speed); inpSpeed.min = "0"; inpSpeed.max = "350";
      inpSpeed.style.cssText = "width:70px;background:#111224;color:#fff;border:1px solid #494d7a;border-radius:4px;padding:2px 6px;font-size:11.5px;";
      inpSpeed.oninput = () => st.speed = clamp(Number(inpSpeed.value) || 0, 0, 350);
      addField("@export speed", inpSpeed);

      const inpHp = document.createElement("input");
      inpHp.type = "number"; inpHp.value = String(st.maxHp); inpHp.min = "10"; inpHp.max = "500";
      inpHp.style.cssText = "width:70px;background:#111224;color:#fff;border:1px solid #494d7a;border-radius:4px;padding:2px 6px;font-size:11.5px;";
      inpHp.oninput = () => st.maxHp = clamp(Number(inpHp.value) || 10, 10, 500);
      addField("@export max_hp", inpHp);

      const selColor = document.createElement("select");
      selColor.style.cssText = "background:#111224;color:#fff;border:1px solid #494d7a;border-radius:4px;padding:2px 5px;font-size:11.5px;";
      [["#478cbf", "Godot Blue"], ["#3bf39f", "Mint"], ["#ff6b6b", "Coral"], ["#ffbf3c", "Gold"]].forEach(([c, n]) => {
        const o = document.createElement("option"); o.value = c; o.textContent = n; selColor.appendChild(o);
      });
      selColor.value = st.tint;
      selColor.onchange = () => st.tint = selColor.value;
      addField("@export tint", selColor);

      const sSc = addSlider(dockPanel, "@export scale_val", 0.6, 2.0, st.scale, 0.1, v => st.scale = v);
      sSc.set(st.scale);
    }
    renderDock();
    addButton(controls, "Đổi hướng chạy", "btn-primary", () => st.dir *= -1);
    legend.innerHTML = `<strong>Ý nghĩa của @export:</strong> Mọi biến gắn <code class="inline">@export</code> xuất hiện ngay trong bảng Inspector bên trái để Game Designer chỉnh chỉ số theo thời gian thực.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        st.x += st.dir * st.speed * dt;
        const limit = w / 2 - 40;
        if (st.x > limit) { st.x = limit; st.dir = -1; }
        if (st.x < -limit) { st.x = -limit; st.dir = 1; }
        const px = w / 2 + st.x, py = h / 2 + 12;

        drawGobot(ctx, px, py, 0, st.scale, st.scale, st.tint);
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(st.heroName, px, py - 24 * st.scale - 14);
        // HP Bar above Hero
        const bw = 70;
        ctx.fillStyle = "#14152a"; ctx.fillRect(px - bw / 2, py - 24 * st.scale - 10, bw, 8);
        ctx.fillStyle = "#3bf39f"; ctx.fillRect(px - bw / 2 + 1, py - 24 * st.scale - 9, (bw - 2) * (st.maxHp / 500), 6);
        ctx.fillStyle = "#aab2d6"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(`HP: ${st.maxHp} | Speed: ${st.speed} px/s`, px, py + 24 * st.scale + 18);
        ctx.textAlign = "left";
      }
    };
  };

  // 3. Delta Time Race (B04)
  global.SIM_BUILDERS.delta_loop = function (root) {
    const st = {
      x30NoDelta: 40,
      x144NoDelta: 40,
      x30Delta: 40,
      x144Delta: 40,
      t30: 0,
      t144: 0,
      running: true,
      speed: 130,
      fpsDrop: false
    };
    const { controls, legend } = buildScaffold(root, "So sánh _process(delta): 30 FPS vs 144 FPS", () => {
      st.x30NoDelta = 40; st.x144NoDelta = 40; st.x30Delta = 40; st.x144Delta = 40;
      st.t30 = 0; st.t144 = 0;
    });
    addToggle(controls, "Chạy vòng lặp", true, v => st.running = v);
    addSlider(controls, "Tốc độ chuẩn (px/s)", 60, 220, 130, 10, v => st.speed = v);
    addToggle(controls, "Giả lập giật 24 FPS", false, v => st.fpsDrop = v);
    addButton(controls, "Đua lại từ đầu", "btn-primary", () => {
      st.x30NoDelta = 40; st.x144NoDelta = 40; st.x30Delta = 40; st.x144Delta = 40;
      st.t30 = 0; st.t144 = 0;
    });

    legend.innerHTML = `<strong>Ý nghĩa thực tế của delta:</strong> Code viết cứng "mỗi frame đi 2px" (được thiết kế ở 60Hz) sẽ chạy <strong>chậm 50% ở 30 FPS</strong> và <strong>nhanh gấp 2.4 lần ở 144 FPS</strong>! Hai xe phía dưới nhân <code class="inline">speed * delta</code> nên dù 30 FPS hay 144 FPS vẫn đi được quãng đường <strong>bằng nhau từng giây</strong>!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 40, h / 2);
        const endX = w - 45;
        ctx.strokeStyle = "#ffca63"; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(endX, 16); ctx.lineTo(endX, h - 16); ctx.stroke(); ctx.setLineDash([]);

        if (st.running) {
          const perFramePx = st.speed / 60;
          const lowFps = st.fpsDrop ? 20 : 30;
          const step30 = 1 / lowFps;
          const step144 = 1 / 144;

          st.t30 += dt;
          while (st.t30 >= step30) {
            st.t30 -= step30;
            st.x30NoDelta += perFramePx;
            st.x30Delta += st.speed * step30;
          }

          st.t144 += dt;
          while (st.t144 >= step144) {
            st.t144 -= step144;
            st.x144NoDelta += perFramePx;
            st.x144Delta += st.speed * step144;
          }

          if (st.x144NoDelta > endX && st.x30Delta > endX) {
            st.x30NoDelta = 40; st.x144NoDelta = 40; st.x30Delta = 40; st.x144Delta = 40;
          }
        }

        const lowLbl = st.fpsDrop ? "20 FPS (Lag)" : "30 FPS";
        const lanes = [
          { y: h * 0.2, x: Math.min(endX, st.x30NoDelta), color: "#ff7085", lbl: `${lowLbl} KHÔNG nhân delta — Bị rùa bò (${Math.round(st.x30NoDelta - 40)} px)` },
          { y: h * 0.41, x: Math.min(endX, st.x144NoDelta), color: "#ffb373", lbl: `144 FPS KHÔNG nhân delta — Lao quá nhanh (${Math.round(st.x144NoDelta - 40)} px)` },
          { y: h * 0.66, x: Math.min(endX, st.x30Delta), color: "#42ffc2", lbl: `${lowLbl} CÓ * delta — Đúng chuẩn (${Math.round(st.x30Delta - 40)} px)` },
          { y: h * 0.87, x: Math.min(endX, st.x144Delta), color: "#63b3ed", lbl: `144 FPS CÓ * delta — Khớp 100% với ${lowLbl} (${Math.round(st.x144Delta - 40)} px)` }
        ];
        lanes.forEach(ln => {
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.beginPath(); ctx.moveTo(40, ln.y); ctx.lineTo(endX, ln.y); ctx.stroke();
          drawGobot(ctx, ln.x, ln.y, 0, 0.88, 0.88, ln.color);
          ctx.fillStyle = ln.color; ctx.font = "bold 12px Consolas, monospace";
          ctx.fillText(ln.lbl, 52, ln.y - 18);
        });
      }
    };
  };

  // 4. Array, Dictionary & Match Inventory Lab (B05)
  global.SIM_BUILDERS.array_dict_lab = function (root) {
    const st = {
      bag: ["Kiếm gỗ", "Bình máu", "Khiên sắt"],
      stats: { hp: 100, atk: 25, crit: 15 },
      highlightIdx: -1,
      matchState: "IDLE",
      matchMap: {
        IDLE: { desc: "Hồi thể lực (+5/s)", color: "#8da5f3", mult: "0x" },
        RUN: { desc: "Tăng tốc chạy", color: "#42ffc2", mult: "1.2x" },
        ATTACK: { desc: "Tung đòn chí mạng", color: "#ff7085", mult: "2.0x" }
      }
    };
    const { controls, legend } = buildScaffold(root, "Mô phỏng Array (Túi đồ), Dictionary (Chỉ số) & match Trạng thái", () => {
      st.bag = ["Kiếm gỗ", "Bình máu", "Khiên sắt"];
      st.stats = { hp: 100, atk: 25, crit: 15 };
      st.highlightIdx = -1;
      st.matchState = "IDLE";
    });
    const extraItems = ["Cung tên", "Ngọc lửa", "Chìa khóa", "Áo giáp"];
    addButton(controls, "+ bag.append()", "btn-primary", () => {
      if (st.bag.length < 6) st.bag.push(extraItems[st.bag.length % extraItems.length]);
    });
    addButton(controls, "- bag.pop_back()", "", () => { if (st.bag.length > 0) st.bag.pop(); });
    addButton(controls, "for item in bag", "btn-gold", () => {
      st.highlightIdx = st.bag.length ? (st.highlightIdx + 1) % st.bag.length : -1;
    });
    addButton(controls, "stats['atk'] += 5", "btn-success", () => { st.stats.atk += 5; });
    addButton(controls, "Đổi nhánh match", "btn-primary", () => {
      const keys = ["IDLE", "RUN", "ATTACK"];
      st.matchState = keys[(keys.indexOf(st.matchState) + 1) % keys.length];
    });

    legend.innerHTML = `<strong>Array vs Dictionary vs match:</strong> <code class="inline">Array</code> lưu danh sách theo chỉ số <code class="inline">[0, 1, 2...]</code>; <code class="inline">Dictionary</code> lưu cặp khóa-giá trị <code class="inline">{"hp": 100, "atk": 25}</code>; còn <code class="inline">match</code> rẽ nhánh sạch sẽ theo từng trạng thái.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 36, w / 2, h / 2);
        // Left Panel: Array
        const lw = w * 0.46;
        roundRectPath(ctx, 18, 20, lw, h - 40, 10);
        ctx.fillStyle = "#222831"; ctx.fill();
        ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#63b3ed"; ctx.font = "bold 13px Consolas, monospace";
        ctx.fillText(`var bag: Array = [${st.bag.length} phan tu]`, 32, 46);

        st.bag.forEach((item, idx) => {
          const y = 64 + idx * 40;
          const active = idx === st.highlightIdx;
          roundRectPath(ctx, 32, y, lw - 28, 32, 6);
          ctx.fillStyle = active ? "rgba(255, 202, 99, 0.25)" : "#181c23"; ctx.fill();
          ctx.strokeStyle = active ? "#ffca63" : "#39424f"; ctx.lineWidth = active ? 2 : 1; ctx.stroke();
          ctx.fillStyle = "#ffca63"; ctx.font = "bold 12px Consolas, monospace";
          ctx.fillText(`[${idx}]`, 42, y + 20);
          ctx.fillStyle = "#eef3f8"; ctx.font = "12.5px Segoe UI, sans-serif";
          ctx.fillText(`"${item}"`, 78, y + 20);
        });

        // Right Top: Dictionary
        const rx = 34 + lw;
        const rw = w - rx - 18;
        roundRectPath(ctx, rx, 20, rw, h * 0.56, 10);
        ctx.fillStyle = "#222831"; ctx.fill();
        ctx.strokeStyle = "#42ffc2"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#42ffc2"; ctx.font = "bold 13px Consolas, monospace";
        ctx.fillText("var stats: Dictionary", rx + 14, 46);

        Object.entries(st.stats).forEach(([k, v], idx) => {
          const y = 62 + idx * 42;
          roundRectPath(ctx, rx + 14, y, rw - 28, 34, 7);
          ctx.fillStyle = "#181c23"; ctx.fill(); ctx.strokeStyle = "#39424f"; ctx.stroke();
          ctx.fillStyle = "#ffeda1"; ctx.font = "12px Consolas, monospace";
          ctx.fillText(`"${k}":`, rx + 24, y + 21);
          ctx.fillStyle = "#a1ffdf"; ctx.font = "bold 13px Consolas, monospace";
          ctx.fillText(String(v), rx + 95, y + 21);
        });

        // Right Bottom: match branch visualizer
        const my = 34 + h * 0.56;
        const mh = h - my - 20;
        const mInfo = st.matchMap[st.matchState];
        roundRectPath(ctx, rx, my, rw, mh, 10);
        ctx.fillStyle = "#222831"; ctx.fill();
        ctx.strokeStyle = mInfo.color; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ff8ccc"; ctx.font = "bold 12.5px Consolas, monospace";
        ctx.fillText(`match state_name:  ("${st.matchState}")`, rx + 14, my + 24);
        ctx.fillStyle = mInfo.color; ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.fillText(`Nhánh khớp -> ${mInfo.desc} (He so: ${mInfo.mult})`, rx + 14, my + 52);
      }
    };
  };

  // 5. Signal Emit & Connect Lab (B06, B32)
  global.SIM_BUILDERS.signal_connect_lab = function (root) {
    const st = { hp: 100, coins: 0, pulses: [], hudConnected: true, audioConnected: true, camConnected: true, log: "Chọn bật/tắt .connect() rồi bấm Phát Signal!" };
    const { controls, legend } = buildScaffold(root, "Signal Emit & Connect — Ngắt hoặc nối dây .connect() trực tiếp", () => {
      st.hp = 100; st.coins = 0; st.pulses = []; st.hudConnected = true; st.audioConnected = true; st.camConnected = true;
      tHud.set(true); tAud.set(true); tCam.set(true);
    });

    const tHud = addToggle(controls, "HUD.connect()", true, v => st.hudConnected = v);
    const tAud = addToggle(controls, "Audio.connect()", true, v => st.audioConnected = v);
    const tCam = addToggle(controls, "Cam.connect()", true, v => st.camConnected = v);

    function fire(fromIdx, label, color) {
      st.log = `${label}.emit() -> Đang gửi tới các Node đã .connect()`;
      if (st.hudConnected) st.pulses.push({ fromIdx, toIdx: 2, t: 0, color, fn: () => { if (label === "coin_picked") st.coins++; else st.hp = Math.max(0, st.hp - 25); } });
      if (st.audioConnected) st.pulses.push({ fromIdx, toIdx: 3, t: 0, color, fn: () => {} });
      if (fromIdx === 1 && st.camConnected) st.pulses.push({ fromIdx, toIdx: 4, t: 0, color, fn: () => {} });
    }
    addButton(controls, "coin_picked.emit()", "btn-gold", () => fire(0, "coin_picked", "#ffbf3c"));
    addButton(controls, "health_changed.emit()", "btn-primary", () => fire(1, "health_changed", "#ff6b6b"));

    legend.innerHTML = `<strong>Quy tắc Signal:</strong> Khai báo <code class="inline">signal</code> và gọi <code class="inline">.emit()</code> chưa đủ — Node nhận bắt buộc phải gọi <code class="inline">.connect(_on_callback)</code> thì dây tín hiệu mới hoạt động!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 36, w / 2, h / 2);
        const nodes = [
          { x: w * 0.2, y: h * 0.32, name: "Coin (Area2D)", color: "#ffbf3c", connected: true },
          { x: w * 0.2, y: h * 0.72, name: "Player (CharacterBody2D)", color: "#57b3ff", connected: true },
          { x: w * 0.76, y: h * 0.22, name: `HUD (HP: ${st.hp} | Xu: ${st.coins})`, color: "#3bf39f", connected: st.hudConnected },
          { x: w * 0.76, y: h * 0.52, name: "AudioManager (SFX)", color: "#a78bfa", connected: st.audioConnected },
          { x: w * 0.76, y: h * 0.80, name: "Camera2D (Shake)", color: "#ff6b6b", connected: st.camConnected }
        ];
        const wires = [[0, 2, st.hudConnected], [0, 3, st.audioConnected], [1, 2, st.hudConnected], [1, 3, st.audioConnected], [1, 4, st.camConnected]];
        wires.forEach(([a, b, on]) => {
          const na = nodes[a], nb = nodes[b];
          ctx.save();
          if (!on) ctx.setLineDash([4, 6]);
          ctx.strokeStyle = on ? "rgba(87, 179, 255, 0.45)" : "rgba(255, 107, 107, 0.25)";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(na.x, na.y);
          ctx.bezierCurveTo((na.x + nb.x) / 2, na.y, (na.x + nb.x) / 2, nb.y, nb.x, nb.y);
          ctx.stroke(); ctx.restore();
        });

        for (let i = st.pulses.length - 1; i >= 0; i--) {
          const p = st.pulses[i];
          p.t += dt * 1.5;
          if (p.t >= 1) { p.fn(); st.pulses.splice(i, 1); continue; }
          const na = nodes[p.fromIdx], nb = nodes[p.toIdx];
          const u = 1 - p.t, t = p.t, cx1 = (na.x + nb.x) / 2;
          const px = u*u*u*na.x + 3*u*u*t*cx1 + 3*u*t*t*cx1 + t*t*t*nb.x;
          const py = u*u*u*na.y + 3*u*u*t*na.y + 3*u*t*t*nb.y + t*t*t*nb.y;
          ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fillStyle = p.color; ctx.fill();
        }

        nodes.forEach(n => {
          roundRectPath(ctx, n.x - 95, n.y - 20, 190, 40, 9);
          ctx.fillStyle = "#1f2036"; ctx.fill();
          ctx.strokeStyle = n.connected ? n.color : "#494d7a"; ctx.lineWidth = n.connected ? 2 : 1; ctx.stroke();
          ctx.fillStyle = n.connected ? "#fff" : "#7b84ad"; ctx.font = "bold 11.5px Segoe UI, sans-serif";
          ctx.textAlign = "center"; ctx.fillText(n.name + (n.connected ? "" : " [Ngắt]"), n.x, n.y + 4);
        });
        ctx.textAlign = "left"; ctx.fillStyle = "#ffbf3c"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(st.log, 12, h - 12);
      }
    };
  };

  // 6. Top-Down Vector Movement (B07)
  global.SIM_BUILDERS.vector_movement = function (root) {
    const st = { x: 0, y: 0, normalize: true, speed: 180, useFriction: true, vx: 0, vy: 0, keys: new Set(), btnDir: null, trail: [] };
    const { controls, legend } = buildScaffold(root, "Di chuyển Top-Down (Phím WASD / Mũi tên hoặc nút bên dưới)", () => {
      st.x = 0; st.y = 0; st.vx = 0; st.vy = 0; st.trail = [];
    });
    addToggle(controls, "Input.get_vector().normalized()", true, v => st.normalize = v);
    addToggle(controls, "Gia tốc move_toward()", true, v => st.useFriction = v);
    addSlider(controls, "SPEED", 80, 320, 180, 10, v => st.speed = v);

    const pad = document.createElement("div"); pad.style.cssText = "display:flex;gap:4px;";
    [["Trên-Phải", 1, -1], ["Lên", 0, -1], ["Trái", -1, 0], ["Phải", 1, 0], ["Xuống", 0, 1]].forEach(([lbl, dx, dy]) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn btn-sm"; b.textContent = lbl;
      b.onmousedown = () => st.btnDir = { x: dx, y: dy };
      b.onmouseup = b.onmouseleave = () => st.btnDir = null;
      pad.appendChild(b);
    });
    controls.appendChild(pad);

    const onKeyDown = (e) => {
      if (document.activeElement && ["TEXTAREA", "INPUT"].includes(document.activeElement.tagName)) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) st.keys.add(e.code);
    };
    const onKeyUp = (e) => st.keys.delete(e.code);
    window.addEventListener("keydown", onKeyDown); window.addEventListener("keyup", onKeyUp);

    legend.innerHTML = `<strong>Kiểm chứng đi chéo:</strong> Thử giữ nút <em>Trên-Phải</em> hoặc W+D rồi tắt Normalized — độ dài vector tăng từ 1.0 lên 1.41 khiến nhân vật chạy nhanh hơn 41%!`;

    return {
      cleanup: () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); },
      draw(ctx, w, h, dt) {
        const ox = w / 2, oy = h / 2;
        drawGrid(ctx, w, h, 32, ox, oy);
        let ix = 0, iy = 0;
        if (st.keys.has("ArrowRight") || st.keys.has("KeyD")) ix += 1;
        if (st.keys.has("ArrowLeft") || st.keys.has("KeyA")) ix -= 1;
        if (st.keys.has("ArrowDown") || st.keys.has("KeyS")) iy += 1;
        if (st.keys.has("ArrowUp") || st.keys.has("KeyW")) iy -= 1;
        if (st.btnDir) { ix = st.btnDir.x; iy = st.btnDir.y; }

        const rawLen = Math.hypot(ix, iy);
        let dx = ix, dy = iy;
        if (st.normalize && rawLen > 0) { dx /= rawLen; dy /= rawLen; }
        const tvx = dx * st.speed, tvy = dy * st.speed;
        if (st.useFriction) {
          const acc = 900 * dt, dvx = tvx - st.vx, dvy = tvy - st.vy, dl = Math.hypot(dvx, dvy);
          if (dl <= acc) { st.vx = tvx; st.vy = tvy; } else { st.vx += (dvx / dl) * acc; st.vy += (dvy / dl) * acc; }
        } else { st.vx = tvx; st.vy = tvy; }

        st.x = clamp(st.x + st.vx * dt, -w / 2 + 24, w / 2 - 24);
        st.y = clamp(st.y + st.vy * dt, -h / 2 + 24, h / 2 - 24);
        if (Math.hypot(st.vx, st.vy) > 5) { st.trail.push({ x: ox + st.x, y: oy + st.y }); if (st.trail.length > 40) st.trail.shift(); }
        if (st.trail.length > 1) {
          ctx.strokeStyle = "rgba(255, 191, 60, 0.5)"; ctx.lineWidth = 3;
          ctx.beginPath(); st.trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
        }
        const px = ox + st.x, py = oy + st.y;
        ctx.strokeStyle = "rgba(59, 243, 159, 0.3)"; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(px, py, 52, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        drawGobot(ctx, px, py, 0, 1, 1, "#478cbf");
        drawArrow(ctx, px, py, px + st.vx * (52 / Math.max(1, st.speed)), py + st.vy * (52 / Math.max(1, st.speed)), rawLen > 1.1 && !st.normalize ? "#ff6b6b" : "#3bf39f", 3);

        ctx.fillStyle = "rgba(17,18,36,0.88)"; roundRectPath(ctx, 10, 10, 290, 50, 8); ctx.fill();
        ctx.font = "11.5px Consolas, monospace"; ctx.fillStyle = "#eef2ff";
        ctx.fillText(`Input: (${ix}, ${iy}) | len: ${rawLen.toFixed(2)}`, 18, 29);
        ctx.fillStyle = (!st.normalize && rawLen > 1.1) ? "#ff6b6b" : "#3bf39f";
        ctx.fillText(`Tốc độ: ${Math.round(Math.hypot(st.vx, st.vy))} px/s`, 18, 47);
      }
    };
  };

  // 7. Platformer + Game Feel (Hitstop, Knockback, Dash) (B08, B16)
  global.SIM_BUILDERS.platformer_physics = function (root) {
    const st = {
      x: 90, y: 180, vx: 0, vy: 0, gravity: 980, jumpVel: -410, speed: 220,
      coyoteMax: 0.14, bufferMax: 0.14, coyoteTimer: 0, bufferTimer: 0, onFloor: false,
      hitstop: 0, dashTimer: 0, facing: 1, keys: new Set(), btnLeft: false, btnRight: false
    };
    const { controls, legend } = buildScaffold(root, "Platformer & Game Feel (A/D di chuyển, Space nhảy, hoặc thử Dash / Knockback)", () => {
      st.x = 90; st.y = 180; st.vx = 0; st.vy = 0; st.hitstop = 0; st.dashTimer = 0;
    });
    addSlider(controls, "Gravity", 400, 1600, 980, 20, v => st.gravity = v);
    addSlider(controls, "Coyote Time", 0, 0.35, 0.14, 0.02, v => st.coyoteMax = v);
    addButton(controls, "Trái", "", () => st.btnLeft = true).onmouseup = () => st.btnLeft = false;
    addButton(controls, "Phải", "", () => st.btnRight = true).onmouseup = () => st.btnRight = false;
    addButton(controls, "Nhảy (Space)", "btn-gold", () => st.bufferTimer = st.bufferMax);
    addButton(controls, "Dash", "btn-primary", () => { st.dashTimer = 0.18; st.vx = st.facing * 520; st.vy = 0; });
    addButton(controls, "Hitstop + Knockback", "btn-success", () => { st.hitstop = 0.12; st.vx = -st.facing * 300; st.vy = -220; });

    const onKeyDown = (e) => {
      if (document.activeElement && ["TEXTAREA", "INPUT"].includes(document.activeElement.tagName)) return;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); if (!st.keys.has(e.code)) st.bufferTimer = st.bufferMax; }
      st.keys.add(e.code);
    };
    const onKeyUp = (e) => {
      st.keys.delete(e.code);
      if (["Space", "ArrowUp", "KeyW"].includes(e.code) && st.vy < -100) st.vy *= 0.55;
    };
    window.addEventListener("keydown", onKeyDown); window.addEventListener("keyup", onKeyUp);
    legend.innerHTML = `<strong>Game Feel 2D:</strong> Coyote Time giữ cơ hội nhảy khi vừa rời mép vực; Dash khóa trọng lực trong 0.18s; Hitstop đóng băng khung hình ngắn 0.12s tạo lực va chạm mạnh mẽ.`;

    return {
      cleanup: () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); },
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 0, h - 40);
        const platforms = [
          { x: 20, y: h - 45, w: 220, h: 24 },
          { x: 260, y: h - 105, w: 140, h: 20 },
          { x: w - 180, y: h - 75, w: 155, h: 24 }
        ];
        if (st.hitstop > 0) {
          st.hitstop -= dt;
        } else {
          let dir = 0;
          if (st.keys.has("ArrowRight") || st.keys.has("KeyD") || st.btnRight) dir += 1;
          if (st.keys.has("ArrowLeft") || st.keys.has("KeyA") || st.btnLeft) dir -= 1;
          if (dir !== 0) st.facing = dir;

          if (st.dashTimer > 0) {
            st.dashTimer -= dt;
          } else {
            st.vx = lerp(st.vx, dir * st.speed, clamp(dt * 14, 0, 1));
            st.vy += st.gravity * dt;
          }
          if (st.coyoteTimer > 0) st.coyoteTimer -= dt;
          if (st.bufferTimer > 0) st.bufferTimer -= dt;
          if (st.bufferTimer > 0 && st.coyoteTimer > 0) {
            st.vy = st.jumpVel; st.coyoteTimer = 0; st.bufferTimer = 0; st.onFloor = false;
          }
          const prevY = st.y;
          st.x = clamp(st.x + st.vx * dt, 18, w - 18);
          st.y += st.vy * dt;
          st.onFloor = false;
          for (const p of platforms) {
            if (st.x + 14 > p.x && st.x - 14 < p.x + p.w && prevY + 15 <= p.y + 6 && st.y + 15 >= p.y && st.vy >= 0) {
              st.y = p.y - 15; st.vy = 0; st.onFloor = true; st.coyoteTimer = st.coyoteMax;
            }
          }
          if (st.y > h + 40) { st.x = 90; st.y = 140; st.vy = 0; }
        }
        platforms.forEach(p => {
          roundRectPath(ctx, p.x, p.y, p.w, p.h, 5);
          ctx.fillStyle = "#292b47"; ctx.fill(); ctx.strokeStyle = "#478cbf"; ctx.lineWidth = 2; ctx.stroke();
        });
        drawGobot(ctx, st.x, st.y, 0, st.dashTimer > 0 ? 1.25 : 1, st.hitstop > 0 ? 0.85 : 1, st.hitstop > 0 ? "#ff6b6b" : (st.dashTimer > 0 ? "#ffbf3c" : "#3bf39f"));
        ctx.fillStyle = "rgba(17,18,36,0.88)"; roundRectPath(ctx, 10, 10, 300, 44, 8); ctx.fill();
        ctx.font = "11.5px Consolas, monospace"; ctx.fillStyle = "#eef2ff";
        ctx.fillText(`on_floor: ${st.onFloor} | coyote: ${Math.max(0, st.coyoteTimer).toFixed(2)}s`, 18, 28);
        ctx.fillText(`velocity: (${Math.round(st.vx)}, ${Math.round(st.vy)})`, 18, 46);
      }
    };
  };

  // 8. All 4 PhysicsBody2D Comparison Arena (B09)
  global.SIM_BUILDERS.four_bodies_arena = function (root) {
    const st = { charX: 80, charDir: 1, animX: 240, animDir: 1, crateX: 390, crateY: 70, crateVy: 0, crateVx: 0, pendAng: 0.7, pendVel: 0 };
    const { controls, legend } = buildScaffold(root, "So sánh 4 PhysicsBody2D + PinJoint2D trong cùng 1 màn chơi", () => {
      st.charX = 80; st.crateX = 390; st.crateY = 70; st.crateVy = 0; st.crateVx = 0; st.pendAng = 0.7; st.pendVel = 0;
    });
    addButton(controls, "RigidBody2D.apply_central_impulse()", "btn-gold", () => { st.crateVy = -260; st.crateVx = (Math.random() - 0.5) * 180; });
    addButton(controls, "Đổi hướng CharacterBody2D", "btn-primary", () => st.charDir *= -1);

    legend.innerHTML = `<strong>4 Body 2D:</strong> <code class="inline">StaticBody2D</code> đứng yên (hoặc băng chuyền); <code class="inline">AnimatableBody2D</code> đẩy vật đứng trên; <code class="inline">RigidBody2D</code> rơi & nảy theo lực impulse; <code class="inline">CharacterBody2D</code> chạy bằng code.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        const floorY = h - 46;

        // 1. StaticBody2D Conveyor Floor
        roundRectPath(ctx, 20, floorY, w - 40, 26, 5);
        ctx.fillStyle = "#2b3354"; ctx.fill(); ctx.strokeStyle = "#8da5f3"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#8da5f3"; ctx.font = "11px Consolas, monospace";
        ctx.fillText("StaticBody2D (Sàn cố định)", 30, floorY + 17);

        // 2. AnimatableBody2D Moving Platform
        st.animX += st.animDir * 65 * dt;
        if (st.animX > w * 0.65) { st.animX = w * 0.65; st.animDir = -1; }
        if (st.animX < 170) { st.animX = 170; st.animDir = 1; }
        const platY = floorY - 82;
        roundRectPath(ctx, st.animX, platY, 115, 18, 4);
        ctx.fillStyle = "#a78bfa"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "10.5px Consolas, monospace";
        ctx.fillText("AnimatableBody2D", st.animX + 6, platY + 13);

        // 3. CharacterBody2D on platform/floor
        st.charX += st.charDir * 70 * dt;
        if (st.charX > 155) { st.charX = 155; st.charDir = -1; }
        if (st.charX < 45) { st.charX = 45; st.charDir = 1; }
        drawGobot(ctx, st.charX, floorY - 15, 0, 0.9, 0.9, "#3bf39f");
        ctx.fillStyle = "#3bf39f"; ctx.fillText("CharacterBody2D", st.charX - 42, floorY - 38);

        // 4. RigidBody2D Crate
        st.crateVy += 680 * dt;
        st.crateX = clamp(st.crateX + st.crateVx * dt, w * 0.55, w - 50);
        st.crateY += st.crateVy * dt;
        st.crateVx *= 0.97;
        if (st.crateY > floorY - 18) { st.crateY = floorY - 18; st.crateVy = -st.crateVy * 0.45; if (Math.abs(st.crateVy) < 20) st.crateVy = 0; }
        roundRectPath(ctx, st.crateX - 18, st.crateY - 18, 36, 36, 4);
        ctx.fillStyle = "#ffb373"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.fillStyle = "#ffb373"; ctx.fillText("RigidBody2D", st.crateX - 34, st.crateY - 26);

        // 5. PinJoint2D Pendulum top-right
        const ax = w - 85, ay = 34;
        st.pendVel += -9.5 * Math.sin(st.pendAng) * dt;
        st.pendAng += st.pendVel * dt;
        const bx = ax + Math.sin(st.pendAng) * 75, by = ay + Math.cos(st.pendAng) * 75;
        ctx.strokeStyle = "#ffbf3c"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ff6b6b"; ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffbf3c"; ctx.fillText("PinJoint2D", ax - 30, ay - 12);
      }
    };
  };

  // 9. Godot Inspector Collision Layers & Masks Editor (B10)
  global.SIM_BUILDERS.collision_editor_lab = function (root) {
    const layers = [{ bit: 1, name: "1: Player" }, { bit: 2, name: "2: Enemy" }, { bit: 4, name: "3: Wall" }, { bit: 8, name: "4: Coin" }];
    const st = { playerLayer: 1, playerMask: 2 | 4 | 8, enemyMask: 1 | 4, ballX: 70, ballVx: 130 };
    const { controls, legend, dockPanel } = buildScaffold(root, "Godot Inspector — Cấu hình Collision Layer & Mask (Bật/Tắt bằng chuột)", () => {
      st.playerLayer = 1; st.playerMask = 2 | 4 | 8; st.enemyMask = 1 | 4; st.ballX = 70;
      renderDock();
    }, true);

    function renderDock() {
      dockPanel.innerHTML = `<div class="godot-dock-title">${nodeIcon("CollisionObject2D", 14)}<span>Inspector &gt; CollisionObject2D</span></div>`;
      const mkMatrix = (title, getVal, setVal) => {
        const box = document.createElement("div");
        box.style.cssText = "margin-bottom:10px;padding:6px;background:#111224;border-radius:6px;border:1px solid #35385c;";
        const h = document.createElement("div");
        h.style.cssText = "font-size:11px;font-weight:800;color:#ffbf3c;margin-bottom:5px;";
        h.textContent = title;
        box.appendChild(h);
        layers.forEach(ly => {
          const active = (getVal() & ly.bit) !== 0;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip-btn" + (active ? " active" : "");
          btn.style.cssText = "margin:2px;font-size:11px;padding:3px 7px;";
          btn.textContent = ly.name;
          btn.onclick = () => { setVal(getVal() ^ ly.bit); renderDock(); };
          box.appendChild(btn);
        });
        dockPanel.appendChild(box);
      };
      mkMatrix("Player -> Mask (Quét ai?)", () => st.playerMask, v => st.playerMask = v);
      mkMatrix("Enemy -> Mask (Quét ai?)", () => st.enemyMask, v => st.enemyMask = v);
    }
    renderDock();
    addButton(controls, "Chế độ Ma (Tắt Mask Enemy)", "btn-primary", () => { st.playerMask = 4 | 8; renderDock(); });
    addButton(controls, "Va chạm đầy đủ", "", () => { st.playerMask = 2 | 4 | 8; renderDock(); });

    legend.innerHTML = `<strong>Thao tác trong Godot Editor:</strong> Vào <em>Project Settings -> Layer Names -> 2D Physics</em> đặt tên lớp 1..4, sau đó tích chọn ô vuông Layer/Mask ngay trong Inspector bên trái mà không cần code!`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        const cy = h / 2;
        st.ballX += st.ballVx * dt;
        const hitWall = (st.playerMask & 4) !== 0;
        const maxX = hitWall ? w - 85 : w - 30;
        if (st.ballX >= maxX) { st.ballX = maxX; st.ballVx = -Math.abs(st.ballVx); }
        if (st.ballX <= 40) { st.ballX = 40; st.ballVx = Math.abs(st.ballVx); }

        const coinX = w * 0.32, enemyX = w * 0.58, wallX = w - 65;
        const hitCoin = (st.playerMask & 8) !== 0 && Math.abs(st.ballX - coinX) < 26;
        const hitEnemy = (st.playerMask & 2) !== 0 && Math.abs(st.ballX - enemyX) < 30;
        const enemySees = (st.enemyMask & 1) !== 0 && Math.abs(st.ballX - enemyX) < 30;

        ctx.beginPath(); ctx.arc(coinX, cy, 13, 0, Math.PI * 2);
        ctx.fillStyle = hitCoin ? "#3bf39f" : "#ffbf3c"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "11px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("Coin (L4)", coinX, cy + 30);
        ctx.fillText((st.playerMask & 8) ? "Chạm được" : "Đi xuyên", coinX, cy - 24);

        drawGobot(ctx, enemyX, cy, 0, 1, 1, hitEnemy ? "#ff9f43" : "#ff6b6b");
        ctx.fillStyle = "#fff"; ctx.fillText("Enemy (L2)", enemyX, cy + 30);
        ctx.fillStyle = (hitEnemy || enemySees) ? "#ff6b6b" : "#7b84ad";
        ctx.fillText(hitEnemy ? "ĐỤNG NHAU" : (enemySees ? "Enemy thấy Player" : "Bỏ qua nhau"), enemyX, cy - 26);

        roundRectPath(ctx, wallX, cy - 55, 22, 110, 4);
        ctx.fillStyle = hitWall ? "#64748b" : "rgba(100,116,139,0.3)"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillText("Wall (L3)", wallX + 11, cy + 72);
        ctx.fillText(hitWall ? "Cản lại" : "Xuyên tường", wallX + 11, cy - 64);

        drawGobot(ctx, st.ballX, cy, 0, 1, 1, "#57b3ff");
        ctx.fillStyle = "#8da5f3"; ctx.fillText("Player (L1)", st.ballX, cy + 32);
        ctx.textAlign = "left";
      }
    };
  };

  // 10. Hitbox & Hurtbox Combat Lab (B11)
  global.SIM_BUILDERS.hitbox_hurtbox_lab = function (root) {
    const st = { px: 110, slashTimer: 0, enemyHp: 100, hurtFlash: 0, coinAlive: true, log: "Nhấn 'Vung kiếm' để bật Area2D Hitbox!" };
    const { controls, legend } = buildScaffold(root, "Chiến đấu Area2D: Hitbox (Vung kiếm) vs Hurtbox (Nhận sát thương)", () => {
      st.px = 110; st.slashTimer = 0; st.enemyHp = 100; st.hurtFlash = 0; st.coinAlive = true;
    });
    addSlider(controls, "Vị trí Player X", 60, 290, 110, 5, v => st.px = v);
    addButton(controls, "Vung Kiếm (Bật Hitbox)", "btn-primary", () => {
      st.slashTimer = 0.28;
      const swordRect = { x: st.px + 14, w: 62 };
      const enemyHurtX = 300;
      if (swordRect.x + swordRect.w >= enemyHurtX - 18 && swordRect.x <= enemyHurtX + 18) {
        st.enemyHp = Math.max(0, st.enemyHp - 25);
        st.hurtFlash = 0.25;
        st.log = `Hurtbox.area_entered(Hitbox) -> Enemy -25 HP (Còn ${st.enemyHp})`;
      } else {
        st.log = "Hitbox bật nhưng chưa chạm Hurtbox địch — hãy kéo Player lại gần!";
      }
    });
    addButton(controls, "Hồi sinh Enemy & Xu", "", () => { st.enemyHp = 100; st.coinAlive = true; });

    legend.innerHTML = `<strong>Hitbox vs Hurtbox:</strong> Cả hai đều là <code class="inline">Area2D</code>! Hitbox của kiếm chỉ bật trong 0.28s khi chém; khi đè lên Hurtbox của địch sẽ bắn signal <code class="inline">area_entered(area)</code>.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, 0, h / 2);
        const cy = h / 2;
        if (st.slashTimer > 0) st.slashTimer -= dt;
        if (st.hurtFlash > 0) st.hurtFlash -= dt;

        // Coin Area2D (body_entered)
        const coinX = 195;
        if (st.coinAlive) {
          ctx.beginPath(); ctx.arc(coinX, cy, 12, 0, Math.PI * 2);
          ctx.fillStyle = "#ffbf3c"; ctx.fill();
          ctx.fillStyle = "#ffbf3c"; ctx.font = "11px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText("Coin (body_entered)", coinX, cy - 22);
          if (Math.abs(st.px - coinX) < 26) {
            st.coinAlive = false;
            st.log = "Coin.body_entered(Player) -> Phat signal & queue_free()!";
          }
        }

        // Enemy + Hurtbox Area2D
        const ex = 300;
        if (st.enemyHp > 0) {
          drawGobot(ctx, ex, cy, 0, 1.1, 1.1, st.hurtFlash > 0 ? "#ffffff" : "#ff6b6b");
          roundRectPath(ctx, ex - 22, cy - 22, 44, 44, 6);
          ctx.strokeStyle = "#3bf39f"; ctx.setLineDash([4, 3]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = "#3bf39f"; ctx.textAlign = "center";
          ctx.fillText(`Hurtbox (HP:${st.enemyHp})`, ex, cy - 30);
        } else {
          ctx.fillStyle = "#ff6b6b"; ctx.textAlign = "center"; ctx.fillText("Enemy.queue_free()", ex, cy);
        }

        // Player + Sword Hitbox Area2D
        drawGobot(ctx, st.px, cy, 0, 1, 1, "#57b3ff");
        if (st.slashTimer > 0) {
          roundRectPath(ctx, st.px + 14, cy - 20, 62, 40, 6);
          ctx.fillStyle = "rgba(255, 107, 107, 0.35)"; ctx.fill();
          ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#ff9e9e"; ctx.fillText("Hitbox ON", st.px + 45, cy - 26);
        }

        ctx.textAlign = "left"; ctx.fillStyle = "#ffbf3c"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(st.log, 12, h - 14);
      }
    };
  };

  // 11. RayCast2D & ShapeCast2D Lab (B12)
  global.SIM_BUILDERS.raycast_ai = function (root) {
    const st = { px: 90, py: 230, ex: 370, ey: 100, range: 240, shapeMode: false, dragging: false };
    const wall = { x: 215, y: 105, w: 32, h: 145 };
    const { canvas, controls, legend } = buildScaffold(root, "RayCast2D & ShapeCast2D (Kéo Player xanh quanh bức tường)", () => {
      st.px = 90; st.py = 230; st.range = 240; st.shapeMode = false;
    });
    addToggle(controls, "Dùng ShapeCast2D (Tia dày)", false, v => st.shapeMode = v);
    addSlider(controls, "Độ dài tia (px)", 120, 360, 240, 10, v => st.range = v);

    canvas.addEventListener("mousedown", () => st.dragging = true);
    const onUp = () => st.dragging = false;
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousemove", (e) => {
      if (!st.dragging) return;
      const r = canvas.getBoundingClientRect();
      st.px = clamp(e.clientX - r.left, 20, canvas.width - 20);
      st.py = clamp(e.clientY - r.top, 20, canvas.height - 20);
    });

    legend.innerHTML = `<strong>RayCast2D vs ShapeCast2D:</strong> RayCast2D bắn 1 tia mảnh 1 pixel; ShapeCast2D quét cả hình tròn bán kính rộng giúp không lọt khe tường!`;

    return {
      cleanup: () => window.removeEventListener("mouseup", onUp),
      draw(ctx, w, h) {
        drawGrid(ctx, w, h, 32, 0, 0);
        const pad = st.shapeMode ? 12 : 0;
        let hitPt = null;
        const dx = st.px - st.ex, dy = st.py - st.ey, dist = Math.hypot(dx, dy);
        const maxDist = Math.min(dist, st.range);
        const ux = dx / Math.max(1, dist), uy = dy / Math.max(1, dist);

        for (let s = 1; s <= 40; s++) {
          const d = (s / 40) * maxDist;
          const x = st.ex + ux * d, y = st.ey + uy * d;
          if (x >= wall.x - pad && x <= wall.x + wall.w + pad && y >= wall.y - pad && y <= wall.y + wall.h + pad) {
            hitPt = { x, y }; break;
          }
        }
        const canSee = !hitPt && dist <= st.range;
        const endX = hitPt ? hitPt.x : st.ex + ux * maxDist;
        const endY = hitPt ? hitPt.y : st.ey + uy * maxDist;

        roundRectPath(ctx, wall.x, wall.y, wall.w, wall.h, 4);
        ctx.fillStyle = "#334155"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.stroke();

        ctx.save();
        ctx.strokeStyle = canSee ? "#3bf39f" : "#ff6b6b";
        ctx.lineWidth = st.shapeMode ? 24 : 2.5;
        ctx.globalAlpha = st.shapeMode ? 0.35 : 1;
        ctx.beginPath(); ctx.moveTo(st.ex, st.ey); ctx.lineTo(endX, endY); ctx.stroke();
        ctx.restore();

        if (hitPt) {
          ctx.fillStyle = "#ff6b6b"; ctx.beginPath(); ctx.arc(hitPt.x, hitPt.y, 6, 0, Math.PI * 2); ctx.fill();
        }
        drawGobot(ctx, st.px, st.py, 0, 1, 1, "#57b3ff");
        drawGobot(ctx, st.ex, st.ey, 0, 1, 1, "#ff6b6b");
        ctx.fillStyle = "rgba(17,18,36,0.88)"; roundRectPath(ctx, 10, 10, 290, 40, 7); ctx.fill();
        ctx.font = "11.5px Consolas, monospace"; ctx.fillStyle = canSee ? "#3bf39f" : "#ff6b6b";
        ctx.fillText(`is_colliding(): ${Boolean(hitPt)} | Thấy Player: ${canSee}`, 18, 34);
      }
    };
  };

  // 12. AnimationPlayer Timeline, AnimatedSprite2D & Tween Curves (B13, B14)
  global.SIM_BUILDERS.animation_timeline = function (root) {
    const st = { frame: 0, playing: true, time: 0, tweenType: "ELASTIC", treeState: "IDLE" };
    const easings = {
      LINEAR: t => t,
      CUBIC: t => 1 - Math.pow(1 - t, 3),
      BOUNCE: t => { const n = 7.5625, d = 2.75; if (t < 1/d) return n*t*t; if (t < 2/d) return n*(t-=1.5/d)*t+0.75; if (t < 2.5/d) return n*(t-=2.25/d)*t+0.9375; return n*(t-=2.625/d)*t+0.984375; },
      ELASTIC: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10*t) * Math.sin((t*10-0.75)*((2*Math.PI)/3)) + 1
    };
    const { controls, legend } = buildScaffold(root, "AnimationPlayer Timeline & Tween / AnimationTree StateMachine", () => {
      st.time = 0; st.playing = true; st.treeState = "IDLE";
    });
    addToggle(controls, "Phát Timeline", true, v => st.playing = v);
    const scrub = addSlider(controls, "Timeline (0..1s)", 0, 1, 0, 0.02, v => { st.playing = false; st.time = v; });

    const selTw = document.createElement("select"); selTw.className = "btn btn-sm";
    Object.keys(easings).forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = `Tween: ${k}`; selTw.appendChild(o); });
    selTw.value = st.tweenType; selTw.onchange = () => { st.tweenType = selTw.value; st.time = 0; st.playing = true; };
    controls.appendChild(selTw);

    ["IDLE", "RUN", "ATTACK"].forEach(sName => {
      addButton(controls, `Travel: ${sName}`, sName === "ATTACK" ? "btn-gold" : "", () => { st.treeState = sName; st.time = 0; st.playing = true; });
    });

    legend.innerHTML = `<strong>Timeline & StateMachine:</strong> Thanh timeline bên dưới bật <code class="inline">Hitbox = ON</code> đúng ở giây 0.4–0.7 của đòn Attack! Đường cong vàng minh họa <code class="inline">Tween</code> đang chạy.`;

    return {
      cleanup: () => {},
      draw(ctx, w, h, dt) {
        drawGrid(ctx, w, h, 32, w / 2, h / 2);
        if (st.playing) { st.time = (st.time + dt * 0.75) % 1.0; scrub.set(Number(st.time.toFixed(2))); }
        const eased = easings[st.tweenType](st.time);

        // Tween Curve top-left
        const gx = 16, gy = 16, gw = 140, gh = 78;
        ctx.fillStyle = "#14152a"; roundRectPath(ctx, gx, gy, gw, gh, 7); ctx.fill(); ctx.strokeStyle = "#35385c"; ctx.stroke();
        ctx.strokeStyle = "#ffbf3c"; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= 30; i++) {
          const t = i / 30, v = easings[st.tweenType](t);
          const cx = gx + 10 + t * (gw - 20), cy = gy + gh - 14 - v * (gh - 30);
          if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
        }
        ctx.stroke();

        // Character preview
        const charX = w * 0.62, charY = h * 0.4;
        const bobY = st.treeState === "RUN" ? Math.sin(st.time * Math.PI * 4) * 6 : 0;
        const scaleX = st.treeState === "ATTACK" ? 1 + eased * 0.25 : 1;
        drawGobot(ctx, charX, charY + bobY, 0, scaleX, 2 - scaleX, st.treeState === "ATTACK" ? "#ffbf3c" : "#57b3ff");

        const hitboxActive = st.treeState === "ATTACK" && st.time >= 0.4 && st.time <= 0.7;
        if (hitboxActive) {
          roundRectPath(ctx, charX + 20, charY - 18, 48, 36, 5);
          ctx.fillStyle = "rgba(255, 107, 107, 0.4)"; ctx.fill(); ctx.strokeStyle = "#ff6b6b"; ctx.stroke();
        }
        ctx.fillStyle = "#eef2ff"; ctx.font = "12px Consolas, monospace";
        ctx.fillText(`AnimationTree: ${st.treeState} | Frame: ${Math.floor(st.time * 4)}/4`, charX - 95, charY + 42);

        // Keyframe Timeline Track at bottom
        const tx = 20, ty = h - 75, tw = w - 40;
        roundRectPath(ctx, tx, ty, tw, 56, 8);
        ctx.fillStyle = "#1f2036"; ctx.fill(); ctx.strokeStyle = "#35385c"; ctx.stroke();
        ctx.fillStyle = "#aab2d6"; ctx.font = "11px Consolas, monospace";
        ctx.fillText("Track 1: Sprite.frame", tx + 10, ty + 19);
        ctx.fillText("Track 2: Hitbox.disabled", tx + 10, ty + 41);

        [0, 0.25, 0.5, 0.75].forEach(k => {
          ctx.fillStyle = "#57b3ff";
          ctx.fillRect(tx + 175 + k * (tw - 195), ty + 10, 8, 8);
        });
        ctx.fillStyle = "rgba(255, 107, 107, 0.45)";
        ctx.fillRect(tx + 175 + 0.4 * (tw - 195), ty + 32, 0.3 * (tw - 195), 10);
        // Playhead
        const headX = tx + 175 + st.time * (tw - 195);
        ctx.strokeStyle = "#ffbf3c"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(headX, ty + 4); ctx.lineTo(headX, ty + 52); ctx.stroke();
      }
    };
  };
})(window);
