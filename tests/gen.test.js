// Pengujian otomatis generator soal TIU: node tests/gen.test.js
const G = require("../assets/js/generators.js");
function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function lcm(a, b) { return a / gcd(a, b) * b; }
function parse(s) {
  s = String(s).trim();
  let m;
  if ((m = s.match(/^Rp([\d.]+)$/))) return Number(m[1].replace(/\./g, ""));
  if ((m = s.match(/^(-?[\d,]+)%$/))) return Number(m[1].replace(",", "."));
  if ((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return Number(m[1]) + m[2] / m[3];
  if ((m = s.match(/^(\d+)\/(\d+)$/))) return m[1] / m[2];
  if ((m = s.match(/^√(\d+)$/))) return Math.sqrt(Number(m[1]));
  if ((m = s.match(/^(\d+)√(\d+)$/))) return Number(m[1]) * Math.sqrt(Number(m[2]));
  if ((m = s.match(/^(?:naik|turun) ([\d,]+)%$/))) return (s.startsWith("turun") ? -1 : 1) * Number(m[1].replace(",", "."));
  if ((m = s.match(/^-?[\d.]+$/))) return Number(s.replace(/\./g, ""));
  if ((m = s.match(/^-?[\d,]+$/))) return Number(s.replace(",", "."));
  return null;
}
let fails = 0, total = 0;
const byGen = {}; const fail = (m) => { fails++; const k = m.split(" seed")[0]; byGen[k] = (byGen[k] || 0) + 1; if (!byGen["_s" + k]) { byGen["_s" + k] = m; } };
for (const sub of G.subs()) for (const name of G.names(sub)) {
  let n = 0;
  for (let seed = 1; seed <= 600; seed++) {
    let q; try { q = G.generate(sub, seed * 7919 + 13, name); } catch (e) { fail(sub + "/" + name + " seed " + seed + " error " + e.message); continue; }
    if (!q) { fail(sub + "/" + name + " seed " + seed + " null"); continue; }
    total++; n++;
    const tag = sub + "/" + name + " seed " + q.seed;
    if (!Array.isArray(q.o) || !(q.o.length === 5 || (q.fixed && q.o.length === 4))) { fail(tag + " opsi!=5 " + JSON.stringify(q.o)); continue; }
    if (new Set(q.o).size !== q.o.length) fail(tag + " opsi duplikat " + JSON.stringify(q.o));
    if (!(q.a >= 0 && q.a < q.o.length)) fail(tag + " indeks jawaban");
    if (!q.e || !q.h) fail(tag + " tanpa pembahasan");
    if (q.o.some(x => /undefined|NaN|Infinity/.test(String(x)))) fail(tag + " opsi rusak " + JSON.stringify(q.o));
    if (/undefined|NaN|Infinity/.test(q.q + (q.e || "") + (q.h || ""))) fail(tag + " teks rusak: " + q.q + " | " + q.e);
    // verifikasi nilai independen
    if (q.ev) {
      let exp;
      if (q.ev.startsWith("closest:")) {
        const x = Number(q.ev.slice(8)); const vals = q.o.map(parse);
        let b = 0; vals.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(vals[b] - x)) b = i; });
        if (b !== q.a) fail(tag + " bukan opsi terdekat " + JSON.stringify(q.o) + " eksak " + x);
        continue;
      }
      if (q.ev.startsWith("lcm:") || q.ev.startsWith("gcd:")) {
        const arr = q.ev.slice(4).split(",").map(Number); exp = q.ev.startsWith("lcm") ? arr.reduce(lcm) : arr.reduce(gcd);
      } else exp = eval(q.ev);
      if (Math.abs(exp - q.val) > 1e-6) fail(tag + " val " + q.val + " != ev " + exp + " :: " + q.ev);
      const pv = parse(q.o[q.a]);
      if (pv !== null && Math.abs(pv - exp) > 1e-6 && Math.abs(pv - exp) > 0.011) fail(tag + " opsi benar " + q.o[q.a] + " != " + exp);
    } else if (q.val !== undefined) {
      const pv = parse(q.o[q.a]); if (pv !== null && Math.abs(pv - q.val) > 1e-6) fail(tag + " opsi benar " + q.o[q.a] + " != val " + q.val);
    }
    // nilai numerik opsi harus berbeda
    const nums = q.o.map(parse); if (nums.every(v => v !== null) && new Set(nums.map(v => Math.round(v * 1e6))).size !== q.o.length) fail(tag + " nilai opsi kembar " + JSON.stringify(q.o));
  }
}
Object.keys(byGen).filter(k=>!k.startsWith("_s")).forEach(k=>console.log(k, byGen[k], "contoh:", byGen["_s"+k].slice(0,230)));
console.log("soal diuji:", total, "gagal:", fails);
process.exit(fails ? 1 : 0);
