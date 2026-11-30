/* Kapitel: Det bästa valet (tangeringspunkten, MRS = 1 + r, punkt D, Tim, Sara och Olle) */
(function () {
  "use strict";
  var T = Tid, E = Econ, kr = T.kr, S = T.SARA, R = T.R;
  var c1 = "c<sub>1</sub>", c2 = "c<sub>2</sub>";
  var A = S.A, U0 = S.U0, D = [1500, 900];
  var screens = [];

  /* 1. Den högsta kurvan man har råd med */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Så nöjd som möjligt</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Saras budgetlinje och tre av hennes indifferenskurvor.");
    var Ulo = S.U(D[0], D[1]), Uhi = U0 * 1.22;
    [["I", Ulo], ["II", U0], ["III", Uhi]].forEach(function (k) {
      g.ic("ic" + k[0], k[1]);
      g.text("l" + k[0], [2330, S.ic(k[1], 2330)], k[0], "var(--muted)", "start", 4, -6).style.fontWeight = 700;
    });
    cols.right.innerHTML = "<p>Nu sätter vi ihop de två verktygen. Budgetlinjen visar vad Sara <b>har råd med</b>. Indifferenskurvorna visar vad hon <b>tycker om</b>. Hon vill komma till en så hög kurva som möjligt.</p>";
    ctx.mcq(cols.right, {
      id: "opt-kurva", prompt: "Vilken kurva är den bästa som Sara har råd att nå?",
      options: [
        { t: "Kurva I", fb: "Sara har råd med punkter på kurva I, där den skär budgetlinjen. Men mellan skärningspunkterna ligger budgetlinjen ovanför kurvan, så hon kan nå en högre kurva." },
        { t: "Kurva II", ok: true, fb: "Kurva II nuddar budgetlinjen i en enda punkt, A. Där <b>tangerar</b> kurvan linjen. Ingen högre kurva går att nå." },
        { t: "Kurva III", fb: "Kurva III ligger helt ovanför budgetlinjen. Sara har inte råd med någon punkt på den." }
      ],
      onDone: function () { g.point("A", A, "var(--old)", "A", 12, -6); }
    });
  });

  /* 2. Hitta optimum genom att dra längs budgetlinjen */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Hitta Saras bästa val</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Den prickade kurvan är indifferenskurvan genom punkten du valt.");
    var hit = g.get("hit", "line", "ui", { "class": "g-hit h", x1: g.X(0), y1: g.Y(2700), x2: g.X(2250), y2: g.Y(0) });
    var h = g.handle("h", "dra", "Punkt på budgetlinjen. Använd piltangenterna för att flytta den.");
    h.firstChild.classList.add("h");
    cols.right.innerHTML = "<p>Dra punkten längs budgetlinjen tills Sara är så nöjd som möjligt. Jämför hur mycket hon <b>värderar</b> en krona till idag (MRS) med vad den <b>kostar</b> (1 + r = 1,20).</p>";
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    var say = T.feedback(cols.right);
    var btns = App.el("div", "btnrow"); cols.right.appendChild(btns);
    var showBtn = T.button(btns, "Visa svaret");
    var x = 300, solved = false;
    function at(v) { return [v, T.budgetC2(S, v)]; }
    function set(v) {
      if (solved) return;
      x = Math.max(120, Math.min(2150, v));
      var p = at(x), m = T.mrs(S, p);
      g.placeHandle("h", p);
      g.ic("cur", S.U(p[0], p[1]), 0.9, true);
      out.innerHTML = c1 + " = " + kr(p[0]) + " kr, " + c2 + " = " + kr(p[1]) + " kr<br>MRS = <b>" + T.dec(m) + "</b> &nbsp; jämfört med &nbsp; 1 + r = <b>1,20</b>";
      if (Math.abs(x - A[0]) <= 20) { win(); return; }
      var near = Math.abs(x - A[0]) <= 80 ? " Du är nära!" : "";
      if (m > 1 + R) say("info", "MRS = " + T.dec(m) + " är större än 1,20. Sara är beredd att avstå " + T.dec(m) + " kr nästa period för en krona till idag, men den kostar bara 1,20 kr. Hon vinner på att konsumera <b>mer idag</b>: flytta åt höger." + near);
      else say("info", "MRS = " + T.dec(m) + " är mindre än 1,20. En krona till idag kostar 1,20 kr nästa period, men Sara är bara beredd att avstå " + T.dec(m) + " kr. Hon vinner på att konsumera <b>mindre idag</b>: flytta åt vänster." + near);
    }
    function win() {
      solved = true; x = A[0];
      g.placeHandle("h", A); g.hide("h"); g.hide("hit"); g.hide("cur");
      g.ic("ic", U0, 0.95);
      g.point("A", A, "var(--old)", "A", 12, -6);
      out.innerHTML = c1 + " = 900 kr, " + c2 + " = 1 620 kr<br>MRS = <b>1,20</b> = 1 + r";
      say("ok", "<b>Precis!</b> I A är MRS = 1 + r. Det Sara är beredd att betala för en krona till idag är exakt vad den kostar. Indifferenskurvan <b>tangerar</b> budgetlinjen. Sara konsumerar 900 kr idag och sparar 100 kr.");
      showBtn.disabled = true;
      ctx.unlock();
    }
    g.draggable(h, function (d) { set(d.c1); }, function (k) { set(x + 10 * k); });
    g.draggable(hit, function (d) { set(d.c1); });
    showBtn.onclick = function () {
      var from = x;
      E.tween(700, function (t) { var v = E.lerp(from, A[0], t); g.placeHandle("h", at(v)); g.ic("cur", S.U(v, T.budgetC2(S, v)), 0.9, true); }).then(win);
    };
    ctx.lock();
    set(x);
  });

  /* 3. Punkt D */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Varför inte punkt D?</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Indifferenskurvan genom D skär budgetlinjen.");
    g.ic("icD", S.U(D[0], D[1]));
    g.point("D", D, "var(--new)", "D", 12, -6);
    var mD = T.mrs(S, D), d = 300;
    g.seg("tan", [D[0] - d, D[1] + mD * d], [D[0] + d, D[1] - mD * d], "g-new", "stroke-width: 2.2");
    cols.right.innerHTML = "<p>Anta att Sara i stället väljer D = (1 500, 900). Hon lånar alltså 500 kr idag.</p>" +
      "<p>I D är hennes MRS = " + T.dec(mD) + ". Den röda linjen visar lutningen på hennes indifferenskurva där. Den är flackare än budgetlinjen.</p>";
    ctx.mcq(cols.right, {
      id: "opt-D", prompt: "I D är MRS = 0,40 och 1 + r = 1,20. Vad borde Sara göra?",
      options: [
        { t: "Konsumera mer idag", fb: "Hon är bara beredd att avstå 0,40 kr nästa period för en krona till idag, men den kostar 1,20 kr. Det lönar sig inte." },
        { t: "Konsumera mindre idag", ok: true, fb: "Om Sara konsumerar en krona mindre idag får hon 1,20 kr mer nästa period. För att avstå kronan idag kräver hon bara 0,40 kr. Hon vinner 0,80 kr i nytta på varje sådan flytt, ända tills MRS = 1,20 i A." },
        { t: "Stanna i D", fb: "D ligger på budgetlinjen, men kurvan genom D skär linjen. Då finns det bättre punkter längs linjen." }
      ],
      onDone: function () {
        g.ic("ic", U0, 0.95);
        g.point("A", A, "var(--old)", "A", 12, -6);
        E.tween(800, function (t) { g.arrow("DA", D, A, t, "tot"); });
      }
    });
  });

  /* 4. Varför på linjen, och de två villkoren */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Varför hamnar man på linjen?</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "F ligger under budgetlinjen.");
    var F = [700, 1200];
    g.point("F", F, "var(--accent)", "F", -22, 18);
    cols.right.innerHTML = "<p>Sara funderar på att konsumera 700 kr idag och 1 200 kr nästa period, punkt F.</p>";
    var formula = App.el("div", "fb info",
      "<p><b>Det bästa valet uppfyller två villkor</b></p>" +
      "<p>1. Det ligger <b>på budgetlinjen</b>: " + c2 + " = (1 + r)(W − " + c1 + ").</p>" +
      "<p>2. Indifferenskurvan <b>tangerar</b> linjen: MRS = 1 + r.</p>" +
      "<p class=\"muted\"><small>För den som vill räkna: med nyttan U = " + c1 + "<sup>a</sup> · " + c2 + "<sup>1−a</sup> är MRS = a/(1 − a) · " + c2 + "/" + c1 + ". De två villkoren ger då " + c1 + " = a · W. För Sara: 0,4 · 2 250 = 900 kr.</small></p>");
    ctx.mcq(cols.right, {
      id: "opt-linjen", prompt: "Varför är F ett dåligt val?",
      options: [
        { t: "Sara har inte råd med F", fb: "F ligger under budgetlinjen, så hon har råd. Problemet är ett annat." },
        { t: "Hon lämnar pengar oanvända och kan få mer av båda", ok: true, fb: "Allt i det skuggade området har Sara också råd med, och där har hon mer av båda. Så länge mer alltid är bättre hamnar det bästa valet på budgetlinjen." },
        { t: "Hon sparar för lite", fb: "Hon konsumerar 700 kr idag och sparar 300 kr. Men det hon sparar blir 360 kr, och 1 500 + 360 = 1 860 kr, inte 1 200 kr. Något går förlorat." }
      ],
      onDone: function () {
        var poly = g.get("better", "polygon", "area", { "class": "g-gain" });
        poly.setAttribute("points", [F, [F[0], T.budgetC2(S, F[0])], [S.W0 - F[1] / 1.2, F[1]]].map(function (p) { return g.X(p[0]) + "," + g.Y(p[1]); }).join(" "));
        cols.right.appendChild(formula);
      }
    });
  });

  /* 5. Tim, Sara och Olle väljer */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Tim, Sara och Olle väljer</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Samma budgetlinje, olika preferenser.");
    var people = [
      { n: "Tim", s: T.TIM, col: "var(--ie)", L: "T" },
      { n: "Sara", s: T.SARA, col: "var(--old)", L: "A" },
      { n: "Olle", s: T.OLLE, col: "var(--se)", L: "O" }
    ];
    cols.right.innerHTML = "<p>Tim, Sara och Olle har samma inkomster (1 000 kr idag, 1 500 kr nästa period) och samma ränta. Bara deras tålamod skiljer dem åt. Välj en person.</p>";
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    T.toggle(cols.right, people.map(function (p) { return p.n; }), function (i) {
      people.forEach(function (p, k) {
        g.point(p.L, p.s.A, p.col, p.L, 10, -8, k === i ? 7 : 5).style.opacity = k === i ? 1 : 0.45;
      });
      var p = people[i], sv = 1000 - p.s.A[0];
      g.icOf("ic", p.s, p.s.U0, p.col, 1);
      out.innerHTML = "<b>" + p.n + "</b> väljer " + p.L + " = (" + kr(p.s.A[0]) + ", " + kr(p.s.A[1]) + ") och " + (sv > 0 ? "<b>sparar " + kr(sv) + " kr</b>." : "<b>lånar " + kr(-sv) + " kr</b>.");
    }, 0);
    ctx.mcq(cols.right, {
      id: "opt-lanar", prompt: "Vem lånar?",
      options: [
        { t: "Tim", fb: "Tim är tålmodig och sparar 325 kr." },
        { t: "Sara", fb: "Sara sparar 100 kr." },
        { t: "Olle", ok: true, fb: "Olle är otålig och konsumerar 1 350 kr idag, mer än sin inkomst. Han lånar 350 kr och betalar tillbaka 420 kr nästa period." },
        { t: "Ingen av dem", fb: "Välj Olle i grafen och jämför hans konsumtion idag med hans inkomst idag." }
      ]
    });
  });

  /* 6. Sammanfattning */
  screens.push(function (box, ctx) {
    T.takeaways(box, [
      "<b>Det bästa valet</b> ligger på den högsta indifferenskurva man har råd att nå. Där tangerar kurvan budgetlinjen.",
      "<b>Villkoret MRS = 1 + r:</b> det man är beredd att avstå för en krona till idag är exakt vad den kostar. Är MRS större bör man konsumera mer idag, är den mindre bör man konsumera mindre idag.",
      "<b>Samma budget, olika val:</b> tålmodiga personer sparar, otåliga lånar."
    ]);
    T.scoreLine(box, ctx);
  });

  App.register({ id: "basta-valet", title: "Det bästa valet", screens: screens,
    scored: ["opt-kurva", "opt-D", "opt-linjen", "opt-lanar"] });
})();
