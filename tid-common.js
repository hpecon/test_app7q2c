/* Gemensamt för kapitlen om beslut över tid: föreläsningens exempel och små hjälpfunktioner. */
window.Tid = (function () {
  "use strict";
  var Y1 = 1000, Y2 = 1500, R = 0.2;
  function sc(share, y1, y2) {
    return Econ.scenario({ y1: y1 == null ? Y1 : y1, y2: y2 == null ? Y2 : y2, r0: R, r1: R, share: share, sig: 1 });
  }
  /* Föreläsningens personer: Sara (a = 0,4) väljer A = (900, 1620), tålmodiga Tim T = (675, 1890), otålige Olle O = (1350, 1080). */
  var SARA = sc(0.4), TIM = sc(0.3), OLLE = sc(0.6);
  var WIN = { xmin: 0, xmax: 2500, ymin: 0, ymax: 3000, step: 500 };

  function kr(x) { return Math.round(x).toLocaleString("sv-SE"); }
  function dec(x, d) { return x.toFixed(d == null ? 2 : d).replace(".", ","); }
  function pct(r, d) { return (r * 100).toFixed(d || 0).replace(".", ",") + " %"; }
  function budgetC2(s, c1) { return (s.W0 - c1) * (1 + s.o.r0); }
  function mrs(s, c) { return s.a / (1 - s.a) * c[1] / c[0]; }   // Cobb-Douglas
  function twoCol(box) {
    var tc = App.el("div", "two-col"), left = App.el("div"), right = App.el("div");
    tc.appendChild(left); tc.appendChild(right); box.appendChild(tc);
    return { left: left, right: right };
  }
  function graph(host, s, caption, noBudget) {
    var g = new Econ.Graph(host, WIN, s, { caption: caption });
    if (!noBudget) {
      g.budget("bud", s.W0, s.o.r0, "g-old");
      g.lineLabel("budlbl", "r = 20 %", s.W0, s.o.r0, 130, false, "var(--old)");
    }
    return g;
  }
  function slider(host, id, label, min, max, step, value, fmt) {
    var d = App.el("div", "ctrl");
    d.innerHTML = '<label for="' + id + '">' + label + '</label><div class="row"><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"><output for="' + id + '"></output></div>';
    host.appendChild(d);
    var inp = d.querySelector("input"), out = d.querySelector("output");
    function show() { out.textContent = fmt(parseFloat(inp.value)); }
    show();
    return { input: inp, value: function () { return parseFloat(inp.value); }, onInput: function (fn) { inp.addEventListener("input", function () { show(); fn(parseFloat(inp.value)); }); } };
  }
  function takeaways(box, items) {
    box.innerHTML = "<h2>Att ta med sig</h2>";
    var ol = App.el("ol", "takeaways");
    items.forEach(function (t) { ol.appendChild(App.el("li", null, t)); });
    box.appendChild(ol);
  }
  /* Rad med antal rätt på första försöket (till sammanfattningen) */
  function scoreLine(box, ctx) {
    var k = ctx.scoreCount();
    box.appendChild(App.el("p", null, k.answered ? "Du hade <b>" + k.n + " av " + k.total + "</b> rätt på första försöket på frågorna som räknas." : "Du har inte svarat på frågorna som räknas än."));
  }
  /* Knappar där exakt en är vald. items: [text]; onPick(i) */
  function toggle(host, items, onPick, start) {
    var d = App.el("div", "toggle"); d.setAttribute("role", "group");
    var bs = items.map(function (t, i) {
      var b = App.el("button", "opt", t); b.type = "button";
      b.onclick = function () { pick(i); };
      d.appendChild(b); return b;
    });
    function pick(i) { bs.forEach(function (b, k) { b.classList.toggle("chosen", k === i); b.setAttribute("aria-pressed", k === i); }); onPick(i); }
    host.appendChild(d);
    if (start != null) pick(start);
    return { pick: pick };
  }
  /* En knapp */
  function button(host, text, primary) {
    var b = App.el("button", "btn" + (primary ? " primary" : ""), text); b.type = "button";
    host.appendChild(b); return b;
  }
  /* Rätt-ruta som visas när en uppgift är löst */
  function feedback(host) {
    var fb = App.el("div", "fb"); fb.hidden = true; host.appendChild(fb);
    return function (kind, html) { fb.hidden = !html; fb.className = "fb " + kind; fb.innerHTML = "<p>" + html + "</p>"; };
  }
  return { Y1: Y1, Y2: Y2, R: R, sc: sc, SARA: SARA, TIM: TIM, OLLE: OLLE, WIN: WIN, kr: kr, dec: dec, pct: pct,
    budgetC2: budgetC2, mrs: mrs, twoCol: twoCol, graph: graph, slider: slider, takeaways: takeaways,
    scoreLine: scoreLine, toggle: toggle, button: button, feedback: feedback };
})();
