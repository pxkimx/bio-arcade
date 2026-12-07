/* Bio Arcade engine: game registry, palette, input, sound, particles and the run loop.
 *
 * A game registers itself with BioArcade.register({...}); see README.md ("Writing a game") for the contract.
 * Everything here is drawn in a fixed logical space of 960 x 600; the engine scales it to the window.
 */
(function () {
  "use strict";
  const W = 960, H = 600;

  /* ---------------- palette (follows the Light | Dark switch) ---------------- */
  const PAL = {
    dark: {
      dark: true, bg: "#071a1d", bg2: "#0d2a2f", panel: "#10323a", ink: "#e6f6f3", dim: "#93b5b1", faint: "#4f706c",
      line: "rgba(140,230,220,0.14)", accent: "#3fe0c5", accent2: "#ffc65c", good: "#57e38b", bad: "#ff6b6b", warn: "#ffc65c",
      A: "#4fdc7a", C: "#4ea8ff", G: "#ffc147", T: "#ff6470", U: "#ff6470",
      p: ["#3fe0c5", "#ff8a5c", "#b18cff", "#5cc8ff", "#ffd35c", "#ff6fae", "#8ee06a"],
      glow: 1,
    },
    light: {
      dark: false, bg: "#eef2f4", bg2: "#ffffff", panel: "#ffffff", ink: "#12262a", dim: "#4d6266", faint: "#8a9a9d",
      line: "rgba(0,40,50,0.13)", accent: "#0a8f7e", accent2: "#b86e00", good: "#16884a", bad: "#c9302c", warn: "#a86400",
      A: "#1f9d4c", C: "#1f6fd1", G: "#c98500", T: "#d6343f", U: "#d6343f",
      p: ["#0a8f7e", "#e0622a", "#7a52d6", "#1b8fd6", "#c99a00", "#d63d86", "#4f9a1f"],
      glow: 0,
    },
  };
  const palette = () => (document.documentElement.dataset.theme === "light" ? PAL.light : PAL.dark);

  /* ---------------- small helpers shared by games ---------------- */
  const U = {
    rnd: (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)),
    rint: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    shuffle: (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    dist: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),
    ease: (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3),
    /** rgba() from a #rrggbb colour */
    alpha(hex, a) {
      if (hex.startsWith("rgba") || hex.startsWith("rgb")) return hex;
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    },
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    },
    /** text with a font shorthand; align/baseline default centre */
    text(ctx, s, x, y, font, color, align = "center", base = "middle") {
      ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y);
    },
    MONO: 'ui-monospace, "SF Mono", Menlo, monospace',
    SANS: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
    SERIF: '"New York", "Iowan Old Style", Georgia, serif',
  };

  /* ---------------- sound: tiny synth, no files ---------------- */
  let actx = null, muted = false;
  try { muted = localStorage.getItem("bioarcade.muted") === "1"; } catch (e) {}
  function tone(f, dur, type = "square", vol = 0.06, f2 = null, delay = 0) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const t0 = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio is optional */ }
  }
  const SFX = {
    blip: () => tone(880, 0.05, "square", 0.035),
    tick: () => tone(1500, 0.025, "square", 0.02),
    good: () => { tone(660, 0.07, "square", 0.04); tone(990, 0.09, "square", 0.04, null, 0.06); },
    bad: () => tone(240, 0.22, "sawtooth", 0.05, 90),
    hit: () => tone(520, 0.08, "triangle", 0.08, 160),
    pop: () => tone(420, 0.06, "triangle", 0.07, 1100),
    shoot: () => tone(1200, 0.07, "square", 0.025, 500),
    power: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, "square", 0.04, null, i * 0.07)),
    level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.07, null, i * 0.08)),
    over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, null, i * 0.16)),
  };
  function setMuted(m) { muted = m; try { localStorage.setItem("bioarcade.muted", m ? "1" : "0"); } catch (e) {} }

  /* ---------------- input ---------------- */
  const SWALLOW = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "tab", "backspace"]);
  const Input = {
    held: new Set(), hits: new Set(),
    mouse: { x: W / 2, y: H / 2, down: false, clicked: false, rclicked: false, released: false, inside: false },
    down(k) { return this.held.has(k); },
    hit(k) { return this.hits.has(k); },
    anyHit(...ks) { return ks.some((k) => this.hits.has(k)); },
    endFrame() { this.hits.clear(); this.mouse.clicked = this.mouse.rclicked = this.mouse.released = false; },
    reset() { this.held.clear(); this.hits.clear(); this.mouse.down = false; },
  };

  /* ---------------- particles and floating text (drawn by the engine) ---------------- */
  class FX {
    constructor() { this.parts = []; this.floats = []; this.rings = []; }
    burst(x, y, color, n = 14, speed = 160, life = 0.7, size = 3) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = speed * (0.35 + Math.random() * 0.65);
        this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, color, size: size * (0.6 + Math.random() * 0.8) });
      }
    }
    ring(x, y, color, r = 40, life = 0.5) { this.rings.push({ x, y, color, r, life, max: life }); }
    float(x, y, text, color, size = 18) { this.floats.push({ x, y, text, color, size, life: 1, max: 1 }); }
    update(dt) {
      for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt; }
      for (const f of this.floats) { f.y -= 40 * dt; f.life -= dt; }
      for (const r of this.rings) r.life -= dt;
      this.parts = this.parts.filter((p) => p.life > 0);
      this.floats = this.floats.filter((f) => f.life > 0);
      this.rings = this.rings.filter((r) => r.life > 0);
    }
    draw(ctx) {
      ctx.save();
      for (const r of this.rings) {
        const t = 1 - r.life / r.max;
        ctx.globalAlpha = 1 - t; ctx.strokeStyle = r.color; ctx.lineWidth = 3 * (1 - t) + 0.5;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.3 + t), 0, Math.PI * 2); ctx.stroke();
      }
      for (const p of this.parts) {
        ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      for (const f of this.floats) {
        ctx.globalAlpha = Math.min(1, f.life * 2.2);
        U.text(ctx, f.text, f.x, f.y, `700 ${f.size}px ${U.MONO}`, f.color);
      }
      ctx.restore();
    }
  }

  /* ---------------- registry ---------------- */
  const BA = window.BioArcade = {
    W, H, U, palette, games: [], sfx: SFX,
    get muted() { return muted; }, setMuted,
    register(def) {
      for (const k of ["id", "title", "create"]) if (!def[k]) throw new Error(`game is missing "${k}"`);
      if (this.games.some((g) => g.id === def.id)) return;
      this.games.push(def);
    },
    input: Input,
  };

  /* ---------------- the run loop ---------------- */
  // BA.Runner(canvas, hooks): hooks.onHud(obj), onScore(score), onToast(text, kind), onShake(), onOver(result), onPause(bool)
  BA.Runner = class Runner {
    constructor(canvas, hooks) {
      this.cv = canvas; this.ctx = canvas.getContext("2d"); this.hooks = hooks;
      this.state = "idle"; this.raf = 0; this.def = null; this.game = null;
      this._loop = this._loop.bind(this);
      this.fit();
      new ResizeObserver(() => this.fit()).observe(canvas);
      const pos = (e) => {
        const r = canvas.getBoundingClientRect();
        Input.mouse.x = ((e.clientX - r.left) / r.width) * W;
        Input.mouse.y = ((e.clientY - r.top) / r.height) * H;
      };
      canvas.addEventListener("pointermove", (e) => { pos(e); Input.mouse.inside = true; });
      canvas.addEventListener("pointerleave", () => { Input.mouse.inside = false; });
      canvas.addEventListener("pointerdown", (e) => {
        pos(e); canvas.setPointerCapture?.(e.pointerId);
        if (e.button === 2) Input.mouse.rclicked = true; else { Input.mouse.down = true; Input.mouse.clicked = true; }
      });
      canvas.addEventListener("pointerup", (e) => { pos(e); if (e.button !== 2) { Input.mouse.down = false; Input.mouse.released = true; } });
      canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    fit() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(this.cv.clientWidth * dpr)), h = Math.max(1, Math.round(this.cv.clientHeight * dpr));
      if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
      this.scale = w / W;
      if (this.state === "paused" || this.state === "idle" || this.state === "over") this._render();
    }
    start(def, mode) {
      this.stop();
      this.def = def; this.mode = mode; this.score = 0; this.t = 0; this.fx = new FX(); this.overAt = null;
      Input.reset();
      const self = this;
      const api = this.api = {
        W, H, mode, U, fx: this.fx, sfx: (n) => SFX[n] && SFX[n](),
        get c() { return palette(); },
        get t() { return self.t; },
        get score() { return self.score; },
        add(n) { self.score = Math.max(0, Math.round(self.score + n)); self.hooks.onScore?.(self.score); return self.score; },
        setScore(n) { self.score = Math.max(0, Math.round(n)); self.hooks.onScore?.(self.score); },
        hud(obj) { self.hooks.onHud?.(obj); },
        toast(text, kind = "") { self.hooks.onToast?.(text, kind); },
        shake() { self.hooks.onShake?.(); },
        burst: (...a) => self.fx.burst(...a),
        ring: (...a) => self.fx.ring(...a),
        float: (...a) => self.fx.float(...a),
        over(result = {}) { if (self.overAt === null) { self.overAt = self.t + (result.delay ?? 1.0); self.result = result; } },
        get gameOver() { return self.overAt !== null; },
      };
      this.game = def.create(api);
      this.hooks.onScore?.(0);
      this.state = "playing"; this.last = performance.now();
      this.raf = requestAnimationFrame(this._loop);
    }
    pause(p = true) {
      if (p && this.state === "playing") { this.state = "paused"; Input.reset(); this.hooks.onPause?.(true); }
      else if (!p && this.state === "paused") { this.state = "playing"; this.last = performance.now(); Input.reset(); this.hooks.onPause?.(false); this.raf = requestAnimationFrame(this._loop); }
    }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.game?.destroy) try { this.game.destroy(); } catch (e) {} this.game = null; this.state = "idle"; }
    _loop(now) {
      if (this.state !== "playing") return;
      const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000)); this.last = now;
      this.t += dt;
      try {
        this.game.update(dt, Input);
      } catch (e) { console.error(e); }
      this.fx.update(dt);
      this._render();
      Input.endFrame();
      if (this.overAt !== null && this.t >= this.overAt) {
        this.state = "over";
        const r = this.result || {};
        this.hooks.onOver?.({ score: this.score, title: r.title || "Game over", lines: r.lines || [], kicker: r.kicker });
        return;
      }
      this.raf = requestAnimationFrame(this._loop);
    }
    _render() {
      const ctx = this.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      if (!this.game) return;
      ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      ctx.save();
      try { this.game.draw(ctx); } catch (e) { console.error(e); }
      ctx.restore();
      this.fx.draw(ctx);
    }
  };
  BA._PAL = PAL;
})();
