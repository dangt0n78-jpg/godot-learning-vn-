/* =========================================================
   Godot IDE-Style GDScript Code Editor
   - Line numbers gutter
   - GDQuest / Godot 4 syntax highlighting
   - Smart auto-indent (inherits indent + extra tab after ':')
   - Tab / Shift+Tab block indent & dedent
   - Auto-closing brackets & quotes: () [] {} "" ''
   ========================================================= */
(function (global) {
  "use strict";

  const KEYWORDS = new Set([
    "extends", "class_name", "func", "var", "const", "signal", "enum",
    "in", "and", "or", "not", "is", "as", "true", "false", "null",
    "self", "super", "static", "shader_type", "uniform", "void"
  ]);

  const CONTROL_KEYWORDS = new Set([
    "if", "elif", "else", "for", "while", "match", "break", "continue",
    "return", "pass", "await"
  ]);

  const BUILTIN_FUNCS = new Set([
    "print", "min", "max", "minf", "maxf", "clamp", "clampf", "lerp",
    "move_toward", "sign", "abs", "str", "int", "float", "range", "len",
    "deg_to_rad", "rad_to_deg", "randf_range", "randi_range", "snapped",
    "preload", "load", "create_tween", "get_tree", "get_node",
    "add_to_group", "is_in_group", "set_deferred", "queue_free",
    "move_and_slide", "is_on_floor", "is_on_wall", "is_on_ceiling",
    "linear_to_db", "mix", "texture", "sin", "cos"
  ]);

  const BUILTIN_TYPES = new Set([
    "int", "float", "bool", "String", "StringName", "Vector2", "Vector2i",
    "Vector3", "Vector3i", "Color", "Rect2", "Transform2D", "Array",
    "Dictionary", "Node", "Node2D", "CanvasItem", "Control", "Resource",
    "CharacterBody2D", "StaticBody2D", "AnimatableBody2D", "RigidBody2D",
    "Area2D", "CollisionShape2D", "CollisionPolygon2D", "RayCast2D",
    "ShapeCast2D", "Sprite2D", "AnimatedSprite2D", "AnimationPlayer",
    "AnimationTree", "Camera2D", "TileMapLayer", "TileSet", "Parallax2D",
    "PointLight2D", "DirectionalLight2D", "LightOccluder2D", "CanvasModulate",
    "GPUParticles2D", "CPUParticles2D", "AudioStreamPlayer",
    "AudioStreamPlayer2D", "CanvasLayer", "ProgressBar", "Label", "Button",
    "PanelContainer", "MarginContainer", "CenterContainer", "VBoxContainer",
    "HBoxContainer", "GridContainer", "Path2D", "PathFollow2D",
    "NavigationRegion2D", "NavigationAgent2D", "NavigationObstacle2D",
    "MultiMeshInstance2D", "MultiMesh", "VisibleOnScreenNotifier2D",
    "VisibleOnScreenEnabler2D", "BackBufferCopy", "ShaderMaterial", "Tween",
    "Timer", "Input", "JSON", "FileAccess", "AudioServer", "PackedScene",
    "PackedVector2Array", "PhysicsMaterial", "Engine", "OS", "InputEvent",
    "Texture2D", "StyleBoxFlat", "Theme", "Marker2D", "Line2D", "vec2",
    "vec3", "vec4", "sampler2D", "canvas_item", "hint_range", "hint_screen_texture"
  ]);

  function escHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightGDScript(code) {
    let out = "";
    let i = 0;
    const len = code.length;

    while (i < len) {
      const ch = code[i];

      // Comment (# GDScript or // GDShader)
      if (ch === "#" || (ch === "/" && code[i + 1] === "/")) {
        let j = i;
        while (j < len && code[j] !== "\n") j++;
        out += `<span class="tok-cmt">${escHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // String
      if (ch === '"' || ch === "'") {
        const q = ch;
        let j = i + 1;
        while (j < len && code[j] !== "\n") {
          if (code[j] === "\\" && j + 1 < len) { j += 2; continue; }
          if (code[j] === q) { j++; break; }
          j++;
        }
        out += `<span class="tok-str">${escHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Annotation (@export, @onready, etc.)
      if (ch === "@") {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_]/.test(code[j])) j++;
        out += `<span class="tok-ann">${escHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // NodePath $Node or %Node
      if (ch === "$" || ch === "%") {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_\/]/.test(code[j])) j++;
        if (j > i + 1) {
          out += `<span class="tok-nodepath">${escHtml(code.slice(i, j))}</span>`;
          i = j;
          continue;
        }
      }

      // Number (respecting decimals and not splitting identifier suffixes)
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < len && /[0-9._]/.test(code[j])) j++;
        out += `<span class="tok-num">${escHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Identifier
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < len && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        let k = j;
        while (k < len && code[k] === " ") k++;
        const isCall = code[k] === "(";

        if (CONTROL_KEYWORDS.has(word)) {
          out += `<span class="tok-ctrl">${escHtml(word)}</span>`;
        } else if (KEYWORDS.has(word)) {
          out += `<span class="tok-kw">${escHtml(word)}</span>`;
        } else if (BUILTIN_TYPES.has(word)) {
          out += `<span class="tok-type">${escHtml(word)}</span>`;
        } else if (BUILTIN_FUNCS.has(word) && isCall) {
          out += `<span class="tok-bifn">${escHtml(word)}</span>`;
        } else if (/^[A-Z][A-Z0-9_]{1,}$/.test(word) && !isCall) {
          out += `<span class="tok-const">${escHtml(word)}</span>`;
        } else if (isCall) {
          out += `<span class="tok-fn">${escHtml(word)}</span>`;
        } else {
          out += escHtml(word);
        }
        i = j;
        continue;
      }

      out += escHtml(ch);
      i++;
    }

    return out + "\n";
  }

  function highlightStaticBlock(code) {
    return highlightGDScript(code).replace(/\n$/, "");
  }

  const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" };
  const CLOSERS = new Set([")", "]", "}", '"', "'"]);

  function createEditor(container, initialCode = "") {
    container.innerHTML = `
      <div class="gd-editor-wrap">
        <div class="gd-editor-header">
          <span>script.gd — Godot GDScript 4 Editor</span>
          <span>Tab: Thụt lề | Enter: Tự căn lề | Tự đóng () "" []</span>
        </div>
        <div class="gd-editor-shell">
          <div class="gd-gutter" aria-hidden="true"></div>
          <div class="gd-code-area">
            <pre class="gd-highlight-layer" aria-hidden="true"></pre>
            <textarea class="gd-textarea" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea>
          </div>
        </div>
      </div>
    `;

    const gutter = container.querySelector(".gd-gutter");
    const pre = container.querySelector(".gd-highlight-layer");
    const ta = container.querySelector(".gd-textarea");

    function syncVisuals() {
      const val = ta.value;
      pre.innerHTML = highlightGDScript(val);
      const lineCount = Math.max(1, val.split("\n").length);
      let gHtml = "";
      for (let idx = 1; idx <= lineCount; idx++) {
        gHtml += `<div class="gd-gutter-line">${idx}</div>`;
      }
      gutter.innerHTML = gHtml;
      syncScroll();
    }

    function syncScroll() {
      gutter.scrollTop = ta.scrollTop;
      pre.scrollTop = ta.scrollTop;
      pre.scrollLeft = ta.scrollLeft;
    }

    ta.value = initialCode;
    syncVisuals();

    ta.addEventListener("input", (e) => {
      if (e && e.inputType === "insertText" && e.data && e.data.length === 1) {
        const ch = e.data;
        const pos = ta.selectionStart;
        const val = ta.value;

        // Deduplicate if user typed closer right before an auto-closed closer
        if (CLOSERS.has(ch) && val[pos] === ch && !(pos >= 2 && val[pos - 2] === "\\")) {
          ta.value = val.slice(0, pos) + val.slice(pos + 1);
          ta.selectionStart = ta.selectionEnd = pos;
        } else if (Object.prototype.hasOwnProperty.call(PAIRS, ch)) {
          const isQuote = ch === '"' || ch === "'";
          const prevChar = pos >= 2 ? val[pos - 2] : "";
          if (!(isQuote && /[A-Za-z0-9_]/.test(prevChar))) {
            ta.value = val.slice(0, pos) + PAIRS[ch] + val.slice(pos);
            ta.selectionStart = ta.selectionEnd = pos;
          }
        }
      }
      syncVisuals();
    });
    ta.addEventListener("scroll", syncScroll);

    ta.addEventListener("keydown", (e) => {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;

      // Tab / Shift+Tab
      if (e.key === "Tab") {
        e.preventDefault();
        if (start === end && !e.shiftKey) {
          ta.value = val.slice(0, start) + "\t" + val.slice(end);
          ta.selectionStart = ta.selectionEnd = start + 1;
        } else {
          const lineStart = val.lastIndexOf("\n", start - 1) + 1;
          let lineEnd = val.indexOf("\n", end);
          if (lineEnd === -1) lineEnd = val.length;
          const block = val.slice(lineStart, lineEnd);
          const lines = block.split("\n");
          let deltaStart = 0;
          let deltaTotal = 0;
          const nextLines = lines.map((ln, idx) => {
            if (e.shiftKey) {
              if (ln.startsWith("\t")) {
                if (idx === 0) deltaStart = -1;
                deltaTotal -= 1;
                return ln.slice(1);
              }
              const sp = ln.match(/^ {1,4}/);
              if (sp) {
                if (idx === 0) deltaStart = -sp[0].length;
                deltaTotal -= sp[0].length;
                return ln.slice(sp[0].length);
              }
              return ln;
            } else {
              if (idx === 0) deltaStart = 1;
              deltaTotal += 1;
              return "\t" + ln;
            }
          });
          ta.value = val.slice(0, lineStart) + nextLines.join("\n") + val.slice(lineEnd);
          ta.selectionStart = Math.max(lineStart, start + deltaStart);
          ta.selectionEnd = Math.max(ta.selectionStart, end + deltaTotal);
        }
        syncVisuals();
        return;
      }

      // Smart Enter Auto-Indent (like Godot IDE)
      if (e.key === "Enter") {
        e.preventDefault();
        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const curLineBefore = val.slice(lineStart, start);
        const indentMatch = curLineBefore.match(/^[ \t]*/);
        let indent = indentMatch ? indentMatch[0] : "";
        const trimmedBefore = curLineBefore.replace(/#.*$/, "").trimEnd();
        if (trimmedBefore.endsWith(":")) {
          indent += "\t";
        }
        ta.value = val.slice(0, start) + "\n" + indent + val.slice(end);
        ta.selectionStart = ta.selectionEnd = start + 1 + indent.length;
        syncVisuals();
        return;
      }

      // Backspace removes matching empty pair
      if (e.key === "Backspace" && start === end && start > 0) {
        const prev = val[start - 1];
        const next = val[start];
        if (PAIRS[prev] && PAIRS[prev] === next) {
          e.preventDefault();
          ta.value = val.slice(0, start - 1) + val.slice(start + 1);
          ta.selectionStart = ta.selectionEnd = start - 1;
          syncVisuals();
        }
      }
    });

    return {
      getValue: () => ta.value,
      setValue: (v) => { ta.value = v; syncVisuals(); },
      focus: () => ta.focus()
    };
  }

  global.GodotCodeEditor = { createEditor, highlightGDScript, highlightStaticBlock };
})(window);
