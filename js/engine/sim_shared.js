/* =========================================================
   Shared Canvas Drawing & Godot-Dock Scaffold Helpers
   Zero emojis; consistent GDQuest visual language
   ========================================================= */
(function (global) {
  "use strict";

  function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawGrid(ctx, w, h, step = 32, originX = w / 2, originY = h / 2) {
    ctx.fillStyle = "#0e1022";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(87, 179, 255, 0.12)";
    ctx.lineWidth = 1;
    for (let x = ((originX % step) + step) % step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = ((originY % step) + step) % step; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 107, 107, 0.34)";
    ctx.beginPath(); ctx.moveTo(0, originY); ctx.lineTo(w, originY); ctx.stroke();
    ctx.strokeStyle = "rgba(59, 243, 159, 0.34)";
    ctx.beginPath(); ctx.moveTo(originX, 0); ctx.lineTo(originX, h); ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 2.5) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(ang - 0.42), y2 - 9 * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - 9 * Math.cos(ang + 0.42), y2 - 9 * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGobot(ctx, x, y, rot = 0, scaleX = 1, scaleY = 1, color = "#478cbf") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);
    roundRectPath(ctx, -15, -15, 30, 30, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-5.5, -3, 3.6, 0, Math.PI * 2); ctx.arc(5.5, -3, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14152a";
    ctx.beginPath(); ctx.arc(-4.5, -3, 1.6, 0, Math.PI * 2); ctx.arc(6.5, -3, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffbf3c";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 4, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  function buildScaffold(root, title, onReset, withDock = false) {
    root.innerHTML = "";
    const box = document.createElement("div");
    box.className = "sim-box";

    const bar = document.createElement("div");
    bar.className = "sim-toolbar";
    const tEl = document.createElement("span");
    tEl.className = "sim-toolbar-title";
    tEl.textContent = title;

    const rBtn = document.createElement("button");
    rBtn.type = "button";
    rBtn.className = "btn btn-sm";
    rBtn.textContent = "Đặt lại";
    rBtn.onclick = onReset;
    bar.append(tEl, rBtn);

    let dockPanel = null;
    const wrap = document.createElement("div");
    wrap.className = "sim-canvas-wrap";
    const canvas = document.createElement("canvas");
    wrap.appendChild(canvas);

    let mainStage;
    if (withDock) {
      mainStage = document.createElement("div");
      mainStage.className = "godot-dock-split";
      dockPanel = document.createElement("div");
      dockPanel.className = "godot-dock-panel";
      mainStage.append(dockPanel, wrap);
    } else {
      mainStage = wrap;
    }

    const controls = document.createElement("div");
    controls.className = "sim-controls";

    const legend = document.createElement("div");
    legend.className = "sim-legend";

    box.append(bar, mainStage, controls, legend);
    root.appendChild(box);
    return { canvas, controls, legend, dockPanel };
  }

  function addSlider(parent, label, min, max, init, step, onChange) {
    const item = document.createElement("div");
    item.className = "sim-control-item";
    const lbl = document.createElement("label");
    const valSpan = document.createElement("span");
    valSpan.textContent = String(init);
    lbl.innerHTML = `<span>${label}</span>`;
    lbl.appendChild(valSpan);

    const inp = document.createElement("input");
    inp.type = "range";
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(init);
    inp.oninput = () => {
      const v = Number(inp.value);
      valSpan.textContent = String(v);
      onChange(v);
    };
    item.append(lbl, inp);
    parent.appendChild(item);
    return {
      set(v) { inp.value = String(v); valSpan.textContent = String(v); }
    };
  }

  function addToggle(parent, label, init, onChange) {
    const btn = document.createElement("button");
    btn.type = "button";
    let active = init;
    const refresh = () => {
      btn.className = "btn btn-sm " + (active ? "btn-success" : "");
      btn.textContent = (active ? "[Bật] " : "[Tắt] ") + label;
    };
    btn.onclick = () => {
      active = !active;
      refresh();
      onChange(active);
    };
    refresh();
    parent.appendChild(btn);
    return { set(v) { active = Boolean(v); refresh(); } };
  }

  function addButton(parent, label, cls, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `btn btn-sm ${cls || ""}`;
    b.textContent = label;
    b.onclick = onClick;
    parent.appendChild(b);
    return b;
  }

  /** Wrap official Godot 4 editor SVG icon for simulator dock labels and buttons. */
  function nodeIcon(type, size = 15) {
    const svg = global.GodotNodeIcons ? global.GodotNodeIcons.getGodotIconSvg(type, size) : "";
    return `<span class="godot-node-icon" style="width:${size}px;height:${size}px">${svg}</span>`;
  }

  global.SimShared = {
    clamp, lerp, roundRectPath, drawGrid, drawArrow, drawGobot,
    buildScaffold, addSlider, addToggle, addButton, nodeIcon
  };
  global.SIM_BUILDERS = global.SIM_BUILDERS || {};
})(window);
