/* Kapitel: Indifferenskurvor (lika nöjd, MRS, kurvkartan, tålmodig och otålig) */
(function () {
  "use strict";
  var T = Tid, E = Econ, kr = T.kr, S = T.SARA;
  var c1 = "c<sub>1</sub>", c2 = "c<sub>2</sub>";
  var A = [900, 1620], U0 = S.U(A[0], A[1]);
  var screens = [];

  /* 1. Lika nöjd: dra punkten tills Sara är lika nöjd som i A */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Lika nöjd</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Dra punkten uppåt eller nedåt längs den streckade linjen.", true);
    g.point("A", A, "var(--old)", "A", 12, 6);
    var X0 = 600, target = S.ic(U0, X0), c = 1700;
    g.seg("vline", [X0, 0], [X0, 3000], "g-guide");
    var hit = g.get("hit", "line", "ui", { "class": "g-hit", x1: g.X(X0), x2: g.X(X0), y1: g.Y(3000), y2: g.Y(0) });
    var h = g.handle("h", "B", "Punkten B. Använd piltangenterna för att flytta den uppåt eller nedåt.");
    cols.right.innerHTML = "<p>Sara konsumerar 900 kr idag och 1 620 kr nästa period (punkt A).</p>" +
      "<p>Nu får hon bara <b>600 kr idag</b>. Hur mycket måste hon få nästa period för att vara <b>precis lika nöjd</b> som i A? Dra punkten B.</p>" +
      '<p class="muted"><small>Saras nytta är U = ' + c1 + "<sup>0,4</sup> · " + c2 + "<sup>0,6</sup>, men du behöver inte räkna: appen säger till hur hon känner sig.</small></p>";
    var out = App.el("p", "big readout"); cols.right.appendChild(out);
    var say = T.feedback(cols.right);
    var btns = App.el("div", "btnrow"); cols.right.appendChild(btns);
    var showBtn = T.button(btns, "Visa svaret");
    var solved = false;
    function set(v) {
      if (solved) return;
      c = Math.max(0, Math.min(3000, v));
      g.placeHandle("h", [X0, c]);
      out.innerHTML = c2 + " = " + kr(c) + " kr";
      var d = c - target;
      if (Math.abs(d) <= 25) win();
      else say(d < 0 ? "bad" : "info", d < 0 ? "Sara är <b>mindre nöjd</b> än i A. Hon har förlorat 300 kr idag och behöver mer nästa period." : "Nu är Sara <b>nöjdare</b> än i A. Det räcker med mindre.");
    }
    function win() {
      solved = true; c = target; g.placeHandle("h", [X0, c]);
      out.innerHTML = c2 + " = " + kr(c) + " kr";
      g.point("B", [X0, c], "var(--accent)", "B", -22, 6);
      g.hide("h"); g.hide("hit");
      E.tween(900, function (t) { g.ic("ic", U0, 0.9 * t); });
      g.text("iclbl", [1900, S.ic(U0, 1900)], "lika nöjd som i A", "var(--muted)", "start", 4, -10);
      var right = [1200, S.ic(U0, 1200)];
      g.point("C", right, "var(--accent)", "C", 10, -8);
      say("ok", "<b>Precis!</b> Sara behöver " + kr(target) + " kr nästa period, alltså " + kr(target - 1620) + " kr mer, för att kompensera för 300 kr mindre idag. " +
        "Alla punkter där hon är lika nöjd bildar en <b>indifferenskurva</b>. Punkten C = (1 200, " + kr(right[1]) + ") ligger också på den: där får hon 300 kr mer idag men avstår bara " + kr(1620 - right[1]) + " kr nästa period.");
      showBtn.disabled = true;
      ctx.unlock();
    }
    g.draggable(h, function (d) { set(d.c2); }, function (k) { set(c + 10 * k); });
    g.draggable(hit, function (d) { set(d.c2); });
    showBtn.onclick = function () { E.tween(600, function (t) { g.placeHandle("h", [X0, E.lerp(c, target, t)]); }).then(win); };
    ctx.lock();
    set(c);
  });

  /* 2. MRS: lutningen på kurvan */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Hur mycket är en krona idag värd för Sara?</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Den röda linjen är tangenten: lutningen på indifferenskurvan i punkten.", true);
    g.ic("ic", U0);
    var h = g.handle("h", "dra", "Punkt på indifferenskurvan. Använd piltangenterna för att flytta den.");
    h.firstChild.classList.add("h");
    var hit = g.get("hit", "polyline", "ui", { "class": "g-hit h", points: g.items.ic.getAttribute("points") });
    cols.right.innerHTML = "<p>Dra punkten längs indifferenskurvan. Lutningen på kurvan säger hur mycket konsumtion nästa period Sara är beredd att avstå för <b>en krona till idag</b>. Det kallas den <b>marginella substitutionskvoten</b>, MRS.</p>";
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    var x = 900;
    function set(v) {
      x = Math.max(380, Math.min(2300, v));
      var y = S.ic(U0, x), m = T.mrs(S, [x, y]), d = 260;
      g.placeHandle("h", [x, y]);
      g.seg("tan", [x - d, y + m * d], [x + d, y - m * d], "g-new", "stroke-width: 2.4");
      out.innerHTML = c1 + " = " + kr(x) + " kr, " + c2 + " = " + kr(y) + " kr<br>MRS = <b>" + T.dec(m) + "</b>: för en krona till idag är Sara beredd att avstå " + T.dec(m) + " kr nästa period.";
    }
    g.draggable(h, function (d) { set(d.c1); }, function (k) { set(x + 20 * k); });
    g.draggable(hit, function (d) { set(d.c1); });
    set(x);
    ctx.mcq(cols.right, {
      id: "ic-mrs", prompt: "Vad händer med MRS när Sara rör sig uppåt längs kurvan, alltså när hon har mindre idag och mer nästa period?",
      options: [
        { t: "MRS blir större", ok: true, fb: "När hon har lite idag är varje krona idag värdefull, och hon är beredd att avstå mycket nästa period för att få en till. Det är avtagande marginalnytta, och det är därför kurvan är konvex: brant till vänster, flack till höger." },
        { t: "MRS blir mindre", fb: "Dra punkten uppåt till vänster och titta på siffran och på hur brant tangenten blir." },
        { t: "MRS är lika stor överallt", fb: "Då hade indifferenskurvan varit en rak linje. Dra punkten och se hur lutningen ändras." }
      ]
    });
  });

  /* 3. Kartan av indifferenskurvor */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>En karta av kurvor</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Tre av Saras indifferenskurvor. Det finns en genom varje punkt.", true);
    var P = [300, 2400], Q = [600, S.ic(U0, 600)], R = [1300, 2000], Sp = [1500, S.ic(U0, 1500)];
    var Ulo = S.U(P[0], P[1]), Uhi = S.U(R[0], R[1]);
    [["lo", Ulo, "U<tspan baseline-shift=\"sub\" font-size=\"72%\">1</tspan>"], ["mid", U0, "U<tspan baseline-shift=\"sub\" font-size=\"72%\">2</tspan>"], ["hi", Uhi, "U<tspan baseline-shift=\"sub\" font-size=\"72%\">3</tspan>"]].forEach(function (k) {
      g.ic(k[0], k[1]);
      g.text(k[0] + "l", [2380, S.ic(k[1], 2380)], k[2], "var(--muted)", "start", 4, -6);
    });
    g.point("P", P, "var(--accent)", "P", 10, -6);
    g.point("Q", Q, "var(--accent)", "Q", 10, -6);
    g.point("R", R, "var(--accent)", "R", 10, -6);
    g.point("S", Sp, "var(--accent)", "S", 10, -6);
    cols.right.innerHTML = "<p>Kurvor längre ut från origo betyder att Sara är nöjdare, eftersom hon kan få mer av båda.</p>" +
      '<table class="facts"><tr><th>Punkt</th><th>' + c1 + "</th><th>" + c2 + "</th></tr>" +
      [["P", P], ["Q", Q], ["R", R], ["S", Sp]].map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + kr(r[1][0]) + "</td><td>" + kr(r[1][1]) + "</td></tr>"; }).join("") + "</table>";
    ctx.mcq(cols.right, {
      id: "ic-bast", prompt: "Vilken punkt föredrar Sara mest?",
      options: [
        { t: "P", fb: "P har mest konsumtion nästa period, men nästan ingenting idag. Den ligger på den lägsta kurvan." },
        { t: "Q", fb: "Q ligger på mittenkurvan. Det finns en punkt på en högre kurva." },
        { t: "R", ok: true, fb: "R ligger på den yttersta kurvan, U₃." },
        { t: "S", fb: "S ligger på mittenkurvan. Det finns en punkt på en högre kurva." }
      ]
    });
    ctx.mcq(cols.right, {
      id: "ic-lika", prompt: "Mellan vilka två punkter är Sara indifferent, alltså lika nöjd?",
      options: [
        { t: "P och Q", fb: "De ligger på olika kurvor." },
        { t: "Q och S", ok: true, fb: "Båda ligger på samma indifferenskurva, U₂." },
        { t: "R och S", fb: "De ligger på olika kurvor." }
      ]
    });
    ctx.mcq(cols.right, {
      id: "ic-korsa", prompt: "Kan två av Saras indifferenskurvor korsa varandra?",
      options: [
        { t: "Ja, det händer ibland", fb: "Tänk på korsningspunkten: den skulle ligga på två kurvor med olika nyttonivå samtidigt." },
        { t: "Nej", ok: true, fb: "Korsningspunkten skulle vara lika bra som allt på båda kurvorna. Då vore kurvorna samma kurva. Varje punkt har exakt en nyttonivå." }
      ]
    });
  });

  /* 4. Tålmodig och otålig */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Tålmodig och otålig</h2>";
    var cols = T.twoCol(box);
    var Ept = [1000, 1500];
    var g = T.graph(cols.left, S, "Tre personers indifferenskurvor genom samma punkt (1 000, 1 500).", true);
    var people = [
      { n: "Tim", s: T.TIM, col: "var(--ie)", d: "tålmodig" },
      { n: "Sara", s: T.SARA, col: "var(--old)", d: "mittemellan" },
      { n: "Olle", s: T.OLLE, col: "var(--se)", d: "otålig" }
    ];
    people.forEach(function (p, i) {
      p.U = p.s.U(Ept[0], Ept[1]);
      g.icOf("ic" + i, p.s, p.U, p.col, 0.9);
      var lx = 2150;
      g.text("l" + i, [lx, p.s.ic(p.U, lx)], p.n, p.col, "start", 6, -6).style.fontWeight = 700;
    });
    g.point("E", Ept, "var(--old)", null, 0, 0, 6);
    cols.right.innerHTML = "<p>Tim, Sara och Olle har samma konsumtion idag och nästa period. Men de värderar framtiden olika.</p>";
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    T.toggle(cols.right, people.map(function (p) { return p.n; }), function (i) {
      people.forEach(function (p, k) { g.items["ic" + k].style.opacity = k === i ? 1 : 0.25; g.items["ic" + k].style.strokeWidth = k === i ? 3 : 2; });
      var p = people[i], m = T.mrs(p.s, Ept), d = 230;
      g.seg("tan", [Ept[0] - d, Ept[1] + m * d], [Ept[0] + d, Ept[1] - m * d], "g-new", "stroke-width: 2.2; stroke:" + p.col);
      out.innerHTML = "<b>" + p.n + "</b>: MRS = " + T.dec(m) + ". För en krona till idag är " + p.n + " beredd att avstå " + T.dec(m) + " kr nästa period.";
    }, 1);
    ctx.mcq(cols.right, {
      id: "ic-otalig", prompt: "Vem är mest otålig?",
      options: [
        { t: "Tim", fb: "Tims kurva är flackast. Han avstår bara 0,64 kr nästa period för en krona idag. Han är den mest tålmodiga." },
        { t: "Sara", fb: "Sara ligger mittemellan." },
        { t: "Olle", ok: true, fb: "Olles kurva är brantast i punkten. Han är beredd att avstå 2,25 kr nästa period för en krona till idag. Hög MRS betyder att man värderar nuet högt." }
      ]
    });
  });

  /* 5. Sammanfattning */
  screens.push(function (box, ctx) {
    T.takeaways(box, [
      "<b>En indifferenskurva</b> visar alla kombinationer av " + c1 + " och " + c2 + " som man är lika nöjd med. Kurvor längre ut är bättre, och två kurvor korsar aldrig varandra.",
      "<b>MRS</b> är kurvans lutning (utan minustecken): hur mycket " + c2 + " man är beredd att avstå för en krona till idag.",
      "<b>Avtagande marginalnytta</b> gör kurvorna konvexa: ju mindre man har idag, desto mer är en krona idag värd.",
      "<b>Otåliga</b> personer har branta kurvor (hög MRS), <b>tålmodiga</b> har flacka."
    ]);
    T.scoreLine(box, ctx);
  });

  App.register({ id: "indifferenskurvor", title: "Indifferenskurvor", screens: screens,
    scored: ["ic-mrs", "ic-bast", "ic-lika", "ic-korsa", "ic-otalig"] });
})();
