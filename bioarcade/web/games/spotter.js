/* Slide Spotter: name the cell at the eyepiece pointer before the countdown runs out.
 * Real micrographs come from games/spotter/manifest.js (window.SPOTTER_TYPES and window.SPOTTER_SLIDES),
 * which index.html loads before this file. See that file for the schema.
 */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U, TAU = Math.PI * 2;
  const BASE = "games/spotter/";
  const EX = 292, EY = 306, FR = 244; // eyepiece centre and field radius
  const OX = 590, OW = 340, OY = 160, OH = 54, OG = 63; // answer buttons
  const PER = 10; // slides per level
  const KEYS = [["1", "a"], ["2", "b"], ["3", "c"], ["4", "d"]];
  const MODE_LABEL = { blood: "Blood smear", tissue: "Tissues", all: "Everything" };
  const inMode = (mode, group) => mode === "all" || (mode === "blood" ? group === "blood" : group === "tissue");

  /* fallback table, used only when the manifest is missing (e.g. the headless smoke test) */
  const FALLBACK = {
    neutrophil: { name: "Neutrophil", group: "blood", tier: 1, tell: "Nucleus of 3–5 lobes; pale pink cytoplasm with fine granules", lookalikes: ["eosinophil", "monocyte"] },
    eosinophil: { name: "Eosinophil", group: "blood", tier: 1, tell: "Usually bilobed nucleus; large orange-red granules", lookalikes: ["neutrophil"] },
    lymphocyte: { name: "Lymphocyte", group: "blood", tier: 1, tell: "Round, dense nucleus with a thin rim of blue cytoplasm", lookalikes: ["monocyte"] },
    monocyte: { name: "Monocyte", group: "blood", tier: 2, tell: "Kidney-shaped nucleus, grey-blue cytoplasm", lookalikes: ["lymphocyte"] },
    skeletal: { name: "Skeletal muscle", group: "tissue", tier: 1, tell: "Striated fibers with peripheral nuclei", lookalikes: ["smooth"] },
    smooth: { name: "Smooth muscle", group: "tissue", tier: 1, tell: "Spindle cells with central cigar-shaped nuclei", lookalikes: ["skeletal"] },
    hepatocyte: { name: "Hepatocyte", group: "tissue", tier: 2, tell: "Polygonal cells in plates, round central nuclei", lookalikes: ["adipocyte"] },
    adipocyte: { name: "Adipocyte", group: "tissue", tier: 1, tell: "Empty-looking cell with a flattened peripheral nucleus", lookalikes: ["hepatocyte"] },
    mast: { name: "Mast cell", group: "other", tier: 2, tell: "Metachromatic purple granules with toluidine blue", lookalikes: ["eosinophil"] },
  };
  const types = () => (window.SPOTTER_TYPES && Object.keys(window.SPOTTER_TYPES).length ? window.SPOTTER_TYPES : FALLBACK);
  const tierOf = (t) => (t && t.tier) || 1;

  /* ---------------- image loading (once per page) ---------------- */
  const HAS_IMG = typeof Image !== "undefined";
  let LOADED = null; // [{ s, img, ok }] ok: 0 loading, 1 loaded, -1 failed
  function ensureLoad() {
    if (LOADED) return LOADED;
    const T = types();
    const list = (Array.isArray(window.SPOTTER_SLIDES) ? window.SPOTTER_SLIDES : []).filter((s) => s && s.file && T[s.type]);
    if (!HAS_IMG) {
      // headless: one virtual slide per type so the game logic can run
      LOADED = Object.keys(T).map((k) => ({ s: { type: k, stain: T[k].group === "blood" ? "Wright–Giemsa" : "H&E", hx: 0.5, hy: 0.5, hr: 0.06, credit: "test" }, img: null, ok: 1, w: 800, h: 600 }));
      return LOADED;
    }
    LOADED = list.map((s) => {
      const e = { s, img: new Image(), ok: 0, w: 1, h: 1 };
      e.img.onload = () => { e.w = e.img.naturalWidth || e.img.width || 1; e.h = e.img.naturalHeight || e.img.height || 1; e.ok = e.w > 1 ? 1 : -1; };
      e.img.onerror = () => { e.ok = -1; };
      e.img.src = BASE + s.file;
      return e;
    });
    return LOADED;
  }

  /* ---------------- text helpers ---------------- */
  function wrap(ctx, s, x, y, maxW, lh, font, color, maxLines = 4) {
    ctx.font = font;
    const words = String(s).split(" ");
    let line = "", n = 0;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        if (++n >= maxLines) { U.text(ctx, line + " …", x, y, font, color, "left", "top"); return y + lh; }
        U.text(ctx, line, x, y, font, color, "left", "top"); y += lh; line = w;
      } else line = t;
    }
    if (line) U.text(ctx, line, x, y, font, color, "left", "top");
    return y + lh;
  }
  function fit(ctx, s, maxW, font) {
    ctx.font = font; s = String(s);
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 4 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1);
    return s + "…";
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  /* a stylised smear, used for the cabinet preview and for headless/virtual slides (deterministic from seed) */
  function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function fakeSmear(ctx, cx, cy, r, seed, wbc) {
    ctx.fillStyle = "#f2e6ea"; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const rr = r * 0.075;
    for (let i = 0; i < 70; i++) {
      const x = cx + (hash(seed + i) * 2 - 1) * r, y = cy + (hash(seed + i + 99) * 2 - 1) * r;
      if (Math.hypot(x - cx, y - cy) < r * 0.2) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, "#f6dcdc"); g.addColorStop(0.35, "#f3d2d3"); g.addColorStop(0.8, "#e29da3"); g.addColorStop(1, "#d48c93");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr * (0.9 + 0.2 * hash(seed + i + 7)), 0, TAU); ctx.fill();
    }
    if (!wbc) return;
    ctx.fillStyle = "#e7cfdc"; ctx.beginPath(); ctx.arc(cx, cy, r * 0.16, 0, TAU); ctx.fill();
    ctx.fillStyle = "#56307c";
    for (let k = 0; k < 3; k++) { const a = -1.2 + k * 1.1; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.07, cy + Math.sin(a) * r * 0.07, r * 0.055, 0, TAU); ctx.fill(); }
  }

  function create(api) {
    const mode = MODE_LABEL[api.mode] ? api.mode : "all";
    const T = types();
    const S = {
      level: 1, lives: 3, streak: 0, best: 0, slide: 0, total: 0, correct: 0, levMiss: 0,
      phase: "load", pt: 0, T: 10, timer: 10, cur: null, view: null, opts: [], pick: -1,
      stats: {}, lastFile: null, lastType: null, hover: -1, gained: 0, newT: [], perfect: false, avail: [], waited: 0,
    };
    const timeFor = (l) => Math.max(3.6, 10 - 0.9 * (l - 1));
    const lives = () => "♥".repeat(Math.max(0, S.lives)) + "·".repeat(Math.max(0, 3 - S.lives));
    function hud() {
      api.hud({ Level: S.level, Lives: lives(), Streak: S.streak, Slide: `${Math.min(PER, S.slide + (S.phase === "fb" ? 0 : 1))}/${PER}` });
    }

    function pool() {
      const lv = Math.min(S.level, 3);
      const p = S.avail.filter((e) => tierOf(T[e.s.type]) <= lv);
      return p.length ? p : S.avail;
    }
    function chooseSlide() {
      const p = pool();
      let tot = 0;
      const w = p.map((e) => {
        const k = e.s.type, st = S.stats[k];
        let v = 1;
        if (e.s.file && e.s.file === S.lastFile && p.length > 1) v = 0.02;
        else if (k === S.lastType) v = 0.3;
        if (S.level <= 3 && tierOf(T[k]) === S.level) v *= 2;
        if (st) v *= 1 + Math.min(2, (st.n - st.ok) * 0.6);
        tot += v; return v;
      });
      let r = Math.random() * tot;
      for (let i = 0; i < p.length; i++) { r -= w[i]; if (r <= 0) return p[i]; }
      return p[p.length - 1];
    }
    function options(k) {
      const nl = S.level >= 3 ? 3 : S.level === 2 ? 2 : 1;
      const all = Object.keys(T).filter((id) => id !== k);
      const ok = (id) => T[id] && id !== k;
      const like = U.shuffle((T[k].lookalikes || []).filter(ok)).slice(0, nl);
      const rest = (f) => U.shuffle(all.filter((id) => !like.includes(id) && f(id)));
      const g = T[k].group;
      const seenTypes = new Set(S.avail.map((e) => e.s.type));
      const o = [k, ...like];
      for (const id of [...rest((id) => T[id].group === g && seenTypes.has(id)), ...rest((id) => T[id].group === g),
        ...rest((id) => inMode(mode, T[id].group)), ...rest(() => true)]) {
        if (o.length >= 4) break;
        if (!o.includes(id)) o.push(id);
      }
      return U.shuffle(o);
    }
    // random rotation (quarter turns), flip, zoom and pan, keeping the field covered and the target near the middle
    function makeView(e) {
      const w = e.w, h = e.h, rot = U.rint(0, 3) * Math.PI / 2, fx = Math.random() < 0.5 ? -1 : 1;
      const s = Math.max((2 * FR) / w, (2 * FR) / h) * U.rnd(1.08, 1.32);
      const ax = Math.max(0, (w * s) / 2 - FR), ay = Math.max(0, (h * s) / 2 - FR);
      const has = typeof e.s.hx === "number" && typeof e.s.hy === "number";
      const tx = has ? (e.s.hx - 0.5) * w * s : 0, ty = has ? (e.s.hy - 0.5) * h * s : 0;
      const jit = has ? 18 : Math.min(ax, ay, 60);
      const lx = U.clamp(tx + U.rnd(-jit, jit), -ax, ax), ly = U.clamp(ty + U.rnd(-jit, jit), -ay, ay);
      const v = { rot, fx, s, lx, ly, has, tr: 0, sx: EX, sy: EY };
      if (has) {
        const qx = fx * (tx - lx), qy = ty - ly, c = Math.cos(rot), sn = Math.sin(rot);
        v.sx = EX + qx * c - qy * sn; v.sy = EY + qx * sn + qy * c;
        v.tr = Math.max(10, (typeof e.s.hr === "number" ? e.s.hr : 0.06) * w * s);
      }
      return v;
    }
    function nextSlide() {
      const e = chooseSlide();
      S.cur = e; S.lastFile = e.s.file || null; S.lastType = e.s.type;
      S.view = makeView(e); S.opts = options(e.s.type); S.pick = -1;
      S.T = timeFor(S.level); S.timer = S.T;
      S.phase = "intro"; S.pt = 0; hud();
    }
    function answer(i) {
      if (S.phase !== "ask") return;
      const k = S.cur.s.type, ok = i >= 0 && S.opts[i] === k, st = S.stats[k] || (S.stats[k] = { ok: 0, n: 0 });
      st.n++; S.total++; S.pick = i; S.phase = "fb"; S.pt = 0; S.slide++;
      const c = api.c, by = OY + Math.max(0, i) * OG + OH / 2;
      if (ok) {
        st.ok++; S.correct++; S.streak++; S.best = Math.max(S.best, S.streak);
        const mult = 1 + 0.1 * Math.min(S.streak - 1, 15);
        const pts = Math.round((50 + 10 * S.level + 100 * S.timer / S.T) * mult);
        api.add(pts); S.gained = pts;
        api.float(S.view.sx, S.view.sy - 30, `+${pts}`, c.good, 24);
        api.burst(OX + OW / 2, by, c.good, 18, 220); api.ring(S.view.sx, S.view.sy, c.good, 60);
        if (S.streak % 5 === 0) { api.sfx("power"); api.toast(`${S.streak} in a row: ×${mult.toFixed(1)} points`, "good"); } else api.sfx("good");
      } else {
        S.lives--; S.streak = 0; S.levMiss++; S.gained = 0;
        api.sfx("bad"); api.shake();
        if (i >= 0) api.burst(OX + OW / 2, by, c.bad, 14, 160); else api.toast("Time's up", "bad");
      }
      hud();
    }
    function levelUp() {
      S.perfect = S.levMiss === 0;
      S.level++; S.slide = 0; S.levMiss = 0;
      if (S.perfect) { S.lives = Math.min(3, S.lives + 1); api.add(200 * (S.level - 1)); }
      const seen = new Set(S.avail.map((e) => e.s.type));
      S.newT = S.level <= 3 ? [...seen].filter((k) => tierOf(T[k]) === S.level).map((k) => T[k].name) : [];
      S.phase = "level"; S.pt = 0; api.sfx("level"); hud();
    }
    function finish() {
      S.phase = "dead"; S.pt = 0; api.sfx("over");
      const pct = S.total ? Math.round((100 * S.correct) / S.total) : 0;
      const lines = [`${S.correct} of ${S.total} slides named (${pct}%)`, `Best streak: ${S.best} · reached level ${S.level}`];
      const arr = Object.keys(S.stats).map((k) => [T[k].name, S.stats[k].ok, S.stats[k].n]).sort((a, b) => a[1] / a[2] - b[1] / b[2] || b[2] - a[2]);
      for (let i = 0; i < arr.length && lines.length < 8; i += 3) lines.push(arr.slice(i, i + 3).map(([n, o, t]) => `${n} ${o}/${t}`).join(" · "));
      api.over({ title: "Out of lives", kicker: `Level ${S.level} · ${MODE_LABEL[mode]}`, lines, delay: 0.6 });
    }
    function startIfReady(dt) {
      const L = ensureLoad();
      S.waited += dt;
      const pending = L.some((e) => e.ok === 0 && inMode(mode, e.s.group || T[e.s.type].group));
      if (pending && S.waited < 8) return;
      S.avail = L.filter((e) => e.ok === 1 && inMode(mode, e.s.group || T[e.s.type].group));
      if (!S.avail.length) {
        S.phase = "empty"; S.pt = 0;
        api.over({ title: "No slides yet", kicker: MODE_LABEL[mode], lines: ["No micrographs are installed for this mode yet.", "Try another mode, or add images to games/spotter/."], delay: 3 });
        return;
      }
      nextSlide();
    }

    hud();

    /* ---------------- drawing ---------------- */
    function drawField(ctx, c) {
      const e = S.cur, v = S.view;
      ctx.save();
      ctx.beginPath(); ctx.arc(EX, EY, FR, 0, TAU); ctx.clip();
      if (!e) { fakeSmear(ctx, EX, EY, FR, 3, false); ctx.restore(); return; }
      const a = S.phase === "intro" ? U.ease(S.pt / 0.45) : 1;
      ctx.fillStyle = "#0b0b0d"; ctx.fillRect(EX - FR, EY - FR, 2 * FR, 2 * FR);
      ctx.globalAlpha = a;
      ctx.save();
      ctx.translate(EX, EY); ctx.rotate(v.rot); ctx.scale(v.fx * (1 + (1 - a) * 0.04), 1 + (1 - a) * 0.04);
      if (e.img) {
        const w = e.w * v.s, h = e.h * v.s;
        ctx.drawImage(e.img, -v.lx - w / 2, -v.ly - h / 2, w, h);
      } else fakeSmear(ctx, 0, 0, FR, (e.s.type.length * 37) | 0, true); // headless test slide
      ctx.restore();
      ctx.globalAlpha = 1;
      // soft optics: vignette
      const g = ctx.createRadialGradient(EX, EY, FR * 0.55, EX, EY, FR);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.8, "rgba(20,10,20,0.12)"); g.addColorStop(1, "rgba(10,5,10,0.55)");
      ctx.fillStyle = g; ctx.fillRect(EX - FR, EY - FR, 2 * FR, 2 * FR);
      // pointer and target ring
      const rev = S.phase === "fb" || S.phase === "dead";
      const ok = rev && S.pick >= 0 && S.opts[S.pick] === e.s.type;
      if (v.has) {
        const r = v.tr, tipx = v.sx + r + 4;
        if (!rev) {
          ctx.fillStyle = "#101010";
          ctx.beginPath(); ctx.moveTo(tipx, v.sy); ctx.lineTo(EX + FR + 4, v.sy - 4); ctx.lineTo(EX + FR + 4, v.sy + 4); ctx.closePath(); ctx.fill();
          const pulse = 0.55 + 0.25 * Math.sin(api.t * 5);
          ctx.setLineDash([7, 5]); ctx.lineDashOffset = -api.t * 12;
          ctx.strokeStyle = `rgba(255,255,255,${pulse})`; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(v.sx, v.sy, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = `rgba(16,16,16,${pulse})`; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.setLineDash([]);
        } else {
          const col = ok ? c.good : c.bad, rr = r + 3 + Math.sin(S.pt * 6) * 2;
          ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(v.sx, v.sy, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
        }
      }
      ctx.restore();
      // image credit, below the eyepiece (outside the field so it is never clipped)
      if (e.s.credit) U.text(ctx, fit(ctx, `Image: ${e.s.credit}`, FR * 2.3, `500 11px ${U.SANS}`), EX, EY + FR + 26, `500 11px ${U.SANS}`, c.dim);
      // name tag next to the target after answering
      if (rev && v.has) {
        const name = T[e.s.type].name, f = `700 14px ${U.SANS}`;
        ctx.font = f;
        const tw = ctx.measureText(name).width + 20, side = v.sx > EX ? -1 : 1;
        const lx = U.clamp(v.sx + side * (v.tr + 16) + (side < 0 ? -tw : 0), 8, 952 - tw), ly = U.clamp(v.sy - 14, 40, 560);
        ctx.fillStyle = c.panel; ctx.strokeStyle = ok ? c.good : c.bad; ctx.lineWidth = 2;
        U.roundRect(ctx, lx, ly, tw, 28, 14); ctx.fill(); ctx.stroke();
        U.text(ctx, name, lx + tw / 2, ly + 14, f, c.ink);
      }
    }
    function drawScope(ctx, c) {
      // barrel
      ctx.fillStyle = c.panel; ctx.beginPath(); ctx.arc(EX, EY, FR + 28, 0, TAU); ctx.fill();
      ctx.strokeStyle = c.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#050608"; ctx.beginPath(); ctx.arc(EX, EY, FR + 8, 0, TAU); ctx.fill();
      drawField(ctx, c);
      // countdown ring
      const frac = S.phase === "ask" ? S.timer / S.T : S.phase === "intro" ? U.ease(S.pt / 0.45) : S.phase === "fb" ? Math.max(0, S.timer / S.T) : 0;
      ctx.lineCap = "round";
      ctx.strokeStyle = c.line; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(EX, EY, FR + 18, 0, TAU); ctx.stroke();
      if (frac > 0) {
        ctx.strokeStyle = frac > 0.5 ? c.accent : frac > 0.25 ? c.warn : c.bad;
        ctx.beginPath(); ctx.arc(EX, EY, FR + 18, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.stroke();
      }
      ctx.lineCap = "butt";
      // whole-field slides: glow the field edge after answering
      if (S.cur && !S.view.has && (S.phase === "fb" || S.phase === "dead")) {
        const ok = S.pick >= 0 && S.opts[S.pick] === S.cur.s.type;
        ctx.strokeStyle = U.alpha(ok ? c.good : c.bad, 0.5 + 0.3 * Math.sin(S.pt * 6)); ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(EX, EY, FR - 2, 0, TAU); ctx.stroke();
      }
    }
    function drawPanel(ctx, c) {
      const e = S.cur;
      if (!e) {
        U.text(ctx, S.phase === "empty" ? "No slides installed for this mode" : "Loading slides…", OX, 120, `600 20px ${U.SERIF}`, c.ink, "left");
        return;
      }
      const stain = e.s.stain || (T[e.s.type].group === "blood" ? "Wright–Giemsa" : "H&E");
      U.text(ctx, fit(ctx, `STAIN · ${stain}`.toUpperCase(), OW - 110, `700 12px ${U.MONO}`), OX, 64, `700 12px ${U.MONO}`, c.accent, "left");
      U.text(ctx, `L${S.level} · ${Math.min(PER, S.slide + (S.phase === "fb" ? 0 : 1))}/${PER}`, OX + OW, 64, `600 12px ${U.MONO}`, c.dim, "right");
      U.text(ctx, S.view.has ? "Which cell is in the ring?" : "Which cell type fills this field?", OX, 102, `600 22px ${U.SERIF}`, c.ink, "left");
      const rev = S.phase === "fb" || S.phase === "dead";
      for (let i = 0; i < 4; i++) {
        const k = S.opts[i]; if (!k) continue;
        const intro = S.phase === "intro" ? U.ease((S.pt - i * 0.06) / 0.3) : 1;
        const hov = S.phase === "ask" && i === S.hover;
        const y = OY + i * OG - (hov ? 3 : 0), x = OX + (1 - intro) * 40;
        let fill = c.panel, stroke = c.line, ink = c.ink;
        if (rev && k === e.s.type) { fill = U.alpha(c.good, 0.18); stroke = c.good; }
        else if (rev && i === S.pick) { fill = U.alpha(c.bad, 0.18); stroke = c.bad; }
        else if (rev) ink = c.faint;
        else if (hov) stroke = c.accent;
        ctx.save(); ctx.globalAlpha = Math.max(0, intro);
        U.roundRect(ctx, x, y, OW, OH, 12); ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = stroke; ctx.lineWidth = hov || (rev && (k === e.s.type || i === S.pick)) ? 2 : 1; ctx.stroke();
        U.roundRect(ctx, x + 12, y + 13, 28, 28, 7); ctx.fillStyle = U.alpha(c.accent, 0.15); ctx.fill();
        U.text(ctx, String(i + 1), x + 26, y + 27, `700 15px ${U.MONO}`, c.accent);
        U.text(ctx, fit(ctx, T[k].name, OW - 90, `600 18px ${U.SANS}`), x + 54, y + OH / 2, `600 18px ${U.SANS}`, ink, "left");
        if (rev && k === e.s.type) U.text(ctx, "✓", x + OW - 22, y + OH / 2, `700 20px ${U.SANS}`, c.good);
        else if (rev && i === S.pick) U.text(ctx, "✗", x + OW - 22, y + OH / 2, `700 20px ${U.SANS}`, c.bad);
        ctx.restore();
      }
      // info card
      const cy = 418;
      ctx.fillStyle = c.panel; ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      U.roundRect(ctx, OX, cy, OW, 160, 14); ctx.fill(); ctx.stroke();
      if (rev) {
        const ok = S.pick >= 0 && S.opts[S.pick] === e.s.type;
        const lab = ok ? (S.gained ? `CORRECT  +${S.gained}` : "CORRECT") : S.pick < 0 ? "TIME'S UP" : "NOT QUITE";
        U.text(ctx, lab, OX + 18, cy + 22, `700 12px ${U.MONO}`, ok ? c.good : c.bad, "left");
        U.text(ctx, fit(ctx, T[e.s.type].name, OW - 36, `700 22px ${U.SERIF}`), OX + 18, cy + 48, `700 22px ${U.SERIF}`, c.ink, "left");
        wrap(ctx, e.s.tell || T[e.s.type].tell || "", OX + 18, cy + 66, OW - 36, 18, `500 14px ${U.SANS}`, c.dim, 4);
        if (S.pt > 0.7 && S.phase === "fb") U.text(ctx, "Space or click: next slide", OX + OW - 16, cy + 148, `500 11px ${U.SANS}`, c.faint, "right");
      } else {
        const tl = Math.max(0, S.timer);
        U.text(ctx, `${tl.toFixed(1)} s`, OX + 18, cy + 34, `700 26px ${U.MONO}`, tl / S.T > 0.25 ? c.ink : c.bad, "left");
        U.text(ctx, `speed bonus +${Math.round(100 * tl / S.T)}`, OX + OW - 18, cy + 34, `600 13px ${U.MONO}`, c.dim, "right");
        const mult = 1 + 0.1 * Math.min(S.streak, 15);
        U.text(ctx, `Streak ${S.streak}  ·  next answer ×${mult.toFixed(1)}`, OX + 18, cy + 70, `600 14px ${U.SANS}`, S.streak >= 5 ? c.accent2 : c.dim, "left");
        if (S.total < 2) wrap(ctx, "Press 1–4 (or A–D) or click. Quick answers and streaks score more; a miss or a timeout costs a ♥.", OX + 18, cy + 92, OW - 36, 18, `500 13px ${U.SANS}`, c.faint, 3);
        else wrap(ctx, "Look for the tell: nucleus shape, granules, cytoplasm color, and what surrounds the cell.", OX + 18, cy + 92, OW - 36, 18, `500 13px ${U.SANS}`, c.faint, 3);
      }
    }
    function drawLevel(ctx, c) {
      const a = U.ease(S.pt / 0.3);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = U.alpha(c.bg, 0.8); ctx.fillRect(0, 0, 960, 600);
      ctx.fillStyle = c.panel; ctx.strokeStyle = c.accent; ctx.lineWidth = 2;
      U.roundRect(ctx, 230, 170, 500, 260, 18); ctx.fill(); ctx.stroke();
      U.text(ctx, `LEVEL ${S.level}`, 480, 205, `700 13px ${U.MONO}`, c.accent);
      U.text(ctx, "Next slide box", 480, 245, `700 34px ${U.SERIF}`, c.ink);
      let y = 285;
      if (S.perfect) { U.text(ctx, "Perfect level! +1 ♥ and a bonus", 480, y, `700 16px ${U.SANS}`, c.good); y += 28; }
      U.text(ctx, `Time per slide: ${timeFor(S.level).toFixed(1)} s`, 480, y, `600 15px ${U.SANS}`, c.dim); y += 26;
      if (S.newT.length) { U.text(ctx, fit(ctx, `New: ${S.newT.join(" · ")}`, 460, `600 15px ${U.SANS}`), 480, y, `600 15px ${U.SANS}`, c.accent2); y += 26; }
      if (S.level === 3) U.text(ctx, "From now on every wrong answer is a look-alike", 480, y, `500 14px ${U.SANS}`, c.dim);
      if (S.pt > 0.9) U.text(ctx, "Space or click to continue", 480, 410, `500 12px ${U.SANS}`, c.faint);
      ctx.restore();
    }

    return {
      _S: S,
      update(dt, input) {
        S.pt += dt;
        if (S.phase === "dead" || S.phase === "empty") return;
        if (S.phase === "load") { startIfReady(dt); return; }
        S.hover = -1;
        const mx = input.mouse.x, my = input.mouse.y;
        for (let i = 0; i < 4; i++) if (mx > OX && mx < OX + OW && my > OY + i * OG && my < OY + i * OG + OH) S.hover = i;
        if (S.phase === "intro") { if (S.pt > 0.45) { S.phase = "ask"; S.pt = 0; } return; }
        if (S.phase === "ask") {
          S.timer -= dt;
          if (S.timer < 2.5 && S.timer > 0 && Math.floor(S.timer * 2) !== Math.floor((S.timer + dt) * 2)) api.sfx("tick");
          for (let i = 0; i < 4; i++) if (input.anyHit(...KEYS[i])) { answer(i); return; }
          if (input.mouse.clicked && S.hover >= 0) { answer(S.hover); return; }
          if (S.timer <= 0) { S.timer = 0; answer(-1); }
          return;
        }
        if (S.phase === "fb") {
          const ok = S.pick >= 0 && S.opts[S.pick] === S.cur.s.type;
          const go = S.pt > (ok ? 2.6 : 4.2) || (S.pt > 0.7 && (input.anyHit(" ", "1", "2", "3", "4", "a", "b", "c", "d") || input.mouse.clicked));
          if (go) {
            if (S.lives <= 0) finish();
            else if (S.slide >= PER) levelUp();
            else nextSlide();
          }
          return;
        }
        if (S.phase === "level" && (S.pt > 3.2 || (S.pt > 0.9 && (input.anyHit(" ") || input.mouse.clicked)))) nextSlide();
      },
      draw(ctx) {
        const c = api.c;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        drawScope(ctx, c);
        drawPanel(ctx, c);
        if (S.phase === "level") drawLevel(ctx, c);
      },
    };
  }

  /* ---------------- attract-mode preview for the cabinet ---------------- */
  function preview(ctx, t, w = 320, h = 150, c) {
    c = c || BA.palette();
    const cx = 80, cy = 75, r = 60, cyc = 3.6, ph = (t % cyc) / cyc, k = Math.floor(t / cyc);
    ctx.save();
    ctx.fillStyle = c.panel; ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = c.line; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    let img = null;
    if (HAS_IMG && LOADED) { const ok = LOADED.filter((e) => e.ok === 1 && e.img); if (ok.length) img = ok[k % ok.length]; }
    if (img) {
      const s = Math.max((2 * r) / img.w, (2 * r) / img.h) * 1.15, iw = img.w * s, ih = img.h * s;
      const hx = typeof img.s.hx === "number" ? (img.s.hx - 0.5) * iw : 0, hy = typeof img.s.hy === "number" ? (img.s.hy - 0.5) * ih : 0;
      const ox = U.clamp(hx, -(iw / 2 - r), iw / 2 - r), oy = U.clamp(hy, -(ih / 2 - r), ih / 2 - r);
      ctx.drawImage(img.img, cx - ox - iw / 2, cy - oy - ih / 2, iw, ih);
    } else {
      ctx.translate(cx, cy); ctx.rotate(k * 1.3); ctx.translate(-cx, -cy);
      fakeSmear(ctx, cx, cy, r, 11 + (k % 5) * 41, true);
    }
    const vg = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,5,10,0.5)");
    ctx.fillStyle = vg; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    ctx.restore();
    // ring + countdown
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    const frac = ph < 0.6 ? 1 - ph / 0.6 : 0;
    ctx.lineCap = "round"; ctx.strokeStyle = c.line; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, TAU); ctx.stroke();
    if (frac > 0) { ctx.strokeStyle = frac > 0.3 ? c.accent : c.bad; ctx.beginPath(); ctx.arc(cx, cy, r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.stroke(); }
    ctx.lineCap = "butt";
    // answer buttons
    const names = [["Neutrophil", "Eosinophil", "Monocyte", "Basophil"], ["Neutrophil", "Lymphocyte", "Plasma cell", "Basophil"], ["Neutrophil", "Band", "Monocyte", "Eosinophil"]][k % 3];
    const right = (k * 3 + 1) % 4;
    for (let i = 0; i < 4; i++) {
      const y = 18 + i * 30, sel = ph > 0.55 && i === right;
      ctx.fillStyle = sel ? U.alpha(c.good, 0.22) : U.alpha(c.ink, 0.06);
      ctx.strokeStyle = sel ? c.good : c.line; ctx.lineWidth = 1;
      U.roundRect(ctx, 165, y, 140, 24, 7); ctx.fill(); ctx.stroke();
      U.text(ctx, `${i + 1}`, 177, y + 12, `700 10px ${U.MONO}`, c.accent);
      U.text(ctx, i === right ? names[0] : names[i === 0 ? right : i], 190, y + 12, `600 11px ${U.SANS}`, c.ink, "left");
    }
    ctx.restore();
  }

  /* ---------------- registration ---------------- */
  const BIO = `<p><b>Stains are chemistry.</b> Hematoxylin, used with a metal mordant, acts as a basic dye: it binds acidic structures such as DNA in nuclei and RNA-rich cytoplasm and colors them blue-purple. Eosin is an acidic dye that binds basic proteins, so most cytoplasm, muscle and collagen turn pink. "Basophilic" and "eosinophilic" simply say which dye a structure takes up.</p>
      <p><b>Blood uses Romanowsky stains.</b> Wright and Giemsa stains combine methylene blue and its oxidation products (the azures) with eosin. Nuclei stain purple, RNA-rich cytoplasm stains blue, and red cells stain pink-orange. A thin smear spreads the cells into a single layer, so each one can be seen whole.</p>
      <p><b>Why the granulocytes differ.</b> Eosinophil granules are rich in strongly basic proteins, so they bind eosin and look orange-red. Basophil granules hold acidic heparin along with histamine, so they bind the basic dyes and look dark purple-blue. Neutrophil granules take up little of either and look faint. Mast cell granules also contain heparin; with toluidine blue they turn purple instead of blue, a color shift called metachromasia.</p>
      <p><b>Shape follows function.</b> Red cells lose their nucleus as they mature, and their biconcave shape leaves a pale center. Plasma cells are packed with rough ER for making antibodies, which makes the cytoplasm deep blue, with a pale Golgi zone beside the nucleus. Neurons have so much rough ER that it shows as clumps called Nissl substance. Adipocytes look empty because the solvents used in processing dissolve the fat.</p>
      <p><b>Simplified here:</b> each slide asks for one label, but real slides are read in context, and staining, section thickness and disease all change the picture. The game rotates, flips and crops each image so repeats look different.</p>`;
  function credits() {
    const sl = Array.isArray(window.SPOTTER_SLIDES) ? window.SPOTTER_SLIDES : [];
    const T = types();
    const items = sl.filter((s) => s && s.credit).map((s) => `<li>${esc((T[s.type] && T[s.type].name) || s.type)}: ${esc(s.credit)}${s.source ? ` (<a href="${esc(s.source)}" target="_blank" rel="noopener">source</a>)` : ""}</li>`);
    return items.length ? `<p><b>Image credits.</b></p><ul>${items.join("")}</ul>` : "<p><b>Image credits.</b> No images are installed yet.</p>";
  }

  BA.register({
    id: "spotter", title: "Slide Spotter", hue: "#5cc8ff",
    tagline: "Name the cell at the eyepiece pointer before the countdown runs out.",
    kicker: "Histology & hematology · cell ID",
    controls: [["1 2 3 4", "choose an answer"], ["A B C D", "same"], ["Click", "pick an answer"], ["Space", "next slide after an answer"], ["P", "pause"]],
    modes: [
      { id: "blood", label: "Blood smear", note: "Wright–Giemsa blood smears: red cells, white cells, platelets and plasma cells." },
      { id: "tissue", label: "Tissues", note: "Tissue sections: muscle, liver, fat, gut, skin, cartilage, bone, connective tissue, nerve, lung and ovary." },
      { id: "all", label: "Everything", note: "Every slide, plus special preparations such as toluidine blue for mast cells." },
    ],
    howto: `<p>Each slide is a real micrograph seen through the eyepiece. Name the cell inside the dashed ring (or, with no ring, the cell type that fills the field) before the countdown ring runs out. The stain is named above the answers.</p>
      <p>Press 1 to 4 (or A to D) or click. Fast answers score more, and every correct answer in a row raises the multiplier. A wrong answer or a timeout costs a ♥; you have three. After each slide the key feature, the "tell", is shown.</p>
      <p>Ten slides make a level. New cell types and look-alike answers arrive as you climb, and the clock gets shorter. A perfect level restores a ♥.</p>`,
    get biology() { return BIO + credits(); },
    preview,
    create,
  });
  if (HAS_IMG) setTimeout(ensureLoad, 0); // start loading early so the preview can show real slides
})();
