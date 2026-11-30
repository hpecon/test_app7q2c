/* Kapitel: Budgetlinjen (spara eller låna, ändpunkter, lutning, räntan vrider linjen) */
(function () {
  "use strict";
  var T = Tid, E = Econ, kr = T.kr, S = T.SARA;
  var c1 = "c<sub>1</sub>", c2 = "c<sub>2</sub>", y1 = "y<sub>1</sub>", y2 = "y<sub>2</sub>";
  var screens = [];

  /* 1. Introduktion */
  screens.push(function (box) {
    box.innerHTML = "<h2>Spara eller låna?</h2>" +
      "<p>Sara tjänar <b>1 000 kr idag</b> och <b>1 500 kr nästa period</b>. Hon kan spara och låna så mycket hon vill till räntan <b>20 %</b>. Det är samma exempel som på föreläsningen.</p>" +
      '<div class="people">' +
      '<div class="person"><h3>Om Sara sparar 200 kr</h3><dl>' +
      "<dt>Idag</dt><dd>1 000 − 200 = 800 kr</dd>" +
      "<dt>Nästa period</dt><dd>1 500 + 200 · 1,2 = 1 740 kr</dd></dl></div>" +
      '<div class="person"><h3>Om Sara lånar 300 kr</h3><dl>' +
      "<dt>Idag</dt><dd>1 000 + 300 = 1 300 kr</dd>" +
      "<dt>Nästa period</dt><dd>1 500 − 300 · 1,2 = 1 140 kr</dd></dl></div></div>" +
      "<p>Varje krona hon sparar idag blir 1,20 kr nästa period. Varje krona hon lånar idag kostar 1,20 kr att betala tillbaka.</p>" +
      "<p>Alla kombinationer av " + c1 + " (konsumtion idag) och " + c2 + " (konsumtion nästa period) som Sara har råd med bildar hennes <b>budgetlinje</b>. Den ska vi rita nu.</p>";
  });

  /* 2. Sparreglaget: punkterna bildar en linje */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Rita budgetlinjen punkt för punkt</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Varje gång du flyttar reglaget lämnar punkten ett spår.", true);
    g.point("E", [1000, 1500], "var(--muted)", "inkomst", 10, -8, 5);
    var trail = g.get("trail", "g", "points");
    var seen = {};
    cols.right.innerHTML = "<p>Dra i reglaget. Positivt tal betyder att Sara sparar, negativt att hon lånar.</p>";
    var s = T.slider(cols.right, "bud-s", "Sparande idag", -1250, 1000, 50, 0, function (v) { return (v < 0 ? "lånar " + kr(-v) : v > 0 ? "sparar " + kr(v) : "0") + " kr"; });
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    var drawBtn = T.button(cols.right, "Visa hela budgetlinjen");
    var note = App.el("p", "muted"); cols.right.appendChild(note);
    function upd() {
      var sv = s.value(), p = [1000 - sv, 1500 + 1.2 * sv];
      if (!seen[sv]) {
        seen[sv] = true;
        g.mk("circle", { cx: g.X(p[0]), cy: g.Y(p[1]), r: 3, style: "fill: var(--accent); opacity: 0.55" }, trail);
      }
      g.point("P", p, "var(--accent)", null, 0, 0, 7);
      out.innerHTML = c1 + " = 1 000 − (" + kr(sv).replace("-", "−") + ") = <b>" + kr(p[0]) + " kr</b><br>" +
        c2 + " = 1 500 + 1,2 · (" + kr(sv).replace("-", "−") + ") = <b>" + kr(p[1]) + " kr</b>";
      var n = Object.keys(seen).length;
      note.textContent = n < 6 ? "Prova några olika värden och se var punkterna hamnar." : "Ser du mönstret? Alla punkter ligger på en rak linje.";
    }
    s.onInput(upd); upd();
    drawBtn.onclick = function () {
      drawBtn.disabled = true;
      E.tween(700, function (t) { g.budget("bud", S.W0, 0.2, "g-old", t); });
      g.lineLabel("budlbl", "budgetlinjen", S.W0, 0.2, 2300, false, "var(--old)");
    };
    ctx.numeric(cols.right, {
      id: "bud-lan500", prompt: "Sara lånar 500 kr idag. Hur mycket kan hon konsumera nästa period?",
      answer: 900, tol: 0.5, unit: "kr",
      ok: "Hon ska betala tillbaka 500 · 1,2 = 600 kr, så det blir 1 500 − 600 = 900 kr kvar. Punkten (1 500, 900) ligger på budgetlinjen.",
      hint: "Lånet ska betalas tillbaka med ränta: 500 · 1,2. Dra det från inkomsten nästa period."
    });
  });

  /* 3. Ändpunkterna */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Var skär linjen axlarna?</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Inkomstpunkten (1 000, 1 500) ligger alltid på budgetlinjen.", true);
    cols.right.innerHTML = "<p>Ett snabbt sätt att rita en budgetlinje är att hitta de två ändpunkterna och dra en linje mellan dem.</p>";
    var got = { x: false, y: false };
    function maybeLine() {
      if (got.x && got.y) {
        E.tween(700, function (t) { g.budget("bud", S.W0, 0.2, "g-old", t); });
        g.lineLabel("budlbl", "lutning −1,2", S.W0, 0.2, 1500, false, "var(--old)");
      }
    }
    ctx.numeric(cols.right, {
      id: "bud-max1", prompt: "Hur mycket kan Sara konsumera <b>idag</b> som mest? Hon får låna så mycket som hon kan betala tillbaka nästa period.",
      answer: 2250, tol: 0.5, unit: "kr",
      ok: "Nästa period har hon 1 500 kr. Det räcker för att betala tillbaka ett lån på 1 500 / 1,2 = 1 250 kr. Alltså 1 000 + 1 250 = 2 250 kr. Det är nuvärdet av hennes inkomster.",
      hint: "Hur stort lån kan 1 500 kr nästa period betala tillbaka? Lånet växer med 1,2.",
      onDone: function () { got.x = true; g.point("X", [2250, 0], "var(--old)", "2 250", -10, -12); g.items.X.lastChild.setAttribute("text-anchor", "end"); maybeLine(); }
    });
    ctx.numeric(cols.right, {
      id: "bud-max2", prompt: "Hur mycket kan Sara konsumera <b>nästa period</b> som mest? Då sparar hon allt hon tjänar idag.",
      answer: 2700, tol: 0.5, unit: "kr",
      ok: "1 000 · 1,2 + 1 500 = 2 700 kr.",
      hint: "Sparar hon allt idag växer 1 000 kr till 1 000 · 1,2. Lägg till inkomsten nästa period.",
      onDone: function () { got.y = true; g.point("Y", [0, 2700], "var(--old)", "2 700", 12, 4); maybeLine(); }
    });
  });

  /* 4. Lutningen */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Lutningen är priset</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Trappsteget visar lutningen: 500 kr mer idag kostar 600 kr nästa period.");
    var p = [1000, 1500], q = [1500, 900];
    g.seg("run", p, [1500, 1500], "g-guide", "stroke: var(--se); stroke-width: 2.4; stroke-dasharray: none");
    g.seg("rise", [1500, 1500], q, "g-guide", "stroke: var(--ie); stroke-width: 2.4; stroke-dasharray: none");
    g.text("runl", [1250, 1500], "+500 idag", "var(--se)", "middle", 0, -10);
    g.text("risel", [1500, 1200], "−600 nästa period", "var(--ie)", "start", 10, 4);
    g.point("Q", q, "var(--old)", null, 0, 0, 5);
    cols.right.innerHTML = "<p>Gå längs linjen från inkomstpunkten. Om Sara konsumerar 500 kr mer idag måste hon låna 500 kr och betala tillbaka 600 kr nästa period.</p>";
    ctx.mcq(cols.right, {
      id: "bud-lutning", prompt: "Hur mycket konsumtion nästa period måste Sara avstå för att konsumera <b>en krona till idag</b>?",
      options: [
        { t: "1 kr", fb: "Då hade räntan varit noll. Lånet måste betalas tillbaka med ränta." },
        { t: "1,20 kr", ok: true, fb: "En krona till idag kostar 1 + r = 1,20 kr nästa period. Därför lutar budgetlinjen −1,2. Räntan är priset på att konsumera nu i stället för senare." },
        { t: "0,83 kr", fb: "0,83 = 1 / 1,2 är priset åt andra hållet: så mycket konsumtion idag avstår hon för en krona till nästa period." },
        { t: "0,20 kr", fb: "Det är bara räntan. Hon ska också betala tillbaka själva kronan." }
      ],
      onDone: function () { formula.hidden = false; }
    });
    var formula = App.el("div", "fb info",
      "<p><b>Budgetlinjen som formel</b></p>" +
      '<p class="formula">' + c1 + " + " + c2 + " / (1 + r) = " + y1 + " + " + y2 + " / (1 + r)</p>" +
      "<p>Nuvärdet av konsumtionen är lika med nuvärdet av inkomsterna. Löser man ut " + c2 + " får man " + c2 + " = (1 + r)(W − " + c1 + "), där W = 2 250 kr. Lutningen är −(1 + r).</p>");
    formula.hidden = true; cols.right.appendChild(formula);
  });

  /* 5. Räntan vrider linjen */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Vad händer när räntan ändras?</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Den streckade linjen är budgetlinjen vid 20 %.", true);
    g.budget("old", S.W0, 0.2, "g-comp");
    var s = T.slider(cols.right, "bud-r", "Ränta", 0, 60, 1, 20, function (v) { return v + " %"; });
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    function upd() {
      var r = s.value() / 100, w = E.W(1000, 1500, r);
      g.budget("bud", w, r, "g-new");
      g.lineLabel("budlbl", "r = " + s.value() + " %", w, r, 300, false, "var(--new)");
      out.innerHTML = "Mest idag: <b>" + kr(w) + " kr</b><br>Mest nästa period: <b>" + kr(1000 * (1 + r) + 1500) + " kr</b><br>Lutning: <b>−" + T.dec(1 + r) + "</b>";
    }
    s.onInput(upd); upd();
    ctx.mcq(cols.right, {
      id: "bud-vridning", prompt: "Vilken punkt ligger alltid på budgetlinjen, vilken ränta det än är?",
      options: [
        { t: "(2 250, 0)", fb: "Den punkten flyttar sig. Vid högre ränta kan Sara låna mindre idag." },
        { t: "(1 000, 1 500)", ok: true, fb: "Det är inkomstpunkten. Sara kan alltid välja att varken spara eller låna, och då spelar räntan ingen roll. Därför vrids linjen runt den punkten." },
        { t: "(0, 2 700)", fb: "Den punkten flyttar sig. Vid högre ränta växer sparandet mer." },
        { t: "Ingen punkt", fb: "Det finns en punkt som Sara alltid har råd med. Dra i reglaget och titta efter den." }
      ]
    });
  });

  /* 6. Sammanfattning */
  screens.push(function (box, ctx) {
    T.takeaways(box, [
      "<b>Budgetlinjen</b> visar alla kombinationer av " + c1 + " och " + c2 + " som man har råd med när man kan spara och låna. Den går alltid genom inkomstpunkten (" + y1 + ", " + y2 + ").",
      "<b>Ändpunkterna:</b> mest idag är nuvärdet W = " + y1 + " + " + y2 + "/(1 + r). Mest nästa period är " + y1 + "(1 + r) + " + y2 + ".",
      "<b>Lutningen</b> är −(1 + r). En krona till idag kostar 1 + r kronor nästa period. Högre ränta gör linjen brantare och vrider den runt inkomstpunkten."
    ]);
    T.scoreLine(box, ctx);
  });

  App.register({ id: "budgetlinjen", title: "Budgetlinjen", screens: screens,
    scored: ["bud-lan500", "bud-max1", "bud-max2", "bud-lutning", "bud-vridning"] });
})();
