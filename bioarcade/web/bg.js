/* Animated background: a slow, out-of-focus field of cells, vesicles and drifting DNA, behind everything. */
(function () {
  "use strict";
  const cv = document.getElementById("bg"), ctx = cv.getContext("2d");
  let w = 0, h = 0, dpr = 1, items = [], helices = [];
  const R = Math.random;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    seed();
  }
  function seed() {
    const area = (w * h) / 1e6;
    items = [];
    const nCells = Math.round(7 * area) + 3;
    for (let i = 0; i < nCells; i++) {
      const r = 55 + R() * 90;
      items.push({ kind: "cell", x: R() * w, y: R() * h, r, vx: (R() - 0.5) * 6, vy: (R() - 0.5) * 6, ph: R() * 6.28, lobes: 5 + Math.floor(R() * 4), hue: Math.floor(R() * 3), nucl: 0.32 + R() * 0.12 });
    }
    for (let i = 0; i < Math.round(60 * area) + 20; i++) {
      items.push({ kind: "dot", x: R() * w, y: R() * h, r: 1.2 + R() * 3.5, vx: (R() - 0.5) * 14, vy: (R() - 0.5) * 14, ph: R() * 6.28, hue: Math.floor(R() * 3) });
    }
    helices = [];
    for (let i = 0; i < Math.round(2 * area) + 1; i++) helices.push({ x: R() * w, y: R() * h, a: R() * 6.28, len: 220 + R() * 240, v: 4 + R() * 6, ph: R() * 6.28 });
  }
  const COL = {
    dark: [[63, 224, 197], [255, 198, 92], [177, 140, 255]],
    light: [[10, 143, 126], [200, 120, 20], [122, 82, 214]],
  };
  function rgba(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const light = document.documentElement.dataset.theme === "light";
    const pal = light ? COL.light : COL.dark;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createRadialGradient(w * 0.3, h * 0.1, 0, w * 0.5, h * 0.5, Math.max(w, h));
    if (light) { g.addColorStop(0, "#fbfcfd"); g.addColorStop(1, "#eceff2"); }
    else { g.addColorStop(0, "#0c2a2e"); g.addColorStop(1, "#040e10"); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? "multiply" : "lighter";
    const k = light ? 0.55 : 1;

    for (const it of items) {
      it.x += it.vx * dt; it.y += it.vy * dt;
      const m = it.r + 20;
      if (it.x < -m) it.x = w + m; if (it.x > w + m) it.x = -m;
      if (it.y < -m) it.y = h + m; if (it.y > h + m) it.y = -m;
      const c = pal[it.hue];
      if (it.kind === "dot") {
        ctx.fillStyle = rgba(c, (0.10 + 0.08 * Math.sin(t * 1.3 + it.ph)) * k);
        ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, 6.283); ctx.fill();
        continue;
      }
      // a soft, wobbling cell outline with a nucleus: out-of-focus, like a phase-contrast field
      ctx.beginPath();
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * 6.283;
        const rr = it.r * (1 + 0.06 * Math.sin(a * it.lobes + t * 0.6 + it.ph) + 0.03 * Math.sin(a * 3 - t * 0.4));
        const x = it.x + Math.cos(a) * rr, y = it.y + Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      const gg = ctx.createRadialGradient(it.x, it.y, it.r * 0.2, it.x, it.y, it.r * 1.05);
      gg.addColorStop(0, rgba(c, 0.025 * k)); gg.addColorStop(0.85, rgba(c, 0.05 * k)); gg.addColorStop(1, rgba(c, 0.0));
      ctx.fillStyle = gg; ctx.fill();
      ctx.strokeStyle = rgba(c, 0.11 * k); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(it.x + Math.sin(t * 0.3 + it.ph) * 4, it.y, it.r * it.nucl * 1.15, it.r * it.nucl, it.ph, 0, 6.283);
      ctx.fillStyle = rgba(c, 0.06 * k); ctx.fill();
      ctx.strokeStyle = rgba(c, 0.09 * k); ctx.stroke();
    }

    for (const hx of helices) {
      hx.x += Math.cos(hx.a) * hx.v * dt; hx.y += Math.sin(hx.a) * hx.v * dt; hx.a += 0.02 * dt;
      if (hx.x < -400 || hx.x > w + 400 || hx.y < -400 || hx.y > h + 400) { hx.x = R() * w; hx.y = h + 300; hx.a = -1.57 + (R() - 0.5); }
      const ca = Math.cos(hx.a), sa = Math.sin(hx.a), steps = 60;
      for (let s = 0; s < 2; s++) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps - 0.5) * hx.len, off = Math.sin(u / 18 + t * 1.2 + hx.ph + s * Math.PI) * 14;
          const x = hx.x + ca * u - sa * off, y = hx.y + sa * u + ca * off;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = rgba(pal[s], 0.10 * k); ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.lineWidth = 1;
      for (let i = 0; i <= 24; i++) {
        const u = (i / 24 - 0.5) * hx.len, off = Math.sin(u / 18 + t * 1.2 + hx.ph) * 14;
        const x1 = hx.x + ca * u - sa * off, y1 = hx.y + sa * u + ca * off;
        const x2 = hx.x + ca * u + sa * off, y2 = hx.y + sa * u - ca * off;
        ctx.strokeStyle = rgba(pal[i % 3], 0.07 * k);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(frame);
  }
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
})();
