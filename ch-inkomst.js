/* Kapitel: När inkomsten ändras (parallellförskjutning, idag eller senare, när man inte får låna) */
(function () {
  "use strict";
  var T = Tid, E = Econ, kr = T.kr, S = T.SARA, O = T.OLLE;
  var c1 = "c<sub>1</sub>", c2 = "c<sub>2</sub>";
  var W2 = 2750, B = S.best(W2, 0.2).pt;   // (1 100, 1 980)
  var PRED = ["Bara konsumtionen idag ökar", "Konsumtionen ökar i båda perioderna", "Bara konsumtionen nästa period ökar"];
  var screens = [];

  /* 1. Gissa först */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Sara får 500 kr</h2>" +
      "<p>Sara tjänar 1 000 kr idag och 1 500 kr nästa period, och räntan är 20 %. Hon väljer A = (900, 1 620) och sparar alltså 100 kr.</p>" +
      "<p>Nu får hon <b>500 kr extra idag</b>, till exempel en skatteåterbäring. Räntan är densamma.</p>";
    ctx.predict(box, { id: "ink-p1", prompt: "Vad tror du händer med Saras konsumtion?", options: PRED, onDone: ctx.unlock });
    if (ctx.state.preds["ink-p1"] == null) ctx.lock();
  });

  /* 2. Linjen flyttas parallellt */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Budgetlinjen flyttas utåt</h2>";
    var cols = T.twoCol(box);
    var g = T.graph(cols.left, S, "Den svarta linjen är Saras budget före, den röda efter.");
    g.ic("ic0", S.U0, 0.6);
    g.point("A", S.A, "var(--old)", "A", -24, -6);
    var btn = T.button(cols.right, "Ge Sara 500 kr", true);
    var out = App.el("div"); cols.right.appendChild(out);
    var qs = App.el("div"); cols.right.appendChild(qs);
    btn.onclick = function () {
      btn.disabled = true;
      E.tween(1100, function (t) {
        var w = E.lerp(S.W0, W2, t);
        g.budget("new", w, 0.2, "g-new");
        g.point("E2", [E.lerp(1000, 1500, t), 1500], "var(--new)", null, 0, 0, 5);
      }).then(function () {
        g.lineLabel("newlbl", "+500 idag", W2, 0.2, 300, true, "var(--new)");
        g.ic("ic1", S.U(B[0], B[1]), 0.9);
        g.point("B", B, "var(--new)", "B", 12, -6);
        return E.tween(700, function (t) { g.arrow("AB", S.A, B, t, "tot"); });
      }).then(function () {
        var p = ctx.state.preds["ink-p1"];
        out.innerHTML = '<table class="facts"><tr><th></th><th>Före (A)</th><th>Efter (B)</th><th>Ändring</th></tr>' +
          "<tr><td>" + c1 + " idag</td><td>900</td><td>" + kr(B[0]) + "</td><td>+" + kr(B[0] - 900) + "</td></tr>" +
          "<tr><td>" + c2 + " nästa period</td><td>1 620</td><td>" + kr(B[1]) + "</td><td>+" + kr(B[1] - 1620) + "</td></tr></table>" +
          '<p style="margin-top:10px">Sara konsumerar 200 kr av de 500 kronorna idag och sparar resten: 300 kr som blir 360 kr nästa period.' +
          (p != null ? " Du gissade: <i>" + PRED[p].toLowerCase() + "</i>." + (p === 1 ? " Rätt!" : "") : "") + "</p>";
        ctx.mcq(qs, {
          id: "ink-lutning", prompt: "Varför är den nya budgetlinjen parallell med den gamla?",
          options: [
            { t: "Räntan är densamma, och lutningen är −(1 + r)", ok: true, fb: "Priset på att konsumera idag har inte ändrats. Bara hur mycket Sara har råd med totalt: W har ökat från 2 250 till 2 750 kr." },
            { t: "Sara sparar lika mycket som förut", fb: "Hon sparar faktiskt mer nu. Lutningen beror på något annat." },
            { t: "Inkomsten nästa period är densamma", fb: "Det stämmer, men lutningen bestäms inte av inkomsterna." }
          ]
        });
        ctx.mcq(qs, {
          id: "ink-bada", prompt: "Varför konsumerar Sara inte alla 500 kronorna idag?",
          options: [
            { t: "Hon har avtagande marginalnytta, så hon vill sprida ut den extra inkomsten över båda perioderna", ok: true, fb: "Den femhundrade extra kronan idag ger mindre nytta än den första. Genom att spara en del får hon mer nytta totalt. Därför flyttas punkten utåt i båda riktningarna." },
            { t: "Räntan har blivit högre, så hon sparar mer", fb: "Räntan är densamma, 20 %. Linjen har bara flyttats utåt." },
            { t: "Hon får inte konsumera mer än 1 100 kr idag", fb: "Hon får låna och spara fritt. Hon skulle kunna konsumera mycket mer idag, men det vill hon inte." }
          ]
        });
      });
    };
  });

  /* 3. Idag eller senare? */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Spelar det roll när pengarna kommer?</h2>";
    var cols = T.twoCol(box);
    var g = new E.Graph(cols.left, T.WIN, null, { caption: "Den streckade linjen är Saras budget innan hon fick pengarna." });
    g.sc = S;
    g.budget("old", S.W0, 0.2, "g-comp");
    g.point("E0", [1000, 1500], "var(--muted)", null, 0, 0, 4);
    g.budget("new", W2, 0.2, "g-new");
    g.ic("ic1", S.U(B[0], B[1]), 0.9);
    g.point("B", B, "var(--new)", "B", 12, 18);
    cols.right.innerHTML = "<p>Sara kan välja: <b>500 kr extra idag</b> eller <b>600 kr extra nästa period</b>. Jämför budgetlinjerna.</p>";
    var out = App.el("p", "readout");
    var cur = [1500, 1500];
    T.toggle(cols.right, ["+500 kr idag", "+600 kr nästa period"], function (i) {
      var to = i === 0 ? [1500, 1500] : [1000, 2100], from = cur.slice();
      cur = to;
      E.tween(500, function (t) { g.point("E", [E.lerp(from[0], to[0], t), E.lerp(from[1], to[1], t)], "var(--new)", "inkomst", 10, -10, 6); });
      out.innerHTML = "Inkomster: " + kr(to[0]) + " kr idag och " + kr(to[1]) + " kr nästa period.<br>Nuvärde: " + kr(to[0]) + " + " + kr(to[1]) + " / 1,2 = <b>2 750 kr</b>.";
    }, 0);
    cols.right.appendChild(out);
    ctx.mcq(cols.right, {
      id: "ink-tidpunkt", prompt: "Vad föredrar Sara?",
      options: [
        { t: "500 kr idag", fb: "Titta på budgetlinjen i de två fallen. Ändras den?" },
        { t: "600 kr nästa period", fb: "600 kr är fler kronor, men de kommer senare. Titta på budgetlinjen i de två fallen." },
        { t: "Det spelar ingen roll", ok: true, fb: "600 kr nästa period har nuvärdet 600 / 1,2 = 500 kr. Budgetlinjen blir exakt densamma, bara inkomstpunkten flyttar sig längs den. Sara väljer B i båda fallen och sparar eller lånar för att flytta pengarna dit hon vill ha dem." }
      ]
    });
    ctx.numeric(cols.right, {
      id: "ink-1200", prompt: "Hur mycket måste Sara få nästa period för att det ska vara lika bra som <b>1 000 kr idag</b>?",
      answer: 1200, tol: 0.5, unit: "kr",
      ok: "1 000 · 1,2 = 1 200 kr. Bara nuvärdet av inkomsterna spelar roll, inte när de kommer.",
      hint: "Vad blir 1 000 kr idag värt nästa period om hon sparar dem till 20 % ränta?"
    });
  });

  /* 4. När man inte får låna */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Men om banken säger nej?</h2>";
    var cols = T.twoCol(box);
    var g = new E.Graph(cols.left, T.WIN, null, { caption: "Röd linje: vad Olle har råd med när han inte får låna. Streckat: om han hade fått låna." });
    g.sc = O;
    g.budget("full", W2, 0.2, "g-comp");
    var front = g.get("front", "polyline", "lines", { "class": "g-new" });
    cols.right.innerHTML = "<p>Allt hittills bygger på att man kan <b>låna och spara fritt</b>. Ta otålige Olle, som helst vill konsumera mycket idag. Anta att han <b>inte får låna alls</b>.</p>" +
      "<p>Han kan välja mellan 500 kr extra idag och 600 kr extra nästa period, precis som Sara.</p>";
    var out = App.el("p", "readout");
    T.toggle(cols.right, ["+500 kr idag", "+600 kr nästa period"], function (i) {
      var y = i === 0 ? [1500, 1500] : [1000, 2100], top = y[0] * 1.2 + y[1];
      front.setAttribute("points", [[0, top], y, [y[0], 0]].map(function (p) { return g.X(p[0]) + "," + g.Y(p[1]); }).join(" "));
      g.point("E", y, "var(--new)", "Olle", 10, -10, 6);
      g.ic("ic", O.U(y[0], y[1]), 0.9);
      out.innerHTML = "Olle skulle vilja låna, men kan inte. Han konsumerar sin inkomst: <b>" + kr(y[0]) + " kr idag</b> och " + kr(y[1]) + " kr nästa period.";
    }, 0);
    cols.right.appendChild(out);
    ctx.mcq(cols.right, {
      id: "ink-olle", prompt: "Vad föredrar Olle när han inte får låna?",
      options: [
        { t: "500 kr idag", ok: true, fb: "Utan lån kan Olle inte flytta pengar från framtiden till idag. 600 kr nästa period hjälper honom inte att konsumera mer nu, och det är det han vill. Med 500 kr idag hamnar han på en högre indifferenskurva. Mer om detta i kapitlet <i>När banken säger nej</i>." },
        { t: "600 kr nästa period", fb: "Det hade varit lika bra om han kunde låna. Men nu kan han inte flytta pengarna till idag. Jämför indifferenskurvorna i de två fallen." },
        { t: "Det spelar ingen roll", fb: "Det gäller bara när man kan låna och spara fritt. Jämför indifferenskurvorna i de två fallen." }
      ]
    });
  });

  /* 5. Sammanfattning */
  screens.push(function (box, ctx) {
    T.takeaways(box, [
      "<b>Högre inkomst</b> flyttar budgetlinjen parallellt utåt. Lutningen −(1 + r) är densamma eftersom räntan inte ändras.",
      "<b>Extra inkomst sprids ut</b> över båda perioderna, eftersom marginalnyttan är avtagande. Sara konsumerar 200 kr mer idag och 360 kr mer nästa period.",
      "<b>Bara nuvärdet spelar roll</b> när man kan låna och spara fritt: 500 kr idag och 600 kr nästa period ger samma budgetlinje.",
      "<b>Utan lån</b> spelar tidpunkten roll. Den som vill konsumera mer idag föredrar pengarna nu."
    ]);
    T.scoreLine(box, ctx);
  });

  App.register({ id: "inkomsten-andras", title: "När inkomsten ändras", screens: screens,
    scored: ["ink-lutning", "ink-bada", "ink-tidpunkt", "ink-1200", "ink-olle"] });
})();
