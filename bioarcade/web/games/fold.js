/* Hydrophobic Collapse: fold a nascent chain on a 2D lattice (the HP model) as it leaves the ribosome. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  /* ---- lattice geometry ---- */
  const COLS = 15, ROWS = 12, CELL = 38, BX = 40, BY = 60;
  const SX = 7, SY = ROWS - 1; // residue 0 sits just above the ribosome exit tunnel
  const cx = (x) => BX + x * CELL + CELL / 2, cy = (y) => BY + y * CELL + CELL / 2;
  const DIRS = [[-1, 0], [0, -1], [1, 0], [0, 1]]; // left, up, right, down
  const KEYS = [["arrowleft", "a"], ["arrowup", "w"], ["arrowright", "d"], ["arrowdown", "s"]];
  const inB = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
  const VAL = { hh: 1, salt: 1, ss: 2, clash: -1 };
  const LABEL = { H: "H", P: "P", "+": "+", "-": "−", C: "C" };
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

  function pairKind(a, b, full) {
    if (a === "H" && b === "H") return "hh";
    if (!full) return null;
    if ((a === "+" && b === "-") || (a === "-" && b === "+")) return "salt";
    if (a === b && (a === "+" || a === "-")) return "clash";
    if (a === "C" && b === "C") return "ss";
    return null;
  }

  const lenFor = (lv) => Math.min(40, 10 + 2 * lv + Math.max(0, lv - 5));
  const dwellFor = (lv) => Math.max(1.1, 4.0 - 0.28 * (lv - 1));

  function makeSeq(level, full) {
    if (level === 1) return "HPHPPHHPHPPH".split("");
    const n = lenFor(level);
    let s;
    for (let tries = 0; tries < 50; tries++) {
      s = Array.from({ length: n }, () => (Math.random() < 0.46 ? "H" : "P"));
      const h = s.filter((r) => r === "H").length;
      if (h >= 0.38 * n && h <= 0.55 * n) break;
    }
    if (full) {
      const ps = s.map((r, i) => (r === "P" ? i : -1)).filter((i) => i >= 0);
      U.shuffle(ps);
      const nCharge = Math.min(ps.length, Math.round(ps.length * 0.4));
      for (let k = 0; k < nCharge; k++) s[ps[k]] = k % 2 ? "-" : "+";
      const pairs = level >= 7 ? 2 : level >= 3 ? 1 : 0;
      for (let p = 0; p < pairs; p++) {
        for (let tries = 0; tries < 60; tries++) {
          const i = U.rint(1, n - 6), j = U.rint(i + 4, n - 1);
          if (s[i] === "C" || s[j] === "C") continue;
          s[i] = "C"; s[j] = "C"; break;
        }
      }
    }
    return s;
  }

  /* Quick target: many greedy random walks with one-step lookahead, capped at a few ms. */
  function estimateTarget(seq, full) {
    const n = seq.length, occ = new Int16Array(COLS * ROWS), xs = new Int8Array(n), ys = new Int8Array(n);
    let best = 0;
    const t0 = now();
    for (let a = 0; a < 400; a++) {
      if (a >= 25 && now() - t0 > 4) break;
      occ.fill(-1); xs[0] = SX; ys[0] = SY; occ[SY * COLS + SX] = 0;
      let stab = 0, ok = true;
      for (let i = 1; i < n && ok; i++) {
        let bs = -1e9, bx = -1, by = -1, bg = 0;
        for (const [dx, dy] of DIRS) {
          const nx = xs[i - 1] + dx, ny = ys[i - 1] + dy;
          if (!inB(nx, ny) || occ[ny * COLS + nx] >= 0) continue;
          let gain = 0, free = 0, touch = 0;
          for (const [ex, ey] of DIRS) {
            const qx = nx + ex, qy = ny + ey;
            if (!inB(qx, qy)) continue;
            const j = occ[qy * COLS + qx];
            if (j < 0) { free++; continue; }
            touch++;
            if (j !== i - 1) { const k = pairKind(seq[i], seq[j], full); if (k) gain += VAL[k]; }
          }
          if (free === 0 && i < n - 1) continue;
          const sc = gain * 1.2 + touch * 0.15 + Math.random() * 0.9 - (free === 1 ? 0.25 : 0);
          if (sc > bs) { bs = sc; bx = nx; by = ny; bg = gain; }
        }
        if (bx < 0) { ok = false; break; }
        xs[i] = bx; ys[i] = by; occ[by * COLS + bx] = i; stab += bg;
      }
      if (ok && stab > best) best = stab;
    }
    return Math.max(1, Math.round(best * 0.85));
  }

  function create(api) {
    const full = api.mode === "full";
    const S = {
      level: 1, lives: 3, tokens: 2, seq: [], chain: [], occ: new Int16Array(COLS * ROWS),
      phase: "enter", phaseT: 0, timer: 0, dwell: 4, lastDir: [0, -1], target: 1, stab: 0,
      contacts: [], counts: { hh: 0, salt: 0, ss: 0, clash: 0 }, proteinNo: 0, folded: 0, aggregated: 0,
      degraded: 0, rescues: 0, streak: 0, timeBank: 0, totalHH: 0, bestFold: null, hover: null,
      chap: null, result: null, noTokWarned: false, autoWarned: false, bumpCell: null, bumpT: 0,
    };

    const head = () => S.chain[S.chain.length - 1];
    const at = (x, y) => (inB(x, y) ? S.occ[y * COLS + x] : -2);
    const isFree = (x, y) => at(x, y) === -1;
    const freeNbrs = (x, y) => DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => isFree(a, b));

    function hud() {
      api.hud({
        Level: S.level,
        Lives: "♥".repeat(Math.max(0, S.lives)) + "·".repeat(Math.max(0, 3 - S.lives)),
        Chaperones: S.tokens ? "◆".repeat(S.tokens) : "none",
      });
    }

    function evaluate() {
      const cs = [], cnt = { hh: 0, salt: 0, ss: 0, clash: 0 };
      let stab = 0;
      S.chain.forEach((r, i) => {
        for (const [dx, dy] of DIRS) {
          const j = at(r.x + dx, r.y + dy);
          if (j > i + 1) {
            const k = pairKind(r.t, S.chain[j].t, full);
            if (k) { cs.push({ i, j, k }); cnt[k]++; stab += VAL[k]; }
          }
        }
      });
      S.contacts = cs; S.counts = cnt; S.stab = stab;
    }

    function newProtein() {
      S.seq = makeSeq(S.level, full);
      S.occ.fill(-1);
      S.chain = [{ x: SX, y: SY, t: S.seq[0], born: api.t, px: SX, py: SY + 1 }];
      S.occ[SY * COLS + SX] = 0;
      S.lastDir = [0, -1]; S.timeBank = 0; S.chap = null; S.result = null;
      S.target = estimateTarget(S.seq, full);
      S.dwell = dwellFor(S.level);
      S.proteinNo++;
      evaluate();
      S.phase = "enter"; S.phaseT = 0;
      hud();
    }

    function place(x, y, auto) {
      const prev = head(), i = S.chain.length, t = S.seq[i];
      S.chain.push({ x, y, t, born: api.t, px: prev.x, py: prev.y });
      S.occ[y * COLS + x] = i;
      S.lastDir = [x - prev.x, y - prev.y];
      if (!auto) S.timeBank += Math.max(0, S.timer / S.dwell);
      const c = api.c;
      let sound = "blip";
      for (const [dx, dy] of DIRS) {
        const j = at(x + dx, y + dy);
        if (j >= 0 && j < i - 1) {
          const k = pairKind(t, S.chain[j].t, full);
          if (!k) continue;
          const mx = (cx(x) + cx(S.chain[j].x)) / 2, my = (cy(y) + cy(S.chain[j].y)) / 2;
          const col = k === "hh" ? c.p[1] : k === "salt" ? c.good : k === "ss" ? c.p[4] : c.bad;
          const txt = { hh: "H–H +1", salt: "salt bridge +1", ss: "disulfide +2", clash: "clash −1" }[k];
          api.float(mx, my - 10, txt, col, k === "hh" ? 14 : 15);
          api.burst(mx, my, col, k === "clash" ? 6 : 10, 120, 0.5, 2.5);
          sound = k === "clash" ? "hit" : k === "hh" ? "pop" : "good";
        }
      }
      api.sfx(sound);
      evaluate();
      if (S.chain.length >= S.seq.length) { finish(); return; }
      const h = head();
      if (!freeNbrs(h.x, h.y).length) { trapped(); return; }
      S.timer = S.dwell;
    }

    function trapped() {
      S.phase = "trapped"; S.phaseT = 0;
      api.sfx("bad"); api.shake();
      const h = head();
      api.ring(cx(h.x), cy(h.y), api.c.bad, 46);
      if (S.tokens > 0) api.toast("Trapped! Press Z for a chaperone", "warn");
      hud();
    }

    function chaperone() {
      if (S.chain.length <= 1) return;
      if (S.tokens <= 0) {
        api.sfx("bad");
        if (!S.noTokWarned) { api.toast("No chaperones left: beat a target to earn one", "bad"); S.noTokWarned = true; }
        return;
      }
      S.tokens--; S.rescues++;
      const k = Math.min(3, S.chain.length - 1);
      const removed = S.chain.splice(S.chain.length - k, k);
      for (const r of removed) S.occ[r.y * COLS + r.x] = -1;
      const mx = removed.reduce((s, r) => s + cx(r.x), 0) / k, my = removed.reduce((s, r) => s + cy(r.y), 0) / k;
      S.chap = { x: mx, y: my, cells: removed, t: 0 };
      api.ring(mx, my, api.c.p[2], 60, 0.6); api.burst(mx, my, api.c.p[2], 18, 170);
      api.sfx("power");
      const h = head();
      if (S.chain.length > 1) { const p = S.chain[S.chain.length - 2]; S.lastDir = [h.x - p.x, h.y - p.y]; } else S.lastDir = [0, -1];
      evaluate();
      S.phase = "chap"; S.phaseT = 0;
      hud();
    }

    function aggregate() {
      S.lives--; S.aggregated++; S.streak = 0;
      api.sfx("bad"); api.shake();
      api.toast("Aggregated: the stuck chain clumped with others", "bad");
      S.phase = "aggregate"; S.phaseT = 0;
      hud();
    }

    function finish() {
      evaluate();
      const c = api.c, mis = Math.floor(S.target * 0.5);
      if (S.target >= 2 && S.stab < mis) {
        S.lives--; S.degraded++; S.streak = 0;
        api.sfx("bad"); api.shake();
        api.toast(`Misfolded (${S.stab} of ${S.target}): quality control degrades it`, "bad");
        S.phase = "degrade"; S.phaseT = 0; hud();
        return;
      }
      const beat = S.stab >= S.target;
      const mult = S.level;
      const base = Math.max(0, S.stab) * 10 * mult;
      const tgt = beat ? (50 + 25 * (S.stab - S.target)) * mult : 0;
      const time = Math.round(S.timeBank * 4 * mult);
      if (beat) S.streak++; else S.streak = 0;
      const streak = S.streak > 1 ? 30 * (S.streak - 1) * mult : 0;
      const total = base + tgt + time + streak;
      api.add(total);
      S.folded++; S.totalHH += S.counts.hh;
      if (!S.bestFold || S.stab > S.bestFold.stab) S.bestFold = { stab: S.stab, target: S.target, n: S.seq.length };
      S.result = { beat, base, tgt, time, streak, total };
      if (beat && S.tokens < 5) { S.tokens++; api.toast("Target beaten: +1 chaperone", "good"); }
      api.sfx(beat ? "level" : "good");
      for (const r of S.chain) if (r.t === "H") api.burst(cx(r.x), cy(r.y), c.p[1], 5, 110, 0.7, 2.5);
      api.float(BX + COLS * CELL / 2, BY + 40, `+${total}`, c.accent, 24);
      S.level++;
      S.phase = "native"; S.phaseT = 0;
      hud();
    }

    function tryDir(d) {
      const h = head(), nx = h.x + DIRS[d][0], ny = h.y + DIRS[d][1];
      if (isFree(nx, ny)) place(nx, ny, false);
      else { api.sfx("tick"); S.bumpCell = [nx, ny]; S.bumpT = 0.25; }
    }

    function autoPlace() {
      const h = head();
      let nx = h.x + S.lastDir[0], ny = h.y + S.lastDir[1];
      if (!isFree(nx, ny)) { const f = freeNbrs(h.x, h.y); if (!f.length) { trapped(); return; } [nx, ny] = U.pick(f); }
      if (!S.autoWarned) { api.toast("Time's up: the residue settled on its own", "warn"); S.autoWarned = true; }
      api.float(cx(nx), cy(ny) - 18, "auto", api.c.warn, 12);
      place(nx, ny, true);
    }

    newProtein();

    return {
      update(dt, input) {
        S.phaseT += dt;
        if (S.bumpT > 0) S.bumpT -= dt;
        if (S.chap) S.chap.t += dt;

        if (S.lives <= 0 && S.phase !== "dead") {
          api.over({ title: "Proteostasis collapse", kicker: `Level ${S.level}`, lines: [
            `${S.folded} protein${S.folded === 1 ? "" : "s"} folded to a native state`,
            `${S.totalHH} hydrophobic contacts made in all`,
            S.bestFold ? `Best fold: stability ${S.bestFold.stab} vs target ${S.bestFold.target} (${S.bestFold.n} residues)` : "No protein reached its native state",
            `${S.rescues} chaperone rescue${S.rescues === 1 ? "" : "s"}, ${S.aggregated} aggregated, ${S.degraded} degraded`] });
          S.phase = "dead";
        }
        if (S.phase === "dead") return;

        if (S.phase === "enter") { if (S.phaseT > 1.1) { S.phase = "place"; S.timer = S.dwell; } return; }
        if (S.phase === "chap") {
          if (S.phaseT > 0.5) {
            const h = head();
            if (!freeNbrs(h.x, h.y).length) trapped();
            else { S.phase = "place"; S.timer = S.dwell; }
          }
          return;
        }
        if (S.phase === "trapped") {
          if (input.anyHit("z", "backspace") && S.tokens > 0) { chaperone(); return; }
          if (S.tokens <= 0 && S.phaseT > 0.8) aggregate();
          else if (S.tokens > 0 && S.phaseT > 4) chaperone();
          return;
        }
        if (S.phase === "aggregate" || S.phase === "degrade") {
          if (S.phaseT > 1.7 && S.lives > 0) newProtein();
          return;
        }
        if (S.phase === "native") { if (S.phaseT > 2.6) newProtein(); return; }

        // phase "place"
        S.timer -= dt;
        if (S.timer < 1.0 && Math.floor(S.timer * 4) !== Math.floor((S.timer + dt) * 4)) api.sfx("tick");
        if (input.anyHit("z", "backspace")) { chaperone(); return; }
        for (let d = 0; d < 4; d++) if (input.anyHit(...KEYS[d])) { tryDir(d); return; }
        if (input.hit(" ")) {
          const h = head(), nx = h.x + S.lastDir[0], ny = h.y + S.lastDir[1];
          if (isFree(nx, ny)) { place(nx, ny, false); return; }
          api.sfx("tick"); S.bumpCell = [nx, ny]; S.bumpT = 0.25;
        }
        const h = head();
        const mx = Math.floor((input.mouse.x - BX) / CELL), my = Math.floor((input.mouse.y - BY) / CELL);
        S.hover = Math.abs(mx - h.x) + Math.abs(my - h.y) === 1 && isFree(mx, my) ? [mx, my] : null;
        if (S.hover && input.mouse.clicked) { place(mx, my, false); return; }
        if (S.timer <= 0) autoPlace();
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        drawBoard(ctx, c, t);
        drawRibosome(ctx, c);
        drawPanel(ctx, c, t);
        drawBanner(ctx, c, t);
      },
    };

    /* ---------------- drawing (closures over S) ---------------- */
    function residuePos(r, i, t) {
      const k = U.ease((t - r.born) / 0.14);
      let x = U.lerp(cx(r.px), cx(r.x), k), y = U.lerp(cy(r.py), cy(r.y), k);
      if (S.phase === "aggregate") { // collapse toward the centroid and jitter
        const q = U.ease(S.phaseT / 1.2), m = centroid();
        x = U.lerp(x, m[0], q * 0.55) + Math.sin(t * 30 + i) * 2 * q; y = U.lerp(y, m[1], q * 0.55) + Math.cos(t * 27 + i) * 2 * q;
      } else if (S.phase === "native") {
        y -= Math.max(0, Math.sin(S.phaseT * 6 - i * 0.35)) * 4 * Math.max(0, 1 - S.phaseT / 2.2);
      }
      return [x, y];
    }
    function centroid() {
      let sx = 0, sy = 0;
      for (const r of S.chain) { sx += cx(r.x); sy += cy(r.y); }
      return [sx / S.chain.length, sy / S.chain.length];
    }

    function drawBoard(ctx, c, t) {
      const W0 = COLS * CELL, H0 = ROWS * CELL;
      ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.55 : 0.7); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      U.roundRect(ctx, BX - 8, BY - 8, W0 + 16, H0 + 16, 14); ctx.fill(); ctx.stroke();
      // lattice
      ctx.strokeStyle = U.alpha(c.ink, c.dark ? 0.05 : 0.06); ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < COLS; x++) { ctx.moveTo(cx(x), cy(0)); ctx.lineTo(cx(x), cy(ROWS - 1)); }
      for (let y = 0; y < ROWS; y++) { ctx.moveTo(cx(0), cy(y)); ctx.lineTo(cx(COLS - 1), cy(y)); }
      ctx.stroke();
      ctx.fillStyle = U.alpha(c.ink, c.dark ? 0.16 : 0.18);
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) { ctx.beginPath(); ctx.arc(cx(x), cy(y), 1.6, 0, 6.283); ctx.fill(); }

      const P = S.chain.map((r, i) => residuePos(r, i, t));
      const fade = S.phase === "aggregate" ? 1 - 0.5 * U.ease(S.phaseT / 1.5) : S.phase === "degrade" ? 1 - 0.7 * U.ease(S.phaseT / 1.5) : 1;

      // hydrophobic core shading
      const inCore = new Set();
      for (const k of S.contacts) if (k.k === "hh") { inCore.add(k.i); inCore.add(k.j); }
      const glowBoost = S.phase === "native" ? 0.12 + 0.08 * Math.sin(S.phaseT * 7) : 0;
      ctx.save(); ctx.globalAlpha = fade;
      for (const i of inCore) {
        const [x, y] = P[i], rad = CELL * 1.25;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, rad);
        rg.addColorStop(0, U.alpha(c.p[1], (c.dark ? 0.16 : 0.12) + glowBoost)); rg.addColorStop(1, U.alpha(c.p[1], 0));
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
      }
      // backbone
      if (P.length > 1) {
        ctx.lineJoin = "round"; ctx.lineCap = "round";
        ctx.strokeStyle = U.alpha(c.ink, c.dark ? 0.35 : 0.3); ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (const p of P) ctx.lineTo(p[0], p[1]); ctx.stroke();
        ctx.strokeStyle = S.phase === "aggregate" || S.phase === "degrade" ? c.bad : c.dim; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (const p of P) ctx.lineTo(p[0], p[1]); ctx.stroke();
      }
      // contacts
      for (const k of S.contacts) {
        const a = P[k.i], b = P[k.j];
        const col = k.k === "hh" ? c.p[1] : k.k === "salt" ? c.good : k.k === "ss" ? c.p[4] : c.bad;
        ctx.strokeStyle = col; ctx.lineWidth = k.k === "ss" ? 4 : 3;
        if (c.dark) { ctx.shadowColor = col; ctx.shadowBlur = 10; }
        ctx.setLineDash(k.k === "hh" ? [5, 4] : k.k === "clash" ? [2, 4] : []);
        ctx.lineDashOffset = -t * 18;
        ctx.globalAlpha = fade * (0.7 + 0.3 * Math.sin(t * 4 + k.i));
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.shadowBlur = 0; ctx.globalAlpha = fade;
      // chaperonin cage over the residues it just unfolded
      if (S.chap && S.chap.t < 0.9) {
        const q = S.chap.t / 0.9, a = 1 - q;
        ctx.globalAlpha = a; drawGroEL(ctx, c, S.chap.x, S.chap.y - q * 30, 1.2);
        for (const r of S.chap.cells) drawBead(ctx, c, U.lerp(cx(r.x), S.chap.x, U.ease(q * 2)), U.lerp(cy(r.y), S.chap.y - q * 30, U.ease(q * 2)), 11 * a, r.t);
        ctx.globalAlpha = fade;
      }
      // beads
      S.chain.forEach((r, i) => {
        const s = U.ease((t - r.born) / 0.18);
        const rad = 13 * (0.4 + 0.6 * s) * (S.phase === "degrade" ? 1 - 0.4 * U.ease(S.phaseT / 1.5) : 1);
        drawBead(ctx, c, P[i][0], P[i][1], rad, r.t, S.phase === "aggregate" ? c.bad : null, inCore.has(i) && S.phase === "native");
      });
      ctx.restore();

      if (S.phase === "place" || S.phase === "trapped") drawCandidates(ctx, c, t, P);
      if (S.bumpT > 0 && S.bumpCell) {
        ctx.strokeStyle = U.alpha(c.bad, S.bumpT * 3); ctx.lineWidth = 2;
        const [bx, by] = S.bumpCell; ctx.beginPath(); ctx.arc(cx(bx), cy(by), 15, 0, 6.283); ctx.stroke();
      }
      if (S.proteinNo === 1 && S.chain.length < 6 && (S.phase === "place" || S.phase === "enter")) {
        U.text(ctx, "Arrows / WASD or click a glowing cell to add the next residue · pack the orange H beads together",
          BX + W0 / 2, BY - 24, `600 12px ${U.SANS}`, c.accent);
      } else {
        U.text(ctx, `PROTEIN ${S.proteinNo} · ${S.seq.length} RESIDUES`, BX - 6, BY - 24, `700 12px ${U.MONO}`, c.faint, "left");
        U.text(ctx, full ? "FULL CHEMISTRY" : "CLASSIC HP", BX + W0 + 6, BY - 24, `600 11px ${U.MONO}`, c.faint, "right");
      }
    }

    function drawCandidates(ctx, c, t, P) {
      const h = head(), hp = P[P.length - 1];
      const next = S.seq[S.chain.length];
      if (!next) return;
      const pulse = 0.5 + 0.5 * Math.sin(t * 7);
      // timer ring around the growing end
      if (S.phase === "place") {
        const f = U.clamp(S.timer / S.dwell, 0, 1);
        ctx.strokeStyle = U.alpha(c.line, 1); ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 19, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = f < 0.3 ? c.bad : f < 0.6 ? c.warn : c.accent;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 19, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
      } else {
        ctx.strokeStyle = U.alpha(c.bad, 0.5 + 0.5 * pulse); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 20 + pulse * 4, 0, 6.283); ctx.stroke();
        return;
      }
      const arrows = ["←", "↑", "→", "↓"];
      DIRS.forEach(([dx, dy], d) => {
        const nx = h.x + dx, ny = h.y + dy;
        if (!isFree(nx, ny)) return;
        const x = cx(nx), y = cy(ny);
        const hov = S.hover && S.hover[0] === nx && S.hover[1] === ny;
        const straight = dx === S.lastDir[0] && dy === S.lastDir[1];
        let gain = 0;
        for (const [ex, ey] of DIRS) {
          const j = at(nx + ex, ny + ey);
          if (j >= 0 && j < S.chain.length - 1) { const k = pairKind(next, S.chain[j].t, full); if (k) gain += VAL[k]; }
        }
        const dead = S.chain.length < S.seq.length - 1 && freeNbrs(nx, ny).length === 0;
        ctx.fillStyle = U.alpha(dead ? c.bad : c.accent, hov ? 0.3 : 0.1 + 0.08 * pulse);
        U.roundRect(ctx, x - CELL / 2 + 3, y - CELL / 2 + 3, CELL - 6, CELL - 6, 8); ctx.fill();
        if (straight) { ctx.strokeStyle = U.alpha(c.accent, 0.6); ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
        ctx.save(); ctx.globalAlpha = hov ? 0.9 : 0.35;
        drawBead(ctx, c, x, y, hov ? 12 : 10, next);
        ctx.restore();
        U.text(ctx, arrows[d], x - 12, y - 12, `700 10px ${U.MONO}`, c.faint);
        if (gain && S.level <= 4) U.text(ctx, gain > 0 ? `+${gain}` : `${gain}`, x + 12, y + 12, `700 11px ${U.MONO}`, gain > 0 ? c.good : c.bad);
        if (dead && S.level <= 3) U.text(ctx, "✕", x - 12, y + 12, `700 11px ${U.SANS}`, c.bad);
      });
    }

    function drawRibosome(ctx, c) {
      const x = cx(SX), y = BY + ROWS * CELL + 34;
      ctx.save();
      ctx.strokeStyle = U.alpha(c.p[2], 0.35); ctx.lineWidth = 14; ctx.lineCap = "round"; // exit tunnel
      ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, cy(SY) + 6); ctx.stroke();
      ctx.fillStyle = U.alpha(c.p[2], c.dark ? 0.3 : 0.2); ctx.strokeStyle = U.alpha(c.p[2], 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y + 8, 92, 26, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = U.alpha(c.p[3], c.dark ? 0.3 : 0.2); ctx.strokeStyle = U.alpha(c.p[3], 0.6);
      ctx.beginPath(); ctx.ellipse(x, y + 22, 76, 14, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      U.text(ctx, "ribosome exit", x + 110, y + 8, `600 10px ${U.MONO}`, c.faint, "left");
      ctx.restore();
    }

    function drawPanel(ctx, c, t) {
      const X = 650, Wd = 280;
      ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.55 : 0.75); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      U.roundRect(ctx, X, 52, Wd, 532, 14); ctx.fill(); ctx.stroke();
      const L = X + 18;
      // queue
      U.text(ctx, "EMERGING NEXT", L, 74, `700 11px ${U.MONO}`, c.faint, "left");
      const idx = S.chain.length;
      U.text(ctx, `${Math.min(idx, S.seq.length)} / ${S.seq.length}`, X + Wd - 18, 74, `600 11px ${U.MONO}`, c.faint, "right");
      for (let k = 0; k < 6; k++) {
        const r = S.seq[idx + k];
        const x = L + 18 + k * 42, y = 108;
        if (!r) { ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.283); ctx.stroke(); continue; }
        if (k === 0) { ctx.strokeStyle = U.alpha(c.accent, 0.5 + 0.4 * Math.sin(t * 6)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 20, 0, 6.283); ctx.stroke(); }
        drawBead(ctx, c, x, y, k === 0 ? 15 : 12 - k * 0.5, r);
      }
      // stability meter
      const y0 = 150;
      U.text(ctx, full ? "STABILITY" : "H–H CONTACTS", L, y0, `700 11px ${U.MONO}`, c.faint, "left");
      const beat = S.stab >= S.target;
      U.text(ctx, String(S.stab), L, y0 + 34, `800 38px ${U.MONO}`, beat ? c.good : c.ink, "left");
      U.text(ctx, `/ target ${S.target}`, L + 30 + 22 * String(S.stab).length, y0 + 38, `600 14px ${U.MONO}`, c.dim, "left");
      const f = U.clamp(S.stab / Math.max(1, S.target), 0, 1.25) / 1.25;
      ctx.fillStyle = c.line; U.roundRect(ctx, L, y0 + 62, Wd - 36, 8, 4); ctx.fill();
      ctx.fillStyle = beat ? c.good : c.p[1]; U.roundRect(ctx, L, y0 + 62, Math.max(8, (Wd - 36) * f), 8, 4); ctx.fill();
      const tx = L + (Wd - 36) / 1.25;
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, y0 + 58); ctx.lineTo(tx, y0 + 74); ctx.stroke();
      let ly = y0 + 96;
      const rows = full ? [["hh", "H–H contacts", c.p[1], "+1"], ["salt", "salt bridges", c.good, "+1"], ["ss", "disulfides", c.p[4], "+2"], ["clash", "like-charge clashes", c.bad, "−1"]]
        : [["hh", "H–H contacts", c.p[1], "+1"]];
      for (const [k, name, col, v] of rows) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(L + 5, ly, 4, 0, 6.283); ctx.fill();
        U.text(ctx, name, L + 16, ly, `500 12px ${U.SANS}`, c.dim, "left");
        U.text(ctx, `${S.counts[k]} × ${v}`, X + Wd - 18, ly, `700 12px ${U.MONO}`, S.counts[k] ? c.ink : c.faint, "right");
        ly += 20;
      }
      // timer bar
      ly += 8;
      U.text(ctx, "RESIDUE TIMER", L, ly, `700 11px ${U.MONO}`, c.faint, "left");
      const tf = S.phase === "place" ? U.clamp(S.timer / S.dwell, 0, 1) : 0;
      ctx.fillStyle = c.line; U.roundRect(ctx, L, ly + 12, Wd - 36, 8, 4); ctx.fill();
      ctx.fillStyle = tf < 0.3 ? c.bad : tf < 0.6 ? c.warn : c.accent; U.roundRect(ctx, L, ly + 12, Math.max(8, (Wd - 36) * tf), 8, 4); ctx.fill();
      U.text(ctx, `${S.dwell.toFixed(1)} s per residue`, X + Wd - 18, ly, `600 11px ${U.MONO}`, c.faint, "right");
      // chaperones
      ly += 44;
      U.text(ctx, "CHAPERONINS  (Z)", L, ly, `700 11px ${U.MONO}`, c.faint, "left");
      for (let k = 0; k < 5; k++) {
        ctx.save(); ctx.globalAlpha = k < S.tokens ? 1 : 0.18;
        drawGroEL(ctx, c, L + 18 + k * 48, ly + 34, 0.7);
        ctx.restore();
      }
      // legend
      ly += 76;
      const leg = full ? [["H", "hydrophobic"], ["P", "polar"], ["+", "basic"], ["-", "acidic"], ["C", "cysteine"]] : [["H", "hydrophobic"], ["P", "polar"]];
      leg.forEach(([r, name], k) => {
        const lx = L + (k % 2) * 128, yy = ly + Math.floor(k / 2) * 26;
        drawBead(ctx, c, lx + 9, yy, 9, r);
        U.text(ctx, name, lx + 24, yy, `500 12px ${U.SANS}`, c.dim, "left");
      });
      if (S.streak > 1) U.text(ctx, `STREAK ×${S.streak}`, X + Wd - 18, 568, `700 12px ${U.MONO}`, c.accent, "right");
    }

    function drawBanner(ctx, c, t) {
      const mxp = BX + COLS * CELL / 2;
      let title = null, lines = [], col = c.ink;
      if (S.phase === "enter") {
        title = `Protein ${S.proteinNo}`; col = c.accent;
        lines = [`${S.seq.length} residues · target ${S.target} · ${S.dwell.toFixed(1)} s each`];
      } else if (S.phase === "native" && S.result) {
        const R = S.result;
        title = "Native state"; col = R.beat ? c.good : c.accent;
        lines = [`stability ${S.stab} (target ${S.target})  +${R.base}`];
        if (R.tgt) lines.push(`target bonus +${R.tgt}`);
        if (R.time) lines.push(`speed bonus +${R.time}`);
        if (R.streak) lines.push(`streak bonus +${R.streak}`);
      } else if (S.phase === "aggregate") {
        title = "Aggregated"; col = c.bad; lines = ["Trapped with no chaperone left"];
      } else if (S.phase === "degrade") {
        title = "Misfolded"; col = c.bad; lines = [`Needed at least ${Math.floor(S.target * 0.5)}: sent to the proteasome`];
      } else if (S.phase === "trapped" && S.tokens > 0) {
        title = "Trapped!"; col = c.warn; lines = ["Press Z or Backspace: GroEL unfolds the last 3 residues"];
      }
      if (!title) return;
      const a = Math.min(1, S.phaseT * 5);
      const bw = 380, bh = 54 + lines.length * 20;
      const by = S.chain.length && head().y < 5 && S.phase !== "native" ? BY + ROWS * CELL - bh - 10 : BY + 10;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = U.alpha(c.panel, 0.92); ctx.strokeStyle = U.alpha(col, 0.6); ctx.lineWidth = 2;
      U.roundRect(ctx, mxp - bw / 2, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      U.text(ctx, title, mxp, by + 28, `700 24px ${U.SERIF}`, col);
      lines.forEach((s, i) => U.text(ctx, s, mxp, by + 56 + i * 20, `600 13px ${U.MONO}`, c.dim));
      ctx.restore();
    }
  }

  /* ---------------- shared drawing helpers ---------------- */
  function typeColor(c, r) {
    return r === "H" ? c.p[1] : r === "P" ? c.p[0] : r === "+" ? c.C : r === "-" ? c.T : c.p[4];
  }
  function drawBead(ctx, c, x, y, r, type, override, glow) {
    if (r <= 0.5) return;
    const col = override || typeColor(c, type);
    const hl = c.dark ? c.ink : c.bg2;
    ctx.fillStyle = c.dark ? U.alpha(c.bg, 0.5) : U.alpha(c.ink, 0.12);
    ctx.beginPath(); ctx.ellipse(x + 1.5, y + r * 0.75, r * 0.85, r * 0.35, 0, 0, 6.283); ctx.fill();
    if (glow) { ctx.shadowColor = col; ctx.shadowBlur = 16; }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, U.alpha(hl, 0.95)); g.addColorStop(0.45, col); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = c.dark ? U.alpha(c.bg, 0.4) : U.alpha(c.ink, 0.18); ctx.lineWidth = 1; ctx.stroke();
    if (r >= 8) U.text(ctx, LABEL[type] || type, x, y + 1, `800 ${Math.round(r * 0.9)}px ${U.MONO}`, c.dark ? "#081a1c" : "#fff");
  }
  function drawGroEL(ctx, c, x, y, s) {
    const col = c.p[2];
    ctx.fillStyle = U.alpha(col, 0.25); ctx.strokeStyle = col; ctx.lineWidth = 2;
    U.roundRect(ctx, x - 18 * s, y - 22 * s, 36 * s, 20 * s, 6 * s); ctx.fill(); ctx.stroke();
    U.roundRect(ctx, x - 18 * s, y + 2 * s, 36 * s, 20 * s, 6 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; U.roundRect(ctx, x - 14 * s, y - 30 * s, 28 * s, 6 * s, 3 * s); ctx.fill(); // GroES lid
  }

  /* ---------------- attract-mode preview ---------------- */
  const PV_PATH = [[0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [2, 1], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3], [2, 3], [1, 3]];
  const PV_SEQ = "PPHPPPHPHHHHPHPH";
  function preview(ctx, t, w, h, c) {
    w = w || 320; h = h || 150;
    const cell = 26, ox = w / 2 - 1.5 * cell + 20, oy = h / 2 - 1.5 * cell - 4;
    const n = Math.min(PV_PATH.length, Math.floor((t * 4) % 26) + 1);
    const P = PV_PATH.slice(0, n).map(([x, y]) => [ox + x * cell, oy + y * cell]);
    // ribosome at the left
    ctx.fillStyle = U.alpha(c.p[2], 0.22); ctx.beginPath(); ctx.ellipse(ox - 56, oy + 3 * cell + 6, 30, 18, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = U.alpha(c.p[2], 0.35); ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ox - 40, oy + 3 * cell); ctx.lineTo(P[0][0] - 8, P[0][1]); ctx.stroke();
    ctx.strokeStyle = c.dim; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = c.p[1]; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t * 14;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (PV_SEQ[i] !== "H" || PV_SEQ[j] !== "H") continue;
      if (Math.abs(PV_PATH[i][0] - PV_PATH[j][0]) + Math.abs(PV_PATH[i][1] - PV_PATH[j][1]) !== 1) continue;
      ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
    }
    ctx.setLineDash([]);
    P.forEach((p, i) => drawBead(ctx, c, p[0], p[1], 9, PV_SEQ[i]));
  }

  BA.register({
    id: "fold", title: "Hydrophobic Collapse", hue: "#ff6fae",
    tagline: "Fold a chain as it leaves the ribosome and bury its hydrophobic core.",
    kicker: "Protein folding · puzzle",
    controls: [["← ↑ → ↓", "place the next residue in that direction"], ["W A S D", "same"], ["Space", "place it straight ahead"],
      ["Click", "place it on a glowing cell"], ["Z ⌫", "call a chaperonin: unfold the last 3 residues"], ["P", "pause"]],
    modes: [
      { id: "classic", label: "Classic HP", note: "Just hydrophobic (H) and polar (P) residues. Score H–H contacts." },
      { id: "full", label: "Full chemistry", note: "Charged residues from level 2 (salt bridges, like-charge clashes) and cysteine pairs from level 3 (disulfides)." },
    ],
    howto: `<p>A new protein emerges from the ribosome one residue at a time. Place each residue on a free lattice cell next to the previous one. The chain can never cross itself.</p>
      <p>Every pair of <b>H</b> beads that touch without being neighbours in the chain is a <b>hydrophobic contact</b>. Reach the <b>target</b> for a bonus and an extra chaperonin. Finish too far below it and the protein is degraded (−♥). If the timer runs out, the residue settles on its own.</p>
      <p>If the growing end gets <b>trapped</b>, press Z to let a chaperonin unfold the last three residues. Trapped with none left, the chain <b>aggregates</b> (−♥). Lose all three ♥ and the game ends.</p>`,
    biology: `<p><b>Oil and water drive folding.</b> Water forms ordered cages around nonpolar side chains. When hydrophobic residues cluster into a buried core, that water is set free, and this hydrophobic effect is a main driving force of folding. Polar and charged residues mostly stay on the surface. Salt bridges between opposite charges and covalent disulfide bonds between cysteines add extra stability, and like charges repel.</p>
      <p><b>The HP model is a famous minimal model.</b> Ken Dill's group reduced a protein to two kinds of residue, hydrophobic (H) and polar (P), on a lattice, and scored a fold by its H–H contacts. Even this toy version captures core formation, and finding the best fold is still a hard search problem.</p>
      <p><b>Folding can start before the chain is finished.</b> The nascent chain leaves the ribosome through an exit tunnel, and many proteins begin folding co-translationally. When a chain misfolds, chaperonins can help: in bacteria, GroEL and its lid GroES enclose a protein in a protected chamber, using ATP, and give it another chance to fold.</p>
      <p><b>Misfolding has consequences.</b> Exposed hydrophobic patches stick to each other, so misfolded chains can aggregate. Some proteins form amyloid fibrils, which are linked to diseases such as Alzheimer's and Parkinson's. Cells also use quality control to destroy misfolded proteins, for example in the proteasome.</p>
      <p><b>Simplified here:</b> real proteins fold in three dimensions, use 20 kinds of amino acid, form helices and sheets, and are not confined to a grid. The timer, targets and scores are game inventions.</p>`,
    preview,
    create,
  });
})();
