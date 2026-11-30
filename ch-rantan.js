/* Kapitel: Räntan ändras (inkomst- och substitutionseffekter) */
(function () {
  "use strict";
  var E = Econ, SUB = E.SUB;
  var R0 = 0.08, R1 = 0.40;
  var LISA = E.scenario({ y1: 350, y2: 620, r0: R0, r1: R1, share: 0.6, sig: 1 });
  var NORA = E.scenario({ y1: 700, y2: 300, r0: R0, r1: R1, share: 0.6, sig: 1 });
  var LWIN = { xmin: 300, xmax: 700, ymin: 300, ymax: 700, step: 100 };
  var SWIN = { xmin: 450, xmax: 750, ymin: 280, ymax: 580, step: 100 };

  function kr(x) { return Math.round(x).toLocaleString("sv-SE"); }
  function pct(r) { return Math.round(r * 100) + " %"; }
  var c1 = "c<sub>1</sub>", c2 = "c<sub>2</sub>";
  var UP = '<span aria-label="ökar">↑</span>', DOWN = '<span aria-label="minskar">↓</span>';

  /* Grundgraf för Lisa: gammal budgetlinje, gammal indifferenskurva, punkt A */
  function baseGraph(host, sc, win, caption) {
    var g = new E.Graph(host, win, sc, { caption: caption });
    g.budget("old", sc.W0, R0, "g-old");
    g.lineLabel("oldlbl", "r = 8 %", sc.W0, R0, win.ymin + 22, false, "var(--old)");
    g.ic("ic0", sc.U0);
    g.point("A", sc.A, "var(--old)", "A", 12, 6);
    return g;
  }
  function newLine(g, sc, r) {
    g.budget("new", sc.Wr(r), r, "g-new");
    g.lineLabel("newlbl", "r′ = " + pct(r), sc.Wr(r), r, g.win.ymin + 22, true, "var(--new)");
  }
  function twoCol(box) {
    var tc = App.el("div", "two-col");
    var left = App.el("div"), right = App.el("div");
    tc.appendChild(left); tc.appendChild(right); box.appendChild(tc);
    return { left: left, right: right };
  }

  var screens = [];

  /* 1. Introduktion */
  screens.push(function (box) {
    box.innerHTML =
      "<h2>Riksbanken höjer räntan</h2>" +
      "<p>Lisa och Nora har samma smak, alltså samma preferenser, men olika inkomster. Båda kan spara och låna fritt till räntan 8 procent.</p>" +
      '<div class="people">' +
      '<div class="person"><h3>Lisa</h3><span class="tag nw">Låntagare</span><dl>' +
      "<dt>Inkomst idag</dt><dd>350 kr</dd><dt>Inkomst nästa period</dt><dd>620 kr</dd>" +
      "<dt>Konsumerar idag</dt><dd>" + kr(LISA.A[0]) + " kr</dd><dt>Lånar</dt><dd>" + kr(LISA.A[0] - 350) + " kr</dd></dl></div>" +
      '<div class="person"><h3>Nora</h3><span class="tag ie">Sparare</span><dl>' +
      "<dt>Inkomst idag</dt><dd>700 kr</dd><dt>Inkomst nästa period</dt><dd>300 kr</dd>" +
      "<dt>Konsumerar idag</dt><dd>" + kr(NORA.A[0]) + " kr</dd><dt>Sparar</dt><dd>" + kr(700 - NORA.A[0]) + " kr</dd></dl></div>" +
      "</div>" +
      "<p>Nu stiger räntan till 40 procent. Det är en orimligt stor höjning, men den gör effekterna lätta att se. I det här kapitlet tar vi reda på hur Lisas och Noras konsumtion förändras, och varför.</p>";
  });

  /* 2. Räntan är ett pris */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Räntan är ett pris</h2>";
    var cols = twoCol(box);
    cols.left.innerHTML =
      "<p>Om du konsumerar en krona idag i stället för att spara den avstår du det som kronan hade vuxit till. Räntan är alltså <b>priset på att konsumera nu</b> i stället för senare.</p>" +
      '<div class="ctrl"><label for="r-price">Ränta</label><div class="row"><input id="r-price" type="range" min="0" max="50" step="1" value="8"><output for="r-price">8 %</output></div></div>' +
      '<p class="readout">En middag för 500 kr idag kostar dig</p><p class="big readout" id="price-out">540 kr</p><p class="readout">i konsumtion nästa år.</p>';
    var inp = cols.left.querySelector("#r-price"), out = cols.left.querySelector("output"), po = cols.left.querySelector("#price-out");
    inp.addEventListener("input", function () {
      var r = parseInt(inp.value, 10) / 100;
      out.textContent = inp.value + " %"; po.textContent = kr(500 * (1 + r)) + " kr";
    });
    ctx.numeric(cols.right, {
      id: "middag", prompt: "Vid 8 % ränta: hur mycket konsumtion nästa år avstår du om du äter en middag för 500 kr idag?",
      answer: 540, unit: "kr",
      ok: "500 · 1,08 = 540 kr. Ju högre ränta, desto dyrare är det att konsumera nu.",
      hint: "Vad hade 500 kr vuxit till på ett år med 8 % ränta?"
    });
  });

  /* 3. Gissa först */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Gissa först</h2><p>Innan vi tittar: vad tror du händer med <b>Lisa</b>, som lånar, när räntan stiger från 8 till 40 procent? Här finns inget facit ännu. Vi återkommer till din gissning i slutet.</p>";
    var opts = ["Den ökar säkert", "Den minskar säkert", "Det beror på"];
    function check() { if (ctx.state.preds.p1 != null && ctx.state.preds.p2 != null) ctx.unlock(); else ctx.lock(); }
    ctx.predict(box, { id: "p1", prompt: "Vad händer med Lisas konsumtion idag (" + c1 + ")?", options: opts, onDone: check });
    ctx.predict(box, { id: "p2", prompt: "Vad händer med Lisas konsumtion nästa period (" + c2 + ")?", options: opts, onDone: check });
    check();
  });

  /* 4. Budgetlinjen vrids */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Budgetlinjen vrids</h2>";
    var cols = twoCol(box);
    var g = baseGraph(cols.left, LISA, LWIN, "Svart: budgetlinjen vid 8 %. Röd: vid den ränta du väljer. Axlarna börjar vid 300 kr.");
    function draw(r) {
      if (r <= R0 + 1e-9) { ["new", "newlbl", "lost", "gain"].forEach(function (n) { g.hide(n); }); return; }
      g.wedge("lost", R0, r, "right", "g-lost");
      g.wedge("gain", R0, r, "left", "g-gain");
      newLine(g, LISA, r);
    }
    cols.right.innerHTML =
      "<p>Budgetlinjen visar allt Lisa har råd med. Hon kan låna mot sin framtida inkomst eller spara av dagens.</p>" +
      '<div class="ctrl"><label for="r-rot">Ränta</label><div class="row"><input id="r-rot" type="range" min="8" max="40" step="1" value="8"><output for="r-rot">8 %</output></div></div>' +
      "<p>Dra i räntan. Linjen vrids runt inkomstpunkten (y<sub>1</sub>, y<sub>2</sub>), eftersom den kombinationen har man råd med vilken ränta det än är.</p>";
    var inp = cols.right.querySelector("#r-rot"), out = cols.right.querySelector("output");
    inp.addEventListener("input", function () { out.textContent = inp.value + " %"; draw(parseInt(inp.value, 10) / 100); });
    ctx.mcq(cols.right, {
      id: "vrids", prompt: "Titta till höger om inkomstpunkten, där Lisa lånar. Var ligger den nya budgetlinjen där?",
      options: [
        { t: "Under den gamla: lånen har blivit dyrare, så Lisa har färre möjligheter", ok: true, fb: "Det orange området är möjligheter Lisa har förlorat. Det blåa området till vänster har spararna vunnit." },
        { t: "Över den gamla: en högre ränta ger fler möjligheter", fb: "Det gäller till vänster om inkomstpunkten, där man sparar. Där Lisa lånar ligger den nya linjen under den gamla." },
        { t: "På samma ställe: räntan påverkar bara den som sparar", fb: "Räntan påverkar alla som lånar eller sparar. Linjen ligger kvar på samma ställe bara i själva inkomstpunkten." }
      ]
    });
  });

  /* 5. Lisas nya val */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Lisas nya val</h2>";
    var cols = twoCol(box);
    var g = baseGraph(cols.left, LISA, LWIN, "Axlarna börjar vid 300 kr.");
    cols.right.innerHTML =
      "<p>Vid 8 procent väljer Lisa punkt <b>A</b>, där indifferenskurvan tangerar budgetlinjen. Hon konsumerar " + kr(LISA.A[0]) + " kr idag och " + kr(LISA.A[1]) + " kr nästa period.</p>";
    var b = App.el("button", "btn primary", "Höj räntan till 40 %"); b.type = "button";
    cols.right.appendChild(b);
    var after = App.el("div"); cols.right.appendChild(after);
    ctx.lock();
    b.onclick = function () {
      b.disabled = true;
      E.tween(1600, function (t) {
        var r = E.lerp(R0, R1, t);
        newLine(g, LISA, r);
        g.wedge("lost", R0, r, "right", "g-lost", 1 - t * 0.6);
      }).then(function () {
        g.hide("lost");
        g.ic("ic1", LISA.U1);
        g.point("B", LISA.B, "var(--new)", "B", -22, 20);
        return E.tween(600, function (t) { g.arrow("tot", LISA.A, LISA.B, t, "tot", true); });
      }).then(function () {
        after.innerHTML =
          '<div class="fb info"><p>Lisa väljer nu <b>B</b>: hon konsumerar ' + kr(LISA.B[0]) + " kr idag och " + kr(LISA.B[1]) + " kr nästa period.</p>" +
          "<p>Hela förflyttningen från A till B består av två delar: en som beror på att <span class=\"se\">priset</span> har ändrats och en som beror på att Lisa har blivit <span class=\"ie\">fattigare</span>. Nu delar vi upp den.</p></div>";
        ctx.unlock();
      });
    };
  });

  /* 6. Pusslet: hitta C (substitutionseffekten) */
  screens.push(function (box, ctx) {
    box.innerHTML = '<h2>Steg 1: <span class="se">substitutionseffekten</span></h2>';
    var cols = twoCol(box);
    var g = baseGraph(cols.left, LISA, LWIN, "Grå kurva: Lisas nytta före höjningen. Prickig kurva: den nytta hon når på den streckade linjen.");
    newLine(g, LISA, R1);
    g.point("B", LISA.B, "var(--new)", "B", -22, 20);
    var minW = LISA.W1, maxW = LISA.W1 + 100;
    var w = minW, solved = false;

    // dragbar streckad linje
    g.budget("comp", w, R1, "g-comp");
    var hit = g.mk("line", { "class": "g-hit" }, g.layers.ui);
    var hc1 = 360;
    var handle = g.mk("circle", { r: 11, "class": "g-handle", tabindex: 0, role: "slider", "aria-label": "Den streckade linjen. Använd piltangenterna för att flytta den." }, g.layers.ui);
    var hl = g.mk("text", { "class": "g-handlelbl", "text-anchor": "middle" }, g.layers.ui);
    hl.textContent = "dra";

    cols.right.innerHTML =
      "<p>Tänk dig att Lisas snälla faster ger henne precis så mycket pengar att hon blir <b>lika nöjd som före</b> räntehöjningen. Priserna är de nya, så den streckade linjen är lika brant som den röda.</p>" +
      "<p>Dra den streckade linjen, eller använd reglaget, tills Lisa precis når sin gamla indifferenskurva, den grå kurvan genom A.</p>" +
      '<div class="ctrl"><label for="comp">Fastern ger Lisa</label><div class="row"><input id="comp" type="range" min="0" max="100" step="0.5" value="0"><output for="comp">0 kr</output></div></div>';
    var inp = cols.right.querySelector("#comp"), out = cols.right.querySelector("output");
    var fb = App.el("div", "fb info"); cols.right.appendChild(fb);
    var reveal = App.el("button", "btn", "Visa svaret"); reveal.type = "button"; reveal.style.marginTop = "10px";
    cols.right.appendChild(reveal);

    function update(nw, fromSlider) {
      if (solved) return;
      w = Math.max(minW, Math.min(maxW, nw));
      g.budget("comp", w, R1, "g-comp");
      var c2h = (w - hc1) * (1 + R1);
      hit.setAttribute("x1", g.X(LWIN.xmin)); hit.setAttribute("y1", g.Y((w - LWIN.xmin) * (1 + R1)));
      hit.setAttribute("x2", g.X(w - LWIN.ymin / (1 + R1))); hit.setAttribute("y2", g.Y(LWIN.ymin));
      handle.setAttribute("cx", g.X(hc1)); handle.setAttribute("cy", g.Y(c2h));
      hl.setAttribute("x", g.X(hc1)); hl.setAttribute("y", g.Y(c2h) - 16);
      if (!fromSlider) inp.value = (w - minW).toFixed(1);
      out.textContent = kr(w - minW) + " kr";
      var best = LISA.best(w, R1);
      if (w - minW > 0.5) {
        g.ic("icg", best.U, 0.95, true);
        g.point("ghost", best.pt, "var(--ink)", "", 0, 0, 4.5);
      } else { g.hide("icg"); g.hide("ghost"); }
      if (Math.abs(w - LISA.WC) <= 2.5) { succeed(); return; }
      fb.className = "fb info";
      fb.innerHTML = w - minW < 0.5 ? "<p>Den streckade linjen ligger på den röda. Ge Lisa lite pengar.</p>"
        : best.U < LISA.U0 ? "<p>För lite: på den streckade linjen når Lisa inte upp till sin gamla indifferenskurva. Hon är fortfarande sämre ställd än före höjningen.</p>"
          : "<p>För mycket: nu kan Lisa nå en högre indifferenskurva än förut. Hon har blivit bättre ställd än före höjningen.</p>";
    }
    function succeed() {
      solved = true;
      w = LISA.WC; g.budget("comp", w, R1, "g-comp");
      inp.value = (w - minW).toFixed(1); out.textContent = kr(w - minW) + " kr";
      inp.disabled = true; reveal.hidden = true;
      handle.style.display = "none"; hl.style.display = "none"; hit.style.display = "none";
      g.hide("icg"); g.hide("ghost");
      g.point("C", LISA.C, "var(--se)", "C", 10, -10);
      E.tween(700, function (t) { g.arrow("se", LISA.A, LISA.C, t, "se"); });
      fb.className = "fb ok";
      fb.innerHTML = "<p><b>Precis!</b> Fastern behöver ge Lisa ungefär " + kr(LISA.WC - LISA.W1) + " kr. Lisa väljer då punkt <b>C</b> på sin gamla indifferenskurva.</p>" +
        '<p>Förflyttningen A → C är <span class="se">substitutionseffekten</span>: ' + c1 + " minskar från " + kr(LISA.A[0]) + " till " + kr(LISA.C[0]) +
        " kr och " + c2 + " ökar från " + kr(LISA.A[1]) + " till " + kr(LISA.C[1]) + " kr. Lisa är lika nöjd som förut, så förändringen beror bara på att konsumtion idag har blivit dyrare.</p>";
      ctx.state.puzzleSolved = true; ctx.save();
      ctx.unlock();
    }
    inp.addEventListener("input", function () { update(minW + parseFloat(inp.value), true); });
    reveal.onclick = function () { update(LISA.WC, false); };
    function onMove(e) { var d = g.toData(e); update(hc1 + d.c2 / (1 + R1), false); }
    [handle, hit].forEach(function (n) {
      n.addEventListener("pointerdown", function (e) {
        e.preventDefault(); n.setPointerCapture(e.pointerId); onMove(e);
        n.addEventListener("pointermove", onMove);
      });
      n.addEventListener("pointerup", function () { n.removeEventListener("pointermove", onMove); });
    });
    handle.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); update(w + 1, false); }
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); update(w - 1, false); }
    });
    ctx.lock();
    update(minW, false);
  });

  /* 7. Inkomsteffekten */
  screens.push(function (box, ctx) {
    box.innerHTML = '<h2>Steg 2: <span class="ie">inkomsteffekten</span></h2>';
    var cols = twoCol(box);
    var g = baseGraph(cols.left, LISA, LWIN, "Streckad linje: med fasterns pengar. Röd linje: utan.");
    newLine(g, LISA, R1);
    g.ic("ic1", LISA.U1, 0.5);
    g.budget("comp", LISA.WC, R1, "g-comp");
    g.point("C", LISA.C, "var(--se)", "C", 10, -10);
    g.arrow("se", LISA.A, LISA.C, 1, "se");
    cols.right.innerHTML = "<p>Nu tar fastern tillbaka sina pengar. Priserna är fortfarande de nya, så linjen flyttas <b>parallellt</b> inåt till den röda budgetlinjen.</p>";
    var b = App.el("button", "btn primary", "Ta bort kompensationen"); b.type = "button";
    cols.right.appendChild(b);
    var after = App.el("div"); cols.right.appendChild(after);
    ctx.lock();
    b.onclick = function () {
      b.disabled = true;
      g.budget("comp", LISA.WC, R1, "g-comp", 0.45);
      E.tween(1500, function (t) {
        g.budget("ghost", E.lerp(LISA.WC, LISA.W1, t), R1, "g-comp");
        g.point("mover", [E.lerp(LISA.C[0], LISA.B[0], t), E.lerp(LISA.C[1], LISA.B[1], t)], "var(--ink)", "", 0, 0, 7);
      }).then(function () {
        g.hide("ghost"); g.hide("mover");
        g.ic("ic1", LISA.U1);
        g.point("B", LISA.B, "var(--new)", "B", -22, 20);
        return E.tween(600, function (t) { g.arrow("ie", LISA.C, LISA.B, t, "ie"); });
      }).then(function () {
        after.innerHTML = '<div class="fb info"><p>Lisa går från C till <b>B</b>: ' + c1 + " minskar från " + kr(LISA.C[0]) + " till " + kr(LISA.B[0]) +
          " kr och " + c2 + " från " + kr(LISA.C[1]) + " till " + kr(LISA.B[1]) + " kr.</p></div>";
        ctx.mcq(after, {
          id: "ie-varfor", prompt: "Varför minskar både " + c1 + " och " + c2 + " i det här steget?",
          options: [
            { t: "Lisa har blivit fattigare: lånet kostar mer, så hon har råd med mindre i båda perioderna", ok: true, fb: "Relativpriset är redan det nya, så det enda som ändras är hur mycket Lisa har råd med. Det är inkomsteffekten." },
            { t: "Konsumtion idag har blivit dyrare", fb: "Det är substitutionseffekten, och den tog vi i förra steget. Här är priserna redan de nya: den streckade och den röda linjen är parallella." },
            { t: "Räntan har stigit ännu mer", fb: "Räntan är densamma. Linjerna är parallella, så relativpriset har inte ändrats." }
          ]
        });
        ctx.unlock();
      });
    };
  });

  /* 8. Nora, som sparar: fyll i tabellen */
  screens.push(function (box, ctx) {
    box.innerHTML = '<h2>Nu Nora, som sparar</h2><p>Nora har 700 kr idag och 300 kr nästa period och sparar ' + kr(700 - NORA.A[0]) + " kr. Räntehöjningen gör henne <b>rikare</b>, eftersom sparandet ger mer.</p>" +
      "<p>Fyll i tabellen: åt vilket håll drar varje effekt Noras konsumtion? Tryck på rutorna för att växla mellan ↑, ↓ och ? (det går inte att säga säkert).</p>";
    var cols = twoCol(box);
    var right = cols.left, left = cols.right; // grafen till vänster, tabellen till höger
    var SYM = ["–", "↑", "↓", "?"];
    var rows = [["se", "Substitutionseffekt", ["↓", "↑"]], ["ie", "Inkomsteffekt", ["↑", "↑"]], ["tot", "Totalt, säkert", ["?", "↑"]]];
    var tbl = App.el("table", "sort");
    tbl.innerHTML = "<thead><tr><th></th><th>" + c1 + " (idag)</th><th>" + c2 + " (nästa)</th></tr></thead>";
    var tb = App.el("tbody"); tbl.appendChild(tb);
    var cells = [];
    rows.forEach(function (r) {
      var tr = App.el("tr");
      tr.appendChild(App.el("td", r[0] === "se" ? "se" : r[0] === "ie" ? "ie" : "", r[1]));
      [0, 1].forEach(function (j) {
        var td = App.el("td"), b = App.el("button", "cyc", "–"); b.type = "button";
        b.dataset.v = 0; b.setAttribute("aria-label", r[1] + ", " + (j === 0 ? "c1" : "c2") + ": inte ifyllt");
        b.onclick = function () {
          var v = (parseInt(b.dataset.v, 10) % 3) + 1; b.dataset.v = v; b.textContent = SYM[v];
          b.classList.remove("correct", "wrong");
          b.setAttribute("aria-label", r[1] + ", " + (j === 0 ? "c1" : "c2") + ": " + SYM[v]);
        };
        cells.push({ b: b, want: r[2][j] });
        td.appendChild(b); tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    left.appendChild(tbl);
    var check = App.el("button", "btn primary", "Rätta"); check.type = "button";
    left.appendChild(check);
    var fb = App.el("div"); left.appendChild(fb);
    var graphHost = App.el("div"); right.appendChild(graphHost);
    var g = baseGraph(graphHost, NORA, SWIN, "Noras graf. Axlarna börjar vid 450 respektive 280 kr.");
    ctx.lock();
    var shown = false;
    check.onclick = function () {
      var allOk = true;
      cells.forEach(function (c) {
        var ok = c.b.textContent === c.want; allOk = allOk && ok;
        c.b.classList.toggle("correct", ok); c.b.classList.toggle("wrong", !ok);
      });
      if (!("nora-sort" in ctx.state.answers)) { ctx.state.answers["nora-sort"] = allOk; ctx.save(); }
      fb.innerHTML = '<div class="fb ' + (allOk ? "ok" : "bad") + '">' + (allOk ? "<p><b>Helt rätt!</b></p>" : "<p><b>Inte helt rätt.</b> De röda rutorna stämmer inte. Läs förklaringen och försök igen om du vill.</p>") +
        '<p><span class="se">Substitutionseffekten</span> är densamma för alla: konsumtion idag blir dyrare, så ' + c1 + " ↓ och " + c2 + " ↑.</p>" +
        '<p><span class="ie">Inkomsteffekten</span> byter tecken: Nora blir rikare, så både ' + c1 + " och " + c2 + " ↑.</p>" +
        "<p><b>Totalt</b> ökar " + c2 + " säkert, medan " + c1 + " beror på vilken effekt som är störst. Med Noras siffror minskar " + c1 + " från " + kr(NORA.A[0]) + " till " + kr(NORA.B[0]) + " kr.</p></div>";
      ctx.unlock();
      if (shown) return;
      shown = true;
      E.tween(1400, function (t) { newLine(g, NORA, E.lerp(R0, R1, t)); }).then(function () {
        g.budget("comp", NORA.WC, R1, "g-comp", 0.6);
        g.point("C", NORA.C, "var(--se)", "C", -24, 18);
        return E.tween(600, function (t) { g.arrow("se", NORA.A, NORA.C, t, "se"); });
      }).then(function () {
        g.ic("ic1", NORA.U1);
        g.point("B", NORA.B, "var(--new)", "B", 10, -10);
        return E.tween(600, function (t) { g.arrow("ie", NORA.C, NORA.B, t, "ie"); });
      });
    };
  });

  /* 9. Utmaningar */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Utmaningar</h2><p>Tre frågor för att testa dig själv. Bara ditt första svar räknas, men du kan försöka igen.</p>";
    ctx.mcq(box, {
      id: "u-sjunker", prompt: "1. Räntan <b>sjunker</b>. Nora sparar. Vad händer säkert?",
      options: [
        { t: c1 + " ökar säkert", fb: "Substitutionseffekten drar " + c1 + " uppåt, eftersom konsumtion idag blir billigare. Men Nora blir fattigare av den lägre räntan, så inkomsteffekten drar " + c1 + " nedåt." },
        { t: c2 + " minskar säkert", ok: true, fb: "Substitutionseffekten: konsumtion nästa period blir relativt dyrare, så " + c2 + " minskar. Inkomsteffekten: Nora blir fattigare eftersom sparandet ger mindre, så " + c2 + " minskar. Båda drar nedåt." },
        { t: c1 + " minskar säkert", fb: "När räntan sjunker blir konsumtion idag billigare, så substitutionseffekten drar " + c1 + " uppåt." },
        { t: "Ingenting kan sägas säkert", fb: "Titta på " + c2 + ": där drar båda effekterna åt samma håll." }
      ]
    });
    ctx.mcq(box, {
      id: "u-se-exempel", prompt: "2. Vilket av följande är ett exempel på en <b>substitutionseffekt</b>?",
      options: [
        { t: "Lisa drar ner på all konsumtion, eftersom hennes lån har blivit dyrare", fb: "Det är en inkomsteffekt: Lisa har blivit fattigare." },
        { t: "Lisa skjuter upp ett köp, eftersom det har blivit dyrare att konsumera nu i stället för senare", ok: true, fb: "Det beror bara på relativpriset mellan nu och senare." },
        { t: "Nora unnar sig mer både nu och senare, eftersom hennes sparande ger mer avkastning", fb: "Det är en inkomsteffekt: Nora har blivit rikare." },
        { t: "Lisa konsumerar mindre i båda perioderna, eftersom hon får lägre lön", fb: "Här ändras inte räntan alls. Det är en ren inkomstförändring." }
      ]
    });
    ctx.numeric(box, {
      id: "u-ranta-belopp", prompt: "3. Lisa har lånat 200 kr. Räntan stiger från 8 % till 10 %. Hur mycket <b>mer</b> måste hon betala tillbaka nästa år?",
      answer: 4, unit: "kr",
      ok: "200 · (1,10 − 1,08) = 4 kr. Ungefär så mycket fattigare blir Lisa. Ju mer man lånar, desto större blir inkomsteffekten.",
      hint: "Före höjningen betalar hon tillbaka 200 · 1,08 = 216 kr. Hur mycket blir det efter?"
    });
  });

  /* 10. Verkligheten */
  screens.push(function (box) {
    box.innerHTML = "<h2>I verkligheten</h2>" +
      "<p>Mellan 2022 och 2023 höjde Riksbanken styrräntan från 0 till 4 procent för att få ner inflationen.</p>" +
      "<p>Hushåll med bolån är låntagare, precis som Lisa. För dem drar båda effekterna konsumtionen idag nedåt: det har blivit dyrare att konsumera nu, och de har blivit fattigare eftersom räntekostnaderna ökar. Det är en av vägarna genom vilka en räntehöjning dämpar efterfrågan i ekonomin.</p>" +
      "<p>För hushåll som sparar drar effekterna åt olika håll. Konsumtion idag har blivit dyrare, men sparandet ger mer. Därför kan en räntehöjning slå väldigt olika mot olika hushåll.</p>";
  });

  /* 11. Sammanfattning */
  screens.push(function (box, ctx) {
    var opts = ["Den ökar säkert", "Den minskar säkert", "Det beror på"];
    var p = ctx.state.preds;
    function guess(k) { return p[k] != null ? opts[p[k]].toLowerCase() : "ingen gissning"; }
    box.innerHTML = "<h2>Tre saker att ta med sig</h2>" +
      '<ol class="takeaways">' +
      '<li><span class="se">Substitutionseffekten</span> beror bara på att priset ändras. När räntan stiger blir konsumtion idag dyrare, så ' + c1 + " minskar och " + c2 + " ökar, för alla.</li>" +
      '<li><span class="ie">Inkomsteffekten</span> beror på att man blir rikare eller fattigare. Låntagare blir fattigare (' + c1 + " och " + c2 + " minskar), sparare blir rikare (båda ökar).</li>" +
      "<li>När räntan stiger minskar en <b>låntagares</b> " + c1 + " säkert, och en <b>sparares</b> " + c2 + " ökar säkert. Resten beror på vilken effekt som är störst.</li></ol>" +
      "<h3>Dina gissningar om Lisa</h3>" +
      '<table class="facts"><tr><th></th><th>Du gissade</th><th>Rätt svar</th></tr>' +
      "<tr><td>" + c1 + " (idag)</td><td>" + guess("p1") + "</td><td>minskar säkert: båda effekterna drar nedåt</td></tr>" +
      "<tr><td>" + c2 + " (nästa period)</td><td>" + guess("p2") + "</td><td>det beror på: effekterna drar åt olika håll. Med Lisas preferenser ökar " + c2 + " lite.</td></tr></table>" +
      '<p style="margin-top:14px">' + (function () {
        var k = ctx.scoreCount();
        return k.answered ? "Du hade <b>" + k.n + " av " + k.total + "</b> rätt på första försöket på frågorna som räknas." : "Du har inte svarat på frågorna som räknas än.";
      })() + "</p>";
  });

  App.register({
    id: "rantan-andras", title: "Räntan ändras", screens: screens,
    scored: ["nora-sort", "u-sjunker", "u-se-exempel", "u-ranta-belopp"]
  });
})();
