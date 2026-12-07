/* Phage Siege: tower defense inside a bacterial colony. Restriction enzymes, CRISPR-Cas, abortive infection and
 * receptor masking hold back waves of phages on their way to the chromosome. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  /* ---- board ---- */
  const TS = 40, GX = 14, GY = 44, COLS = 19, ROWS = 13;
  const PX0 = 792, PW = 156; // side panel
  const LAYOUTS = {
    colony: { name: "Colony", pts: [[-1, 2], [3, 2], [3, 10], [8, 10], [8, 2], [13, 2], [13, 10], [16, 10], [16, 6]] },
    biofilm: { name: "Biofilm", pts: [[-1, 11], [5, 11], [5, 7], [1, 7], [1, 2], [9, 2], [9, 10], [15, 10], [15, 4], [12, 4]] },
  };
  const cx = (col) => GX + (col + 0.5) * TS, cy = (row) => GY + (row + 0.5) * TS;

  /* ---- phages: base stats (hp and speed scale with the wave) ---- */
  const TYPES = {
    L: { name: "Lytic", hp: 30, spd: 58, atp: 5, pts: 10, leak: 1, r: 7, col: 1, threat: 1 },
    T: { name: "T4-like", hp: 60, spd: 42, atp: 9, pts: 20, leak: 2, r: 9, col: 2, threat: 2 },
    J: { name: "Jumbo", hp: 240, spd: 26, atp: 28, pts: 60, leak: 4, r: 13, col: 5, threat: 4 },
    S: { name: "Swarm", hp: 12, spd: 78, atp: 3, pts: 5, leak: 1, r: 5, col: 6, threat: 0.5 },
  };
  const SHELL_TIME = 6; // seconds after injection until a jumbo phage has finished its protein shell
  const strainName = (k) => `${TYPES[k[0]].name} v${k.slice(1)}`;
  const strainCol = (c, k) => c.p[TYPES[k[0]].col];

  /* ---- defences ---- */
  const TOWERS = {
    R: { key: "1", name: "Restriction enzyme", short: "Restriction", cost: 50, up: [45, 80], range: [88, 98, 110], cd: [0.42, 0.34, 0.26], dmg: [8, 13, 20],
      desc: "Cuts unmethylated foreign DNA fast. Glucosylated T4-like DNA and shelled Jumbo DNA are immune." },
    C: { key: "2", name: "CRISPR-Cas", short: "CRISPR-Cas", cost: 100, up: [90, 150], range: [118, 130, 146], cd: [0.9, 0.8, 0.7], naive: [4, 5, 6], dmg: [40, 55, 75], cap: [2, 3, 4],
      desc: "Weak until it stores a spacer from a strain, then deadly to it. Level 3 adds RNA targeting (hits shelled Jumbo)." },
    A: { key: "3", name: "Abortive infection", short: "Abi", cost: 70, up: [50, 80], range: [66, 80, 96], cd: [22, 17, 12],
      desc: "When phages crowd it, the cell kills itself and every phage nearby. Costs 1 colony cell each time." },
    M: { key: "4", name: "Receptor masking", short: "Masking", cost: 60, up: [45, 75], range: [72, 84, 98], slow: [0.4, 0.5, 0.6],
      desc: "Hides the receptors phages grab. Phages in range slow down while they search for a foothold." },
  };
  const TORDER = ["R", "C", "A", "M"];
  const towerCol = (c, t) => (t === "R" ? c.p[4] : t === "C" ? c.accent : t === "A" ? c.bad : c.p[3]);

  /* ---- waves: [type, variant, count, gap seconds]; variant > 1 = escape mutant that old spacers miss ---- */
  const WAVES = [
    [["L", 1, 8, 1.0]],
    [["L", 1, 12, 0.75]],
    [["L", 1, 8, 0.8], ["T", 1, 4, 1.2]],
    [["T", 1, 8, 1.0], ["L", 1, 8, 0.6]],
    [["L", 1, 14, 0.5], ["T", 1, 6, 0.9]],
    [["L", 1, 8, 0.6], ["J", 1, 1, 1], ["T", 1, 5, 0.9]],
    [["L", 2, 14, 0.5], ["T", 1, 6, 0.8]],
    [["S", 1, 20, 0.28], ["T", 1, 8, 0.8]],
    [["L", 2, 12, 0.5], ["J", 1, 2, 2.6]],
    [["T", 2, 12, 0.7], ["L", 2, 10, 0.45]],
    [["S", 1, 28, 0.22], ["J", 1, 2, 2.5]],
    [["L", 3, 18, 0.4], ["T", 2, 10, 0.6]],
    [["J", 1, 3, 2.2], ["S", 2, 24, 0.22]],
    [["T", 3, 14, 0.5], ["L", 3, 14, 0.35]],
    [["S", 2, 34, 0.18], ["J", 2, 3, 2.2]],
    [["L", 3, 20, 0.3], ["T", 3, 14, 0.45], ["J", 2, 2, 2.6]],
    [["S", 3, 40, 0.16], ["T", 3, 16, 0.4]],
    [["J", 2, 6, 2.0], ["L", 4, 24, 0.28], ["S", 3, 30, 0.16]],
  ];
  const NW = WAVES.length;

  function buildPath(layout) {
    const pts = layout.pts.map(([c0, r0]) => ({ x: cx(c0), y: cy(r0) }));
    const segs = []; let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y);
      segs.push({ a, b, l, s0: len, ang: Math.atan2(b.y - a.y, b.x - a.x) }); len += l;
    }
    const cells = new Set();
    for (let i = 0; i < layout.pts.length - 1; i++) {
      let [c0, r0] = layout.pts[i]; const [c1, r1] = layout.pts[i + 1];
      const dc = Math.sign(c1 - c0), dr = Math.sign(r1 - r0);
      for (;;) { if (c0 >= 0 && r0 >= 0 && c0 < COLS && r0 < ROWS) cells.add(c0 + "," + r0); if (c0 === c1 && r0 === r1) break; c0 += dc; r0 += dr; }
    }
    const end = layout.pts[layout.pts.length - 1];
    return { pts, segs, len, cells, end: { c: end[0], r: end[1], x: cx(end[0]), y: cy(end[1]) } };
  }
  function posAt(P, s) {
    s = U.clamp(s, 0, P.len);
    for (const g of P.segs) if (s <= g.s0 + g.l || g === P.segs[P.segs.length - 1]) {
      const f = g.l ? (s - g.s0) / g.l : 0;
      return { x: g.a.x + (g.b.x - g.a.x) * f, y: g.a.y + (g.b.y - g.a.y) * f, ang: g.ang };
    }
    return { x: P.pts[0].x, y: P.pts[0].y, ang: 0 };
  }

  function create(api) {
    const layout = LAYOUTS[api.mode] || LAYOUTS.colony;
    const P = buildPath(layout);
    const S = {
      atp: 180, lives: 20, wave: 0, phase: "prep", count: 20, queue: [], qClock: 0,
      phages: [], towers: [], beams: [], cur: { c: 5, r: 6 }, hoverBtn: null, fast: false,
      waveInfo: {}, streak: 0, kills: 0, leaked: 0, sacrificed: 0, spacers: 0, over: false, won: false,
      banner: null, hintT: 0, holdT: 0, hudKey: "", flash: 0, time: 0,
    };
    if (P.cells.has(S.cur.c + "," + S.cur.r)) S.cur.c = 6;
    // decorative colony cells, fixed per layout
    let seed = layout === LAYOUTS.colony ? 7 : 19;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const deco = [];
    for (let i = 0; i < 70; i++) deco.push({ x: GX + rng() * COLS * TS, y: GY + rng() * ROWS * TS, a: rng() * Math.PI, l: 12 + rng() * 10 });

    const towerAt = (c0, r0) => S.towers.find((t) => t.c === c0 && t.r === r0);
    const buildable = (c0, r0) => c0 >= 0 && r0 >= 0 && c0 < COLS && r0 < ROWS && !P.cells.has(c0 + "," + r0) && !towerAt(c0, r0);
    const towerRange = (t) => TOWERS[t.type].range[t.lvl];

    function hud() {
      const k = `${S.wave}|${S.lives}|${S.atp}|${S.fast}`;
      if (k === S.hudKey) return; S.hudKey = k;
      api.hud({ Wave: `${S.wave}/${NW}`, Colony: `${Math.max(0, S.lives)} cells`, ATP: S.atp, Speed: S.fast ? "×2" : null });
    }

    /* ---------- waves ---------- */
    function startWave() {
      if (S.wave >= NW) return;
      S.wave++;
      const w = S.wave, def = WAVES[w - 1];
      let t = 0; S.queue = []; S.qClock = 0;
      const info = { left: 0, leaks: 0, spawning: true };
      def.forEach(([type, v, n, gap]) => { for (let i = 0; i < n; i++) { S.queue.push({ t, type, v, w }); t += gap; info.left++; } t += 1.2; });
      S.waveInfo[w] = info;
      S.phase = "wave";
      const newMut = def.filter((g) => g[1] > 1 && (w === 1 || !WAVES.slice(0, w - 1).some((d) => d.some((h) => h[0] === g[0] && h[1] === g[1]))));
      if (newMut.length) S.banner = { text: `Wave ${w}: escape mutant ${newMut.map((g) => g[0] + "v" + g[1]).join(", ")}! Old spacers miss it`, kind: "warn", t: 0 };
      else if (def.some((g) => g[0] === "J") && !WAVES.slice(0, w - 1).some((d) => d.some((h) => h[0] === "J"))) S.banner = { text: `Wave ${w}: a Jumbo phage. Its DNA hides in a protein shell soon after injection`, kind: "warn", t: 0 };
      else if (def.some((g) => g[0] === "T") && w === 3) S.banner = { text: "Wave 3: T4-like phages. Glucosylated DNA ignores restriction enzymes", kind: "warn", t: 0 };
      else if (def.some((g) => g[0] === "S") && !WAVES.slice(0, w - 1).some((d) => d.some((h) => h[0] === "S"))) S.banner = { text: `Wave ${w}: a swarm of small phages. Abi and restriction shine here`, kind: "warn", t: 0 };
      else S.banner = { text: `Wave ${w}`, kind: "", t: 0 };
      api.sfx("level"); hud();
    }
    function callEarly() {
      if (S.over || S.wave >= NW || S.queue.length) return;
      const bonus = S.wave === 0 ? 0 : Math.round(S.count * 3);
      if (bonus > 0) { S.atp += bonus; api.add(bonus * 4); api.float(PX0 + PW / 2, 80, `+${bonus} ATP early`, api.c.accent2, 14); }
      startWave();
    }
    function spawn(q) {
      const T = TYPES[q.type], sc = 1 + 0.12 * (q.w - 1) + 0.01 * (q.w - 1) * (q.w - 1);
      const hp = Math.round(T.hp * sc);
      S.phages.push({ type: q.type, key: q.type + q.v, v: q.v, w: q.w, s: -10, hp, max: hp, spd: T.spd * (1 + 0.015 * (q.w - 1)) * U.rnd(0.94, 1.06),
        shell: 0, slow: 1, dead: false, wob: Math.random() * 6.28, x: P.pts[0].x, y: P.pts[0].y, ang: 0, hitT: 0 });
    }

    /* ---------- combat ---------- */
    const shelled = (p) => p.type === "J" && p.shell >= SHELL_TIME;
    function acquire(t, key) {
      if (t.spacers.includes(key)) return;
      t.spacers.unshift(key); // new spacers join the array at the leader end
      const cap = TOWERS.C.cap[t.lvl];
      if (t.spacers.length > cap) t.spacers.length = cap;
      t.dealt[key] = 0; S.spacers++;
      api.float(t.x, t.y - 26, `spacer ${key[0]}v${key.slice(1)}`, strainCol(api.c, key), 12);
      api.ring(t.x, t.y, api.c.accent, 34); api.sfx("power");
    }
    function kill(p, quiet) {
      if (p.dead) return;
      p.dead = true; S.kills++;
      const T = TYPES[p.type], c = api.c;
      S.atp += T.atp; api.add(T.pts);
      api.burst(p.x, p.y, strainCol(c, p.key), p.type === "J" ? 22 : 8, p.type === "J" ? 200 : 110, 0.5, 2.2);
      if (!quiet) api.sfx(p.type === "J" ? "hit" : "pop");
      if (p.type === "J") api.float(p.x, p.y - 14, `+${T.atp} ATP`, c.accent2, 13);
      for (const t of S.towers) if (t.type === "C" && U.dist(t.x, t.y, p.x, p.y) <= towerRange(t)) acquire(t, p.key);
      const wi = S.waveInfo[p.w]; if (wi) wi.left--;
    }
    function hurt(p, amt) { p.hp -= amt; p.hitT = 0.12; if (p.hp <= 0) kill(p); }

    function towerStep(t, dt) {
      const def = TOWERS[t.type], R = def.range[t.lvl];
      t.cd = Math.max(0, t.cd - dt); t.flash = Math.max(0, t.flash - dt);
      if (t.type === "M") return; // slowing is applied in the phage loop
      const inR = [];
      for (const p of S.phages) if (!p.dead && p.s > 0 && U.dist(t.x, t.y, p.x, p.y) <= R) inR.push(p);
      if (t.type === "A") {
        if (t.cd > 0 || !inR.length) return;
        const threat = inR.reduce((a, p) => a + TYPES[p.type].threat, 0);
        if (threat < 8 || S.lives <= 1) return;
        t.cd = def.cd[t.lvl]; t.flash = 0.6; S.lives--; S.sacrificed++;
        const c = api.c;
        api.ring(t.x, t.y, c.bad, R * 1.4, 0.7); api.ring(t.x, t.y, c.warn, R, 0.5); api.burst(t.x, t.y, c.bad, 30, 260, 0.7, 3);
        api.shake(); api.sfx("bad");
        for (const p of inR) kill(p, true);
        api.float(t.x, t.y - 24, `Abi: ${inR.length} phage${inR.length > 1 ? "s" : ""} trapped, −1 cell`, c.warn, 13);
        if (S.lives <= 0) gameOver(); hud();
        return;
      }
      if (t.cd > 0) return;
      let best = null, bestScore = -1;
      for (const p of inR) {
        let sc;
        if (t.type === "R") { if (p.type === "T" || shelled(p)) continue; sc = p.s; }
        else { if (shelled(p) && t.lvl < 2) continue; sc = p.s + (t.spacers.includes(p.key) ? 5000 : 0); }
        if (sc > bestScore) { bestScore = sc; best = p; }
      }
      if (!best) return;
      t.cd = def.cd[t.lvl]; t.aim = Math.atan2(best.y - t.y, best.x - t.x); t.flash = 0.12;
      const c = api.c;
      if (t.type === "R") {
        S.beams.push({ kind: "cut", x1: t.x, y1: t.y, x2: best.x, y2: best.y, life: 0.12, max: 0.12, col: c.p[4] });
        hurt(best, def.dmg[t.lvl]);
        if (best.dead) api.burst(best.x, best.y, c.p[4], 4, 80, 0.3, 1.6);
      } else {
        const known = t.spacers.includes(best.key);
        let dmg = known ? def.dmg[t.lvl] : def.naive[t.lvl];
        if (shelled(best)) dmg *= 0.6; // only the RNA-targeting level reaches here
        S.beams.push({ kind: known ? "cas" : "probe", x1: t.x, y1: t.y, x2: best.x, y2: best.y, life: known ? 0.22 : 0.15, max: known ? 0.22 : 0.15, col: known ? strainCol(c, best.key) : c.accent });
        if (known) { api.ring(best.x, best.y, strainCol(c, best.key), 18, 0.3); api.sfx("shoot"); }
        else {
          const parent = t.spacers.find((k) => k[0] === best.key[0]);
          if (parent && !t.noted[best.key]) { t.noted[best.key] = 1; api.float(best.x, best.y - 16, "PAM mutant escapes!", c.warn, 12); }
        }
        const key = best.key;
        hurt(best, dmg);
        if (!known) { t.dealt[key] = (t.dealt[key] || 0) + dmg; if (t.dealt[key] >= 15) acquire(t, key); }
      }
    }

    function gameOver() {
      if (S.over) return;
      S.over = true; api.sfx("over");
      api.over({ title: "Colony lysed", kicker: `${layout.name} · wave ${S.wave} of ${NW}`, lines: [
        `${S.kills} phages destroyed`, `${S.spacers} spacers acquired by CRISPR`,
        `${S.sacrificed} cell${S.sacrificed === 1 ? "" : "s"} sacrificed by Abi`, `${S.leaked} infections reached the chromosome`] });
    }
    function win() {
      if (S.over) return;
      S.over = true; S.won = true;
      const bonus = S.lives * 150 + S.atp;
      api.add(bonus); api.sfx("level");
      api.over({ title: "Colony survives!", kicker: `${layout.name} · all ${NW} waves repelled`, delay: 1.8, lines: [
        `Survivor bonus +${bonus} (${S.lives} cells left, ${S.atp} ATP)`, `${S.kills} phages destroyed`,
        `${S.spacers} spacers acquired`, `${S.sacrificed} altruistic Abi sacrifices`] });
    }

    function step(dt) {
      S.time += dt;
      // waves
      if (S.queue.length) {
        S.qClock += dt;
        while (S.queue.length && S.queue[0].t <= S.qClock) spawn(S.queue.shift());
        if (!S.queue.length) { S.waveInfo[S.wave].spawning = false; if (S.wave < NW) { S.phase = "prep"; S.count = 6; } else S.phase = "last"; }
      } else if (S.phase === "prep") { S.count -= dt; if (S.count <= 0) startWave(); }

      // phages
      for (const p of S.phages) p.slow = 1;
      for (const t of S.towers) if (t.type === "M") {
        const R = towerRange(t), f = 1 - TOWERS.M.slow[t.lvl];
        for (const p of S.phages) if (!p.dead && U.dist(t.x, t.y, p.x, p.y) <= R) p.slow = Math.min(p.slow, f);
      }
      for (const p of S.phages) {
        if (p.dead) continue;
        p.s += p.spd * p.slow * dt; p.wob += dt * 6; p.hitT = Math.max(0, p.hitT - dt);
        if (p.type === "J" && p.s > 0) p.shell += dt;
        const q = posAt(P, p.s); p.x = q.x; p.y = q.y; p.ang = q.ang;
        if (p.s >= P.len) {
          p.dead = true; const T = TYPES[p.type];
          S.lives -= T.leak; S.leaked++; S.streak = 0; S.flash = 0.5;
          const wi = S.waveInfo[p.w]; if (wi) { wi.left--; wi.leaks++; }
          api.shake(); api.sfx("bad"); api.ring(P.end.x, P.end.y, api.c.bad, 60, 0.6); api.burst(P.end.x, P.end.y, api.c.bad, 16, 160);
          api.float(P.end.x, P.end.y - 40, `−${T.leak} cell${T.leak > 1 ? "s" : ""} lysed`, api.c.bad, 14);
          hud();
          if (S.lives <= 0) { gameOver(); return; }
        }
      }
      for (const t of S.towers) towerStep(t, dt);
      if (S.over) return;
      S.phages = S.phages.filter((p) => !p.dead);
      for (const b of S.beams) b.life -= dt;
      S.beams = S.beams.filter((b) => b.life > 0);

      // waves cleared
      for (const w in S.waveInfo) {
        const wi = S.waveInfo[w];
        if (wi.spawning || wi.left > 0 || wi.done) continue;
        wi.done = true;
        const n = +w, perfect = wi.leaks === 0;
        if (perfect) S.streak++;
        const atp = 25 + 5 * n, pts = Math.round((40 + 10 * n) * (perfect ? 1 + 0.25 * S.streak : 1));
        S.atp += atp; api.add(pts);
        api.float(GX + COLS * TS / 2, GY + 30, perfect ? `Wave ${n} held! +${atp} ATP · streak ×${S.streak}` : `Wave ${n} cleared +${atp} ATP`, perfect ? api.c.good : api.c.ink, 16);
        if (perfect) api.sfx("good");
        if (n === NW && !S.phages.length) win();
      }
      if (S.wave === NW && !S.queue.length && !S.phages.length && S.waveInfo[NW] && S.waveInfo[NW].done) win();
      hud();
    }

    /* ---------- player actions ---------- */
    function build(type) {
      const { c: c0, r: r0 } = S.cur, def = TOWERS[type];
      if (towerAt(c0, r0)) { api.toast("That site already has a defense (U upgrades, X recycles)", ""); return; }
      if (!buildable(c0, r0)) { api.sfx("bad"); return; }
      if (S.atp < def.cost) { api.sfx("bad"); api.float(cx(c0), cy(r0), `need ${def.cost} ATP`, api.c.bad, 12); return; }
      S.atp -= def.cost;
      S.towers.push({ type, c: c0, r: r0, x: cx(c0), y: cy(r0), lvl: 0, cd: 0.2, invested: def.cost, spacers: [], dealt: {}, noted: {}, aim: -Math.PI / 2, flash: 0, born: S.time });
      api.burst(cx(c0), cy(r0), towerCol(api.c, type), 12, 120, 0.5, 2.5); api.sfx("blip"); hud();
    }
    function upgrade() {
      const t = towerAt(S.cur.c, S.cur.r); if (!t) return;
      const def = TOWERS[t.type];
      if (t.lvl >= 2) { api.float(t.x, t.y - 20, "max level", api.c.dim, 12); return; }
      const cost = def.up[t.lvl];
      if (S.atp < cost) { api.sfx("bad"); api.float(t.x, t.y - 20, `need ${cost} ATP`, api.c.bad, 12); return; }
      S.atp -= cost; t.invested += cost; t.lvl++;
      api.ring(t.x, t.y, towerCol(api.c, t.type), 30); api.sfx("power");
      if (t.type === "C" && t.lvl === 2) api.toast("CRISPR level 3: RNA-targeting Cas now reaches Jumbo transcripts", "good");
      hud();
    }
    function sell() {
      const i = S.towers.findIndex((t) => t.c === S.cur.c && t.r === S.cur.r); if (i < 0) return;
      const t = S.towers[i], back = Math.floor(t.invested * 0.7);
      S.atp += back; S.towers.splice(i, 1);
      api.float(t.x, t.y, `+${back} ATP`, api.c.accent2, 13); api.burst(t.x, t.y, api.c.dim, 10, 90); api.sfx("tick"); hud();
    }

    // panel buttons
    const BTN_Y = 236, BTN_H = 46;
    const buttons = () => {
      const list = TORDER.map((k, i) => ({ id: "b" + k, x: PX0, y: BTN_Y + i * (BTN_H + 6), w: PW, h: BTN_H }));
      list.push({ id: "up", x: PX0, y: 534, w: 98, h: 26 }, { id: "sell", x: PX0 + 104, y: 534, w: 52, h: 26 });
      list.push({ id: "next", x: PX0, y: 96, w: PW, h: 22 }, { id: "fast", x: PX0, y: 568, w: PW, h: 24 });
      return list;
    };
    function press(id) {
      if (id[0] === "b") build(id[1]);
      else if (id === "up") upgrade();
      else if (id === "sell") sell();
      else if (id === "next") callEarly();
      else if (id === "fast") S.fast = !S.fast;
    }

    hud();

    return {
      update(dt, input) {
        S.hintT += dt;
        if (S.banner) { S.banner.t += dt; if (S.banner.t > 4) S.banner = null; }
        S.flash = Math.max(0, S.flash - dt);
        if (S.over) { for (const b of S.beams) b.life -= dt; return; }

        // cursor: arrows (with hold-to-repeat) and mouse
        const dirs = [["arrowleft", -1, 0], ["arrowright", 1, 0], ["arrowup", 0, -1], ["arrowdown", 0, 1]];
        const move = (dc, dr) => { S.cur.c = U.clamp(S.cur.c + dc, 0, COLS - 1); S.cur.r = U.clamp(S.cur.r + dr, 0, ROWS - 1); };
        let held = false, rep = false;
        if (dirs.some(([k]) => input.down(k))) { held = true; S.holdT += dt; if (S.holdT > 0.32) { S.holdT -= 0.08; rep = true; } }
        for (const [k, dc, dr] of dirs) {
          if (input.hit(k)) { move(dc, dr); S.holdT = 0; api.sfx("tick"); }
          else if (rep && input.down(k)) move(dc, dr);
        }
        if (!held) S.holdT = 0;
        const m = input.mouse;
        S.hoverBtn = null;
        for (const b of buttons()) if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) S.hoverBtn = b.id;
        if (m.clicked) {
          const mc = Math.floor((m.x - GX) / TS), mr = Math.floor((m.y - GY) / TS);
          if (mc >= 0 && mr >= 0 && mc < COLS && mr < ROWS) { S.cur.c = mc; S.cur.r = mr; api.sfx("tick"); }
          else if (S.hoverBtn) press(S.hoverBtn);
        }
        TORDER.forEach((k) => { if (input.hit(TOWERS[k].key)) build(k); });
        if (input.hit("u")) upgrade();
        if (input.hit("x") || input.hit("backspace")) sell();
        if (input.hit(" ")) callEarly();
        if (input.hit("f")) S.fast = !S.fast;

        const n = S.fast ? 2 : 1;
        for (let i = 0; i < n && !S.over; i++) step(dt);
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);

        // the colony: faint rod-shaped cells and a tile grid
        ctx.fillStyle = U.alpha(c.good, c.dark ? 0.05 : 0.06); ctx.strokeStyle = U.alpha(c.good, c.dark ? 0.12 : 0.16); ctx.lineWidth = 1;
        U.roundRect(ctx, GX, GY, COLS * TS, ROWS * TS, 12); ctx.fill(); ctx.stroke();
        ctx.lineCap = "round";
        for (const d of deco) {
          ctx.strokeStyle = U.alpha(c.good, c.dark ? 0.08 : 0.1); ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(d.x - Math.cos(d.a) * d.l / 2, d.y - Math.sin(d.a) * d.l / 2); ctx.lineTo(d.x + Math.cos(d.a) * d.l / 2, d.y + Math.sin(d.a) * d.l / 2); ctx.stroke();
        }
        ctx.fillStyle = c.line;
        for (let i = 1; i < COLS; i++) for (let j = 1; j < ROWS; j++) ctx.fillRect(GX + i * TS - 1, GY + j * TS - 1, 2, 2);

        drawPath(ctx, c, t);
        drawCore(ctx, c, t);

        // range previews
        const sel = towerAt(S.cur.c, S.cur.r);
        const hb = S.hoverBtn && S.hoverBtn[0] === "b" ? S.hoverBtn[1] : null;
        if (sel) rangeCircle(ctx, sel.x, sel.y, towerRange(sel), towerCol(c, sel.type));
        else if (buildable(S.cur.c, S.cur.r)) {
          const ty = hb || null;
          if (ty) rangeCircle(ctx, cx(S.cur.c), cy(S.cur.r), TOWERS[ty].range[0], towerCol(c, ty));
        }
        for (const tw of S.towers) if (tw.type === "M") {
          ctx.fillStyle = U.alpha(c.p[3], 0.05 + 0.02 * Math.sin(t * 3 + tw.c)); ctx.beginPath(); ctx.arc(tw.x, tw.y, towerRange(tw), 0, 6.283); ctx.fill();
        }

        for (const tw of S.towers) drawTower(ctx, c, tw, t);
        for (const p of S.phages) drawPhage(ctx, c, p, t, true);
        drawBeams(ctx, c);

        // cursor
        const pulse = 0.5 + 0.5 * Math.sin(t * 7);
        const ok = buildable(S.cur.c, S.cur.r) || sel;
        ctx.strokeStyle = U.alpha(ok ? c.ink : c.bad, 0.5 + 0.4 * pulse); ctx.lineWidth = 2;
        U.roundRect(ctx, GX + S.cur.c * TS + 2, GY + S.cur.r * TS + 2, TS - 4, TS - 4, 7); ctx.stroke();

        // top strip
        U.text(ctx, `PHAGE SIEGE · ${layout.name.toUpperCase()}`, GX, 22, `700 12px ${U.MONO}`, c.dim, "left");
        if (S.banner) {
          const a = Math.min(1, S.banner.t * 4, (4 - S.banner.t) * 2);
          ctx.save(); ctx.globalAlpha = Math.max(0, a);
          U.text(ctx, S.banner.text, GX + COLS * TS, 22, `700 14px ${U.SANS}`, S.banner.kind === "warn" ? c.warn : c.ink, "right");
          ctx.restore();
        }
        if (S.flash > 0) { ctx.fillStyle = U.alpha(c.bad, S.flash * 0.18); ctx.fillRect(0, 0, 960, 600); }

        drawPanel(ctx, c, t, sel, hb);

        // start-of-run hint
        if (S.wave === 0 && !S.over) {
          ctx.save();
          ctx.fillStyle = U.alpha(c.panel, 0.92); ctx.strokeStyle = U.alpha(c.accent, 0.5); ctx.lineWidth = 1.5;
          U.roundRect(ctx, GX + 150, 210, 460, 128, 14); ctx.fill(); ctx.stroke();
          U.text(ctx, "Defend the colony", GX + 380, 236, `700 18px ${U.SANS}`, c.ink);
          U.text(ctx, "Pick a site beside the phage route (click, or move with ← ↑ → ↓)", GX + 380, 264, `500 13px ${U.SANS}`, c.dim);
          U.text(ctx, "then press 1–4 to build. U upgrades, X recycles.", GX + 380, 283, `500 13px ${U.SANS}`, c.dim);
          U.text(ctx, `Space sends wave 1 now (auto in ${Math.ceil(S.count)} s) · F toggles ×2 speed`, GX + 380, 312, `600 12px ${U.MONO}`, c.accent);
          ctx.restore();
        }
      },
    };

    /* ---------- drawing (closures over S) ---------- */
    function rangeCircle(ctx, x, y, r, col) {
      ctx.fillStyle = U.alpha(col, 0.1); ctx.strokeStyle = U.alpha(col, 0.6); ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    }

    function drawPath(ctx, c, t) {
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = U.alpha(c.ink, c.dark ? 0.07 : 0.06); ctx.lineWidth = TS - 6;
      ctx.beginPath(); P.pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
      ctx.strokeStyle = U.alpha(c.p[1], c.dark ? 0.35 : 0.3); ctx.lineWidth = 1;
      ctx.setLineDash([2, 10]); ctx.lineDashOffset = -t * 24; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      // foreign DNA route: a double strand flowing toward the chromosome
      for (const sgn of [1, -1]) {
        ctx.strokeStyle = U.alpha(sgn > 0 ? c.p[1] : c.dim, 0.35); ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let s = 0; s <= P.len; s += 8) {
          const q = posAt(P, s), o = Math.sin(s / 14 - t * 2) * 5 * sgn;
          const x = q.x - Math.sin(q.ang) * o, y = q.y + Math.cos(q.ang) * o;
          s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      const st = P.pts[0];
      U.text(ctx, "PHAGES ADSORB", st.x + 22, st.y - 26, `600 9px ${U.MONO}`, c.faint, "left");
      ctx.restore();
    }

    function drawCore(ctx, c, t) {
      const { x, y } = P.end, frac = Math.max(0, S.lives) / 20;
      const col = frac > 0.5 ? c.good : frac > 0.25 ? c.warn : c.bad;
      ctx.save();
      ctx.fillStyle = U.alpha(col, 0.14 + 0.06 * Math.sin(t * 2)); ctx.strokeStyle = U.alpha(col, 0.7); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 30, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let a = 0; a <= 6.3; a += 0.12) {
        const r = 14 + 6 * Math.sin(a * 5 + t * 1.5);
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        a ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
      U.text(ctx, "CHROMOSOME", x, y + 42, `700 9px ${U.MONO}`, c.dim);
      ctx.restore();
    }

    function drawTower(ctx, c, tw, t) {
      const col = towerCol(c, tw.type), { x, y } = tw;
      const grow = U.ease((S.time - tw.born) / 0.3);
      ctx.save(); ctx.translate(x, y); ctx.scale(grow, grow);
      ctx.fillStyle = U.alpha(col, c.dark ? 0.16 : 0.13); ctx.strokeStyle = U.alpha(col, 0.8 + tw.flash); ctx.lineWidth = 1.5 + tw.flash * 8;
      U.roundRect(ctx, -16, -16, 32, 32, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      if (tw.type === "R") { // a scissor-like enzyme dimer
        ctx.rotate(tw.aim + Math.PI / 2);
        const o = 0.25 + (tw.flash > 0 ? 0.25 : 0);
        for (const s of [1, -1]) { ctx.save(); ctx.rotate(s * o); ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -11); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 11, 3, 0, 6.283); ctx.stroke(); ctx.restore(); }
      } else if (tw.type === "C") { // Cas protein with a guide RNA
        ctx.beginPath(); ctx.ellipse(0, 1, 10, 8, 0, 0, 6.283); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
        ctx.strokeStyle = c.p[1]; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let i = -9; i <= 9; i += 3) ctx.lineTo(i, 1 + Math.sin(i + t * 3) * 2);
        ctx.stroke();
      } else if (tw.type === "A") { // a cell ready to sacrifice itself
        const ready = tw.cd <= 0, f = ready ? 1 : 1 - tw.cd / TOWERS.A.cd[tw.lvl];
        ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 11, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.283); ctx.stroke();
        U.text(ctx, ready ? "!" : "", 0, 1, `900 14px ${U.SANS}`, col);
        if (ready) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 5); ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
      } else { // receptor masking: membrane with capped receptors
        ctx.beginPath(); ctx.arc(0, 4, 11, Math.PI, 0); ctx.stroke();
        for (let i = -2; i <= 2; i++) {
          const a = Math.PI * 1.5 + i * 0.5, rx = Math.cos(a) * 11, ry = 4 + Math.sin(a) * 11;
          ctx.beginPath(); ctx.arc(rx + Math.cos(a) * 3, ry + Math.sin(a) * 3, 2.6, 0, 6.283); ctx.fill();
        }
      }
      ctx.restore();
      for (let i = 0; i <= tw.lvl; i++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - (tw.lvl * 4) + i * 8, y + 13, 2, 0, 6.283); ctx.fill(); }
      if (tw.type === "C" && tw.spacers.length) { // spacer chips, newest on the left (leader end)
        const n = tw.spacers.length, w0 = n * 12;
        tw.spacers.forEach((k, i) => {
          const bx = x - w0 / 2 + i * 12;
          ctx.fillStyle = strainCol(c, k); U.roundRect(ctx, bx, y - 27, 11, 10, 2); ctx.fill();
          U.text(ctx, k[0], bx + 5.5, y - 21.5, `800 8px ${U.MONO}`, c.dark ? "#081a1c" : "#fff");
        });
      }
    }

    function drawBeams(ctx, c) {
      ctx.save(); ctx.lineCap = "round";
      for (const b of S.beams) {
        const a = b.life / b.max;
        ctx.globalAlpha = a;
        if (b.kind === "cut") {
          ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.beginPath();
          const n = 5;
          for (let i = 0; i <= n; i++) { const f = i / n, j = i % 2 ? 4 : -4; ctx.lineTo(U.lerp(b.x1, b.x2, f) + (i && i < n ? j : 0), U.lerp(b.y1, b.y2, f) + (i && i < n ? -j : 0)); }
          ctx.stroke();
        } else if (b.kind === "cas") {
          ctx.strokeStyle = U.alpha(b.col, 0.35); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
          ctx.strokeStyle = b.col; ctx.lineWidth = 2.5; ctx.stroke();
        } else {
          ctx.strokeStyle = b.col; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }

    function drawPanel(ctx, c, t, sel, hb) {
      const x = PX0;
      ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.75 : 0.9); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      U.roundRect(ctx, x - 8, 36, PW + 14, 560, 12); ctx.fill(); ctx.stroke();
      U.text(ctx, "WAVE", x, 52, `600 10px ${U.MONO}`, c.faint, "left");
      U.text(ctx, `${S.wave} / ${NW}`, x, 74, `800 22px ${U.MONO}`, c.ink, "left");
      U.text(ctx, "ATP", x + PW, 52, `600 10px ${U.MONO}`, c.faint, "right");
      U.text(ctx, `${S.atp}`, x + PW, 74, `800 22px ${U.MONO}`, c.accent2, "right");
      // next-wave button / countdown
      const canCall = !S.queue.length && S.wave < NW;
      const hov = S.hoverBtn === "next";
      ctx.fillStyle = U.alpha(c.accent, canCall ? (hov ? 0.3 : 0.16) : 0.05); U.roundRect(ctx, x, 96, PW, 22, 6); ctx.fill();
      if (canCall && S.phase === "prep") {
        const maxT = S.wave === 0 ? 20 : 6;
        ctx.fillStyle = U.alpha(c.accent, 0.35); U.roundRect(ctx, x, 96, Math.max(6, PW * U.clamp(S.count / maxT, 0, 1)), 22, 6); ctx.fill();
        const bonus = S.wave === 0 ? "" : ` +${Math.round(S.count * 3)}`;
        U.text(ctx, `SPACE next wave${bonus}`, x + PW / 2, 107, `700 10px ${U.MONO}`, c.ink);
      } else U.text(ctx, S.wave >= NW ? (S.phages.length ? "final wave" : "") : "phages incoming…", x + PW / 2, 107, `600 10px ${U.MONO}`, c.dim);
      // next-wave preview
      U.text(ctx, S.wave < NW ? `NEXT · WAVE ${S.wave + 1}` : "NEXT · none, hold on!", x, 134, `600 10px ${U.MONO}`, c.faint, "left");
      if (S.wave < NW) WAVES[S.wave].forEach(([ty, v, n], i) => {
        const yy = 154 + i * 22, key = ty + v;
        drawPhage(ctx, c, { type: ty, key, v, x: x + 10, y: yy, ang: 0, wob: t * 3, hp: 1, max: 1, shell: 0, slow: 1, hitT: 0 }, t, false);
        const isNew = v > 1 && !WAVES.slice(0, S.wave).some((d) => d.some((h) => h[0] === ty && h[1] === v));
        U.text(ctx, `${n}× ${TYPES[ty].name} v${v}`, x + 26, yy, `600 11px ${U.SANS}`, isNew ? c.warn : c.ink, "left");
        if (isNew) U.text(ctx, "escape", x + PW, yy, `700 9px ${U.MONO}`, c.warn, "right");
      });
      // build buttons
      TORDER.forEach((k, i) => {
        const d = TOWERS[k], by = BTN_Y + i * (BTN_H + 6), col = towerCol(c, k), afford = S.atp >= d.cost;
        const hv = S.hoverBtn === "b" + k;
        ctx.fillStyle = U.alpha(col, hv ? 0.22 : 0.1); ctx.strokeStyle = U.alpha(col, hv ? 0.9 : 0.4); ctx.lineWidth = 1.2;
        U.roundRect(ctx, x, by, PW, BTN_H, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col; U.roundRect(ctx, x + 6, by + 12, 22, 22, 5); ctx.fill();
        U.text(ctx, d.key, x + 17, by + 24, `800 13px ${U.MONO}`, c.dark ? "#081a1c" : "#fff");
        U.text(ctx, d.short, x + 36, by + 16, `700 13px ${U.SANS}`, c.ink, "left");
        U.text(ctx, `${d.cost} ATP`, x + 36, by + 33, `600 11px ${U.MONO}`, afford ? c.accent2 : c.bad, "left");
      });
      // selection info
      const iy = 448;
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x, iy - 8); ctx.lineTo(x + PW, iy - 8); ctx.stroke();
      if (hb) { U.text(ctx, TOWERS[hb].name, x, iy + 6, `700 12px ${U.SANS}`, towerCol(c, hb), "left"); wrap(ctx, TOWERS[hb].desc, x, iy + 24, PW, 14, `500 11px ${U.SANS}`, c.dim); }
      else if (sel) {
        const d = TOWERS[sel.type];
        U.text(ctx, `${d.name} · L${sel.lvl + 1}`, x, iy + 6, `700 12px ${U.SANS}`, towerCol(c, sel.type), "left");
        let line2 = "";
        if (sel.type === "R") line2 = `${d.dmg[sel.lvl]} dmg every ${d.cd[sel.lvl]} s`;
        if (sel.type === "C") line2 = `spacers ${sel.spacers.length}/${d.cap[sel.lvl]}: ${sel.spacers.map((k) => k[0] + "v" + k.slice(1)).join(" ") || "none yet"}`;
        if (sel.type === "A") line2 = sel.cd > 0 ? `recovering ${Math.ceil(sel.cd)} s` : S.lives <= 1 ? "too few cells left to sacrifice" : "armed: fires when phages crowd in";
        if (sel.type === "M") line2 = `slows phages by ${Math.round(d.slow[sel.lvl] * 100)}%`;
        wrap(ctx, line2, x, iy + 24, PW, 14, `500 11px ${U.SANS}`, c.dim);
        if (sel.type === "C" && sel.lvl === 2) U.text(ctx, "RNA targeting: hits shelled Jumbo", x, iy + 56, `500 10px ${U.SANS}`, c.p[5], "left");
        const upc = sel.lvl < 2 ? d.up[sel.lvl] : null;
        ctx.fillStyle = U.alpha(c.accent, S.hoverBtn === "up" ? 0.3 : 0.14); U.roundRect(ctx, x, 534, 98, 26, 6); ctx.fill();
        U.text(ctx, upc ? `U upgrade ${upc}` : "max level", x + 49, 547, `700 10px ${U.MONO}`, upc && S.atp >= upc ? c.ink : c.faint);
        ctx.fillStyle = U.alpha(c.bad, S.hoverBtn === "sell" ? 0.3 : 0.12); U.roundRect(ctx, x + 104, 534, 52, 26, 6); ctx.fill();
        U.text(ctx, `X +${Math.floor(sel.invested * 0.7)}`, x + 130, 547, `700 10px ${U.MONO}`, c.ink);
      } else if (P.cells.has(S.cur.c + "," + S.cur.r)) wrap(ctx, "Phage route: defenses go on the cells beside it.", x, iy + 6, PW, 14, `500 11px ${U.SANS}`, c.dim);
      else wrap(ctx, "Empty site. Press 1–4 or click a defense above to build here.", x, iy + 6, PW, 14, `500 11px ${U.SANS}`, c.dim);
      ctx.fillStyle = U.alpha(c.ink, S.hoverBtn === "fast" ? 0.12 : 0.05); U.roundRect(ctx, x, 568, PW, 24, 6); ctx.fill();
      U.text(ctx, `F speed ${S.fast ? "×2" : "×1"}  ·  streak ${S.streak}`, x + PW / 2, 580, `600 10px ${U.MONO}`, S.fast ? c.accent : c.dim);
    }

    function wrap(ctx, s, x, y, w, lh, font, col) {
      ctx.font = font; const words = s.split(" "); let line = "", yy = y;
      for (const wd of words) {
        const test = line ? line + " " + wd : wd;
        if (ctx.measureText(test).width > w && line) { U.text(ctx, line, x, yy, font, col, "left"); line = wd; yy += lh; }
        else line = test;
      }
      if (line) U.text(ctx, line, x, yy, font, col, "left");
    }
  }

  /* ---------- phage sprite: icosahedral head, tail and fibres (tail points the way it travels) ---------- */
  function drawPhage(ctx, c, p, t, label) {
    const T = TYPES[p.type], r = T.r, col = strainCol(c, p.key);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    const bob = Math.sin(p.wob) * 1.2;
    if (p.slow < 1) { ctx.fillStyle = U.alpha(c.p[3], 0.25); ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, 6.283); ctx.fill(); }
    const hx = -r * 0.9, tl = r * 1.3;
    ctx.strokeStyle = U.alpha(c.ink, 0.7); ctx.lineWidth = Math.max(1.2, r * 0.22); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx + r + tl, 0); ctx.stroke();
    ctx.lineWidth = 1;
    const fx = hx + r + tl, sp = Math.sin(p.wob * 1.5) * 0.3;
    for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx + r * 0.5, s * (r * 0.6 + sp * r)); ctx.lineTo(fx + r * 0.9, s * r * 0.7); ctx.stroke(); }
    // head: hexagon outline of an icosahedron
    const ry = p.type === "T" ? r * 0.8 : r, rx = p.type === "T" ? r * 1.15 : r;
    ctx.fillStyle = p.hitT > 0 ? c.ink : U.alpha(col, 0.85); ctx.strokeStyle = col; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(hx + Math.cos(a) * rx, bob + Math.sin(a) * ry); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.bg, 0.5); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(hx - rx * 0.5, bob - ry * 0.85); ctx.lineTo(hx, bob); ctx.lineTo(hx - rx * 0.5, bob + ry * 0.85); ctx.moveTo(hx, bob); ctx.lineTo(hx + rx, bob); ctx.stroke();
    if (p.type === "T") { // glucosylated DNA: sugar dots on the head
      ctx.fillStyle = c.accent2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(hx - rx * 0.4 + i * rx * 0.4, bob - ry - 3, 1.6, 0, 6.283); ctx.fill(); }
    }
    if (p.type === "J" && p.shell > 0) { // the protein shell building around its DNA
      const f = Math.min(1, p.shell / SHELL_TIME);
      ctx.strokeStyle = U.alpha(c.ink, f >= 1 ? 0.85 : 0.5); ctx.lineWidth = f >= 1 ? 2.4 : 1.6;
      ctx.beginPath(); ctx.arc(hx, bob, r + 4, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
    }
    ctx.restore();
    if (label) {
      U.text(ctx, `${p.key[0]}v${p.key.slice(1)}`, p.x, p.y - r - 9, `700 8px ${U.MONO}`, U.alpha(col, 0.95));
      if (p.hp < p.max) {
        const w = r * 2 + 4;
        ctx.fillStyle = U.alpha(c.ink, 0.15); ctx.fillRect(p.x - w / 2, p.y + r + 5, w, 3);
        ctx.fillStyle = p.hp / p.max > 0.4 ? c.good : c.bad; ctx.fillRect(p.x - w / 2, p.y + r + 5, w * Math.max(0, p.hp / p.max), 3);
      }
    }
  }

  /* ---------------- attract-mode preview ---------------- */
  function preview(ctx, t, w, h, c) {
    const pts = [[-10, 40], [110, 40], [110, 112], [230, 112], [230, 60], [300, 60]];
    const segs = []; let len = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push({ a: pts[i], b: pts[i + 1], l, s0: len }); len += l; }
    const at = (s) => { for (const g of segs) if (s <= g.s0 + g.l) { const f = (s - g.s0) / g.l; return { x: g.a[0] + (g.b[0] - g.a[0]) * f, y: g.a[1] + (g.b[1] - g.a[1]) * f, ang: Math.atan2(g.b[1] - g.a[1], g.b[0] - g.a[0]) }; } return { x: 300, y: 60, ang: 0 }; };
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = U.alpha(c.ink, 0.08); ctx.lineWidth = 22;
    ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.good, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(300, 60, 14, 0, 6.283); ctx.stroke();
    const towers = [[170, 80, c.accent], [60, 72, c.p[4]], [260, 100, c.p[3]]];
    for (const [x, y, col] of towers) { ctx.fillStyle = U.alpha(col, 0.2); ctx.strokeStyle = col; ctx.lineWidth = 1.5; U.roundRect(ctx, x - 10, y - 10, 20, 20, 5); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = c.p[1]; U.roundRect(ctx, 164, 62, 6, 6, 1.5); ctx.fill(); ctx.fillStyle = c.p[2]; U.roundRect(ctx, 171, 62, 6, 6, 1.5); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const s = ((t * 40 + i * 70) % (len + 40)) - 20;
      if (s < 0 || s > len - 10) continue;
      const q = at(s), key = i % 3 === 1 ? "T1" : "L1";
      const p = { type: key[0], key, x: q.x, y: q.y, ang: q.ang, wob: t * 4 + i, hp: 1, max: 1, shell: 0, slow: 1, hitT: 0 };
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(0.8, 0.8); ctx.translate(-q.x, -q.y); drawPhage(ctx, c, p, t, false); ctx.restore();
      if (U.dist(q.x, q.y, 170, 80) < 70 && Math.sin(t * 9 + i) > 0.2) { ctx.strokeStyle = c.p[TYPES[key[0]].col]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(170, 80); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      else if (U.dist(q.x, q.y, 60, 72) < 60 && key === "L1" && Math.sin(t * 13 + i) > 0.5) { ctx.strokeStyle = c.p[4]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(60, 72); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
    ctx.restore();
  }

  BA.register({
    id: "phage", title: "Phage Siege", hue: "#ff8a5c",
    tagline: "Build bacterial immune defenses and keep phage waves off the chromosome.",
    kicker: "Bacterial immunity · tower defense",
    controls: [["← ↑ → ↓", "move the site cursor"], ["Click", "pick a site or a panel button"], ["1 2 3 4", "build restriction, CRISPR, Abi, masking"],
      ["U", "upgrade the selected defense"], ["X", "recycle it for ATP"], ["Space", "send the next wave early for bonus ATP"], ["F", "toggle double speed"]],
    modes: [
      { id: "colony", label: "Colony", note: "A long zig-zag route through a dense colony to the chromosome." },
      { id: "biofilm", label: "Biofilm", note: "A spiral route through a biofilm. Different choke points, same 18 waves." },
    ],
    howto: `<p>Phages land at the edge of the colony and follow the route to the <b>chromosome</b>. Each one that gets there infects and lyses cells: Lytic and Swarm phages cost 1 cell, T4-like 2, Jumbo 4. Lose all 20 and the colony is lysed. Hold out through 18 waves to win.</p>
      <p>Pick a site beside the route and press <b>1–4</b> to build with ATP. Kills and cleared waves earn ATP; waves with no leaks build a bonus streak. <b>Space</b> calls the next wave early for extra ATP.</p>
      <p><b>Restriction</b> is cheap and fast but useless on T4-like phages. <b>CRISPR</b> is weak until it stores a spacer from a strain, then hits that strain hard; escape mutants (v2, v3…) force it to learn again. <b>Abi</b> fires on its own when phages crowd around it, wiping them all out but sacrificing a cell. <b>Masking</b> slows phages down. Jumbo phages wall off their DNA a few seconds after they arrive, so slow them and hit them early, trap them with Abi, or upgrade CRISPR to level 3.</p>`,
    biology: `<p><b>Restriction–modification.</b> Many bacteria pair a restriction enzyme, which cuts DNA at a short recognition sequence, with a methyltransferase that marks the same sequence on the cell's own DNA. Unmarked phage DNA gets cut. Some phages fight back by chemically modifying their own DNA; T4 replaces cytosine with glucosylated hydroxymethylcytosine, which many restriction enzymes cannot cut.</p>
      <p><b>CRISPR-Cas is adaptive immunity.</b> During adaptation, Cas proteins capture a short piece of phage DNA and insert it as a new spacer at the leader end of the CRISPR array. The array is transcribed and processed into crRNAs that guide Cas nucleases to matching DNA (interference). Many CRISPR types also require a short PAM motif next to the matching sequence, so a single mutation in the protospacer or the PAM lets an escape mutant slip past an old spacer until the cell acquires a new one.</p>
      <p><b>Abortive infection and receptor changes.</b> Abi systems make an infected cell shut down or die before the phage can finish replicating, so the phage's offspring never reach neighbors: an altruistic sacrifice that protects the population. Bacteria can also change, hide or mask the surface receptors that phages bind, so fewer phages manage to attach and inject.</p>
      <p><b>Jumbo phages build a shell.</b> Some very large phages assemble a nucleus-like protein compartment around their replicating DNA, which shields it from DNA-targeting defenses such as restriction enzymes and DNA-targeting CRISPR. Their messenger RNA still has to leave the shell to be translated, so RNA-targeting CRISPR systems can still interfere.</p>
      <p><b>Simplified here:</b> real defenses act inside each infected cell, not from neighboring sites, and spacer acquisition is far rarer than in the game. Damage numbers, shell timing and the strain names are invented. The arms race is real: phages keep evolving counter-defenses such as DNA modification, anti-CRISPR proteins and escape mutations, and bacteria keep evolving new defenses.</p>`,
    preview,
    create,
  });
})();
