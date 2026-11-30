/* Kapitel: Pengar över tid (ränta på ränta, 72-regeln, nuvärde, lotteriet, pension, inflation) */
(function () {
  "use strict";
  var T = Tid, kr = T.kr, NS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var screens = [];
  /* korta axelsiffror i miljoner, så att de får plats på telefonen */
  function mn(v) { return (v / 1e6).toFixed(2).replace(/\.?0+$/, "").replace(".", ",") + " mn"; }

  /* 1. Introduktion */
  screens.push(function (box) {
    box.innerHTML = "<h2>En krona idag är värd mer än en krona imorgon</h2>" +
      "<p>Varför? Den som har en krona idag kan sätta in den på banken och få ränta. Om ett år har hon mer än en krona. Den som får sin krona först om ett år har bara en krona.</p>" +
      "<p>I det här kapitlet ser vi hur pengar växer över tid (<b>framtida värde</b>), hur man räknar baklänges (<b>nuvärde</b>) och vad inflationen gör med allt detta.</p>" +
      '<div class="fb info"><p><b>Två formler att känna till</b></p>' +
      "<p>Framtida värde om t år: &nbsp; y · (1 + r)<sup>t</sup></p>" +
      "<p>Nuvärde av ett belopp om t år: &nbsp; y / (1 + r)<sup>t</sup></p></div>";
  });

  /* 2. Ränta på ränta */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Ränta på ränta</h2>";
    var cols = T.twoCol(box);
    var fig = document.createElement("figure"); fig.className = "graph";
    var svg = mk("svg", { viewBox: "0 0 600 360", role: "img", "aria-label": "Stapeldiagram över hur 10 000 kr växer år för år" });
    fig.appendChild(svg);
    var cap = document.createElement("figcaption");
    cap.innerHTML = '<span style="color:var(--muted)">■</span> insatt belopp &nbsp; <span style="color:var(--ie)">■</span> ränta på det insatta beloppet &nbsp; <span style="color:var(--se)">■</span> ränta på ränta';
    fig.appendChild(cap);
    cols.left.appendChild(fig);
    var right = cols.right;
    right.innerHTML = "<p>Du sätter in <b>10 000 kr</b>. Varje år får du ränta, och nästa år får du ränta även på räntan.</p>";
    var sr = T.slider(right, "cr-r", "Ränta", 0, 15, 1, 10, function (v) { return v + " %"; });
    var sy = T.slider(right, "cr-y", "Antal år", 1, 40, 1, 3, function (v) { return v + " år"; });
    var out = App.el("p", "readout"); right.appendChild(out);
    function draw() {
      var r = sr.value() / 100, n = sy.value(), P = 10000;
      svg.innerHTML = "";
      var L = 70, Tp = 18, PW = 510, PH = 290, max = P * Math.pow(1 + r, n);
      var nice = function (m) {
        var st = m / 4, p = Math.pow(10, Math.floor(Math.log10(st))), f = st / p;
        return 4 * p * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].filter(function (x) { return x >= f - 1e-9; })[0];
      };
      var top = nice(max * 1.05);
      for (var k = 0; k <= 4; k++) {
        var v = top * k / 4, y = Tp + PH - PH * k / 4;
        mk("line", { x1: L, y1: y, x2: L + PW, y2: y, "class": "g-grid" }, svg);
        mk("text", { x: L - 8, y: y + 4, "text-anchor": "end", "class": "g-tick" }, svg).textContent = top >= 1e6 ? mn(v) : Math.round(v).toLocaleString("sv-SE");
      }
      var slot = PW / (n + 1), bw = Math.max(3, slot * 0.7);
      for (var t = 0; t <= n; t++) {
        var tot = P * Math.pow(1 + r, t), simple = P * r * t, ror = tot - P - simple;
        var x = L + slot * t + (slot - bw) / 2, y0 = Tp + PH;
        [[P, "var(--muted)"], [simple, "var(--ie)"], [ror, "var(--se)"]].forEach(function (s) {
          var h = Math.max(0, s[0]) / top * PH; y0 -= h;
          mk("rect", { x: x, y: y0, width: bw, height: h, style: "fill:" + s[1] + "; opacity: 0.9" }, svg);
        });
        if (n <= 12 || t % Math.ceil(n / 8) === 0 || t === n)
          mk("text", { x: x + bw / 2, y: Tp + PH + 18, "text-anchor": "middle", "class": "g-tick" }, svg).textContent = t;
      }
      mk("text", { x: L + PW, y: Tp + PH + 38, "text-anchor": "end", "class": "g-axlbl" }, svg).textContent = "år";
      var final = P * Math.pow(1 + r, n), simpleN = P * r * n;
      out.innerHTML = "Efter " + n + " år har du <b>" + kr(final) + " kr</b>. Av det är " + kr(simpleN) + " kr ränta på det insatta beloppet och <span class=\"se\">" + kr(final - P - simpleN) + " kr ränta på ränta</span>.";
    }
    sr.onInput(draw); sy.onInput(draw); draw();
    ctx.numeric(right, {
      id: "rr-3ar", prompt: "Du sätter in 10 000 kr till 10 % ränta. Hur mycket har du efter 3 år?",
      answer: 13310, tol: 0.5, unit: "kr",
      ok: "10 000 · 1,1³ = 13 310 kr. Med enkel ränta hade det bara blivit 13 000 kr. De extra 310 kronorna är ränta på ränta.",
      hint: "Varje år multipliceras beloppet med 1,1: efter ett år 11 000 kr, efter två år 12 100 kr ..."
    });
  });

  /* 3. 72-regeln */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Tumregeln 72</h2><p>Hur lång tid tar det innan pengarna har fördubblats? En enkel tumregel: dela 72 med räntan i procent.</p>";
    ctx.mcq(box, {
      id: "r72", prompt: "Ungefär hur många år tar det att fördubbla pengarna vid 6 % ränta?",
      options: [
        { t: "6 år", fb: "6 år ger 1,06⁶ ≈ 1,42, alltså bara 42 % mer." },
        { t: "12 år", ok: true, fb: "72 / 6 = 12 år. Kontroll: 1,06¹² ≈ 2,01." },
        { t: "17 år", fb: "Det får man om man räknar med enkel ränta: 100 / 6 ≈ 17 år. Med ränta på ränta går det fortare." },
        { t: "36 år", fb: "Då hade pengarna fördubblats nästan tre gånger: 1,06³⁶ ≈ 8." }
      ]
    });
    var s = T.slider(box, "r72-r", "Prova själv: ränta", 1, 15, 1, 6, function (v) { return v + " %"; });
    var out = App.el("p", "readout"); box.appendChild(out);
    function upd(v) {
      var exact = Math.log(2) / Math.log(1 + v / 100);
      out.innerHTML = "Tumregeln: 72 / " + v + " = <b>" + T.dec(72 / v, 1) + " år</b>. Exakt: <b>" + T.dec(exact, 1) + " år</b>.";
    }
    s.onInput(upd); upd(s.value());
  });

  /* 4. Nuvärde */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Nuvärde: att räkna baklänges</h2>";
    var cols = T.twoCol(box);
    cols.left.innerHTML = "<p>Hur mycket måste du sätta in idag för att ha ett visst belopp i framtiden? Det beloppet kallas <b>nuvärdet</b>. Man räknar baklänges: dela med (1 + r) för varje år.</p>" +
      "<p>Du vill ha <b>12 100 kr</b> i framtiden.</p>";
    var sr = T.slider(cols.left, "pv-r", "Ränta", 0, 15, 1, 10, function (v) { return v + " %"; });
    var sy = T.slider(cols.left, "pv-y", "Om hur många år", 0, 20, 1, 2, function (v) { return v + " år"; });
    var out = App.el("p", "big readout"); cols.left.appendChild(out);
    var out2 = App.el("p", "readout muted"); cols.left.appendChild(out2);
    function upd() {
      var r = sr.value() / 100, n = sy.value();
      out.textContent = kr(12100 / Math.pow(1 + r, n)) + " kr";
      out2.textContent = "Så mycket behöver du sätta in idag. Ju högre ränta och ju längre tid, desto lägre nuvärde.";
    }
    sr.onInput(upd); sy.onInput(upd); upd();
    ctx.numeric(cols.right, {
      id: "pv", prompt: "Vad är nuvärdet av 12 100 kr som du får om två år, om räntan är 10 %?",
      answer: 10000, tol: 0.5, unit: "kr",
      ok: "12 100 / 1,1² = 12 100 / 1,21 = 10 000 kr. Sätter du in 10 000 kr idag har du 12 100 kr om två år.",
      hint: "Dela med 1,1 en gång för varje år: 12 100 / 1,1 / 1,1."
    });
  });

  /* 5. Lotteriet */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Du har vunnit på lotteriet</h2><p>Du får välja: <b>1 000 000 kr nu</b> eller <b>1 200 000 kr om fem år</b>. Vad är bäst? Det beror på räntan. Jämför nuvärdena.</p>";
    var cols = T.twoCol(box);
    var bc = new Econ.BarChart(cols.left, { categories: ["1 miljon nu", "1,2 miljoner om 5 år"], tickFmt: mn, caption: "Nuvärdet av båda alternativen. mn = miljoner kronor." });
    var s = T.slider(cols.right, "lot-r", "Ränta", 0, 10, 0.5, 2, function (v) { return T.dec(v, 1) + " %"; });
    var out = App.el("p", "readout"); cols.right.appendChild(out);
    function upd() {
      var r = s.value() / 100, pv = 1200000 / Math.pow(1 + r, 5);
      bc.update([[{ v: 1000000, color: "var(--muted)" }], [{ v: pv, color: pv > 1000000 ? "var(--ok)" : "var(--se)" }]], 1600000);
      out.innerHTML = pv > 1000000 ? "Vid den här räntan är det bättre att <b>vänta</b>: nuvärdet av 1,2 miljoner är " + kr(pv) + " kr."
        : "Vid den här räntan är det bättre att ta <b>miljonen nu</b>: nuvärdet av 1,2 miljoner är bara " + kr(pv) + " kr.";
    }
    s.onInput(upd); upd();
    ctx.mcq(cols.right, {
      id: "lotteri", prompt: "Räntan är 5 %. Vad väljer du?",
      options: [
        { t: "1 000 000 kr nu", ok: true, fb: "Nuvärdet av 1,2 miljoner om fem år är 1 200 000 / 1,05⁵ ≈ 940 000 kr, alltså mindre än en miljon. Sätter du in miljonen på banken har du ungefär 1 276 000 kr om fem år." },
        { t: "1 200 000 kr om fem år", fb: "Beloppet är större, men det kommer senare. Nuvärdet är 1 200 000 / 1,05⁵ ≈ 940 000 kr, alltså mindre än en miljon." },
        { t: "Det spelar ingen roll", fb: "Det gäller bara vid en ränta på ungefär 3,7 %. Prova reglaget." }
      ]
    });
  });

  /* 6. Pensionen */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Tre sparplaner inför pensionen</h2>" +
      '<table class="facts"><tr><th>Ålder</th><th>Plan 1</th><th>Plan 2</th><th>Plan 3</th></tr>' +
      "<tr><td>25 år</td><td>5 000</td><td>0</td><td>25 000</td></tr>" +
      "<tr><td>26–34 år</td><td>5 000 per år</td><td>0</td><td>0</td></tr>" +
      "<tr><td>35–68 år</td><td>0</td><td>5 000 per år</td><td>0</td></tr>" +
      "<tr><th>Totalt insatt</th><th>50 000</th><th>170 000</th><th>25 000</th></tr></table>" +
      '<p style="margin-top:10px">Allt betalas ut när du går i pension vid 68 år. Vilken plan ger mest?</p>';
    var cols = T.twoCol(box);
    var bc = new Econ.BarChart(cols.left, { categories: ["Plan 1", "Plan 2", "Plan 3"], tickFmt: mn, caption: "Värde vid 68 år. mn = miljoner kronor." });
    var s = T.slider(cols.right, "pen-r", "Ränta", 0, 12, 0.5, 10, function (v) { return T.dec(v, 1) + " %"; });
    function value(r, plan) {
      var v = 0;
      for (var age = 25; age <= 68; age++) {
        var dep = plan === 1 ? (age <= 34 ? 5000 : 0) : plan === 2 ? (age >= 35 ? 5000 : 0) : (age === 25 ? 25000 : 0);
        v += dep * Math.pow(1 + r, 68 - age);
      }
      return v;
    }
    function upd() {
      var r = s.value() / 100, vals = [1, 2, 3].map(function (p) { return value(r, p); });
      var best = Math.max.apply(null, vals);
      bc.update(vals.map(function (v) { return [{ v: v, color: v === best ? "var(--ok)" : "var(--muted)" }]; }));
    }
    s.onInput(upd); upd();
    ctx.mcq(cols.right, {
      id: "pension10", prompt: "Vilken plan ger mest om räntan är 10 %?",
      options: [
        { t: "Plan 1", ok: true, fb: "Plan 1 ger drygt 2 miljoner, trots att du bara satt in 50 000 kr. De tidiga kronorna hinner växa i 34–43 år." },
        { t: "Plan 2", fb: "Plan 2 har störst insatt belopp, men pengarna sätts in sent och hinner inte växa lika länge. Den ger ungefär 1,2 miljoner." },
        { t: "Plan 3", fb: "Plan 3 ger ungefär 1,5 miljoner. Bra, men inte bäst." }
      ]
    });
    ctx.mcq(cols.right, {
      id: "pension3", prompt: "Och om räntan bara är 3 %?",
      options: [
        { t: "Plan 1", fb: "Med låg ränta hinner de tidiga kronorna inte växa lika mycket. Prova reglaget." },
        { t: "Plan 2", ok: true, fb: "Vid 3 % ger plan 2 ungefär 289 000 kr. Med låg avkastning betyder det totala beloppet mer än tiden." },
        { t: "Plan 3", fb: "Plan 3 ger bara ungefär 89 000 kr vid 3 %." }
      ]
    });
  });

  /* 7. Inflation */
  screens.push(function (box, ctx) {
    box.innerHTML = "<h2>Inflation: nominell och real ränta</h2>" +
      "<p>Banken lovar en <b>nominell</b> ränta, i kronor. Men om priserna stiger räcker kronorna till mindre. Den <b>reala</b> räntan mäter hur mycket mer du faktiskt kan köpa.</p>" +
      '<div class="fb info"><p>Real ränta = (1 + nominell ränta) / (1 + inflation) − 1 ≈ nominell ränta − inflation</p></div>';
    var cols = T.twoCol(box);
    var sn = T.slider(cols.left, "inf-n", "Nominell ränta på sparkontot", 0, 10, 0.5, 2, function (v) { return T.dec(v, 1) + " %"; });
    var si = T.slider(cols.left, "inf-i", "Inflation", 0, 12, 0.1, 10.2, function (v) { return T.dec(v, 1) + " %"; });
    var out = App.el("p", "big readout"); cols.left.appendChild(out);
    var out2 = App.el("p", "readout"); cols.left.appendChild(out2);
    function upd() {
      var n = sn.value() / 100, i = si.value() / 100, real = (1 + n) / (1 + i) - 1;
      out.textContent = "Real ränta: " + T.dec(real * 100, 1).replace("-", "−") + " %";
      out2.innerHTML = "10 000 kr idag växer till " + kr(10000 * (1 + n)) + " kr. Med de nya priserna räcker det till lika mycket som <b>" + kr(10000 * (1 + real)) + " kr</b> gör idag.";
    }
    sn.onInput(upd); si.onInput(upd); upd();
    ctx.mcq(cols.right, {
      id: "kpif", prompt: "I december 2022 hade priserna i Sverige stigit med 10,2 % på ett år (KPIF). Ditt sparkonto gav 2 %. Vad hände med vad pengarna räckte till?",
      options: [
        { t: "Det ökade med ungefär 2 %", fb: "Det gäller antalet kronor, alltså den nominella räntan. Priserna steg mycket mer." },
        { t: "Det minskade med ungefär 7 %", ok: true, fb: "1,02 / 1,102 − 1 ≈ −7 %. Pengarna räckte till ungefär 7 % mindre efter ett år." },
        { t: "Det minskade med ungefär 12 %", fb: "Räntan och inflationen ska dras från varandra, inte läggas ihop." }
      ]
    });
  });

  /* 8. Sammanfattning */
  screens.push(function (box, ctx) {
    T.takeaways(box, [
      "<b>Ränta på ränta:</b> pengar växer som y · (1 + r)<sup>t</sup>. På lång sikt gör tiden det mesta av jobbet. Tumregeln: pengarna fördubblas efter ungefär 72 / r år.",
      "<b>Nuvärde:</b> för att jämföra belopp vid olika tidpunkter räknar man om dem till idag, y / (1 + r)<sup>t</sup>. Ett större belopp senare kan vara värt mindre än ett mindre belopp idag.",
      "<b>Inflation:</b> det som spelar roll är den reala räntan, alltså hur mycket mer man faktiskt kan köpa."
    ]);
    T.scoreLine(box, ctx);
  });

  App.register({ id: "pengar-over-tid", title: "Pengar över tid", screens: screens,
    scored: ["rr-3ar", "r72", "pv", "lotteri", "pension10", "pension3", "kpif"] });
})();
