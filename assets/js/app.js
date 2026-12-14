/* Antarmuka platform latihan SKD CPNS 2026. Murni client-side; progres disimpan di localStorage. */
(function () {
  "use strict";
  var QE = window.QE, T = QE.T;
  var mem = {}; var store = (function () { try { var ls = window.localStorage; ls.setItem("__t", "1"); ls.removeItem("__t"); return ls; } catch (e) { return { getItem: function (k) { return mem[k] || null; }, setItem: function (k, v) { mem[k] = v; }, removeItem: function (k) { delete mem[k]; }, volatile: true }; } })();
  var S = QE.load(store);
  var main = document.getElementById("main");
  var timerHandle = null;

  /* ---------- util DOM ---------- */
  function h(tag, props) {
    var el = document.createElement(tag); props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k]; if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v; else if (k === "html") el.innerHTML = v; else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(el, x); }); else el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function fmt(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); }
  function pct(v) { return v === null || v === undefined ? "–" : Math.round(v * 100) + "%"; }
  function go(path) { location.hash = path; }
  function persist() { QE.save(store, S); }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function fmtDate(ts) { var d = new Date(ts); return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) + " " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }); }
  function chip(lv) { return h("span", { class: "chip " + lv.cls }, lv.label); }
  function bar(v, color) { return h("div", { class: "bar", role: "img", "aria-label": pct(v) }, h("span", { style: "width:" + Math.round((v || 0) * 100) + "%;background:" + (color || "var(--accent)") })); }
  function render(node) { main.replaceChildren(node); window.scrollTo(0, 0); document.querySelectorAll("nav a").forEach(function (a) { var t = a.getAttribute("href"); a.classList.toggle("on", location.hash.indexOf(t) === 0 && t !== "#/" || (t === "#/" && (location.hash === "" || location.hash === "#/"))); }); }
  function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }
  function applyTheme() { var t = (S.settings && S.settings.theme) || "auto"; if (t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t); }
  function parseQuery(qs) { var o = {}; (qs || "").split("&").forEach(function (p) { if (!p) return; var kv = p.split("="); o[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ""); }); return o; }
  function qstr(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(o[k]); }).join("&"); }
  function compColor(id) { return QE.compById[id].color; }

  /* ---------- BERANDA ---------- */
  function homeView() {
    var root = h("div", { class: "page" });
    if (store.volatile) root.appendChild(h("div", { class: "notice" }, "Penyimpanan browser tidak tersedia (mode privat atau diblokir). Progres hanya bertahan selama halaman ini terbuka; gunakan Pengaturan → Ekspor untuk menyimpannya."));
    root.appendChild(h("section", { class: "hero" },
      h("h1", null, "Latihan SKD CPNS 2026"),
      h("p", null, "Pelajari satu topik, uji pemahaman dengan soal-soal topik itu, lalu lihat evaluasi: subtopik mana yang sudah kuat dan mana yang perlu dipelajari ulang. Soal disusun mengikuti materi TWK, TIU, dan TKP pada Keputusan MenPANRB Nomor 674 Tahun 2026."),
      h("div", { class: "flow" }, ["1. Pelajari modul", "2. Kerjakan soal topik", "3. Baca evaluasi", "4. Perbaiki dan ulangi"].map(function (t) { return h("span", null, t); }))));
    var weak = QE.weakest(S, null, 3).filter(function (w) { return w.m < 0.8; });
    var pri = h("section", { class: "card" }, h("h2", null, "Prioritas belajar"));
    if (S.inprogress) pri.appendChild(h("div", { class: "notice" }, "Anda memiliki kuis yang belum selesai. ", h("a", { class: "btn small", href: "#/kuis" }, "Lanjutkan")));
    if (weak.length) {
      weak.forEach(function (w) {
        var lv = QE.level(w.sub.comp, w.m);
        pri.appendChild(h("div", { class: "row" }, h("div", { class: "grow" }, h("b", null, w.sub.name), h("div", { class: "muted" }, QE.compById[w.sub.comp].name + " · " + QE.topicById[w.sub.topic].name + " · penguasaan " + pct(w.m))), chip(lv),
          h("a", { class: "btn small", href: "#/belajar/" + w.sub.id }, "Pelajari"), h("a", { class: "btn small primary", href: "#/mulai?" + qstr({ s: w.sub.id }) }, "Latih")));
      });
    } else pri.appendChild(h("p", { class: "muted" }, "Belum ada data evaluasi. Mulai dengan tes diagnostik singkat untuk mengetahui titik awal Anda, atau pilih topik yang sedang Anda pelajari."));
    var diag = h("div", { class: "btns" }, T.comps.map(function (c) { return h("a", { class: "btn", href: "#/mulai?" + qstr({ c: c.id, p: "diag" }) }, "Diagnostik " + c.name + " (15 soal)"); }));
    pri.appendChild(diag); root.appendChild(pri);
    var grid = h("section", { class: "cards3" });
    T.comps.forEach(function (c) {
      var rd = QE.compReadiness(S, c.id);
      grid.appendChild(h("div", { class: "card comp", style: "--accent:" + c.color },
        h("h3", null, c.name), h("div", { class: "muted" }, c.full),
        h("div", { class: "kpi" }, rd.value === null ? "–" : pct(rd.value)), h("div", { class: "muted" }, "Rata-rata penguasaan pada subtopik yang sudah diuji"), bar(rd.value, c.color),
        h("div", { class: "muted" }, rd.covered + " dari " + rd.total + " subtopik sudah diuji · " + c.n + " soal · ambang batas " + c.pass),
        h("div", { class: "btns" }, h("a", { class: "btn primary", href: "#/k/" + c.id }, "Pilih topik"), h("a", { class: "btn", href: "#/mulai?" + qstr({ c: c.id, p: "sim" }) }, "Simulasi penuh"))));
    });
    root.appendChild(grid);
    var map = h("section", { class: "card" }, h("h2", null, "Peta penguasaan"), h("p", { class: "muted" }, "Klik subtopik untuk membaca ringkasan konsep dan berlatih."));
    T.comps.forEach(function (c) {
      map.appendChild(h("h3", { class: "mapcomp", style: "color:" + c.color }, c.name));
      T.topics.filter(function (t) { return t.comp === c.id; }).forEach(function (t) {
        map.appendChild(h("div", { class: "maprow" }, h("span", { class: "maptopic" }, t.icon + " " + t.name), h("span", { class: "mapchips" }, T.subs.filter(function (s) { return s.topic === t.id; }).map(function (s) { var lv = QE.level(c.id, QE.subMastery(S, s.id)); return h("a", { class: "chip " + lv.cls, href: "#/belajar/" + s.id, title: lv.label }, s.name); }))));
      });
    });
    root.appendChild(map);
    if (S.attempts.length) {
      var rc = h("section", { class: "card" }, h("h2", null, "Kuis terakhir"));
      S.attempts.slice(0, 3).forEach(function (a) { rc.appendChild(attemptRow(a)); }); root.appendChild(rc);
    }
    return root;
  }
  function attemptRow(a) {
    var c = QE.compById[a.comp]; var main = a.comp === "tkp" ? "skor " + a.sum + "/" + a.n * 5 : a.ok + "/" + a.n + " benar";
    return h("a", { class: "row link", href: "#/hasil/" + a.id }, h("div", { class: "grow" }, h("b", null, c.name + " · " + (a.label || "Campuran")), h("div", { class: "muted" }, fmtDate(a.ts) + " · " + (a.mode === "ujian" ? "mode ujian" : "mode latihan"))), h("span", { class: "score" }, main), h("span", { class: "muted" }, pct(a.acc)));
  }

  /* ---------- HALAMAN KOMPONEN ---------- */
  function compView(cid) {
    var c = QE.compById[cid]; if (!c) return notFound();
    var root = h("div", { class: "page" }, h("h1", { style: "color:" + c.color }, c.name + " · " + c.full), h("p", { class: "muted" }, c.n + " soal · skor maksimal " + c.max + " · ambang batas " + c.pass + " · rujukan: " + c.modul));
    root.appendChild(h("div", { class: "btns" }, h("a", { class: "btn primary", href: "#/mulai?" + qstr({ c: cid, p: "sim" }) }, "Simulasi penuh " + c.name), h("a", { class: "btn", href: "#/mulai?" + qstr({ c: cid, p: "lemah" }) }, "Latihan adaptif (fokus yang lemah)")));
    T.topics.filter(function (t) { return t.comp === cid; }).forEach(function (t) {
      var tm = QE.topicMastery(S, t.id); var card = h("section", { class: "card" });
      card.appendChild(h("div", { class: "row" }, h("h2", { class: "grow" }, t.icon + " " + t.name), chip(QE.level(cid, tm)), h("a", { class: "btn small primary", href: "#/mulai?" + qstr({ t: t.id }) }, "Uji topik ini")));
      card.appendChild(bar(tm, c.color));
      T.subs.filter(function (s) { return s.topic === t.id; }).forEach(function (s) {
        var m = QE.subMastery(S, s.id); var st = S.stats[s.id]; var total = QE.poolSize(s.id);
        card.appendChild(h("div", { class: "row sub" }, h("div", { class: "grow" }, h("b", null, s.name), h("div", { class: "muted" }, s.ref + " · " + (total === Infinity ? "soal tak terbatas" : (QE.BY_SUB[s.id] || []).length + " soal") + (st ? " · " + st.n + " dijawab" : ""))), chip(QE.level(cid, m)), h("span", { class: "pct" }, pct(m)),
          h("a", { class: "btn small", href: "#/belajar/" + s.id }, "Konsep"), h("a", { class: "btn small primary", href: "#/mulai?" + qstr({ s: s.id }) }, "Latih")));
      });
      root.appendChild(card);
    });
    return root;
  }

  /* ---------- SETUP KUIS ---------- */
  function resolveScope(q) {
    var cid, subs, label, scope;
    if (q.s && QE.subById[q.s]) { var s = QE.subById[q.s]; cid = s.comp; subs = [s.id]; label = s.name; scope = "sub:" + s.id; }
    else if (q.t && QE.topicById[q.t]) { var t = QE.topicById[q.t]; cid = t.comp; subs = T.subs.filter(function (x) { return x.topic === t.id; }).map(function (x) { return x.id; }); label = "Topik " + t.name; scope = "topic:" + t.id; }
    else if (q.c && QE.compById[q.c]) { cid = q.c; subs = T.subs.filter(function (x) { return x.comp === cid; }).map(function (x) { return x.id; }); label = q.p === "sim" ? "Simulasi penuh" : q.p === "diag" ? "Diagnostik" : q.p === "lemah" ? "Latihan adaptif" : "Campuran"; scope = "comp:" + cid; }
    else return null;
    return { cid: cid, subs: subs, label: label, scope: scope };
  }
  function setupView(q) {
    var r = resolveScope(q); if (!r) return notFound();
    var c = QE.compById[r.cid]; var sim = q.p === "sim", diag = q.p === "diag", lemah = q.p === "lemah";
    var cap = QE.capacity(r.subs); var def = sim ? c.n : diag ? 15 : r.subs.length === 1 ? 10 : 20; var choices = sim ? [Math.min(c.n, cap)] : [5, 10, 15, 20, 30].filter(function (x) { return x <= cap; }); if (!choices.length) choices = [cap]; if (choices.indexOf(def) < 0) def = choices[choices.length - 1]; if (sim) def = choices[0];
    var nSel = h("select", { id: "n" }, choices.map(function (n) { return h("option", { value: n, selected: n === def }, n + " soal"); }));
    var mode = { latihan: h("input", { type: "radio", name: "mode", value: "latihan", checked: !sim }), ujian: h("input", { type: "radio", name: "mode", value: "ujian", checked: sim }) };
    var timed = h("input", { type: "checkbox", id: "timed", checked: sim });
    var info = h("p", { class: "muted", id: "tinfo" });
    function upd() { var n = Number(nSel.value); info.textContent = "Batas waktu: " + fmtTime(n * c.perQ) + " (" + c.perQ + " detik per soal, sesuai anggaran waktu SKD)."; }
    nSel.addEventListener("change", upd); upd();
    var root = h("div", { class: "page narrow" }, h("h1", null, "Mulai kuis"),
      h("div", { class: "card" }, h("div", { class: "row" }, h("b", { class: "grow" }, c.name + " · " + r.label), h("span", { class: "muted" }, r.subs.length + " subtopik")),
        h("label", null, "Jumlah soal", nSel),
        h("fieldset", null, h("legend", null, "Mode"), h("label", { class: "inline" }, mode.latihan, " Latihan: umpan balik dan pembahasan langsung setelah menjawab"), h("label", { class: "inline" }, mode.ujian, " Ujian: tanpa umpan balik, bisa kembali ke soal sebelumnya, evaluasi di akhir")),
        h("label", { class: "inline" }, timed, " Aktifkan pewaktu"), info,
        h("div", { class: "btns" }, h("button", { class: "btn primary", onclick: function () {
          var n = Number(nSel.value); var qm = mode.ujian.checked ? "ujian" : "latihan";
          var ses = QE.newSession({ comp: r.cid, subs: r.subs, n: n, mode: lemah ? "lemah" : "normal", scope: r.scope, label: r.label }, S); ses.mode = qm; ses.timed = timed.checked; ses.limit = timed.checked ? n * c.perQ : 0;
          S.inprogress = ses; persist(); go("#/kuis");
        } }, "Mulai"), h("a", { class: "btn", href: "#/k/" + r.cid }, "Batal"))));
    return root;
  }

  /* ---------- KUIS ---------- */
  function currentTick(ses) { var now = Date.now(); var d = (now - (ses._last || now)) / 1000; ses._last = now; if (d > 5) d = 1; return d; }
  function quizView() {
    var ses = S.inprogress; if (!ses) { go("#/"); return h("div"); }
    var c = QE.compById[ses.comp]; var root = h("div", { class: "page quiz" }); var optsBox, fb, nav, pal, head, qcard; ses._last = Date.now();
    var timerEl = h("span", { class: "timer" });
    function tick() { var d = currentTick(ses); ses.elapsed += d; ses.items[ses.idx].t = (ses.items[ses.idx].t || 0) + d; if (ses.limit) { var left = ses.limit - ses.elapsed; timerEl.textContent = "⏱ " + fmtTime(left); timerEl.classList.toggle("warn", left < 60); if (left <= 0) { finishQuiz(true); } } else timerEl.textContent = "⏱ " + fmtTime(ses.elapsed); }
    function paint() {
      var it = ses.items[ses.idx]; var q = QE.materialize(it.id, it.ord); var locked = ses.mode === "latihan" && it.ch !== null; var sub = QE.subById[q.sub];
      head = h("div", { class: "qhead" }, h("span", { class: "qno" }, "Soal " + (ses.idx + 1) + " / " + ses.n), h("span", { class: "chip" }, sub.name), timerEl, h("button", { class: "btn small ghost", onclick: function () { it.flag = !it.flag; persist(); paint(); } }, it.flag ? "⚑ Ditandai" : "⚐ Tandai"));
      var prog = h("div", { class: "bar thin" }, h("span", { style: "width:" + Math.round((ses.idx + 1) / ses.n * 100) + "%;background:" + c.color }));
      qcard = h("div", { class: "card qcard" }, h("div", { class: "qtext", html: fmt(q.q).replace(/\n/g, "<br>") }), q.qh ? h("div", { class: "qextra", html: q.qh }) : null);
      var letters = "ABCDE";
      optsBox = h("div", { class: "opts" + (q.html ? " figopts" : "") }, q.opts.map(function (o, i) {
        var cls = "opt"; if (it.ch === i) cls += " sel";
        if (locked) { if (q.sc) cls += " s" + q.sc[i]; else if (i === q.a) cls += " right"; else if (it.ch === i) cls += " wrong"; }
        var content = q.html ? h("span", { class: "otext", html: o }) : h("span", { class: "otext", html: fmt(o) });
        return h("button", { class: cls, disabled: locked, "aria-pressed": it.ch === i ? "true" : "false", onclick: function () { choose(i); } }, h("span", { class: "letter" }, letters[i]), content, locked && q.sc ? h("span", { class: "sbadge" }, q.sc[i]) : null);
      }));
      fb = h("div", { class: "fb" });
      if (locked) fb.appendChild(feedback(q, it));
      nav = h("div", { class: "btns navb" });
      if (ses.mode === "ujian") nav.appendChild(h("button", { class: "btn", disabled: ses.idx === 0, onclick: function () { move(-1); } }, "← Sebelumnya"));
      var last = ses.idx === ses.n - 1;
      if (ses.mode === "latihan" && it.ch === null) nav.appendChild(h("button", { class: "btn ghost", onclick: function () { move(1); } }, last ? "Lewati dan selesai" : "Lewati"));
      else nav.appendChild(h("button", { class: "btn primary", onclick: function () { last ? finishQuiz(false) : move(1); } }, last ? "Selesai dan lihat evaluasi" : "Lanjut →"));
      if (ses.mode === "ujian" && !last) nav.appendChild(h("button", { class: "btn ghost", onclick: function () { finishQuiz(false); } }, "Selesaikan sekarang"));
      pal = ses.mode === "ujian" ? h("div", { class: "palette" }, ses.items.map(function (x, i) { return h("button", { class: "pn" + (i === ses.idx ? " cur" : "") + (x.ch !== null ? " done" : "") + (x.flag ? " flag" : ""), onclick: function () { ses.idx = i; persist(); paint(); } }, i + 1); })) : null;
      root.replaceChildren.apply(root, [head, prog, qcard, optsBox, fb, nav, pal].filter(Boolean));
    }
    function feedback(q, it) {
      var box = h("div", { class: "card feedback" });
      if (q.sc) {
        var s = q.sc[it.ch]; box.appendChild(h("div", { class: "banner s" + s }, "Skor opsi Anda: " + s + " dari 5" + (s === 5 ? " · jawaban terbaik" : " · jawaban terbaik adalah opsi " + "ABCDE"[q.best])));
      } else { var ok = it.ch === q.a; box.appendChild(h("div", { class: "banner " + (ok ? "ok" : "bad") }, ok ? "Benar" : "Belum tepat · jawaban yang benar: " + "ABCDE"[q.a])); }
      box.appendChild(h("div", { class: "expl" }, h("b", null, q.sc ? "Pembahasan: " : "Proses: "), h("span", { html: fmt(q.e) })));
      if (q.h) box.appendChild(h("div", { class: "expl instan" }, h("b", null, "Jalan instan: "), h("span", { html: fmt(q.h) })));
      return box;
    }
    function choose(i) { var it = ses.items[ses.idx]; if (ses.mode === "latihan" && it.ch !== null) return; it.ch = (ses.mode === "ujian" && it.ch === i) ? null : i; persist(); paint(); }
    function move(d) { var n = ses.idx + d; if (n < 0 || n >= ses.n) return; ses.idx = n; persist(); paint(); }
    function finishQuiz(auto) {
      var unanswered = ses.items.filter(function (x) { return x.ch === null; }).length;
      if (!auto && unanswered && !window.confirm(unanswered + " soal belum dijawab. Selesaikan sekarang? (Tidak ada pengurangan nilai, tetapi soal kosong bernilai 0.)")) return;
      stopTimer(); document.removeEventListener("keydown", onKey); var rec = QE.finish(S, ses); persist(); go("#/hasil/" + rec.id);
    }
    function onKey(e) {
      if (!document.getElementById("main").contains(root) || /INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ""))) return;
      var it = ses.items[ses.idx]; var k = e.key.toUpperCase(); var idx = "ABCDE".indexOf(k); if (idx < 0 && /^[1-5]$/.test(k)) idx = Number(k) - 1;
      var q = QE.materialize(it.id, it.ord);
      if (idx >= 0 && idx < q.opts.length) { choose(idx); e.preventDefault(); }
      else if (e.key === "Enter" || e.key === "ArrowRight") { if (ses.mode === "latihan" && it.ch === null) return; ses.idx === ses.n - 1 ? finishQuiz(false) : move(1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" && ses.mode === "ujian") { move(-1); e.preventDefault(); }
    }
    paint(); tick(); timerHandle = setInterval(function () { tick(); persist(); }, 1000);
    document.addEventListener("keydown", onKey);
    var obs = new MutationObserver(function () { if (!document.body.contains(root)) { document.removeEventListener("keydown", onKey); obs.disconnect(); } }); obs.observe(main, { childList: true });
    return root;
  }

  /* ---------- HASIL ---------- */
  function resultView(id) {
    var rec = S.attempts.filter(function (a) { return a.id === id; })[0]; if (!rec) return notFound();
    var ses = QE.sessionFromRecord(rec), ev = QE.evaluate(ses), c = ev.comp; var root = h("div", { class: "page" });
    var tkp = c.id === "tkp"; var headline = tkp ? ev.tot.sum + " / " + ev.tot.n * 5 : ev.tot.ok + " / " + ev.tot.n;
    var passEq = tkp ? c.pass / 45 / 5 : c.pass / c.max;
    root.appendChild(h("div", { class: "hero small" }, h("div", { class: "muted" }, c.name + " · " + (rec.label || "Campuran") + " · " + fmtDate(rec.ts)), h("div", { class: "bigscore" }, headline), h("div", null, tkp ? "rata-rata " + (ev.tot.sum / ev.tot.n).toFixed(2).replace(".", ",") + " per soal (ambang batas komponen ≈ 3,69)" : pct(ev.overall) + " benar"),
      h("div", { class: "muted" }, "Waktu " + fmtTime(rec.dur) + " · rata-rata " + Math.round(ev.avgTime) + " detik per soal (target " + c.perQ + ")")));
    var cmp = ev.overall >= passEq ? "di atas" : "di bawah"; var estCard = h("section", { class: "card" }, h("h2", null, "Perkiraan capaian"),
      h("p", null, "Jika pola hasil ini bertahan pada ", h("b", null, c.n + " soal " + c.name), ", perkiraan skor Anda ", h("b", null, String(ev.est)), " dari " + c.max + " (ambang batas " + c.pass + "). Anda berada ", h("b", null, cmp), " ambang batas pada sesi ini."), h("p", { class: "muted" }, "Ini hanya perkiraan dari satu sesi dengan jumlah soal terbatas; gunakan simulasi penuh untuk gambaran yang lebih akurat."));
    root.appendChild(estCard);
    var scopeKind = rec.scope.split(":")[0]; if (scopeKind === "topic" || scopeKind === "sub") { var v = QE.topicVerdict(ev); root.appendChild(h("section", { class: "card verdict" }, h("h2", null, "Status materi"), h("span", { class: "chip big " + v.cls }, v.label))); }
    var per = h("section", { class: "card" }, h("h2", null, "Evaluasi per subtopik"));
    ev.per.forEach(function (s) { var sub = QE.subById[s.sub]; per.appendChild(h("div", { class: "row evrow" }, h("div", { class: "grow" }, h("b", null, sub.name), bar(s.acc, c.color)), h("span", { class: "pct" }, tkp ? (s.sum / s.n).toFixed(1).replace(".", ",") + " / 5" : s.ok + "/" + s.n), chip(s.level))); });
    root.appendChild(per);
    if (ev.insights.length) root.appendChild(h("section", { class: "card" }, h("h2", null, "Catatan pola"), h("ul", null, ev.insights.map(function (t) { return h("li", null, t); }))));
    var weak = ev.per.filter(function (s) { return s.level.id === "prioritas" || s.level.id === "latih"; }).slice(0, 4);
    var rec2 = h("section", { class: "card" }, h("h2", null, "Rekomendasi perbaikan"));
    if (!weak.length) rec2.appendChild(h("p", null, "Semua subtopik pada sesi ini sudah kuat. Lanjutkan ke topik berikutnya atau coba simulasi penuh."));
    weak.forEach(function (s) {
      var sub = QE.subById[s.sub]; rec2.appendChild(h("div", { class: "rec" }, h("div", { class: "row" }, h("b", { class: "grow" }, sub.name), chip(s.level)), h("div", { class: "muted" }, "Baca ulang: " + sub.ref), h("ul", null, sub.tips.map(function (t) { return h("li", null, t); })),
        h("div", { class: "btns" }, h("a", { class: "btn small", href: "#/belajar/" + sub.id }, "Buka ringkasan"), h("a", { class: "btn small primary", href: "#/mulai?" + qstr({ s: sub.id }) }, "Latih subtopik ini"))));
    });
    root.appendChild(rec2);
    var wrongIds = rec.items.filter(function (it) { return !it.ok; }).map(function (it) { return it.id; });
    var acts = h("div", { class: "btns" });
    if (wrongIds.length) acts.appendChild(h("button", { class: "btn primary", onclick: function () { var ns = QE.newSession({ comp: rec.comp, subs: [], n: wrongIds.length, mode: "normal", scope: rec.scope, label: "Ulangi soal yang belum tepat" }, S, wrongIds); ns.mode = "latihan"; S.inprogress = ns; persist(); go("#/kuis"); } }, (tkp ? "Ulangi soal yang belum bernilai 5 (" : "Ulangi soal yang salah (") + wrongIds.length + ")"));
    acts.appendChild(h("a", { class: "btn", href: "#/k/" + rec.comp }, "Pilih topik lain")); acts.appendChild(h("a", { class: "btn", href: "#/riwayat" }, "Riwayat"));
    root.appendChild(acts);
    var rv = h("section", { class: "card" }, h("div", { class: "row" }, h("h2", { class: "grow" }, "Tinjau jawaban"), h("label", { class: "inline" }, h("input", { type: "checkbox", id: "onlywrong", onchange: function () { rv.classList.toggle("onlywrong", this.checked); } }), " Hanya yang belum tepat")));
    rec.items.forEach(function (it, i) {
      var q = QE.materialize(it.id, it.ord); if (!q) return; var good = tkp ? it.sc === 5 : !!it.ok; var chosen = it.ch;
      var item = h("div", { class: "rv " + (good ? "ok" : "bad") }, h("div", { class: "row" }, h("b", null, "Soal " + (i + 1)), h("span", { class: "chip" }, QE.subById[q.sub].name), h("span", { class: "grow" }), h("span", { class: "chip " + (good ? "lv-kuat" : "lv-prior") }, tkp ? (chosen === null ? "tidak dijawab" : "skor " + it.sc) : (chosen === null ? "tidak dijawab" : good ? "benar" : "salah"))),
        h("div", { class: "qtext", html: fmt(q.q) }), q.qh ? h("div", { class: "qextra", html: q.qh }) : null,
        h("div", { class: "opts review" + (q.html ? " figopts" : "") }, q.opts.map(function (o, k) { var cls = "opt"; if (tkp) cls += " s" + q.sc[k]; else if (k === q.a) cls += " right"; if (chosen === k) cls += " sel" + (!tkp && k !== q.a ? " wrong" : ""); return h("div", { class: cls }, h("span", { class: "letter" }, "ABCDE"[k]), h("span", { class: "otext", html: q.html ? o : fmt(o) }), tkp ? h("span", { class: "sbadge" }, q.sc[k]) : null); })),
        h("div", { class: "expl" }, h("b", null, tkp ? "Pembahasan: " : "Proses: "), h("span", { html: fmt(q.e) })), q.h ? h("div", { class: "expl instan" }, h("b", null, "Jalan instan: "), h("span", { html: fmt(q.h) })) : null);
      item.dataset.good = good ? "1" : "0"; rv.appendChild(item);
    });
    root.appendChild(rv); return root;
  }

  /* ---------- RIWAYAT ---------- */
  function historyView() {
    var root = h("div", { class: "page" }, h("h1", null, "Riwayat kuis"));
    if (!S.attempts.length) root.appendChild(h("p", { class: "muted" }, "Belum ada riwayat. Kerjakan kuis pertama Anda dari beranda."));
    else {
      T.comps.forEach(function (c) {
        var list = S.attempts.filter(function (a) { return a.comp === c.id; }).slice(0, 20).reverse(); if (!list.length) return;
        var w = 300, hh = 60, pts = list.map(function (a, i) { return [list.length === 1 ? w / 2 : i * (w - 10) / (list.length - 1) + 5, hh - 6 - a.acc * (hh - 12)]; });
        var poly = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
        var svgHtml = "<svg viewBox=\"0 0 " + w + " " + hh + "\" width=\"" + w + "\" height=\"" + hh + "\" role=\"img\" aria-label=\"Tren akurasi " + c.name + "\"><polyline points=\"" + poly + "\" fill=\"none\" stroke=\"" + c.color + "\" stroke-width=\"2.5\"/>" + pts.map(function (p) { return "<circle cx=\"" + p[0].toFixed(1) + "\" cy=\"" + p[1].toFixed(1) + "\" r=\"3.5\" fill=\"" + c.color + "\"/>"; }).join("") + "</svg>";
        root.appendChild(h("section", { class: "card" }, h("div", { class: "row" }, h("h2", { class: "grow", style: "color:" + c.color }, c.name), h("span", { class: "muted" }, "tren akurasi " + list.length + " kuis terakhir")), h("div", { html: svgHtml }), S.attempts.filter(function (a) { return a.comp === c.id; }).slice(0, 15).map(attemptRow)));
      });
      root.appendChild(h("div", { class: "btns" }, h("button", { class: "btn danger", onclick: function () { if (window.confirm("Hapus seluruh riwayat dan statistik penguasaan?")) { S = QE.emptyState(); applyTheme(); persist(); route(); } } }, "Hapus semua data")));
    }
    return root;
  }

  /* ---------- BELAJAR ---------- */
  function studyView(sid) {
    var s = QE.subById[sid]; if (!s) return notFound(); var c = QE.compById[s.comp], t = QE.topicById[s.topic]; var m = QE.subMastery(S, sid);
    var root = h("div", { class: "page narrow" }, h("div", { class: "muted" }, c.name + " · " + t.name), h("h1", null, s.name), h("div", { class: "row" }, chip(QE.level(c.id, m)), h("span", { class: "muted" }, "Penguasaan: " + pct(m) + " · rujukan modul: " + s.ref)));
    root.appendChild(h("section", { class: "card" }, h("h2", null, "Konsep kunci"), h("ul", { class: "tips" }, s.tips.map(function (x) { return h("li", null, x); }))));
    var ids = (QE.BY_SUB[sid] || []).slice(); var ex = h("section", { class: "card" }, h("h2", null, "Contoh soal"));
    var picks = ids.sort(function () { return Math.random() - 0.5; }).slice(0, 2); if (!picks.length && QE.genNames(sid).length) picks = ["g|" + sid + "|" + QE.genNames(sid)[0] + "|" + Math.floor(Math.random() * 99999)];
    picks.forEach(function (id) { var q = QE.materialize(id); var det = h("details", null, h("summary", null, "Lihat pembahasan"), h("div", { class: "expl" }, q.sc ? "Skor opsi: " + q.opts.map(function (o, i) { return "ABCDE"[i] + "=" + q.sc[i]; }).join(" · ") : "Jawaban: " + "ABCDE"[q.a], h("br"), h("span", { html: fmt(q.e) }), q.h ? h("div", { class: "instan" }, h("b", null, "Jalan instan: "), h("span", { html: fmt(q.h) })) : null));
      ex.appendChild(h("div", { class: "ex" }, h("div", { class: "qtext", html: fmt(q.q) }), q.qh ? h("div", { class: "qextra", html: q.qh }) : null, h("ol", { type: "A", class: q.html ? "figlist" : "" }, q.opts.map(function (o) { return h("li", { html: q.html ? o : fmt(o) }); })), det)); });
    root.appendChild(ex);
    root.appendChild(h("div", { class: "btns" }, h("a", { class: "btn primary", href: "#/mulai?" + qstr({ s: sid }) }, "Mulai latihan subtopik ini"), h("a", { class: "btn", href: "#/k/" + c.id }, "Kembali ke " + c.name)));
    return root;
  }

  /* ---------- PENGATURAN ---------- */
  function settingsView() {
    var root = h("div", { class: "page narrow" }, h("h1", null, "Pengaturan dan data"));
    var theme = h("select", { onchange: function () { S.settings.theme = this.value; applyTheme(); persist(); } }, [["auto", "Ikuti perangkat"], ["light", "Terang"], ["dark", "Gelap"]].map(function (o) { return h("option", { value: o[0], selected: (S.settings.theme || "auto") === o[0] }, o[1]); }));
    root.appendChild(h("section", { class: "card" }, h("h2", null, "Tampilan"), h("label", null, "Tema", theme)));
    var file = h("input", { type: "file", accept: "application/json", onchange: function () {
      var f = this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { try { var d = QE.validateImport(JSON.parse(rd.result)); if (!d) throw new Error("format"); if (window.confirm("Impor akan menimpa data di perangkat ini. Lanjutkan?")) { S = d; applyTheme(); persist(); window.alert("Impor berhasil."); route(); } } catch (e) { window.alert("Berkas tidak valid. Gunakan berkas hasil ekspor dari platform ini."); } }; rd.readAsText(f);
    } });
    root.appendChild(h("section", { class: "card" }, h("h2", null, "Cadangan progres"), h("p", { class: "muted" }, "Progres tersimpan di browser perangkat ini (localStorage). Ekspor secara berkala, atau untuk memindahkannya ke perangkat lain."),
      h("div", { class: "btns" }, h("button", { class: "btn primary", onclick: function () { var blob = new Blob([JSON.stringify(S)], { type: "application/json" }); var a = h("a", { href: URL.createObjectURL(blob), download: "cpns-quiz-progres-" + new Date().toISOString().slice(0, 10) + ".json" }); document.body.appendChild(a); a.click(); a.remove(); } }, "Ekspor progres (JSON)")), h("label", null, "Impor progres", file)));
    var stat = Object.keys(QE.BANK).reduce(function (o, id) { var c = QE.BANK[id].comp; o[c] = (o[c] || 0) + 1; return o; }, {});
    root.appendChild(h("section", { class: "card" }, h("h2", null, "Tentang bank soal"), h("p", null, "Soal statis: TWK " + stat.twk + ", TIU " + stat.tiu + ", TKP " + stat.tkp + ". Soal numerik, deret, perbandingan, soal cerita, dan figural TIU dibuat otomatis dengan jawaban dihitung program, sehingga setiap kuis berisi soal baru."), h("p", { class: "muted" }, "Soal latihan disusun mengikuti materi pada Keputusan MenPANRB Nomor 674 Tahun 2026 dan bukan soal resmi. Skor opsi TKP merupakan penilaian penyusun.")));
    return root;
  }
  function notFound() { return h("div", { class: "page narrow" }, h("h1", null, "Halaman tidak ditemukan"), h("a", { class: "btn", href: "#/" }, "Ke beranda")); }

  /* ---------- ROUTER ---------- */
  function route() {
    var hash = location.hash.replace(/^#/, "") || "/"; var qi = hash.indexOf("?"); var path = qi >= 0 ? hash.slice(0, qi) : hash; var query = parseQuery(qi >= 0 ? hash.slice(qi + 1) : ""); var seg = path.split("/").filter(Boolean);
    var node; stopTimer();
    if (!seg.length) node = homeView();
    else if (seg[0] === "k") node = compView(seg[1]);
    else if (seg[0] === "mulai") node = setupView(query);
    else if (seg[0] === "kuis") node = quizView();
    else if (seg[0] === "hasil") node = resultView(seg[1]);
    else if (seg[0] === "riwayat") node = historyView();
    else if (seg[0] === "belajar") node = studyView(seg[1]);
    else if (seg[0] === "pengaturan") node = settingsView();
    else node = notFound();
    render(node);
  }
  applyTheme(); window.addEventListener("hashchange", route); window.addEventListener("beforeunload", function () { if (S.inprogress) persist(); }); route();
})();
