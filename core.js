/* Appens skal: startsida, kapitelspelare, sparade framsteg och frågekomponenter. */
window.App = (function () {
  "use strict";
  var KEY = "lisas-ar-v1";
  var chapters = {};

  /* Alla planerade kapitel. ready: true när kapitlet är byggt. */
  var CATALOG = [
    { world: "tid", id: "pengar-over-tid", title: "Pengar över tid",
      blurb: "Ränta på ränta, 72-regeln, nuvärde och inflation. Varför är en krona idag värd mer än en krona imorgon?" },
    { world: "tid", id: "budgetlinjen", title: "Budgetlinjen",
      blurb: "Spara eller låna? Rita Saras budgetlinje och förstå vad lutningen betyder." },
    { world: "tid", id: "indifferenskurvor", title: "Indifferenskurvor",
      blurb: "Vilka kombinationer är Sara lika nöjd med? MRS, konvexitet, tålmodig och otålig." },
    { world: "tid", id: "basta-valet", title: "Det bästa valet",
      blurb: "Hitta Saras optimum, där indifferenskurvan tangerar budgetlinjen." },
    { world: "tid", id: "inkomsten-andras", title: "När inkomsten ändras",
      blurb: "Sara får mer pengar. Spelar det någon roll om de kommer idag eller senare?" },
    { world: "tid", id: "rantan-andras", title: "Räntan ändras",
      blurb: "Inkomst- och substitutionseffekter: vad händer med Lisa och Nora när räntan stiger?" },
    { world: "tid", id: "banken-nej", title: "När banken säger nej",
      blurb: "Lånetak och olika räntor på sparande och lån." },
    { world: "tid", id: "framtida-jag", title: "Ditt framtida jag",
      blurb: "Tidsinkonsistens: gör egna val och se om du ändrar dig när framtiden blir nu." },
    { world: "risk", id: "riskvillig", title: "Hur riskvillig är du?",
      blurb: "Välj mellan lotterier och säkra belopp och få din egen riskprofil." }
  ];

  /* ---------- Lagring (bara i den här webbläsaren) ---------- */
  var store = (function () {
    try { var s = JSON.parse(window.localStorage.getItem(KEY)); if (s && s.chapters) return s; } catch (e) { /* ingen lagring */ }
    return { chapters: {} };
  })();
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignorera */ } }
  function chState(id) {
    if (!store.chapters[id]) store.chapters[id] = { screen: 0, answers: {}, preds: {}, done: false };
    return store.chapters[id];
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- Startsidan ---------- */
  function renderHome() {
    var app = $("#app"); app.innerHTML = "";
    document.title = "Lisas år";
    var wrap = el("div", "wrap");
    var intro = el("div", "home-intro",
      "<h1>Lisas år</h1>" +
      "<p>Interaktiva övningar till föreläsningarna <b>Beslut över tid</b> och <b>Beslut under risk</b> i NEK 103 Tillämpad ekonomi. " +
      "Följ Lisa och hennes vänner, dra i graferna och testa dig själv. Varje kapitel tar ungefär tio minuter.</p>");
    wrap.appendChild(intro);
    var worlds = el("div", "worlds");
    [["tid", "Beslut över tid", "räntor, sparande och lån"], ["risk", "Beslut under risk", "lotterier, riskattityd och försäkring"]].forEach(function (w) {
      var sec = el("section", "world");
      sec.appendChild(el("h2", null, w[1] + " <small>" + w[2] + "</small>"));
      var cards = el("div", "cards");
      CATALOG.filter(function (c) { return c.world === w[0]; }).forEach(function (c, i) {
        var ready = !!chapters[c.id];
        var card = el(ready ? "a" : "div", "card-link" + (ready ? "" : " soon"));
        if (ready) card.href = "#" + c.id;
        var chip;
        if (!ready) chip = '<span class="chip">Kommer snart</span>';
        else {
          var st = store.chapters[c.id];
          var n = chapters[c.id].screens.length;
          if (st && st.done) chip = '<span class="chip done">Klar' + scoreText(c.id) + "</span>";
          else if (st && st.screen > 0) chip = '<span class="chip go">Fortsätt, steg ' + (st.screen + 1) + " av " + n + "</span>";
          else chip = '<span class="chip go">Börja</span>';
        }
        card.innerHTML = '<span class="num">' + (i + 1) + "</span><h3>" + c.title + "</h3><p>" + c.blurb + "<br>" + chip + "</p>";
        cards.appendChild(card);
      });
      sec.appendChild(cards);
      worlds.appendChild(sec);
    });
    wrap.appendChild(worlds);
    wrap.appendChild(el("p", "muted", "<small>Dina svar sparas bara i den här webbläsaren. Ingen annan kan se dem.</small>"));
    app.appendChild(wrap);
    window.scrollTo(0, 0);
  }
  function scoreText(id) {
    var ch = chapters[id], st = store.chapters[id];
    if (!ch || !ch.scored || !st) return "";
    var n = 0;
    ch.scored.forEach(function (q) { if (st.answers[q] === true) n++; });
    return " · " + n + " av " + ch.scored.length + " rätt direkt";
  }

  /* ---------- Kapitelspelaren ---------- */
  function openChapter(id) {
    var ch = chapters[id], st = chState(id);
    var app = $("#app"); app.innerHTML = "";
    document.title = ch.title + " · Lisas år";
    var wrap = el("div", "wrap");
    var top = el("div", "player-top");
    top.innerHTML = '<a class="back" href="#start">← Alla kapitel</a><span class="title">' + ch.title + '</span><div class="progress" aria-hidden="true"></div><span class="stepcount"></span>';
    wrap.appendChild(top);
    var screenBox = el("section", "screen");
    screenBox.setAttribute("aria-live", "polite");
    wrap.appendChild(screenBox);
    var nav = el("div", "nav");
    var back = el("button", "btn", "← Tillbaka"); back.type = "button";
    var next = el("button", "btn primary", "Fortsätt →"); next.type = "button";
    nav.appendChild(back); nav.appendChild(next);
    wrap.appendChild(nav);
    app.appendChild(wrap);

    var idx = Math.min(st.screen || 0, ch.screens.length - 1);

    function show(i) {
      idx = i; st.screen = i; save();
      var prog = $(".progress", top); prog.innerHTML = "";
      for (var k = 0; k < ch.screens.length; k++) prog.appendChild(el("span", k < i ? "done" : k === i ? "now" : ""));
      $(".stepcount", top).textContent = "Steg " + (i + 1) + " av " + ch.screens.length;
      screenBox.innerHTML = "";
      back.disabled = i === 0;
      var last = i === ch.screens.length - 1;
      next.textContent = last ? "Klar, tillbaka till start" : "Fortsätt →";
      next.disabled = false;
      var ctx = {
        state: st, save: save,
        lock: function () { next.disabled = true; },
        unlock: function () { next.disabled = false; },
        score: function () { return scoreText(id); },
        scoreCount: function () {
          var n = 0, sc = ch.scored || [];
          sc.forEach(function (q) { if (st.answers[q] === true) n++; });
          return { n: n, total: sc.length, answered: sc.filter(function (q) { return q in st.answers; }).length };
        },
        mcq: function (host, spec) { return mcq(host, spec, st); },
        numeric: function (host, spec) { return numeric(host, spec, st); },
        predict: function (host, spec) { return predict(host, spec, st); },
        el: el
      };
      ch.screens[i](screenBox, ctx);
      window.scrollTo(0, 0);
    }
    back.onclick = function () { if (idx > 0) show(idx - 1); };
    next.onclick = function () {
      if (idx < ch.screens.length - 1) show(idx + 1);
      else { st.done = true; st.screen = 0; save(); location.hash = "start"; }
    };
    show(idx);
  }

  /* ---------- Frågekomponenter ---------- */
  /* Flerval. spec: {id, prompt, options: [{t, ok, fb}], onDone}. Första försöket räknas. */
  function mcq(host, spec, st) {
    var box = el("div", "q");
    box.appendChild(el("div", "prompt", spec.prompt));
    var opts = el("div", "opts"); box.appendChild(opts);
    var fb = el("div", "fb"); fb.hidden = true; box.appendChild(fb);
    var solved = false;
    spec.options.forEach(function (o) {
      var b = el("button", "opt", o.t); b.type = "button";
      b.onclick = function () {
        if (solved) return;
        if (!(spec.id in st.answers)) { st.answers[spec.id] = !!o.ok; save(); }
        fb.hidden = false;
        if (o.ok) {
          solved = true;
          b.classList.add("correct");
          Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
          fb.className = "fb ok"; fb.innerHTML = "<p><b>Rätt!</b> " + (o.fb || "") + "</p>";
          if (spec.onDone) spec.onDone();
        } else {
          b.classList.add("wrong"); b.disabled = true;
          fb.className = "fb bad"; fb.innerHTML = "<p><b>Inte riktigt.</b> " + (o.fb || "") + " Försök igen.</p>";
        }
      };
      opts.appendChild(b);
    });
    host.appendChild(box);
    return box;
  }
  /* Sifferfråga. spec: {id, prompt, answer, tol, unit, ok, hint, onDone} */
  function numeric(host, spec, st) {
    var box = el("div", "q");
    box.appendChild(el("div", "prompt", spec.prompt));
    var row = el("div", "numrow");
    var inp = el("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.id = "num-" + spec.id;
    inp.setAttribute("aria-label", "Ditt svar");
    var unit = el("span", null, spec.unit || "");
    var b = el("button", "btn", "Kontrollera"); b.type = "button";
    row.appendChild(inp); row.appendChild(unit); row.appendChild(b);
    box.appendChild(row);
    var fb = el("div", "fb"); fb.hidden = true; box.appendChild(fb);
    function check() {
      var v = parseFloat(String(inp.value).replace(/\s/g, "").replace(",", "."));
      if (!isFinite(v)) { fb.hidden = false; fb.className = "fb info"; fb.innerHTML = "<p>Skriv ett tal, till exempel 540.</p>"; return; }
      var ok = Math.abs(v - spec.answer) <= (spec.tol || 0.001);
      if (!(spec.id in st.answers)) { st.answers[spec.id] = ok; save(); }
      fb.hidden = false;
      if (ok) {
        fb.className = "fb ok"; fb.innerHTML = "<p><b>Rätt!</b> " + spec.ok + "</p>";
        inp.disabled = true; b.disabled = true;
        if (spec.onDone) spec.onDone();
      } else {
        fb.className = "fb bad"; fb.innerHTML = "<p><b>Inte riktigt.</b> " + spec.hint + "</p>";
      }
    }
    b.onclick = check;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    host.appendChild(box);
    return box;
  }
  /* Gissning utan facit. spec: {id, prompt, options: [text], onDone} */
  function predict(host, spec, st) {
    var box = el("div", "q");
    box.appendChild(el("div", "prompt", spec.prompt));
    var opts = el("div", "opts"); box.appendChild(opts);
    spec.options.forEach(function (t, i) {
      var b = el("button", "opt", t); b.type = "button";
      if (st.preds[spec.id] === i) b.classList.add("chosen");
      b.onclick = function () {
        st.preds[spec.id] = i; save();
        Array.prototype.forEach.call(opts.children, function (x) { x.classList.remove("chosen"); });
        b.classList.add("chosen");
        if (spec.onDone) spec.onDone();
      };
      opts.appendChild(b);
    });
    host.appendChild(box);
    return box;
  }

  /* ---------- Start ---------- */
  function route() {
    var h = location.hash.replace("#", "");
    if (chapters[h]) openChapter(h); else renderHome();
  }
  function register(ch) { chapters[ch.id] = ch; }
  function start() {
    window.addEventListener("hashchange", route);
    route();
  }
  return { register: register, start: start, el: el };
})();
