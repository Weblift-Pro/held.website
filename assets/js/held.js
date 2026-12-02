/* Friseurstudio Held · Öffnungszeiten-Bühne, WhatsApp-Vorschau & Terminanfrage */
(function () {
  "use strict";
  var C = window.HELD_CONFIG || {};
  var H = C.hours || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var KEYS = ["mo", "di", "mi", "do", "fr", "sa", "so"];
  var LONG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
  var SHORT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  function idxOf(d) { return (d.getDay() + 6) % 7; }
  function toMin(t) { var x = t.split(":"); return +x[0] * 60 + +x[1]; }
  function hr(t) { var x = t.split(":"); return (+x[0]) + (x[1] === "00" ? "" : ":" + x[1]); }
  function dur(m) {
    var h = Math.floor(m / 60), r = m % 60;
    if (h && r) return h + " Std. " + r + " Min.";
    if (h) return h + (h === 1 ? " Stunde" : " Stunden");
    return r + " Minuten";
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Öffnungszeiten-Bühne ---------- */
  function nextOpen(now) {
    var i0 = idxOf(now), m = now.getHours() * 60 + now.getMinutes();
    for (var k = 0; k <= 7; k++) {
      var j = (i0 + k) % 7, s = H[KEYS[j]];
      if (!s) continue;
      for (var n = 0; n < s.length; n++) {
        if (k === 0 && toMin(s[n][0]) <= m) continue;
        return { k: k, j: j, from: s[n][0] };
      }
    }
    return null;
  }
  function stateNow() {
    var now = new Date(), i = idxOf(now), m = now.getHours() * 60 + now.getMinutes(), s = H[KEYS[i]];
    if (s) for (var n = 0; n < s.length; n++) {
      var a = toMin(s[n][0]), b = toMin(s[n][1]);
      if (m >= a && m < b) return { open: true, left: b - m, a: a, b: b, m: m, until: s[n][1] };
    }
    var no = nextOpen(now);
    return { open: false, next: no, today: s, m: m };
  }
  function renderShow(root) {
    var st = stateNow();
    var live = $(".hs-live", root), state = $(".hs-state", root), sub = $(".hs-sub", root), bar = $(".hs-bar", root);
    var i = idxOf(new Date()), today = H[KEYS[i]];
    if (live) { live.classList.toggle("open", st.open); live.classList.toggle("closed", !st.open); $("span", live).textContent = st.open ? "Live · jetzt geöffnet" : "Live · gerade geschlossen"; }
    if (st.open) {
      state.innerHTML = "Wir sind <em>für Sie da.</em>";
      sub.textContent = "Heute bis " + hr(st.until) + " Uhr geöffnet – noch " + dur(st.left) + ".";
    } else if (st.next) {
      var when = st.next.k === 0 ? "heute" : st.next.k === 1 ? "morgen" : "am " + LONG[st.next.j];
      state.innerHTML = st.next.k === 0 ? "Gleich <em>geht’s los.</em>" : "Gerade <em>geschlossen.</em>";
      sub.textContent = "Wieder für Sie da: " + when + " ab " + hr(st.next.from) + " Uhr.";
    }
    if (bar) {
      var fill = $(".fill", bar), dot = $(".now", bar), sc = $(".hs-scale", root);
      if (today && today.length) {
        var a = toMin(today[0][0]), b = toMin(today[today.length - 1][1]);
        var p = Math.max(0, Math.min(1, (st.m - a) / (b - a)));
        requestAnimationFrame(function () { fill.style.width = (p * 100) + "%"; dot.style.left = (p * 100) + "%"; });
        bar.classList.toggle("on", st.m >= a && st.m < b);
        if (sc) sc.innerHTML = "<span>" + hr(today[0][0]) + " Uhr</span><span>Heute, " + LONG[i] + "</span><span>" + hr(today[today.length - 1][1]) + " Uhr</span>";
      } else {
        fill.style.width = "0%"; bar.classList.remove("on");
        if (sc) sc.innerHTML = "<span>Heute, " + LONG[i] + "</span><span>Ruhetag</span>";
      }
    }
  }
  $$("[data-hshow]").forEach(function (root) {
    var wk = $(".hs-week", root);
    if (wk) {
      var ti = idxOf(new Date()), notes = C.dayNotes || {};
      wk.innerHTML = "";
      KEYS.forEach(function (k, i) {
        var s = H[k], el = document.createElement("div");
        el.className = "hs-day" + (s ? "" : " off") + (i === ti ? " today" : "");
        el.setAttribute("data-reveal", ""); el.style.setProperty("--d", (i * 0.06) + "s");
        var t = s ? s.map(function (x) { return "<b>" + hr(x[0]) + "</b><span>bis</span><b>" + hr(x[1]) + "</b>"; }).join("<br>") : "Ruhetag";
        el.innerHTML = '<span class="d" title="' + LONG[i] + '">' + SHORT[i] + '</span><span class="t">' + t + '</span><span class="x">' + (s ? '<span class="u">Uhr</span>' + (notes[k] ? '<span class="n">' + esc(notes[k]) + "</span>" : "") : "&nbsp;") + "</span>";
        el.setAttribute("aria-label", LONG[i] + ": " + (s ? s.map(function (x) { return x[0] + " bis " + x[1] + " Uhr"; }).join(", ") : "geschlossen"));
        wk.appendChild(el);
      });
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .1 });
        $$(".hs-day", wk).forEach(function (d) { io.observe(d); });
      } else $$(".hs-day", wk).forEach(function (d) { d.classList.add("in"); });
    }
    if ($(".hs-state", root)) { renderShow(root); setInterval(function () { renderShow(root); }, 30000); }
  });

  /* ---------- WhatsApp-Vorschau auf der Startseite (Ablauf) ---------- */
  $$("[data-wa-demo]").forEach(function (chat) {
    var bubs = $$(".bub", chat), typing = $(".wa-typing", chat), started = false;
    function run() {
      if (started) return; started = true;
      var t = 300;
      bubs.forEach(function (b) {
        var wait = b.classList.contains("in") ? 1600 : 900;
        if (b.classList.contains("in") && typing) {
          setTimeout(function () { typing.classList.add("on"); chat.appendChild(typing); }, t);
          t += wait;
          setTimeout(function () { typing.classList.remove("on"); }, t);
        } else t += wait;
        (function (tt) { setTimeout(function () { chat.insertBefore(b, typing && typing.parentNode === chat ? typing : null); b.classList.add("show"); }, tt); })(t);
      });
    }
    if (reduce || !("IntersectionObserver" in window)) { bubs.forEach(function (b) { b.classList.add("show"); }); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: .45 });
    io.observe(chat);
  });

  /* ---------- Terminanfrage ---------- */
  var form = $("[data-tform]");
  if (!form) return;
  var sel = { svc: null, who: "Egal – wer frei ist", day: null, time: null };
  var preview = $("[data-tpreview]"), msgEl = $(".tmsg", form), daysBox = $("[data-days]", form), timeBox = $("[data-times]", form);

  // Leistung & Friseurin
  function pillGroup(box, key, cb) {
    $$("button", box).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        sel[key] = b.getAttribute("data-v") || b.textContent.trim();
        if (cb) cb(b);
        update();
      });
    });
  }
  pillGroup($("[data-svc]", form), "svc", function () { buildDays(); });
  pillGroup($("[data-who]", form), "who");

  // nächste 14 Öffnungstage
  function isStudent() { return /Student/i.test(sel.svc || ""); }
  function buildDays() {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    var out = [], guard = 0, prev = sel.day;
    while (out.length < 14 && guard++ < 40) {
      d = new Date(d.getTime() + 86400000);
      var k = KEYS[idxOf(d)];
      if (!H[k]) continue;
      if (isStudent() && k !== "mi") continue;
      out.push(new Date(d));
    }
    daysBox.innerHTML = "";
    out.forEach(function (day) {
      var k = KEYS[idxOf(day)], b = document.createElement("button");
      b.type = "button";
      var label = LONG[idxOf(day)] + ", " + day.getDate() + "." + (day.getMonth() + 1) + ".";
      b.setAttribute("data-v", label);
      b.setAttribute("data-k", k);
      b.setAttribute("aria-pressed", prev === label ? "true" : "false");
      b.innerHTML = "<span>" + SHORT[idxOf(day)] + "</span><b>" + day.getDate() + "</b><small>" + (k === "mi" ? "Studententag" : k === "sa" ? "bis 13 Uhr" : "") + "</small>";
      b.addEventListener("click", function () {
        $$("button", daysBox).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true"); sel.day = label; buildTimes(k); update();
      });
      daysBox.appendChild(b);
    });
    var pressed = $('[aria-pressed="true"]', daysBox);
    if (!pressed) sel.day = null;
    buildTimes(pressed ? pressed.getAttribute("data-k") : null);
  }
  function buildTimes(k) {
    var s = k ? H[k] : null, opts;
    if (s) {
      var a = toMin(s[0][0]), b = toMin(s[s.length - 1][1]);
      opts = [];
      if (a < 12 * 60) opts.push(["vormittags", hr(s[0][0]) + "–12 Uhr"]);
      if (a < 14 * 60 && b > 12 * 60 && b > 13 * 60 + 30) opts.push(["mittags", "12–14 Uhr"]);
      if (b > 14 * 60) opts.push(["nachmittags", "14–" + hr(s[s.length - 1][1]) + " Uhr"]);
      if (b <= 14 * 60 && a < 12 * 60 && b > 12 * 60) opts.push(["mittags", "12–" + hr(s[s.length - 1][1]) + " Uhr"]);
    } else opts = [["vormittags", ""], ["mittags", ""], ["nachmittags", ""]];
    opts.push(["egal", "wann es passt"]);
    var prev = sel.time; timeBox.innerHTML = ""; var still = false;
    opts.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-v", o[0]);
      var on = prev === o[0]; if (on) still = true;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.innerHTML = (o[0] === "egal" ? "Egal" : o[0].charAt(0).toUpperCase() + o[0].slice(1)) + (o[1] ? "<small>" + o[1] + "</small>" : "");
      b.addEventListener("click", function () {
        $$("button", timeBox).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true"); sel.time = o[0]; update();
      });
      timeBox.appendChild(b);
    });
    if (!still) sel.time = null;
  }
  buildDays();
  $$("input,textarea", form).forEach(function (i) { i.addEventListener("input", update); });

  function text() {
    var name = $("#t-name").value.trim(), tel = $("#t-tel").value.trim(), note = $("#t-note").value.trim();
    var L = ["Hallo Friseurstudio Held,", "ich möchte gern einen Termin anfragen:", ""];
    L.push("✂️ Leistung: " + (sel.svc || "…"));
    L.push("👤 Bei: " + sel.who);
    L.push("📅 Wunschtag: " + (sel.day || "…"));
    L.push("🕐 Uhrzeit: " + (sel.time ? (sel.time === "egal" ? "egal, wann es passt" : sel.time) : "…"));
    if (note) L.push("💬 " + note);
    L.push(""); L.push("Name: " + (name || "…"));
    if (tel) L.push("Telefon: " + tel);
    L.push(""); L.push("Vielen Dank!");
    return L.join("\n");
  }
  function now() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function update() {
    if (msgEl) msgEl.textContent = "";
    if (preview) preview.innerHTML = esc(text()) + "<time>" + now() + "</time>";
  }
  update();

  var toast = $(".toast"), tt;
  function showToast(html) { if (!toast) return; toast.innerHTML = html; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 6500); }

  $("[data-tsend]", form).addEventListener("click", function () {
    var miss = [];
    if (!sel.svc) miss.push("Leistung");
    if (!sel.day) miss.push("Wunschtag");
    if (!sel.time) miss.push("Uhrzeit");
    if (!$("#t-name").value.trim()) miss.push("Ihr Name");
    if (miss.length) { msgEl.textContent = "Bitte noch ausfüllen: " + miss.join(", ") + "."; return; }
    var t = text();
    if (C.whatsapp) {
      var u = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(t); var w = window.open(u, "_blank", "noopener"); if (!w) window.location.href = u;
      return;
    }
    // Vorführ-Modus: Antwort im Handy zeigen
    var chat = $("[data-tchat]");
    if (chat) {
      var typing = $(".wa-typing", chat);
      $$(".bub.in.reply", chat).forEach(function (x) { x.remove(); });
      setTimeout(function () { typing.classList.add("on"); chat.appendChild(typing); }, 500);
      setTimeout(function () {
        typing.classList.remove("on");
        var b = document.createElement("div"); b.className = "bub in reply";
        var first = $("#t-name").value.trim();
        b.innerHTML = esc("Hallo " + first + ", danke für Ihre Anfrage! " + (sel.day ? sel.day.split(",")[0] : "") + " passt – wir rufen kurz an bzw. schreiben Ihnen gleich die genaue Uhrzeit. Bis bald! Ihr Friseurstudio Held") + "<time>" + now() + "</time>";
        chat.appendChild(b); requestAnimationFrame(function () { b.classList.add("show"); });
      }, 2300);
    }
    showToast("<b>Vorführung:</b> Auf der fertigen Seite öffnet sich jetzt WhatsApp mit genau dieser Nachricht an das Studio – ein Tipp auf „Senden“, fertig.");
  });
})();
