/* Ekonomisk modell och grafverktyg för tvåperiodsmodellen.
   Nytta: CES (Cobb-Douglas när sigma = 1). Allt räknat i kronor. */
window.Econ = (function () {
  "use strict";

  function W(y1, y2, r) { return y1 + y2 / (1 + r); }            // nuvärdet av inkomsterna
  function calibA(share, sig, r0) {                               // vikt som ger c1 = share * W vid r0
    var q0 = 1 / (1 + r0), Q = Math.pow(q0, 1 - sig);
    return share * Q / (1 - share + share * Q);
  }
  function marsh(a, sig, r, w) {
    var q = 1 / (1 + r), D = a + (1 - a) * Math.pow(q, 1 - sig);
    return [a * w / D, (1 - a) * Math.pow(q, -sig) * w / D];
  }
  function util(a, sig, c1, c2) {
    if (Math.abs(sig - 1) < 1e-9) return Math.pow(c1, a) * Math.pow(c2, 1 - a);
    var rho = (sig - 1) / sig;
    return Math.pow(Math.pow(a, 1 / sig) * Math.pow(c1, rho) + Math.pow(1 - a, 1 / sig) * Math.pow(c2, rho), 1 / rho);
  }
  function icC2(a, sig, U, c1) {
    if (Math.abs(sig - 1) < 1e-9) return Math.pow(U / Math.pow(c1, a), 1 / (1 - a));
    var rho = (sig - 1) / sig;
    var t = (Math.pow(U, rho) - Math.pow(a, 1 / sig) * Math.pow(c1, rho)) / Math.pow(1 - a, 1 / sig);
    return t > 0 ? Math.pow(t, 1 / rho) : NaN;
  }

  /* Ett scenario: inkomster, ränta före (r0) och efter (r1), preferenser. */
  function scenario(o) {
    var sig = o.sig == null ? 1 : o.sig;
    var a = calibA(o.share, sig, o.r0);
    var W0 = W(o.y1, o.y2, o.r0), W1 = W(o.y1, o.y2, o.r1);
    var A = marsh(a, sig, o.r0, W0), B = marsh(a, sig, o.r1, W1);
    var U0 = util(a, sig, A[0], A[1]), U1 = util(a, sig, B[0], B[1]);
    var m1 = marsh(a, sig, o.r1, 1);
    var WC = U0 / util(a, sig, m1[0], m1[1]);
    var C = marsh(a, sig, o.r1, WC);
    return {
      o: o, a: a, sig: sig, W0: W0, W1: W1, A: A, B: B, C: C, U0: U0, U1: U1, WC: WC,
      Wr: function (r) { return W(o.y1, o.y2, r); },
      best: function (w, r) { var p = marsh(a, sig, r == null ? o.r1 : r, w); return { pt: p, U: util(a, sig, p[0], p[1]) }; },
      ic: function (U, c1) { return icC2(a, sig, U, c1); },
      U: function (c1, c2) { return util(a, sig, c1, c2); }
    };
  }

  /* ---------- Graf ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var SUB = function (d) { return '<tspan baseline-shift="sub" font-size="72%">' + d + "</tspan>"; };
  var uid = 0;

  /* win: {xmin, xmax, ymin, ymax, step} i kronor. sc: scenario (för endowment). */
  function Graph(host, win, sc, opts) {
    opts = opts || {};
    uid++;
    var self = this, id = "g" + uid;
    var L = 64, T = 34, PW = 510, PH = 440, VW = 600, VH = 530;
    this.win = win; this.sc = sc;
    var fig = document.createElement("figure"); fig.className = "graph";
    var svg = mk("svg", { viewBox: "0 0 " + VW + " " + VH, role: "img", "aria-label": opts.label || "Diagram med konsumtion idag på den vågräta axeln och konsumtion nästa period på den lodräta." });
    fig.appendChild(svg);
    if (opts.caption) { var fc = document.createElement("figcaption"); fc.innerHTML = opts.caption; fig.appendChild(fc); }
    host.appendChild(fig);
    this.svg = svg; this.fig = fig;

    var defs = mk("defs", {}, svg);
    var cp = mk("clipPath", { id: id + "clip" }, defs);
    mk("rect", { x: L, y: T, width: PW, height: PH }, cp);
    [["se", "var(--se)"], ["ie", "var(--ie)"], ["tot", "var(--muted)"]].forEach(function (m) {
      var mm = mk("marker", { id: id + m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto-start-reverse" }, defs);
      mk("path", { d: "M0,0 L10,5 L0,10 z", style: "fill:" + m[1] }, mm);
    });
    this.markerId = function (k) { return "url(#" + id + k + ")"; };

    var layers = {};
    ["grid", "axes"].forEach(function (n) { layers[n] = mk("g", {}, svg); });
    var clipped = mk("g", { "clip-path": "url(#" + id + "clip)" }, svg);
    ["area", "curves", "lines", "guides"].forEach(function (n) { layers[n] = mk("g", {}, clipped); });
    ["labels", "arrows", "points", "ui"].forEach(function (n) { layers[n] = mk("g", {}, svg); });
    this.layers = layers;

    this.X = function (c1) { return L + (c1 - win.xmin) / (win.xmax - win.xmin) * PW; };
    this.Y = function (c2) { return T + PH - (c2 - win.ymin) / (win.ymax - win.ymin) * PH; };
    this.invY = function (py) { return win.ymin + (T + PH - py) / PH * (win.ymax - win.ymin); };
    this.invX = function (px) { return win.xmin + (px - L) / PW * (win.xmax - win.xmin); };
    this.box = { L: L, T: T, PW: PW, PH: PH };

    // rutnät och axlar
    var g = layers.grid, ax = layers.axes, s = win.step || 100;
    for (var v = Math.ceil((win.xmin + 1) / s) * s; v <= win.xmax; v += s) {
      mk("line", { x1: this.X(v), y1: T, x2: this.X(v), y2: T + PH, "class": "g-grid" }, g);
      mk("text", { x: this.X(v), y: T + PH + 19, "text-anchor": "middle", "class": "g-tick" }, ax).textContent = v.toLocaleString("sv-SE");
    }
    for (v = Math.ceil((win.ymin + 1) / s) * s; v <= win.ymax; v += s) {
      mk("line", { x1: L, y1: this.Y(v), x2: L + PW, y2: this.Y(v), "class": "g-grid" }, g);
      mk("text", { x: L - 8, y: this.Y(v) + 4, "text-anchor": "end", "class": "g-tick" }, ax).textContent = v.toLocaleString("sv-SE");
    }
    mk("path", { d: "M" + L + "," + T + " L" + L + "," + (T + PH) + " L" + (L + PW) + "," + (T + PH), "class": "g-axis" }, ax);
    if (win.xmin > 0) mk("path", { d: "M" + (L + 10) + "," + (T + PH + 5) + " l5,-10 M" + (L + 16) + "," + (T + PH + 5) + " l5,-10", "class": "g-brk" }, ax);
    if (win.ymin > 0) mk("path", { d: "M" + (L - 5) + "," + (T + PH - 14) + " l10,-5 M" + (L - 5) + "," + (T + PH - 8) + " l10,-5", "class": "g-brk" }, ax);
    mk("text", { x: L + PW, y: T + PH + 42, "text-anchor": "end", "class": "g-axlbl" }, ax).innerHTML = "c" + SUB(1) + " (idag)";
    mk("text", { x: L - 4, y: T - 14, "class": "g-axlbl" }, ax).innerHTML = "c" + SUB(2) + " (nästa period)";

    // inkomstpunkt
    if (sc) {
      var y1 = sc.o.y1, y2 = sc.o.y2;
      mk("path", { d: "M" + this.X(y1) + "," + (T + PH) + " L" + this.X(y1) + "," + this.Y(y2) + " L" + L + "," + this.Y(y2), "class": "g-guide" }, layers.guides);
      mk("text", { x: this.X(y1), y: T + PH + 36, "text-anchor": "middle", "class": "g-tick" }, ax).innerHTML = "y" + SUB(1) + " = " + y1.toLocaleString("sv-SE");
      var onGrid = Math.abs(y2 / s - Math.round(y2 / s)) < 1e-9;   // krockar annars med axelns siffra
      mk("text", onGrid ? { x: L + 6, y: this.Y(y2) - 6, "class": "g-tick" } : { x: L - 8, y: this.Y(y2) - 8, "text-anchor": "end", "class": "g-tick" }, ax).innerHTML = "y" + SUB(2);
      mk("circle", { cx: this.X(y1), cy: this.Y(y2), r: 4, "class": "g-pt", style: "fill: var(--muted)" }, layers.points);
    }

    this.items = {};
  }

  Graph.prototype.get = function (name, tag, layer, attrs) {
    var e = this.items[name];
    if (!e) { e = mk(tag, attrs || {}, this.layers[layer]); this.items[name] = e; }
    return e;
  };
  Graph.prototype.hide = function (name) { var e = this.items[name]; if (e) e.style.display = "none"; };
  Graph.prototype.show = function (e) { e.style.display = ""; return e; };

  /* budgetlinje: c2 = (w - c1)(1 + r) */
  Graph.prototype.budget = function (name, w, r, cls, op) {
    var e = this.show(this.get(name, "line", "lines", { "class": cls || "g-old" }));
    var x1 = this.win.xmin - 200, x2 = this.win.xmax + 200;
    e.setAttribute("x1", this.X(x1)); e.setAttribute("y1", this.Y((w - x1) * (1 + r)));
    e.setAttribute("x2", this.X(x2)); e.setAttribute("y2", this.Y((w - x2) * (1 + r)));
    e.style.opacity = op == null ? 1 : op;
    return e;
  };
  Graph.prototype.ic = function (name, U, op, ghost) {
    var e = this.show(this.get(name, "polyline", "curves", { "class": "g-ic" + (ghost ? " ghost" : "") }));
    var pts = [], w = this.win, st = (w.xmax - w.xmin) / 220;
    for (var c1 = w.xmin + st; c1 <= w.xmax + 40; c1 += st) {
      var c2 = this.sc.ic(U, c1);
      if (isFinite(c2) && c2 > w.ymin - 100 && c2 < w.ymax + 150) pts.push(this.X(c1).toFixed(1) + "," + this.Y(c2).toFixed(1));
    }
    e.setAttribute("points", pts.join(" "));
    e.style.opacity = op == null ? 0.85 : op;
    return e;
  };
  /* indifferenskurva för ett annat scenario (annan person) i samma graf */
  Graph.prototype.icOf = function (name, sc, U, color, op) {
    var keep = this.sc; this.sc = sc;
    var e = this.ic(name, U, op);
    this.sc = keep;
    if (color) { e.style.stroke = color; e.style.strokeWidth = 2.2; }
    return e;
  };
  /* rak linje mellan två punkter i grafkoordinater */
  Graph.prototype.seg = function (name, p, q, cls, style) {
    var e = this.show(this.get(name, "line", "lines", { "class": cls || "g-guide" }));
    e.setAttribute("x1", this.X(p[0])); e.setAttribute("y1", this.Y(p[1]));
    e.setAttribute("x2", this.X(q[0])); e.setAttribute("y2", this.Y(q[1]));
    if (style) e.setAttribute("style", style);
    return e;
  };
  /* text i grafkoordinater */
  Graph.prototype.text = function (name, c, html, color, anchor, dx, dy) {
    var e = this.show(this.get(name, "text", "labels", { "class": "g-lbl" }));
    e.setAttribute("x", this.X(c[0]) + (dx || 0)); e.setAttribute("y", this.Y(c[1]) + (dy || 0));
    e.setAttribute("text-anchor", anchor || "start");
    e.style.fill = color || "var(--ink)";
    e.innerHTML = html;
    return e;
  };

  /* skuggat område mellan gammal och ny budgetlinje, på ena sidan om y1 */
  Graph.prototype.wedge = function (name, r0, r1, side, cls, op) {
    var e = this.show(this.get(name, "polygon", "area", { "class": cls }));
    var sc = this.sc, y1 = sc.o.y1, top = [], bot = [], w = this.win;
    var from = side === "right" ? y1 : w.xmin - 50, to = side === "right" ? w.xmax + 50 : y1;
    for (var x = from; x <= to + 0.1; x += 4) {
      top.push(this.X(x) + "," + this.Y((sc.Wr(r0) - x) * (1 + r0)));
      bot.push(this.X(x) + "," + this.Y((sc.Wr(r1) - x) * (1 + r1)));
    }
    e.setAttribute("points", top.concat(bot.reverse()).join(" "));
    e.style.opacity = op == null ? 1 : op;
    return e;
  };
  Graph.prototype.point = function (name, c, color, label, dx, dy, rad) {
    var g = this.show(this.get(name, "g", "points"));
    g.innerHTML = "";
    mk("circle", { cx: this.X(c[0]), cy: this.Y(c[1]), r: rad || 6, "class": "g-pt", style: "fill:" + color }, g);
    if (label) mk("text", { x: this.X(c[0]) + (dx || 10), y: this.Y(c[1]) + (dy == null ? 6 : dy), "class": "g-ptlbl", style: "fill:" + color }, g).textContent = label;
    return g;
  };
  Graph.prototype.arrow = function (name, p, q, prog, kind, dashed) {
    var col = { se: "var(--se)", ie: "var(--ie)", tot: "var(--muted)" }[kind || "tot"];
    var e = this.show(this.get(name, "line", "arrows", { "class": "g-arrow", style: "stroke:" + col, "marker-end": this.markerId(kind || "tot") }));
    if (dashed) e.setAttribute("stroke-dasharray", "6 5");
    if (!prog) { e.style.opacity = 0; return e; }
    var x1 = this.X(p[0]), y1 = this.Y(p[1]), x2 = this.X(q[0]), y2 = this.Y(q[1]);
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1, s = 10;
    var ux = dx / len, uy = dy / len, l2 = Math.max(0, len - 2 * s) * prog;
    e.setAttribute("x1", x1 + ux * s); e.setAttribute("y1", y1 + uy * s);
    e.setAttribute("x2", x1 + ux * (s + l2)); e.setAttribute("y2", y1 + uy * (s + l2));
    e.style.opacity = len > 2 * s + 2 ? 1 : 0;
    return e;
  };
  Graph.prototype.lineLabel = function (name, html, w, r, c2at, left, color) {
    var c1 = w - c2at / (1 + r);
    var e = this.show(this.get(name, "text", "labels", { "class": "g-lbl" }));
    e.setAttribute("x", this.X(c1) + (left ? -9 : 9)); e.setAttribute("y", this.Y(c2at) - 4);
    e.setAttribute("text-anchor", left ? "end" : "start");
    e.style.fill = color || "var(--ink)";
    e.innerHTML = html;
    return e;
  };
  /* omvandla en pekarhändelse till grafkoordinater */
  Graph.prototype.toData = function (evt) {
    var pt = this.svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
    var p = pt.matrixTransform(this.svg.getScreenCTM().inverse());
    return { px: p.x, py: p.y, c1: this.invX(p.x), c2: this.invY(p.y) };
  };
  Graph.prototype.mk = mk;

  /* Gör ett SVG-element dragbart. onMove får grafkoordinater {c1, c2}; onKey får +1/-1 från piltangenterna. */
  Graph.prototype.draggable = function (node, onMove, onKey) {
    var self = this;
    function move(e) { onMove(self.toData(e)); }
    node.addEventListener("pointerdown", function (e) {
      e.preventDefault(); node.setPointerCapture(e.pointerId); move(e);
      node.addEventListener("pointermove", move);
    });
    function up() { node.removeEventListener("pointermove", move); }
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    if (onKey) node.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); onKey(1); }
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); onKey(-1); }
    });
  };
  /* Ett dragbart handtag (cirkel med etikett) i UI-lagret. */
  Graph.prototype.handle = function (name, label, aria) {
    var g = this.get(name, "g", "ui");
    if (!g.firstChild) {
      mk("circle", { r: 12, "class": "g-handle", tabindex: 0, role: "slider", "aria-label": aria || "Dragbar punkt. Använd piltangenterna." }, g);
      mk("text", { "class": "g-handlelbl", "text-anchor": "middle" }, g).textContent = label || "dra";
    }
    return g;
  };
  Graph.prototype.placeHandle = function (name, c) {
    var g = this.items[name]; if (!g) return;
    var x = this.X(c[0]), y = this.Y(c[1]);
    g.firstChild.setAttribute("cx", x); g.firstChild.setAttribute("cy", y);
    g.lastChild.setAttribute("x", x); g.lastChild.setAttribute("y", y - 18);
  };

  /* ---------- Stapeldiagram ---------- */
  /* opts: {categories: [..], height, fmt}. update(stacks, max): stacks[i] = [{v, color, label}] */
  function BarChart(host, opts) {
    var VW = 600, VH = opts.height || 330, L = 76, T = 22, B = 46, R = 14;
    var PW = VW - L - R, PH = VH - T - B;
    var fig = document.createElement("figure"); fig.className = "graph";
    var svg = mk("svg", { viewBox: "0 0 " + VW + " " + VH, role: "img", "aria-label": opts.label || "Stapeldiagram" });
    fig.appendChild(svg);
    if (opts.caption) { var fc = document.createElement("figcaption"); fc.innerHTML = opts.caption; fig.appendChild(fc); }
    host.appendChild(fig);
    var grid = mk("g", {}, svg), bars = mk("g", {}, svg), lbls = mk("g", {}, svg);
    var n = opts.categories.length, slot = PW / n, bw = Math.min(90, slot * 0.6);
    opts.categories.forEach(function (c, i) {
      mk("text", { x: L + slot * (i + 0.5), y: T + PH + 22, "text-anchor": "middle", "class": "g-tick" }, svg).innerHTML = c;
    });
    mk("path", { d: "M" + L + "," + T + " L" + L + "," + (T + PH) + " L" + (L + PW) + "," + (T + PH), "class": "g-axis" }, svg);
    var fmt = opts.fmt || function (v) { return Math.round(v).toLocaleString("sv-SE"); };
    var tickFmt = opts.tickFmt || fmt;
    /* runda steg så att axelsiffrorna blir korta: toppen = 4 steg */
    function nice(m) {
      var st = m / 4, p = Math.pow(10, Math.floor(Math.log10(st))), f = st / p;
      var c = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].filter(function (x) { return x >= f - 1e-9; })[0];
      return 4 * c * p;
    }
    this.update = function (stacks, max) {
      var tot = stacks.map(function (s) { return s.reduce(function (a, x) { return a + Math.max(0, x.v); }, 0); });
      var m = max || nice(Math.max.apply(null, tot.concat([1])) * 1.08);
      grid.innerHTML = ""; bars.innerHTML = ""; lbls.innerHTML = "";
      for (var k = 1; k <= 4; k++) {
        var v = m * k / 4, y = T + PH - PH * k / 4;
        mk("line", { x1: L, y1: y, x2: L + PW, y2: y, "class": "g-grid" }, grid);
        mk("text", { x: L - 8, y: y + 4, "text-anchor": "end", "class": "g-tick" }, grid).textContent = tickFmt(v);
      }
      stacks.forEach(function (s, i) {
        var x = L + slot * (i + 0.5) - bw / 2, y = T + PH;
        s.forEach(function (seg) {
          var h = Math.max(0, seg.v) / m * PH;
          y -= h;
          mk("rect", { x: x, y: y, width: bw, height: Math.max(0, h), style: "fill:" + seg.color }, bars);
        });
        mk("text", { x: x + bw / 2, y: Math.max(T + 12, y - 7), "text-anchor": "middle", "class": "g-lbl", style: "font-weight:700; fill: var(--ink)" }, lbls).textContent = fmt(tot[i]);
      });
    };
  }

  /* ---------- Animation ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(dur, fn) {
    return new Promise(function (resolve) {
      if (reduce || dur <= 0) { fn(1); resolve(); return; }
      var t0 = null;
      function tick(ts) {
        if (t0 === null) t0 = ts;
        var t = Math.min(1, (ts - t0) / dur);
        fn(ease(t));
        if (t < 1) requestAnimationFrame(tick); else resolve();
      }
      requestAnimationFrame(tick);
    });
  }
  function lerp(p, q, t) { return p + (q - p) * t; }

  return { W: W, scenario: scenario, Graph: Graph, BarChart: BarChart, tween: tween, lerp: lerp, SUB: SUB };
})();
