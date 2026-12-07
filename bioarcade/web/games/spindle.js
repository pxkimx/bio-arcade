/* Spindle Snap: fire microtubules from the two spindle poles, bi-orient every chromosome, then trigger anaphase. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  const CX = 480, CY = 320, RX = 390, RY = 232; // the cell
  const POLES = [{ x: 148, y: CY }, { x: 812, y: CY }];
  const TAU = Math.PI * 2, CONE = 0.52, AIM = 380, MAXLEN = 560, GROW = 1300, SHRINK = 1700, HIT = 14;
  const HUES = [2, 5, 6, 4, 0];
  const wrapA = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);
  const inside = (x, y) => ((x - CX) / 270) ** 2 + ((y - CY) / 170) ** 2 < 1;
  const poleCol = (c, i) => (i ? c.p[1] : c.p[3]);
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = U.clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return { d: Math.hypot(px - ax - dx * t, py - ay - dy * t), t };
  }
  // 0 = unattached, 1 = mono-oriented, 2 = syntelic, 3 = bi-oriented (amphitelic)
  const status = (ch) => {
    const [a, b] = ch.att;
    if (a < 0 && b < 0) return 0;
    if (a < 0 || b < 0) return 1;
    return a === b ? 2 : 3;
  };

  function params(L) {
    const n = Math.min(10, L + 1);
    return {
      n,
      rot: Math.min(1.9, 0.45 + 0.1 * (L - 1)),
      drift: Math.min(2.6, 0.7 + 0.15 * (L - 1)),
      sweep: Math.min(3.0, 1.05 + 0.14 * (L - 1)),
      aurora: Math.max(2.2, 3.6 - 0.12 * (L - 1)),
      time: Math.max(32, 15 + 5.5 * n - 1.2 * (L - 1)),
    };
  }

  function create(api) {
    const S = {
      level: 1, lives: 3, combo: 0, divisions: 0, perfectCells: 0, caps: 0, synErr: 0, missegs: 0, arrests: 0, best: 0,
      phase: "intro", phaseT: 0, chrom: [], mts: [mkMT(), mkMT()], sw: [0, 2.1], time: 1, timeMax: 1, perfect: true,
      prm: params(1), Lh: 17, hintT: 0, firstSyn: true, hudKey: "", ana: null, lastTick: 99,
    };
    function mkMT() { return { st: "ready", len: 0, ang: 0, cool: 0, flash: 0 }; }

    function hud() {
      const bi = S.chrom.filter((ch) => status(ch) === 3).length;
      const o = { Cell: S.level, Lives: "♥".repeat(Math.max(0, S.lives)) + "·".repeat(Math.max(0, 3 - S.lives)), "Bi-oriented": `${bi}/${S.chrom.length}`, Combo: `×${S.combo}` };
      const key = JSON.stringify(o);
      if (key !== S.hudKey) { S.hudKey = key; api.hud(o); }
    }

    function newCell() {
      const p = S.prm = params(S.level);
      S.Lh = p.n >= 8 ? 14 : 17;
      S.chrom = [];
      for (let i = 0; i < p.n; i++) {
        let x = CX, y = CY;
        for (let k = 0; k < 300; k++) {
          x = U.rnd(300, 660); y = U.rnd(150, 490);
          if (inside(x, y) && S.chrom.every((o) => U.dist(o.x, o.y, x, y) > 62)) break;
        }
        S.chrom.push({ x, y, vx: 0, vy: 0, hx: x, hy: y, ht: U.rnd(0.5, 2.5), th: U.rnd(0, TAU),
          w: (Math.random() < 0.5 ? -1 : 1) * p.rot * U.rnd(0.7, 1.3), sep: 7, att: [-1, -1], order: [], synT: 0, ty: y,
          hue: HUES[i % HUES.length], wob: U.rnd(0, TAU), flash: 0 });
      }
      S.mts = [mkMT(), mkMT()];
      S.sw = [U.rnd(0, TAU), U.rnd(0, TAU)];
      S.timeMax = S.time = p.time; S.lastTick = 99;
      S.perfect = true; S.ana = null;
      S.phase = "intro"; S.phaseT = 0;
      hud();
    }

    const aimAngle = (i) => { const a = CONE * Math.sin(S.sw[i]); return i ? Math.PI - a : a; };
    function kin(ch, s) {
      const side = s ? 1 : -1, a = Math.cos(ch.th), b = Math.sin(ch.th), r = ch.sep + 6;
      return { x: ch.x + side * a * r, y: ch.y + side * b * r, fx: side * a, fy: side * b };
    }

    function fire(i) {
      const m = S.mts[i];
      if (m.st !== "ready" || m.cool > 0) return;
      m.st = "grow"; m.len = 0; m.ang = aimAngle(i);
      api.sfx("shoot");
    }

    function assignSlots() {
      const bis = S.chrom.filter((ch) => status(ch) === 3).sort((a, b) => a.y - b.y);
      const sp = Math.min(48, 360 / Math.max(1, bis.length));
      bis.forEach((ch, k) => { ch.ty = CY - (sp * (bis.length - 1)) / 2 + k * sp; });
    }

    function attach(ch, s, i) {
      const k = kin(ch, s), c = api.c;
      ch.att[s] = i; ch.order.push(s); ch.flash = 1; S.caps++;
      const m = S.mts[i]; m.st = "ready"; m.len = 0; m.cool = 0.22;
      const st = status(ch);
      api.add(10);
      if (st === 1) {
        api.sfx("pop"); api.burst(k.x, k.y, poleCol(c, i), 10, 110, 0.5, 2.5); api.float(k.x, k.y - 26, "+10", poleCol(c, i), 15);
      } else if (st === 3) {
        const pts = 25 + 5 * Math.min(S.combo, 12);
        S.combo++; S.best = Math.max(S.best, S.combo); api.add(pts);
        api.sfx("good"); api.ring(ch.x, ch.y, c.good, 46); api.burst(ch.x, ch.y, c.good, 18, 150);
        api.float(ch.x, ch.y - 40, `Bi-oriented +${pts + 10}`, c.good, 16);
        assignSlots();
        if (S.chrom.every((o) => status(o) === 3)) { api.sfx("power"); api.toast("Checkpoint satisfied: press Space for anaphase", "good"); }
      } else {
        S.combo = 0; S.perfect = false; S.synErr++; ch.synT = 0;
        api.sfx("bad"); api.shake(); api.ring(ch.x, ch.y, c.bad, 50);
        api.float(ch.x, ch.y - 40, "Syntelic!", c.bad, 16);
        if (S.firstSyn) { S.firstSyn = false; api.toast("Syntelic: both sisters on one pole, no tension. Aurora B will release it (or press D)", "bad"); }
      }
      hud();
    }

    function release(ch, viaKey) {
      const s = ch.order.pop();
      if (s === undefined) return;
      const k = kin(ch, s), c = api.c;
      ch.att[s] = -1; ch.synT = 0; ch.flash = 1;
      api.burst(k.x, k.y, c.bad, 12, 120, 0.6, 2.5);
      api.float(ch.x, ch.y - 36, viaKey ? "Aurora B −10" : "Aurora B release", c.warn, 14);
      api.sfx("blip");
      hud();
    }

    function correctNow() {
      const syns = S.chrom.filter((ch) => status(ch) === 2);
      if (!syns.length) return;
      syns.forEach((ch) => release(ch, true));
      api.add(-10 * syns.length);
    }

    function loseLife() {
      S.lives--; S.combo = 0; hud();
      if (S.lives <= 0) {
        api.over({ title: "Mitosis failed", kicker: `Reached cell ${S.level}`, delay: 2.8, lines: [
          `${S.divisions} clean division${S.divisions === 1 ? "" : "s"}, ${S.perfectCells} perfect`,
          `${S.caps} kinetochores captured`,
          `${S.synErr} syntelic error${S.synErr === 1 ? "" : "s"} made`,
          `${S.missegs} mis-segregation${S.missegs === 1 ? "" : "s"}, ${S.arrests} mitotic arrest${S.arrests === 1 ? "" : "s"}`,
          `Best bi-orientation streak: ${S.best}`] });
      }
    }

    function startAnaphase() {
      const c = api.c, ok = S.chrom.every((ch) => status(ch) === 3);
      const sis = [], cnt = [0, 0];
      for (const ch of S.chrom) {
        const st = status(ch), freeDest = Math.random() < 0.5 ? 0 : 1;
        for (let s = 0; s < 2; s++) {
          const side = s ? 1 : -1;
          let dest = ch.att[s];
          if (dest < 0) dest = st === 0 ? freeDest : (Math.random() < 0.5 ? 0 : 1);
          sis.push({ x0: ch.x + side * Math.cos(ch.th) * ch.sep, y0: ch.y + side * Math.sin(ch.th) * ch.sep, th0: ch.th + (s ? 0 : Math.PI),
            dest, lag: ch.att[s] < 0, bad: st !== 3, hue: ch.hue, x1: 0, y1: 0 });
          cnt[dest]++;
        }
      }
      const idx = [0, 0];
      for (const q of sis) {
        const j = idx[q.dest]++, ga = j * 2.4, r = 6 + 9 * Math.sqrt(j);
        q.x1 = (q.dest ? CX + 215 : CX - 215) + Math.cos(ga) * r;
        q.y1 = CY + Math.sin(ga) * r * 1.3;
      }
      S.ana = { sis, cnt, n: S.chrom.length, ok };
      S.phaseT = 0; S.mts = [mkMT(), mkMT()];
      if (ok) {
        S.phase = "anaphase";
        const n = S.chrom.length, tb = Math.round(S.time * 4), base = 100 + 20 * n, pb = S.perfect ? 50 + 10 * n : 0;
        api.add(base + tb + pb);
        S.divisions++; if (S.perfect) S.perfectCells++;
        api.sfx("level");
        api.float(CX, 150, `Division +${base}`, c.accent, 22);
        api.float(CX, 180, `Time bonus +${tb}`, c.accent2, 16);
        if (pb) api.float(CX, 206, `Perfect cell +${pb}`, c.good, 16);
        api.toast(S.perfect ? "Perfect division: no attachment errors" : "Separase cuts cohesin: sisters move to opposite poles", "good");
      } else {
        S.phase = "misseg"; S.missegs++;
        api.sfx("bad"); api.shake();
        api.toast(`Too early! Daughters get ${cnt[0]} and ${cnt[1]} chromosomes instead of ${S.chrom.length} each`, "bad");
        loseLife();
      }
    }

    function arrest() {
      S.phase = "arrest"; S.phaseT = 0; S.arrests++;
      api.sfx("bad"); api.shake();
      api.toast("Mitotic arrest: the checkpoint never cleared and the cell dies", "bad");
      loseLife();
    }

    function moveChrom(ch, dt, st) {
      const p = S.prm;
      let tx, ty, k = 0.5 * p.drift, damp = 1.6;
      if (st === 3) {
        tx = CX + Math.sin(api.t * 1.7 + ch.wob) * 3; ty = ch.ty; k = 5; damp = 5;
        const target = ch.att[0] === 0 ? 0 : Math.PI;
        ch.th += wrapA(target - ch.th) * Math.min(1, dt * 4);
        ch.sep += (12 - ch.sep) * Math.min(1, dt * 3);
      } else {
        ch.ht -= dt * p.drift;
        if (ch.ht <= 0) {
          ch.ht = U.rnd(1.5, 3.5);
          for (let q = 0; q < 20; q++) { const x = U.rnd(310, 650), y = U.rnd(150, 490); if (inside(x, y)) { ch.hx = x; ch.hy = y; break; } }
        }
        tx = ch.hx; ty = ch.hy;
        if (st === 1) tx = CX + ((ch.att[0] >= 0 ? ch.att[0] : ch.att[1]) ? 95 : -95);
        if (st === 2) { tx = CX + (ch.att[0] ? 175 : -175); k = 1.4; }
        ch.th = wrapA(ch.th + ch.w * dt * (st === 0 ? 1 : 0.8));
        ch.sep += (7 - ch.sep) * Math.min(1, dt * 3);
      }
      ch.vx += (tx - ch.x) * k * dt; ch.vy += (ty - ch.y) * k * dt;
      const f = Math.exp(-damp * dt); ch.vx *= f; ch.vy *= f;
      ch.x = U.clamp(ch.x + ch.vx * dt, 250, 710); ch.y = U.clamp(ch.y + ch.vy * dt, 130, 510);
      ch.flash = Math.max(0, ch.flash - dt * 2);
    }

    function separate(dt) {
      const ch = S.chrom, m = Math.min(1, dt * 8);
      for (let i = 0; i < ch.length; i++) for (let j = i + 1; j < ch.length; j++) {
        const a = ch[i], b = ch[j], sa = status(a) === 3, sb = status(b) === 3;
        if (sa && sb) continue;
        const d = U.dist(a.x, a.y, b.x, b.y), min = 52;
        if (d >= min) continue;
        let nx = 1, ny = 0;
        if (d > 0.01) { nx = (b.x - a.x) / d; ny = (b.y - a.y) / d; }
        const push = (min - d) * m;
        const wa = sa ? 0 : sb ? 1 : 0.5, wb = 1 - wa;
        a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb;
      }
    }

    function updateMT(i, dt) {
      const m = S.mts[i], P = POLES[i], c = api.c;
      m.cool = Math.max(0, m.cool - dt); m.flash = Math.max(0, m.flash - dt * 3);
      if (m.st === "grow") {
        const dx = Math.cos(m.ang), dy = Math.sin(m.ang), l0 = m.len, l1 = Math.min(MAXLEN, m.len + GROW * dt);
        let best = null;
        for (const ch of S.chrom) for (let s = 0; s < 2; s++) {
          if (ch.att[s] >= 0) continue;
          const k = kin(ch, s);
          const r = segDist(k.x, k.y, P.x + dx * l0, P.y + dy * l0, P.x + dx * l1, P.y + dy * l1);
          if (r.d < HIT) { const L = l0 + r.t * (l1 - l0); if (!best || L < best.L) best = { ch, s, k, L }; }
        }
        m.len = l1;
        if (best) {
          const ux = P.x - best.k.x, uy = P.y - best.k.y, ul = Math.hypot(ux, uy) || 1;
          if ((best.k.fx * ux + best.k.fy * uy) / ul > 0.2) { attach(best.ch, best.s, i); return; }
          m.len = best.L; m.st = "shrink"; m.flash = 1; // hit the back of a kinetochore: no capture
          api.float(best.k.x, best.k.y - 18, "facing away", c.dim, 12); api.sfx("tick");
          return;
        }
        if (m.len >= MAXLEN) { m.st = "shrink"; m.flash = 1; }
      } else if (m.st === "shrink") {
        m.len -= SHRINK * dt;
        if (m.len <= 0) { m.len = 0; m.st = "ready"; m.cool = 0.18; }
      }
    }

    newCell();

    return {
      update(dt, input) {
        const c = api.c;
        S.phaseT += dt;
        if (S.phase === "dead") return;
        if (S.phase === "intro") {
          for (const ch of S.chrom) moveChrom(ch, dt, 0);
          if (S.phaseT > 1.1) { S.phase = "play"; S.phaseT = 0; }
          return;
        }
        if (S.phase === "anaphase" || S.phase === "misseg") {
          const end = S.phase === "anaphase" ? 3.5 : 3.9;
          if (S.phaseT > end) {
            if (S.lives <= 0) { S.phase = "dead"; return; }
            if (S.phase === "anaphase") { S.level++; api.toast(`Cell ${S.level}: ${params(S.level).n} chromosomes`, ""); }
            newCell();
          }
          return;
        }
        if (S.phase === "arrest") {
          for (const ch of S.chrom) { ch.x += U.rnd(-1, 1); ch.y += U.rnd(-1, 1); }
          if (S.phaseT > 2.4) { if (S.lives <= 0) { S.phase = "dead"; return; } newCell(); }
          return;
        }

        // ---- play ----
        S.hintT += dt;
        S.time -= dt;
        if (S.time < 6 && Math.ceil(S.time) !== S.lastTick) { S.lastTick = Math.ceil(S.time); api.sfx("tick"); }
        if (S.time <= 0) { S.time = 0; arrest(); return; }
        for (let i = 0; i < 2; i++) S.sw[i] += dt * S.prm.sweep * (i ? 0.93 : 1);

        if (input.anyHit("a", "arrowleft")) fire(0);
        if (input.anyHit("l", "arrowright")) fire(1);
        if (input.anyHit("d", "arrowdown")) correctNow();
        let ana = input.hit(" ");
        if (input.mouse.clicked) {
          const mx = input.mouse.x, my = input.mouse.y;
          if (U.dist(mx, my, POLES[0].x, POLES[0].y) < 60) fire(0);
          else if (U.dist(mx, my, POLES[1].x, POLES[1].y) < 60) fire(1);
          else if (U.dist(mx, my, CX, 40) < 28) ana = true;
          else {
            const ch = S.chrom.find((o) => status(o) === 2 && U.dist(mx, my, o.x, o.y) < 40);
            if (ch) { release(ch, true); api.add(-10); }
          }
        }
        if (ana) { startAnaphase(); return; }

        for (const ch of S.chrom) {
          const st = status(ch);
          moveChrom(ch, dt, st);
          if (st === 2) { ch.synT += dt; if (ch.synT >= S.prm.aurora) release(ch, false); }
        }
        separate(dt);
        updateMT(0, dt); updateMT(1, dt);
        hud();
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);

        const ph = S.phase, pt = S.phaseT, A = S.ana;
        const pinch = A ? U.ease((pt - 0.9) / 1.3) : 0;
        drawCell(ctx, c, pinch, ph === "arrest" ? Math.min(1, pt) : 0);

        // metaphase plate guide
        if (!A) {
          ctx.save(); ctx.setLineDash([4, 10]); ctx.strokeStyle = U.alpha(c.ink, 0.12); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(CX, 110); ctx.lineTo(CX, 530); ctx.stroke(); ctx.restore();
          U.text(ctx, "METAPHASE PLATE", CX, 540, `600 9px ${U.MONO}`, U.alpha(c.ink, 0.28));
        }

        // nuclear envelope breaking down during the intro
        if (ph === "intro") {
          ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pt / 1.1); ctx.setLineDash([16, 10 + pt * 30]);
          ctx.strokeStyle = c.dim; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(CX, CY, 200 + pt * 40, 170 + pt * 30, 0, 0, TAU); ctx.stroke();
          ctx.restore();
          U.text(ctx, "Prometaphase: the nuclear envelope breaks down", CX, 118, `600 13px ${U.SANS}`, U.alpha(c.ink, Math.max(0, 1 - pt / 1.1) * 0.8));
        }

        for (let i = 0; i < 2; i++) drawPole(ctx, c, i, t, A ? 0.4 : 1);

        if (!A) {
          // probes and firing microtubules
          if (ph === "play") for (let i = 0; i < 2; i++) drawProbe(ctx, c, i);
          // k-fibers
          for (const ch of S.chrom) for (let s = 0; s < 2; s++) if (ch.att[s] >= 0) {
            const k = kin(ch, s), st = status(ch);
            drawFiber(ctx, c, POLES[ch.att[s]], k.x, k.y, st === 2 ? c.bad : poleCol(c, ch.att[s]), st === 3 ? 0.9 : 0.6);
          }
          if (ph === "play") for (let i = 0; i < 2; i++) drawMT(ctx, c, i);
          const fade = ph === "intro" ? Math.min(1, pt / 0.8) : ph === "arrest" ? Math.max(0.25, 1 - pt / 2) : 1;
          for (const ch of S.chrom) drawChrom(ctx, c, ch, status(ch), fade, t, S);
        } else drawAnaphase(ctx, c, A, pt, t, S.Lh);

        // big event captions
        if (ph === "anaphase" || ph === "misseg" || ph === "arrest") {
          const al = Math.min(1, pt * 3) * Math.max(0, Math.min(1, (3.5 - pt) * 2));
          const title = ph === "anaphase" ? (pt < 1.2 ? "ANAPHASE" : pt < 2.2 ? "CYTOKINESIS" : "TWO DAUGHTER CELLS") : ph === "misseg" ? "MIS-SEGREGATION" : "MITOTIC ARREST";
          const col = ph === "anaphase" ? c.good : c.bad;
          U.text(ctx, title, CX, 96, `800 26px ${U.SANS}`, U.alpha(col, al));
          const sub = ph === "anaphase" ? "APC/C fires, separase cleaves cohesin" : ph === "misseg" ? "Cohesin cut before every chromosome was bi-oriented" : "Time ran out with the checkpoint still red";
          U.text(ctx, sub, CX, 124, `500 13px ${U.SANS}`, U.alpha(c.ink, al * 0.75));
        }

        drawLamp(ctx, c, t);
        drawTimer(ctx, c);
        U.text(ctx, `CELL ${S.level}`, 28, 32, `800 18px ${U.MONO}`, c.ink, "left");
        U.text(ctx, `${S.chrom.length} chromosomes`, 28, 54, `600 11px ${U.MONO}`, c.faint, "left");
        U.text(ctx, `COMBO ×${S.combo}`, 932, 32, `700 13px ${U.MONO}`, S.combo >= 3 ? c.accent : c.faint, "right");
        if (S.chrom.some((ch) => status(ch) === 2) && ph === "play")
          U.text(ctx, "D / ↓  Aurora B: release now (−10)", 932, 54, `600 11px ${U.MONO}`, c.bad, "right");

        if (ph === "play" && S.level === 1 && S.divisions === 0 && S.hintT < 12) {
          const al = Math.min(1, (12 - S.hintT) / 1.5);
          ctx.save(); ctx.globalAlpha = al;
          ctx.fillStyle = U.alpha(c.panel, 0.9); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
          U.roundRect(ctx, 210, 480, 540, 48, 12); ctx.fill(); ctx.stroke();
          U.text(ctx, "A / ← fires the left pole, L / → the right. Hit kinetochores that face you.", CX, 496, `600 12px ${U.SANS}`, c.ink);
          U.text(ctx, "Attach each sister to opposite poles, then press Space when the light turns green.", CX, 514, `500 12px ${U.SANS}`, c.dim);
          ctx.restore();
        }
      },
    };

    /* ---- drawing that needs game state ---- */
    function drawProbe(ctx, c, i) {
      const P = POLES[i], m = S.mts[i], a = aimAngle(i), col = poleCol(c, i), ready = m.st === "ready" && m.cool <= 0;
      const base = i ? Math.PI : 0;
      ctx.save();
      ctx.strokeStyle = U.alpha(col, 0.12); ctx.lineWidth = 1;
      for (const s of [-1, 1]) { const b = base + s * CONE; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x + Math.cos(b) * 70, P.y + Math.sin(b) * 70); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(P.x, P.y, 70, base - CONE, base + CONE); ctx.stroke();
      ctx.setLineDash([5, 8]); ctx.lineDashOffset = -api.t * 30;
      ctx.strokeStyle = U.alpha(col, ready ? 0.55 : 0.18); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(P.x + Math.cos(a) * 26, P.y + Math.sin(a) * 26); ctx.lineTo(P.x + Math.cos(a) * AIM, P.y + Math.sin(a) * AIM); ctx.stroke();
      ctx.restore();
    }

    function drawMT(ctx, c, i) {
      const m = S.mts[i], P = POLES[i];
      if (m.st === "ready" || m.len <= 0) return;
      const dx = Math.cos(m.ang), dy = Math.sin(m.ang), tx = P.x + dx * m.len, ty = P.y + dy * m.len;
      const col = poleCol(c, i), grow = m.st === "grow";
      ctx.save();
      ctx.strokeStyle = grow ? col : U.alpha(col, 0.5); ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(tx, ty); ctx.stroke();
      if (grow) { // GTP cap at the growing plus end
        ctx.fillStyle = c.accent2; ctx.beginPath(); ctx.arc(tx, ty, 4.5, 0, TAU); ctx.fill();
      } else { // peeling protofilaments during catastrophe
        const px = -dy, py = dx;
        ctx.strokeStyle = c.bad; ctx.lineWidth = 2;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + dx * 6, ty + dy * 6, tx + dx * 9 + px * s * 7, ty + dy * 9 + py * s * 7); ctx.stroke(); }
      }
      ctx.restore();
    }

    function drawLamp(ctx, c, t) {
      const ph = S.phase, n = S.chrom.length;
      const free = S.chrom.reduce((a, ch) => a + (ch.att[0] < 0) + (ch.att[1] < 0), 0);
      const go = n > 0 && S.chrom.every((ch) => status(ch) === 3);
      const col = go ? c.good : c.bad, pulse = 0.5 + 0.5 * Math.sin(t * (go ? 6 : 3));
      ctx.save();
      ctx.fillStyle = U.alpha(col, 0.15 + 0.15 * pulse); ctx.beginPath(); ctx.arc(CX, 40, 24, 0, TAU); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(CX, 40, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = U.alpha(c.ink, 0.25); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      U.text(ctx, "SPINDLE CHECKPOINT", CX - 34, 40, `700 11px ${U.MONO}`, c.dim, "right");
      let msg;
      if (ph === "anaphase") msg = "anaphase";
      else if (ph !== "play" && ph !== "intro") msg = "—";
      else if (go) msg = "GO · press Space";
      else if (free) msg = `WAIT · ${free} unattached`;
      else msg = "WAIT · no tension";
      U.text(ctx, msg, CX + 34, 40, `700 11px ${U.MONO}`, go ? c.good : c.bad, "left");
    }

    function drawTimer(ctx, c) {
      const f = U.clamp(S.time / S.timeMax, 0, 1);
      U.text(ctx, "MITOSIS TIMER", 180, 570, `600 9px ${U.MONO}`, c.faint, "left");
      U.text(ctx, `${Math.ceil(S.time)}s`, 780, 570, `700 10px ${U.MONO}`, f < 0.2 ? c.bad : c.faint, "right");
      ctx.fillStyle = c.line; U.roundRect(ctx, 180, 578, 600, 8, 4); ctx.fill();
      ctx.fillStyle = f < 0.2 ? c.bad : f < 0.45 ? c.warn : c.accent;
      U.roundRect(ctx, 180, 578, Math.max(8, 600 * f), 8, 4); ctx.fill();
    }
  }

  /* ---------------- stateless drawing ---------------- */
  function drawCell(ctx, c, pinch, dying) {
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k <= 72; k++) {
      const u = (k / 72) * TAU, x = CX + RX * Math.cos(u) * (1 + 0.1 * pinch);
      const w = 1 - pinch * 0.93 * Math.exp(-(((x - CX) / 150) ** 2));
      const y = CY + RY * Math.sin(u) * w;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
    const col = dying ? c.bad : c.accent;
    ctx.fillStyle = U.alpha(col, (c.dark ? 0.06 : 0.05) + dying * 0.05);
    ctx.fill();
    ctx.strokeStyle = U.alpha(col, 0.38); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }

  function drawPole(ctx, c, i, t, alpha) {
    const P = POLES[i], col = poleCol(c, i), out = i ? 1 : -1;
    ctx.save(); ctx.globalAlpha = alpha;
    // astral microtubules toward the cortex
    ctx.strokeStyle = U.alpha(col, 0.22); ctx.lineWidth = 1.2;
    for (let k = 0; k < 9; k++) {
      const a = (i ? 0 : Math.PI) + (k - 4) * 0.3, L = 46 + 22 * Math.sin(t * 1.3 + k * 1.7);
      ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x + Math.cos(a) * L, P.y + Math.sin(a) * L); ctx.stroke();
    }
    ctx.fillStyle = U.alpha(col, 0.16); ctx.beginPath(); ctx.arc(P.x, P.y, 26 + 2 * Math.sin(t * 2), 0, TAU); ctx.fill();
    ctx.fillStyle = U.alpha(col, 0.28); ctx.beginPath(); ctx.arc(P.x, P.y, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = col; // two centrioles at right angles
    U.roundRect(ctx, P.x - 9, P.y - 3, 14, 6, 2); ctx.fill();
    U.roundRect(ctx, P.x + 2, P.y - 6, 6, 14, 2); ctx.fill();
    ctx.restore();
    U.text(ctx, i ? "L / →" : "A / ←", P.x + out * 2, P.y + 44, `700 11px ${U.MONO}`, U.alpha(col, 0.85 * alpha));
  }

  function drawFiber(ctx, c, P, kx, ky, col, al) {
    const dx = kx - P.x, dy = ky - P.y, d = Math.hypot(dx, dy) || 1, px = -dy / d, py = dx / d;
    ctx.save(); ctx.strokeStyle = U.alpha(col, al); ctx.lineWidth = 1.4;
    for (const o of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(P.x + px * o * 0.3, P.y + py * o * 0.3); ctx.lineTo(kx + px * o, ky + py * o); ctx.stroke(); }
    ctx.restore();
  }

  // one sister chromatid: centre (x, y), kinetochore facing (fx, fy); bend pulls the arms back into a V
  function chromatid(ctx, x, y, fx, fy, Lh, bend, col, wid = 10) {
    const px = -fy, py = fx, back = bend * Lh * 0.75;
    const e1x = x + px * Lh - fx * back, e1y = y + py * Lh - fy * back, e2x = x - px * Lh - fx * back, e2y = y - py * Lh - fy * back;
    const mx = x + fx * bend * 4, my = y + fy * bend * 4;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = U.alpha(col, 0.35); ctx.lineWidth = wid + 4;
    ctx.beginPath(); ctx.moveTo(e1x, e1y); ctx.quadraticCurveTo(2 * mx - (e1x + e2x) / 2, 2 * my - (e1y + e2y) / 2, e2x, e2y); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = wid;
    ctx.beginPath(); ctx.moveTo(e1x, e1y); ctx.quadraticCurveTo(2 * mx - (e1x + e2x) / 2, 2 * my - (e1y + e2y) / 2, e2x, e2y); ctx.stroke();
  }
  function kinetochore(ctx, x, y, fx, fy, col, r = 5) {
    ctx.strokeStyle = col; ctx.lineWidth = r; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - fy * r, y + fx * r); ctx.lineTo(x + fy * r, y - fx * r); ctx.stroke();
  }

  function drawChrom(ctx, c, ch, st, alpha, t, S) {
    const a = Math.cos(ch.th), b = Math.sin(ch.th), Lh = S.Lh;
    const col = st === 2 ? c.bad : c.p[ch.hue];
    ctx.save(); ctx.globalAlpha = alpha;
    if (st === 2) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      ctx.fillStyle = U.alpha(c.bad, 0.12 + 0.12 * pulse); ctx.beginPath(); ctx.arc(ch.x, ch.y, 38, 0, TAU); ctx.fill();
      const f = U.clamp(ch.synT / S.prm.aurora, 0, 1); // Aurora B countdown
      ctx.strokeStyle = c.warn; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ch.x, ch.y, 34, -Math.PI / 2, -Math.PI / 2 + f * TAU); ctx.stroke();
    } else if (st === 3) {
      ctx.strokeStyle = U.alpha(c.good, 0.35); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(ch.x, ch.y, Lh + 14, 0, TAU); ctx.stroke();
      // stretched centromere under tension
      ctx.strokeStyle = U.alpha(c.ink, 0.4); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ch.x - a * ch.sep, ch.y - b * ch.sep); ctx.lineTo(ch.x + a * ch.sep, ch.y + b * ch.sep); ctx.stroke();
    }
    if (ch.flash > 0) { ctx.fillStyle = U.alpha(c.ink, 0.15 * ch.flash); ctx.beginPath(); ctx.arc(ch.x, ch.y, 30, 0, TAU); ctx.fill(); }
    for (let s = 0; s < 2; s++) {
      const side = s ? 1 : -1;
      chromatid(ctx, ch.x + side * a * ch.sep, ch.y + side * b * ch.sep, side * a, side * b, Lh, st === 3 ? 0.45 : 0.1, col);
    }
    if (st !== 3 || ch.sep < 10) { // cohesin rings holding the sisters together
      ctx.strokeStyle = c.accent2; ctx.lineWidth = 1.6;
      for (const o of [-Lh * 0.6, 0, Lh * 0.6]) { ctx.beginPath(); ctx.arc(ch.x - b * o, ch.y + a * o, 3.2, 0, TAU); ctx.stroke(); }
    } else {
      ctx.strokeStyle = U.alpha(c.accent2, 0.8); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ch.x, ch.y, 3.2, 0, TAU); ctx.stroke();
    }
    for (let s = 0; s < 2; s++) {
      const side = s ? 1 : -1, r = ch.sep + 6, kx = ch.x + side * a * r, ky = ch.y + side * b * r;
      let kc;
      if (ch.att[s] >= 0) kc = poleCol(c, ch.att[s]);
      else {
        const p = 0.5 + 0.5 * Math.sin(t * 7 + ch.wob + s);
        ctx.fillStyle = U.alpha(c.warn, 0.14 + 0.18 * p); ctx.beginPath(); ctx.arc(kx, ky, 9 + 3 * p, 0, TAU); ctx.fill(); // "wait" signal
        kc = c.warn;
      }
      kinetochore(ctx, kx, ky, side * a, side * b, kc);
    }
    ctx.restore();
  }

  function drawAnaphase(ctx, c, A, pt, t, Lh) {
    const tm = U.ease(pt / 1.3), tl = U.ease((pt - 0.4) / 1.9);
    for (const q of A.sis) {
      const f = q.lag ? tl : tm;
      const x = U.lerp(q.x0, q.x1, f), y = U.lerp(q.y0, q.y1, f);
      const fx = q.dest ? 1 : -1;
      if (!q.lag && pt < 1.7) drawFiber(ctx, c, POLES[q.dest], x + fx * 6, y, poleCol(c, q.dest), 0.8 * Math.max(0, 1 - pt / 1.7));
      const moving = f > 0.02 && f < 0.98;
      const ax = q.lag ? Math.cos(q.th0) : fx, ay = q.lag ? Math.sin(q.th0) : 0;
      ctx.save();
      chromatid(ctx, x, y, ax, ay, Lh * 0.9, moving && !q.lag ? 0.8 : 0.15, q.bad ? c.bad : c.p[q.hue], 9);
      if (!q.lag) kinetochore(ctx, x + fx * 6, y, fx, 0, poleCol(c, q.dest), 4);
      ctx.restore();
    }
    const ne = U.clamp((pt - 2.0) / 0.8, 0, 1);
    if (ne > 0) {
      for (let d = 0; d < 2; d++) {
        const x = d ? CX + 215 : CX - 215, right = A.cnt[d] === A.n;
        ctx.save(); ctx.globalAlpha = ne;
        ctx.strokeStyle = U.alpha(right ? c.good : c.bad, 0.7); ctx.lineWidth = 2.5; ctx.setLineDash([10, 6 * (1 - ne)]);
        ctx.beginPath(); ctx.ellipse(x, CY, 70, 76, 0, 0, TAU); ctx.stroke();
        ctx.restore();
        U.text(ctx, `${A.cnt[d]} chromosome${A.cnt[d] === 1 ? "" : "s"}`, x, CY + 100, `700 13px ${U.MONO}`, U.alpha(right ? c.good : c.bad, ne));
        U.text(ctx, right ? "euploid" : (A.cnt[d] > A.n ? "aneuploid: extra" : "aneuploid: missing"), x, CY + 118, `600 11px ${U.SANS}`, U.alpha(c.dim, ne));
      }
    }
  }

  /* ---------------- attract-mode preview for the cabinet ---------------- */
  function preview(ctx, t, w, h, c) {
    const cx = 160, cy = 75, L = [38, 75], R = [282, 75];
    ctx.save();
    ctx.fillStyle = U.alpha(c.accent, 0.06); ctx.strokeStyle = U.alpha(c.accent, 0.35); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, 148, 66, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // a bi-oriented chromosome at the plate with its k-fibers
    const mid = { x: cx, y: cy + Math.sin(t * 1.5) * 2 };
    ctx.strokeStyle = U.alpha(c.p[3], 0.8); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(mid.x - 12, mid.y); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.p[1], 0.8);
    ctx.beginPath(); ctx.moveTo(R[0], R[1]); ctx.lineTo(mid.x + 12, mid.y); ctx.stroke();
    chromatid(ctx, mid.x - 6, mid.y, -1, 0, 10, 0.4, c.p[2], 6);
    chromatid(ctx, mid.x + 6, mid.y, 1, 0, 10, 0.4, c.p[2], 6);
    kinetochore(ctx, mid.x - 11, mid.y, -1, 0, c.p[3], 3);
    kinetochore(ctx, mid.x + 11, mid.y, 1, 0, c.p[1], 3);
    // two free chromosomes tumbling
    [[cx - 26, 34, t * 0.9, 5], [cx + 30, 116, -t * 0.7 + 1, 6]].forEach(([x, y, th, hue]) => {
      const a = Math.cos(th), b = Math.sin(th);
      for (const s of [-1, 1]) {
        chromatid(ctx, x + s * a * 4, y + s * b * 4, s * a, s * b, 9, 0.1, c.p[hue], 6);
        kinetochore(ctx, x + s * a * 8, y + s * b * 8, s * a, s * b, c.warn, 3);
      }
    });
    // sweeping probes
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
    const al = 0.45 * Math.sin(t * 1.3), ar = Math.PI - 0.45 * Math.sin(t * 1.1 + 2);
    ctx.strokeStyle = U.alpha(c.p[3], 0.5); ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(L[0] + Math.cos(al) * 110, L[1] + Math.sin(al) * 110); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.p[1], 0.5); ctx.beginPath(); ctx.moveTo(R[0], R[1]); ctx.lineTo(R[0] + Math.cos(ar) * 110, R[1] + Math.sin(ar) * 110); ctx.stroke();
    ctx.setLineDash([]);
    // a microtubule growing and shrinking from the left pole
    const ph = (t * 0.7) % 1, len = (ph < 0.5 ? ph * 2 : (1 - ph) * 2) * 105, fa = -0.38;
    const tx = L[0] + Math.cos(fa) * len, ty = L[1] + Math.sin(fa) * len;
    ctx.strokeStyle = c.p[3]; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = ph < 0.5 ? c.accent2 : c.bad; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, TAU); ctx.fill();
    // poles
    [[L, c.p[3]], [R, c.p[1]]].forEach(([p, col]) => {
      ctx.fillStyle = U.alpha(col, 0.25); ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, TAU); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, TAU); ctx.fill();
    });
    // checkpoint light
    const go = Math.sin(t * 0.8) > 0.3;
    ctx.fillStyle = go ? c.good : c.bad; ctx.beginPath(); ctx.arc(cx, 14, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  BA.register({
    id: "spindle", title: "Spindle Snap", hue: "#ffd35c",
    tagline: "Capture every kinetochore from opposite poles, then split the cell.",
    kicker: "Mitosis · timing",
    controls: [["A ←", "fire a microtubule from the left pole"], ["L →", "fire a microtubule from the right pole"],
      ["D ↓", "Aurora B: release a syntelic attachment now (−10)"], ["Space", "trigger anaphase"],
      ["Click", "click a pole to fire; click the checkpoint light for anaphase"]],
    howto: `<p>Each pole's microtubule probe sweeps across the cell. Fire when the aim line crosses a <b>kinetochore</b> that faces that pole. A hit captures it; a miss shrinks back for another try.</p>
      <p>Every chromosome needs its two sisters attached to <b>opposite poles</b>. If both sisters grab the same pole (syntelic, glowing red), Aurora B releases one after a few seconds, or press D to release it now.</p>
      <p>When the checkpoint light turns green, press <b>Space</b> for anaphase. Too early and the daughter cells get the wrong number of chromosomes; too slow and the cell arrests. Either costs a ♥, and three lost ♥ end the run.</p>`,
    biology: `<p><b>Kinetochores are the handles.</b> Each duplicated chromosome is two sister chromatids held together by cohesin rings. At the centromere of each sister a protein complex called the kinetochore assembles, and the two kinetochores face opposite directions.</p>
      <p><b>Search and capture.</b> Spindle microtubules grow out from the centrosomes and switch suddenly to rapid shrinking (catastrophe) and back again. This dynamic instability lets them probe the cell until one happens to hit a kinetochore, which then holds onto its plus end.</p>
      <p><b>Tension tells right from wrong.</b> In the correct, amphitelic arrangement the sisters attach to opposite poles and are pulled apart, putting the centromere under tension. Syntelic attachment (both sisters to one pole) produces no proper tension. Merotelic attachment (one kinetochore bound to both poles) is sneakier: it can come under tension, so it may escape the checkpoint and leave a lagging chromosome. The kinase Aurora B destabilizes attachments that lack tension so the cell can try again.</p>
      <p><b>The checkpoint waits for every kinetochore.</b> Unattached kinetochores generate a wait signal that keeps the APC/C off. When the last one is attached, the APC/C triggers destruction of securin, freeing separase to cut cohesin, and the sisters move to opposite poles in anaphase. Mistakes can produce aneuploid cells, which are common in cancers and a major cause of miscarriage.</p>
      <p><b>Simplified here:</b> real cells have many more chromosomes, many microtubules bind each kinetochore, Aurora B release and checkpoint signaling are gradual rather than switches, merotelic errors are not modeled, and the checkpoint lets anaphase start on its own rather than at the press of a key.</p>`,
    preview,
    create,
  });
})();
