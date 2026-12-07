/* Run & Tumble: steer a bacterium up attractant gradients using only runs and random tumbles. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  const WW = 2600, WH = 1800;          // world size; the camera follows the cell
  const RUN_SPEED = 170, TUMBLE_T = 0.3, CELL_R = 11;
  const HIST_N = 75, HIST_DT = 1 / 30; // 2.5 s of receptor history
  const TAU = Math.PI * 2;
  const KINDS = [
    { name: "aspartate", short: "Asp", col: (c) => c.good },
    { name: "serine", short: "Ser", col: (c) => c.p[4] },
  ];
  const REPELS = ["phenol", "acid", "Ni²⁺"];

  function gauss() { // standard normal, Box-Muller
    const u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  function create(api) {
    const adapted = api.mode === "adapted";
    const S = {
      level: 1, energy: 100, eaten: 0, combo: 0, bestCombo: 0, lastEat: -99, time: 0, secAcc: 0,
      runs: 0, tumbles: 0, dead: false, deadT: 0, reason: "",
      cell: { x: WW / 2, y: WH / 2, h: U.rnd(TAU), vis: 0, state: "tumble", tT: 0, from: 0, to: 0, spin: 0 },
      cam: { x: WW / 2 - 480, y: WH / 2 - 300 },
      sources: [], bits: [], repels: [], amoebas: [], ciliates: [],
      hist: [], histAcc: 0, sig: 0, trend: 0, repToastT: 0, wallT: 0, hint: 0,
    };
    S.cell.vis = S.cell.h;

    const drain = () => Math.min(7, 2.0 + 0.4 * (S.level - 1));
    const sigmaFor = () => Math.max(140, 270 - 18 * (S.level - 1));
    const nSources = () => (S.level >= 5 ? 2 : 3);
    const nRepels = () => Math.min(10, 2 + S.level);

    /* ---------- the chemical field ---------- */
    function amp(s) { return s.str * s.fade * (0.35 + 0.65 * s.left / s.total); }
    function attract(x, y) {
      let v = 0;
      for (const s of S.sources) { const d2 = (x - s.x) ** 2 + (y - s.y) ** 2; v += amp(s) * Math.exp(-d2 / (2 * s.sig * s.sig)); }
      return v;
    }
    function repel(x, y) {
      let v = 0;
      for (const r of S.repels) { const sg = r.r * 0.75, d2 = (x - r.x) ** 2 + (y - r.y) ** 2; v += r.fade * Math.exp(-d2 / (2 * sg * sg)); }
      return v;
    }
    const signal = (x, y) => Math.max(0, attract(x, y) - 0.6 * repel(x, y));

    function farSpot(minD, pad = 140) {
      let x = 0, y = 0;
      for (let i = 0; i < 40; i++) {
        x = U.rnd(pad, WW - pad); y = U.rnd(pad, WH - pad);
        if (U.dist(x, y, S.cell.x, S.cell.y) >= minD) break;
      }
      return { x, y };
    }
    function addSource(near) {
      const p = near || farSpot(520);
      const total = Math.max(14, 26 - S.level * 1.5) | 0;
      const k = U.rint(0, 1);
      S.sources.push({ x: p.x, y: p.y, kind: k, sig: sigmaFor() * U.rnd(0.85, 1.15), str: U.rnd(0.8, 1) * Math.max(0.55, 1 - 0.05 * (S.level - 1)),
        total, left: total, fade: 0, dying: false, shedT: 0, ph: U.rnd(TAU) });
    }
    function addRepel() {
      const p = farSpot(340, 100);
      S.repels.push({ x: p.x, y: p.y, r: U.rnd(80, 130) + S.level * 3, name: U.pick(REPELS), fade: 0, ph: U.rnd(TAU) });
    }
    function addAmoeba() {
      const p = farSpot(820, 80);
      S.amoebas.push({ x: p.x, y: p.y, vx: 0, vy: 0, r: 34, ph: U.rnd(TAU), fade: 0, chase: 0, rest: 0 });
    }
    function addCiliate() {
      const p = farSpot(700, 80);
      S.ciliates.push({ x: p.x, y: p.y, a: U.rnd(TAU), st: "cruise", t: U.rnd(2, 4), tx: 0, ty: 0, fade: 0, ph: U.rnd(TAU) });
    }
    function syncThreats() {
      while (S.repels.length < nRepels()) addRepel();
      const wantA = S.level >= 2 ? Math.min(3, 1 + Math.floor((S.level - 2) / 2)) : 0;
      const wantC = S.level >= 3 ? Math.min(2, 1 + Math.floor((S.level - 3) / 3)) : 0;
      while (S.amoebas.length < wantA) addAmoeba();
      while (S.ciliates.length < wantC) addCiliate();
    }

    // opening layout: one plume a short swim away so the first climb is learnable
    {
      const a = U.rnd(TAU);
      addSource({ x: U.clamp(WW / 2 + Math.cos(a) * 380, 200, WW - 200), y: U.clamp(WH / 2 + Math.sin(a) * 380, 200, WH - 200) });
      S.sources[0].fade = 1;
      while (S.sources.length < nSources()) { addSource(); S.sources[S.sources.length - 1].fade = 1; }
      syncThreats();
      for (const r of S.repels) r.fade = 1;
    }

    function hud() {
      api.hud({ Level: S.level, Energy: `${Math.max(0, Math.round(S.energy))}%`, Combo: S.combo > 1 ? `×${S.combo}` : "–" });
    }
    hud();

    function startTumble() {
      const cl = S.cell;
      cl.state = "tumble"; cl.tT = 0; cl.from = cl.vis;
      const nh = U.rnd(TAU); // truly random: the player cannot choose it
      cl.to = cl.from + angDiff(cl.from, nh) + (Math.random() < 0.5 ? -1 : 1) * TAU * U.rnd(0.6, 1.2);
      cl.h = nh; S.tumbles++;
    }

    function die(reason) {
      if (S.dead) return;
      S.dead = true; S.reason = reason; S.deadT = 0;
      const sx = S.cell.x - S.cam.x, sy = S.cell.y - S.cam.y, c = api.c;
      api.burst(sx, sy, reason === "Starved" ? c.faint : c.bad, 30, 200);
      api.ring(sx, sy, c.bad, 60);
      api.sfx("bad"); api.shake();
      const m = Math.floor(S.time / 60), s = Math.floor(S.time % 60);
      api.over({
        title: reason, kicker: `Level ${S.level}`,
        lines: [
          reason === "Starved" ? "Energy ran out before the next meal" : "A predator caught your bacterium",
          `Survived ${m}:${String(s).padStart(2, "0")}`,
          `${S.eaten} nutrients eaten, best combo ×${S.bestCombo}`,
          `${S.runs} runs and ${S.tumbles} tumbles`,
        ],
      });
    }

    function levelUp() {
      S.level++;
      api.sfx("level"); api.add(100 * (S.level - 1));
      const msg = S.level === 2 ? "Level 2: an amoeba is hunting you" : S.level === 3 ? "Level 3: a ciliate sweeps the field" : `Level ${S.level}: plumes shrink, repellents spread`;
      api.toast(msg, S.level <= 3 ? "warn" : "good");
      syncThreats();
      hud();
    }

    function eat(b) {
      const c = api.c;
      const sx = b.x - S.cam.x, sy = b.y - S.cam.y;
      S.combo = S.time - S.lastEat < 2.5 ? S.combo + 1 : 1;
      S.lastEat = S.time; S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.eaten++;
      const pts = 10 + 3 * Math.min(S.combo - 1, 15);
      api.add(pts);
      S.energy = Math.min(100, S.energy + Math.max(5, 8 - 0.3 * (S.level - 1)));
      api.burst(sx, sy, KINDS[b.kind].col(c), 8, 90, 0.45, 2.2);
      api.float(sx, sy - 16, S.combo > 2 ? `+${pts} ×${S.combo}` : `+${pts}`, S.combo > 2 ? c.accent2 : c.good, S.combo > 4 ? 18 : 14);
      api.sfx(S.combo > 4 ? "good" : "pop");
      if (S.combo > 0 && S.combo % 8 === 0) api.ring(sx, sy, c.accent2, 50);
      if (S.eaten >= cumNeed()) levelUp();
      hud();
    }
    function cumNeed() { let n = 0; for (let l = 1; l <= S.level; l++) n += 8 + 4 * l; return n; }

    function updateCell(dt, input) {
      const cl = S.cell;
      const hold = input.down(" ") || input.down("arrowup") || input.down("w") || input.mouse.down;
      if (cl.state === "run") {
        if (!hold) startTumble();
        else {
          cl.x += Math.cos(cl.h) * RUN_SPEED * dt; cl.y += Math.sin(cl.h) * RUN_SPEED * dt;
          cl.vis = cl.h;
          if (cl.x < 30 || cl.x > WW - 30 || cl.y < 30 || cl.y > WH - 30) { // bumped the edge of the field
            cl.x = U.clamp(cl.x, 30, WW - 30); cl.y = U.clamp(cl.y, 30, WH - 30);
            startTumble();
            if (S.wallT <= 0) { api.toast("Edge of the field: the cell tumbles", ""); S.wallT = 12; }
          }
        }
      } else { // tumbling: motor turning clockwise, flagella splayed, the cell reorients in place
        cl.tT += dt;
        cl.vis = U.lerp(cl.from, cl.to, U.ease(cl.tT / TUMBLE_T));
        cl.x += gauss() * 14 * dt; cl.y += gauss() * 14 * dt; // a little jiggle
        cl.x = U.clamp(cl.x, 30, WW - 30); cl.y = U.clamp(cl.y, 30, WH - 30);
        if (cl.tT >= TUMBLE_T) {
          cl.vis = cl.h;
          if (hold) { cl.state = "run"; S.runs++; api.sfx("tick"); }
          else startTumble(); // keep tumbling while the button is up
        }
      }
    }

    function updateField(dt) {
      const c = api.c;
      // sources: fade in, shed nutrient particles, deplete, fade out, get replaced
      for (const s of S.sources) {
        if (s.dying) s.fade -= dt / 2;
        else if (s.fade < 1) s.fade = Math.min(1, s.fade + dt / 2);
        s.shedT -= dt;
        const mine = S.bits.reduce((n, b) => n + (b.src === s ? 1 : 0), 0);
        if (!s.dying && s.shedT <= 0 && s.left > 0 && mine < 7) {
          s.shedT = U.rnd(0.35, 0.8);
          const r = Math.abs(gauss()) * s.sig * 0.55, a = U.rnd(TAU);
          S.bits.push({ x: U.clamp(s.x + Math.cos(a) * r, 20, WW - 20), y: U.clamp(s.y + Math.sin(a) * r, 20, WH - 20), kind: s.kind, src: s, life: U.rnd(14, 22), age: 0, ph: U.rnd(TAU) });
          s.left--;
        }
        if (!s.dying && s.left <= 0 && mine === 0) s.dying = true;
      }
      S.sources = S.sources.filter((s) => !(s.dying && s.fade <= 0));
      while (S.sources.filter((s) => !s.dying).length < nSources()) addSource();
      for (const r of S.repels) r.fade = Math.min(1, r.fade + dt / 2);

      // nutrient particles drift by Brownian motion and get eaten on contact
      const cl = S.cell;
      for (const b of S.bits) {
        b.x += gauss() * 10 * dt; b.y += gauss() * 10 * dt; b.life -= dt; b.age += dt;
        if (!S.dead && (b.x - cl.x) ** 2 + (b.y - cl.y) ** 2 < (CELL_R + 9) ** 2) { b.life = -1; b.eaten = true; eat(b); }
      }
      S.bits = S.bits.filter((b) => b.life > 0);
      void c;
    }

    function updatePredators(dt) {
      const cl = S.cell, lv = S.level;
      for (const a of S.amoebas) {
        a.fade = Math.min(1, a.fade + dt);
        a.ph += dt;
        const d = U.dist(a.x, a.y, cl.x, cl.y) || 1;
        const sp = Math.min(100, 52 + 7 * (lv - 2));
        let tx, ty;
        a.rest -= dt;
        if (d < 620 && a.rest <= 0) { tx = (cl.x - a.x) / d; ty = (cl.y - a.y) / d; a.chase += dt; } // it chemotaxes toward you
        else { tx = Math.cos(a.ph * 0.3) * 0.4; ty = Math.sin(a.ph * 0.23) * 0.4; if (a.rest <= 0) a.chase = 0; }
        if (a.chase > 9) { a.chase = 0; a.rest = 3.5; } // gives up for a moment
        a.vx = U.lerp(a.vx, tx * sp, Math.min(1, dt * 0.9)); a.vy = U.lerp(a.vy, ty * sp, Math.min(1, dt * 0.9));
        a.x = U.clamp(a.x + a.vx * dt, 40, WW - 40); a.y = U.clamp(a.y + a.vy * dt, 40, WH - 40);
        if (!S.dead && a.fade >= 1 && d < a.r * 0.8 + CELL_R) die("Engulfed");
      }
      for (const q of S.ciliates) {
        q.fade = Math.min(1, q.fade + dt);
        q.ph += dt; q.t -= dt;
        const d = U.dist(q.x, q.y, cl.x, cl.y);
        if (q.st === "cruise") {
          const want = d < 900 ? Math.atan2(cl.y - q.y, cl.x - q.x) : q.a + Math.sin(q.ph) * 0.5;
          q.a += U.clamp(angDiff(q.a, want), -1.2 * dt, 1.2 * dt);
          q.x += Math.cos(q.a) * 55 * dt; q.y += Math.sin(q.a) * 55 * dt;
          if (q.t <= 0 && d < 560) { q.st = "aim"; q.t = Math.max(0.6, 1.0 - 0.04 * (lv - 3)); q.tx = cl.x; q.ty = cl.y; }
          else if (q.t <= 0) q.t = 1;
        } else if (q.st === "aim") {
          const want = Math.atan2(q.ty - q.y, q.tx - q.x);
          q.a += U.clamp(angDiff(q.a, want), -6 * dt, 6 * dt);
          if (q.t <= 0) { q.st = "dash"; q.t = 1.6; }
        } else {
          const sp = 300 + 12 * (lv - 3);
          q.x += Math.cos(q.a) * sp * dt; q.y += Math.sin(q.a) * sp * dt;
          if (q.t <= 0) { q.st = "cruise"; q.t = U.rnd(2.2, 3.6); }
        }
        if (q.x < 50 || q.x > WW - 50 || q.y < 50 || q.y > WH - 50) {
          q.x = U.clamp(q.x, 50, WW - 50); q.y = U.clamp(q.y, 50, WH - 50);
          if (q.st === "dash") { q.st = "cruise"; q.t = 2.5; }
          q.a += Math.PI * 0.7;
        }
        // contact: is the cell inside the ciliate's oval body?
        const dx = cl.x - q.x, dy = cl.y - q.y, ca = Math.cos(-q.a), sa = Math.sin(-q.a);
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        if (!S.dead && q.fade >= 1 && (lx / (40 + CELL_R)) ** 2 + (ly / (18 + CELL_R)) ** 2 < 1) die("Engulfed");
      }
    }

    return {
      update(dt, input) {
        const c = api.c, cl = S.cell;
        S.hint += dt;
        if (S.dead) { // keep the world drifting behind the game-over card
          S.deadT += dt;
          updateField(dt); updatePredators(dt);
          return;
        }
        S.time += dt; S.wallT -= dt; S.repToastT -= dt;
        updateCell(dt, input);
        updateField(dt);
        updatePredators(dt);
        if (S.dead) return;

        // receptors: sample the local concentration and compare it with the recent past
        const here = signal(cl.x, cl.y);
        S.histAcc += dt;
        while (S.histAcc >= HIST_DT) {
          S.histAcc -= HIST_DT;
          S.hist.push(here * (1 + gauss() * 0.01));
          if (S.hist.length > HIST_N) S.hist.shift();
        }
        S.sig = here;
        const past = S.hist.length > 30 ? S.hist[S.hist.length - 31] : here;
        S.trend = U.lerp(S.trend, (here - past) / (past + 0.03), Math.min(1, dt * 6));

        // energy budget
        const att = attract(cl.x, cl.y), rep = repel(cl.x, cl.y);
        S.energy += (1.2 * Math.min(1, att) - drain()) * dt;
        if (rep > 0.25) {
          S.energy -= 11 * rep * dt;
          if (S.repToastT <= 0) { api.toast("Repellent! Energy draining: run on", "bad"); api.sfx("bad"); S.repToastT = 8; }
        }
        S.energy = Math.min(100, S.energy);
        if (S.combo > 0 && S.time - S.lastEat > 2.5) { S.combo = 0; hud(); }

        // a point per second survived, scaled by level
        S.secAcc += dt;
        if (S.secAcc >= 1) {
          S.secAcc -= 1; api.add(S.level); hud();
          if (S.energy < 20) api.sfx("tick");
        }
        if (S.energy <= 0) { S.energy = 0; hud(); die("Starved"); return; }

        // camera
        const tx = U.clamp(cl.x - 480, 0, WW - 960), ty = U.clamp(cl.y - 300, 0, WH - 600);
        const k = Math.min(1, dt * 4);
        S.cam.x = U.lerp(S.cam.x, tx, k); S.cam.y = U.lerp(S.cam.y, ty, k);
        void c;
      },

      draw(ctx) {
        const c = api.c, cam = S.cam, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);

        // world-anchored dot grid so motion reads even in empty water
        ctx.fillStyle = c.line;
        const gs = 64, ox = -(cam.x % gs), oy = -(cam.y % gs);
        for (let x = ox; x < 960; x += gs) for (let y = oy; y < 600; y += gs) ctx.fillRect(x - 1, y - 1, 2, 2);
        // field edge
        ctx.strokeStyle = U.alpha(c.ink, 0.25); ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.strokeRect(-cam.x + 2, -cam.y + 2, WW - 4, WH - 4); ctx.setLineDash([]);

        const vis = (x, y, m) => x > cam.x - m && x < cam.x + 960 + m && y > cam.y - m && y < cam.y + 600 + m;

        // attractant plumes (heat-map haze), hidden in Adapted mode
        if (!adapted) {
          for (const s of S.sources) {
            const R = s.sig * 2.6;
            if (!vis(s.x, s.y, R)) continue;
            const a = amp(s), col = KINDS[s.kind].col(c), sx = s.x - cam.x, sy = s.y - cam.y;
            const k = c.dark ? 1 : 0.8;
            const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
            rg.addColorStop(0, U.alpha(col, 0.42 * a * k)); rg.addColorStop(0.25, U.alpha(col, 0.26 * a * k));
            rg.addColorStop(0.55, U.alpha(col, 0.09 * a * k)); rg.addColorStop(1, U.alpha(col, 0));
            ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
            ctx.strokeStyle = U.alpha(col, 0.5 * s.fade); ctx.lineWidth = 2;
            const pr = 9 + Math.sin(t * 3 + s.ph) * 2;
            ctx.beginPath(); ctx.arc(sx, sy, pr, 0, TAU); ctx.stroke();
            U.text(ctx, `${KINDS[s.kind].name} ${Math.round(100 * s.left / s.total)}%`, sx, sy + 24, `600 10px ${U.MONO}`, U.alpha(col, 0.8 * s.fade));
          }
        }

        // repellent patches
        for (const r of S.repels) {
          if (!vis(r.x, r.y, r.r * 1.6)) continue;
          const sx = r.x - cam.x, sy = r.y - cam.y, R = r.r * 1.5;
          const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
          const al = (adapted ? 0.6 : 1) * r.fade;
          rg.addColorStop(0, U.alpha(c.bad, 0.3 * al)); rg.addColorStop(0.6, U.alpha(c.bad, 0.12 * al)); rg.addColorStop(1, U.alpha(c.bad, 0));
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
          ctx.strokeStyle = U.alpha(c.bad, 0.35 * al); ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
          ctx.beginPath(); ctx.arc(sx, sy, r.r * (0.95 + 0.04 * Math.sin(t * 2 + r.ph)), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          U.text(ctx, r.name, sx, sy, `600 11px ${U.MONO}`, U.alpha(c.bad, 0.75 * al));
        }

        // nutrient particles (in Adapted mode you only notice them up close)
        for (const b of S.bits) {
          if (!vis(b.x, b.y, 10)) continue;
          const sx = b.x - cam.x, sy = b.y - cam.y;
          let al = Math.min(1, b.life / 1.5, b.age * 3 + 0.1);
          if (adapted) al *= U.clamp(1 - (U.dist(b.x, b.y, S.cell.x, S.cell.y) - 110) / 90, 0, 1);
          if (al <= 0.01) continue;
          const col = KINDS[b.kind].col(c);
          ctx.globalAlpha = al * 0.3; ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(sx, sy, 7 + Math.sin(t * 4 + b.ph), 0, TAU); ctx.fill();
          ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;

        // predators
        for (const a of S.amoebas) { if (vis(a.x, a.y, 60)) drawAmoeba(ctx, c, a.x - cam.x, a.y - cam.y, a.r, t + a.ph, a.fade); }
        for (const q of S.ciliates) {
          if (q.st === "aim") { // telegraph the sweep
            const sx = q.x - cam.x, sy = q.y - cam.y, L = 300 * 1.6 + 12 * (S.level - 3) * 1.6;
            ctx.strokeStyle = U.alpha(c.bad, 0.35 + 0.3 * Math.sin(t * 20)); ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(q.a) * L, sy + Math.sin(q.a) * L); ctx.stroke(); ctx.setLineDash([]);
          }
          if (vis(q.x, q.y, 70)) drawCiliate(ctx, c, q.x - cam.x, q.y - cam.y, q.a, t + q.ph, q.fade, q.st === "dash");
        }

        // the bacterium
        const cl = S.cell;
        if (!S.dead) drawCell(ctx, c, cl.x - cam.x, cl.y - cam.y, cl.vis, cl.state === "run", t, 1);

        // off-screen predator arrows
        for (const p of [...S.amoebas, ...S.ciliates]) {
          const sx = p.x - cam.x, sy = p.y - cam.y;
          if (sx > -20 && sx < 980 && sy > -20 && sy < 620) continue;
          const d = U.dist(p.x, p.y, cl.x, cl.y); if (d > 1100) continue;
          const ax = U.clamp(sx, 24, 936), ay = U.clamp(sy, 24, 576), an = Math.atan2(sy - ay, sx - ax);
          ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.globalAlpha = U.clamp(1.4 - d / 900, 0.3, 1);
          ctx.fillStyle = c.bad; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -7); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
          ctx.restore();
        }

        drawPanel(ctx, c, t);
        drawMinimap(ctx, c);

        // opening hint
        if (S.hint < 9) {
          const al = Math.min(1, (9 - S.hint) / 1.2, S.hint * 2);
          ctx.globalAlpha = al;
          ctx.fillStyle = U.alpha(c.panel, 0.88); U.roundRect(ctx, 230, 34, 500, 64, 12); ctx.fill();
          ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
          U.text(ctx, "HOLD Space / ↑ / mouse to RUN · release to TUMBLE", 480, 56, `700 14px ${U.SANS}`, c.ink);
          U.text(ctx, adapted ? "No haze: keep running while the receptor signal rises" : "Tumbles pick a random heading. Keep running while the signal rises.", 480, 80, `500 12px ${U.SANS}`, c.dim);
          ctx.globalAlpha = 1;
        }
      },
    };

    /* ---------- HUD panel: energy, receptor signal, motor ---------- */
    function drawPanel(ctx, c, t) {
      const x = 16, y = 470, w = 270, h = 116;
      ctx.fillStyle = U.alpha(c.panel, 0.86); U.roundRect(ctx, x, y, w, h, 12); ctx.fill();
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
      // energy
      const e = U.clamp(S.energy / 100, 0, 1);
      U.text(ctx, "ENERGY", x + 12, y + 16, `600 10px ${U.MONO}`, c.faint, "left");
      ctx.fillStyle = c.line; U.roundRect(ctx, x + 70, y + 11, w - 82, 10, 5); ctx.fill();
      const ecol = e < 0.25 ? c.bad : e < 0.5 ? c.warn : c.good;
      if (e > 0) { ctx.fillStyle = (e < 0.25 && Math.sin(t * 12) > 0) ? U.alpha(ecol, 0.5) : ecol; U.roundRect(ctx, x + 70, y + 11, Math.max(10, (w - 82) * e), 10, 5); ctx.fill(); }
      // receptor sparkline
      U.text(ctx, "RECEPTOR SIGNAL · last 2.5 s", x + 12, y + 36, `600 10px ${U.MONO}`, c.faint, "left");
      const gx = x + 12, gy = y + 44, gw = 160, gh = 48;
      ctx.fillStyle = U.alpha(c.ink, 0.04); ctx.fillRect(gx, gy, gw, gh);
      const hs = S.hist;
      if (hs.length > 1) {
        let lo = Infinity, hi = -Infinity;
        for (const v of hs) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
        const span = Math.max(0.03, hi - lo), mid = (hi + lo) / 2;
        const yv = (v) => gy + gh / 2 - ((v - mid) / span) * (gh - 8);
        const col = S.trend > 0.04 ? c.good : S.trend < -0.04 ? c.bad : c.dim;
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
        hs.forEach((v, i) => { const px = gx + (i + HIST_N - hs.length) / (HIST_N - 1) * gw; i ? ctx.lineTo(px, yv(v)) : ctx.moveTo(px, yv(v)); });
        ctx.stroke();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(gx + gw, yv(hs[hs.length - 1]), 3, 0, TAU); ctx.fill();
      }
      // trend indicator
      const tr = S.trend, tx = x + 214;
      const [lab, col, arrow] = tr > 0.04 ? ["RISING", c.good, "▲"] : tr < -0.04 ? ["FALLING", c.bad, "▼"] : ["FLAT", c.dim, "■"];
      U.text(ctx, arrow, tx, gy + 16, `700 ${tr > 0.04 || tr < -0.04 ? 22 : 14}px ${U.SANS}`, col);
      U.text(ctx, lab, tx, gy + 38, `700 11px ${U.MONO}`, col);
      // motor state
      const run = S.cell.state === "run";
      U.text(ctx, run ? "Motor CCW · bundle · RUN" : "Motor CW · splayed · TUMBLE", x + 12, y + h - 12, `600 10px ${U.MONO}`, run ? c.accent : c.accent2, "left");
    }

    function drawMinimap(ctx, c) {
      const mw = 130, mh = mw * WH / WW, x = 960 - mw - 16, y = 600 - mh - 16, k = mw / WW;
      ctx.fillStyle = U.alpha(c.panel, 0.8); U.roundRect(ctx, x - 4, y - 4, mw + 8, mh + 8, 8); ctx.fill();
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = U.alpha(c.ink, 0.3); ctx.strokeRect(x + S.cam.x * k, y + S.cam.y * k, 960 * k, 600 * k);
      ctx.fillStyle = c.bad;
      for (const r of S.repels) { ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(x + r.x * k, y + r.y * k, Math.max(2, r.r * k), 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (const p of [...S.amoebas, ...S.ciliates]) { ctx.beginPath(); ctx.arc(x + p.x * k, y + p.y * k, 2.5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(x + S.cell.x * k, y + S.cell.y * k, 3, 0, TAU); ctx.fill();
    }
  }

  /* ---------------- shared drawing ---------------- */
  // rod-shaped cell with flagella: bundled and trailing when running, splayed when tumbling
  function drawCell(ctx, c, x, y, ang, running, t, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.lineCap = "round";
    ctx.strokeStyle = U.alpha(c.ink, 0.55); ctx.lineWidth = 1.4;
    if (running) {
      for (let f = 0; f < 3; f++) {
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const u = i / 14, px = -15 - u * 38, py = (f - 1) * 1.6 * (1 - u) + Math.sin(u * 9 - t * 26 + f * 0.5) * 4 * u;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
    } else {
      const roots = [[-14, 0, Math.PI], [-6, -6, -2.2], [6, -6, -1.1], [-6, 6, 2.2], [6, 6, 1.1], [13, 2, 0.4]];
      roots.forEach(([rx, ry, a], f) => {
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, L = 26 * u, w = Math.sin(u * 8 - t * 30 + f) * 3.5 * u;
          const px = rx + Math.cos(a) * L - Math.sin(a) * w, py = ry + Math.sin(a) * L + Math.cos(a) * w;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      });
    }
    const glow = c.dark ? 0.32 : 0.22;
    ctx.fillStyle = U.alpha(c.accent, glow); ctx.strokeStyle = c.accent; ctx.lineWidth = 2;
    U.roundRect(ctx, -16, -7, 32, 14, 7); ctx.fill(); ctx.stroke();
    // chemoreceptor array at the front pole
    ctx.fillStyle = c.accent2; ctx.beginPath(); ctx.arc(12, 0, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = U.alpha(c.accent, 0.6); ctx.beginPath(); ctx.ellipse(-2, 0, 6, 2.5, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawAmoeba(ctx, c, x, y, r, t, fade) {
    ctx.save(); ctx.globalAlpha = fade;
    ctx.fillStyle = U.alpha(c.p[2], c.dark ? 0.28 : 0.2); ctx.strokeStyle = c.p[2]; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * TAU;
      const rr = r * (1 + 0.16 * Math.sin(a * 3 + t * 1.7) + 0.1 * Math.sin(a * 5 - t * 2.3) + 0.08 * Math.sin(a * 2 + t));
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.alpha(c.p[2], 0.55); ctx.beginPath(); ctx.arc(x + Math.sin(t) * 5, y + Math.cos(t * 0.8) * 5, r * 0.3, 0, TAU); ctx.fill();
    for (let k = 0; k < 4; k++) { // food vacuoles
      ctx.fillStyle = U.alpha(c.p[2], 0.3);
      ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.7 + t * 0.4) * r * 0.55, y + Math.sin(k * 2.1 + t * 0.3) * r * 0.5, 3.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawCiliate(ctx, c, x, y, a, t, fade, dashing) {
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = U.alpha(c.p[1], 0.7); ctx.lineWidth = 1;
    const beat = dashing ? 40 : 14;
    for (let i = 0; i < 36; i++) {
      const th = (i / 36) * TAU, ex = Math.cos(th) * 40, ey = Math.sin(th) * 18;
      const nx = Math.cos(th) / 40, ny = Math.sin(th) / 18, nl = Math.hypot(nx, ny);
      const w = Math.sin(th * 4 - t * beat) * 0.5;
      ctx.beginPath(); ctx.moveTo(ex, ey);
      ctx.lineTo(ex + (nx / nl) * 7 + w * 3, ey + (ny / nl) * 7 + w * 2); ctx.stroke();
    }
    ctx.fillStyle = U.alpha(c.p[1], c.dark ? 0.3 : 0.2); ctx.strokeStyle = c.p[1]; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.alpha(c.p[1], 0.5); // oral groove and macronucleus
    ctx.beginPath(); ctx.ellipse(22, 5, 10, 4, 0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-8, -2, 12, 6, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------------- attract-mode preview ---------------- */
  function preview(ctx, t, w, h, c) {
    // two plumes
    [[220, 70, c.good, 90], [70, 110, c.p[4], 60]].forEach(([px, py, col, R]) => {
      const rg = ctx.createRadialGradient(px, py, 0, px, py, R);
      rg.addColorStop(0, U.alpha(col, 0.45)); rg.addColorStop(1, U.alpha(col, 0));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, R, 0, TAU); ctx.fill();
    });
    // a run-and-tumble path, rebuilt from t each frame: 1.2 s runs, 0.3 s tumbles
    const loop = 12, tt = t % loop, seg = 1.5;
    let x = 60, y = 75, ang = 0, running = true;
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const n = Math.floor(tt / seg);
    for (let i = 0; i <= n; i++) {
      const head = hash(i) * TAU * 0.6 - 0.9 + (x > 230 ? Math.PI : 0); // drifts up-gradient toward the right
      const local = i < n ? seg : tt - n * seg;
      const runT = Math.min(local, 1.2);
      x += Math.cos(head) * 55 * runT; y += Math.sin(head) * 55 * runT;
      x = 20 + Math.abs(((x - 20) % 560 + 560) % 560 - 280); y = 20 + Math.abs(((y - 20) % 220 + 220) % 220 - 110);
      ang = head;
      if (i === n && local > 1.2) { running = false; ang = head + (local - 1.2) * 18; }
    }
    for (let k = 0; k < 6; k++) { // nutrient specks
      ctx.fillStyle = k % 2 ? c.good : c.p[4];
      ctx.beginPath(); ctx.arc(200 + Math.cos(k * 2.3 + t) * 30 + (k % 2 ? 0 : -130), 70 + Math.sin(k * 1.7 + t * 0.7) * 22 + (k % 2 ? 0 : 40), 2.5, 0, TAU); ctx.fill();
    }
    drawCell(ctx, c, x, y, ang, running, t, 0.9);
  }

  BA.register({
    id: "tumble", title: "Run & Tumble", hue: "#8ee06a",
    tagline: "Swim up the gradient with only two moves: run straight or tumble at random.",
    kicker: "Bacterial chemotaxis",
    controls: [["Space ↑ W", "hold to run, release to tumble"], ["Mouse button", "same: hold to run"], ["P", "pause"]],
    modes: [
      { id: "classic", label: "Classic", note: "Attractant plumes glow as a haze, so you can see where the food is." },
      { id: "adapted", label: "Adapted", note: "No haze. Like a real bacterium, you only feel whether the signal is rising or falling." },
    ],
    howto: `<p>You are a rod-shaped bacterium with two moves. <b>Hold</b> Space, ↑ or the mouse button to <b>run</b> straight ahead. <b>Release</b> to <b>tumble</b>: the cell spins in place and comes out pointing in a <b>random</b> direction you cannot choose.</p>
      <p>Swim into attractant plumes and eat the nutrient specks they shed. Eating in quick succession builds a combo. Your energy drains all the time, faster inside red repellent patches. Plumes run out and new ones appear elsewhere.</p>
      <p>Watch the <b>receptor signal</b>: if it is rising, keep running; if it is falling, tumble and try a new direction. From level 2 an amoeba hunts you, and from level 3 a ciliate makes fast sweeps. Run dry and you starve; get caught and you are engulfed.</p>`,
    biology: `<p><b>Runs and tumbles come from the motor.</b> <i>E. coli</i> swims with several flagella, each turned by a rotary motor at its base. When the motors turn counterclockwise the flagella join into a bundle that pushes the cell forward in a run. When one or more motors switch to clockwise, the bundle flies apart and the cell tumbles, ending up facing a new direction.</p>
      <p><b>The cell senses change over time, not direction.</b> A bacterium is too small to compare the concentration at its two ends, so it compares the present with the recent past. Clusters of chemoreceptors, usually at a cell pole, bind attractants such as aspartate and serine and repellents such as phenol.</p>
      <p><b>A phosphorylation relay links receptors to motors.</b> The receptors control a kinase, CheA, which passes phosphate to the response regulator CheY. Phosphorylated CheY binds the motor and favors clockwise rotation, so tumbles. Rising attractant inhibits CheA, less CheY is phosphorylated, and runs last longer. CheZ removes the phosphate so the signal stays fresh.</p>
      <p><b>Methylation is a short memory.</b> CheR adds methyl groups to the receptors and CheB removes them, slowly resetting their sensitivity to the current background. This adaptation is what lets the cell compare now with a moment ago, and respond to relative rather than absolute changes. The outcome is a biased random walk: runs up the gradient last longer, so the cell drifts toward food.</p>
      <p><b>Simplified here:</b> real bacteria are a few micrometers long, live at low Reynolds number where they stop almost instantly when the motor stops, and get knocked off course by Brownian motion. Real tumbles are brief, partial turns that tend to keep some of the old heading rather than a fully random new one, and the cell decides on its own; you are playing the role of its signaling network.</p>`,
    preview,
    create,
  });
})();
