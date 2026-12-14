// Pengujian data dan mesin: node tests/engine.test.js
globalThis.window = globalThis;
require("../data/taxonomy.js"); require("../assets/js/generators.js");
require("../data/bank-twk.js"); require("../data/bank-tiu.js"); require("../data/bank-tkp.js");
const QE = require("../assets/js/engine.js");
let fails = 0; const fail = (m) => { fails++; console.log("GAGAL:", m); };
// 1. integritas bank statis
const seen = new Set();
for (const id of Object.keys(QE.BANK)) {
  const q = QE.BANK[id]; if (!QE.subById[q.sub]) fail(id + " subtopik tak dikenal");
  const nOpt = q.opts.length; if (!(nOpt === 5 || (q.fixed && nOpt === 4))) fail(id + " jumlah opsi " + nOpt);
  if (new Set(q.opts).size !== nOpt) fail(id + " opsi duplikat");
  if (q.sc) { if ([...q.sc].sort().join("") !== "12345") fail(id + " skor tidak 1-5 unik"); } else if (!(q.a >= 0 && q.a < nOpt)) fail(id + " indeks jawaban");
  const key = q.q + "|" + (q.sc ? "tkp" : q.opts[q.a]); if (seen.has(key)) fail(id + " soal kembar: " + q.q.slice(0, 50)); seen.add(key);
  if (!q.e) fail(id + " tanpa pembahasan"); if (/\b[Pp]ilihan [A-E]\b/.test(q.e)) fail(id + " pembahasan merujuk huruf");
}
// 2. setiap subtopik punya soal
QE.T.subs.forEach(s => { const n = (QE.BY_SUB[s.id] || []).length, g = QE.genNames(s.id).length; if (n + g === 0) fail("subtopik kosong: " + s.id); if (n + g === 0 || (n < 3 && !g)) console.log("catatan: subtopik sedikit soal:", s.id, n); });
// 3. alur sesi lengkap untuk setiap komponen/mode
const state = QE.emptyState();
for (const comp of ["twk", "tiu", "tkp"]) {
  const subs = QE.T.subs.filter(s => s.comp === comp).map(s => s.id);
  for (const mode of ["latihan", "lemah"]) {
    const cfg = { comp, subs, n: 20, mode, scope: "comp:" + comp, label: comp }; const ses = QE.newSession(cfg, state);
    if (ses.items.length !== 20) fail(comp + " jumlah soal sesi " + ses.items.length);
    ses.items.forEach((it, i) => { const q = QE.materialize(it.id, it.ord); if (!q) { fail("tak dapat materialisasi " + it.id); return; } it.ch = (i % 3 === 0) ? (q.sc ? q.best : q.a) : 0; it.t = 20 + i; });
    ses.elapsed = 400; const ev = QE.evaluate(ses); if (!(ev.overall >= 0 && ev.overall <= 1)) fail("overall " + ev.overall);
    const rec = QE.finish(state, ses); const back = QE.evaluate(QE.sessionFromRecord(rec)); if (Math.abs(back.overall - ev.overall) > 1e-9) fail("evaluasi ulang beda " + comp);
  }
}
// 4. regenerasi soal generator deterministik
const id = "g|der-tabel|tbl-linear|12345"; const a = QE.materialize(id, "01234"), b = QE.materialize(id, "01234"); if (a.q !== b.q || a.opts.join() !== b.opts.join()) fail("generator tidak deterministik");
// 5. impor/ekspor
const st = JSON.parse(JSON.stringify(state)); const imp = QE.validateImport(st); if (!imp || !Object.keys(imp.stats).length) fail("impor gagal");
if (QE.validateImport({ v: 2 })) fail("impor menerima data salah");
// 6. storage
const mem = {}; const ls = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } }; QE.save(ls, state); const l2 = QE.load(ls); if (l2.attempts.length !== state.attempts.length) fail("simpan/muat");
// 7. tidak ada soal ganda dalam satu sesi
for (const comp of ["twk", "tiu", "tkp"]) { const topics = QE.T.topics.filter(t => t.comp === comp); for (const t of topics) { const subs = QE.T.subs.filter(x => x.topic === t.id).map(x => x.id); const cap = QE.capacity(subs); const n = Math.min(30, cap); const ses = QE.newSession({ comp, subs, n, mode: "normal", scope: "topic:" + t.id, label: t.name }, state); const ids = ses.items.map(i => i.id); if (new Set(ids).size !== ids.length) fail("soal ganda pada topik " + t.id); if (ids.length !== n) fail("jumlah soal topik " + t.id + " " + ids.length + " != " + n); } }
const counts = {}; Object.values(QE.BANK).forEach(q => counts[q.comp] = (counts[q.comp] || 0) + 1);
console.log("bank statis:", JSON.stringify(counts), "| subtopik:", QE.T.subs.length);
console.log(fails ? "TERDAPAT KEGAGALAN: " + fails : "semua pengujian mesin lulus");
process.exit(fails ? 1 : 0);
