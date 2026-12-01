/* =========================================================
   GDScript 4 Interactive Subset Interpreter & Test Runner
   Supports Vector2/Vector3, Signals, Mock Nodes, Loops,
   Conditionals, Functions, Indentation Blocks & Simulations
   ========================================================= */
(function (global) {
  "use strict";

  class Vec2 {
    constructor(x = 0, y = 0) {
      this.x = Number(x) || 0;
      this.y = Number(y) || 0;
      this._type = "Vector2";
    }
    add(o) { return new Vec2(this.x + o.x, this.y + o.y); }
    sub(o) { return new Vec2(this.x - o.x, this.y - o.y); }
    mul(s) { return s instanceof Vec2 ? new Vec2(this.x * s.x, this.y * s.y) : new Vec2(this.x * s, this.y * s); }
    div(s) { return s instanceof Vec2 ? new Vec2(this.x / s.x, this.y / s.y) : new Vec2(this.x / s, this.y / s); }
    length() { return Math.hypot(this.x, this.y); }
    length_squared() { return this.x * this.x + this.y * this.y; }
    normalized() {
      const l = this.length();
      return l > 1e-6 ? new Vec2(this.x / l, this.y / l) : new Vec2(0, 0);
    }
    distance_to(o) { return Math.hypot(o.x - this.x, o.y - this.y); }
    direction_to(o) { return new Vec2(o.x - this.x, o.y - this.y).normalized(); }
    dot(o) { return this.x * o.x + this.y * o.y; }
    angle() { return Math.atan2(this.y, this.x); }
    rotated(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      return new Vec2(this.x * c - this.y * s, this.x * s + this.y * c);
    }
    lerp(to, w) { return new Vec2(this.x + (to.x - this.x) * w, this.y + (to.y - this.y) * w); }
    move_toward(to, delta) {
      const dx = to.x - this.x, dy = to.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= delta || dist < 1e-6) return new Vec2(to.x, to.y);
      return new Vec2(this.x + (dx / dist) * delta, this.y + (dy / dist) * delta);
    }
    clone() { return new Vec2(this.x, this.y); }
    toString() { return `Vector2(${roundNum(this.x)}, ${roundNum(this.y)})`; }
  }

  class Vec3 {
    constructor(x = 0, y = 0, z = 0) {
      this.x = Number(x) || 0;
      this.y = Number(y) || 0;
      this.z = Number(z) || 0;
      this._type = "Vector3";
    }
    add(o) { return new Vec3(this.x + o.x, this.y + o.y, this.z + o.z); }
    sub(o) { return new Vec3(this.x - o.x, this.y - o.y, this.z - o.z); }
    mul(s) { return s instanceof Vec3 ? new Vec3(this.x * s.x, this.y * s.y, this.z * s.z) : new Vec3(this.x * s, this.y * s, this.z * s); }
    div(s) { return s instanceof Vec3 ? new Vec3(this.x / s.x, this.y / s.y, this.z / s.z) : new Vec3(this.x / s, this.y / s, this.z / s); }
    length() { return Math.hypot(this.x, this.y, this.z); }
    normalized() {
      const l = this.length();
      return l > 1e-6 ? new Vec3(this.x / l, this.y / l, this.z / l) : new Vec3(0, 0, 0);
    }
    distance_to(o) { return Math.hypot(o.x - this.x, o.y - this.y, o.z - this.z); }
    dot(o) { return this.x * o.x + this.y * o.y + this.z * o.z; }
    cross(o) {
      return new Vec3(
        this.y * o.z - this.z * o.y,
        this.z * o.x - this.x * o.z,
        this.x * o.y - this.y * o.x
      );
    }
    lerp(to, w) { return new Vec3(this.x + (to.x - this.x) * w, this.y + (to.y - this.y) * w, this.z + (to.z - this.z) * w); }
    clone() { return new Vec3(this.x, this.y, this.z); }
    toString() { return `Vector3(${roundNum(this.x)}, ${roundNum(this.y)}, ${roundNum(this.z)})`; }
  }

  class GDColor {
    constructor(r = 1, g = 1, b = 1, a = 1) {
      this.r = r; this.g = g; this.b = b; this.a = a;
      this._type = "Color";
    }
    toString() { return `Color(${roundNum(this.r)}, ${roundNum(this.g)}, ${roundNum(this.b)}, ${roundNum(this.a)})`; }
  }

  function roundNum(n) {
    return Number.isInteger(n) ? n : Number(n.toFixed(3));
  }

  function gdStr(val) {
    if (val === null || val === undefined) return "null";
    if (val instanceof Vec2 || val instanceof Vec3 || val instanceof GDColor) return val.toString();
    if (Array.isArray(val)) return "[" + val.map(gdStr).join(", ") + "]";
    if (typeof val === "object" && val._isMockNode) return `<Node:${val.name}>`;
    if (typeof val === "object") {
      const entries = Object.entries(val).filter(([k]) => !k.startsWith("_")).map(([k, v]) => `"${k}": ${gdStr(v)}`);
      return "{" + entries.join(", ") + "}";
    }
    return String(val);
  }

  class GDError extends Error {
    constructor(msg, line = 0) {
      super(line > 0 ? `Dòng ${line}: ${msg}` : msg);
      this.line = line;
    }
  }

  class ReturnSignal {
    constructor(val) { this.value = val; }
  }
  class BreakSignal {}
  class ContinueSignal {}

  // Strip comments safely outside strings
  function stripComment(line) {
    let inStr = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inStr) {
        if (ch === "\\" && i + 1 < line.length) { i++; continue; }
        if (ch === inStr) inStr = null;
      } else {
        if (ch === '"' || ch === "'") inStr = ch;
        else if (ch === "#") return line.slice(0, i);
      }
    }
    return line;
  }

  function getIndent(raw) {
    let count = 0;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === " ") count += 1;
      else if (raw[i] === "\t") count += 4;
      else break;
    }
    return count;
  }

  // Tokenizer for GDScript expressions & statements
  function tokenizeExpr(src, lineNum) {
    const tokens = [];
    let i = 0;
    const len = src.length;
    const keywords = new Set(["and", "or", "not", "in", "is", "if", "else", "true", "false", "null", "True", "False"]);

    while (i < len) {
      const ch = src[i];
      if (ch === " " || ch === "\t") { i++; continue; }

      // String literal
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let str = "";
        i++;
        let closed = false;
        while (i < len) {
          if (src[i] === "\\" && i + 1 < len) {
            const nxt = src[i + 1];
            str += nxt === "n" ? "\n" : nxt === "t" ? "\t" : nxt;
            i += 2;
          } else if (src[i] === quote) {
            closed = true;
            i++;
            break;
          } else {
            str += src[i++];
          }
        }
        if (!closed) throw new GDError("Chuỗi ký tự chưa được đóng dấu ngoặc kép.", lineNum);
        tokens.push({ type: "STR", value: str });
        continue;
      }

      // NodePath $Node or %UniqueNode
      if (ch === "$" || ch === "%") {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_\/]/.test(src[j])) j++;
        if (j === i + 1) throw new GDError(`Ký tự '${ch}' cần tên Node theo sau (ví dụ: $Sprite2D).`, lineNum);
        tokens.push({ type: "NODEPATH", value: src.slice(i, j) });
        i = j;
        continue;
      }

      // Number
      if (/[0-9]/.test(ch) || (ch === "." && i + 1 < len && /[0-9]/.test(src[i + 1]))) {
        let j = i;
        let hasDot = false;
        while (j < len && (/[0-9_]/.test(src[j]) || (src[j] === "." && !hasDot))) {
          if (src[j] === ".") hasDot = true;
          j++;
        }
        const num = Number(src.slice(i, j).replace(/_/g, ""));
        tokens.push({ type: "NUM", value: num });
        i = j;
        continue;
      }

      // Identifier or keyword
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < len && /[A-Za-z0-9_]/.test(src[j])) j++;
        const word = src.slice(i, j);
        if (keywords.has(word)) {
          if (word === "true" || word === "True") tokens.push({ type: "BOOL", value: true });
          else if (word === "false" || word === "False") tokens.push({ type: "BOOL", value: false });
          else if (word === "null") tokens.push({ type: "NULL", value: null });
          else tokens.push({ type: "KW", value: word });
        } else {
          tokens.push({ type: "ID", value: word });
        }
        i = j;
        continue;
      }

      // Two-char operators
      const two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", ":=", "&&", "||", "->", "<<", ">>"].includes(two)) {
        tokens.push({ type: "OP", value: two });
        i += 2;
        continue;
      }

      // Single-char operators & punctuation
      if ("+-*/%<>=!&|^~()[]{},.:".includes(ch)) {
        tokens.push({ type: "OP", value: ch });
        i++;
        continue;
      }

      throw new GDError(`Ký tự không hợp lệ: '${ch}'`, lineNum);
    }
    return tokens;
  }

  // Recursive descent expression parser
  function parseExpression(tokens, lineNum) {
    let pos = 0;
    const peek = (off = 0) => tokens[pos + off] || null;
    const consume = () => tokens[pos++];

    function parseExpr() {
      return parseTernary();
    }

    function parseTernary() {
      const expr = parseOr();
      if (peek() && peek().type === "KW" && peek().value === "if") {
        consume();
        const cond = parseOr();
        if (!peek() || peek().type !== "KW" || peek().value !== "else") {
          throw new GDError("Biểu thức 'if' một dòng cần có 'else'.", lineNum);
        }
        consume();
        const alt = parseTernary();
        return { kind: "ternary", cond, yes: expr, no: alt };
      }
      return expr;
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && ((peek().type === "KW" && peek().value === "or") || (peek().type === "OP" && peek().value === "||"))) {
        consume();
        const right = parseAnd();
        left = { kind: "bin", op: "or", left, right };
      }
      return left;
    }

    function parseAnd() {
      let left = parseNot();
      while (peek() && ((peek().type === "KW" && peek().value === "and") || (peek().type === "OP" && peek().value === "&&"))) {
        consume();
        const right = parseNot();
        left = { kind: "bin", op: "and", left, right };
      }
      return left;
    }

    function parseNot() {
      if (peek() && ((peek().type === "KW" && peek().value === "not") || (peek().type === "OP" && peek().value === "!"))) {
        consume();
        return { kind: "unary", op: "not", arg: parseNot() };
      }
      return parseCmp();
    }

    function parseCmp() {
      let left = parseBitOr();
      const cmpOps = new Set(["==", "!=", "<", "<=", ">", ">="]);
      while (peek() && ((peek().type === "OP" && cmpOps.has(peek().value)) || (peek().type === "KW" && (peek().value === "in" || peek().value === "is")))) {
        const tok = consume();
        if (tok.value === "is" && peek() && peek().type === "ID") {
          const typeTok = consume();
          left = { kind: "istype", target: left, typeName: typeTok.value };
        } else {
          const right = parseBitOr();
          left = { kind: "bin", op: tok.value, left, right };
        }
      }
      return left;
    }

    function parseBitOr() {
      let left = parseBitXor();
      while (peek() && peek().type === "OP" && peek().value === "|") {
        consume();
        left = { kind: "bin", op: "|", left, right: parseBitXor() };
      }
      return left;
    }

    function parseBitXor() {
      let left = parseBitAnd();
      while (peek() && peek().type === "OP" && peek().value === "^") {
        consume();
        left = { kind: "bin", op: "^", left, right: parseBitAnd() };
      }
      return left;
    }

    function parseBitAnd() {
      let left = parseShift();
      while (peek() && peek().type === "OP" && peek().value === "&") {
        consume();
        left = { kind: "bin", op: "&", left, right: parseShift() };
      }
      return left;
    }

    function parseShift() {
      let left = parseAdd();
      while (peek() && peek().type === "OP" && (peek().value === "<<" || peek().value === ">>")) {
        const op = consume().value;
        left = { kind: "bin", op, left, right: parseAdd() };
      }
      return left;
    }

    function parseAdd() {
      let left = parseMul();
      while (peek() && peek().type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseMul();
        left = { kind: "bin", op, left, right };
      }
      return left;
    }

    function parseMul() {
      let left = parseUnary();
      while (peek() && peek().type === "OP" && (peek().value === "*" || peek().value === "/" || peek().value === "%")) {
        const op = consume().value;
        const right = parseUnary();
        left = { kind: "bin", op, left, right };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === "OP" && (peek().value === "-" || peek().value === "+")) {
        const op = consume().value;
        return { kind: "unary", op, arg: parseUnary() };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let node = parsePrimary();
      while (peek()) {
        if (peek().type === "OP" && peek().value === "(") {
          consume();
          const args = [];
          if (!(peek() && peek().type === "OP" && peek().value === ")")) {
            while (true) {
              args.push(parseExpr());
              if (peek() && peek().type === "OP" && peek().value === ",") {
                consume();
              } else break;
            }
          }
          if (!peek() || peek().value !== ")") throw new GDError("Thiếu dấu đóng ngoặc ')'.", lineNum);
          consume();
          node = { kind: "call", callee: node, args };
        } else if (peek().type === "OP" && peek().value === ".") {
          consume();
          if (!peek() || peek().type !== "ID") throw new GDError("Cần tên thuộc tính hoặc phương thức sau dấu '.'.", lineNum);
          const prop = consume().value;
          node = { kind: "member", obj: node, prop };
        } else if (peek().type === "OP" && peek().value === "[") {
          consume();
          const index = parseExpr();
          if (!peek() || peek().value !== "]") throw new GDError("Thiếu dấu đóng ngoặc vuông ']'.", lineNum);
          consume();
          node = { kind: "index", obj: node, index };
        } else {
          break;
        }
      }
      return node;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new GDError("Biểu thức chưa hoàn chỉnh.", lineNum);
      if (tok.type === "NUM" || tok.type === "STR" || tok.type === "BOOL" || tok.type === "NULL") {
        consume();
        return { kind: "lit", value: tok.value };
      }
      if (tok.type === "NODEPATH") {
        consume();
        return { kind: "nodepath", path: tok.value };
      }
      if (tok.type === "ID") {
        consume();
        return { kind: "id", name: tok.value };
      }
      if (tok.type === "OP" && tok.value === "(") {
        consume();
        const inner = parseExpr();
        if (!peek() || peek().value !== ")") throw new GDError("Thiếu dấu đóng ngoặc ')'.", lineNum);
        consume();
        return inner;
      }
      if (tok.type === "OP" && tok.value === "[") {
        consume();
        const items = [];
        if (!(peek() && peek().value === "]")) {
          while (true) {
            items.push(parseExpr());
            if (peek() && peek().value === ",") {
              consume();
              if (peek() && peek().value === "]") break;
            } else break;
          }
        }
        if (!peek() || peek().value !== "]") throw new GDError("Thiếu dấu ']' kết thúc Array.", lineNum);
        consume();
        return { kind: "array", items };
      }
      if (tok.type === "OP" && tok.value === "{") {
        consume();
        const pairs = [];
        if (!(peek() && peek().value === "}")) {
          while (true) {
            const k = parseExpr();
            if (!peek() || peek().value !== ":") throw new GDError("Dictionary cần dấu ':' giữa key và value.", lineNum);
            consume();
            const v = parseExpr();
            pairs.push([k, v]);
            if (peek() && peek().value === ",") {
              consume();
              if (peek() && peek().value === "}") break;
            } else break;
          }
        }
        if (!peek() || peek().value !== "}") throw new GDError("Thiếu dấu '}' kết thúc Dictionary.", lineNum);
        consume();
        return { kind: "dict", pairs };
      }
      throw new GDError(`Cú pháp không mong đợi gần '${tok.value}'.`, lineNum);
    }

    const ast = parseExpr();
    if (pos < tokens.length) {
      throw new GDError(`Ký tự dư thừa gần '${tokens[pos].value}'.`, lineNum);
    }
    return ast;
  }

  // Parse block of lines into AST statements
  function parseProgram(source) {
    const rawLines = source.replace(/\r\n/g, "\n").split("\n");
    const lines = [];
    for (let i = 0; i < rawLines.length; i++) {
      const cleaned = stripComment(rawLines[i]).replace(/\s+$/, "");
      if (!cleaned.trim()) continue;
      lines.push({
        lineNum: i + 1,
        indent: getIndent(cleaned),
        text: cleaned.trim()
      });
    }

    function parseBlock(startIdx, minIndent) {
      const stmts = [];
      let idx = startIdx;
      while (idx < lines.length) {
        const line = lines[idx];
        if (line.indent < minIndent) break;
        if (line.indent > minIndent && stmts.length === 0) {
          throw new GDError("Thụt lề (Indentation) không khớp với khối cha.", line.lineNum);
        }
        if (line.indent > minIndent) {
          throw new GDError("Thụt lề bất ngờ không có lệnh mở khối phía trước.", line.lineNum);
        }

        const t = line.text;

        // Annotations (@export, @onready) can precede var on same line or next line
        if (/^@(export|onready)\b/.test(t)) {
          const rest = t.replace(/^@[a-zA-Z0-9_]+(\([^)]*\))?\s*/, "");
          if (!rest) { idx++; continue; }
          line.text = rest;
        }

        // Metadata headers
        if (line.text.startsWith("extends ")) {
          stmts.push({ kind: "extends", cls: line.text.slice(8).trim(), line: line.lineNum });
          idx++; continue;
        }
        if (line.text.startsWith("class_name ")) {
          stmts.push({ kind: "class_name", name: line.text.slice(11).trim(), line: line.lineNum });
          idx++; continue;
        }
        if (line.text.startsWith("signal ")) {
          const sigName = line.text.slice(7).trim().split("(")[0].trim();
          stmts.push({ kind: "signal_decl", name: sigName, line: line.lineNum });
          idx++; continue;
        }
        const enumMatch = line.text.match(/^enum\s+(?:([A-Za-z_][A-Za-z0-9_]*)\s*)?\{\s*(.+)\s*\}$/);
        if (enumMatch) {
          const enumName = enumMatch[1] || null;
          const entries = enumMatch[2].split(",").map(s => s.trim()).filter(Boolean);
          stmts.push({ kind: "enum", enumName, entries, line: line.lineNum });
          idx++; continue;
        }
        if (line.text === "pass") { stmts.push({ kind: "pass", line: line.lineNum }); idx++; continue; }
        if (line.text === "break") { stmts.push({ kind: "break", line: line.lineNum }); idx++; continue; }
        if (line.text === "continue") { stmts.push({ kind: "continue", line: line.lineNum }); idx++; continue; }

        if (line.text.startsWith("return")) {
          const exprSrc = line.text.slice(6).trim();
          const expr = exprSrc ? parseExpression(tokenizeExpr(exprSrc, line.lineNum), line.lineNum) : null;
          stmts.push({ kind: "return", expr, line: line.lineNum });
          idx++; continue;
        }

        // var / const declaration
        const varMatch = line.text.match(/^(var|const)\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*:\s*([A-Za-z0-9_\[\]]+))?(?:\s*(:?=)\s*(.+))?$/);
        if (varMatch) {
          const isConst = varMatch[1] === "const";
          const name = varMatch[2];
          const initSrc = varMatch[5];
          const init = initSrc ? parseExpression(tokenizeExpr(initSrc, line.lineNum), line.lineNum) : { kind: "lit", value: null };
          stmts.push({ kind: "var", isConst, name, init, line: line.lineNum });
          idx++; continue;
        }

        // func declaration
        if (line.text.startsWith("func ")) {
          if (!line.text.endsWith(":")) throw new GDError("Khai báo 'func' phải kết thúc bằng dấu ':'.", line.lineNum);
          const fnSig = line.text.slice(5, -1).trim();
          const openP = fnSig.indexOf("(");
          const closeP = fnSig.lastIndexOf(")");
          if (openP < 0 || closeP < openP) throw new GDError("Cú pháp hàm phải có dấu ngoặc đơn ().", line.lineNum);
          const fnName = fnSig.slice(0, openP).trim();
          const paramsRaw = fnSig.slice(openP + 1, closeP).trim();
          const params = paramsRaw ? paramsRaw.split(",").map(p => p.trim().split(":")[0].split("=")[0].trim()).filter(Boolean) : [];
          idx++;
          if (idx >= lines.length || lines[idx].indent <= line.indent) {
            throw new GDError(`Hàm '${fnName}' cần có thân hàm thụt lề ở dòng dưới (hoặc dùng 'pass').`, line.lineNum);
          }
          const sub = parseBlock(idx, lines[idx].indent);
          stmts.push({ kind: "func", name: fnName, params, body: sub.stmts, line: line.lineNum });
          idx = sub.nextIdx;
          continue;
        }

        // if / elif / else
        if (line.text.startsWith("if ")) {
          if (!line.text.endsWith(":")) throw new GDError("Câu lệnh 'if' phải kết thúc bằng dấu ':'.", line.lineNum);
          const branches = [];
          const condSrc = line.text.slice(3, -1).trim();
          const condAst = parseExpression(tokenizeExpr(condSrc, line.lineNum), line.lineNum);
          idx++;
          if (idx >= lines.length || lines[idx].indent <= line.indent) {
            throw new GDError("Khối 'if' cần ít nhất 1 lệnh thụt lề bên dưới.", line.lineNum);
          }
          let sub = parseBlock(idx, lines[idx].indent);
          branches.push({ cond: condAst, body: sub.stmts });
          idx = sub.nextIdx;

          while (idx < lines.length && lines[idx].indent === line.indent) {
            const nxt = lines[idx];
            if (nxt.text.startsWith("elif ")) {
              if (!nxt.text.endsWith(":")) throw new GDError("'elif' phải kết thúc bằng dấu ':'.", nxt.lineNum);
              const cAst = parseExpression(tokenizeExpr(nxt.text.slice(5, -1).trim(), nxt.lineNum), nxt.lineNum);
              idx++;
              if (idx >= lines.length || lines[idx].indent <= line.indent) {
                throw new GDError("Khối 'elif' cần có lệnh thụt lề bên dưới.", nxt.lineNum);
              }
              sub = parseBlock(idx, lines[idx].indent);
              branches.push({ cond: cAst, body: sub.stmts });
              idx = sub.nextIdx;
            } else if (nxt.text === "else:") {
              idx++;
              if (idx >= lines.length || lines[idx].indent <= line.indent) {
                throw new GDError("Khối 'else:' cần có lệnh thụt lề bên dưới.", nxt.lineNum);
              }
              sub = parseBlock(idx, lines[idx].indent);
              branches.push({ cond: null, body: sub.stmts });
              idx = sub.nextIdx;
              break;
            } else {
              break;
            }
          }
          stmts.push({ kind: "if", branches, line: line.lineNum });
          continue;
        }

        // for loop
        if (line.text.startsWith("for ")) {
          if (!line.text.endsWith(":")) throw new GDError("Vòng lặp 'for' phải kết thúc bằng dấu ':'.", line.lineNum);
          const bodyHeader = line.text.slice(4, -1).trim();
          const inMatch = bodyHeader.match(/^([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+)$/);
          if (!inMatch) throw new GDError("Cú pháp 'for' đúng là: for bien in danh_sach:", line.lineNum);
          const iterVar = inMatch[1];
          const iterExpr = parseExpression(tokenizeExpr(inMatch[2], line.lineNum), line.lineNum);
          idx++;
          if (idx >= lines.length || lines[idx].indent <= line.indent) {
            throw new GDError("Vòng lặp 'for' cần ít nhất 1 lệnh thụt lề bên dưới.", line.lineNum);
          }
          const sub = parseBlock(idx, lines[idx].indent);
          stmts.push({ kind: "for", iterVar, iterExpr, body: sub.stmts, line: line.lineNum });
          idx = sub.nextIdx;
          continue;
        }

        // while loop
        if (line.text.startsWith("while ")) {
          if (!line.text.endsWith(":")) throw new GDError("Vòng lặp 'while' phải kết thúc bằng dấu ':'.", line.lineNum);
          const condAst = parseExpression(tokenizeExpr(line.text.slice(6, -1).trim(), line.lineNum), line.lineNum);
          idx++;
          if (idx >= lines.length || lines[idx].indent <= line.indent) {
            throw new GDError("Vòng lặp 'while' cần ít nhất 1 lệnh thụt lề bên dưới.", line.lineNum);
          }
          const sub = parseBlock(idx, lines[idx].indent);
          stmts.push({ kind: "while", cond: condAst, body: sub.stmts, line: line.lineNum });
          idx = sub.nextIdx;
          continue;
        }

        // match statement
        if (line.text.startsWith("match ")) {
          if (!line.text.endsWith(":")) throw new GDError("Câu lệnh 'match' phải kết thúc bằng dấu ':'.", line.lineNum);
          const valAst = parseExpression(tokenizeExpr(line.text.slice(6, -1).trim(), line.lineNum), line.lineNum);
          idx++;
          if (idx >= lines.length || lines[idx].indent <= line.indent) {
            throw new GDError("Khối 'match' cần ít nhất 1 nhánh thụt lề bên dưới.", line.lineNum);
          }
          const armIndent = lines[idx].indent;
          const arms = [];
          while (idx < lines.length && lines[idx].indent === armIndent) {
            const armLine = lines[idx];
            if (!armLine.text.endsWith(":")) throw new GDError("Nhánh 'match' phải kết thúc bằng dấu ':'.", armLine.lineNum);
            const patSrc = armLine.text.slice(0, -1).trim();
            const patAst = patSrc === "_" ? null : parseExpression(tokenizeExpr(patSrc, armLine.lineNum), armLine.lineNum);
            idx++;
            if (idx >= lines.length || lines[idx].indent <= armIndent) {
              throw new GDError("Thân nhánh 'match' cần thụt lề bên dưới.", armLine.lineNum);
            }
            const sub = parseBlock(idx, lines[idx].indent);
            arms.push({ pattern: patAst, body: sub.stmts });
            idx = sub.nextIdx;
          }
          stmts.push({ kind: "match", expr: valAst, arms, line: line.lineNum });
          continue;
        }

        // Assignment or expression statement
        const tokens = tokenizeExpr(line.text, line.lineNum);
        const assignOps = new Set(["=", "+=", "-=", "*=", "/="]);
        let assignIdx = -1;
        let depth = 0;
        for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
          const tk = tokens[tIdx];
          if (tk.type === "OP" && "([{".includes(tk.value)) depth++;
          else if (tk.type === "OP" && ")]}".includes(tk.value)) depth--;
          else if (depth === 0 && tk.type === "OP" && assignOps.has(tk.value)) {
            assignIdx = tIdx;
            break;
          }
        }

        if (assignIdx > 0) {
          const lhsAst = parseExpression(tokens.slice(0, assignIdx), line.lineNum);
          const op = tokens[assignIdx].value;
          const rhsAst = parseExpression(tokens.slice(assignIdx + 1), line.lineNum);
          stmts.push({ kind: "assign", lhs: lhsAst, op, rhs: rhsAst, line: line.lineNum });
        } else {
          const exprAst = parseExpression(tokens, line.lineNum);
          stmts.push({ kind: "expr", expr: exprAst, line: line.lineNum });
        }
        idx++;
      }
      return { stmts, nextIdx: idx };
    }

    const baseIndent = lines.length ? lines[0].indent : 0;
    return parseBlock(0, baseIndent).stmts;
  }

  function createRuntime(options = {}) {
    const is3D = Boolean(options.is3D);
    const logs = [];
    const emittedSignals = [];
    const groups = new Set(options.initialGroups || []);
    const declaredSignals = new Set(options.initialSignals || []);
    const inputPressed = new Set(options.inputPressed || []);
    const inputJustPressed = new Set(options.inputJustPressed || []);
    const inputJustReleased = new Set(options.inputJustReleased || []);
    const engineState = { time_scale: 1.0 };
    const mockNodes = new Map();
    const callsLog = [];
    const signalListeners = new Map();
    const mockFiles = new Map();
    const audioBuses = { Master: 0, BGM: 0, SFX: 0 };

    function makeSignalObj(sigKey) {
      return {
        _isSignal: true,
        name: sigKey,
        connect: (cb) => {
          if (typeof cb !== "function") throw new GDError("connect() cần truyền vào một hàm (Callable).");
          if (!signalListeners.has(sigKey)) signalListeners.set(sigKey, []);
          signalListeners.get(sigKey).push(cb);
          callsLog.push(`${sigKey}.connect()`);
        },
        emit: (...args) => {
          emittedSignals.push({ name: sigKey, args });
          callsLog.push(`${sigKey}.emit()`);
          const cbs = signalListeners.get(sigKey) || [];
          cbs.forEach(fn => fn(...args));
        }
      };
    }

    const state = {
      extendsClass: is3D ? "Node3D" : "Node2D",
      className: "",
      position: is3D ? new Vec3(0, 0, 0) : new Vec2(0, 0),
      global_position: is3D ? new Vec3(0, 0, 0) : new Vec2(0, 0),
      velocity: is3D ? new Vec3(0, 0, 0) : new Vec2(0, 0),
      rotation: is3D ? new Vec3(0, 0, 0) : 0,
      rotation_degrees: 0,
      scale: is3D ? new Vec3(1, 1, 1) : new Vec2(1, 1),
      visible: true,
      modulate: new GDColor(1, 1, 1, 1),
      health: 100,
      max_health: 100,
      score: 0,
      coins: 0,
      on_floor: options.onFloor !== undefined ? options.onFloor : true,
      on_wall: Boolean(options.onWall),
      freed: false,
      groups,
      emittedSignals,
      callsLog,
      logs,
      trail: []
    };

    function getMockNode(path) {
      if (!mockNodes.has(path)) {
        const cleanName = path.replace(/^[$%]/, "");
        const nodeObj = {
          _isMockNode: true,
          name: cleanName,
          visible: true,
          disabled: false,
          monitoring: true,
          monitorable: true,
          sync_to_physics: true,
          process_mode: 0,
          text: "",
          value: 0,
          progress: 0,
          progress_ratio: 0,
          bus: "Master",
          volume_db: 0,
          position: new Vec2(0, 0),
          global_position: new Vec2(0, 0),
          velocity: new Vec2(0, 0),
          rotation: 0,
          scale: new Vec2(1, 1),
          modulate: new GDColor(1, 1, 1, 1),
          target_position: new Vec2(100, 0),
          flip_h: false,
          emitting: false,
          energy: 1.0,
          current_anim: "",
          _maskBits: 1,
          _impulses: [],
          _colliding: Boolean(options.rayColliding),
          material: {
            _params: {},
            set_shader_parameter(k, v) { this._params[k] = v; callsLog.push(`${cleanName}.material.set_shader_parameter("${k}")`); }
          },
          timeout: makeSignalObj(`${cleanName}.timeout`),
          body_entered: makeSignalObj(`${cleanName}.body_entered`),
          area_entered: makeSignalObj(`${cleanName}.area_entered`),
          screen_exited: makeSignalObj(`${cleanName}.screen_exited`),
          pressed: makeSignalObj(`${cleanName}.pressed`),
          finished: makeSignalObj(`${cleanName}.finished`),
          play(anim = "default") { this.current_anim = anim; callsLog.push(`${cleanName}.play(${anim})`); },
          stop() { this.current_anim = ""; callsLog.push(`${cleanName}.stop()`); },
          is_colliding() { return this._colliding; },
          get_collider() { return this._colliding ? { name: "Wall", is_in_group: (g) => g === "wall" } : null; },
          get_collision_point() { return new Vec2(64, 0); },
          force_raycast_update() { callsLog.push(`${cleanName}.force_raycast_update()`); },
          force_shapecast_update() { callsLog.push(`${cleanName}.force_shapecast_update()`); },
          start() { callsLog.push(`${cleanName}.start()`); },
          restart() { callsLog.push(`${cleanName}.restart()`); },
          set_deferred(prop, val) { this[prop] = val; callsLog.push(`${cleanName}.set_deferred("${prop}")`); },
          set_collision_layer_value(layer, val) {
            callsLog.push(`${cleanName}.set_collision_layer_value(${layer}, ${val})`);
          },
          set_collision_mask_value(layer, val) {
            const bit = 1 << (layer - 1);
            this._maskBits = val ? (this._maskBits | bit) : (this._maskBits & ~bit);
            callsLog.push(`${cleanName}.set_collision_mask_value(${layer}, ${val})`);
          },
          apply_central_impulse(vec) {
            this._impulses.push(vec);
            callsLog.push(`${cleanName}.apply_central_impulse()`);
          }
        };
        mockNodes.set(path, nodeObj);
      }
      return mockNodes.get(path);
    }

    const Vector2NS = {
      ZERO: new Vec2(0, 0),
      ONE: new Vec2(1, 1),
      UP: new Vec2(0, -1),
      DOWN: new Vec2(0, 1),
      LEFT: new Vec2(-1, 0),
      RIGHT: new Vec2(1, 0)
    };

    const Vector3NS = {
      ZERO: new Vec3(0, 0, 0),
      ONE: new Vec3(1, 1, 1),
      UP: new Vec3(0, 1, 0),
      DOWN: new Vec3(0, -1, 0),
      LEFT: new Vec3(-1, 0, 0),
      RIGHT: new Vec3(1, 0, 0),
      FORWARD: new Vec3(0, 0, -1),
      BACK: new Vec3(0, 0, 1)
    };

    const InputNS = {
      is_action_pressed: (act) => inputPressed.has(act),
      is_action_just_pressed: (act) => inputJustPressed.has(act),
      is_action_just_released: (act) => inputJustReleased.has(act),
      get_axis: (neg, pos) => (inputPressed.has(pos) ? 1 : 0) - (inputPressed.has(neg) ? 1 : 0),
      get_vector: (l, r, u, d) => {
        const x = (inputPressed.has(r) ? 1 : 0) - (inputPressed.has(l) ? 1 : 0);
        const y = (inputPressed.has(d) ? 1 : 0) - (inputPressed.has(u) ? 1 : 0);
        return new Vec2(x, y).normalized();
      }
    };

    const TreeMock = {
      paused: false,
      call_group: (grp, fn) => callsLog.push(`get_tree().call_group("${grp}", "${fn}")`),
      change_scene_to_file: (p) => callsLog.push(`change_scene("${p}")`),
      create_timer: (sec, _proc = true, _phys = false, ignoreTs = false) => {
        callsLog.push(`create_timer(${sec}, ignore_ts=${Boolean(ignoreTs)})`);
        return { timeout: makeSignalObj("timer.timeout") };
      }
    };

    const globalScope = Object.create(null);
    Object.assign(globalScope, {
      PI: Math.PI,
      TAU: Math.PI * 2,
      INF: Infinity,
      Engine: engineState,
      Input: InputNS,
      Vector2: function Vector2Ctor(x = 0, y = 0) { return new Vec2(x, y); },
      Vector3: function Vector3Ctor(x = 0, y = 0, z = 0) { return new Vec3(x, y, z); },
      Color: function ColorCtor(r = 1, g = 1, b = 1, a = 1) { return new GDColor(r, g, b, a); },
      print: (...args) => logs.push(args.map(gdStr).join(" ")),
      push_warning: (...args) => logs.push("[Warning] " + args.map(gdStr).join(" ")),
      str: (...args) => args.map(gdStr).join(""),
      int: (v) => Math.trunc(Number(v) || 0),
      float: (v) => Number(v) || 0,
      abs: (v) => Math.abs(v),
      sign: (v) => Math.sign(v),
      min: (...a) => Math.min(...a),
      max: (...a) => Math.max(...a),
      minf: (...a) => Math.min(...a),
      maxf: (...a) => Math.max(...a),
      clamp: (v, lo, hi) => Math.min(Math.max(v, lo), hi),
      clampf: (v, lo, hi) => Math.min(Math.max(v, lo), hi),
      lerp: (a, b, w) => (a instanceof Vec2 || a instanceof Vec3) ? a.lerp(b, w) : a + (b - a) * w,
      move_toward: (from, to, delta) => {
        if (from instanceof Vec2) return from.move_toward(to, delta);
        if (Math.abs(to - from) <= delta) return to;
        return from + Math.sign(to - from) * delta;
      },
      snapped: (v, s) => (s ? Math.round(v / s) * s : v),
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      sqrt: Math.sqrt,
      pow: Math.pow,
      floor: Math.floor,
      ceil: Math.ceil,
      round: Math.round,
      deg_to_rad: (d) => d * (Math.PI / 180),
      rad_to_deg: (r) => r * (180 / Math.PI),
      len: (x) => Array.isArray(x) || typeof x === "string" ? x.length : Object.keys(x || {}).length,
      range: (a, b, step = 1) => {
        const res = [];
        const start = b === undefined ? 0 : a;
        const end = b === undefined ? a : b;
        if (step === 0) return res;
        for (let k = start; step > 0 ? k < end : k > end; k += step) res.push(k);
        return res;
      },
      randf: () => 0.42,
      randf_range: (lo, hi) => (lo + hi) * 0.5,
      randi_range: (lo, hi) => Math.floor((lo + hi) / 2),
      is_on_ceiling: () => false,
      preload: (p) => ({
        _resource: p,
        instantiate: () => {
          const base = String(p).split("/").pop().replace(".tscn", "") || "Instance";
          callsLog.push(`instantiate("${base}")`);
          return getMockNode(`$${base}_${callsLog.length}`);
        }
      }),
      load: (p) => ({
        _resource: p,
        instantiate: () => {
          const base = String(p).split("/").pop().replace(".tscn", "") || "Instance";
          callsLog.push(`instantiate("${base}")`);
          return getMockNode(`$${base}_${callsLog.length}`);
        }
      }),
      is_on_floor: () => state.on_floor,
      is_on_wall: () => state.on_wall,
      move_and_slide: (dt = 0.016) => {
        if (state.velocity instanceof Vec2) {
          state.position = state.position.add(state.velocity.mul(dt));
          state.global_position = state.position.clone();
          if (options.floorY !== undefined && state.position.y >= options.floorY) {
            state.position.y = options.floorY;
            state.velocity.y = 0;
            state.on_floor = true;
          } else if (options.floorY !== undefined && state.velocity.y < 0) {
            state.on_floor = false;
          }
        } else if (state.velocity instanceof Vec3) {
          state.position = state.position.add(state.velocity.mul(dt));
          state.global_position = state.position.clone();
        }
        callsLog.push("move_and_slide()");
        return true;
      },
      look_at: (target) => {
        if (target instanceof Vec2 && state.position instanceof Vec2) {
          state.rotation = Math.atan2(target.y - state.position.y, target.x - state.position.x);
        }
        callsLog.push("look_at()");
      },
      rotate: (rad) => {
        if (typeof state.rotation === "number") state.rotation += rad;
      },
      rotate_y: (rad) => {
        if (state.rotation instanceof Vec3) state.rotation.y += rad;
      },
      translate: (v) => {
        state.position = state.position.add(v);
        state.global_position = state.position.clone();
      },
      queue_free: () => { state.freed = true; callsLog.push("queue_free()"); },
      add_to_group: (g) => { groups.add(g); callsLog.push(`add_to_group("${g}")`); },
      is_in_group: (g) => groups.has(g),
      get_tree: () => TreeMock,
      emit_signal: (name, ...args) => {
        emittedSignals.push({ name, args });
        callsLog.push(`emit_signal("${name}")`);
      },
      create_tween: () => {
        const tw = {
          steps: [],
          _parallel: false,
          _loops: 1,
          _killed: false,
          tween_property: (obj, prop, val, dur) => {
            tw.steps.push({ kind: "prop", obj, prop, val, dur });
            callsLog.push(`tween_property("${prop}")`);
            return tw;
          },
          tween_callback: (cb) => {
            tw.steps.push({ kind: "cb", cb });
            callsLog.push("tween_callback()");
            if (typeof cb === "function") cb();
            return tw;
          },
          tween_interval: (sec) => {
            tw.steps.push({ kind: "interval", sec });
            callsLog.push("tween_interval()");
            return tw;
          },
          set_parallel: (p = true) => { tw._parallel = p; callsLog.push("tween.set_parallel()"); return tw; },
          set_loops: (n = 0) => { tw._loops = n; callsLog.push("tween.set_loops()"); return tw; },
          set_trans: () => { callsLog.push("tween.set_trans()"); return tw; },
          set_ease: () => { callsLog.push("tween.set_ease()"); return tw; },
          kill: () => { tw._killed = true; callsLog.push("tween.kill()"); }
        };
        return tw;
      },
      Tween: {
        TRANS_LINEAR: 0, TRANS_SINE: 1, TRANS_CUBIC: 4, TRANS_BOUNCE: 9, TRANS_ELASTIC: 10, TRANS_BACK: 11,
        EASE_IN: 0, EASE_OUT: 1, EASE_IN_OUT: 2
      },
      Node: {
        PROCESS_MODE_INHERIT: 0, PROCESS_MODE_PAUSABLE: 1, PROCESS_MODE_WHEN_PAUSED: 2, PROCESS_MODE_ALWAYS: 3, PROCESS_MODE_DISABLED: 4
      },
      JSON: {
        stringify: (v) => JSON.stringify(v),
        parse_string: (s) => { try { return JSON.parse(s); } catch (e) { return null; } }
      },
      FileAccess: {
        READ: 1, WRITE: 2,
        file_exists: (p) => mockFiles.has(p),
        open: (path, mode) => ({
          store_string: (txt) => { mockFiles.set(path, txt); callsLog.push(`FileAccess.store("${path}")`); },
          get_as_text: () => mockFiles.get(path) || "",
          close: () => {}
        })
      },
      AudioServer: {
        get_bus_index: (name) => (name in audioBuses ? Object.keys(audioBuses).indexOf(name) : 0),
        set_bus_volume_db: (idx, db) => {
          const keys = Object.keys(audioBuses);
          const k = keys[idx] || "Master";
          audioBuses[k] = db;
          callsLog.push(`AudioServer.set_bus_volume_db(${k})`);
        }
      },
      OS: {
        has_feature: (feat) => (options.features || ["web"]).includes(feat)
      },
      linear_to_db: (lin) => (lin <= 0.0001 ? -80.0 : 20.0 * Math.log10(lin)),
      set_collision_mask_value: (layer, val) => callsLog.push(`set_collision_mask_value(${layer}, ${val})`),
      apply_central_impulse: (v) => callsLog.push(`apply_central_impulse(${gdStr(v)})`),
      set_deferred: (prop, val) => callsLog.push(`set_deferred("${prop}", ${gdStr(val)})`)
    });

    // Attach static properties onto Vector2 / Vector3 constructors
    Object.assign(globalScope.Vector2, Vector2NS);
    Object.assign(globalScope.Vector3, Vector3NS);

    const selfProxy = {
      _isMockNode: true,
      get name() { return state.extendsClass || "Self"; },
      get position() { return state.position; },
      set position(v) { state.position = v; state.global_position = v.clone ? v.clone() : v; },
      get global_position() { return state.global_position; },
      set global_position(v) { state.global_position = v; state.position = v.clone ? v.clone() : v; },
      get velocity() { return state.velocity; },
      set velocity(v) { state.velocity = v; },
      get rotation() { return state.rotation; },
      set rotation(v) { state.rotation = v; },
      get scale() { return state.scale; },
      set scale(v) { state.scale = v; },
      get visible() { return state.visible; },
      set visible(v) { state.visible = v; },
      get modulate() { return state.modulate; },
      set modulate(v) { state.modulate = v; },
      is_in_group: (g) => groups.has(g),
      add_to_group: (g) => globalScope.add_to_group(g),
      queue_free: () => globalScope.queue_free(),
      emit_signal: (n, ...a) => globalScope.emit_signal(n, ...a),
      look_at: (t) => globalScope.look_at(t),
      rotate: (r) => globalScope.rotate(r),
      rotate_y: (r) => globalScope.rotate_y(r),
      translate: (v) => globalScope.translate(v)
    };
    globalScope.self = selfProxy;

    const functions = new Map();
    const topEnv = Object.create(globalScope);
    // Built-in node property getters/setters synced with state
    const nodePropKeys = new Set([
      "position", "global_position", "velocity", "rotation",
      "rotation_degrees", "scale", "visible", "modulate"
    ]);

    function getVar(env, name, line) {
      if (nodePropKeys.has(name) && !(Object.prototype.hasOwnProperty.call(env, name))) {
        if (name === "rotation_degrees" && typeof state.rotation === "number") {
          return state.rotation * (180 / Math.PI);
        }
        return state[name];
      }
      if (declaredSignals.has(name)) {
        return makeSignalObj(name);
      }
      if (functions.has(name)) {
        const fnDef = functions.get(name);
        const callable = (...args) => callUserFunc(fnDef, args, line);
        callable.bind = (...boundArgs) => (...args) => callUserFunc(fnDef, args.concat(boundArgs), line);
        callable.call = (...args) => callUserFunc(fnDef, args, line);
        return callable;
      }
      if (name in env) return env[name];
      throw new GDError(`Biến hoặc hàm '${name}' chưa được khai báo.`, line);
    }

    function setVar(env, name, val) {
      if (nodePropKeys.has(name)) {
        if (name === "rotation_degrees" && typeof val === "number") {
          state.rotation = val * (Math.PI / 180);
          state.rotation_degrees = val;
        } else {
          state[name] = val;
          if (name === "position") state.global_position = val.clone ? val.clone() : val;
        }
        return val;
      }
      let cur = env;
      while (cur && cur !== globalScope) {
        if (Object.prototype.hasOwnProperty.call(cur, name)) {
          cur[name] = val;
          return val;
        }
        cur = Object.getPrototypeOf(cur);
      }
      env[name] = val;
      return val;
    }

    let currentDelta = 0.016;

    function applyBin(op, a, b, line) {
      if (op === "+") {
        if (a instanceof Vec2 && b instanceof Vec2) return a.add(b);
        if (a instanceof Vec3 && b instanceof Vec3) return a.add(b);
        if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
        return a + b;
      }
      if (op === "-") {
        if (a instanceof Vec2 && b instanceof Vec2) return a.sub(b);
        if (a instanceof Vec3 && b instanceof Vec3) return a.sub(b);
        return a - b;
      }
      if (op === "*") {
        if (a instanceof Vec2) return a.mul(b);
        if (b instanceof Vec2) return b.mul(a);
        if (a instanceof Vec3) return a.mul(b);
        if (b instanceof Vec3) return b.mul(a);
        return a * b;
      }
      if (op === "/") {
        if (b === 0) throw new GDError("Không thể chia cho 0!", line);
        if (a instanceof Vec2) return a.div(b);
        if (a instanceof Vec3) return a.div(b);
        return a / b;
      }
      if (op === "%") return a % b;
      if (op === "|") return a | b;
      if (op === "&") return a & b;
      if (op === "^") return a ^ b;
      if (op === "<<") return a << b;
      if (op === ">>") return a >> b;
      if (op === "==") {
        if (a instanceof Vec2 && b instanceof Vec2) return Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4;
        return a === b;
      }
      if (op === "!=") return !applyBin("==", a, b, line);
      if (op === "<") return a < b;
      if (op === "<=") return a <= b;
      if (op === ">") return a > b;
      if (op === ">=") return a >= b;
      if (op === "in") {
        if (Array.isArray(b) || typeof b === "string") return b.includes(a);
        if (b && typeof b === "object") return Object.prototype.hasOwnProperty.call(b, a);
        return false;
      }
      throw new GDError(`Toán tử '${op}' chưa được hỗ trợ.`, line);
    }

    function evalAst(node, env, line) {
      switch (node.kind) {
        case "lit": return node.value;
        case "id": return getVar(env, node.name, line);
        case "nodepath": return getMockNode(node.path);
        case "array": return node.items.map(it => evalAst(it, env, line));
        case "dict": {
          const obj = {};
          for (const [k, v] of node.pairs) {
            obj[String(evalAst(k, env, line))] = evalAst(v, env, line);
          }
          return obj;
        }
        case "unary": {
          const v = evalAst(node.arg, env, line);
          if (node.op === "-") {
            if (v instanceof Vec2) return new Vec2(-v.x, -v.y);
            if (v instanceof Vec3) return new Vec3(-v.x, -v.y, -v.z);
            return -v;
          }
          if (node.op === "+") return +v;
          if (node.op === "not") return !v;
          return v;
        }
        case "bin": {
          if (node.op === "and") return Boolean(evalAst(node.left, env, line)) && Boolean(evalAst(node.right, env, line));
          if (node.op === "or") return Boolean(evalAst(node.left, env, line)) || Boolean(evalAst(node.right, env, line));
          return applyBin(node.op, evalAst(node.left, env, line), evalAst(node.right, env, line), line);
        }
        case "ternary": {
          return evalAst(node.cond, env, line) ? evalAst(node.yes, env, line) : evalAst(node.no, env, line);
        }
        case "istype": {
          const tVal = evalAst(node.target, env, line);
          if (!tVal) return false;
          if (node.typeName === "int" || node.typeName === "float") return typeof tVal === "number";
          if (node.typeName === "String") return typeof tVal === "string";
          if (node.typeName === "Array") return Array.isArray(tVal);
          if (node.typeName === "Vector2") return tVal instanceof Vec2;
          if (tVal === selfProxy) return state.extendsClass === node.typeName;
          return tVal.name === node.typeName || Boolean(tVal._isMockNode);
        }
        case "member": {
          const obj = evalAst(node.obj, env, line);
          if (obj === null || obj === undefined) throw new GDError(`Không thể truy cập '.${node.prop}' trên giá trị null.`, line);
          // Vector2 / Vector3 / Array / String helper methods
          if (Array.isArray(obj)) {
            if (node.prop === "append") return (v) => obj.push(v);
            if (node.prop === "pop_front") return () => obj.shift();
            if (node.prop === "pop_back") return () => obj.pop();
            if (node.prop === "size") return () => obj.length;
            if (node.prop === "is_empty") return () => obj.length === 0;
            if (node.prop === "has") return (v) => obj.includes(v);
            if (node.prop === "duplicate") return () => obj.slice();
            if (node.prop === "clear") return () => { obj.length = 0; };
          }
          if (typeof obj === "object" && !(obj instanceof Vec2) && !(obj instanceof Vec3)) {
            if (node.prop === "has" && typeof obj.has !== "function") return (k) => Object.prototype.hasOwnProperty.call(obj, k);
            if (node.prop === "get" && typeof obj.get !== "function") return (k, d = null) => Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : d;
            if (node.prop === "keys" && typeof obj.keys !== "function") return () => Object.keys(obj);
            if (node.prop === "values" && typeof obj.values !== "function") return () => Object.values(obj);
          }
          const val = obj[node.prop];
          if (typeof val === "function") return val.bind(obj);
          return val;
        }
        case "index": {
          const obj = evalAst(node.obj, env, line);
          const idx = evalAst(node.index, env, line);
          if (obj === null || obj === undefined) throw new GDError("Không thể lấy phần tử từ giá trị null.", line);
          return obj[idx];
        }
        case "call": {
          const args = node.args.map(a => evalAst(a, env, line));
          if (node.callee.kind === "id") {
            const fnName = node.callee.name;
            if (functions.has(fnName)) {
              return callUserFunc(functions.get(fnName), args, line);
            }
            if (fnName === "move_and_slide") {
              return globalScope.move_and_slide(currentDelta);
            }
          }
          const fn = evalAst(node.callee, env, line);
          if (typeof fn !== "function") throw new GDError("Đối tượng này không phải là hàm để gọi ().", line);
          return fn(...args);
        }
        default:
          throw new GDError("Nút cú pháp không xác định.", line);
      }
    }

    function callUserFunc(fnDef, args, line) {
      const fnEnv = Object.create(topEnv);
      for (let i = 0; i < fnDef.params.length; i++) {
        fnEnv[fnDef.params[i]] = args[i];
      }
      try {
        execBlock(fnDef.body, fnEnv);
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      }
      return null;
    }

    function assignTarget(lhs, op, rhsVal, env, line) {
      if (lhs.kind === "id") {
        if (op === "=") return setVar(env, lhs.name, rhsVal);
        const cur = getVar(env, lhs.name, line);
        const next = applyBin(op[0], cur, rhsVal, line);
        return setVar(env, lhs.name, next);
      }
      if (lhs.kind === "member") {
        const obj = evalAst(lhs.obj, env, line);
        if (!obj || typeof obj !== "object") throw new GDError(`Không thể gán thuộc tính '.${lhs.prop}'.`, line);
        if (op === "=") {
          obj[lhs.prop] = rhsVal;
        } else {
          obj[lhs.prop] = applyBin(op[0], obj[lhs.prop], rhsVal, line);
        }
        if (lhs.obj.kind === "id" && lhs.obj.name === "position") {
          state.global_position = state.position.clone ? state.position.clone() : state.position;
        }
        return obj[lhs.prop];
      }
      if (lhs.kind === "index") {
        const obj = evalAst(lhs.obj, env, line);
        const idx = evalAst(lhs.index, env, line);
        if (op === "=") obj[idx] = rhsVal;
        else obj[idx] = applyBin(op[0], obj[idx], rhsVal, line);
        return obj[idx];
      }
      throw new GDError("Vế trái phép gán không hợp lệ.", line);
    }

    function execBlock(stmts, env) {
      for (const st of stmts) {
        switch (st.kind) {
          case "extends":
            state.extendsClass = st.cls;
            if (st.cls.includes("3D") && state.position instanceof Vec2) {
              state.position = new Vec3(0, 0, 0);
              state.global_position = new Vec3(0, 0, 0);
              state.velocity = new Vec3(0, 0, 0);
              state.rotation = new Vec3(0, 0, 0);
              state.scale = new Vec3(1, 1, 1);
            }
            break;
          case "class_name":
            state.className = st.name;
            break;
          case "signal_decl":
            declaredSignals.add(st.name);
            break;
          case "enum": {
            const enumObj = {};
            st.entries.forEach((entry, idx) => {
              const parts = entry.split("=").map(s => s.trim());
              const key = parts[0];
              const val = parts.length > 1 ? Number(parts[1]) : idx;
              enumObj[key] = val;
              if (!st.enumName) env[key] = val;
            });
            if (st.enumName) env[st.enumName] = enumObj;
            break;
          }
          case "pass":
            break;
          case "break":
            throw new BreakSignal();
          case "continue":
            throw new ContinueSignal();
          case "return":
            throw new ReturnSignal(st.expr ? evalAst(st.expr, env, st.line) : null);
          case "var":
            env[st.name] = evalAst(st.init, env, st.line);
            break;
          case "func":
            functions.set(st.name, st);
            break;
          case "assign": {
            const val = evalAst(st.rhs, env, st.line);
            assignTarget(st.lhs, st.op, val, env, st.line);
            break;
          }
          case "expr":
            evalAst(st.expr, env, st.line);
            break;
          case "if": {
            for (const br of st.branches) {
              if (!br.cond || evalAst(br.cond, env, st.line)) {
                execBlock(br.body, env);
                break;
              }
            }
            break;
          }
          case "for": {
            const rawSeq = evalAst(st.iterExpr, env, st.line);
            let seq;
            if (Array.isArray(rawSeq)) {
              seq = rawSeq;
            } else if (typeof rawSeq === "number" && Number.isFinite(rawSeq)) {
              const lim = Math.min(5000, Math.max(0, Math.trunc(rawSeq)));
              seq = Array.from({ length: lim }, (_, k) => k);
            } else if (rawSeq && typeof rawSeq === "object") {
              seq = Object.keys(rawSeq);
            } else {
              throw new GDError("Vòng lặp 'for' cần một Array, số nguyên, hoặc Dictionary.", st.line);
            }
            let guard = 0;
            for (const item of seq) {
              if (++guard > 5000) throw new GDError("Vòng lặp vượt quá giới hạn an toàn (5000 lần).", st.line);
              env[st.iterVar] = item;
              try {
                execBlock(st.body, env);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                if (sig instanceof ContinueSignal) continue;
                throw sig;
              }
            }
            break;
          }
          case "while": {
            let guard = 0;
            while (evalAst(st.cond, env, st.line)) {
              if (++guard > 5000) throw new GDError("Vòng lặp 'while' lặp vô tận (quá 5000 lần)!", st.line);
              try {
                execBlock(st.body, env);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                if (sig instanceof ContinueSignal) continue;
                throw sig;
              }
            }
            break;
          }
          case "match": {
            const targetVal = evalAst(st.expr, env, st.line);
            for (const arm of st.arms) {
              if (arm.pattern === null || applyBin("==", targetVal, evalAst(arm.pattern, env, st.line), st.line)) {
                execBlock(arm.body, env);
                break;
              }
            }
            break;
          }
        }
      }
    }

    return {
      state,
      topEnv,
      functions,
      mockNodes,
      inputPressed,
      inputJustPressed,
      run(ast, simConfig = {}) {
        execBlock(ast, topEnv);
        if (functions.has("_ready")) {
          callUserFunc(functions.get("_ready"), [], 0);
        }
        state.trail.push(state.position.clone ? state.position.clone() : new Vec2(0, 0));

        const frames = simConfig.frames || 0;
        const delta = simConfig.delta || 0.016;
        currentDelta = delta;

        for (let f = 0; f < frames; f++) {
          if (simConfig.onFrame) simConfig.onFrame(f, this);
          if (functions.has("_physics_process")) {
            callUserFunc(functions.get("_physics_process"), [delta], 0);
          }
          if (functions.has("_process")) {
            callUserFunc(functions.get("_process"), [delta], 0);
          }
          if (f % 3 === 0 || f === frames - 1) {
            state.trail.push(state.position.clone ? state.position.clone() : new Vec2(0, 0));
          }
        }

        if (simConfig.callFunc && functions.has(simConfig.callFunc)) {
          callUserFunc(functions.get(simConfig.callFunc), simConfig.callArgs || [], 0);
        }

        return {
          state,
          env: topEnv,
          functions,
          mockNodes,
          signalListeners,
          mockFiles,
          audioBuses,
          engineState,
          logs,
          emittedSignals,
          callsLog
        };
      }
    };
  }

  function evaluateChallenge(source, challenge) {
    try {
      const ast = parseProgram(source);
      const simConfig = challenge.simConfig || {};
      const runtime = createRuntime(simConfig);
      const result = runtime.run(ast, simConfig);
      const checks = (challenge.tests || []).map(test => {
        try {
          const passed = Boolean(test.check(result, source));
          return { label: test.label, passed };
        } catch (err) {
          return { label: `${test.label} (Lỗi: ${err.message})`, passed: false };
        }
      });
      const allPassed = checks.length > 0 && checks.every(c => c.passed);
      return { ok: true, allPassed, checks, result };
    } catch (err) {
      return { ok: false, allPassed: false, error: err.message, checks: [], result: null };
    }
  }

  function drawStageBot(ctx, x, y, rot, sx, sy, colorStr = "#478cbf") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.fillStyle = colorStr;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 28, 7);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(-5, -3, 3.2, 0, Math.PI * 2); ctx.arc(5, -3, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#141920";
    ctx.beginPath(); ctx.arc(-4.5, -3, 1.5, 0, Math.PI * 2); ctx.arc(5.5, -3, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffca63";
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(11, -5); ctx.lineTo(11, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function inferStageKind(stageType, runOutput) {
    if (stageType && typeof stageType === "string" && !/^B\d+$/.test(stageType)) return stageType;
    const id = String(stageType || "");
    const map = {
      B01: "transform", B02: "transform", B03: "hero_inspector", B04: "transform",
      B05: "inventory_dict", B06: "signal_wire",
      B07: "physics_move", B08: "physics_move", B09: "four_bodies", B10: "layers_mask",
      B11: "hitbox_hurtbox", B12: "raycast", B13: "anim_tween", B14: "anim_tween",
      B15: "camera_shake", B16: "physics_move",
      B17: "world_light", B18: "world_light", B19: "world_light", B20: "audio_bus",
      B21: "ui_hud", B22: "ui_hud",
      B23: "fsm_data", B24: "fsm_data", B25: "fsm_data", B26: "fsm_data",
      B27: "path_nav_pool", B28: "path_nav_pool", B29: "path_nav_pool", B30: "path_nav_pool",
      B31: "path_nav_pool", B32: "signal_wire", B33: "path_nav_pool", B34: "path_nav_pool",
      B35: "physics_move", B36: "physics_move", B37: "physics_move", B38: "physics_move"
    };
    return map[id] || (runOutput && runOutput.mockNodes && runOutput.mockNodes.size > 0 ? "transform" : "transform");
  }

  // Draw context-aware visual preview on GODOT PRACTICE STAGE Canvas
  function renderChallengeStage(canvas, runOutput, stageType = "") {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width = canvas.clientWidth || 380;
    const h = canvas.height = canvas.clientHeight || 255;

    ctx.fillStyle = "#141920";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(71, 140, 191, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const cx = w / 2, cy = h / 2;
    if (!runOutput || !runOutput.state) {
      ctx.strokeStyle = "rgba(255, 112, 133, 0.28)";
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
      ctx.strokeStyle = "rgba(66, 255, 194, 0.28)";
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
      ctx.fillStyle = "#8ea0b8";
      ctx.font = "12.5px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Nhấn 'Chạy Code & Kiểm Tra' để xem mô phỏng kết quả!", cx, cy - 4);
      ctx.textAlign = "left";
      return;
    }

    const st = runOutput.state;
    const env = runOutput.env || {};
    const nodes = runOutput.mockNodes || new Map();
    const kind = inferStageKind(stageType, runOutput);

    if (kind === "hero_inspector") {
      const col = st.modulate instanceof GDColor
        ? `rgb(${Math.round(st.modulate.r * 71)}, ${Math.round(st.modulate.g * 140)}, ${Math.round(st.modulate.b * 191)})`
        : "#478cbf";
      const curHp = Number(env.current_hp ?? env.hp ?? st.health ?? 100);
      const maxHp = Math.max(1, Number(env.MAX_HP ?? 200));
      const spd = Number(env.speed ?? 0);
      const hName = String(env.hero_name || "Gobot");
      const sx = st.scale instanceof Vec2 ? Math.max(0.7, Math.min(1.8, st.scale.x)) : 1.15;
      drawStageBot(ctx, cx, cy - 8, 0, sx, sx, col);
      ctx.fillStyle = "#eef3f8"; ctx.font = "bold 13px Segoe UI, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(hName, cx, cy - 46);
      const bw = 150;
      ctx.fillStyle = "#181c23"; ctx.fillRect(cx - bw / 2, cy + 28, bw, 12);
      ctx.strokeStyle = "#4b5668"; ctx.strokeRect(cx - bw / 2, cy + 28, bw, 12);
      ctx.fillStyle = "#42ffc2";
      ctx.fillRect(cx - bw / 2 + 2, cy + 30, Math.max(0, Math.min(1, curHp / maxHp)) * (bw - 4), 8);
      ctx.fillStyle = "#ffca63"; ctx.font = "11.5px Consolas, monospace";
      ctx.fillText(`HP: ${curHp}/${maxHp} | speed: ${spd}`, cx, cy + 58);
      ctx.textAlign = "left";
    } else if (kind === "inventory_dict") {
      const bagArr = Array.isArray(env.bag) ? env.bag : (Array.isArray(env.hits) ? env.hits : []);
      const dictObj = env.summary || env.stats || env.prices || {};
      ctx.fillStyle = "#222831";
      ctx.fillRect(14, 34, w * 0.45, h - 48);
      ctx.strokeStyle = "#63b3ed"; ctx.strokeRect(14, 34, w * 0.45, h - 48);
      ctx.fillStyle = "#63b3ed"; ctx.font = "bold 11px Consolas, monospace";
      ctx.fillText(`Array (${bagArr.length} items)`, 22, 50);
      bagArr.slice(0, 5).forEach((v, i) => {
        ctx.fillStyle = "#eef3f8"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(`[${i}] ${gdStr(v)}`, 22, 70 + i * 24);
      });

      const rx = w * 0.52;
      ctx.fillStyle = "#222831";
      ctx.fillRect(rx, 34, w - rx - 14, h - 48);
      ctx.strokeStyle = "#42ffc2"; ctx.strokeRect(rx, 34, w - rx - 14, h - 48);
      ctx.fillStyle = "#42ffc2"; ctx.font = "bold 11px Consolas, monospace";
      ctx.fillText("Dictionary / Match", rx + 10, 50);
      Object.entries(dictObj).slice(0, 5).forEach(([k, v], i) => {
        ctx.fillStyle = "#ffeda1"; ctx.font = "11.5px Consolas, monospace";
        ctx.fillText(`${k}: ${gdStr(v)}`, rx + 10, 72 + i * 24);
      });
    } else if (kind === "signal_wire") {
      ctx.fillStyle = "#222831"; ctx.fillRect(24, cy - 32, 110, 64);
      ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = 2; ctx.strokeRect(24, cy - 32, 110, 64);
      ctx.fillRect(w - 134, cy - 32, 110, 64);
      ctx.strokeStyle = "#42ffc2"; ctx.strokeRect(w - 134, cy - 32, 110, 64);
      ctx.fillStyle = "#eef3f8"; ctx.font = "bold 11.5px Segoe UI, sans-serif";
      ctx.fillText("Emitter Node", 42, cy + 4);
      ctx.fillText("Listener HUD", w - 118, cy + 4);

      const activeSig = runOutput.emittedSignals && runOutput.emittedSignals.length > 0;
      ctx.strokeStyle = activeSig ? "#42ffc2" : "#4b5668";
      ctx.lineWidth = activeSig ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(134, cy); ctx.lineTo(w - 134, cy); ctx.stroke();
      const sigTxt = activeSig ? `${runOutput.emittedSignals[0].name}(${runOutput.emittedSignals[0].args.map(gdStr).join(",")})` : "Chưa emit signal";
      ctx.fillStyle = activeSig ? "#ffca63" : "#7f8b9c"; ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "center"; ctx.fillText(sigTxt, cx, cy - 12); ctx.textAlign = "left";
    } else if (kind === "four_bodies") {
      ctx.fillStyle = "#2d3540"; ctx.fillRect(16, h - 42, w - 32, 16);
      ctx.fillStyle = "#ffca63"; ctx.font = "10.5px Consolas, monospace";
      const conv = nodes.get("$Conveyor");
      ctx.fillText(`Conveyor: ${conv && conv.constant_linear_velocity ? gdStr(conv.constant_linear_velocity) : "(0,0)"}`, 20, h - 12);
      const lift = nodes.get("$MovingLift");
      ctx.fillStyle = lift && lift.sync_to_physics ? "#42ffc2" : "#4b5668";
      ctx.fillRect(cx - 42, cy + 16, 84, 14);
      ctx.fillStyle = "#eef3f8"; ctx.fillText("AnimLift", cx - 28, cy + 10);
      const crate = nodes.get("$WoodCrate");
      ctx.fillStyle = crate && crate._impulses && crate._impulses.length ? "#ffb373" : "#7f8b9c";
      ctx.fillRect(w - 86, cy - 26, 36, 36);
      drawStageBot(ctx, 72 + (st.velocity.x > 0 ? 45 : 0), h - 58, 0, 0.9, 0.9, "#478cbf");
    } else if (kind === "raycast") {
      drawStageBot(ctx, 78, cy + 18, 0, 1, 1, "#8da5f3");
      const beamColor = runOutput.logs.length > 0 || runOutput.callsLog.length > 0 ? "#42ffc2" : "#ffca63";
      ctx.strokeStyle = beamColor; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(92, cy + 18); ctx.lineTo(w - 60, cy + 18); ctx.stroke();
      ctx.fillStyle = "#ff7085"; ctx.fillRect(w - 60, cy - 45, 22, 110);
      ctx.fillStyle = "#eef3f8"; ctx.font = "11px Consolas, monospace";
      ctx.fillText("Wall", w - 62, cy - 52);
    } else if (kind === "hitbox_hurtbox") {
      drawStageBot(ctx, cx - 64, cy + 6, 0, 1, 1, "#478cbf");
      ctx.strokeStyle = "#ffca63"; ctx.lineWidth = 2; ctx.strokeRect(cx - 30, cy - 16, 46, 44);
      ctx.fillStyle = "#ffca63"; ctx.font = "10.5px Consolas, monospace"; ctx.fillText("Hitbox", cx - 26, cy - 22);
      if (st.freed) {
        ctx.fillStyle = "#ff7085"; ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.fillText("Enemy Hurtbox -> queue_free()!", cx + 30, cy + 6);
      } else {
        drawStageBot(ctx, cx + 68, cy + 6, 0, 1, 1, "#ff7085");
      }
    } else if (kind === "layers_mask") {
      drawStageBot(ctx, 70, cy + 6, 0, 1, 1, "#478cbf");
      ctx.fillStyle = "#42ffc2"; ctx.font = "11.5px Consolas, monospace";
      ctx.fillText(`Collision Ops: ${runOutput.callsLog.slice(0, 2).join(", ") || "Configured"}`, 115, cy - 14);
      for (let b = 1; b <= 5; b++) {
        ctx.fillStyle = b === 2 ? "#ff7085" : "#2d3540";
        ctx.fillRect(115 + (b - 1) * 44, cy, 36, 26);
        ctx.strokeStyle = "#63b3ed"; ctx.strokeRect(115 + (b - 1) * 44, cy, 36, 26);
        ctx.fillStyle = "#eef3f8"; ctx.fillText(`L${b}`, 125 + (b - 1) * 44, cy + 17);
      }
    } else if (kind === "anim_tween") {
      const spr = nodes.get("$AnimatedSprite2D") || nodes.get("$Sprite2D");
      const flip = spr && spr.flip_h ? -1 : 1;
      const sx = st.scale instanceof Vec2 ? Math.max(0.6, Math.min(1.8, st.scale.x)) : 1.15;
      const sy = st.scale instanceof Vec2 ? Math.max(0.6, Math.min(1.8, st.scale.y)) : 1.15;
      drawStageBot(ctx, cx, cy, 0, flip * sx, sy, "#42ffc2");
      ctx.fillStyle = "#ffca63"; ctx.font = "bold 11.5px Consolas, monospace";
      ctx.textAlign = "center";
      const animName = (spr && spr.current_anim) || (runOutput.callsLog.find(c => c.includes("tween")) || "anim");
      ctx.fillText(`Anim/Tween: ${animName} | flip_h=${Boolean(spr && spr.flip_h)}`, cx, cy + 52);
      ctx.textAlign = "left";
    } else if (kind === "camera_shake") {
      ctx.strokeStyle = "#ff7085"; ctx.lineWidth = 2; ctx.strokeRect(24, 34, w - 48, h - 50);
      const ox = (env.trauma ? env.trauma * 10 : 0);
      ctx.strokeStyle = "#42ffc2"; ctx.strokeRect(66 + ox, 52, w - 132, h - 86);
      drawStageBot(ctx, cx + ox, cy + 8, 0, 0.95, 0.95, "#478cbf");
      ctx.fillStyle = "#ffca63"; ctx.font = "11px Consolas, monospace";
      ctx.fillText(`Camera Limit + Trauma: ${Number(env.trauma ?? 0).toFixed(2)}`, 32, 50);
    } else if (kind === "world_light") {
      const mod = nodes.get("$CanvasModulate");
      const tl = nodes.get("$TorchLight");
      ctx.fillStyle = mod ? "rgba(12, 16, 36, 0.72)" : "rgba(25, 32, 48, 0.45)";
      ctx.fillRect(0, 30, w, h - 30);
      if (!tl || tl.visible !== false) {
        const gr = ctx.createRadialGradient(cx, cy + 8, 6, cx, cy + 8, 88);
        gr.addColorStop(0, "rgba(255, 195, 90, 0.85)");
        gr.addColorStop(1, "rgba(255, 140, 40, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(cx, cy + 8, 88, 0, Math.PI * 2); ctx.fill();
      }
      drawStageBot(ctx, cx, cy + 8, 0, 0.95, 0.95, "#ffca63");
    } else if (kind === "audio_bus") {
      const buses = runOutput.audioBuses || { Master: 0, BGM: 0, SFX: 0 };
      Object.entries(buses).forEach(([name, db], idx) => {
        const bx = 56 + idx * 92;
        const pct = Math.max(0.05, Math.min(1, (Number(db) + 40) / 40));
        ctx.fillStyle = "#181c23"; ctx.fillRect(bx, 48, 40, h - 88);
        ctx.strokeStyle = "#4b5668"; ctx.strokeRect(bx, 48, 40, h - 88);
        ctx.fillStyle = idx === 0 ? "#42ffc2" : "#63b3ed";
        ctx.fillRect(bx + 4, 48 + (1 - pct) * (h - 88), 32, pct * (h - 88));
        ctx.fillStyle = "#eef3f8"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(`${name}:${Number(db).toFixed(1)}`, bx - 6, h - 20);
      });
    } else if (kind === "ui_hud") {
      const btn = nodes.get("$BuyButton");
      const bar = nodes.get("$HPBar") || nodes.get("$HealthBar");
      const pause = nodes.get("$PauseMenu");
      ctx.fillStyle = "#222831"; ctx.fillRect(36, 44, w - 72, h - 66);
      ctx.strokeStyle = "#8eef97"; ctx.lineWidth = 2; ctx.strokeRect(36, 44, w - 72, h - 66);
      if (bar) {
        const val = Number(bar.value ?? 60);
        ctx.fillStyle = "#181c23"; ctx.fillRect(60, 74, w - 120, 22);
        ctx.fillStyle = "#42ffc2"; ctx.fillRect(62, 76, Math.max(0, Math.min(1, val / 100)) * (w - 124), 18);
        ctx.fillStyle = "#eef3f8"; ctx.font = "bold 11.5px Consolas, monospace";
        ctx.fillText(`ProgressBar.value = ${val}`, 62, 118);
      } else if (btn) {
        ctx.fillStyle = btn.disabled ? "#4b5668" : "#1e9e68";
        ctx.fillRect(cx - 70, cy + 8, 140, 34);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.fillText(btn.text || "UI Button", cx, cy + 29); ctx.textAlign = "left";
      } else {
        ctx.fillStyle = "#8eef97"; ctx.font = "bold 12px Consolas, monospace";
        ctx.fillText(`Pause Visible: ${Boolean(pause && pause.visible)}`, 60, cy + 12);
      }
    } else if (kind === "fsm_data") {
      const fileKeys = runOutput.mockFiles ? Array.from(runOutput.mockFiles.keys()) : [];
      if (fileKeys.length > 0) {
        ctx.fillStyle = "#222831"; ctx.fillRect(28, 44, w - 56, h - 64);
        ctx.strokeStyle = "#42ffc2"; ctx.strokeRect(28, 44, w - 56, h - 64);
        ctx.fillStyle = "#42ffc2"; ctx.font = "bold 12px Consolas, monospace";
        ctx.fillText(`Saved File: ${fileKeys[0]}`, 42, 70);
        ctx.fillStyle = "#ffeda1"; ctx.font = "11px Consolas, monospace";
        ctx.fillText(String(runOutput.mockFiles.get(fileKeys[0])).slice(0, 44), 42, 98);
      } else {
        const curState = env.current_state !== undefined ? env.current_state : (env.total_score !== undefined ? env.total_score : "FSM");
        ["IDLE", "RUN", "JUMP", "ATTACK"].forEach((s, i) => {
          const sx = 34 + i * 78;
          const active = String(curState) === String(i) || String(curState) === s;
          ctx.fillStyle = active ? "#478cbf" : "#222831"; ctx.fillRect(sx, cy - 16, 68, 36);
          ctx.strokeStyle = active ? "#42ffc2" : "#4b5668"; ctx.strokeRect(sx, cy - 16, 68, 36);
          ctx.fillStyle = "#eef3f8"; ctx.font = "bold 11px Consolas, monospace";
          ctx.fillText(s, sx + 10, cy + 6);
        });
      }
    } else if (kind === "path_nav_pool") {
      const follow = nodes.get("$PatrolPath/Follower") || nodes.get("$Follower");
      const ratio = follow ? Number(follow.progress_ratio || 0) : 0.45;
      ctx.strokeStyle = "#63b3ed"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(46, cy + 30); ctx.quadraticCurveTo(cx, cy - 40, w - 46, cy + 30); ctx.stroke();
      const bx = 46 + ratio * (w - 92);
      drawStageBot(ctx, bx, cy, st.rotation || 0, 0.9, 0.9, "#ffca63");
      ctx.fillStyle = "#42ffc2"; ctx.font = "11px Consolas, monospace";
      ctx.fillText(`Calls: ${runOutput.callsLog.length} | Logs: ${runOutput.logs.length}`, 20, h - 18);
    } else {
      // Transform / Physics_move default enhanced renderer
      ctx.strokeStyle = "rgba(255, 112, 133, 0.28)";
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
      ctx.strokeStyle = "rgba(66, 255, 194, 0.28)";
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

      const scaleFactor = kind === "physics_move" ? 0.25 : 0.35;
      const mapX = (px) => Math.max(22, Math.min(w - 22, cx + px * scaleFactor));
      const mapY = (py) => Math.max(36, Math.min(h - 22, cy + py * scaleFactor));

      if (kind === "physics_move") {
        ctx.fillStyle = "#2d3540";
        ctx.fillRect(16, mapY(24), w - 32, 10);
      }

      if (st.trail.length > 1) {
        ctx.strokeStyle = "#ffca63";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        st.trail.forEach((p, idx) => {
          const sx = mapX(p.x || 0), sy = mapY(p.y || 0);
          if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }

      const px = mapX(st.position.x || 0);
      const py = mapY(st.position.y || 0);
      const rot = typeof st.rotation === "number" ? st.rotation : 0;
      const sx = st.scale instanceof Vec2 ? Math.max(0.4, Math.min(2.0, st.scale.x)) : 1;
      const sy = st.scale instanceof Vec2 ? Math.max(0.4, Math.min(2.0, st.scale.y)) : 1;

      if (!st.freed && st.visible) {
        const shield = nodes.get("$ShieldSprite");
        if (shield && shield.visible) {
          ctx.strokeStyle = "#42ffc2"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.stroke();
        }
        drawStageBot(ctx, px, py, rot, sx, sy, st.emittedSignals.length > 0 ? "#42ffc2" : "#478cbf");
        if (st.velocity instanceof Vec2 && st.velocity.length() > 1) {
          ctx.strokeStyle = "#ffca63"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(px, py);
          ctx.lineTo(px + clampVec(st.velocity.x * 0.08, 48), py + clampVec(st.velocity.y * 0.08, 48));
          ctx.stroke();
        }
      } else if (st.freed) {
        ctx.fillStyle = "#ff7085"; ctx.font = "bold 12px Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("queue_free() — Node đã giải phóng!", cx, cy);
        ctx.textAlign = "left";
      }
    }

    // HUD Status Strip
    ctx.fillStyle = "rgba(24, 28, 35, 0.9)";
    ctx.fillRect(6, 6, w - 12, 22);
    ctx.fillStyle = "#b3becd";
    ctx.font = "11px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`pos: ${gdStr(st.position)} | vel: ${gdStr(st.velocity)} | ts: ${engineStateDisplay(runOutput)}`, 12, 20);
  }

  function clampVec(v, lim) { return Math.max(-lim, Math.min(lim, v)); }
  function engineStateDisplay(runOutput) {
    return runOutput && runOutput.engineState ? Number(runOutput.engineState.time_scale).toFixed(2) : "1.00";
  }

  global.GDScriptRunner = {
    Vec2,
    Vec3,
    GDColor,
    gdStr,
    parseProgram,
    evaluateChallenge,
    renderChallengeStage
  };
})(window);
