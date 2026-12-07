/* Antibody Lock: a plasma cell fires antibodies whose paratope must match each pathogen's epitope. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  const W = 960, H = 600;
  const PY = 530;          // player (plasma cell) y
  const LEAK_Y = 556;      // pathogens past this line reach the tissue
  const TISSUE_Y = 566;

  /* ---- epitopes: shape + colour (palette index) ---- */
  const EP = [
    { name: "triangle", glyph: "▲", col: 1 },
    { name: "square", glyph: "■", col: 3 },
    { name: "circle", glyph: "●", col: 4 },
    { name: "star", glyph: "★", col: 5 },
    { name: "hexagon", glyph: "⬢", col: 6 },
  ];
  const epCol = (c, i) => c.p[EP[i].col];

  /* ---- antibody classes ---- */
  const CLS = {
    IgM: { name: "IgM", role: "Pentamer, made first", effect: "Spread of 5, weaker", n: 5, spread: 0.3, speed: 0.85, dmg: 0.6, cd: 0.42, pierce: 0 },
    IgG: { name: "IgG", role: "The blood's workhorse", effect: "Fast, strong single shot", n: 1, spread: 0, speed: 1.3, dmg: 1.5, cd: 0.2, pierce: 0 },
    IgA: { name: "IgA", role: "Dimer, guards mucosa", effect: "Pierces up to 3 targets", n: 1, spread: 0, speed: 1.0, dmg: 1.0, cd: 0.3, pierce: 2 },
  };
  const CLS_ORDER = ["IgM", "IgG", "IgA"];

  const lvlOf = (xp) => (xp >= 16 ? 3 : xp >= 6 ? 2 : 1);
  const onBead = (c) => (c.dark ? "#081a1c" : "#fff");

  /* ---------------- shapes and sprites ---------------- */
  function shapePath(ctx, s, x, y, r) {
    ctx.beginPath();
    if (s === 0) { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.7); ctx.lineTo(x - r * 0.95, y + r * 0.7); ctx.closePath(); }
    else if (s === 1) { ctx.rect(x - r * 0.78, y - r * 0.78, r * 1.56, r * 1.56); }
    else if (s === 2) { ctx.arc(x, y, r * 0.85, 0, Math.PI * 2); }
    else if (s === 3) {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
        if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        if (i) ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); else ctx.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
      }
      ctx.closePath();
    }
  }
  function drawShape(ctx, c, s, x, y, r, outline = true) {
    shapePath(ctx, s, x, y, r);
    ctx.fillStyle = epCol(c, s); ctx.fill();
    if (outline) { ctx.strokeStyle = U.alpha(c.ink, 0.5); ctx.lineWidth = 1.2; ctx.stroke(); }
  }

  // Y-shaped antibody; (x, y) = the fork, arms point along angle a (radians, 0 = up)
  function drawY(ctx, x, y, s, col, a = 0, lw = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, s); ctx.lineTo(0, 0);
    ctx.moveTo(0, 0); ctx.lineTo(-s * 0.7, -s * 0.8);
    ctx.moveTo(0, 0); ctx.lineTo(s * 0.7, -s * 0.8);
    ctx.stroke();
    ctx.restore();
  }

  function drawBacterium(ctx, c, p, t) {
    const grow = p.kind === "bac" ? Math.max(0, 1 - p.divT / 1.2) : 0; // elongates before dividing
    const len = p.r * (1.5 + grow * 0.6), wid = p.r * 0.72;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    ctx.strokeStyle = U.alpha(c.dim, 0.55); ctx.lineWidth = 1.2; // flagellum
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const xx = -len - i * 3.2, yy = Math.sin(i * 0.9 + t * 12 + p.ph) * 4; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke();
    ctx.fillStyle = p.flash > 0 ? U.alpha(c.ink, 0.5) : U.alpha(c.dim, c.dark ? 0.32 : 0.22);
    ctx.strokeStyle = U.alpha(c.ink, 0.45); ctx.lineWidth = 2;
    U.roundRect(ctx, -len, -wid, len * 2, wid * 2, wid); ctx.fill(); ctx.stroke();
    if (grow > 0.2) { // septum pinching in
      ctx.strokeStyle = U.alpha(c.ink, 0.3 + grow * 0.4); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -wid * grow); ctx.lineTo(0, wid * grow); ctx.stroke();
    }
    ctx.restore();
    drawShape(ctx, c, p.ep, p.x, p.y, p.r * 0.62);
  }

  function drawVirus(ctx, c, p, t) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    const col = epCol(c, p.ep);
    for (let i = 0; i < 9; i++) { // spike proteins carry the epitope
      const a = (i / 9) * Math.PI * 2, r0 = p.r * 0.8, r1 = p.r * 1.3;
      ctx.strokeStyle = U.alpha(c.ink, 0.5); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
      shapePath(ctx, p.ep, Math.cos(a) * r1, Math.sin(a) * r1, 3.6); ctx.fillStyle = col; ctx.fill();
    }
    ctx.fillStyle = p.flash > 0 ? U.alpha(c.ink, 0.5) : U.alpha(c.dim, c.dark ? 0.3 : 0.2);
    ctx.strokeStyle = U.alpha(c.ink, 0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, p.r * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawShape(ctx, c, p.ep, p.x, p.y, p.r * 0.48);
  }

  function drawPlasmaCell(ctx, c, x, y, ep, cls, t, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const wob = Math.sin(t * 3) * 1.5;
    ctx.fillStyle = U.alpha(c.p[2], c.dark ? 0.28 : 0.2); ctx.strokeStyle = c.p[2]; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 34 + wob, 25 - wob * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.p[2], 0.45); ctx.lineWidth = 1.2; // rough ER, where antibodies are made
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(6, 2, 18 - k * 4, 13 - k * 3, 0.3, 3.6, 5.9); ctx.stroke(); }
    ctx.fillStyle = U.alpha(c.p[2], 0.55); // eccentric nucleus with "clock-face" chromatin
    ctx.beginPath(); ctx.arc(-14, 3, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = U.alpha(c.ink, 0.45);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; ctx.beginPath(); ctx.arc(-14 + Math.cos(a) * 6.5, 3 + Math.sin(a) * 6.5, 1.8, 0, 6.283); ctx.fill(); }
    // surface paratope
    drawY(ctx, 0, -30, 12, c.p[2], 0, 3.5);
    if (ep >= 0) { drawShape(ctx, c, ep, -8.4, -42, 5.5); drawShape(ctx, c, ep, 8.4, -42, 5.5); }
    if (cls) U.text(ctx, cls, 0, 34, `700 10px ${U.MONO}`, U.alpha(c.ink, 0.6));
    ctx.restore();
  }

  function drawClassIcon(ctx, c, cls, x, y, col) {
    if (cls === "IgM") for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; drawY(ctx, x + Math.sin(a) * 9, y - Math.cos(a) * 9, 10, col, a, 2.5); }
    else if (cls === "IgG") drawY(ctx, x, y + 4, 18, col, 0, 4);
    else { drawY(ctx, x - 6, y, 13, col, -Math.PI / 2, 3); drawY(ctx, x + 6, y, 13, col, Math.PI / 2, 3); }
  }

  /* ---------------- the game ---------------- */
  function create(api) {
    const flu = api.mode === "flu";
    const S = {
      wave: 0, phase: "wave", phaseT: 0, health: 100, px: 480, pvx: 0, sel: 0, cls: "IgM", cd: 0,
      shots: [], paths: [], drops: [], xp: [0, 0, 0, 0, 0], memory: [false, false, false, false, false], seen: [false, false, false, false, false],
      streakEp: -1, streakN: 0, combo: 0, bestCombo: 0, kills: 0, fired: 0, hits: 0, mism: 0, leaks: 0, drifts: 0, complement: 0,
      active: [], toSpawn: 0, spawnT: 0, driftT: 99, divBudget: 0, choice: 0, mouseMode: false, lastMx: null,
      flash: 0, hintT: 7, toldMis: false, toldDiv: false, toldLeak: false, banner: "",
    };
    const pool = () => (S.wave >= 5 ? 5 : 4);
    const nameOf = (i) => `${EP[i].glyph} ${EP[i].name}`;

    function hud() {
      api.hud({ Wave: S.wave, Tissue: `${Math.max(0, Math.ceil(S.health))}%`, Class: S.cls, Combo: S.combo > 1 ? `×${S.combo}` : "–" });
    }

    function startWave() {
      S.wave++;
      const target = Math.min(pool(), flu ? 2 + Math.floor(S.wave / 3) : 1 + S.wave);
      const fresh = () => U.shuffle([...Array(pool()).keys()].filter((i) => !S.active.includes(i)));
      if (S.wave === 5 && !S.active.includes(4)) S.active.push(4); // a brand-new epitope arrives
      for (const n of fresh()) { if (S.active.length >= target) break; S.active.push(n); }
      if (S.wave >= 2 && (flu || S.wave % 2 === 0)) {
        const out = fresh();
        if (out.length) {
          const k = U.rint(0, S.active.length - 1), m = S.active[k];
          S.active[k] = out[0]; S.drifts++;
          api.toast(`Antigenic drift: ${nameOf(m)} mutated into ${nameOf(out[0])}${S.memory[out[0]] ? " (memory B cells remember it)" : ""}`, "warn");
        }
      }
      S.toSpawn = (flu ? 10 : 8) + 3 * S.wave;
      S.spawnT = 1.2;
      S.divBudget = 5 + 2 * S.wave;
      S.driftT = flu ? U.rnd(8, 13) : U.rnd(12, 20);
      S.phase = "wave"; S.phaseT = 0; S.banner = `WAVE ${S.wave}`;
      hud();
    }

    function spawn() {
      const bac = !flu && Math.random() < (S.wave < 3 ? 0.6 : 0.5);
      const speed = 22 + 4.5 * S.wave + (flu ? 4 : 0);
      const p = {
        kind: bac ? "bac" : "vir", ep: U.pick(S.active), x: U.rnd(70, 890), y: -30,
        vy: speed * U.rnd(0.75, 1.15), vx: 0, swayA: U.rnd(20, 55), swayF: U.rnd(0.5, 1.2), ph: U.rnd(0, 6.28),
        r: bac ? 18 : 15, ang: bac ? U.rnd(-0.5, 0.5) : 0, spin: U.rnd(-1, 1), flash: 0,
        divT: bac ? Math.max(4, U.rnd(7, 11) - 0.25 * S.wave) : 99,
      };
      p.hp = p.max = bac ? 2 + (S.wave >= 5 ? 1 : 0) : 1 + (S.wave >= 3 ? 1 : 0);
      S.seen[p.ep] = true;
      S.paths.push(p);
    }

    function midDrift() {
      const vir = S.paths.filter((p) => p.kind === "vir" && p.y > 0);
      if (!vir.length) return;
      const m = U.pick(vir).ep;
      const opts = [...Array(pool()).keys()].filter((i) => i !== m);
      const n = U.pick(opts);
      for (const p of S.paths) if (p.kind === "vir" && p.ep === m) { p.ep = n; p.flash = 0.3; api.ring(p.x, p.y, epCol(api.c, n), 30); }
      const k = S.active.indexOf(m); if (k >= 0 && !S.active.includes(n)) S.active[k] = n; else if (!S.active.includes(n)) S.active.push(n);
      S.drifts++; S.seen[n] = true;
      api.sfx("bad");
      api.toast(`Drift mid-wave: viral ${nameOf(m)} spikes mutated into ${nameOf(n)}`, "warn");
    }

    function fire() {
      const cl = CLS[S.cls], L = lvlOf(S.xp[S.sel]);
      const sp = 520 * (1 + 0.15 * (L - 1)) * cl.speed;
      const dmg = L === 3 ? 99 : [1, 2][L - 1] * cl.dmg;
      for (let i = 0; i < cl.n; i++) {
        const a = cl.n > 1 ? -cl.spread + (2 * cl.spread * i) / (cl.n - 1) : 0;
        S.shots.push({ x: S.px, y: PY - 44, vx: Math.sin(a) * sp, vy: -Math.cos(a) * sp, ep: S.sel, dmg, pierce: cl.pierce, hom: L === 3 ? 3 : L === 2 ? 0.8 : 0, bounced: 0, hitSet: [], small: cl.n > 1 });
      }
      S.fired++;
      S.cd = cl.cd * (1 - 0.1 * (L - 1));
      api.sfx("shoot");
    }

    function gainAffinity(ep) {
      if (S.streakEp === ep) S.streakN++; else { S.streakEp = ep; S.streakN = 1; }
      const before = lvlOf(S.xp[ep]);
      S.xp[ep] = Math.min(24, S.xp[ep] + (S.streakN >= 3 ? 2 : 1));
      const after = lvlOf(S.xp[ep]);
      if (after > before) {
        if (after >= 2) S.memory[ep] = true;
        api.sfx("power"); api.ring(S.px, PY, epCol(api.c, ep), 60);
        api.toast(`Affinity maturation: ${nameOf(ep)} paratope now affinity ${after}${after === 3 ? " (one-shot, homing)" : ""}`, "good");
      }
    }

    function kill(p, viaComplement) {
      const c = api.c;
      S.kills++; S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
      const base = (p.kind === "bac" ? 15 : 12) + 2 * S.wave;
      const pts = Math.round(base * (1 + Math.min(S.combo, 40) / 10) * (viaComplement ? 0.5 : 1));
      api.add(pts);
      api.float(p.x, p.y - 18, `+${pts}`, epCol(c, p.ep), S.combo >= 10 ? 20 : 16);
      api.burst(p.x, p.y, epCol(c, p.ep), 14, 170);
      api.burst(p.x, p.y, c.dim, 6, 90);
      api.sfx("pop");
      if (!viaComplement && S.wave >= 2 && !S.drops.length && Math.random() < 0.03) S.drops.push({ x: p.x, y: p.y, t: 0 });
    }

    function complement() {
      const c = api.c;
      S.complement++; S.flash = 0.6;
      api.sfx("level"); api.shake();
      for (const p of S.paths) { kill(p, true); api.ring(p.x, p.y, c.accent2, 36, 0.6); }
      S.paths = [];
      api.toast("Complement cascade: membrane attack complexes punch holes in every pathogen", "good");
      hud();
    }

    function leak(p) {
      const c = api.c;
      S.health -= p.kind === "bac" ? 10 : 8 + S.wave * 0.3;
      S.leaks++; S.combo = 0;
      api.sfx("bad"); api.shake();
      api.burst(p.x, TISSUE_Y, c.bad, 18, 150);
      api.ring(p.x, TISSUE_Y, c.bad, 46);
      if (!S.toldLeak) { S.toldLeak = true; api.toast("A pathogen reached the tissue: infection spreads", "bad"); }
      hud();
    }

    function endWave() {
      const bonus = 100 * S.wave + Math.round(Math.max(0, S.health));
      api.add(bonus); api.float(480, 250, `Wave cleared  +${bonus}`, api.c.accent, 24);
      api.sfx("level");
      S.health = Math.min(100, S.health + 15);
      // contraction: most effector cells die, memory cells keep a floor of affinity
      for (let i = 0; i < 5; i++) S.xp[i] = S.memory[i] ? Math.max(6, Math.floor(S.xp[i] * 0.7)) : Math.floor(S.xp[i] * 0.7);
      S.streakEp = -1; S.streakN = 0;
      S.shots = []; S.drops = [];
      S.phase = "switch"; S.phaseT = 0; S.choice = Math.max(0, CLS_ORDER.indexOf(S.cls));
      hud();
    }

    function chooseClass(i) {
      const prev = S.cls;
      S.cls = CLS_ORDER[i];
      api.sfx("power");
      if (S.cls !== prev) api.toast(`Class switch to ${S.cls}: same paratope, new constant region`, "good");
      startWave();
    }

    startWave();

    return {
      update(dt, input) {
        const c = api.c;
        S.phaseT += dt; S.flash = Math.max(0, S.flash - dt); S.hintT -= dt;
        if (S.phase === "dead") return;

        // ---- paratope selection (works in every phase except the class switch screen) ----
        if (S.phase === "wave") {
          for (let i = 0; i < pool(); i++) if (input.hit(String(i + 1))) { S.sel = i; api.sfx("blip"); }
          if (input.anyHit("e", "arrowup")) { S.sel = (S.sel + 1) % pool(); api.sfx("blip"); }
          if (input.anyHit("q", "arrowdown")) { S.sel = (S.sel + pool() - 1) % pool(); api.sfx("blip"); }
        }

        // ---- movement ----
        const left = input.down("arrowleft") || input.down("a"), right = input.down("arrowright") || input.down("d");
        const mx = input.mouse.x;
        if (S.lastMx !== null && Math.abs(mx - S.lastMx) > 0.5) S.mouseMode = true;
        S.lastMx = mx;
        if (left || right) {
          S.mouseMode = false;
          S.pvx = U.lerp(S.pvx, (right ? 1 : 0) * 440 - (left ? 1 : 0) * 440, Math.min(1, dt * 14));
        } else if (S.mouseMode) {
          S.pvx = U.clamp((mx - S.px) * 9, -560, 560);
        } else S.pvx *= Math.pow(0.002, dt);
        S.px = U.clamp(S.px + S.pvx * dt, 40, 920);

        if (S.phase === "switch") {
          if (input.anyHit("arrowleft", "a")) { S.choice = (S.choice + 2) % 3; api.sfx("tick"); }
          if (input.anyHit("arrowright", "d")) { S.choice = (S.choice + 1) % 3; api.sfx("tick"); }
          if (S.phaseT > 0.6) {
            for (let i = 0; i < 3; i++) if (input.hit(String(i + 1))) { chooseClass(i); return; }
            if (input.hit(" ")) { chooseClass(S.choice); return; }
            if (input.mouse.clicked) for (let i = 0; i < 3; i++) {
              const x = 270 + i * 210;
              if (Math.abs(input.mouse.x - x) < 95 && input.mouse.y > 210 && input.mouse.y < 410) { chooseClass(i); return; }
            }
          }
          if (S.phaseT > 12) chooseClass(S.choice);
          return;
        }

        // ---- firing ----
        S.cd -= dt;
        if ((input.down(" ") || input.mouse.down) && S.cd <= 0) fire();

        // ---- spawning, drift ----
        if (S.toSpawn > 0) {
          S.spawnT -= dt;
          if (S.spawnT <= 0) { spawn(); S.toSpawn--; S.spawnT = Math.max(0.45, 1.8 - 0.12 * S.wave) * U.rnd(0.6, 1.3); }
        }
        if (flu || S.wave >= 3) { S.driftT -= dt; if (S.driftT <= 0) { midDrift(); S.driftT = flu ? U.rnd(9, 14) : U.rnd(14, 22); } }

        // ---- pathogens ----
        const born = [];
        for (const p of S.paths) {
          p.ph += dt * p.swayF;
          p.vx = Math.cos(p.ph) * p.swayA;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 30) { p.x = 30; p.ph = Math.PI - p.ph; } else if (p.x > 930) { p.x = 930; p.ph = Math.PI - p.ph; }
          p.flash = Math.max(0, p.flash - dt);
          if (p.kind === "vir") p.ang += p.spin * dt;
          else {
            p.ang = U.lerp(p.ang, Math.atan2(p.vy, p.vx) - Math.PI / 2 + Math.sin(p.ph) * 0.3, dt * 2);
            p.divT -= dt;
            if (p.divT <= 0) {
              if (S.divBudget > 0 && S.paths.length + born.length < 34 && p.y > 0) {
                S.divBudget--;
                const q = Object.assign({}, p, { x: p.x + 16, ph: p.ph + 1.2, divT: U.rnd(7, 11), hp: p.max, flash: 0.2 });
                p.x -= 6; p.hp = p.max; p.divT = U.rnd(7, 11);
                born.push(q);
                api.ring(p.x + 6, p.y, c.dim, 30, 0.4);
                if (!S.toldDiv) { S.toldDiv = true; api.toast("Binary fission: bacteria left alone divide", "warn"); }
              } else p.divT = U.rnd(4, 7);
            }
          }
        }
        if (born.length) S.paths.push(...born);
        const leaked = S.paths.filter((p) => p.y > LEAK_Y);
        if (leaked.length) { leaked.forEach(leak); S.paths = S.paths.filter((p) => p.y <= LEAK_Y); }

        // ---- shots ----
        for (const s of S.shots) {
          if (s.bounced) { s.bounced += dt; s.vy += 500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; continue; }
          if (s.hom) {
            let best = null, bd = 1e9;
            for (const p of S.paths) if (p.ep === s.ep && p.y < s.y) { const d = U.dist(s.x, s.y, p.x, p.y); if (d < bd) { bd = d; best = p; } }
            if (best && bd < 320) {
              const sp = Math.hypot(s.vx, s.vy), want = Math.atan2(best.y - s.y, best.x - s.x), cur = Math.atan2(s.vy, s.vx);
              let da = want - cur; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
              const na = cur + U.clamp(da, -s.hom * dt, s.hom * dt);
              s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp;
            }
          }
          s.x += s.vx * dt; s.y += s.vy * dt;
          for (const p of S.paths) {
            if (p.hp <= 0 || s.hitSet.includes(p)) continue;
            if (U.dist(s.x, s.y, p.x, p.y) > p.r + (s.small ? 5 : 7)) continue;
            if (p.ep === s.ep) {
              s.hitSet.push(p); S.hits++;
              p.hp -= s.dmg; p.flash = 0.12;
              gainAffinity(s.ep);
              api.burst(s.x, s.y, epCol(c, s.ep), 5, 90, 0.4, 2);
              if (p.hp <= 0) kill(p, false); else api.sfx("hit");
              if (s.pierce > 0) s.pierce--; else { s.dead = true; break; }
            } else {
              S.mism++; S.streakEp = -1; S.streakN = 0;
              s.bounced = 0.001; s.vy = Math.abs(s.vy) * 0.35; s.vx = U.rnd(-160, 160);
              api.ring(s.x, s.y, c.faint, 16, 0.3); api.sfx("tick");
              if (!S.toldMis) { S.toldMis = true; api.toast(`No fit: that epitope needs a different paratope (keys 1–${pool()})`, "warn"); }
              break;
            }
          }
        }
        S.paths = S.paths.filter((p) => p.hp > 0);
        S.shots = S.shots.filter((s) => !s.dead && s.y > -30 && s.y < H + 20 && s.x > -30 && s.x < W + 30 && s.bounced < 0.5);

        // ---- complement drops ----
        for (const d of S.drops) {
          d.t += dt; d.y += 75 * dt; d.x += Math.sin(d.t * 2.5) * 30 * dt;
          if (d.y > PY - 30 && Math.abs(d.x - S.px) < 44) { d.dead = true; complement(); }
          else if (d.y > LEAK_Y) d.dead = true;
        }
        S.drops = S.drops.filter((d) => !d.dead);

        // ---- end conditions ----
        if (S.health <= 0) {
          S.health = 0; S.phase = "dead"; hud();
          const acc = S.fired ? Math.round((100 * S.hits) / Math.max(S.hits + S.mism, 1)) : 0;
          const bestL = Math.max(...S.xp.map(lvlOf));
          api.sfx("over");
          api.over({ title: "Infection overwhelms", kicker: `Wave ${S.wave} · ${S.cls}`, lines: [
            `${S.kills} pathogens neutralized, best combo ×${S.bestCombo}`,
            `${S.wave - 1} wave${S.wave === 2 ? "" : "s"} cleared, ${S.drifts} antigenic drift${S.drifts === 1 ? "" : "s"} survived`,
            `Binding accuracy ${acc}%, top affinity level ${bestL}`,
            S.complement ? `Complement called in ${S.complement} time${S.complement === 1 ? "" : "s"}` : "No complement cascades this run"] });
          return;
        }
        if (S.toSpawn <= 0 && S.paths.length === 0) endWave();
        if (Math.floor(S.phaseT * 2) !== Math.floor((S.phaseT - dt) * 2)) hud();
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

        // vessel lumen: drifting red cells and plasma streaks
        for (let i = 0; i < 9; i++) {
          const y = ((i * 97 + t * (14 + i * 2)) % 680) - 40, x = (i * 173 + Math.sin(t * 0.3 + i) * 20) % W;
          ctx.save(); ctx.translate(x, y); ctx.rotate(i + t * 0.1);
          ctx.fillStyle = U.alpha(c.bad, c.dark ? 0.07 : 0.06);
          ctx.beginPath(); ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = U.alpha(c.bad, c.dark ? 0.05 : 0.04);
          ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = c.line; ctx.lineWidth = 6; // vessel walls
        for (const side of [0, 1]) {
          ctx.beginPath();
          for (let y = 0; y <= TISSUE_Y; y += 20) { const x = side ? W - 8 - Math.sin(y / 60 + t * 0.4) * 4 : 8 + Math.sin(y / 60 + t * 0.4) * 4; if (y) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
          ctx.stroke();
        }

        // tissue at the bottom
        const hf = Math.max(0, S.health) / 100;
        const tcol = hf < 0.35 ? c.bad : hf < 0.65 ? c.warn : c.good;
        ctx.fillStyle = U.alpha(tcol, c.dark ? 0.1 : 0.08); ctx.fillRect(0, TISSUE_Y, W, H - TISSUE_Y);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = U.alpha(tcol, c.dark ? 0.2 : 0.16); ctx.strokeStyle = U.alpha(tcol, 0.5); ctx.lineWidth = 1.2;
          U.roundRect(ctx, i * 40 + 2, TISSUE_Y + 4, 36, 30, 9); ctx.fill(); ctx.stroke();
          ctx.fillStyle = U.alpha(tcol, 0.45); ctx.beginPath(); ctx.arc(i * 40 + 20, TISSUE_Y + 19, 4, 0, 6.283); ctx.fill();
        }
        ctx.setLineDash([6, 8]); ctx.strokeStyle = U.alpha(c.bad, 0.35); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, LEAK_Y); ctx.lineTo(W, LEAK_Y); ctx.stroke(); ctx.setLineDash([]);
        // tissue health bar
        ctx.fillStyle = U.alpha(c.panel, 0.85); U.roundRect(ctx, 740, 574, 200, 18, 9); ctx.fill();
        ctx.fillStyle = tcol; U.roundRect(ctx, 744, 578, Math.max(10, 192 * hf), 10, 5); ctx.fill();
        U.text(ctx, "TISSUE", 732, 583, `700 10px ${U.MONO}`, c.ink, "right");

        // pathogens
        for (const p of S.paths) (p.kind === "bac" ? drawBacterium : drawVirus)(ctx, c, p, t);

        // complement drops
        for (const d of S.drops) {
          const pulse = 0.5 + 0.5 * Math.sin(d.t * 8);
          ctx.fillStyle = U.alpha(c.accent2, 0.25 + 0.2 * pulse); ctx.strokeStyle = c.accent2; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(d.x, d.y, 14 + pulse * 2, 0, 6.283); ctx.fill(); ctx.stroke();
          U.text(ctx, "C3", d.x, d.y + 1, `800 11px ${U.MONO}`, c.ink);
        }

        // antibodies in flight
        for (const s of S.shots) {
          ctx.save();
          ctx.globalAlpha = s.bounced ? Math.max(0, 1 - s.bounced * 2) : 1;
          const a = Math.atan2(s.vx, -s.vy) + (s.bounced ? s.bounced * 20 : 0);
          const col = epCol(c, s.ep);
          drawY(ctx, s.x, s.y, s.small ? 7 : 9, s.bounced ? c.faint : c.p[2], a, s.small ? 2.2 : 3);
          if (!s.small || !s.bounced) { shapePath(ctx, s.ep, s.x + Math.sin(a) * (s.small ? -6 : -8), s.y - Math.cos(a) * (s.small ? 6 : 8), s.small ? 3 : 4); ctx.fillStyle = col; ctx.fill(); }
          if (s.hom > 1 && !s.bounced) { ctx.strokeStyle = U.alpha(col, 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04); ctx.stroke(); }
          ctx.restore();
        }

        // the plasma cell
        drawPlasmaCell(ctx, c, S.px, PY, S.sel, S.cls, t);

        // paratope selector with affinity pips
        for (let i = 0; i < pool(); i++) {
          const x = 24 + i * 62, y = 16, on = i === S.sel, L = lvlOf(S.xp[i]);
          ctx.fillStyle = U.alpha(c.panel, 0.88); ctx.strokeStyle = on ? epCol(c, i) : c.line; ctx.lineWidth = on ? 2.5 : 1;
          U.roundRect(ctx, x, y, 54, 58, 10); ctx.fill(); ctx.stroke();
          drawShape(ctx, c, i, x + 27, y + 22, 11, false);
          U.text(ctx, String(i + 1), x + 7, y + 9, `700 10px ${U.MONO}`, c.faint, "left");
          if (S.memory[i]) U.text(ctx, "M", x + 47, y + 9, `800 9px ${U.MONO}`, c.accent, "right");
          for (let k = 0; k < 3; k++) {
            ctx.fillStyle = k < L ? epCol(c, i) : U.alpha(c.ink, 0.12);
            U.roundRect(ctx, x + 8 + k * 13.5, y + 44, 11, 6, 3); ctx.fill();
          }
          if (S.active.includes(i) && S.phase === "wave") { ctx.fillStyle = c.bad; ctx.beginPath(); ctx.arc(x + 47, y + 50, 2.5, 0, 6.283); ctx.fill(); }
        }
        U.text(ctx, "PARATOPE · AFFINITY", 24, 86, `600 9px ${U.MONO}`, c.faint, "left");
        U.text(ctx, `COMBO ×${S.combo}`, 936, 30, `700 12px ${U.MONO}`, S.combo >= 10 ? c.accent : c.faint, "right");
        if (S.streakN >= 2) U.text(ctx, `same-epitope streak ${S.streakN}`, 936, 48, `600 10px ${U.MONO}`, epCol(c, S.streakEp), "right");

        // wave banner and hint
        if (S.phase === "wave" && S.phaseT < 2.2) {
          ctx.save(); ctx.globalAlpha = Math.min(1, (2.2 - S.phaseT) * 1.5);
          U.text(ctx, S.banner, 480, 220, `800 44px ${U.SANS}`, c.ink);
          U.text(ctx, `Epitopes: ${S.active.map((i) => EP[i].glyph).join(" ")}`, 480, 262, `600 16px ${U.MONO}`, c.dim);
          ctx.restore();
        }
        if (S.hintT > 0 && S.wave === 1) {
          ctx.save(); ctx.globalAlpha = Math.min(1, S.hintT);
          ctx.fillStyle = U.alpha(c.panel, 0.9); U.roundRect(ctx, 250, 300, 460, 76, 14); ctx.fill();
          ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
          U.text(ctx, "← → or mouse to move · Space or click to fire", 480, 324, `600 14px ${U.SANS}`, c.ink);
          U.text(ctx, "Keys 1–4 (or Q / E) pick the paratope shape that fits the epitope", 480, 350, `500 13px ${U.SANS}`, c.dim);
          ctx.restore();
        }

        // complement flash
        if (S.flash > 0) { ctx.fillStyle = U.alpha(c.accent2, S.flash * 0.35); ctx.fillRect(0, 0, W, H); }

        // class switching screen
        if (S.phase === "switch") {
          const k = U.ease(S.phaseT / 0.4);
          ctx.fillStyle = U.alpha(c.bg, 0.72 * k); ctx.fillRect(0, 0, W, H);
          U.text(ctx, `Wave ${S.wave} cleared`, 480, 120, `800 34px ${U.SANS}`, c.ink);
          U.text(ctx, "Germinal center: choose a class switch for the next wave", 480, 160, `500 16px ${U.SANS}`, c.dim);
          CLS_ORDER.forEach((name, i) => {
            const cl = CLS[name], x = 270 + i * 210 - 95, y = 210 + (1 - k) * 40, on = i === S.choice, cur = name === S.cls;
            ctx.fillStyle = c.panel; ctx.strokeStyle = on ? c.p[2] : c.line; ctx.lineWidth = on ? 2.5 : 1;
            U.roundRect(ctx, x, y - (on ? 6 : 0), 190, 200, 16); ctx.fill(); ctx.stroke();
            const yy = y - (on ? 6 : 0);
            drawClassIcon(ctx, c, name, x + 95, yy + 52, c.p[2]);
            U.text(ctx, cl.name, x + 95, yy + 100, `800 22px ${U.SANS}`, c.ink);
            U.text(ctx, cl.role, x + 95, yy + 126, `500 13px ${U.SANS}`, c.dim);
            U.text(ctx, cl.effect, x + 95, yy + 148, `600 12px ${U.MONO}`, c.p[2]);
            U.text(ctx, `${i + 1}${cur ? "  · current" : ""}`, x + 95, yy + 182, `600 11px ${U.MONO}`, c.faint);
          });
          U.text(ctx, "1 2 3 or ← → and Space · click a card", 480, 450, `600 12px ${U.MONO}`, c.faint);
          U.text(ctx, "Memory B cells keep part of the affinity you earned", 480, 474, `500 13px ${U.SANS}`, c.accent);
        }
      },
    };
  }

  /* ---------------- attract-mode preview ---------------- */
  function preview(ctx, t, w, h, c) {
    const cellX = (tt) => 160 + Math.sin(tt * 0.9) * 100;
    // pathogens drifting down
    for (let i = 0; i < 4; i++) {
      const ep = i % 4, x = 50 + i * 75 + Math.sin(t * 0.8 + i * 2) * 14, y = ((t * 14 + i * 27) % 90) + 8;
      if (i % 2) {
        ctx.fillStyle = U.alpha(c.dim, 0.3); U.roundRect(ctx, x - 16, y - 7, 32, 14, 7); ctx.fill();
      } else {
        ctx.strokeStyle = U.alpha(c.dim, 0.6); ctx.lineWidth = 1.2;
        for (let k = 0; k < 7; k++) { const a = k * 0.9 + t; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.stroke(); }
        ctx.fillStyle = U.alpha(c.dim, 0.3); ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.283); ctx.fill();
      }
      shapePath(ctx, ep, x, y, 6); ctx.fillStyle = c.p[EP[ep].col]; ctx.fill();
    }
    // antibodies rising
    for (let k = 0; k < 5; k++) {
      const ph = (t * 1.3 + k / 5) % 1, x = cellX(t - ph * 0.8), y = 112 - ph * 108;
      ctx.globalAlpha = 1 - ph * 0.6;
      drawY(ctx, x, y, 6, c.p[2], 0, 2.2);
      shapePath(ctx, (Math.floor(t * 1.3 + k / 5) + k) % 4, x, y - 6, 2.6); ctx.fillStyle = c.p[EP[(Math.floor(t * 1.3 + k / 5) + k) % 4].col]; ctx.fill();
    }
    ctx.globalAlpha = 1;
    const cx = cellX(t);
    ctx.fillStyle = U.alpha(c.p[2], 0.3); ctx.strokeStyle = c.p[2]; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, 128, 22, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.alpha(c.p[2], 0.6); ctx.beginPath(); ctx.arc(cx - 8, 130, 7, 0, 6.283); ctx.fill();
    drawY(ctx, cx, 108, 8, c.p[2], 0, 2.5);
  }

  BA.register({
    id: "antibody", title: "Antibody Lock", hue: "#b18cff",
    tagline: "Match each paratope to its epitope and out-evolve drifting pathogens.",
    kicker: "Adaptive immunity · shooter",
    controls: [
      ["← → A D", "move the plasma cell (or follow the mouse)"],
      ["Space Click", "fire antibodies (hold for auto-fire)"],
      ["1 2 3 4 5", "pick the paratope shape"],
      ["Q E ↑ ↓", "cycle the paratope"],
      ["1 2 3", "between waves: pick IgM, IgG or IgA"],
      ["P", "pause"],
    ],
    modes: [
      { id: "infection", label: "Infection", note: "Bacteria and viruses. Bacteria divide if you leave them alone; drift begins in later waves." },
      { id: "flu", label: "Flu season", note: "Viruses only, fewer epitopes at a time, but antigenic drift strikes every wave and mid-wave." },
    ],
    howto: `<p>Pathogens drift down toward the tissue. Each one shows an <b>epitope</b> shape. Your antibodies only bind when their <b>paratope</b> matches it: pick the shape with <b>1–5</b> (or Q / E) and fire. A mismatch bounces off harmlessly.</p>
      <p>Hitting the same epitope again and again raises your <b>affinity</b> for it (three pips): faster shots, then one-shot kills with homing. Watch for <b>antigenic drift</b>, when pathogens change their shape. Between waves, pick a <b>class switch</b>: IgM, IgG or IgA. Catch a falling <b>C3</b> to trigger complement and clear the screen.</p>
      <p>Every pathogen that reaches the tissue costs health. When the tissue bar runs out, the infection wins.</p>`,
    biology: `<p><b>Lock and key, roughly.</b> An antibody's tips (the paratope) bind one particular patch on an antigen (the epitope). Binding depends on a close fit in shape plus matching charges, hydrogen bonds and hydrophobic contacts, so an antibody against one epitope usually ignores the others. The game reduces this to matching shapes.</p>
      <p><b>Clonal selection and affinity maturation.</b> Each B cell carries one antibody specificity. Antigen picks out the B cells that bind, and those divide. In germinal centers, somatic hypermutation adds random changes to the antibody genes, and cells whose antibodies bind better are selected to survive, so affinity rises over the course of a response.</p>
      <p><b>Class switching.</b> IgM is made first and forms a pentamer with many binding sites, good at grabbing antigen and activating complement. Switching to IgG, IgA or IgE keeps the same variable region but changes the constant region and its job: IgG dominates in blood and tissues, IgA is secreted at mucosal surfaces, and IgE drives responses to parasites and allergies.</p>
      <p><b>Memory and drift.</b> After an infection most effector cells die, but memory B cells persist and respond faster and better the next time. Influenza escapes this through antigenic drift: point mutations gradually change the epitopes on its surface proteins, so older antibodies bind less well. Many bacteria and parasites can also vary their surface antigens.</p>
      <p><b>Simplified here:</b> antibodies are secreted by many plasma cells at once, not fired by one cell. They neutralize by blocking and tagging pathogens for phagocytes and complement rather than by destroying them on contact. Complement is a cascade of blood proteins that can coat microbes and assemble membrane attack complexes that punch holes in some of them; bacteria divide by binary fission.</p>`,
    preview,
    create,
  });
})();
