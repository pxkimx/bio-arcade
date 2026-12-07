/* Headless smoke test for every game, run with macOS's built-in JavaScriptCore:
 *   tests/smoke.sh            (all games)     tests/smoke.sh phage   (one game)
 * Each game is created in every mode and played for 90 simulated seconds with random key presses and clicks,
 * drawing every frame into a fake canvas. Any exception, NaN score or missing field fails the run.
 */
var WEB = arguments[0], ONLY = arguments[1] || "";
var store = {};
var anything = new Proxy(function () {}, {
  get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return 0; }; if (k === "width") return 10; return anything; },
  apply: function () { return anything; },
  set: function () { return true; },
});
function fakeCtx() {
  var vals = { globalAlpha: 1, lineWidth: 1, font: "10px x", fillStyle: "#000", strokeStyle: "#000", globalCompositeOperation: "source-over" };
  return new Proxy({}, {
    get: function (t, k) {
      if (k in vals) return vals[k];
      if (k === "measureText") return function (s) { return { width: String(s).length * 7 }; };
      if (k === "getImageData") return function (x, y, w, h) { return { data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)) }; };
      if (k === "canvas") return { width: 960, height: 600 };
      return function () { for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (typeof a === "number" && !isFinite(a) && k !== "setLineDash") { badDraw[k] = (badDraw[k] || 0) + 1; } } return anything; };
    },
    set: function (t, k, v) { vals[k] = v; return true; },
  });
}
var badDraw = {};
var window = this; var self = this;
var document = { documentElement: { dataset: { theme: "dark" } }, hidden: false, createElement: function () { return { getContext: function () { return fakeCtx(); }, width: 0, height: 0 }; } };
var localStorage = { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
var performance = { now: function () { return Date.now(); } };
var console = { log: print, error: function (e) { print("console.error: " + e); errors++; }, warn: print };
var errors = 0;
load(WEB + "/engine.js");
try { load(WEB + "/games/spotter/manifest.js"); } catch (e) { print("LOAD FAIL spotter manifest: " + e); errors++; }
var files = ["ribosome", "polymerase", "tumble", "phage", "antibody", "spindle", "fold", "spotter", "quizshow"];
for (var i = 0; i < files.length; i++) { if (ONLY && files[i] !== ONLY) continue; try { load(WEB + "/games/" + files[i] + ".js"); } catch (e) { print("LOAD FAIL " + files[i] + ": " + e + "\n" + (e.stack || "")); errors++; } }
var BA = window.BioArcade, U = BA.U;
var KEYS = ["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "enter", "1", "2", "3", "4", "5", "6", "a", "c", "g", "t", "u", "s", "d", "w", "q", "e", "x", "z", "f", "l", "shift", "backspace", "tab"];
var Input = BA.input;
BA.games.forEach(function (def) {
  ["id", "title", "tagline", "howto", "biology", "controls", "preview", "create"].forEach(function (k) { if (!def[k]) { print("MISSING " + def.id + "." + k); errors++; } });
  var modes = (def.modes && def.modes.length) ? def.modes.map(function (m) { return m.id; }) : [""];
  modes.forEach(function (mode) {
    ["dark", "light"].forEach(function (theme) {
      document.documentElement.dataset.theme = theme;
      var score = 0, over = null, t = 0, hud = {}, toasts = 0, fx = { burst: 0 };
      var api = {
        W: 960, H: 600, mode: mode, U: U, sfx: function () {}, get c() { return BA.palette(); }, get t() { return t; }, get score() { return score; },
        add: function (n) { if (typeof n !== "number" || !isFinite(n)) { print("BAD add(" + n + ") in " + def.id); errors++; return score; } score = Math.max(0, Math.round(score + n)); return score; },
        setScore: function (n) { score = n; }, hud: function (o) { for (var k in o) hud[k] = o[k]; }, toast: function () { toasts++; }, shake: function () {},
        burst: function () { fx.burst++; }, ring: function () {}, float: function () {}, fx: null,
        over: function (r) { if (!over) over = r || {}; }, get gameOver() { return !!over; },
      };
      var g, ctx = fakeCtx(), frames = 0, smart = 0;
      try { g = def.create(api); } catch (e) { print("CREATE FAIL " + def.id + "/" + mode + ": " + e + "\n" + e.stack); errors++; return; }
      var dt = 1 / 60;
      try {
        for (frames = 0; frames < 60 * 90; frames++) {
          t += dt;
          Input.hits.clear(); Input.mouse.clicked = false;
          if (Math.random() < 0.08) { var k = KEYS[Math.floor(Math.random() * KEYS.length)]; Input.hits.add(k); Input.held.add(k); }
          if (Math.random() < 0.05) Input.held.clear();
          Input.mouse.x = Math.random() * 960; Input.mouse.y = Math.random() * 600;
          if (Math.random() < 0.03) { Input.mouse.clicked = true; Input.mouse.down = true; } else if (Math.random() < 0.05) Input.mouse.down = false;
          g.update(dt, Input);
          g.draw(ctx);
          if (over && frames > 0 && t > 200) break;
        }
        def.preview(fakeCtx(), 12.3, 320, 150, BA.palette());
      } catch (e) { print("RUN FAIL " + def.id + "/" + mode + "/" + theme + " at frame " + frames + ": " + e + "\n" + e.stack); errors++; return; }
      if (!isFinite(score)) { print("NaN score " + def.id); errors++; }
      var bd = Object.keys(badDraw); if (bd.length) { print("NON-FINITE draw args in " + def.id + "/" + mode + ": " + JSON.stringify(badDraw)); errors++; badDraw = {}; }
      if (theme === "dark") print("ok  " + def.id + (mode ? "/" + mode : "") + "  score=" + score + " over=" + (over ? JSON.stringify(over.title) : "no") + " hud=" + JSON.stringify(hud));
    });
  });
});
print(errors ? "FAILED with " + errors + " problem(s)" : "ALL OK (" + BA.games.length + " games)");
