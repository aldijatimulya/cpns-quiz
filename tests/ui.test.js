// Uji asap UI memakai jsdom: node tests/ui.test.js (butuh: npm i jsdom)
const { JSDOM } = require("jsdom"); const path = require("path"); const http = require("http"); const fs = require("fs");
(async () => {
  const root = path.join(__dirname, ".."); const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
  const server = http.createServer((req, res) => { const f = path.join(root, req.url === "/" ? "index.html" : req.url.split("?")[0]); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); } else { res.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); res.end(d); } }); }).listen(0);
  const port = server.address().port;
  const dom = await JSDOM.fromURL("http://localhost:" + port + "/", { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true });
  const { window } = dom; const doc = window.document; let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.log("GAGAL:", m); } };
  window.confirm = () => true; window.alert = () => {}; window.onerror = (m) => { fails++; console.log("JS error:", m); };
  await new Promise(r => setTimeout(r, 400));
  const wait = (ms = 30) => new Promise(r => setTimeout(r, ms));
  const nav = async (h) => { window.location.hash = h; await wait(60); };
  const main = () => doc.getElementById("main");
  ok(main().textContent.includes("Latihan SKD CPNS 2026"), "beranda");
  ok(main().querySelectorAll(".chip").length > 40, "peta penguasaan");
  // alur untuk tiap komponen
  const flows = [["#/mulai?s=nas-sejarah", "twk"], ["#/mulai?t=hit", "tiu"], ["#/mulai?s=der-tabel", "tiu"], ["#/mulai?s=fig-matriks", "tiu"], ["#/mulai?s=fig-serial", "tiu"], ["#/mulai?s=tkp-pelayanan", "tkp"], ["#/mulai?c=twk&p=sim", "twk"]];
  for (const [h, comp] of flows) {
    await nav(h); ok(main().textContent.includes("Mulai kuis"), "setup " + h);
    const modeRadio = h.includes("p=sim") ? "ujian" : "latihan";
    [...main().querySelectorAll("button")].find(b => b.textContent === "Mulai").click(); await wait(80);
    ok(window.location.hash === "#/kuis", "masuk kuis " + h);
    let guard = 0;
    while (window.location.hash === "#/kuis" && guard++ < 60) {
      const opts = main().querySelectorAll("button.opt"); ok(opts.length >= 4, "opsi tampil " + h);
      opts[guard % opts.length].click(); await wait(10);
      if (modeRadio === "latihan") ok(main().querySelector(".feedback"), "umpan balik latihan " + h);
      const btns = [...main().querySelectorAll(".navb .btn")]; const nxt = btns.find(b => /Lanjut|Selesai/.test(b.textContent)); if (!nxt) { ok(false, "tombol lanjut " + h); break; } nxt.click(); await wait(20);
    }
    ok(window.location.hash.startsWith("#/hasil/"), "menuju hasil " + h + " -> " + window.location.hash);
    await wait(30); ok(main().querySelector(".bigscore"), "skor tampil " + h); ok(main().textContent.includes("Evaluasi per subtopik"), "evaluasi " + h); ok(main().querySelectorAll(".rv").length > 0, "tinjau jawaban " + h);
    if (comp === "tiu" && h.includes("fig")) ok(main().querySelector(".rv svg"), "svg figural di tinjauan");
  }
  // halaman lain
  for (const h of ["#/", "#/k/twk", "#/k/tiu", "#/k/tkp", "#/riwayat", "#/belajar/der-tabel", "#/belajar/tkp-anti", "#/belajar/fig-analogi", "#/pengaturan", "#/mulai?c=tkp&p=lemah"]) { await nav(h); ok(main().children.length > 0 && !main().textContent.includes("tidak ditemukan"), "halaman " + h); }
  await nav("#/riwayat"); ok(main().querySelector("svg"), "tren riwayat");
  const stored = JSON.parse(window.localStorage.getItem("cpnsquiz.v1")); ok(stored.attempts.length === flows.length, "riwayat tersimpan " + stored.attempts.length); ok(Object.keys(stored.stats).length >= 5, "statistik tersimpan");
  await nav("#/"); ok(main().textContent.includes("Prioritas belajar"), "prioritas"); 
  // ulangi soal salah
  await nav("#/hasil/" + stored.attempts[stored.attempts.length - 1].id); const rep = [...main().querySelectorAll("button")].find(b => /Ulangi soal/.test(b.textContent)); if (rep) { rep.click(); await wait(60); ok(window.location.hash === "#/kuis", "ulangi soal salah"); }
  console.log(fails ? "UI: " + fails + " kegagalan" : "UI: semua uji asap lulus"); window.close(); server.close(); process.exit(fails ? 1 : 0);
})();
