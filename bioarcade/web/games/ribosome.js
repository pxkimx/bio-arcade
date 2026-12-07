/* Ribosome Rush: deliver the right aminoacyl-tRNA to the A site before the ribosome stalls. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  /* ---- the genetic code (NCBI table 1, base order U C A G) ---- */
  const B = "UCAG";
  const STD_AA = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const STD = {};
  for (let i = 0; i < 64; i++) STD[B[i >> 4] + B[(i >> 2) & 3] + B[i & 3]] = STD_AA[i];
  const NAME = { A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", Q: "Gln", E: "Glu", G: "Gly", H: "His", I: "Ile", L: "Leu", K: "Lys",
    M: "Met", F: "Phe", P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val" };
  // side-chain class, for bead colours: hydrophobic, polar, basic, acidic, (other), glycine
  const CLASS = { A: 0, V: 0, L: 0, I: 0, M: 0, F: 0, W: 0, P: 0, G: 5, S: 1, T: 1, C: 1, Y: 1, N: 1, Q: 1, K: 2, R: 2, H: 2, D: 3, E: 3 };
  const PAIR = { A: "U", U: "A", G: "C", C: "G" };
  const anti = (cod) => cod.split("").reverse().map((b) => PAIR[b]).join(""); // anticodon, written 5'->3'

  /* ---- organisms for "Recoded" mode (real variant codes; NCBI tables 4, 12, 6 and 2) ---- */
  const ORGS = [
    { name: "E. coli", sub: "standard code", changes: {} },
    { name: "Mycoplasma", sub: "UGA reads Trp", changes: { UGA: "W" } },
    { name: "Candida albicans", sub: "CUG reads Ser", changes: { CUG: "S" } },
    { name: "Tetrahymena", sub: "UAA and UAG read Gln", changes: { UAA: "Q", UAG: "Q" } },
    { name: "Human mitochondria", sub: "UGA reads Trp, AUA reads Met", changes: { UGA: "W", AUA: "M" }, avoid: ["AGA", "AGG"] },
  ];
  const codeFor = (org) => Object.assign({}, STD, org.changes);

  const PITCH = 80, MY = 300, PX = 480; // codon spacing, mRNA y, P-site x
  const CARD_X = (i) => 240 * (i + 1) - 100, CARD_Y = 430;

  function create(api) {
    const recode = api.mode === "recode";
    const codeMode = api.mode === "code";
    const S = {
      level: 1, lives: 3, combo: 0, proteins: 0, made: 0, mis: 0, rescued: 0, longest: 0,
      seq: [], p: 0, shift: 0, phase: "enter", phaseT: 0, timer: 0, dwell: 4,
      chain: [], bad: new Set(), cards: [], hover: -1, orgIdx: 0, org: ORGS[0], code: STD, clean: true, orfStart: 0, orfEnd: 0,
      ptRNA: null, atRNA: null, etRNA: null, released: [], relDone: false, premature: false,
    };

    function hud() {
      api.hud({ Level: S.level, Fidelity: "♥".repeat(Math.max(0, S.lives)) + "·".repeat(Math.max(0, 3 - S.lives)), Protein: `${S.chain.length} aa`, Code: recode ? S.org.name : null });
    }

    function newMessage() {
      if (recode) { // from level 2, each mRNA comes from a random organism
        const pool = S.level < 2 ? [0] : [1, 2, 3, 4, 0];
        let i = U.pick(pool); if (pool.length > 1 && i === S.orgIdx) i = U.pick(pool);
        S.orgIdx = i; S.org = ORGS[i]; S.code = codeFor(S.org);
        if (S.level >= 2) api.toast(`${S.org.name}: ${S.org.sub}`, i ? "warn" : "");
      }
      const code = S.code, avoid = new Set(S.org.avoid || []);
      const sense = Object.keys(code).filter((k) => code[k] !== "*" && !avoid.has(k) && k !== "AUG");
      const stops = Object.keys(code).filter((k) => code[k] === "*" && !avoid.has(k));
      const reassigned = Object.keys(S.org.changes);
      const len = Math.min(26, 5 + S.level * 2 + U.rint(0, 2));
      const orf = ["AUG"];
      for (let i = 0; i < len; i++) orf.push(reassigned.length && Math.random() < 0.3 ? U.pick(reassigned) : U.pick(sense));
      orf.push(U.pick(stops));
      const rb = () => Array.from({ length: 3 }, () => U.pick(B)).join("");
      const utr5 = [rb(), rb(), "AGG", "AGG", rb(), rb()]; // a Shine-Dalgarno-like run upstream of the start
      const utr3 = Array.from({ length: 9 }, rb);
      S.seq = utr5.concat(orf, utr3);
      S.orfStart = utr5.length; S.orfEnd = utr5.length + orf.length - 1;
      S.p = S.orfStart; S.shift = 0; S.chain = ["M"]; S.bad = new Set(); S.clean = true;
      S.ptRNA = { anti: anti("AUG") }; // the chain is drawn from its 3' end
      S.atRNA = null; S.etRNA = null;
      S.dwell = Math.max(1.15, 4.2 - 0.32 * (S.level - 1));
      S.phase = "enter"; S.phaseT = 0;
      hud();
    }

    function makeCards() {
      const cod = S.seq[S.p + 1], code = S.code, aa = code[cod];
      const cards = [aa === "*" ? { rf: true, ok: true } : { aa, anti: anti(cod), ok: true }];
      const used = new Set([aa === "*" ? "RF" : aa]);
      // trap in recoded genomes: the codon's standard meaning
      if (STD[cod] !== aa) {
        if (STD[cod] === "*") cards.push({ rf: true, ok: false, trap: true });
        else cards.push({ aa: STD[cod], anti: anti(cod), ok: false, trap: true });
        used.add(STD[cod] === "*" ? "RF" : STD[cod]);
      }
      // near-cognates: one mismatch at codon position 1 or 2 (never the wobble position)
      const near = [];
      for (const pos of [0, 1]) for (const b of B) {
        if (b === cod[pos]) continue;
        const nc = cod.slice(0, pos) + b + cod.slice(pos + 1);
        if (code[nc] !== "*") near.push(nc);
      }
      U.shuffle(near);
      if (aa !== "*" && !used.has("RF") && Math.random() < 0.14) { cards.push({ rf: true, ok: false }); used.add("RF"); }
      while (cards.length < 3 && near.length) {
        const nc = near.pop();
        if (used.has(code[nc])) continue;
        cards.push({ aa: code[nc], anti: anti(nc), ok: false }); used.add(code[nc]);
      }
      let guard = 0;
      while (cards.length < 3 && guard++ < 500) { // fallback: any other amino acid
        const nc = U.pick(Object.keys(code));
        if (code[nc] === "*" || used.has(code[nc])) continue;
        cards.push({ aa: code[nc], anti: anti(nc), ok: false }); used.add(code[nc]);
      }
      S.cards = U.shuffle(cards);
      S.timer = S.dwell;
    }

    function choose(i) {
      if (S.phase !== "choose" || !S.cards[i]) return;
      const cd = S.cards[i], cod = S.seq[S.p + 1];
      if (cd.ok) {
        S.combo++;
        const pts = 10 + 2 * Math.min(S.combo, 20) + Math.round(S.timer * 4);
        api.add(pts); api.float(PX + PITCH, 200, `+${pts}`, api.c.good); api.sfx(cd.rf ? "power" : "good");
        S.made++;
        if (cd.rf) { S.phase = "release"; S.phaseT = 0; S.relDone = false; return; }
        S.atRNA = { aa: cd.aa, anti: cd.anti, from: i };
      } else {
        S.combo = 0; S.lives--; S.mis++; S.clean = false;
        api.sfx("bad"); api.shake(); api.ring(PX + PITCH, MY, api.c.bad, 50);
        const right = S.code[cod];
        const where = STD[cod] !== right ? ` in ${S.org.name}` : "";
        const hint = right === "*" ? `${cod} is a stop codon${where}: a release factor reads it` : `${cod} codes for ${NAME[right]}${where}`;
        api.toast(cd.trap ? `Wrong code! ${hint}` : `Misincorporation: ${hint}`, "bad");
        if (cd.rf) { S.phase = "release"; S.phaseT = 0; S.relDone = false; S.premature = true; hud(); return; }
        S.atRNA = { aa: cd.aa, anti: cd.anti, from: i, bad: true };
      }
      S.phase = "deliver"; S.phaseT = 0;
      hud();
    }

    function stall() {
      S.combo = 0; S.lives--; S.rescued++;
      api.sfx("bad"); api.shake();
      api.toast("Ribosome stalled: tmRNA rescues it and the unfinished protein is destroyed", "bad");
      S.released.push({ chain: S.chain.slice(), bad: true, t: 0 });
      S.phase = "stall"; S.phaseT = 0; hud();
    }

    newMessage();

    return {
      _S: S, // for tests
      update(dt, input) {
        const c = api.c;
        S.phaseT += dt;
        for (const r of S.released) r.t += dt;
        S.released = S.released.filter((r) => r.t < 1.6);
        if (S.etRNA) { S.etRNA.alpha -= dt * 1.6; S.etRNA.lift += dt * 90; if (S.etRNA.alpha <= 0) S.etRNA = null; }

        if (S.lives <= 0 && S.phase !== "dead") {
          api.over({ title: "Translation halted", kicker: `Level ${S.level}`, lines: [
            `${S.proteins} protein${S.proteins === 1 ? "" : "s"} finished`,
            `${S.made} correct deliveries, ${S.mis} wrong`,
            `${S.rescued} stall${S.rescued === 1 ? "" : "s"} rescued by tmRNA`, `Longest protein: ${S.longest} aa`] });
          S.phase = "dead";
        }
        if (S.phase === "dead") return;

        if (S.phase === "enter") { if (S.phaseT > 0.5) { S.phase = "choose"; makeCards(); } return; }

        if (S.phase === "choose") {
          S.timer -= dt;
          if (S.timer < 1.0 && Math.floor(S.timer * 4) !== Math.floor((S.timer + dt) * 4)) api.sfx("tick");
          const keys = [["arrowleft", "1", "a"], ["arrowdown", "2", "s", "arrowup", " "], ["arrowright", "3", "d"]];
          keys.forEach((ks, i) => { if (input.anyHit(...ks)) choose(i); });
          S.hover = -1;
          S.cards.forEach((cd, i) => {
            const x = CARD_X(i);
            if (input.mouse.x > x && input.mouse.x < x + 200 && input.mouse.y > CARD_Y && input.mouse.y < CARD_Y + 150) {
              S.hover = i; if (input.mouse.clicked) choose(i);
            }
          });
          if (S.phase === "choose" && S.timer <= 0) stall();
          return;
        }
        if (S.phase === "deliver") {
          if (S.phaseT >= 0.22) { // peptide bond: the chain moves onto the A-site tRNA
            S.chain.push(S.atRNA.aa);
            if (S.atRNA.bad) S.bad.add(S.chain.length - 1);
            S.phase = "translocate"; S.phaseT = 0; hud();
          }
          return;
        }
        if (S.phase === "translocate") {
          S.shift = U.ease(S.phaseT / 0.26) * PITCH;
          if (S.phaseT >= 0.26) {
            S.shift = 0; S.p++;
            S.etRNA = Object.assign({}, S.ptRNA, { alpha: 1, lift: 0 });
            S.ptRNA = { anti: S.atRNA.anti, bad: S.atRNA.bad }; S.atRNA = null;
            S.phase = "choose"; makeCards();
          }
          return;
        }
        if (S.phase === "release") {
          if (!S.relDone) {
            S.relDone = true;
            const full = !S.premature;
            S.released.push({ chain: S.chain.slice(), bad: !full, badSet: S.bad, t: 0 });
            if (full) {
              S.proteins++;
              S.longest = Math.max(S.longest, S.chain.length);
              const bonus = (50 + 5 * S.chain.length) * (S.clean ? 2 : 1);
              api.add(bonus); api.float(PX, 110, `${S.clean ? "Perfect! " : ""}+${bonus}`, c.accent, 22);
              api.burst(PX, 150, c.accent, 26, 220);
              if (S.proteins % 2 === 0) { S.level++; api.sfx("level"); api.toast(`Level ${S.level}: the ribosome speeds up`, "good"); }
            } else api.toast("Premature stop: a release factor freed a truncated protein", "bad");
            S.premature = false; S.chain = []; hud();
          }
          if (S.phaseT > 0.9 && S.lives > 0) newMessage();
          return;
        }
        if (S.phase === "stall" && S.phaseT > 1.1 && S.lives > 0) newMessage();
      },

      draw(ctx) {
        const c = api.c;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        drawRibosome(ctx, c);
        drawMRNA(ctx, c, S);
        const off = -S.shift;
        const alive = S.phase !== "release" && S.phase !== "stall";
        if (S.etRNA) drawTRNA(ctx, c, PX - PITCH + off, MY - 18 - S.etRNA.lift, S.etRNA, S.etRNA.alpha, codeMode);
        if (S.ptRNA && alive) drawTRNA(ctx, c, PX + off, MY - 18, S.ptRNA, 1, codeMode);
        if (S.atRNA && alive) {
          const t = S.phase === "deliver" ? U.ease(S.phaseT / 0.22) : 1;
          const x = U.lerp(CARD_X(S.atRNA.from) + 100, PX + PITCH, t) + (S.phase === "translocate" ? off : 0);
          drawTRNA(ctx, c, x, U.lerp(CARD_Y + 60, MY - 18, t), S.phase === "translocate" ? { anti: S.atRNA.anti, bad: S.atRNA.bad } : S.atRNA, 1, codeMode);
        }
        if (S.chain.length && alive) {
          const holder = S.phase === "translocate" ? PX + PITCH + off : PX + off;
          drawChain(ctx, c, holder, MY - 112, S.chain, S.bad, api.t);
        }
        for (const r of S.released) {
          ctx.save(); ctx.globalAlpha = Math.max(0, 1 - r.t / 1.6);
          drawChain(ctx, c, PX - r.t * 40, MY - 112 - r.t * 160, r.chain, r.badSet || new Set(), api.t);
          if (r.bad) U.text(ctx, "✕", PX + 16 - r.t * 40, MY - 120 - r.t * 160, `700 20px ${U.SANS}`, c.bad);
          ctx.restore();
        }
        if (S.phase === "choose") {
          const pulse = 0.5 + 0.5 * Math.sin(api.t * 8);
          ctx.strokeStyle = U.alpha(c.accent, 0.4 + 0.4 * pulse); ctx.lineWidth = 2;
          U.roundRect(ctx, PX + PITCH - 38, MY - 16, 76, 34, 9); ctx.stroke();
          const f = Math.max(0, S.timer / S.dwell);
          ctx.fillStyle = c.line; U.roundRect(ctx, 140, 400, 680, 8, 4); ctx.fill();
          ctx.fillStyle = f < 0.3 ? c.bad : f < 0.6 ? c.warn : c.accent;
          U.roundRect(ctx, 140, 400, Math.max(8, 680 * f), 8, 4); ctx.fill();
          U.text(ctx, "A-SITE DWELL", 140, 388, `600 10px ${U.MONO}`, c.faint, "left");
          if (recode) U.text(ctx, `${S.org.name} · ${S.org.sub}`, 820, 388, `600 11px ${U.MONO}`, S.orgIdx ? c.warn : c.faint, "right");
          S.cards.forEach((cd, i) => drawCard(ctx, c, CARD_X(i), CARD_Y, cd, i, S.hover === i, codeMode));
          const cod = S.seq[S.p + 1];
          U.text(ctx, "A SITE READS", 40, 40, `600 11px ${U.MONO}`, c.faint, "left");
          U.text(ctx, `5'-${cod}-3'`, 40, 66, `700 26px ${U.MONO}`, c.ink, "left");
        }
        U.text(ctx, `COMBO ×${S.combo}`, 920, 40, `600 12px ${U.MONO}`, S.combo > 4 ? c.accent : c.faint, "right");
      },
    };
  }

  /* ---------------- drawing ---------------- */
  function drawRibosome(ctx, c) {
    ctx.save();
    ctx.fillStyle = U.alpha(c.p[2], c.dark ? 0.16 : 0.12);
    ctx.strokeStyle = U.alpha(c.p[2], 0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(PX + 40, MY - 40, 200, 140, 0, Math.PI, 0); ctx.lineTo(PX + 240, MY - 26);
    ctx.quadraticCurveTo(PX + 40, MY - 6, PX - 160, MY - 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.p[2], 0.25); ctx.lineWidth = 18; ctx.lineCap = "round"; // exit tunnel
    ctx.beginPath(); ctx.moveTo(PX, MY - 110); ctx.lineTo(PX - 4, MY - 178); ctx.stroke();
    U.text(ctx, "large subunit", PX + 200, MY - 150, `600 10px ${U.MONO}`, U.alpha(c.ink, 0.35));
    ctx.fillStyle = U.alpha(c.p[3], c.dark ? 0.16 : 0.12); ctx.strokeStyle = U.alpha(c.p[3], 0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(PX + 40, MY + 30, 175, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    [["E", PX - PITCH], ["P", PX], ["A", PX + PITCH]].forEach(([l, x]) => {
      ctx.fillStyle = U.alpha(c.ink, 0.05); U.roundRect(ctx, x - 36, MY - 104, 72, 80, 10); ctx.fill();
      U.text(ctx, l, x, MY + 56, `700 13px ${U.MONO}`, U.alpha(c.ink, 0.45));
    });
    ctx.restore();
  }

  function drawMRNA(ctx, c, S) {
    const off = -S.shift;
    ctx.strokeStyle = c.faint; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, MY + 16); ctx.lineTo(960, MY + 16); ctx.stroke();
    for (let i = S.p - 7; i <= S.p + 8; i++) {
      const cod = S.seq[i]; if (!cod) continue;
      const x = PX + (i - S.p) * PITCH + off;
      const inOrf = i >= S.orfStart && i <= S.orfEnd;
      ctx.globalAlpha = inOrf ? 1 : 0.4;
      for (let k = 0; k < 3; k++) {
        const bx = x - 34 + k * 23;
        ctx.fillStyle = U.alpha(c[cod[k]], c.dark ? 0.22 : 0.16); U.roundRect(ctx, bx, MY - 12, 21, 26, 5); ctx.fill();
        ctx.strokeStyle = c[cod[k]]; ctx.lineWidth = 1.5; ctx.stroke();
        U.text(ctx, cod[k], bx + 10.5, MY + 1, `700 15px ${U.MONO}`, c[cod[k]]);
      }
      ctx.globalAlpha = 1;
      if (i === S.orfStart) U.text(ctx, "START", x, MY + 34, `600 9px ${U.MONO}`, c.faint);
      if (i === S.orfEnd) U.text(ctx, "STOP", x, MY + 34, `600 9px ${U.MONO}`, c.faint);
    }
    U.text(ctx, "5'", 14, MY + 1, `600 12px ${U.MONO}`, c.faint);
    U.text(ctx, "3'", 946, MY + 1, `600 12px ${U.MONO}`, c.faint);
  }

  const aaColor = (c, aa) => (aa ? c.p[CLASS[aa] ?? 4] : c.faint);
  const onBead = (c) => (c.dark ? "#081a1c" : "#fff");

  // tRNA: anticodon at the bottom (y = anticodon centre), amino acid on the 3' end at the top right
  function drawTRNA(ctx, c, x, y, t, alpha, hideAnti) {
    ctx.save(); ctx.globalAlpha = Math.max(0, alpha);
    const col = t.bad ? c.bad : c.p[0];
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.fillStyle = U.alpha(col, 0.12);
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 10); ctx.lineTo(x - 26, y - 46); ctx.quadraticCurveTo(x - 26, y - 60, x - 12, y - 62);
    ctx.lineTo(x + 18, y - 62); ctx.quadraticCurveTo(x + 30, y - 62, x + 30, y - 74); ctx.lineTo(x + 30, y - 82);
    ctx.lineTo(x + 16, y - 82); ctx.lineTo(x + 16, y - 76); ctx.lineTo(x - 10, y - 76);
    ctx.quadraticCurveTo(x - 40, y - 76, x - 40, y - 46); ctx.lineTo(x - 40, y - 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    const ac = t.anti ? t.anti.split("").reverse().join("") : ""; // 3'->5', left to right under the codon
    for (let k = 0; k < 3 && ac; k++) {
      const bx = x - 34 + k * 23;
      ctx.fillStyle = U.alpha(c[ac[k]], 0.25); U.roundRect(ctx, bx, y - 12, 21, 20, 4); ctx.fill();
      if (!hideAnti) U.text(ctx, ac[k], bx + 10.5, y - 2, `700 12px ${U.MONO}`, c[ac[k]]);
    }
    if (t.aa) {
      ctx.fillStyle = aaColor(c, t.aa); ctx.beginPath(); ctx.arc(x + 23, y - 94, 12, 0, 6.283); ctx.fill();
      U.text(ctx, t.aa, x + 23, y - 93, `700 12px ${U.MONO}`, onBead(c));
    }
    ctx.restore();
  }

  function drawChain(ctx, c, x, y, chain, bads, t) {
    const n = chain.length;
    for (let i = n - 1, k = 0; i >= 0 && k < 18; i--, k++) {
      const s = k * 22; // newest residue at the tRNA, older ones up the tunnel and out to the left
      const px = x - Math.max(0, s - 60) * 0.9 + Math.sin(s / 30 + t * 2) * 4;
      const py = y - Math.min(s, 60) - Math.max(0, s - 60) * 0.35;
      ctx.fillStyle = bads.has(i) ? c.bad : aaColor(c, chain[i]);
      ctx.beginPath(); ctx.arc(px, py, 10, 0, 6.283); ctx.fill();
      U.text(ctx, chain[i], px, py + 1, `700 11px ${U.MONO}`, onBead(c));
    }
  }

  function drawCard(ctx, c, x, y, cd, i, hover, codeMode) {
    ctx.save();
    ctx.translate(0, hover ? -6 : 0);
    ctx.fillStyle = c.panel; ctx.strokeStyle = hover ? c.accent : c.line; ctx.lineWidth = hover ? 2 : 1;
    U.roundRect(ctx, x, y, 200, 150, 16); ctx.fill(); ctx.stroke();
    U.text(ctx, `${["←", "↓", "→"][i]}  ${i + 1}`, x + 100, y + 136, `600 11px ${U.MONO}`, c.faint);
    if (cd.rf) {
      ctx.fillStyle = U.alpha(c.p[1], 0.2); ctx.strokeStyle = c.p[1]; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 70, y + 30); ctx.lineTo(x + 130, y + 30); ctx.lineTo(x + 118, y + 80); ctx.lineTo(x + 82, y + 80); ctx.closePath(); ctx.fill(); ctx.stroke();
      U.text(ctx, "STOP", x + 100, y + 55, `800 13px ${U.MONO}`, c.p[1]);
      U.text(ctx, "Release factor", x + 100, y + 104, `600 15px ${U.SANS}`, c.ink);
    } else {
      const ac = cd.anti.split("").reverse().join("");
      if (!codeMode) {
        U.text(ctx, "3'", x + 30, y + 40, `600 10px ${U.MONO}`, c.faint);
        U.text(ctx, "5'", x + 170, y + 40, `600 10px ${U.MONO}`, c.faint);
        for (let k = 0; k < 3; k++) {
          const bx = x + 45 + k * 38;
          ctx.fillStyle = U.alpha(c[ac[k]], 0.2); U.roundRect(ctx, bx, y + 22, 34, 36, 7); ctx.fill();
          ctx.strokeStyle = c[ac[k]]; ctx.lineWidth = 1.5; ctx.stroke();
          U.text(ctx, ac[k], bx + 17, y + 41, `700 20px ${U.MONO}`, c[ac[k]]);
        }
        U.text(ctx, "ANTICODON", x + 100, y + 70, `600 9px ${U.MONO}`, c.faint);
      }
      const by = codeMode ? y + 62 : y + 100, r = codeMode ? 22 : 14;
      ctx.fillStyle = aaColor(c, cd.aa); ctx.beginPath(); ctx.arc(x + 50, by, r, 0, 6.283); ctx.fill();
      U.text(ctx, cd.aa, x + 50, by + 1, `700 ${codeMode ? 20 : 13}px ${U.MONO}`, onBead(c));
      U.text(ctx, `tRNA-${NAME[cd.aa]}`, x + 50 + r + 10, by + 1, `600 ${codeMode ? 18 : 15}px ${U.SANS}`, c.ink, "left");
    }
    ctx.restore();
  }

  /* ---------------- attract-mode preview for the cabinet ---------------- */
  function preview(ctx, t, w, h, c) {
    const pitch = 40, my = 96, cx = 150;
    const step = t * 1.4, sh = (step % 1) * pitch, n0 = Math.floor(step);
    ctx.fillStyle = U.alpha(c.p[2], 0.18); ctx.beginPath(); ctx.ellipse(cx + 20, my - 14, 100, 70, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = U.alpha(c.p[3], 0.18); ctx.beginPath(); ctx.ellipse(cx + 20, my + 14, 90, 26, 0, 0, 6.283); ctx.fill();
    const seq = "AUGGCUAAAGAUUUCGGCUGGCUGAGCCAAUAAGGUACC";
    for (let i = -5; i < 7; i++) for (let k = 0; k < 3; k++) {
      const b = seq[((((n0 + i) * 3 + k) % seq.length) + seq.length) % seq.length];
      ctx.fillStyle = c[b]; U.roundRect(ctx, cx + i * pitch - sh + k * 12 - 17, my - 6, 10, 13, 3); ctx.fill();
    }
    for (let k = 0; k < 9; k++) {
      const s = k * 12 + (sh / pitch) * 12;
      const px = cx - Math.max(0, s - 30) * 0.9, py = my - 26 - Math.min(s, 30) - Math.max(0, s - 30) * 0.4;
      ctx.fillStyle = c.p[(n0 - k + 60) % 6]; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 6.283); ctx.fill();
    }
  }

  BA.register({
    id: "ribosome", title: "Ribosome Rush", hue: "#3fe0c5",
    tagline: "Read each codon and deliver the right tRNA before the ribosome stalls.",
    kicker: "Translation · the genetic code",
    controls: [["← ↓ →", "deliver the left, middle or right tRNA"], ["1 2 3", "same"], ["Click", "pick a card"], ["P", "pause"]],
    modes: [
      { id: "pair", label: "Base pairing", note: "Cards show the anticodon: match it to the codon in the A site (A–U, G–C)." },
      { id: "code", label: "Codon table", note: "Cards show only the amino acid. You need to know the genetic code." },
      { id: "recode", label: "Recoded", note: "From level 2 each mRNA comes from a different organism, and some codons change meaning." },
    ],
    howto: `<p>An mRNA slides through the ribosome three bases at a time. The codon in the <b>A site</b> needs the tRNA whose <b>anticodon pairs with it</b> (A with U, G with C, read antiparallel).</p>
      <p>Pick one of three charged tRNAs before the dwell timer runs out. The wrong ones are <b>near-cognates</b>, one base off. A <b>stop codon</b> needs the <b>release factor</b>, which finishes the protein for a big bonus.</p>
      <p>A wrong tRNA puts the wrong amino acid in your protein and costs a ♥. Running out of time stalls the ribosome. Lose all three ♥ and translation halts.</p>`,
    biology: `<p><b>Decoding is a shape check.</b> The small subunit inspects the codon–anticodon helix at the first two positions; a correct match closes the subunit around the tRNA and triggers GTP hydrolysis by EF-Tu. A near-cognate tRNA usually gets rejected at that step, or by proofreading afterwards.</p>
      <p><b>The third position wobbles.</b> Crick's wobble rule lets a G in the anticodon pair with U as well as C, and modified bases such as inosine read three codons. That's why cells get by with fewer tRNA species than the 61 sense codons. The game only uses near-cognates that differ at positions 1 or 2, so there's always one right answer.</p>
      <p><b>Stop codons are read by proteins, not tRNAs.</b> In bacteria RF1 reads UAA and UAG and RF2 reads UAA and UGA; in eukaryotes eRF1 reads all three. A stalled bacterial ribosome is rescued by tmRNA (trans-translation), which tags the unfinished protein for destruction.</p>
      <p><b>The code isn't quite universal.</b> Mycoplasma and mitochondria read UGA as tryptophan; <i>Candida albicans</i> reads CUG as serine; <i>Tetrahymena</i> reads UAA and UAG as glutamine; human mitochondria also read AUA as methionine and don't use AGA/AGG for arginine. Recoded mode uses these real variant codes.</p>
      <p><b>Simplified here:</b> real ribosomes add from a few to about twenty amino acids per second, misread on the order of one codon in thousands to tens of thousands, and bacteria start each protein with a special initiator tRNA carrying formyl-methionine.</p>`,
    preview,
    create,
  });
})();
