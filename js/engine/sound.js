/* =========================================================
   Sound FX & Confetti Engine (Zero external assets)
   ========================================================= */
(function (global) {
  "use strict";

  const SoundFX = {
    enabled: true,
    ctx: null,

    _ensureCtx() {
      if (!this.enabled) return null;
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      } catch (e) {
        return null;
      }
    },

    _tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {
        // Ignore browser audio policy errors safely
      }
    },

    click() {
      this._tone(520, 0.06, "triangle", 0.05);
    },

    run() {
      this._tone(440, 0.08, "sine", 0.06, 0);
      this._tone(554, 0.09, "sine", 0.06, 0.06);
    },

    success() {
      this._tone(523.25, 0.12, "triangle", 0.08, 0);
      this._tone(659.25, 0.12, "triangle", 0.08, 0.08);
      this._tone(783.99, 0.18, "triangle", 0.09, 0.16);
      this._tone(1046.5, 0.28, "sine", 0.09, 0.24);
    },

    error() {
      this._tone(220, 0.14, "sawtooth", 0.05, 0);
      this._tone(175, 0.18, "sawtooth", 0.05, 0.1);
    },

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) this.click();
      return this.enabled;
    }
  };

  // Lightweight Confetti Effect
  const Confetti = {
    particles: [],
    animId: null,

    burst(count = 65) {
      const canvas = document.getElementById("confetti-canvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
      const colors = ["#478cbf", "#ffd166", "#06d6a0", "#a78bfa", "#ff6b6b", "#64b5f6"];

      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: canvas.width * (0.25 + Math.random() * 0.5),
          y: canvas.height * 0.35,
          vx: (Math.random() - 0.5) * 14,
          vy: -Math.random() * 11 - 3,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 1.0
        });
      }

      if (!this.animId) {
        const loop = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.35;
            p.rot += p.vrot;
            p.life -= 0.014;
            if (p.life <= 0 || p.y > canvas.height + 20) {
              this.particles.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
            ctx.restore();
          }
          if (this.particles.length > 0) {
            this.animId = requestAnimationFrame(loop);
          } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            this.animId = null;
          }
        };
        this.animId = requestAnimationFrame(loop);
      }
    }
  };

  global.SoundFX = SoundFX;
  global.Confetti = Confetti;
})(window);
