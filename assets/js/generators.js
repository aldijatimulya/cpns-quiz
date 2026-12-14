/* Generator soal TIU. Setiap generator menerima fungsi acak (rng) dan mengembalikan:
   { q, qh?, o:[...], a:indexJawaban, e:proses, h:jalanInstan, fixed?, html?, val?, ev? }
   - val + ev dipakai pengujian otomatis (ev = ekspresi JS yang menghitung nilai benar secara independen). */
(function (root) {
  "use strict";
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var ri = function (r, a, b) { return a + Math.floor(r() * (b - a + 1)); };
  var pick = function (r, arr) { return arr[Math.floor(r() * arr.length)]; };
  function shuffle(r, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function ths(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function dec(n) { return String(n).replace(".", ","); }
  function rp(n) { return "Rp" + ths(n); }
  function fr(n, d) { var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function fs(f) { return f.d === 1 ? String(f.n) : f.n + "/" + f.d; }
  function fadd(a, b) { return fr(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fmore(f) { return function (i) { return [fr(f.n + i, f.d), fr(Math.max(1, f.n - i), f.d), fr(f.n, f.d + i), fr(f.n + i, f.d + i)]; }; }
  function fmul(a, b) { return fr(a.n * b.n, a.d * b.d); }
  function fdiv(a, b) { return fr(a.n * b.d, a.d * b.n); }

  /* bangun 5 opsi: correct + pengecoh unik */
  function build(r, correct, cands, o) {
    o = o || {};
    var fmt = o.fmt || String;
    var seen = {}; seen[fmt(correct)] = 1; var ds = [];
    var intOnly = typeof correct === "number" && Number.isInteger(correct) && !o.dec;
    shuffle(r, cands).forEach(function (c) {
      if (ds.length >= 4) return;
      if (intOnly && typeof c === "number" && !Number.isInteger(c)) return;
      if (o.positive && !(c > 0)) return;
      var k = fmt(c); if (seen[k]) return; seen[k] = 1; ds.push(c);
    });
    var step = o.step || 1, i = 1;
    var more = o.more || (typeof correct === "number" ? function (j) { return [correct + j * step, correct - j * step]; } : function () { return []; });
    while (ds.length < 4 && i < 60) {
      more(i).forEach(function (c) {
        if (ds.length >= 4) return; if (o.positive && typeof c === "number" && !(c > 0)) return;
        if (intOnly && typeof c === "number" && !Number.isInteger(c)) return;
        var k = fmt(c); if (!seen[k]) { seen[k] = 1; ds.push(c); }
      }); i++;
    }
    var all = shuffle(r, [correct].concat(ds));
    return { o: all.map(fmt), a: all.indexOf(correct) };
  }
  function buildStr(r, correct, cands) { // opsi berupa string langsung
    var seen = {}; seen[correct] = 1; var ds = [];
    shuffle(r, cands).forEach(function (c) { if (ds.length < 4 && !seen[c]) { seen[c] = 1; ds.push(c); } });
    var all = shuffle(r, [correct].concat(ds));
    return { o: all, a: all.indexOf(correct) };
  }
  function Q(sub, obj) { obj.sub = sub; return obj; }

  var G = {};   // peta subtopik -> daftar generator
  function reg(sub, name, fn) { (G[sub] = G[sub] || []).push({ name: name, fn: fn }); }

  /* ======================= HIT-PECAHAN ======================= */
  reg("hit-pecahan", "frac-add", function (r) {
    var ds = [2, 3, 4, 5, 6, 8, 9, 10, 12], b = pick(r, ds), d; do { d = pick(r, ds); } while (d === b);
    var a = ri(r, 1, b - 1), c = ri(r, 1, d - 1);
    var op = r() < 0.7 ? "+" : "−"; var A = fr(a, b), C = fr(c, d);
    if (op === "−" && A.n * C.d <= C.n * A.d) { var t = A; A = C; C = t; }
    var res = op === "+" ? fadd(A, C) : fadd(A, { n: -C.n, d: C.d });
    var K = lcm(A.d, C.d);
    var wrong1 = op === "+" ? fr(A.n + C.n, A.d + C.d) : fr(Math.abs(A.n - C.n), Math.abs(A.d - C.d) || 1);
    var cands = [wrong1, fr(res.n + 1, res.d), fr(Math.max(1, res.n - 1), res.d), fr(res.n, res.d + 1), fr(res.n + res.d, res.d * 2), fmul(A, C)];
    var ob = build(r, res, cands.filter(function (x) { return x.n > 0; }), { fmt: fs, more: fmore(res) });
    return Q("hit-pecahan", { q: "Hasil dari " + fs(A) + " " + op + " " + fs(C) + " adalah…", o: ob.o, a: ob.a,
      e: "KPK penyebut " + A.d + " dan " + C.d + " adalah " + K + ". " + A.n * (K / A.d) + "/" + K + " " + op + " " + C.n * (K / C.d) + "/" + K + " = " + (op === "+" ? A.n * (K / A.d) + C.n * (K / C.d) : A.n * (K / A.d) - C.n * (K / C.d)) + "/" + K + " = " + fs(res) + ".",
      h: "Jangan menjumlahkan penyebut. Samakan penyebut dengan KPK lalu operasikan pembilangnya.", val: res.n / res.d, ev: A.n + "/" + A.d + (op === "+" ? "+" : "-") + C.n + "/" + C.d });
  });
  reg("hit-pecahan", "frac-mul", function (r) {
    var ds = [3, 4, 5, 6, 8, 9, 10, 12, 15]; var b = pick(r, ds), d = pick(r, ds);
    var a = ri(r, 1, b - 1), c = ri(r, 1, d - 1); var A = fr(a, b), C = fr(c, d);
    var res = fmul(A, C);
    var ob = build(r, res, [fadd(A, C), fr(A.n * C.d, A.d * C.n), fr(res.n + 1, res.d), fr(res.n, res.d + 1), fr(A.n * C.n, A.d + C.d)].filter(function (x) { return x.n > 0 && x.d > 0; }), { fmt: fs, more: fmore(res) });
    return Q("hit-pecahan", { q: "Hasil dari " + fs(A) + " × " + fs(C) + " adalah…", o: ob.o, a: ob.a,
      e: "Kali pembilang dengan pembilang dan penyebut dengan penyebut: (" + A.n + " × " + C.n + ") / (" + A.d + " × " + C.d + ") = " + fs(res) + " setelah disederhanakan.",
      h: "Coret silang dahulu bila ada faktor sekutu, baru kalikan.", val: res.n / res.d, ev: A.n + "/" + A.d + "*" + C.n + "/" + C.d });
  });
  reg("hit-pecahan", "frac-div", function (r) {
    var ds = [3, 4, 5, 6, 8, 9, 10, 12, 15, 16]; var b = pick(r, ds), d = pick(r, ds);
    var a = ri(r, 1, b - 1), c = ri(r, 1, d - 1); var A = fr(a, b), C = fr(c, d);
    var res = fdiv(A, C);
    var ob = build(r, res, [fmul(A, C), fdiv(C, A), fadd(A, C), fr(res.n + 1, res.d), fr(res.n, res.d + 1)].filter(function (x) { return x.n > 0 && x.d > 0; }), { fmt: fs, more: fmore(res) });
    return Q("hit-pecahan", { q: "Hasil dari " + fs(A) + " ÷ " + fs(C) + " adalah…", o: ob.o, a: ob.a,
      e: fs(A) + " ÷ " + fs(C) + " = " + fs(A) + " × " + C.d + "/" + C.n + " = " + fs(res) + ".",
      h: "Pembagian pecahan = kali kebalikan pembagi; coret silang dahulu.", val: res.n / res.d, ev: A.n + "/" + A.d + "/(" + C.n + "/" + C.d + ")" });
  });
  reg("hit-pecahan", "frac-mixed", function (r) {
    var p = ri(r, 1, 4), q1 = pick(r, [2, 3, 4]), s = ri(r, 1, 3), u = pick(r, [3, 4, 5, 6]); var a = ri(r, 1, q1 - 1), b = ri(r, 1, u - 1);
    var A = fr(p * q1 + a, q1), B = fr(s * u + b, u); var res = fadd(A, B);
    var whole = Math.floor(res.n / res.d), rem = res.n % res.d;
    var show = function (f) { var w = Math.floor(f.n / f.d), m = f.n % f.d; return m === 0 ? String(w) : (w ? w + " " : "") + m + "/" + f.d; };
    var wrongSum = fr((p + s) * 1 * 1, 1); var cands = [fr(res.n + 1, res.d), fr(res.n - 1, res.d), fadd(A, { n: B.n, d: B.d + 1 }), fr(res.n, res.d + 1), fr(res.n * 2, res.d * 3)];
    var ob = build(r, res, cands.filter(function (x) { return x.n > 0; }), { fmt: show, more: fmore(res) });
    return Q("hit-pecahan", { q: "Hasil dari " + p + " " + a + "/" + q1 + " + " + s + " " + b + "/" + u + " adalah…", o: ob.o, a: ob.a,
      e: "Ubah ke pecahan biasa: " + fs(A) + " + " + fs(B) + ", samakan penyebut, lalu jumlahkan = " + fs(res) + " = " + show(res) + ".",
      h: "Jumlahkan bagian bulat dan pecahannya terpisah: " + (p + s) + " + (" + a + "/" + q1 + " + " + b + "/" + u + ").", val: res.n / res.d, ev: (p + a / q1) + "+" + (s + b / u) });
  });
  reg("hit-pecahan", "frac-layer", function (r) {
    var n = ri(r, 2, 7); var res = fr(n + 1, 2 * n + 1);
    var ob = build(r, res, [fr(n, n + 1), fr(2 * n + 1, n + 1), fr(n, 2 * n + 1), fr(2 * n + 1, n), fr(n + 2, 2 * n + 1)], { fmt: fs, more: fmore(res) });
    return Q("hit-pecahan", { q: "Nilai dari 1 ÷ (1 + 1 ÷ (1 + 1/" + n + ")) adalah…", o: ob.o, a: ob.a,
      e: "Kerjakan dari bawah: 1 + 1/" + n + " = " + (n + 1) + "/" + n + "; 1 ÷ itu = " + n + "/" + (n + 1) + "; 1 + " + n + "/" + (n + 1) + " = " + (2 * n + 1) + "/" + (n + 1) + "; 1 ÷ itu = " + fs(res) + ".",
      h: "Pecahan bertingkat selalu dikerjakan dari bagian paling bawah ke atas.", val: res.n / res.d, ev: "1/(1+1/(1+1/" + n + "))" });
  });

  /* ======================= HIT-PERSEN ======================= */
  reg("hit-persen", "pct-sum", function (r) {
    var pcts = [10, 12.5, 15, 20, 25, 30, 37.5, 40, 50, 60, 62.5, 75, 80, 87.5], mul = [80, 160, 240, 320, 400, 480, 640];
    var p1 = pick(r, pcts), p2 = pick(r, pcts), y1 = pick(r, mul), y2 = pick(r, mul);
    var v1 = p1 * y1 / 100, v2 = p2 * y2 / 100; if (v1 % 1 || v2 % 1) return G["hit-persen"][0].fn(r);
    var res = v1 + v2; var ob = build(r, res, [res + 10, res - 10, res + 20, res - 20, v1, v2, res + 5, res - 5], { positive: true, step: 10 });
    return Q("hit-persen", { q: "Hasil dari " + dec(p1) + "% × " + y1 + " + " + dec(p2) + "% × " + y2 + " adalah…", o: ob.o, a: ob.a,
      e: dec(p1) + "% × " + y1 + " = " + v1 + " dan " + dec(p2) + "% × " + y2 + " = " + v2 + "; jumlahnya " + res + ".",
      h: "Ubah persen ke pecahan (12,5% = 1/8, 37,5% = 3/8, 62,5% = 5/8, 87,5% = 7/8) lalu bagi dan kalikan.", val: res, ev: p1 + "/100*" + y1 + "+" + p2 + "/100*" + y2 });
  });
  reg("hit-persen", "pct-awal", function (r) {
    var p = pick(r, [10, 20, 25, 50, 12.5, 40]); var base = pick(r, [80000, 120000, 160000, 200000, 240000, 400000]);
    var after = base * (1 + p / 100); if (after % 1) return G["hit-persen"][1].fn(r);
    var up = r() < 0.6; var final = up ? after : base * (1 - p / 100);
    var correct = base; var cands = [Math.round(final * (1 - p / 100)), Math.round(final * (1 + p / 100)), Math.round(final - final * p / 100 * 1), final - base * p / 100 * 2, base + 10000, base - 10000, base * 1.1];
    var ob = build(r, correct, cands.map(Math.round), { fmt: rp, positive: true, step: 10000 });
    var f = up ? 1 + p / 100 : 1 - p / 100;
    return Q("hit-persen", { q: "Harga sebuah barang setelah " + (up ? "naik " : "turun ") + dec(p) + "% menjadi " + rp(final) + ". Harga mula-mula adalah…", o: ob.o, a: ob.a,
      e: "Harga akhir = harga awal × " + dec(f) + ". Harga awal = " + ths(final) + " ÷ " + dec(f) + " = " + ths(base) + ".",
      h: "Bagi harga akhir dengan faktor perubahan (" + dec(f) + "), jangan menambah atau mengurangi persennya.", val: base, ev: final + "/" + f });
  });
  reg("hit-persen", "pct-chain", function (r) {
    var a = pick(r, [10, 20, 25, 30, 50]), b = pick(r, [10, 20, 25, 30, 50]); var f = (1 + a / 100) * (1 - b / 100); var ch = Math.round((f - 1) * 10000) / 100;
    var fmt = function (c) { return (c >= 0 ? "naik " : "turun ") + dec(Math.abs(c)) + "%"; };
    var ob = build(r, ch, [a - b, -(a - b), 0, a + b, -b, a * 1.0 - b * 1.0 + 1, ch + 1, ch - 1, ch + 2], { fmt: fmt, step: 1 });
    return Q("hit-persen", { q: "Harga naik " + a + "%, kemudian turun " + b + "%. Secara keseluruhan harga…", o: ob.o, a: ob.a,
      e: "Faktor total = " + dec(1 + a / 100) + " × " + dec(1 - b / 100) + " = " + dec(Math.round(f * 10000) / 10000) + " sehingga harga " + fmt(ch) + ".",
      h: "Kalikan faktor, jangan kurangkan persennya (naik " + a + "% lalu turun " + b + "% bukan selisih " + (a - b) + "%).", val: ch, ev: "((1+" + a + "/100)*(1-" + b + "/100)-1)*100" });
  });
  reg("hit-persen", "pct-ratio", function (r) {
    var y = pick(r, [40, 50, 60, 80, 120, 150, 200, 250]); var p = pick(r, [10, 20, 25, 30, 40, 60, 75, 80]); var x = y * p / 100; if (x % 1) return G["hit-persen"][3].fn(r);
    var ob = build(r, p, [p + 5, p - 5, p + 10, p - 10, 100 - p, p * 2, Math.round(y / x * 100)], { fmt: function (v) { return v + "%"; }, positive: true, step: 5 });
    return Q("hit-persen", { q: x + " adalah berapa persen dari " + y + "?", o: ob.o, a: ob.a, e: x + " ÷ " + y + " × 100% = " + p + "%.", h: "Ubah rasio menjadi pecahan sederhana: " + x + "/" + y + " = " + fs(fr(x, y)) + " = " + p + "%.", val: p, ev: x + "/" + y + "*100" });
  });

  /* ======================= HIT-ESTIMASI ======================= */
  function closestIdx(vals, x) { var b = 0; vals.forEach(function (v, i) { if (Math.abs(v - x) < Math.abs(vals[b] - x)) b = i; }); return b; }
  reg("hit-estimasi", "est-prod", function (r) {
    var c = pick(r, [30, 40, 45, 50, 60, 70, 75, 90]); var k = ri(r, 2, 6); var A = c * k + pick(r, [-1, 1, -2, 2, -3, 3]); var Bv = ri(r, 31, 79);
    var exact = A * Bv / c; var est = k * Bv; var round = Math.round(est / 10) * 10; var step = 10;
    var vals = [round - 2 * step, round - step, round, round + step, round + 2 * step];
    if (closestIdx(vals, exact) !== 2) { vals = [Math.round(exact / step) * step - 2 * step, Math.round(exact / step) * step - step, Math.round(exact / step) * step, Math.round(exact / step) * step + step, Math.round(exact / step) * step + 2 * step]; }
    var cidx = closestIdx(vals, exact); var correct = vals[cidx]; if (vals.some(function (v) { return v <= 0; })) return G["hit-estimasi"][0].fn(r);
    var ob = build(r, correct, vals.filter(function (v) { return v !== correct; }), { positive: true, step: 10 });
    return Q("hit-estimasi", { q: "Hasil yang paling mendekati dari (" + A + " × " + Bv + ") ÷ " + c + " adalah…", o: ob.o, a: ob.a,
      e: "Bulatkan " + A + " menjadi " + c * k + " agar habis dibagi " + c + ": " + c * k + " ÷ " + c + " = " + k + ", lalu " + k + " × " + Bv + " = " + est + " ≈ " + correct + ". Hasil eksak: " + dec(Math.round(exact * 100) / 100) + ".",
      h: "Cari faktor sekutu antara pembilang dan penyebut lalu bulatkan ke angka ramah (galat kecil).", val: correct, ev: "closest:" + exact });
  });
  reg("hit-estimasi", "est-decimal", function (r) {
    var a = pick(r, [4.98, 5.02, 9.97, 10.03, 2.99, 3.01, 7.98, 8.02]), b = pick(r, [19.9, 20.1, 29.8, 30.2, 39.9, 40.2, 49.8, 50.1]), c = pick(r, [2, 4, 5, 10]);
    var exact = a * b / c; var base = Math.round(exact / 5) * 5; var vals = [base - 10, base - 5, base, base + 5, base + 10].filter(function (v) { return v > 0; });
    if (vals.length < 5) return G["hit-estimasi"][1].fn(r); var cidx = closestIdx(vals, exact); var correct = vals[cidx];
    var ob = build(r, correct, vals.filter(function (v) { return v !== correct; }), { positive: true, step: 5 });
    return Q("hit-estimasi", { q: "Hasil yang paling mendekati dari " + dec(a) + " × " + dec(b) + " ÷ " + c + " adalah…", o: ob.o, a: ob.a,
      e: dec(a) + " ≈ " + Math.round(a) + " dan " + dec(b) + " ≈ " + Math.round(b) + "; " + Math.round(a) + " × " + Math.round(b) + " ÷ " + c + " ≈ " + Math.round(Math.round(a) * Math.round(b) / c) + ". Hasil eksak ≈ " + dec(Math.round(exact * 100) / 100) + " sehingga yang terdekat adalah " + correct + ".",
      h: "Bulatkan ke bilangan bulat terdekat, hitung, lalu cocokkan dengan jarak antaropsi.", val: correct, ev: "closest:" + exact });
  });

  /* ======================= HIT-TRIK ======================= */
  reg("hit-trik", "trik-near100", function (r) {
    var x = ri(r, 1, 6), y = ri(r, 1, 6); var a = 100 - x, b = 100 - y; var res = a * b;
    var ob = build(r, res, [res + 10, res - 10, res + 100, res - 100, (a - y) * 100 + x + y, (a + b) * 50, a * 100 - y * x], { positive: true, step: 10 });
    return Q("hit-trik", { q: "Hasil dari " + a + " × " + b + " adalah…", o: ob.o, a: ob.a, e: "(100 − " + x + ")(100 − " + y + ") = 10.000 − " + (x + y) * 100 + " + " + x * y + " = " + ths(res) + ".",
      h: (a - y) + " | " + (x * y < 10 ? "0" + x * y : x * y) + " → " + ths(res) + " (kurangi satu bilangan dengan selisih bilangan lain, lalu tulis hasil kali selisihnya).", val: res, ev: a + "*" + b });
  });
  reg("hit-trik", "trik-25", function (r) {
    var m = pick(r, [25, 125, 5, 50]); var n1 = ri(r, 12, 96), n2 = ri(r, 12, 96); var res = (n1 + n2) * m;
    var ob = build(r, res, [res + m, res - m, res + 100, res - 100, n1 * m + n2, res * 2, res / 2 | 0], { positive: true, step: m });
    var how = { 25: "×100 ÷ 4", 125: "×1000 ÷ 8", 5: "×10 ÷ 2", 50: "×100 ÷ 2" }[m];
    return Q("hit-trik", { q: "Hasil dari " + n1 + " × " + m + " + " + n2 + " × " + m + " adalah…", o: ob.o, a: ob.a, e: "Keluarkan faktor " + m + ": (" + n1 + " + " + n2 + ") × " + m + " = " + (n1 + n2) + " × " + m + " = " + ths(res) + ".",
      h: "Faktor sekutu dikeluarkan dulu. Kalikan dengan " + m + " = " + how + ".", val: res, ev: n1 + "*" + m + "+" + n2 + "*" + m });
  });
  reg("hit-trik", "trik-5sq", function (r) {
    var n = ri(r, 2, 9); var v = n * 10 + 5; var res = v * v; var main = n * (n + 1);
    var ob = build(r, res, [res + 100, res - 100, res + 25, (n * n) * 100 + 25, main * 100 + 5, (n + 1) * (n + 2) * 100 + 25], { positive: true, step: 100 });
    return Q("hit-trik", { q: "Hasil dari " + v + "² adalah…", o: ob.o, a: ob.a, e: v + " × " + v + " = " + ths(res) + ".", h: "n5² = n(n+1) | 25 → " + n + " × " + (n + 1) + " = " + main + ", lalu tulis 25 → " + ths(res) + ".", val: res, ev: v + "*" + v });
  });
  reg("hit-trik", "trik-sq50", function (r) {
    var d = ri(r, 1, 6); var plus = r() < 0.5; var v = plus ? 50 + d : 50 - d; var res = v * v; var head = plus ? 25 + d : 25 - d; var tail = d * d;
    var ob = build(r, res, [res + 100, res - 100, res + 10, res - 10, head * 100 + d * 2, (plus ? 25 - d : 25 + d) * 100 + tail], { positive: true, step: 100 });
    return Q("hit-trik", { q: "Hasil dari " + v + "² adalah…", o: ob.o, a: ob.a, e: v + "² = (" + (plus ? "50 + " : "50 − ") + d + ")² = 2.500 " + (plus ? "+ " : "− ") + 100 * d + " + " + tail + " = " + ths(res) + ".",
      h: "Dekat 50: (25 " + (plus ? "+ " : "− ") + d + ") | " + (tail < 10 ? "0" + tail : tail) + " → " + ths(res) + ".", val: res, ev: v + "*" + v });
  });
  reg("hit-trik", "trik-diffsq", function (r) {
    var m = pick(r, [20, 30, 40, 50, 60, 70, 80]); var d = ri(r, 1, 9); var res = m * m - d * d;
    var ob = build(r, res, [res + 2 * d, res - 2 * d, m * m + d * d, m * m, res + 10, res - 10], { positive: true, step: 1 });
    return Q("hit-trik", { q: "Hasil dari " + (m + d) + " × " + (m - d) + " adalah…", o: ob.o, a: ob.a, e: "(a + b)(a − b) = a² − b² = " + m + "² − " + d + "² = " + ths(m * m) + " − " + d * d + " = " + ths(res) + ".", h: "Bilangan simetris di sekitar " + m + " → kuadratkan tengah lalu kurangi kuadrat selisih.", val: res, ev: (m + d) + "*" + (m - d) });
  });
  reg("hit-trik", "trik-11", function (r) {
    var a = ri(r, 1, 8), b = ri(r, 1, 9); var n = a * 10 + b; var res = n * 11;
    var ob = build(r, res, [res + 11, res - 11, res + 10, res - 10, n * 10 + 1, a * 100 + b * 11], { positive: true, step: 11 });
    return Q("hit-trik", { q: "Hasil dari " + n + " × 11 adalah…", o: ob.o, a: ob.a, e: n + " × 11 = " + n + " × 10 + " + n + " = " + (n * 10) + " + " + n + " = " + res + ".", h: "Tulis digit pertama | jumlah kedua digit | digit kedua: " + a + " | " + (a + b) + " | " + b + (a + b >= 10 ? " (angka puluhan dibawa 1)" : "") + " → " + res + ".", val: res, ev: n + "*11" });
  });
  reg("hit-trik", "trik-div", function (r) {
    var d = pick(r, [5, 25, 0.25, 0.5]); var k = ri(r, 12, 98); var n = d * k * (d < 1 ? 1 : 1); var q = k; var stem = dec(n) + " ÷ " + dec(d);
    if (d === 5 || d === 25) { n = k * d; }
    var res = k; var ob = build(r, res, [res + 1, res - 1, res * 2, res / 2 | 0, res + 10, res - 10], { positive: true, step: 1 });
    var how = { 5: "× 2 lalu ÷ 10", 25: "× 4 lalu ÷ 100", 0.25: "× 4", 0.5: "× 2" }[d];
    return Q("hit-trik", { q: "Hasil dari " + dec(n) + " ÷ " + dec(d) + " adalah…", o: ob.o, a: ob.a, e: dec(n) + " ÷ " + dec(d) + " = " + res + ".", h: "Pembagian oleh " + dec(d) + " sama dengan " + how + ".", val: res, ev: n + "/" + d });
  });

  /* ======================= HIT-AKAR ======================= */
  function isSq(n) { var q = Math.round(Math.sqrt(n)); return q * q === n; }
  function ns(n) { while (isSq(n)) n++; return n; }
  function sq(n, m) { return "√" + (n * n * m); }
  reg("hit-akar", "root-sum", function (r) {
    var m = pick(r, [2, 3, 5, 6, 7]); var k = ri(r, 1, 4), l = ri(r, 1, 4); if (k === l) l = k + 1; var plus = r() < 0.65; if (!plus && k < l) { var t = k; k = l; l = t; }
    var coef = plus ? k + l : k - l; var correct = "√" + (coef * coef * m);
    var a = k * k * m, b = l * l * m; var cands = ["√" + (a + (plus ? b : -b)), "√" + (coef * m), "√" + ((coef + 1) * (coef + 1) * m), "√" + (coef * coef * m + m), "√" + (coef * coef * (m + 1)), "√" + (a * b)];
    var sa = "√" + a, sb = "√" + b; var s = build(r, correct, cands.filter(function (x) { return x !== correct && x !== "√0"; }), { more: function (i) { return ["√" + (coef * coef * m + i * m), "√" + (coef * coef * m + i), "√" + Math.max(1, coef * coef * m - i)]; } });
    return Q("hit-akar", { q: "Hasil dari " + sa + (plus ? " + " : " − ") + sb + " adalah…", o: s.o, a: s.a,
      e: sa + " = " + k + "√" + m + " dan " + sb + " = " + l + "√" + m + ". Maka " + sa + (plus ? " + " : " − ") + sb + " = " + coef + "√" + m + " = √(" + coef + "² × " + m + ") = " + correct + ".",
      h: "√a ± √b ≠ √(a ± b). Ubah ke bentuk k√n, jumlahkan koefisien, lalu kembalikan ke satu akar. Cek: " + dec(Math.round((Math.sqrt(a) + (plus ? 1 : -1) * Math.sqrt(b)) * 100) / 100) + " ≈ " + dec(Math.round(Math.sqrt(coef * coef * m) * 100) / 100) + ".", val: Math.sqrt(a) + (plus ? 1 : -1) * Math.sqrt(b), ev: "Math.sqrt(" + a + ")" + (plus ? "+" : "-") + "Math.sqrt(" + b + ")", rootForm: true });
  });
  reg("hit-akar", "root-prod", function (r) {
    var m = pick(r, [2, 3, 5]); var k = ri(r, 2, 6), l = ri(r, 1, k - 1); var a = k * k * m, b = l * l * m; var res = (k - l) * m;
    var ob = build(r, res, [res + m, res - m, (k - l), (k + l) * m, k * m - l, Math.round(Math.sqrt(res * m))], { positive: true, step: 1 });
    return Q("hit-akar", { q: "Hasil dari (√" + a + " − √" + b + ") × √" + m + " adalah…", o: ob.o, a: ob.a,
      e: "√" + a + " = " + k + "√" + m + ", √" + b + " = " + l + "√" + m + ". Selisihnya " + (k - l) + "√" + m + ", dikali √" + m + " = " + (k - l) + " × " + m + " = " + res + ".",
      h: "Distribusikan √" + m + ": √" + a * m + " − √" + b * m + " = " + k * m + " − " + l * m + " = " + res + ".", val: res, ev: "(Math.sqrt(" + a + ")-Math.sqrt(" + b + "))*Math.sqrt(" + m + ")" });
  });
  reg("hit-akar", "root-rationalize", function (r) {
    var pairs = [[5, 3], [7, 3], [6, 2], [5, 2], [7, 5], [8, 2], [10, 6]]; var pr = pick(r, pairs); var a = pr[0], b = pr[1]; var d = a - b;
    var mult = pick(r, [1, 2, 3]); var p = mult * d; var correct = mult === 1 ? "√" + a + " + √" + b : mult + "(√" + a + " + √" + b + ")";
    var cands = ["√" + a + " − √" + b, "√" + (a + b), mult === 1 ? "2" : mult + "(√" + a + " − √" + b + ")", "(√" + a + " + √" + b + ") / " + d, "√" + (a * b), mult + "√" + (a + b)];
    var s = build(r, correct, cands, { more: function (i) { return ["√" + (a + b + i), "√" + (a * b + i), "√" + Math.max(1, a - b + i)]; } });
    return Q("hit-akar", { q: "Bentuk sederhana dari " + p + " ÷ (√" + a + " − √" + b + ") adalah…", o: s.o, a: s.a,
      e: "Kalikan dengan sekawan (√" + a + " + √" + b + "): " + p + "(√" + a + " + √" + b + ") ÷ (" + a + " − " + b + ") = " + p + "(√" + a + " + √" + b + ") ÷ " + d + " = " + correct + ".",
      h: "Penyebut sekawan menjadi " + a + " − " + b + " = " + d + ". Karena pembilang " + p + " = " + mult + " × " + d + ", hasilnya langsung " + correct + ".", val: p / (Math.sqrt(a) - Math.sqrt(b)), ev: p + "/(Math.sqrt(" + a + ")-Math.sqrt(" + b + "))", rootForm: true });
  });
  reg("hit-akar", "root-simplify", function (r) {
    var m = pick(r, [2, 3, 5, 6, 7]); var k = ri(r, 2, 8); var N = k * k * m; var correct = k + "√" + m;
    var s = build(r, correct, [m + "√" + k, (k + m) + "", "√" + (k + m), (k * 2) + "√" + m, k + "√" + ns(m + 1), (k - 1) + "√" + m], { more: function (i) { return [(k + i) + "√" + m, (k + i) + "√" + ns(m + 1)]; } });
    return Q("hit-akar", { q: "Bentuk paling sederhana dari √" + N + " adalah…", o: s.o, a: s.a, e: N + " = " + k * k + " × " + m + " sehingga √" + N + " = " + k + "√" + m + ".", h: "Cari faktor kuadrat sempurna terbesar (" + k * k + ") lalu keluarkan akarnya.", val: Math.sqrt(N), ev: "Math.sqrt(" + N + ")", rootForm: true });
  });
  reg("hit-akar", "pow-mix", function (r) {
    var b = pick(r, [2, 3, 5]); var p1 = ri(r, 2, 5), p2 = ri(r, 2, 5), p3 = ri(r, 1, p1 + p2 - 1); var e = p1 + p2 - p3; var res = Math.pow(b, e);
    var ob = build(r, res, [Math.pow(b, e + 1), Math.pow(b, e - 1), b * e, Math.pow(b, e) + b, Math.pow(b, e + 2), Math.pow(b, Math.max(1, e - 2))], { fmt: ths, positive: true, step: 1 });
    return Q("hit-akar", { q: "Hasil dari (" + b + "^" + p1 + " × " + b + "^" + p2 + ") ÷ " + b + "^" + p3 + " adalah…", o: ob.o, a: ob.a, e: "Jumlahkan pangkat saat dikali, kurangkan saat dibagi: " + p1 + " + " + p2 + " − " + p3 + " = " + e + ", jadi " + b + "^" + e + " = " + ths(res) + ".", h: "aᵐ × aⁿ = aᵐ⁺ⁿ dan aᵐ ÷ aⁿ = aᵐ⁻ⁿ.", val: res, ev: "Math.pow(" + b + "," + p1 + ")*Math.pow(" + b + "," + p2 + ")/Math.pow(" + b + "," + p3 + ")" });
  });

  /* ======================= HIT-BILANGAN ======================= */
  reg("hit-bilangan", "gcd-lcm", function (r) {
    var sets = [[12, 18], [24, 36], [36, 48], [20, 30], [18, 27], [14, 21], [16, 24], [40, 60], [12, 18, 30], [6, 8, 12], [24, 36, 60], [15, 20, 30], [8, 12, 18]];
    var s = pick(r, sets); var g = s.reduce(gcd), l = s.reduce(lcm); var askL = r() < 0.5; var res = askL ? l : g;
    var cands = askL ? [g, s.reduce(function (a, b) { return a * b; }), l * 2, l / 2, l + s[0], Math.max.apply(null, s) * 2] : [l, g * 2, g / 2 | 0, g + 1, Math.min.apply(null, s), g - 1];
    var ob = build(r, res, cands.filter(function (x) { return x >= 1 && x === Math.floor(x); }), { positive: true, step: askL ? s[0] : 1 });
    return Q("hit-bilangan", { q: (askL ? "KPK" : "FPB") + " dari " + s.join(", ") + " adalah…", o: ob.o, a: ob.a,
      e: "Faktorkan bilangan, lalu " + (askL ? "ambil pangkat terbesar dari semua faktor" : "ambil pangkat terkecil dari faktor sekutu") + " → " + res + ".",
      h: askL ? "Coba kelipatan bilangan terbesar sampai habis dibagi yang lain." : "Cari pembagi terbesar yang membagi semua bilangan (bagi selisihnya).", val: res, ev: (askL ? "lcm" : "gcd") + ":" + s.join(",") });
  });
  reg("hit-bilangan", "gcd-cerita", function (r) {
    var s = pick(r, [[6, 8], [10, 15], [12, 18], [9, 12], [20, 30], [8, 12]]); var l = lcm(s[0], s[1]);
    var ob = build(r, l, [s[0] * s[1], l * 2, l / 2, s[0] + s[1], gcd(s[0], s[1])].filter(function (x) { return x === Math.floor(x); }), { positive: true, step: s[0] });
    return Q("hit-bilangan", { q: "Dua lampu menyala bersamaan, lalu lampu pertama berkedip setiap " + s[0] + " detik dan lampu kedua setiap " + s[1] + " detik. Kedua lampu akan berkedip bersamaan lagi setelah… detik.", o: ob.o, a: ob.a, e: "Waktu berkedip bersamaan = KPK(" + s[0] + ", " + s[1] + ") = " + l + " detik.", h: "'Bersamaan lagi' → KPK; 'dibagi sama banyak sebanyak-banyaknya' → FPB.", val: l, ev: "lcm:" + s.join(",") });
  });

  /* ======================= DERET ======================= */
  function seqStr(arr, qm) { return arr.join(", ") + ", " + (qm || "…"); }
  reg("der-dasar", "arit-next", function (r) {
    var a = ri(r, 2, 30), d = ri(r, 3, 12) * (r() < 0.2 ? -1 : 1); var n = ri(r, 5, 6); var s = []; for (var i = 0; i < n; i++) s.push(a + d * i); if (s.some(function (x) { return x <= 0; })) return G["der-dasar"][0].fn(r);
    var res = a + d * n; var ob = build(r, res, [res + 1, res - 1, res + d, res - d, res + 2, res + d * 2 - 1], { positive: true, step: 1 });
    return Q("der-dasar", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Selisih tetap " + d + " sehingga " + s[n - 1] + " " + (d > 0 ? "+" : "−") + " " + Math.abs(d) + " = " + res + ".", h: "Hitung selisih dua suku pertama; bila sama di seluruh deret, tambahkan satu kali lagi.", val: res });
  });
  reg("der-dasar", "geo-next", function (r) {
    var a = ri(r, 1, 6), q = pick(r, [2, 3, 4, 5]); var n = ri(r, 4, 5); var s = []; for (var i = 0; i < n; i++) s.push(a * Math.pow(q, i)); var res = a * Math.pow(q, n);
    var ob = build(r, res, [res + q, res - q, s[n - 1] + (s[n - 1] - s[n - 2]), res * q, s[n - 1] * (q + 1), res - 1], { positive: true, step: 1 });
    return Q("der-dasar", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Rasio tetap " + q + " sehingga " + s[n - 1] + " × " + q + " = " + res + ".", h: "Bagi dua suku berurutan: " + s[1] + " ÷ " + s[0] + " = " + q + " (rasio tetap = geometri).", val: res });
  });
  reg("der-dasar", "arit-un", function (r) {
    var a = ri(r, 2, 20), d = ri(r, 2, 9), n = ri(r, 12, 25); var un = a + (n - 1) * d; var sn = n * (a + un) / 2; var askSum = r() < 0.5; var res = askSum ? sn : un;
    var cands = askSum ? [sn + n, sn - n, n * (a + un), sn + d * n, (n - 1) * (a + un) / 2] : [un + d, un - d, a + n * d, un + 1, a + (n + 1) * d];
    var ob = build(r, res, cands, { positive: true, step: askSum ? 10 : 1 });
    var s = [a, a + d, a + 2 * d]; 
    return Q("der-dasar", { q: "Pada deret " + s.join(", ") + ", …, " + (askSum ? "jumlah " + n + " suku pertama" : "suku ke-" + n) + " adalah…", o: ob.o, a: ob.a,
      e: askSum ? "U" + n + " = " + a + " + " + (n - 1) + " × " + d + " = " + un + ". S = " + n + "/2 × (" + a + " + " + un + ") = " + sn + "." : "U" + n + " = a + (n − 1)b = " + a + " + " + (n - 1) + " × " + d + " = " + un + ".",
      h: askSum ? "S(n) = n/2 × (suku pertama + suku terakhir)." : "U(n) = a + (n − 1)b; jangan memakai n × b.", val: res });
  });
  reg("der-bertingkat", "quad", function (r) {
    var typ = ri(r, 0, 2); var f, label; var c = ri(r, 1, 5);
    if (typ === 0) { f = function (n) { return n * n + c; }; label = "n² + " + c; }
    else if (typ === 1) { f = function (n) { return n * (n + 1); }; label = "n(n + 1)"; }
    else { f = function (n) { return n * n + 2 * n; }; label = "n² + 2n"; }
    var s = [1, 2, 3, 4, 5].map(f); var res = f(6); var d = [s[1] - s[0], s[2] - s[1], s[3] - s[2], s[4] - s[3]];
    var ob = build(r, res, [res + 1, res - 1, res + 2, s[4] + d[3], s[4] + d[3] + 2, res + 4], { positive: true, step: 1 });
    return Q("der-bertingkat", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Selisih: " + d.join(", ") + " lalu selisih kedua tetap 2 (deret kuadratik). Rumus suku ke-n = " + label + " sehingga suku ke-6 = " + res + ".", h: "Selisih dari selisih tetap → bandingkan dengan n²: " + s.map(function (v, i) { return v + "−" + (i + 1) * (i + 1) + "=" + (v - (i + 1) * (i + 1)); }).join(", ") + ".", val: res });
  });
  reg("der-bertingkat", "double-diff", function (r) {
    var a = ri(r, 2, 9); var s = [a]; var d = 1; for (var i = 0; i < 5; i++) { s.push(s[s.length - 1] + d); d *= 2; } var res = s[5] + d;
    var ob = build(r, res, [res - 1, res + 1, res - d / 2, res + d, s[5] + d / 2, res + 2], { positive: true, step: 1 });
    return Q("der-bertingkat", { q: "Suku berikutnya dari deret " + seqStr(s.slice(0, 6)) + " adalah…", o: ob.o, a: ob.a, e: "Selisih antarsuku: 1, 2, 4, 8, 16 (berlipat dua). Selisih berikutnya " + d + " sehingga " + s[5] + " + " + d + " = " + res + ".", h: "Selisih 1, 2, 4, 8… → bandingkan dengan 2ⁿ: deretnya = " + (a - 1) + " + 2ⁿ.", val: res });
  });
  reg("der-bertingkat", "mulplus", function (r) {
    var m = pick(r, [2, 3]), add = ri(r, 1, 3) * (r() < 0.25 ? -1 : 1); var a = ri(r, 1, 4); var s = [a]; for (var i = 0; i < 4; i++) s.push(s[i] * m + add);
    if (s.some(function (x) { return x <= 0; })) return G["der-bertingkat"][2].fn(r); var res = s[4] * m + add;
    var ob = build(r, res, [res + 1, res - 1, s[4] * m, s[4] + (s[4] - s[3]) * m, res + m, res - add * 2], { positive: true, step: 1 });
    return Q("der-bertingkat", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Pola: kalikan " + m + " lalu " + (add > 0 ? "tambah " : "kurang ") + Math.abs(add) + ". " + s[4] + " × " + m + " " + (add > 0 ? "+ " : "− ") + Math.abs(add) + " = " + res + ".", h: "Jika selisih tidak tetap dan hampir berlipat, coba pola 'kali lalu tambah/kurang'.", val: res });
  });
  reg("der-bertingkat", "diff-inc", function (r) {
    var a = ri(r, 1, 8), k = ri(r, 1, 3); var s = [a]; for (var i = 0; i < 5; i++) s.push(s[i] + k * (i + 1)); var res = s[5] + k * 6;
    var ob = build(r, res, [res + 1, res - 1, res + k, res - k, s[5] + k * 5, res + 2 * k], { positive: true, step: 1 });
    return Q("der-bertingkat", { q: "Suku berikutnya dari deret " + seqStr(s.slice(0, 6)) + " adalah…", o: ob.o, a: ob.a, e: "Selisih " + [1, 2, 3, 4, 5].map(function (x) { return x * k; }).join(", ") + " bertambah " + k + " tiap langkah; selisih berikutnya " + 6 * k + " → " + res + ".", h: "Tulis selisih di bawah deret; jika selisih membentuk deret aritmetika, lanjutkan.", val: res });
  });
  reg("der-khusus", "fib", function (r) {
    var x = ri(r, 1, 5), y = ri(r, 1, 6); var s = [x, y]; for (var i = 0; i < 4; i++) s.push(s[i] + s[i + 1]); var res = s[4] + s[5];
    var ob = build(r, res, [res + 1, res - 1, s[5] + (s[5] - s[4]), s[5] * 2, res + 2, res - 2], { positive: true, step: 1 });
    return Q("der-khusus", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Tiap suku = jumlah dua suku sebelumnya (pola Fibonacci): " + s[4] + " + " + s[5] + " = " + res + ".", h: "Jika selisihnya sama dengan suku-suku sebelumnya, pola Fibonacci.", val: res });
  });
  reg("der-khusus", "square-cube", function (r) {
    var cube = r() < 0.4; var off = ri(r, 0, 1) * ri(r, 1, 3); var start = ri(r, 1, 3); var f = function (n) { return cube ? n * n * n + off : n * n + off; };
    var s = [0, 1, 2, 3, 4].map(function (i) { return f(start + i); }); var res = f(start + 5);
    var ob = build(r, res, [res + 1, res - 1, res + 2, s[4] + (s[4] - s[3]), res + 10, res - 10], { positive: true, step: 1 });
    return Q("der-khusus", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Suku-suku = " + (cube ? "pangkat tiga " : "kuadrat ") + (off ? (off > 0 ? "+ " : "− ") + Math.abs(off) + " " : "") + "dari " + start + ", " + (start + 1) + ", …; berikutnya " + (start + 5) + (cube ? "³" : "²") + (off ? (off > 0 ? " + " : " − ") + Math.abs(off) : "") + " = " + res + ".", h: "Kenali kuadrat (1, 4, 9, 16, 25, 36) dan kubik (1, 8, 27, 64, 125, 216).", val: res });
  });
  reg("der-khusus", "prime", function (r) {
    var P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]; var i = ri(r, 0, 6); var s = P.slice(i, i + 6); var res = P[i + 6];
    var ob = build(r, res, [res + 1, res - 1, res + 2, res - 2, s[5] + 2, s[5] + 4], { positive: true, step: 1 });
    return Q("der-khusus", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Bilangan prima berurutan; prima setelah " + s[5] + " adalah " + res + ".", h: "Selisih tidak beraturan dan semua suku hanya habis dibagi 1 dan dirinya → bilangan prima.", val: res });
  });
  reg("der-khusus", "fact", function (r) {
    var n = ri(r, 4, 6); var s = [1]; for (var i = 2; i <= n; i++) s.push(s[s.length - 1] * i); var res = s[s.length - 1] * (n + 1);
    var ob = build(r, res, [res + n, res - n, s[s.length - 1] * n, res * 2, res / 2], { positive: true, step: 10 });
    return Q("der-khusus", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Pengali berurutan 2, 3, 4, … (faktorial). Berikutnya × " + (n + 1) + " = " + res + ".", h: "Rasio antarsuku naik 1 tiap langkah → faktorial.", val: res });
  });
  reg("der-khusus", "alt-ops", function (r) {
    var m = pick(r, [2, 3]), sub = ri(r, 1, 3); var a = ri(r, 2, 6); var s = [a]; for (var i = 0; i < 6; i++) s.push(i % 2 === 0 ? s[i] * m : s[i] - sub); var res = s[6] * m;
    var ob = build(r, res, [res - sub, res + sub, res + 1, res - 1, s[6] - sub], { positive: true, step: 1 });
    return Q("der-khusus", { q: "Suku berikutnya dari deret " + seqStr(s) + " adalah…", o: ob.o, a: ob.a, e: "Pola dua operasi bergantian: × " + m + " lalu − " + sub + ". Setelah " + s[6] + " tiba giliran × " + m + " → " + res + ".", h: "Jika naik-turun bergantian, tandai operasi tiap langkah (× lalu −).", val: res });
  });
  reg("der-khusus", "alt-two", function (r) {
    var a = ri(r, 1, 5), da = ri(r, 1, 3), b = ri(r, 5, 12), db = ri(r, 2, 6); var s = []; for (var i = 0; i < 3; i++) { s.push(a + da * i); s.push(b + db * i); }
    var ask = r() < 0.5 ? 7 : 8; var res = ask === 7 ? a + da * 3 : b + db * 3;
    var ob = build(r, res, [res + 1, res - 1, ask === 7 ? b + db * 3 : a + da * 3, res + da, res + db], { positive: true, step: 1 });
    return Q("der-khusus", { q: "Pada deret " + s.join(", ") + ", …, suku ke-" + ask + " adalah…", o: ob.o, a: ob.a, e: "Pisahkan suku ganjil (" + [0, 1, 2].map(function (i) { return a + da * i; }).join(", ") + ") dan suku genap (" + [0, 1, 2].map(function (i) { return b + db * i; }).join(", ") + "). Suku ke-" + ask + " = " + res + ".", h: "Jika deret terlihat acak, pisahkan posisi ganjil dan genap lalu tentukan pola masing-masing.", val: res });
  });

  /* ------------ DER-TABEL ------------ */
  function tableHtml(A, B, xi, xcol) {
    var rows = A.map(function (a, i) { return "<tr><td>" + (xi === i && xcol === 0 ? "X" : a) + "</td><td>" + (xi === i && xcol === 1 ? "X" : B[i]) + "</td></tr>"; }).join("");
    return "<table class=\"qtbl\"><thead><tr><th>Kolom A</th><th>Kolom B</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }
  reg("der-tabel", "tbl-linear", function (r) {
    var a0 = ri(r, 1, 6), dA = ri(r, 1, 3), m = ri(r, 2, 5), c = ri(r, -3, 6); var A = [], B = []; for (var i = 0; i < 5; i++) { A.push(a0 + dA * i); B.push(m * A[i] + c); }
    var xi = pick(r, [3, 4]), xcol = r() < 0.5 ? 1 : 0; var correct = xcol ? B[xi] : A[xi];
    var cands = xcol ? [correct + m, correct - m, correct + dA * m, B[xi - 1] + (B[1] - B[0]) + 1, correct + 1] : [correct + 1, correct - 1, correct + dA, correct - dA, correct + 2];
    var ob = build(r, correct, cands, { positive: true, step: 1 });
    return Q("der-tabel", { q: "Perhatikan tabel berikut. Nilai X adalah…", qh: tableHtml(A, B, xi, xcol), o: ob.o, a: ob.a,
      e: "Kolom A beda tetap " + dA + " dan kolom B beda tetap " + m * dA + " sehingga hubungannya linear: B = " + m + "A " + (c >= 0 ? "+ " : "− ") + Math.abs(c) + ". " + (xcol ? "Untuk A = " + A[xi] + ", B = " + correct + "." : "Untuk B = " + B[xi] + ", A = " + correct + "."),
      h: xcol ? "Hitung ΔB ÷ ΔA = " + m + " lalu uji rumus pada semua baris." : "Kolom A beda tetap " + dA + " → nilai yang hilang langsung " + correct + ".", val: correct });
  });
  reg("der-tabel", "tbl-quad", function (r) {
    var typ = ri(r, 0, 2); var c = ri(r, 1, 6); var f, lab; if (typ === 0) { f = function (a) { return a * a - c; }; lab = "A² − " + c; } else if (typ === 1) { f = function (a) { return a * a + c; }; lab = "A² + " + c; } else { f = function (a) { return a * (a + 1); }; lab = "A(A + 1)"; }
    var a0 = ri(r, 1, 4), dA = ri(r, 1, 2); var A = [], B = []; for (var i = 0; i < 5; i++) { A.push(a0 + dA * i); B.push(f(A[i])); }
    var xi = pick(r, [3, 4]); var correct = B[xi]; var cands = [correct + 2, correct - 2, correct + A[xi], f(A[xi] + 1), B[xi - 1] + (B[xi - 1] - B[xi - 2]), correct + 1, correct - 1];
    var ob = build(r, correct, cands, { positive: true, step: 1 });
    return Q("der-tabel", { q: "Perhatikan tabel berikut. Nilai X adalah…", qh: tableHtml(A, B, xi, 1), o: ob.o, a: ob.a,
      e: "Selisih kolom B tidak tetap tetapi selisih keduanya tetap → hubungan kuadrat. Uji: B = " + lab + " (A = " + A[0] + " → " + B[0] + "). Untuk A = " + A[xi] + ", B = " + correct + ".",
      h: "Bandingkan B dengan A²: " + A.slice(0, 3).map(function (a, i) { return B[i] + " vs " + a * a; }).join(", ") + ".", val: correct });
  });
  reg("der-tabel", "tbl-exp", function (r) {
    var off = ri(r, 0, 1) ? -1 : 1; var A = [1, 2, 3, 4, 5].slice(0, 5); var B = A.map(function (a) { return Math.pow(2, a + 1) + off; }); var xi = pick(r, [3, 4]); var correct = B[xi];
    var ob = build(r, correct, [correct + 2, correct - 2, correct + 4, B[xi - 1] * 2 - off * -1, B[xi - 1] + (B[xi - 1] - B[xi - 2]), correct + off], { positive: true, step: 1 });
    return Q("der-tabel", { q: "Perhatikan tabel berikut. Nilai X adalah…", qh: tableHtml(A, B, xi, 1), o: ob.o, a: ob.a,
      e: "Selisih kolom B berlipat dua (" + (B[1] - B[0]) + ", " + (B[2] - B[1]) + ", …) → hubungan eksponen: B = 2^(A+1) " + (off > 0 ? "+ " : "− ") + "1. Untuk A = " + A[xi] + ", B = " + correct + ".",
      h: "Selisih ΔB berlipat dua tiap baris → bandingkan dengan 2ᴬ.", val: correct });
  });
  reg("der-tabel", "tbl-distractor", function (r) {
    var fibs = [[2, 3, 5, 8, 13], [1, 2, 3, 5, 8], [3, 5, 8, 13, 21]]; var A = pick(r, fibs); var start = ri(r, 3, 6); var B = [start]; var d = ri(r, 2, 4); for (var i = 0; i < 4; i++) { B.push(B[i] + d); d *= 2; }
    var d0 = B[1] - B[0]; var correct = B[4]; var ob = build(r, correct, [correct - 4, correct + 4, B[3] + (B[3] - B[2]) + 8, correct + 8, B[3] + B[3] - B[2]], { positive: true, step: 2 });
    return Q("der-tabel", { q: "Perhatikan tabel berikut. Nilai X adalah…", qh: tableHtml(A, B, 4, 1), o: ob.o, a: ob.a,
      e: "Kolom A adalah bilangan Fibonacci tetapi tidak menentukan kolom B. Selisih kolom B: " + (B[1] - B[0]) + ", " + (B[2] - B[1]) + ", " + (B[3] - B[2]) + " (berlipat dua) → selisih berikutnya " + (B[4] - B[3]) + " sehingga X = " + correct + ".",
      h: "Abaikan kolom A (pengecoh) dan hitung selisih kolom B saja.", val: correct });
  });

  /* ======================= PERBANDINGAN KUANTITATIF ======================= */
  var KQ = ["P > Q", "P < Q", "P = Q", "Hubungan P dan Q tidak dapat ditentukan"];
  function kq(sub, q, ans, e, h, extra) { var o = { q: q, o: KQ.slice(), a: ans, fixed: true, e: e, h: h }; for (var k in (extra || {})) o[k] = extra[k]; return Q(sub, o); }
  reg("kuan-dua", "k-frac", function (r) {
    var b = ri(r, 3, 9), d = ri(r, 3, 9), a = ri(r, 1, b - 1), c = ri(r, 1, d - 1); var l = a * d, rr = c * b; var ans = l > rr ? 0 : l < rr ? 1 : 2;
    return kq("kuan-dua", "P = " + a + "/" + b + " dan Q = " + c + "/" + d + ". Hubungan P dan Q adalah…", ans, "Kali silang: " + a + " × " + d + " = " + l + " dan " + c + " × " + b + " = " + rr + (ans === 0 ? " → P lebih besar." : ans === 1 ? " → Q lebih besar." : " → sama besar."), "Kali silang, tidak perlu mengubah ke desimal.");
  });
  reg("kuan-dua", "k-pct", function (r) {
    var y1 = pick(r, [80, 100, 120, 150, 200, 250]), y2 = pick(r, [80, 100, 120, 150, 200, 250]), p1 = pick(r, [10, 20, 25, 30, 40, 50]), p2 = pick(r, [10, 20, 25, 30, 40, 50]);
    var P = p1 * y1 / 100, Qv = p2 * y2 / 100; var ans = P > Qv ? 0 : P < Qv ? 1 : 2;
    return kq("kuan-dua", "P = " + p1 + "% dari " + y1 + " dan Q = " + p2 + "% dari " + y2 + ". Hubungan P dan Q adalah…", ans, "P = " + P + " dan Q = " + Qv + (ans === 2 ? " sehingga sama besar." : ans === 0 ? " sehingga P lebih besar." : " sehingga Q lebih besar."), "Hitung masing-masing; gunakan pecahan 1/4, 1/5, 1/10 untuk mempercepat.");
  });
  reg("kuan-dua", "k-pow", function (r) {
    var pairs = [[3, 4, 4, 3], [2, 10, 10, 3], [5, 3, 3, 5], [2, 8, 8, 2], [3, 5, 5, 3], [2, 6, 6, 2], [4, 4, 2, 9], [7, 2, 2, 7]]; var p = pick(r, pairs); var P = Math.pow(p[0], p[1]), Qv = Math.pow(p[2], p[3]); var ans = P > Qv ? 0 : P < Qv ? 1 : 2;
    return kq("kuan-dua", "P = " + p[0] + "^" + p[1] + " dan Q = " + p[2] + "^" + p[3] + ". Hubungan P dan Q adalah…", ans, "P = " + ths(P) + " dan Q = " + ths(Qv) + ".", "Hitung kedua pangkat; hafal 2¹⁰ = 1.024, 3⁴ = 81, 5³ = 125, 3⁵ = 243.");
  });
  reg("kuan-dua", "k-root", function (r) {
    var n = ri(r, 4, 12); var d = pick(r, [-1, 1, 2, 0]); var N = n * n + d; var ans = d > 0 ? 0 : d < 0 ? 1 : 2; if (d === 2) ans = 0;
    return kq("kuan-dua", "P = √" + N + " dan Q = " + n + ". Hubungan P dan Q adalah…", ans, "Kuadratkan kedua ruas: " + N + " dibanding " + n * n + (ans === 0 ? " → P lebih besar." : ans === 1 ? " → Q lebih besar." : " → sama."), "Bandingkan isi akar dengan kuadrat bilangan.");
  });
  reg("kuan-dua", "k-var", function (r) {
    var t = ri(r, 0, 3);
    if (t === 0) { var a = ri(r, 2, 4), b = a + ri(r, 1, 3); return kq("kuan-dua", "x > 0. P = x/" + a + " dan Q = x/" + b + ". Hubungan P dan Q adalah…", 0, "Karena x positif, pecahan dengan penyebut lebih kecil bernilai lebih besar: 1/" + a + " > 1/" + b + ". Uji x = " + a * b + ": P = " + b + ", Q = " + a + ".", "Uji satu nilai positif sederhana."); }
    if (t === 1) return kq("kuan-dua", "x adalah bilangan positif. P = x² dan Q = x. Hubungan P dan Q adalah…", 3, "x = 0,5 → P = 0,25 < Q = 0,5; x = 2 → P = 4 > Q = 2. Dua nilai uji memberi hasil berbeda.", "Uji x = 0,5 dan x = 2 (pecahan dan bilangan besar).");
    if (t === 2) return kq("kuan-dua", "x adalah bilangan real. P = x² dan Q = 0. Hubungan P dan Q adalah…", 3, "x² selalu ≥ 0; bila x = 0 maka P = Q, bila x ≠ 0 maka P > Q. Hasil bergantung pada x.", "Uji x = 0 dan x = 1.");
    var k = ri(r, 2, 5); return kq("kuan-dua", "x > 1. P = x dan Q = x/" + k + ". Hubungan P dan Q adalah…", 0, "Karena x positif, x lebih besar daripada x/" + k + ". Uji x = " + k + ": P = " + k + " dan Q = 1.", "Uji satu nilai.");
  });
  reg("kuan-dua", "k-sum", function (r) {
    var p = pick(r, [[1, 3, 1, 4, 1, 2], [1, 2, 1, 3, 3, 4], [2, 3, 1, 6, 5, 6], [1, 4, 1, 5, 1, 2]]); var P = p[0] / p[1] + p[2] / p[3], Qv = p[4] / p[5]; var ans = P > Qv + 1e-9 ? 0 : P < Qv - 1e-9 ? 1 : 2;
    return kq("kuan-dua", "P = " + p[0] + "/" + p[1] + " + " + p[2] + "/" + p[3] + " dan Q = " + p[4] + "/" + p[5] + ". Hubungan P dan Q adalah…", ans, "P = " + fs(fadd(fr(p[0], p[1]), fr(p[2], p[3]))) + " dan Q = " + fs(fr(p[4], p[5])) + ".", "Samakan penyebut lalu bandingkan.");
  });
  reg("kuan-tiga", "k3-order", function (r) {
    var vals = shuffle(r, [{ s: "0,25", v: 0.25 }, { s: "1/5", v: 0.2 }, { s: "22%", v: 0.22 }, { s: "3/8", v: 0.375 }, { s: "0,3", v: 0.3 }, { s: "35%", v: 0.35 }, { s: "2/7", v: 2 / 7 }, { s: "0,28", v: 0.28 }]).slice(0, 3);
    var names = ["P", "Q", "R"]; vals.forEach(function (x, i) { x.n = names[i]; }); var sorted = vals.slice().sort(function (a, b) { return b.v - a.v; }); var correct = sorted.map(function (x) { return x.n; }).join(" > ");
    var perms = [["P", "Q", "R"], ["P", "R", "Q"], ["Q", "P", "R"], ["Q", "R", "P"], ["R", "P", "Q"], ["R", "Q", "P"]].map(function (p) { return p.join(" > "); }); var s = buildStr(r, correct, perms.filter(function (x) { return x !== correct; }));
    return Q("kuan-tiga", { q: "P = " + vals[0].s + ", Q = " + vals[1].s + ", R = " + vals[2].s + ". Urutan dari yang terbesar ke terkecil adalah…", o: s.o, a: s.a, e: "Ubah ke desimal: " + vals.map(function (x) { return x.n + " = " + dec(Math.round(x.v * 1000) / 1000); }).join(", ") + " → " + correct + ".", h: "Ubah semuanya ke persen atau desimal lalu urutkan.", fixed: false });
  });
  reg("kuan-tiga", "k3-max", function (r) {
    var vals = shuffle(r, [{ s: "√50", v: Math.sqrt(50) }, { s: "7", v: 7 }, { s: "2³", v: 8 }, { s: "3²", v: 9 }, { s: "√40", v: Math.sqrt(40) }, { s: "6,5", v: 6.5 }, { s: "5√2", v: 5 * Math.SQRT2 }, { s: "2⁴/2", v: 8 }]).slice(0, 3);
    var seen = {}; vals = vals.filter(function (x) { var k = Math.round(x.v * 1000); if (seen[k]) return false; seen[k] = 1; return true; }); if (vals.length < 3) return G["kuan-tiga"][1].fn(r);
    var names = ["P", "Q", "R"]; vals.forEach(function (x, i) { x.n = names[i]; }); var max = vals.reduce(function (a, b) { return b.v > a.v ? b : a; }); var asked = r() < 0.5; var best = asked ? max : vals.reduce(function (a, b) { return b.v < a.v ? b : a; });
    var o = ["P", "Q", "R", "P = Q", "Tidak dapat ditentukan"]; 
    return Q("kuan-tiga", { q: "P = " + vals[0].s + ", Q = " + vals[1].s + ", R = " + vals[2].s + ". Yang bernilai paling " + (asked ? "besar" : "kecil") + " adalah…", o: ["P", "Q", "R", "P dan Q sama besar", "Tidak dapat ditentukan"], a: ["P", "Q", "R"].indexOf(best.n), fixed: true, e: vals.map(function (x) { return x.n + " ≈ " + dec(Math.round(x.v * 100) / 100); }).join(", ") + " → " + best.n + " paling " + (asked ? "besar" : "kecil") + ".", h: "Ubah semua ke desimal (√2 ≈ 1,41; √5 ≈ 2,24; √10 ≈ 3,16)." });
  });

  /* ======================= SOAL CERITA ======================= */
  reg("cer-usia", "age-ratio", function (r) {
    var x = ri(r, 6, 16), k = pick(r, [3, 4]), t = ri(r, 3, 8); var S = x + k * x + 2 * t;
    var ob = build(r, x, [x + 1, x - 1, x + 2, (S - 2 * t) / (k + 1) + t, Math.round(S / (k + 1)), x * k], { positive: true, step: 1 });
    return Q("cer-usia", { q: "Usia ayah " + k + " kali usia anak. " + t + " tahun lagi jumlah usia mereka " + S + " tahun. Usia anak sekarang adalah… tahun.", o: ob.o, a: ob.a, e: "Misal anak = x, ayah = " + k + "x. (x + " + t + ") + (" + k + "x + " + t + ") = " + S + " → " + (k + 1) + "x = " + (S - 2 * t) + " → x = " + x + ".", h: "Jumlah usia sekarang = " + S + " − 2 × " + t + " = " + (S - 2 * t) + " = " + (k + 1) + "x → x = " + x + ".", val: x });
  });
  reg("cer-usia", "age-future", function (r) {
    var B = ri(r, 8, 14), k = pick(r, [2, 3]); var t = ri(r, 4, 12); var A = k * B + (k - 1) * t; if (A > 60) return G["cer-usia"][1].fn(r);
    var ob = build(r, t, [t + 1, t - 1, t + 2, t - 2, A - B, A - k * B], { positive: true, step: 1 });
    return Q("cer-usia", { q: "Usia ayah sekarang " + A + " tahun dan usia anaknya " + B + " tahun. Berapa tahun lagi usia ayah menjadi " + k + " kali usia anak?", o: ob.o, a: ob.a, e: A + " + t = " + k + "(" + B + " + t) → " + A + " + t = " + k * B + " + " + k + "t → " + (A - k * B) + " = " + (k - 1) + "t → t = " + t + ".", h: "Selisih usia tetap (" + (A - B) + "). Saat ayah " + k + " kali anak, usia anak = selisih ÷ " + (k - 1) + " = " + (A - B) / (k - 1) + " tahun; selisih dengan usia sekarang = " + t + ".", val: t });
  });
  reg("cer-jarak", "meet", function (r) {
    var v1 = pick(r, [30, 40, 45, 50, 60]), v2 = pick(r, [40, 50, 55, 60, 70]); var t = ri(r, 2, 5); var D = (v1 + v2) * t;
    var ob = build(r, t, [t + 1, t - 1, D / v1, D / v2, Math.round(D / (v2 - v1 || 1)), t + 2], { positive: true, step: 1 });
    return Q("cer-jarak", { q: "Dua kendaraan berangkat bersamaan dari dua kota yang berjarak " + D + " km, saling mendekati dengan kecepatan " + v1 + " km/jam dan " + v2 + " km/jam. Mereka berpapasan setelah… jam.", o: ob.o, a: ob.a, e: "Kecepatan gabungan = " + v1 + " + " + v2 + " = " + (v1 + v2) + " km/jam. Waktu = " + D + " ÷ " + (v1 + v2) + " = " + t + " jam.", h: "Berpapasan → jumlahkan kecepatan; menyusul → kurangkan.", val: t, ev: D + "/(" + v1 + "+" + v2 + ")" });
  });
  reg("cer-jarak", "chase", function (r) {
    var v1 = pick(r, [30, 40, 45, 50]), v2 = v1 + pick(r, [10, 15, 20]); var head = ri(r, 1, 3); var t = ri(r, 2, 6); var D = v1 * head; var tt = D / (v2 - v1);
    if (tt !== Math.floor(tt)) return G["cer-jarak"][1].fn(r);
    var ob = build(r, tt, [tt + 1, tt - 1, tt + head, D / v2, D / v1, tt * 2], { positive: true, step: 1 });
    return Q("cer-jarak", { q: "Kendaraan A berangkat dengan kecepatan " + v1 + " km/jam. " + head + " jam kemudian, kendaraan B menyusul dari tempat yang sama dengan kecepatan " + v2 + " km/jam. B menyusul A setelah berjalan… jam.", o: ob.o, a: ob.a, e: "Jarak awal = " + v1 + " × " + head + " = " + D + " km. Selisih kecepatan = " + (v2 - v1) + " km/jam. Waktu = " + D + " ÷ " + (v2 - v1) + " = " + tt + " jam.", h: "Menyusul: jarak awal ÷ selisih kecepatan.", val: tt, ev: D + "/(" + v2 + "-" + v1 + ")" });
  });
  reg("cer-jarak", "avg-speed", function (r) {
    var pairs = [[60, 40], [30, 20], [90, 60], [40, 60], [20, 30], [80, 120], [45, 60], [30, 60]]; var p = pick(r, pairs); var v = 2 * p[0] * p[1] / (p[0] + p[1]); if (v !== Math.floor(v)) return G["cer-jarak"][2].fn(r);
    var ob = build(r, v, [(p[0] + p[1]) / 2, v + 2, v - 2, v + 1, v - 1, Math.round(Math.sqrt(p[0] * p[1]))], { positive: true, step: 1 });
    return Q("cer-jarak", { q: "Seorang pengendara pergi dengan kecepatan " + p[0] + " km/jam dan pulang melalui rute yang sama dengan kecepatan " + p[1] + " km/jam. Kecepatan rata-rata seluruh perjalanan adalah… km/jam.", o: ob.o, a: ob.a, e: "Misal jarak sekali jalan d. Waktu total = d/" + p[0] + " + d/" + p[1] + ". Kecepatan rata-rata = 2d ÷ waktu total = " + v + " km/jam.", h: "Rumus: 2·v1·v2 ÷ (v1 + v2) = 2 × " + p[0] + " × " + p[1] + " ÷ " + (p[0] + p[1]) + " = " + v + ". Bukan rata-rata hitung (" + (p[0] + p[1]) / 2 + ").", val: v, ev: "2*" + p[0] + "*" + p[1] + "/(" + p[0] + "+" + p[1] + ")" });
  });
  reg("cer-kerja", "work2", function (r) {
    var pr = pick(r, [[6, 12], [10, 15], [12, 24], [20, 30], [15, 30], [8, 24], [9, 18], [12, 36], [14, 21]]); var t = pr[0] * pr[1] / (pr[0] + pr[1]); if (t !== Math.floor(t)) return G["cer-kerja"][0].fn(r);
    var ob = build(r, t, [(pr[0] + pr[1]) / 2, t + 1, t - 1, t + 2, pr[0] - 2, pr[1] / 2], { positive: true, step: 1 });
    return Q("cer-kerja", { q: "Budi dapat menyelesaikan suatu pekerjaan dalam " + pr[0] + " hari, sedangkan Wawan dalam " + pr[1] + " hari. Jika keduanya bekerja bersama, pekerjaan selesai dalam… hari.", o: ob.o, a: ob.a, e: "Laju = 1/" + pr[0] + " + 1/" + pr[1] + " = " + fs(fadd(fr(1, pr[0]), fr(1, pr[1]))) + " per hari → waktu " + t + " hari.", h: "Dua pekerja: (t1 × t2) ÷ (t1 + t2) = " + pr[0] * pr[1] + " ÷ " + (pr[0] + pr[1]) + " = " + t + ".", val: t, ev: pr[0] + "*" + pr[1] + "/(" + pr[0] + "+" + pr[1] + ")" });
  });
  reg("cer-kerja", "work3", function (r) {
    var s = pick(r, [[6, 12, 4], [10, 15, 30], [12, 24, 8], [20, 30, 60], [6, 3, 2], [12, 12, 6], [8, 8, 4]]); var rate = fadd(fadd(fr(1, s[0]), fr(1, s[1])), fr(1, s[2])); var t = { n: rate.d, d: rate.n }; var tv = t.n / t.d; if (tv !== Math.floor(tv)) return G["cer-kerja"][1].fn(r);
    var ob = build(r, tv, [tv + 1, tv - 1, tv * 2, Math.round((s[0] + s[1] + s[2]) / 3), tv + 2], { positive: true, step: 1 });
    return Q("cer-kerja", { q: "A, B, dan C masing-masing dapat menyelesaikan suatu pekerjaan dalam " + s[0] + " jam, " + s[1] + " jam, dan " + s[2] + " jam. Jika bekerja bersama, pekerjaan selesai dalam… jam.", o: ob.o, a: ob.a, e: "Laju gabungan = 1/" + s[0] + " + 1/" + s[1] + " + 1/" + s[2] + " = " + fs(rate) + " per jam → waktu = " + tv + " jam.", h: "Samakan penyebut dengan KPK lalu jumlahkan laju; waktu = 1 ÷ laju.", val: tv, ev: "1/(1/" + s[0] + "+1/" + s[1] + "+1/" + s[2] + ")" });
  });
  reg("cer-kerja", "pipe", function (r) {
    var pr = pick(r, [[6, 12], [4, 12], [10, 15], [3, 6], [5, 20], [8, 24]]); var rate = fadd(fr(1, pr[0]), fr(-1, pr[1])); var tv = rate.d / rate.n; if (tv !== Math.floor(tv)) return G["cer-kerja"][2].fn(r);
    var ob = build(r, tv, [pr[0] + pr[1], tv + 2, tv - 1, pr[1] - pr[0], tv * 2], { positive: true, step: 1 });
    return Q("cer-kerja", { q: "Sebuah bak kosong diisi pipa A hingga penuh dalam " + pr[0] + " jam. Bila terdapat pipa B yang dapat mengosongkan bak penuh dalam " + pr[1] + " jam, dan keduanya dibuka bersamaan, bak penuh dalam… jam.", o: ob.o, a: ob.a, e: "Laju bersih = 1/" + pr[0] + " − 1/" + pr[1] + " = " + fs(rate) + " per jam → " + tv + " jam.", h: "Pengisi dan pembuang: kurangkan lajunya.", val: tv, ev: "1/(1/" + pr[0] + "-1/" + pr[1] + ")" });
  });
  reg("cer-aritsos", "disc-chain", function (r) {
    var price = pick(r, [100000, 150000, 200000, 250000, 400000, 500000]), d1 = pick(r, [10, 20, 25, 30, 40]), d2 = pick(r, [10, 20, 25, 30]); var fin = price * (1 - d1 / 100) * (1 - d2 / 100); if (fin !== Math.floor(fin)) return G["cer-aritsos"][0].fn(r);
    var cands = [price * (1 - (d1 + d2) / 100), Math.round(fin + price * 0.02), Math.round(fin - price * 0.02), price * (1 - d1 / 100) - price * d2 / 100 * 0 - price * (d2 / 100) * 0, Math.round(price * (1 - d1 / 100) * (1 - d2 / 100) + 5000)];
    var ob = build(r, fin, cands, { fmt: rp, positive: true, step: 5000 });
    return Q("cer-aritsos", { q: "Sebuah barang seharga " + rp(price) + " mendapat diskon " + d1 + "% lalu diskon tambahan " + d2 + "%. Harga akhir barang adalah…", o: ob.o, a: ob.a, e: ths(price) + " × " + dec(1 - d1 / 100) + " = " + ths(price * (1 - d1 / 100)) + "; × " + dec(1 - d2 / 100) + " = " + ths(fin) + ".", h: "Kalikan faktor: " + dec(1 - d1 / 100) + " × " + dec(1 - d2 / 100) + " = " + dec(Math.round((1 - d1 / 100) * (1 - d2 / 100) * 10000) / 10000) + ". Diskon beruntun bukan dijumlahkan (" + (d1 + d2) + "%).", val: fin, ev: price + "*(1-" + d1 + "/100)*(1-" + d2 + "/100)" });
  });
  reg("cer-aritsos", "profit", function (r) {
    var buy = pick(r, [80000, 100000, 120000, 160000, 200000, 250000]); var pct = pick(r, [10, 15, 20, 25, 30, 40]); var sell = buy * (1 + pct / 100); if (sell !== Math.floor(sell)) return G["cer-aritsos"][1].fn(r);
    var ob = build(r, pct, [Math.round((sell - buy) / sell * 100), pct + 5, pct - 5, pct + 10, 100 - pct], { fmt: function (v) { return v + "%"; }, positive: true, step: 5 });
    return Q("cer-aritsos", { q: "Seorang pedagang membeli barang seharga " + rp(buy) + " dan menjualnya seharga " + rp(sell) + ". Persentase keuntungannya adalah…", o: ob.o, a: ob.a, e: "Untung = " + ths(sell - buy) + ". Persentase = " + ths(sell - buy) + " ÷ " + ths(buy) + " × 100% = " + pct + "%.", h: "Untung selalu dibandingkan dengan harga BELI, bukan harga jual.", val: pct, ev: "(" + sell + "-" + buy + ")/" + buy + "*100" });
  });
  reg("cer-aritsos", "interest", function (r) {
    var M = pick(r, [2000000, 3000000, 5000000, 8000000]), i = pick(r, [6, 8, 10, 12, 15]), mo = pick(r, [3, 6, 9, 12, 18]); var b = M * i / 100 * mo / 12; if (b !== Math.floor(b)) return G["cer-aritsos"][2].fn(r);
    var ob = build(r, b, [b * 2, b / 2, M * i / 100, b + 50000, b - 50000, M * i / 100 * mo], { fmt: rp, positive: true, step: 10000 });
    return Q("cer-aritsos", { q: "Seseorang menabung " + rp(M) + " dengan bunga tunggal " + i + "% per tahun. Bunga yang diperoleh setelah " + mo + " bulan adalah…", o: ob.o, a: ob.a, e: "Bunga = " + ths(M) + " × " + i + "% × " + mo + "/12 = " + ths(b) + ".", h: "Ubah bulan menjadi bagian tahun (" + mo + "/12) sebelum mengalikan.", val: b, ev: M + "*" + i + "/100*" + mo + "/12" });
  });
  reg("cer-aritsos", "mix", function (r) {
    var v1 = pick(r, [10, 20, 30, 40]), c1 = pick(r, [20, 30, 40]), v2 = pick(r, [10, 20, 30]), c2 = pick(r, [50, 60, 70, 80]); var kad = (v1 * c1 + v2 * c2) / (v1 + v2); if (kad !== Math.floor(kad)) return G["cer-aritsos"][3].fn(r);
    var ob = build(r, kad, [(c1 + c2) / 2, kad + 5, kad - 5, kad + 2, kad - 2, c1 + 10], { fmt: function (v) { return dec(v) + "%"; }, positive: true, step: 2 });
    return Q("cer-aritsos", { q: "Sebanyak " + v1 + " liter larutan dengan kadar " + c1 + "% dicampur dengan " + v2 + " liter larutan berkadar " + c2 + "%. Kadar campuran adalah…", o: ob.o, a: ob.a, e: "Zat = " + v1 * c1 / 100 + " + " + v2 * c2 / 100 + " = " + (v1 * c1 + v2 * c2) / 100 + " liter dalam " + (v1 + v2) + " liter → " + kad + "%.", h: "Rata-rata berbobot: (" + v1 + "×" + c1 + " + " + v2 + "×" + c2 + ") ÷ " + (v1 + v2) + ". Jangan merata-ratakan kedua kadar biasa.", val: kad, ev: "(" + v1 + "*" + c1 + "+" + v2 + "*" + c2 + ")/(" + (v1 + v2) + ")" });
  });
  reg("cer-aritsos", "avg-new", function (r) {
    var n = ri(r, 4, 9), m = ri(r, 70, 85), m2 = m + ri(r, 1, 4); var nv = m2 * (n + 1) - m * n;
    var ob = build(r, nv, [m2, nv + n, nv - n, nv + 5, nv - 5, m2 * 2 - m], { positive: true, step: 1 });
    return Q("cer-aritsos", { q: "Rata-rata nilai " + n + " siswa adalah " + m + ". Setelah satu siswa lagi bergabung, rata-ratanya menjadi " + m2 + ". Nilai siswa yang baru bergabung adalah…", o: ob.o, a: ob.a, e: "Total baru = " + m2 + " × " + (n + 1) + " = " + m2 * (n + 1) + "; total lama = " + m + " × " + n + " = " + m * n + "; nilai baru = " + nv + ".", h: "Nilai baru = rata-rata baru + (selisih rata-rata) × jumlah semula = " + m2 + " + " + (m2 - m) + " × " + n + " = " + nv + ".", val: nv, ev: m2 + "*" + (n + 1) + "-" + m + "*" + n });
  });
  reg("cer-persamaan", "spldv", function (r) {
    var p = ri(r, 2, 9) * 1000, b = ri(r, 2, 9) * 1000; var a1 = ri(r, 2, 4), a2 = a1 + ri(r, 1, 2); var e1 = a1 * p + a2 * b, e2 = a2 * p + a1 * b; var sum = p + b; if (sum !== (e1 + e2) / (a1 + a2)) return G["cer-persamaan"][0].fn(r);
    var ob = build(r, sum, [sum + 1000, sum - 1000, p, b, sum + 2000, e1 - e2 + 5000], { fmt: rp, positive: true, step: 1000 });
    return Q("cer-persamaan", { q: "Harga " + a1 + " pensil dan " + a2 + " buku adalah " + rp(e1) + ", sedangkan harga " + a2 + " pensil dan " + a1 + " buku adalah " + rp(e2) + ". Harga 1 pensil dan 1 buku adalah…", o: ob.o, a: ob.a, e: "Eliminasi menghasilkan pensil = " + rp(p) + " dan buku = " + rp(b) + ", sehingga jumlahnya " + rp(sum) + ".", h: "Jumlahkan kedua persamaan: " + (a1 + a2) + " pensil + " + (a1 + a2) + " buku = " + rp(e1 + e2) + " → 1 pensil + 1 buku = " + rp(sum) + ".", val: sum, ev: "(" + e1 + "+" + e2 + ")/(" + a1 + "+" + a2 + ")" });
  });
  reg("cer-persamaan", "set", function (r) {
    var N = pick(r, [40, 45, 50, 60]), A = ri(r, 20, N - 8), B = ri(r, 15, N - 8), both = ri(r, 5, Math.min(A, B) - 2); var either = A + B - both; if (either > N) return G["cer-persamaan"][1].fn(r); var neither = N - either; var ask = ri(r, 0, 2); var res = ask === 0 ? neither : ask === 1 ? A - both : either;
    var lbl = ["tidak menyukai keduanya", "hanya menyukai matematika", "menyukai matematika atau fisika (minimal salah satu)"][ask];
    var ob = build(r, res, [res + 1, res - 1, res + 3, res - 3, both, neither + both].filter(function (x) { return x >= 0; }), { step: 1 });
    return Q("cer-persamaan", { q: "Dari " + N + " siswa, " + A + " menyukai matematika, " + B + " menyukai fisika, dan " + both + " menyukai keduanya. Banyak siswa yang " + lbl + " adalah…", o: ob.o, a: ob.a, e: "n(M ∪ F) = " + A + " + " + B + " − " + both + " = " + either + ". " + (ask === 0 ? "Tidak keduanya = " + N + " − " + either + " = " + neither : ask === 1 ? "Hanya matematika = " + A + " − " + both + " = " + (A - both) : "Salah satu atau keduanya = " + either) + ".", h: "n(A∪B) = n(A) + n(B) − n(A∩B). Gambar diagram Venn bila perlu.", val: res });
  });

  /* ======================= FIGURAL (SVG) ======================= */
  var COL = { b: "#1F4E9C", g: "#1E8449", o: "#E67E22", r: "#C0392B", gr: "#6B7280" };
  function svg(w, h, body) { return "<svg viewBox=\"0 0 " + w + " " + h + "\" width=\"" + w + "\" height=\"" + h + "\" role=\"img\" xmlns=\"http://www.w3.org/2000/svg\">" + body + "</svg>"; }
  function cellBox(x, y, s, extra) { return "<rect x=\"" + x + "\" y=\"" + y + "\" width=\"" + s + "\" height=\"" + s + "\" rx=\"6\" fill=\"#fff\" stroke=\"#9CA3AF\" stroke-width=\"2\"/>" + (extra || ""); }
  function shp(kind, cx, cy, s, col, rot, filled) {
    var f = filled === false ? "#fff" : col; var st = "fill=\"" + f + "\" stroke=\"" + col + "\" stroke-width=\"3\"";
    if (kind === "circle") return "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + s * 0.45 + "\" " + st + "/>";
    if (kind === "square") return "<rect x=\"" + (cx - s * 0.4) + "\" y=\"" + (cy - s * 0.4) + "\" width=\"" + s * 0.8 + "\" height=\"" + s * 0.8 + "\" " + st + "/>";
    if (kind === "diamond") return "<polygon points=\"" + cx + "," + (cy - s * 0.5) + " " + (cx + s * 0.5) + "," + cy + " " + cx + "," + (cy + s * 0.5) + " " + (cx - s * 0.5) + "," + cy + "\" " + st + "/>";
    return "<polygon points=\"" + cx + "," + (cy - s * 0.5) + " " + (cx - s * 0.5) + "," + (cy + s * 0.42) + " " + (cx + s * 0.5) + "," + (cy + s * 0.42) + "\" transform=\"rotate(" + (rot || 0) + " " + cx + " " + cy + ")\" " + st + "/>";
  }
  function dotCell(pos, filled, col, S) { var m = S * 0.25, p = { TL: [m, m], TR: [S - m, m], BR: [S - m, S - m], BL: [m, S - m], C: [S / 2, S / 2], T: [S / 2, m], B: [S / 2, S - m], L: [m, S / 2], R: [S - m, S / 2] }[pos]; return "<circle cx=\"" + p[0] + "\" cy=\"" + p[1] + "\" r=\"" + S * 0.12 + "\" fill=\"" + (filled ? col : "#fff") + "\" stroke=\"" + col + "\" stroke-width=\"3\"/>"; }
  function figOptions(items) { return items; }

  reg("fig-serial", "fig-dot", function (r) {
    var S = 64, G4 = ["TL", "TR", "BR", "BL"], cw = r() < 0.5, alt = r() < 0.6; var order = cw ? G4 : [G4[0], G4[3], G4[2], G4[1]]; var start = ri(r, 0, 3);
    var seq = []; for (var i = 0; i < 4; i++) seq.push({ pos: order[(start + i) % 4], f: alt ? i % 2 === 0 : true }); var ans = seq[3];
    var q = ""; for (var j = 0; j < 3; j++) q += "<g transform=\"translate(" + (j * 76 + 6) + ",6)\">" + cellBox(0, 0, S, dotCell(seq[j].pos, seq[j].f, COL.b, S)) + "</g>";
    q += "<g transform=\"translate(" + (3 * 76 + 6) + ",6)\">" + cellBox(0, 0, S, "<text x=\"" + S / 2 + "\" y=\"" + (S / 2 + 10) + "\" font-size=\"30\" font-weight=\"700\" fill=\"#E5A91A\" text-anchor=\"middle\">?</text>") + "</g>";
    var wrongs = []; var all = ["TL", "TR", "BR", "BL", "C"]; all.forEach(function (p) { [true, false].forEach(function (f) { if (!(p === ans.pos && f === ans.f)) wrongs.push({ pos: p, f: f }); }); });
    var pickW = shuffle(r, wrongs.filter(function (w) { return w.pos === ans.pos || w.f === ans.f || true; })).slice(0, 4); var optsArr = shuffle(r, [ans].concat(pickW)); var opts = optsArr.map(function (o) { return svg(S + 4, S + 4, "<g transform=\"translate(2,2)\">" + cellBox(0, 0, S, dotCell(o.pos, o.f, COL.b, S)) + "</g>"); });
    return Q("fig-serial", { q: "Perhatikan pola gambar berikut. Gambar keempat adalah…", qh: svg(3 * 76 + S + 12, S + 12, q), o: opts, a: optsArr.indexOf(ans), html: true, e: "Posisi titik berpindah satu sudut tiap langkah (" + (cw ? "searah" : "berlawanan arah") + " jarum jam)" + (alt ? " dan isinya bergantian penuh–kosong" : "") + ". Maka gambar keempat: titik di " + { TL: "kiri atas", TR: "kanan atas", BR: "kanan bawah", BL: "kiri bawah" }[ans.pos] + ", " + (ans.f ? "penuh" : "kosong") + ".", h: "Lacak posisi dan isi terpisah, lalu eliminasi opsi per fitur." });
  });
  reg("fig-serial", "fig-rot", function (r) {
    var S = 64, step = pick(r, [90, 180, 270]); var col = pick(r, [COL.b, COL.g, COL.o]); var start = pick(r, [0, 90]); var rots = [0, 1, 2, 3].map(function (i) { return (start + step * i) % 360; });
    var q = ""; for (var j = 0; j < 3; j++) q += "<g transform=\"translate(" + (j * 76 + 6) + ",6)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, col, rots[j], true)) + "</g>";
    q += "<g transform=\"translate(" + (3 * 76 + 6) + ",6)\">" + cellBox(0, 0, S, "<text x=\"" + S / 2 + "\" y=\"" + (S / 2 + 10) + "\" font-size=\"30\" font-weight=\"700\" fill=\"#E5A91A\" text-anchor=\"middle\">?</text>") + "</g>";
    var ans = rots[3]; var set = [0, 90, 180, 270].filter(function (x) { return x !== ans; }); var oc = [{ rot: ans, col: col }]; set.forEach(function (x) { oc.push({ rot: x, col: col }); }); oc.push({ rot: ans, col: col === COL.b ? COL.g : COL.b }); oc = shuffle(r, oc);
    var opts = oc.map(function (o) { return svg(S + 4, S + 4, "<g transform=\"translate(2,2)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, o.col, o.rot, true)) + "</g>"); });
    var idx = oc.findIndex(function (o) { return o.rot === ans && o.col === col; });
    var dirn = step === 90 ? "90° searah jarum jam" : step === 180 ? "180°" : "90° berlawanan arah jarum jam (270° searah)";
    return Q("fig-serial", { q: "Perhatikan pola gambar berikut. Gambar keempat adalah…", qh: svg(3 * 76 + S + 12, S + 12, q), o: opts, a: idx, html: true, e: "Segitiga berputar " + dirn + " tiap langkah dengan warna tetap, sehingga posisi keempat berotasi " + ans + "° dari posisi awal ke atas.", h: "Tentukan sudut putar antarlangkah dari dua gambar pertama, lalu teruskan; cek juga warna." });
  });
  reg("fig-analogi", "fig-analogi", function (r) {
    var S = 64, rA = pick(r, [0, 90, 180, 270]), d = pick(r, [90, 180, 270]); var toggle = r() < 0.4; var colA = pick(r, [COL.b, COL.g]); var colC = colA === COL.b ? COL.g : COL.b; var rC = pick(r, [0, 90, 180, 270]);
    var B = (rA + d) % 360, ansRot = (rC + d) % 360; var fillA = true, fillB = toggle ? false : true;
    var q = "<g transform=\"translate(6,6)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, colA, rA, fillA)) + "</g><text x=\"84\" y=\"46\" font-size=\"22\" fill=\"#1F3864\">→</text><g transform=\"translate(104,6)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, colA, B, fillB)) + "</g>";
    q += "<text x=\"182\" y=\"44\" font-size=\"13\" font-style=\"italic\" fill=\"#6B7280\">seperti</text><g transform=\"translate(232,6)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, colC, rC, true)) + "</g><text x=\"308\" y=\"46\" font-size=\"22\" fill=\"#1F3864\">→</text><g transform=\"translate(330,6)\">" + cellBox(0, 0, S, "<text x=\"" + S / 2 + "\" y=\"" + (S / 2 + 10) + "\" font-size=\"30\" font-weight=\"700\" fill=\"#E5A91A\" text-anchor=\"middle\">?</text>") + "</g>";
    var correct = { rot: ansRot, col: colC, f: fillB }; var cands = [{ rot: (ansRot + 90) % 360, col: colC, f: fillB }, { rot: (ansRot + 180) % 360, col: colC, f: fillB }, { rot: ansRot, col: colA, f: fillB }, { rot: ansRot, col: colC, f: !fillB }, { rot: rC, col: colC, f: fillB }, { rot: (ansRot + 270) % 360, col: colC, f: fillB }];
    var uniq = []; var seen = {}; seen[correct.rot + correct.col + correct.f] = 1; cands.forEach(function (c) { var k = c.rot + c.col + c.f; if (!seen[k]) { seen[k] = 1; uniq.push(c); } });
    var oc = shuffle(r, [correct].concat(shuffle(r, uniq).slice(0, 4))); var opts = oc.map(function (o) { return svg(S + 4, S + 4, "<g transform=\"translate(2,2)\">" + cellBox(0, 0, S, shp("tri", S / 2, S / 2, 36, o.col, o.rot, o.f)) + "</g>"); });
    return Q("fig-analogi", { q: "Gambar pertama berhubungan dengan gambar kedua. Gambar ketiga berhubungan dengan…", qh: svg(400, S + 12, q), o: opts, a: oc.indexOf(correct), html: true, e: "Hubungan gambar 1 → 2: segitiga diputar " + d + "° " + (toggle ? "dan isinya berubah dari penuh menjadi kosong" : "dengan warna tetap") + ". Terapkan pada gambar 3: putar " + d + "° dari posisi awalnya" + (toggle ? ", ubah menjadi kosong" : "") + ", warna tetap seperti gambar 3.", h: "Rumuskan aturan A → B (rotasi, warna, isi) lalu terapkan persis pada C; jangan ikut mengubah fitur lain." });
  });
  reg("fig-matriks", "fig-latin", function (r) {
    var S = 56, shapes = shuffle(r, ["circle", "square", "tri"]); var cols = shuffle(r, [COL.b, COL.g, COL.o]); var L = [[0, 1, 2], [1, 2, 0], [2, 0, 1]]; var useColor = r() < 0.7;
    var cellSvg = function (ri2, ci) { return shp(shapes[L[ri2][ci]], S / 2, S / 2, 34, useColor ? cols[ri2] : COL.b, 0, true); };
    var q = ""; for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) { var x = b * 66 + 6, y = a * 66 + 6; q += "<g transform=\"translate(" + x + "," + y + ")\">" + cellBox(0, 0, S, a === 2 && b === 2 ? "<text x=\"" + S / 2 + "\" y=\"" + (S / 2 + 9) + "\" font-size=\"28\" font-weight=\"700\" fill=\"#E5A91A\" text-anchor=\"middle\">?</text>" : cellSvg(a, b)) + "</g>"; }
    var ans = { k: shapes[L[2][2]], c: useColor ? cols[2] : COL.b, f: true };
    var pool = []; shapes.concat(["diamond"]).forEach(function (k) { (useColor ? cols : [COL.b]).forEach(function (c) { [true, false].forEach(function (f) { if (!(k === ans.k && c === ans.c && f === true)) pool.push({ k: k, c: c, f: f }); }); }); });
    var near = pool.filter(function (x) { return x.k === ans.k || x.c === ans.c; }); var rest = pool.filter(function (x) { return near.indexOf(x) < 0; });
    var oc = shuffle(r, [ans].concat(shuffle(r, near).slice(0, 3)).concat(shuffle(r, rest.length ? rest : near).slice(0, 1))); var seenK = {}; oc = oc.filter(function (x) { var kk = x.k + x.c + x.f; if (seenK[kk]) return false; seenK[kk] = 1; return true; });
    while (oc.length < 5) { var extra = shuffle(r, pool)[0]; var kk2 = extra.k + extra.c + extra.f; if (!seenK[kk2]) { seenK[kk2] = 1; oc.push(extra); } }
    oc = shuffle(r, oc); var opts = oc.map(function (o) { return svg(S + 4, S + 4, "<g transform=\"translate(2,2)\">" + cellBox(0, 0, S, shp(o.k, S / 2, S / 2, 34, o.c, 0, o.f)) + "</g>"); });
    var nm = { circle: "lingkaran", square: "persegi", tri: "segitiga", diamond: "belah ketupat" };
    return Q("fig-matriks", { q: "Pola pada matriks 3 × 3 berikut mengikuti aturan tertentu. Kotak bertanda ? diisi…", qh: svg(204, 204, q), o: opts, a: oc.indexOf(ans), html: true, e: "Bentuk: setiap baris dan kolom memuat tiga bentuk berbeda tepat satu kali (kotak latin). Pada baris 3 sudah ada " + nm[shapes[L[2][0]]] + " dan " + nm[shapes[L[2][1]]] + ", maka yang belum ada adalah " + nm[ans.k] + "." + (useColor ? " Warna tiap baris sama; baris 3 berwarna " + ({ "#1F4E9C": "biru", "#1E8449": "hijau", "#E67E22": "oranye" })[cols[2]] + "." : ""), h: "Periksa satu fitur demi satu fitur (bentuk dulu, lalu warna) dan eliminasi opsi yang salah fitur." });
  });

  /* ======================= API ======================= */
  function generate(sub, seed, name) {
    var list = G[sub]; if (!list || !list.length) return null;
    var rng = mulberry32(seed >>> 0); var g = name ? list.filter(function (x) { return x.name === name; })[0] : list[Math.floor(rng() * list.length)];
    if (!g) g = list[0];
    var q = null, tries = 0; while (!q && tries < 8) { q = g.fn(rng); tries++; }
    if (!q) return null; q.gen = g.name; q.seed = seed; q.id = "g|" + sub + "|" + g.name + "|" + seed; return q;
  }
  root.TIUGEN = { generate: generate, subs: function () { return Object.keys(G); }, names: function (s) { return (G[s] || []).map(function (x) { return x.name; }); }, mulberry32: mulberry32 };
  if (typeof module !== "undefined") module.exports = root.TIUGEN;
})(typeof window !== "undefined" ? window : globalThis);
