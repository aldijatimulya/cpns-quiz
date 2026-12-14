/* Mesin kuis: bank soal, pemilihan soal, penilaian, statistik penguasaan, evaluasi. Tanpa dependensi DOM. */
(function (root) {
  "use strict";
  var T = root.TAXO, GEN = root.TIUGEN || null;
  var subById = {}, topicById = {}, compById = {};
  T.comps.forEach(function (c) { compById[c.id] = c; });
  T.topics.forEach(function (t) { topicById[t.id] = t; });
  T.subs.forEach(function (s) { subById[s.id] = s; s.comp = topicById[s.topic].comp; });

  /* ---------- rng ---------- */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(rng, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var rnd = function () { return Math.random(); };
  function newSeed() { return Math.floor(Math.random() * 2147483647); }

  /* ---------- bank statis ---------- */
  var KQ = ["P > Q", "P < Q", "P = Q", "Hubungan P dan Q tidak dapat ditentukan"];
  var BANK = {}, BY_SUB = {};
  function addStatic(prefix, rows, kind) {
    rows.forEach(function (r, i) {
      var id = prefix + "-" + String(i + 1).padStart(4, "0"); var sub = r[0]; var s = subById[sub];
      if (!s) { if (typeof console !== "undefined") console.warn("Subtopik tidak dikenal:", sub, id); return; }
      var q;
      if (kind === "tkp") q = { id: id, sub: sub, comp: "tkp", q: r[1], opts: r[2].map(function (o) { return o[0]; }), sc: r[2].map(function (o) { return o[1]; }), e: r[3], h: "" };
      else {
        var fixed = sub === "kuan-dua"; var opts = [r[2]].concat(r[3]); var a = 0;
        if (fixed) { opts = KQ.slice(); a = KQ.indexOf(r[2]); if (a < 0) { opts = [r[2]].concat(r[3]); a = 0; fixed = false; } }
        q = { id: id, sub: sub, comp: s.comp, q: r[1], opts: opts, a: a, e: r[4], h: r[5] || "", qh: r[6] || "", fixed: fixed };
      }
      BANK[id] = q; (BY_SUB[sub] = BY_SUB[sub] || []).push(id);
    });
  }
  if (root.BANK_TWK) addStatic("twk", root.BANK_TWK, "obj");
  if (root.BANK_TIU) addStatic("tiu", root.BANK_TIU, "obj");
  if (root.BANK_TKP) addStatic("tkp", root.BANK_TKP, "tkp");

  function genNames(sub) { return GEN ? GEN.names(sub) : []; }
  function capacity(subs) { var tot = 0; for (var i = 0; i < subs.length; i++) { if (genNames(subs[i]).length) return Infinity; tot += (BY_SUB[subs[i]] || []).length; } return tot; }
  function poolSize(sub) { return (BY_SUB[sub] || []).length + (genNames(sub).length ? Infinity : 0); }

  /* ---------- materialisasi soal ---------- */
  // Mengembalikan soal siap tampil. ord = permutasi indeks asli ("20134"); bila kosong dibuat acak.
  function materialize(id, ord) {
    var base;
    if (id.charAt(0) === "g" && id.charAt(1) === "|") {
      var p = id.split("|"); var g = GEN && GEN.generate(p[1], Number(p[3]), p[2]); if (!g) return null;
      var s0 = subById[p[1]];
      base = { id: id, sub: p[1], comp: s0.comp, q: g.q, qh: g.qh || "", opts: g.o, a: g.a, e: g.e, h: g.h, fixed: true, html: !!g.html, gen: true };
    } else base = BANK[id];
    if (!base) return null;
    var n = base.opts.length, order;
    if (base.fixed) order = base.opts.map(function (_, i) { return i; });
    else if (ord) order = ord.split("").map(Number);
    else { var seed = newSeed(); order = shuffle(mulberry32(seed), base.opts.map(function (_, i) { return i; })); }
    var q = { id: id, sub: base.sub, comp: base.comp, q: base.q, qh: base.qh || "", html: !!base.html, e: base.e, h: base.h, gen: !!base.gen, ord: order.join(""),
      opts: order.map(function (i) { return base.opts[i]; }) };
    if (base.sc) { q.sc = order.map(function (i) { return base.sc[i]; }); q.best = q.sc.indexOf(5); }
    else q.a = order.indexOf(base.a);
    return q;
  }

  /* ---------- statistik ---------- */
  function emptyState() { return { v: 1, stats: {}, qstat: {}, attempts: [], inprogress: null, settings: { theme: "auto" } }; }
  function mastery(stat) {
    if (!stat || !stat.recent || !stat.recent.length) return null;
    var w = 1, sum = 0, tw = 0; for (var i = stat.recent.length - 1; i >= 0; i--) { sum += stat.recent[i] * w; tw += w; w *= 0.93; } return sum / tw;
  }
  function level(compId, m) {
    if (m === null || m === undefined) return { id: "none", label: "Belum dicoba", cls: "lv-none" };
    var th = compId === "tkp" ? [0.84, 0.74, 0.6] : [0.85, 0.7, 0.5];
    if (m >= th[0]) return { id: "kuat", label: "Kuat", cls: "lv-kuat" };
    if (m >= th[1]) return { id: "cukup", label: "Cukup baik", cls: "lv-cukup" };
    if (m >= th[2]) return { id: "latih", label: "Perlu latihan", cls: "lv-latih" };
    return { id: "prioritas", label: "Prioritas perbaikan", cls: "lv-prior" };
  }
  function subMastery(state, sub) { return mastery(state.stats[sub]); }
  function topicMastery(state, topicId) {
    var subs = T.subs.filter(function (s) { return s.topic === topicId; }); var vals = subs.map(function (s) { return subMastery(state, s.id); }).filter(function (v) { return v !== null; });
    return vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
  }
  function compReadiness(state, compId) {
    var subs = T.subs.filter(function (s) { return s.comp === compId; }); var vals = subs.map(function (s) { return subMastery(state, s.id); }).filter(function (v) { return v !== null; });
    return { value: vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null, covered: vals.length, total: subs.length };
  }
  function weakest(state, compId, k) {
    return T.subs.filter(function (s) { return (!compId || s.comp === compId) && subMastery(state, s.id) !== null; }).map(function (s) { return { sub: s, m: subMastery(state, s.id) }; }).sort(function (a, b) { return a.m - b.m; }).slice(0, k || 3);
  }

  /* ---------- pemilihan soal ---------- */
  function allocate(n, weights) {
    var tot = weights.reduce(function (a, b) { return a + b; }, 0); var raw = weights.map(function (w) { return n * w / tot; }); var q = raw.map(Math.floor); var used = q.reduce(function (a, b) { return a + b; }, 0);
    var order = raw.map(function (x, i) { return [x - Math.floor(x), i]; }).sort(function (a, b) { return b[0] - a[0]; }); for (var i = 0; used < n; i++, used++) q[order[i % order.length][1]]++; return q;
  }
  function pickQuestions(cfg, state) {
    var subs = cfg.subs.slice(), n = cfg.n; var rng = Math.random;
    var weights = subs.map(function (s) { var m = subMastery(state, s); return cfg.mode === "lemah" ? 1 + 2.5 * (1 - (m === null ? 0.5 : m)) : 1; });
    var quota = allocate(n, weights); var picked = [];
    subs.forEach(function (sub, si) {
      var k = quota[si]; if (!k) return; var stat = BY_SUB[sub] || []; var hasGen = genNames(sub).length > 0;
      var ranked = shuffle(rng, stat).sort(function (a, b) {
        var qa = state.qstat[a], qb = state.qstat[b]; var ra = !qa ? 0 : (qa.ok < qa.n ? 1 : 2), rb = !qb ? 0 : (qb.ok < qb.n ? 1 : 2);
        if (cfg.mode === "lemah") { var o = { 1: 0, 0: 1, 2: 2 }; ra = o[ra]; rb = o[rb]; }
        if (ra !== rb) return ra - rb; return ((qa && qa.last) || 0) - ((qb && qb.last) || 0);
      });
      var kStatic = hasGen ? Math.min(ranked.length, Math.ceil(k / 2)) : Math.min(ranked.length, k);
      var chosen = ranked.slice(0, kStatic);
      var rest = k - chosen.length; var i;
      if (hasGen) { var names = genNames(sub); for (i = 0; i < rest; i++) chosen.push("g|" + sub + "|" + names[Math.floor(rng() * names.length)] + "|" + newSeed()); }
      picked = picked.concat(chosen);
    });
    if (picked.length < n) { // lengkapi dari soal statis yang belum terpakai pada subtopik terpilih
      var used = {}; picked.forEach(function (id) { used[id] = 1; });
      var left = []; subs.forEach(function (sub) { (BY_SUB[sub] || []).forEach(function (id) { if (!used[id]) left.push(id); }); });
      picked = picked.concat(shuffle(rng, left).slice(0, n - picked.length));
    }
    return shuffle(rng, picked);
  }

  /* ---------- sesi ---------- */
  function newSession(cfg, state, idsOverride) {
    var ids = idsOverride || pickQuestions(cfg, state);
    var items = ids.map(function (id) { var q = materialize(id); return { id: id, sub: q.sub, ord: q.ord, ch: null, t: 0, flag: false }; });
    return { id: "a" + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36), ts: Date.now(), comp: cfg.comp, scope: cfg.scope || "", scopeLabel: cfg.label || "", mode: cfg.mode, timed: !!cfg.timed, limit: cfg.limit || 0, n: items.length, items: items, idx: 0, elapsed: 0 };
  }
  function scoreItem(session, it) {
    var q = materialize(it.id, it.ord); if (!q || it.ch === null) return { ok: 0, sc: null, answered: false };
    if (q.sc) return { ok: q.sc[it.ch] === 5 ? 1 : 0, sc: q.sc[it.ch], answered: true };
    return { ok: it.ch === q.a ? 1 : 0, sc: null, answered: true };
  }

  /* ---------- evaluasi ---------- */
  function evaluate(session) {
    var comp = compById[session.comp]; var per = {}; var tot = { n: 0, ok: 0, ans: 0, sum: 0, time: 0 };
    var dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 }; var wrong = []; var slowWrong = 0, fastWrong = 0, wrongN = 0;
    session.items.forEach(function (it) {
      var r = scoreItem(session, it); var s = per[it.sub] = per[it.sub] || { sub: it.sub, n: 0, ok: 0, ans: 0, sum: 0, time: 0, val: 0 };
      s.n++; tot.n++; s.time += it.t || 0; tot.time += it.t || 0;
      if (r.answered) { s.ans++; tot.ans++; }
      if (comp.id === "tkp") { var sc = r.answered ? r.sc : 0; s.sum += sc; tot.sum += sc; dist[sc]++; s.val += sc / 5; if (!r.ok) wrong.push(it); }
      else { s.ok += r.ok; tot.ok += r.ok; s.val += r.ok; if (!r.ok) { wrong.push(it); wrongN++; var tgt = comp.perQ; if ((it.t || 0) < tgt * 0.4) fastWrong++; if ((it.t || 0) > tgt * 1.5) slowWrong++; } }
    });
    var list = Object.keys(per).map(function (k) { var s = per[k]; s.acc = s.val / s.n; s.level = level(comp.id, s.acc); return s; }).sort(function (a, b) { return a.acc - b.acc; });
    var overall = tot.n ? (comp.id === "tkp" ? tot.sum / (tot.n * 5) : tot.ok / tot.n) : 0;
    var est = comp.id === "tkp" ? Math.round(tot.sum / tot.n * 45) : Math.round(tot.ok / tot.n * comp.max / 5) * 5;
    var insights = [];
    if (comp.id === "tkp") {
      var share = function (k) { return tot.n ? dist[k] / tot.n : 0; };
      if (share(3) >= 0.25) insights.push("Banyak jawaban bernilai 3 (pasif/netral). Biasakan memilih opsi yang proaktif dan menawarkan solusi sesuai prosedur.");
      if (share(4) >= 0.35) insights.push("Banyak jawaban bernilai 4: tindakan Anda sudah benar tetapi kurang lengkap. Tambahkan komunikasi, tindak lanjut, atau pencegahan (rumus PIKAT).");
      if (share(2) + share(1) >= 0.2) insights.push("Sebagian jawaban bernilai 1–2 (menghindar atau melanggar aturan). Tinjau pola jebakan pada Modul 3 Bab 2.5.");
      if (share(5) >= 0.6) insights.push("Lebih dari 60% jawaban bernilai 5. Pola penilaian Anda sudah selaras dengan nilai ASN.");
    } else {
      if (wrongN && fastWrong / wrongN >= 0.5) insights.push("Lebih dari separuh kesalahan dikerjakan sangat cepat. Kemungkinan terburu-buru atau salah baca kata kunci (kecuali/bukan/paling tepat).");
      if (wrongN && slowWrong / wrongN >= 0.4) insights.push("Banyak kesalahan terjadi pada soal yang memakan waktu lama. Konsepnya perlu dipelajari ulang, bukan sekadar berlatih lebih banyak.");
      var avg = tot.n ? tot.time / tot.n : 0; if (avg > comp.perQ * 1.3) insights.push("Rata-rata waktu " + Math.round(avg) + " detik per soal melebihi target " + comp.perQ + " detik. Latih jalan instan dan batasi waktu per soal.");
      if (tot.ans < tot.n) insights.push((tot.n - tot.ans) + " soal tidak dijawab. Tidak ada pengurangan nilai untuk jawaban salah, jadi isi semua jawaban.");
    }
    return { comp: comp, per: list, tot: tot, overall: overall, est: est, dist: dist, wrong: wrong, insights: insights, avgTime: tot.n ? tot.time / tot.n : 0 };
  }
  function topicVerdict(ev) {
    var weakSub = ev.per.filter(function (s) { return s.acc < (ev.comp.id === "tkp" ? 0.74 : 0.6); }).length;
    var th = ev.comp.id === "tkp" ? [0.84, 0.74] : [0.8, 0.65];
    if (ev.overall >= th[0] && weakSub === 0) return { id: "siap", label: "Siap lanjut ke topik berikutnya", cls: "lv-kuat" };
    if (ev.overall >= th[1]) return { id: "hampir", label: "Hampir siap: perkuat subtopik yang lemah", cls: "lv-cukup" };
    return { id: "ulang", label: "Perlu mempelajari ulang materi", cls: "lv-prior" };
  }

  /* ---------- penyimpanan ---------- */
  var KEY = "cpnsquiz.v1";
  function load(storage) { try { var raw = storage.getItem(KEY); if (!raw) return emptyState(); var d = JSON.parse(raw); if (!d || d.v !== 1) return emptyState(); d.stats = d.stats || {}; d.qstat = d.qstat || {}; d.attempts = d.attempts || []; d.settings = d.settings || { theme: "auto" }; return d; } catch (e) { return emptyState(); } }
  function save(storage, state) { try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; } }
  function finish(state, session) {
    var comp = compById[session.comp]; var rec = { id: session.id, ts: session.ts, comp: session.comp, scope: session.scope, label: session.scopeLabel, mode: session.mode, n: session.n, dur: Math.round(session.elapsed), items: session.items.map(function (it) { var r = scoreItem(session, it); return { id: it.id, sub: it.sub, ord: it.ord, ch: it.ch, ok: r.ok, sc: r.sc, t: Math.round(it.t || 0) }; }) };
    var ev = evaluate(session); rec.ok = ev.tot.ok; rec.sum = ev.tot.sum; rec.est = ev.est; rec.acc = Math.round(ev.overall * 1000) / 1000;
    rec.items.forEach(function (it) {
      var st = state.stats[it.sub] = state.stats[it.sub] || { n: 0, ok: 0, recent: [] }; var val = comp.id === "tkp" ? (it.sc === null ? 0 : it.sc / 5) : it.ok;
      st.n++; st.ok += it.ok; st.recent.push(val); if (st.recent.length > 30) st.recent.shift(); st.last = rec.ts;
      if (it.id.charAt(0) !== "g") { var q = state.qstat[it.id] = state.qstat[it.id] || { n: 0, ok: 0, last: 0 }; q.n++; q.ok += it.ok; q.last = rec.ts; }
    });
    state.attempts.unshift(rec); if (state.attempts.length > 200) state.attempts.length = 200; state.inprogress = null; return rec;
  }
  function sessionFromRecord(rec) { return { id: rec.id, ts: rec.ts, comp: rec.comp, scope: rec.scope, scopeLabel: rec.label, mode: rec.mode, n: rec.n, elapsed: rec.dur, items: rec.items.map(function (it) { return { id: it.id, sub: it.sub, ord: it.ord, ch: it.ch, t: it.t, flag: false }; }) }; }
  function validateImport(d) {
    if (!d || typeof d !== "object" || d.v !== 1 || typeof d.stats !== "object" || !Array.isArray(d.attempts)) return null;
    var s = emptyState(); Object.keys(d.stats).forEach(function (k) { if (subById[k] && d.stats[k] && Array.isArray(d.stats[k].recent)) s.stats[k] = { n: Number(d.stats[k].n) || 0, ok: Number(d.stats[k].ok) || 0, recent: d.stats[k].recent.map(Number).filter(function (x) { return isFinite(x); }).slice(-30), last: Number(d.stats[k].last) || 0 }; });
    if (d.qstat && typeof d.qstat === "object") Object.keys(d.qstat).forEach(function (k) { if (BANK[k]) s.qstat[k] = { n: Number(d.qstat[k].n) || 0, ok: Number(d.qstat[k].ok) || 0, last: Number(d.qstat[k].last) || 0 }; });
    s.attempts = d.attempts.filter(function (a) { return a && compById[a.comp] && Array.isArray(a.items); }).slice(0, 200);
    if (d.settings && typeof d.settings === "object") s.settings = { theme: ["auto", "light", "dark"].indexOf(d.settings.theme) >= 0 ? d.settings.theme : "auto" };
    return s;
  }

  root.QE = { T: T, subById: subById, topicById: topicById, compById: compById, BANK: BANK, BY_SUB: BY_SUB, poolSize: poolSize, capacity: capacity, genNames: genNames, materialize: materialize, emptyState: emptyState, mastery: mastery, level: level, subMastery: subMastery, topicMastery: topicMastery, compReadiness: compReadiness, weakest: weakest, pickQuestions: pickQuestions, newSession: newSession, scoreItem: scoreItem, evaluate: evaluate, topicVerdict: topicVerdict, load: load, save: save, finish: finish, sessionFromRecord: sessionFromRecord, validateImport: validateImport, mulberry32: mulberry32 };
  if (typeof module !== "undefined") module.exports = root.QE;
})(typeof window !== "undefined" ? window : globalThis);
