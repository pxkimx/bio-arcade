/* Bio Arcade shell: views, cabinets, overlays, high scores, theme and the quit-on-close link. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U, Input = BA.input;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // As the desktop app the page talks to its own local server; on a website it runs alone and keeps scores in this browser.
  const ON_SERVER = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !document.documentElement.dataset.web;
  if (ON_SERVER) {
    // The page holds this open; when the window closes the server notices and quits (see lifecycle.py).
    try { new EventSource("/api/window"); } catch (e) { /* not fatal */ }
    fetch("/api/health").then((r) => r.json()).then((j) => { $("#version").textContent = `Bio Arcade ${j.version}`; }).catch(() => {});
  } else {
    document.querySelectorAll("[data-local-only]").forEach((el) => el.remove());
    document.querySelectorAll("[data-web-only]").forEach((el) => (el.hidden = false));
  }

  /* ---------------- theme + sound ---------------- */
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("bioarcade.theme", t); } catch (e) {}
    if (runner.state === "paused" || runner.state === "over") runner._render();
  }
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet)));
  const syncMute = () => document.body.classList.toggle("muted", BA.muted);
  $("#sound").addEventListener("click", () => { BA.setMuted(!BA.muted); syncMute(); });
  syncMute();

  /* ---------------- scores ---------------- */
  let SCORES = {};
  const STORE_KEY = "bioarcade.scores";
  async function loadScores() {
    try { if (!ON_SERVER) throw new Error("web"); SCORES = await (await fetch("/api/scores")).json(); }
    catch (e) { try { SCORES = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e2) { SCORES = {}; } }
    return SCORES;
  }
  async function saveScore(game, name, score, mode) {
    try {
      if (!ON_SERVER) throw new Error("web");
      const r = await fetch("/api/scores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game, name, score, mode }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      SCORES[game] = j.table; return j.rank;
    } catch (e) { // offline fallback: keep it in this browser
      const t = (SCORES[game] || []).concat([{ name, score, mode, date: new Date().toISOString().slice(0, 10), _new: 1 }]).sort((a, b) => b.score - a.score).slice(0, 10);
      const rank = t.findIndex((r) => r._new) + 1; t.forEach((r) => delete r._new); SCORES[game] = t;
      try { localStorage.setItem(STORE_KEY, JSON.stringify(SCORES)); } catch (e2) {}
      return rank;
    }
  }
  const best = (id) => (SCORES[id] && SCORES[id][0] ? SCORES[id][0].score : 0);

  /* ---------------- views ---------------- */
  let view = "arcade", current = null, currentMode = null;
  function show(v) {
    if (v !== "game" && runner.state !== "idle") runner.stop();
    view = v;
    document.querySelectorAll(".view").forEach((s) => (s.hidden = s.id !== `view-${v}`));
    document.querySelectorAll(".tab").forEach((a) => a.classList.toggle("active", a.dataset.view === v));
    document.body.classList.toggle("in-game", v === "game");
    if (v === "scores") renderScores();
    if (v === "arcade") renderCabinets();
    window.scrollTo({ top: 0 });
  }
  function route() {
    const h = location.hash.slice(1);
    const g = BA.games.find((x) => `play/${x.id}` === h);
    if (g) return openGame(g);
    show(["arcade", "scores", "about"].includes(h) ? h : "arcade");
  }
  window.addEventListener("hashchange", route);

  /* ---------------- cabinets with live attract-mode previews ---------------- */
  const previews = [];
  function renderCabinets() {
    const box = $("#cabinets");
    previews.length = 0;
    box.innerHTML = "";
    BA.games.forEach((g, i) => {
      const hue = g.hue || BA.palette().p[i % 7];
      const el = document.createElement("button");
      el.className = "cab"; el.style.setProperty("--hue", hue); el.style.animationDelay = `${i * 60}ms`;
      el.innerHTML = `<div class="cab-screen"><span class="cab-num">${String(i + 1).padStart(2, "0")}</span><canvas width="640" height="300"></canvas></div>
        <div class="cab-body"><h3>${esc(g.title)}</h3><p>${esc(g.tagline || "")}</p>
        <div class="cab-foot"><span class="best">Best <b>${best(g.id) ? best(g.id).toLocaleString() : "—"}</b></span><span class="play">Play ▸</span></div></div>`;
      el.addEventListener("click", () => { location.hash = `play/${g.id}`; });
      box.appendChild(el);
      previews.push({ g, cv: el.querySelector("canvas"), seed: Math.random() * 100 });
    });
  }
  function previewLoop(now) {
    if (view === "arcade" && !document.hidden) {
      const c = BA.palette();
      for (const p of previews) {
        const ctx = p.cv.getContext("2d");
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.clearRect(0, 0, 320, 150);
        try {
          if (p.g.preview) p.g.preview(ctx, now / 1000 + p.seed, 320, 150, c);
          else U.text(ctx, p.g.title, 160, 75, `700 22px ${U.SERIF}`, c.ink);
        } catch (e) { /* a broken preview must not stop the others */ }
      }
    }
    requestAnimationFrame(previewLoop);
  }

  /* ---------------- high-score view ---------------- */
  async function renderScores() {
    await loadScores();
    const c = BA.palette();
    $("#score-boards").innerHTML = BA.games.map((g, i) => {
      const t = SCORES[g.id] || [];
      const modeLabel = (m) => (g.modes || []).find((x) => x.id === m)?.label || "";
      const rows = t.length ? `<ol>${t.map((r) => `<li><b>${esc(r.name)}</b><span class="m">${esc(modeLabel(r.mode))}</span><span class="s">${Number(r.score).toLocaleString()}</span></li>`).join("")}</ol>`
        : `<div class="empty">No scores yet. Be the first.</div>`;
      return `<div class="board" style="--hue:${g.hue || c.p[i % 7]}"><h3>${esc(g.title)}</h3>${rows}</div>`;
    }).join("");
  }

  /* ---------------- game view ---------------- */
  const stage = $("#stage"), hud = $("#hud");
  const runner = new BA.Runner($("#game"), {
    onScore(s) { setChip("Score", s.toLocaleString(), "score"); },
    onHud(obj) { for (const [k, v] of Object.entries(obj)) setChip(k, v); },
    onToast(text, kind) {
      const t = document.createElement("div"); t.className = `toast ${kind}`; t.textContent = text;
      $("#toasts").appendChild(t); setTimeout(() => t.remove(), 2700);
      while ($("#toasts").children.length > 3) $("#toasts").firstChild.remove();
    },
    onShake() { stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake"); },
    onPause(p) { $("#ov-pause").hidden = !p; },
    onOver(r) { gameOver(r); },
  });
  function setChip(label, value, cls = "") {
    let el = hud.querySelector(`[data-k="${CSS.escape(label)}"]`);
    if (value === null || value === undefined) { el?.remove(); return; }
    if (!el) { el = document.createElement("div"); el.className = `chip ${cls}`; el.dataset.k = label; el.innerHTML = `<small>${esc(label)}</small><span></span>`; hud.appendChild(el); }
    const s = el.querySelector("span"), v = String(value);
    if (s.textContent !== v) { s.textContent = v; if (cls === "score") { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } }
  }

  function overlay(id) { ["#ov-start", "#ov-pause", "#ov-over", "#ov-bio"].forEach((o) => ($(o).hidden = o !== id)); }

  function openGame(g) {
    current = g;
    show("game");
    runner.stop();
    hud.innerHTML = "";
    const i = BA.games.indexOf(g);
    stage.style.setProperty("--hue", g.hue || BA.palette().p[i % 7]);
    $("#g-kicker").textContent = `Cabinet ${String(i + 1).padStart(2, "0")}`;
    $("#g-title").textContent = g.title;
    $("#s-kicker").textContent = g.kicker || g.tagline || "";
    $("#s-title").textContent = g.title;
    $("#s-howto").innerHTML = g.howto || "";
    $("#s-controls").innerHTML = (g.controls || []).map(([k, v]) => `<tr><td>${k.split(" ").map((x) => `<kbd>${esc(x)}</kbd>`).join(" ")}</td><td>${esc(v)}</td></tr>`).join("");
    const modes = g.modes || [];
    $("#s-modes-wrap").hidden = modes.length < 2;
    let saved = null; try { saved = localStorage.getItem(`bioarcade.mode.${g.id}`); } catch (e) {}
    currentMode = modes.find((m) => m.id === saved)?.id || modes[0]?.id || "";
    $("#s-modes").innerHTML = modes.map((m) => `<button data-m="${m.id}" class="${m.id === currentMode ? "on" : ""}" title="${esc(m.note || "")}">${esc(m.label)}</button>`).join("") +
      `<div class="mode-note" id="mode-note"></div>`;
    const note = () => { $("#mode-note").textContent = modes.find((m) => m.id === currentMode)?.note || ""; };
    $("#s-modes").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      currentMode = b.dataset.m; try { localStorage.setItem(`bioarcade.mode.${g.id}`, currentMode); } catch (e) {}
      $("#s-modes").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); note();
    }));
    note();
    // draw the attract preview large behind the start card
    drawIdle(g);
    overlay("#ov-start");
    loadScores();
  }
  function drawIdle(g) {
    const cv = $("#game"), ctx = cv.getContext("2d");
    runner.fit();
    const s = cv.width / 320;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, 320, 200);
    const c = BA.palette();
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, 320, 200);
    try { if (g.preview) { ctx.translate(0, 25); g.preview(ctx, performance.now() / 1000, 320, 150, c); } } catch (e) {}
  }
  function startGame() {
    if (!current) return;
    overlay(null);
    hud.innerHTML = "";
    $("#o-rank").hidden = true;
    runner.start(current, currentMode);
    $("#game").focus?.();
  }
  let lastResult = null;
  function gameOver(r) {
    lastResult = r;
    BA.sfx.over();
    $("#o-kicker").textContent = r.kicker || "Game over";
    $("#o-title").textContent = r.title;
    $("#o-score").textContent = r.score.toLocaleString();
    $("#o-lines").innerHTML = r.lines.map((l) => `<li>${esc(l)}</li>`).join("");
    $("#o-bio").innerHTML = current.biology || "";
    const b = best(current.id);
    const form = $("#o-form");
    form.hidden = r.score <= 0; form.dataset.saved = "";
    $("#o-rank").hidden = true;
    let last = ""; try { last = localStorage.getItem("bioarcade.initials") || ""; } catch (e) {}
    $("#o-name").value = last;
    overlay("#ov-over");
    if (r.score > 0) {
      $("#o-rank").hidden = false;
      $("#o-rank").textContent = r.score > b ? (b ? `New best! (was ${b.toLocaleString()})` : "First score on this cabinet!") : `Best so far: ${b.toLocaleString()}`;
      setTimeout(() => { $("#o-name").focus(); $("#o-name").select(); }, 60);
    }
  }
  $("#o-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!lastResult || $("#o-form").dataset.saved) return;
    const name = ($("#o-name").value || "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 3) || "???";
    try { localStorage.setItem("bioarcade.initials", name); } catch (e2) {}
    $("#o-form").dataset.saved = "1";
    const rank = await saveScore(current.id, name, lastResult.score, currentMode);
    $("#o-form").hidden = true;
    $("#o-rank").hidden = false;
    $("#o-rank").textContent = rank ? `Saved — #${rank} on the ${current.title} board` : "Saved (not in the top ten this time)";
    $("#o-again").focus();
  });
  $("#s-go").addEventListener("click", startGame);
  $("#o-again").addEventListener("click", startGame);
  $("#s-bio").addEventListener("click", () => { $("#b-title").textContent = current.title; $("#b-body").innerHTML = current.biology || ""; overlay("#ov-bio"); });
  $("#b-close").addEventListener("click", () => overlay("#ov-start"));
  $("#p-resume").addEventListener("click", () => runner.pause(false));
  $("#p-restart").addEventListener("click", startGame);
  $("#p-quit").addEventListener("click", () => { location.hash = "arcade"; });
  $("#o-quit").addEventListener("click", () => { location.hash = "arcade"; });
  $("#back").addEventListener("click", () => { location.hash = "arcade"; });
  document.querySelectorAll("[data-view]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); location.hash = a.dataset.view; }));

  /* ---------------- keyboard ---------------- */
  const SWALLOW = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "tab", "backspace"]);
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    const typing = e.target instanceof HTMLInputElement;
    if (view !== "game") return;
    if (runner.state === "playing") {
      if (k === "p" || k === "escape") { runner.pause(true); e.preventDefault(); return; }
      if (k === "m" && !e.metaKey) { BA.setMuted(!BA.muted); syncMute(); }
      if (e.metaKey || e.ctrlKey) return;
      if (SWALLOW.has(k)) e.preventDefault();
      if (!e.repeat) Input.hits.add(k);
      Input.held.add(k);
      return;
    }
    if (typing) return;
    if (runner.state === "paused" && (k === "p" || k === "escape" || k === "enter")) { runner.pause(false); e.preventDefault(); return; }
    if (k === "enter" && (!$("#ov-start").hidden || !$("#ov-over").hidden)) { e.preventDefault(); startGame(); return; }
    if (k === "escape" && !$("#ov-bio").hidden) { overlay("#ov-start"); return; }
    if (k === "escape" && (!$("#ov-start").hidden || !$("#ov-over").hidden)) location.hash = "arcade";
  });
  window.addEventListener("keyup", (e) => Input.held.delete(e.key.toLowerCase()));
  window.addEventListener("blur", () => { if (runner.state === "playing") runner.pause(true); Input.reset(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && runner.state === "playing") runner.pause(true); });

  /* ---------------- go ---------------- */
  loadScores().then(() => { route(); requestAnimationFrame(previewLoop); });
  BA._runner = runner;
})();
