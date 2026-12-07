/* Polymerase Sprint: copy a scrolling template strand, proofread your mistakes, and switch polymerases at DNA damage. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  const BASES = "ACGT";
  const PAIR = { A: "T", T: "A", G: "C", C: "G" };
  const P = 46;              // base spacing (px)
  const AX = 400;            // active site x
  const TY = 410;            // template backbone y
  const NY = 300;            // new-strand backbone y
  const HX = AX + 5.5 * P;   // helicase (fork junction) x
  const EXO = 2.5;           // proofreading window, in bases behind the active site
  const EARLY = 1.25;        // how far ahead (bases) a nucleotide may be added
  const STALL_T = 1.9;       // seconds before a stalled fork collapses
  const TLS_ERR = 0.12;      // TLS misinsertion chance on undamaged template
  const BTN_Y = 476, BTN_H = 54;
  const BTNS = [
    { id: "A", x: 120, w: 84 }, { id: "C", x: 216, w: 84 }, { id: "G", x: 312, w: 84 }, { id: "T", x: 408, w: 84 },
    { id: "exo", x: 540, w: 170 }, { id: "swap", x: 726, w: 170 },
  ];
  const onBead = (c) => (c.dark ? "#081a1c" : "#fff");

  function create(api) {
    const mutagen = api.mode === "mutagen";
    const S = {
      level: 1, muts: 0, combo: 0, best: 0, clean: 0, copied: 0, correct: 0, proofed: 0, bypassed: 0, collapses: 0, tlsErr: 0, okazaki: 0,
      tmpl: [], fill: [], pos: 3, next: 4, cp: 4, lastLes: 0,
      pol: "III", swapT: 0, stall: null, rewind: null, intro: 1.4, dead: false, hover: -1, flash: 0, warnedTLS: false,
    };

    const speed = () => Math.min(3.2, (mutagen ? 1.3 : 1.1) * (1 + 0.11 * (S.level - 1)));
    const polCol = (c) => (S.pol === "III" ? c.p[3] : c.p[1]);
    const xOf = (k) => AX + (k - S.pos) * P;

    function hud() {
      api.hud({ Level: S.level, Mutations: `${S.muts}/3`, Polymerase: S.pol === "III" ? "Pol III" : "TLS" });
    }

    function genOne(k) {
      if (S.tmpl[k]) return;
      const lesOn = (mutagen || S.level >= 2) && k > 12;
      const prob = Math.min(0.13, (mutagen ? 0.05 : 0.025) + 0.009 * S.level);
      const gap = mutagen ? 6 : 8;
      if (lesOn && k - S.lastLes >= gap && Math.random() < prob) {
        S.lastLes = k;
        if (Math.random() < 0.6) {
          S.tmpl[k] = { b: "T", les: "dimer" };
          S.tmpl[k + 1] = { b: "T", les: "dimer", second: true };
          S.lastLes = k + 1;
        } else S.tmpl[k] = { b: "", les: "abasic" };
        return;
      }
      S.tmpl[k] = { b: U.pick(BASES), les: null };
    }
    function ensure(k) { for (let i = 0; i <= k; i++) if (!S.tmpl[i]) genOne(i); }

    ensure(30);
    for (let k = 0; k < 4; k++) { S.tmpl[k].les = null; if (!S.tmpl[k].b) S.tmpl[k].b = "A"; S.fill[k] = { b: PAIR[S.tmpl[k].b], primer: true, perm: true, t: -9 }; }
    hud();

    const wrongFor = (right) => U.pick(BASES.split("").filter((b) => b !== right));

    /* ---------- actions ---------- */
    function place(b) {
      const c = api.c;
      if (S.next - S.pos > EARLY) { api.sfx("tick"); return; }
      const k = S.next, tl = S.tmpl[k], x = xOf(k);
      if (tl.les && S.pol === "III") { beginStall(); return; }
      let ok, guess = false, tlsSlip = false;
      if (tl.les === "abasic") { ok = true; guess = b !== "A"; }
      else {
        ok = b === PAIR[tl.b];
        if (ok && S.pol === "TLS" && !tl.les && Math.random() < TLS_ERR) { ok = false; tlsSlip = true; b = wrongFor(PAIR[tl.b]); }
      }
      S.fill[k] = { b, mis: !ok, guess, t: api.t, tls: S.pol === "TLS", les: tl.les };
      S.next++;
      if (ok) {
        S.combo++; S.best = Math.max(S.best, S.combo); S.correct++;
        const mult = Math.min(5, 1 + Math.floor(S.combo / 10));
        let pts = guess ? 2 : 10 * mult;
        if (tl.les && !guess) { pts += 40; S.bypassed++; api.float(x, NY - 60, "Bypass +40", c.accent2, 16); api.sfx("power"); }
        else api.sfx(S.combo % 10 === 0 ? "level" : "blip");
        if (guess) api.toast("Abasic site: no base to read. TLS guessed; A is the usual choice (A-rule)", "warn");
        api.add(pts);
        api.float(x, NY - 30, `+${pts}`, c.good, 14);
        api.burst(x, (NY + TY) / 2, c[b] || c.good, 8, 110, 0.45, 2.5);
        if (S.combo > 0 && S.combo % 10 === 0) { api.toast(`Combo ×${S.combo}: multiplier ×${mult}`, "good"); api.ring(x, (NY + TY) / 2, c.accent, 46); }
      } else misinsert(k, tlsSlip ? "TLS polymerase misinserted a base. Swap back to Pol III soon" : null);
    }

    function misinsert(k, why) {
      const c = api.c, x = xOf(k);
      S.combo = 0; S.flash = 0.35;
      if (S.fill[k].tls) S.tlsErr++;
      api.sfx("bad"); api.shake();
      api.burst(x, (NY + TY) / 2, c.bad, 14, 150);
      api.ring(x, (NY + TY) / 2, c.bad, 40);
      api.toast(why || (S.pol === "III" ? "Mismatch at the 3' end: press X to proofread" : "Mismatch, and TLS polymerases cannot proofread"), "bad");
    }

    function proofread() {
      const c = api.c;
      if (S.pol !== "III") { api.sfx("tick"); api.toast("TLS polymerases have no 3'→5' exonuclease. Swap back first (Space)", "warn"); return; }
      let m = -1;
      for (let k = S.next - 1; k >= S.cp; k--) if (S.fill[k] && S.fill[k].mis) { m = k; break; }
      if (m < 0) { api.sfx("tick"); api.toast("No mismatch inside the proofreading window", ""); return; }
      for (let k = m; k < S.next; k++) {
        if (S.fill[k]) api.burst(xOf(k), NY + 20, S.fill[k].mis ? c.bad : c.dim, 6, 120, 0.5, 2.5);
        S.fill[k] = null;
      }
      S.next = m; S.proofed++; S.stall = null;
      S.combo = Math.floor(S.combo / 2);
      S.rewind = { from: S.pos, to: Math.min(S.pos, m - 0.8), t: 0 };
      api.add(-5);
      api.sfx("pop"); api.ring(xOf(m), NY + 20, c.good, 36);
      api.float(xOf(m), NY - 30, "excised", c.good, 14);
    }

    function swap() {
      const c = api.c;
      S.pol = S.pol === "III" ? "TLS" : "III"; S.swapT = 0.35;
      api.sfx(S.pol === "TLS" ? "power" : "blip");
      api.ring(AX - 20, 352, polCol(c), 90);
      if (S.stall) {
        if (S.pol === "TLS") {
          S.stall = null; S.combo = 0; api.add(-30);
          api.toast("Polymerase switch: the TLS polymerase takes over at the lesion", "warn");
        }
      } else if (S.pol === "TLS" && !S.warnedTLS) { S.warnedTLS = true; api.toast("TLS polymerase on: it reads damage but slips on normal bases", "warn"); }
      hud();
    }

    function beginStall() {
      if (S.stall) return;
      S.stall = { t: 0 }; S.combo = 0;
      S.pos = Math.min(S.pos, S.next - 0.15);
      api.sfx("hit"); api.shake();
      api.ring(AX, (NY + TY) / 2, api.c.warn, 60);
      api.toast("Fork stalled at a lesion! Press Space to call a TLS polymerase", "bad");
    }

    function collapse() {
      const c = api.c, k = S.next;
      S.stall = null; S.collapses++;
      S.fill[k] = { gap: true, t: api.t };
      S.next++;
      if (S.tmpl[k].les === "dimer" && S.tmpl[k + 1] && S.tmpl[k + 1].second) { S.fill[k + 1] = { gap: true, t: api.t }; S.next++; }
      S.muts++; S.clean = 0;
      api.sfx("bad"); api.shake();
      api.burst(AX, (NY + TY) / 2, c.bad, 30, 220, 0.9, 3.5);
      api.toast(`Fork collapsed: the damage was patched with errors (${S.muts}/3)`, "bad");
      hud();
    }

    function commit(k) {
      const c = api.c, f = S.fill[k], x = xOf(k);
      S.cp = k + 1;
      if (!f) return;
      f.perm = true;
      S.copied++;
      if (f.gap) { S.clean = 0; }
      else if (f.mis) {
        S.muts++; S.clean = 0;
        api.sfx("bad"); api.shake();
        api.burst(x, (NY + TY) / 2, c.bad, 24, 200, 0.8, 3);
        api.float(x, NY - 50, "MUTATION", c.bad, 18);
        api.toast(`Permanent mutation (${S.muts}/3): it slipped past proofreading`, "bad");
        hud();
      } else {
        S.clean++;
        if (S.clean % 20 === 0) {
          S.okazaki++;
          const bonus = 100 + 25 * S.level;
          api.add(bonus); api.sfx("good");
          api.float(x, NY - 70, `Clean stretch +${bonus}`, c.accent, 20);
          api.burst(x, NY - 20, c.accent, 22, 200);
        }
      }
      if (S.copied >= S.level * 40) {
        S.level++; api.sfx("level");
        api.toast(`Level ${S.level}: the fork speeds up${S.level === 2 && !mutagen ? ". DNA damage ahead!" : ""}`, "good");
        hud();
      }
    }

    function press(id) {
      if (id === "exo") proofread();
      else if (id === "swap") swap();
      else if (!S.stall && !S.rewind) place(id);
    }

    /* ---------- loop ---------- */
    return {
      update(dt, input) {
        if (S.dead) return;
        S.swapT = Math.max(0, S.swapT - dt);
        S.flash = Math.max(0, S.flash - dt);
        ensure(Math.ceil(S.pos + 16));

        // hover over on-screen buttons
        S.hover = -1;
        const mx = input.mouse.x, my = input.mouse.y;
        BTNS.forEach((b, i) => { if (mx > b.x && mx < b.x + b.w && my > BTN_Y && my < BTN_Y + BTN_H) S.hover = i; });

        if (S.intro > 0) { S.intro -= dt; return; }

        if (S.rewind) {
          const r = S.rewind; r.t += dt;
          S.pos = U.lerp(r.from, r.to, U.ease(r.t / 0.3));
          if (r.t >= 0.3) { S.pos = r.to; S.rewind = null; }
          return;
        }

        // input
        if (input.anyHit(" ")) swap();
        if (input.anyHit("x", "backspace")) proofread();
        if (!S.stall) for (const b of BASES) if (input.hit(b.toLowerCase())) { place(b); break; }
        if (input.mouse.clicked && S.hover >= 0) press(BTNS[S.hover].id);
        if (S.rewind) return;

        if (S.stall) {
          S.stall.t += dt;
          if (S.stall.t >= STALL_T) collapse();
        } else {
          S.pos += speed() * dt;
          const tl = S.tmpl[S.next];
          if (tl && tl.les && S.pol === "III" && S.pos >= S.next - 0.15) beginStall();
          else if (S.pos > S.next + 0.5) { // nothing added in time: the polymerase inserts something wrong
            const right = tl.les === "abasic" ? "A" : PAIR[tl.b];
            S.fill[S.next] = { b: tl.les === "abasic" ? U.pick("CGT") : wrongFor(right), mis: true, t: api.t, tls: S.pol === "TLS", les: tl.les };
            S.next++;
            misinsert(S.next - 1, S.pol === "III" ? "Too slow: a wrong base slipped in. Press X to proofread" : "Too slow: a wrong base slipped in");
          }
        }
        while (S.cp < S.next && S.pos - S.cp > EXO) commit(S.cp);

        if (S.muts >= 3 && !S.dead) {
          S.dead = true;
          api.over({ title: "Error catastrophe", kicker: `Level ${S.level}`, lines: [
            `${S.copied} bases copied, ${S.correct} correct insertions`,
            `${S.proofed} mismatch${S.proofed === 1 ? "" : "es"} proofread, ${S.bypassed} lesion base${S.bypassed === 1 ? "" : "s"} bypassed`,
            `${S.collapses} fork collapse${S.collapses === 1 ? "" : "s"}, ${S.tlsErr} TLS slip${S.tlsErr === 1 ? "" : "s"}`,
            `Best combo ×${S.best} · ${S.okazaki} clean stretch${S.okazaki === 1 ? "" : "es"}`] });
        }
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        const g = ctx.createLinearGradient(0, 0, 0, 600);
        g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        if (S.flash > 0) { ctx.fillStyle = U.alpha(c.bad, S.flash * 0.25); ctx.fillRect(0, 0, 960, 600); }

        const shakeX = S.stall ? Math.sin(t * 60) * 2 : 0;
        ctx.save(); ctx.translate(shakeX, 0);
        drawExoZone(ctx, c, t);
        drawParental(ctx, c);
        drawStrands(ctx, c, t);
        drawPolymerase(ctx, c, t);
        ctx.restore();
        drawTop(ctx, c, t);
        drawButtons(ctx, c);
        if (S.intro > 0) {
          ctx.fillStyle = U.alpha(c.panel, 0.8); U.roundRect(ctx, 330, 160, 300, 64, 14); ctx.fill();
          U.text(ctx, "Primer bound · get ready", 480, 182, `700 18px ${U.SANS}`, c.ink);
          U.text(ctx, "A↔T   G↔C", 480, 206, `700 14px ${U.MONO}`, c.accent);
        } else if (S.copied < 6 && !S.stall) {
          const a = S.copied < 4 ? 1 : (6 - S.copied) / 2;
          U.text(ctx, "Press the letter that pairs with the highlighted template base", 480, 150, `600 14px ${U.SANS}`, U.alpha(c.ink, 0.8 * a));
          U.text(ctx, "Mismatch? X excises it before it leaves the dashed window", 480, 172, `600 12px ${U.SANS}`, U.alpha(c.dim, 0.9 * a));
        }
      },
    };

    /* ---------- drawing ---------- */
    function drawExoZone(ctx, c, t) {
      const x0 = AX - EXO * P, w = EXO * P - 4;
      const has = S.pol === "III";
      ctx.fillStyle = U.alpha(has ? c.good : c.bad, c.dark ? 0.07 : 0.06);
      U.roundRect(ctx, x0, NY - 6, w, TY - NY + 12, 10); ctx.fill();
      ctx.setLineDash([4, 5]); ctx.strokeStyle = U.alpha(has ? c.good : c.bad, 0.35); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      U.text(ctx, has ? "PROOFREADING WINDOW" : "NO PROOFREADING", x0 + w / 2 - 30, TY + 54, `600 9px ${U.MONO}`, U.alpha(has ? c.good : c.bad, 0.8));
    }

    function drawParental(ctx, c) {
      // ahead of the helicase the template is still paired with its parental partner
      const kmax = Math.ceil(S.pos + (960 - AX) / P) + 1;
      ctx.save();
      ctx.strokeStyle = U.alpha(c.dim, 0.45); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(HX, NY); ctx.lineTo(960, NY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(HX, NY); ctx.bezierCurveTo(HX - 80, NY - 10, HX - 120, NY - 120, HX - 260, NY - 170); ctx.stroke();
      U.text(ctx, "lagging-strand template", HX - 210, NY - 168, `600 9px ${U.MONO}`, U.alpha(c.dim, 0.7), "right");
      for (let k = Math.max(0, Math.floor(S.pos + (HX - AX) / P)); k <= kmax; k++) {
        const tl = S.tmpl[k]; if (!tl) continue;
        const x = xOf(k); if (x < HX + 8) continue;
        const pb = tl.les === "abasic" ? null : PAIR[tl.b];
        if (pb) { ctx.fillStyle = U.alpha(c[pb], 0.28); U.roundRect(ctx, x - 13, NY + 4, 26, 28, 5); ctx.fill(); U.text(ctx, pb, x, NY + 18, `700 12px ${U.MONO}`, U.alpha(c[pb], 0.75)); }
        ctx.strokeStyle = U.alpha(c.dim, 0.3); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, NY + 34); ctx.lineTo(x, TY - 46); ctx.stroke();
      }
      // helicase ring
      ctx.translate(HX, (NY + TY) / 2 - 10);
      ctx.rotate(api.t * (S.stall ? 0.3 : 1.5));
      ctx.fillStyle = U.alpha(c.p[4], c.dark ? 0.2 : 0.16); ctx.strokeStyle = U.alpha(c.p[4], 0.7); ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * 30, Math.sin(a) * 30); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      U.text(ctx, "helicase", HX, NY - 34, `600 9px ${U.MONO}`, U.alpha(c.p[4], 0.9));
    }

    function drawStrands(ctx, c, t) {
      const kmin = Math.max(0, Math.floor(S.pos - AX / P) - 1), kmax = Math.ceil(S.pos + (960 - AX) / P) + 1;
      // backbones
      ctx.strokeStyle = c.faint; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, TY); ctx.lineTo(960, TY); ctx.stroke();
      let last = -1;
      for (let k = S.next - 1; k >= 0; k--) if (S.fill[k]) { last = k; break; }
      if (last >= 0) {
        ctx.strokeStyle = polCol(c); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, NY); ctx.lineTo(xOf(last) + 14, NY); ctx.stroke();
        U.text(ctx, "3'", xOf(last) + 26, NY - 2, `700 11px ${U.MONO}`, polCol(c));
      }
      U.text(ctx, "5'", 14, NY - 14, `600 11px ${U.MONO}`, c.faint);
      U.text(ctx, "3'", 14, TY + 16, `600 11px ${U.MONO}`, c.faint);
      U.text(ctx, "5'", 946, TY + 16, `600 11px ${U.MONO}`, c.faint);

      for (let k = kmin; k <= kmax; k++) {
        const tl = S.tmpl[k]; if (!tl) continue;
        const x = xOf(k);
        if (x < -30 || x > 990) continue;
        // template base
        ctx.fillStyle = c.faint; ctx.beginPath(); ctx.arc(x, TY, 3, 0, 6.283); ctx.fill();
        if (tl.les === "abasic") {
          ctx.setLineDash([3, 3]); ctx.strokeStyle = c.warn; ctx.lineWidth = 1.5;
          U.roundRect(ctx, x - 15, TY - 42, 30, 34, 6); ctx.stroke(); ctx.setLineDash([]);
          U.text(ctx, "AP", x, TY - 25, `700 10px ${U.MONO}`, c.warn);
        } else {
          const col = c[tl.b];
          ctx.fillStyle = U.alpha(col, c.dark ? 0.22 : 0.16); U.roundRect(ctx, x - 15, TY - 42, 30, 34, 6); ctx.fill();
          ctx.strokeStyle = tl.les ? c.warn : col; ctx.lineWidth = tl.les ? 2.5 : 1.5; ctx.stroke();
          U.text(ctx, tl.b, x, TY - 24, `700 16px ${U.MONO}`, col);
          if (tl.les === "dimer" && !tl.second) { // cyclobutane link to the neighbor
            ctx.strokeStyle = c.warn; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(x + 15, TY - 34); ctx.lineTo(x + P - 15, TY - 34); ctx.moveTo(x + 15, TY - 16); ctx.lineTo(x + P - 15, TY - 16); ctx.stroke();
          }
        }
        if (tl.les && !(tl.second) && x > AX - 20) {
          const lab = tl.les === "dimer" ? "T^T dimer" : "abasic site";
          const lx = tl.les === "dimer" ? x + P / 2 : x;
          U.text(ctx, "⚠", lx, TY + 22, `700 14px ${U.SANS}`, c.warn);
          U.text(ctx, lab, lx, TY + 38, `600 9px ${U.MONO}`, c.warn);
        }
        // the nucleotide added opposite
        const f = S.fill[k];
        if (!f) continue;
        const age = U.clamp((t - f.t) / 0.18, 0, 1);
        const yIn = U.lerp(NY - 50, NY + 4, U.ease(age));
        if (f.gap) {
          ctx.setLineDash([3, 3]); ctx.strokeStyle = c.bad; ctx.lineWidth = 1.5;
          U.roundRect(ctx, x - 15, NY + 4, 30, 34, 6); ctx.stroke(); ctx.setLineDash([]);
          U.text(ctx, "?", x, NY + 21, `700 14px ${U.MONO}`, c.bad);
          continue;
        }
        ctx.save();
        if (f.mis) { ctx.translate(x + 4, yIn + 10); ctx.rotate(0.28 + Math.sin(t * 6 + k) * (f.perm ? 0 : 0.05)); ctx.translate(-x - 4, -yIn - 18); }
        const col = f.primer ? c.faint : c[f.b];
        ctx.fillStyle = f.mis ? U.alpha(c.bad, 0.22) : U.alpha(col, c.dark ? 0.85 : 0.9);
        U.roundRect(ctx, x - 15, yIn, 30, 34, 6); ctx.fill();
        ctx.strokeStyle = f.mis ? c.bad : f.guess ? c.warn : col; ctx.lineWidth = f.mis ? 2.5 : 1.5; ctx.stroke();
        U.text(ctx, f.b, x, yIn + 18, `700 16px ${U.MONO}`, f.mis ? c.bad : onBead(c));
        ctx.restore();
        ctx.fillStyle = polCol(c); ctx.beginPath(); ctx.arc(x, NY, 3, 0, 6.283); ctx.fill();
        // hydrogen bonds: two for A-T, three for G-C; none for a mismatch
        if (age >= 1 && !f.mis && tl.b) {
          const n = tl.b === "G" || tl.b === "C" ? 3 : 2;
          ctx.strokeStyle = U.alpha(c.ink, 0.45); ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
          for (let i = 0; i < n; i++) { const bx = x + (i - (n - 1) / 2) * 7; ctx.beginPath(); ctx.moveTo(bx, NY + 40); ctx.lineTo(bx, TY - 44); ctx.stroke(); }
          ctx.setLineDash([]);
        }
        if (f.mis) {
          const pulse = f.perm ? 0.6 : 0.5 + 0.5 * Math.sin(t * 10);
          U.text(ctx, "✕", x, (NY + TY) / 2 + 2, `700 14px ${U.SANS}`, U.alpha(c.bad, pulse));
        }
      }
      // target highlight
      const tk = S.next, tx = xOf(tk), within = tk - S.pos <= EARLY;
      if (S.tmpl[tk] && tx < 990) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 9);
        ctx.strokeStyle = U.alpha(S.stall ? c.bad : within ? c.accent : c.faint, within ? 0.5 + 0.5 * pulse : 0.4);
        ctx.lineWidth = 2.5;
        U.roundRect(ctx, tx - 21, NY + 0, 42, TY - NY - 2, 10); ctx.stroke();
      }
    }

    function drawPolymerase(ctx, c, t) {
      const col = polCol(c);
      const sq = S.swapT > 0 ? 1 + Math.sin((S.swapT / 0.35) * Math.PI) * 0.12 : 1;
      const breathe = 1 + Math.sin(t * 3) * 0.015;
      const tls = S.pol === "TLS";
      ctx.save();
      ctx.translate(AX - 22, 352); ctx.scale(sq * breathe, (2 - sq) * breathe);
      ctx.fillStyle = U.alpha(col, c.dark ? 0.16 : 0.12); ctx.strokeStyle = U.alpha(col, 0.75); ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (!tls) { // compact hand: palm, fingers, thumb
        ctx.moveTo(-110, 10); ctx.bezierCurveTo(-118, -60, -60, -96, 0, -92); ctx.bezierCurveTo(50, -90, 70, -70, 62, -48);
        ctx.lineTo(40, -48); ctx.lineTo(40, 54); ctx.lineTo(62, 54);
        ctx.bezierCurveTo(70, 80, 40, 98, 0, 96); ctx.bezierCurveTo(-70, 96, -104, 60, -110, 10);
      } else { // roomier, looser active site
        ctx.moveTo(-104, 0); ctx.bezierCurveTo(-110, -70, -50, -104, 6, -100); ctx.bezierCurveTo(70, -96, 92, -66, 78, -40);
        ctx.lineTo(52, -40); ctx.lineTo(52, 46); ctx.lineTo(78, 46);
        ctx.bezierCurveTo(92, 86, 54, 106, 0, 104); ctx.bezierCurveTo(-62, 102, -100, 64, -104, 0);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      // labels
      U.text(ctx, tls ? "Y-family TLS polymerase" : "Pol III · replicative", AX - 22, 236, `700 13px ${U.SANS}`, col);
      U.text(ctx, tls ? "reads damage · error-prone · no exo" : "high fidelity · 3'→5' exo", AX - 22, 252, `600 9px ${U.MONO}`, U.alpha(col, 0.85));
      U.text(ctx, "active site", AX, TY + 70, `600 9px ${U.MONO}`, c.dim);
      if (S.stall) {
        const f = 1 - S.stall.t / STALL_T;
        ctx.fillStyle = U.alpha(c.panel, 0.88); U.roundRect(ctx, 290, 120, 380, 74, 14); ctx.fill();
        ctx.strokeStyle = c.bad; ctx.lineWidth = 2; ctx.stroke();
        U.text(ctx, "FORK STALLED", 480, 142, `800 18px ${U.MONO}`, c.bad);
        U.text(ctx, "Pol III cannot copy damage · press Space for TLS", 480, 164, `600 12px ${U.SANS}`, c.ink);
        ctx.fillStyle = c.line; U.roundRect(ctx, 310, 178, 340, 6, 3); ctx.fill();
        ctx.fillStyle = c.bad; U.roundRect(ctx, 310, 178, Math.max(6, 340 * f), 6, 3); ctx.fill();
      } else if (tls) {
        const tl = S.tmpl[S.next], prev = S.tmpl[S.next - 1];
        const lesNear = (tl && tl.les) || (S.tmpl[S.next + 1] && S.tmpl[S.next + 1].les && S.next + 1 - S.pos < 2.5);
        if (!lesNear && prev && prev.les) {
          const pulse = 0.55 + 0.45 * Math.sin(t * 10);
          U.text(ctx, "Lesion passed · press Space to swap back to Pol III", 480, 150, `700 14px ${U.SANS}`, U.alpha(c.warn, pulse));
        }
      }
    }

    function drawTop(ctx, c, t) {
      const tl = S.tmpl[S.next];
      U.text(ctx, "TEMPLATE AT ACTIVE SITE", 40, 36, `600 10px ${U.MONO}`, c.faint, "left");
      if (tl) {
        if (tl.les === "abasic") U.text(ctx, "abasic site", 40, 62, `700 22px ${U.MONO}`, c.warn, "left");
        else {
          U.text(ctx, tl.b, 40, 64, `800 30px ${U.MONO}`, c[tl.b], "left");
          if (tl.les) U.text(ctx, "thymine dimer", 70, 64, `700 14px ${U.MONO}`, c.warn, "left");
        }
      }
      const mult = Math.min(5, 1 + Math.floor(S.combo / 10));
      U.text(ctx, `COMBO ${S.combo}  ×${mult}`, 920, 36, `700 13px ${U.MONO}`, S.combo >= 10 ? c.accent : c.faint, "right");
      U.text(ctx, "CLEAN STRETCH", 920, 58, `600 9px ${U.MONO}`, c.faint, "right");
      const f = (S.clean % 20) / 20;
      ctx.fillStyle = c.line; U.roundRect(ctx, 760, 66, 160, 7, 3.5); ctx.fill();
      ctx.fillStyle = c.accent; U.roundRect(ctx, 760, 66, Math.max(7, 160 * f), 7, 3.5); ctx.fill();
      // mutation pips
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < S.muts ? c.bad : U.alpha(c.ink, 0.12);
        ctx.beginPath(); ctx.arc(866 + i * 22, 92, 7, 0, 6.283); ctx.fill();
      }
      U.text(ctx, "MUTATIONS", 850, 92, `600 9px ${U.MONO}`, c.faint, "right");
    }

    function drawButtons(ctx, c) {
      BTNS.forEach((b, i) => {
        const hov = S.hover === i;
        let col = c.ink, label = b.id, sub = b.id.toLowerCase(), dis = false;
        if (BASES.includes(b.id)) { col = c[b.id]; sub = `key ${b.id}`; dis = !!S.stall; }
        else if (b.id === "exo") { col = c.good; label = "Proofread"; sub = "X / Backspace"; dis = S.pol !== "III"; }
        else { col = S.pol === "III" ? c.p[1] : c.p[3]; label = S.pol === "III" ? "Call TLS pol" : "Back to Pol III"; sub = "Space"; }
        ctx.save();
        ctx.globalAlpha = dis ? 0.4 : 1;
        ctx.translate(0, hov ? -3 : 0);
        ctx.fillStyle = hov ? U.alpha(col, 0.22) : c.panel; ctx.strokeStyle = hov ? col : U.alpha(col, 0.55); ctx.lineWidth = hov ? 2 : 1.5;
        U.roundRect(ctx, b.x, BTN_Y, b.w, BTN_H, 12); ctx.fill(); ctx.stroke();
        if (BASES.includes(b.id)) U.text(ctx, label, b.x + b.w / 2, BTN_Y + 22, `800 22px ${U.MONO}`, col);
        else U.text(ctx, label, b.x + b.w / 2, BTN_Y + 22, `700 15px ${U.SANS}`, col);
        U.text(ctx, sub, b.x + b.w / 2, BTN_Y + 42, `600 9px ${U.MONO}`, c.faint);
        ctx.restore();
      });
      U.text(ctx, "dNTPs", 120, BTN_Y - 10, `600 9px ${U.MONO}`, c.faint, "left");
    }
  }

  /* ---------------- attract-mode preview for the cabinet ---------------- */
  function preview(ctx, t, w, h, c) {
    const pitch = 26, cx = 120, ty = 104, ny = 56;
    const step = t * 1.6, n0 = Math.floor(step), fr = step - n0;
    const seq = "TACGGATCCTAGCATGCAAGTCTTAGGC";
    ctx.strokeStyle = c.faint; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w, ty); ctx.stroke();
    ctx.strokeStyle = c.p[3]; ctx.beginPath(); ctx.moveTo(0, ny); ctx.lineTo(cx, ny); ctx.stroke();
    for (let i = -6; i < 9; i++) {
      const k = n0 + i, x = cx + (i - fr) * pitch;
      const b = seq[((k % seq.length) + seq.length) % seq.length];
      ctx.fillStyle = c[b]; U.roundRect(ctx, x - 9, ty - 22, 18, 20, 4); ctx.fill();
      if (x <= cx + 1) {
        const mis = ((k % 13) + 13) % 13 === 0 && x > cx - pitch * 2;
        const nb = { A: "T", T: "A", G: "C", C: "G" }[b];
        ctx.fillStyle = mis ? c.bad : c[nb];
        U.roundRect(ctx, x - 9 + (mis ? 3 : 0), ny + 2 - (mis ? 5 : 0), 18, 20, 4); ctx.fill();
      }
    }
    ctx.fillStyle = U.alpha(c.p[3], 0.18); ctx.strokeStyle = U.alpha(c.p[3], 0.7); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - 10, (ny + ty) / 2, 52, 44 + Math.sin(t * 3) * 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.p[4], 0.7);
    ctx.beginPath(); ctx.arc(cx + 120, (ny + ty) / 2 - 8, 14, 0, Math.PI * 2); ctx.stroke();
  }

  BA.register({
    id: "polymerase", title: "Polymerase Sprint", hue: "#4ea8ff",
    tagline: "Copy the template base by base, proofread your slips and swap polymerases at damage.",
    kicker: "DNA replication · fidelity",
    controls: [["A C G T", "add the matching nucleotide"], ["X Backspace", "proofread (excise a 3' mismatch)"], ["Space", "swap Pol III ↔ TLS polymerase"], ["Click", "on-screen buttons"], ["P", "pause"]],
    modes: [
      { id: "leading", label: "Leading strand", note: "A steady fork. DNA damage starts appearing at level 2." },
      { id: "mutagen", label: "Mutagen", note: "A faster fork and a heavily damaged template from the start." },
    ],
    howto: `<p>You are a DNA polymerase. The template strand streams in from the right. Add the nucleotide that pairs with the base at your active site (<b>A with T, G with C</b>) by pressing A, C, G or T before it passes, or a wrong one slips in.</p>
      <p>A mismatch can still be fixed while it sits in the proofreading window just behind you: press <b>X</b> or <b>Backspace</b> to excise it. Once it leaves the window it becomes a permanent <b>mutation</b>. Three mutations end the run. Every 20 clean bases earn a bonus, and the fork speeds up every 40 bases.</p>
      <p>From level 2 the template is damaged: a <b>thymine dimer</b> (two fused T's) or an <b>abasic site</b> (no base at all). Pol III stalls on damage, so press <b>Space</b> before it arrives to bring in a <b>translesion (TLS) polymerase</b>. Put A opposite each dimer T (A is also the safe choice at an abasic site), then swap back quickly: the TLS polymerase slips on normal bases and cannot proofread.</p>`,
    biology: `<p><b>Base selection is a shape check.</b> Correct Watson–Crick pairs (A with T, G with C) all have nearly the same geometry, and the polymerase active site closes snugly around a correctly paired incoming nucleotide. A mismatched pair fits poorly, so it is added far more slowly and far less often. G–C pairs share three hydrogen bonds and A–T pairs two, as drawn in the game.</p>
      <p><b>Proofreading is the second layer.</b> Replicative polymerases such as <i>E. coli</i> Pol III carry a 3'→5' exonuclease. A mismatched 3' end pairs poorly, the new strand shifts into the exonuclease site, and the wrong nucleotide is clipped off before synthesis resumes. Mismatch repair then scans the newly made strand and corrects most errors that remain. Each layer improves accuracy by orders of magnitude, so a cell ends up with roughly one error per billion or so bases copied.</p>
      <p><b>Damage blocks the fast polymerase.</b> UV light can fuse neighboring thymines into a cyclobutane pyrimidine dimer, and lost bases leave abasic (AP) sites. A replicative polymerase cannot fit these into its tight active site, so the fork stalls. Cells then switch to a translesion synthesis (TLS) polymerase, often from the Y family (Pol IV and Pol V in <i>E. coli</i>, Pol η and others in humans), whose roomier active site can copy across the damage.</p>
      <p><b>TLS is a trade-off.</b> Pol η usually inserts two A's opposite a thymine dimer, which is the correct answer, so this bypass is largely error-free. On undamaged DNA, though, TLS polymerases are much less accurate and lack proofreading, so the replicative polymerase takes over again soon after the lesion. An abasic site carries no information at all; <i>E. coli</i> tends to insert A opposite it (the "A-rule"), which is why A is the default answer here. People with defective Pol η have a variant form of xeroderma pigmentosum and are highly sensitive to sunlight.</p>
      <p><b>Simplified here:</b> real replication runs in both directions from origins, the lagging strand is made in short Okazaki fragments that each start from an RNA primer, a sliding clamp holds the polymerase on the DNA and helps coordinate polymerase switching, and the game mixes a bacterial replicative polymerase with a generic TLS polymerase. Bacterial replication forks also move hundreds of times faster than you can type.</p>`,
    preview,
    create,
  });
})();
