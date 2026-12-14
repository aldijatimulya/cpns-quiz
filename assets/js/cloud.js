/* Login dan sinkronisasi progres per pengguna (Supabase). Memuat app.js setelah progres siap. */
(function () {
  "use strict";
  var C = window.CPNS_CONFIG || {}, QE = window.QE;
  var KEY = "cpnsquiz.v1", META = "cpnsquiz.sync";
  var main = document.getElementById("main");
  function script(src, ok) {
    var s = document.createElement("script"); s.src = src; s.onload = ok || null;
    s.onerror = function () { main.textContent = "Gagal memuat aplikasi. Periksa koneksi lalu muat ulang halaman."; };
    document.body.appendChild(s);
  }
  function startApp() { main.textContent = ""; script("assets/js/app.js"); }
  if (!C.SUPABASE_URL || !C.SUPABASE_KEY) return startApp(); // mode lokal

  var recovery = location.hash.indexOf("type=recovery") >= 0;
  var sb, user, stamp = null, timer = null, stopped = false, busy = false, again = false;
  var originalSave = QE.save, statusEl;

  function el(tag, props, kids) {
    var e = document.createElement(tag); Object.assign(e, props || {});
    (kids || []).forEach(function (k) { e.append(k); }); return e;
  }
  function meta() { try { return JSON.parse(localStorage.getItem(META)) || {}; } catch (e) { return {}; } }
  function setMeta(dirty) { localStorage.setItem(META, JSON.stringify({ uid: user.id, stamp: stamp, dirty: dirty })); }
  function status(t) { if (statusEl) statusEl.textContent = t; }

  /* ---------- form masuk / daftar ---------- */
  function authView(mode, message) {
    var daftar = mode === "daftar", baru = mode === "baru", lupa = mode === "lupa";
    var nama = el("input", { type: "text", required: true, maxLength: 80, autocomplete: "name" });
    var email = el("input", { type: "email", required: true, autocomplete: "email" });
    var pass = el("input", { type: "password", required: true, minLength: 8, autocomplete: daftar || baru ? "new-password" : "current-password" });
    var note = el("p", { className: "muted", textContent: message || "" });
    var title = daftar ? "Daftar akun" : lupa ? "Lupa kata sandi" : baru ? "Kata sandi baru" : "Masuk";
    var submit = el("button", { className: "btn primary", type: "submit", textContent: title });
    var form = el("form", { className: "card auth" }, [el("h1", { textContent: title })]);
    if (daftar) form.append(el("label", {}, ["Nama", nama]));
    if (!baru) form.append(el("label", {}, ["Email", email]));
    if (!lupa) form.append(el("label", {}, ["Kata sandi (minimal 8 karakter)", pass]));
    form.append(submit, note);
    function link(text, to) { form.append(el("button", { type: "button", className: "btn", textContent: text, onclick: function () { authView(to); } })); }
    if (mode === "masuk") { link("Belum punya akun? Daftar", "daftar"); link("Lupa kata sandi", "lupa"); }
    else if (!baru) link("Kembali ke Masuk", "masuk");
    form.onsubmit = async function (ev) {
      ev.preventDefault(); submit.disabled = true; note.textContent = "Memproses…";
      var back = location.origin + location.pathname, r;
      try {
        if (daftar) r = await sb.auth.signUp({ email: email.value, password: pass.value, options: { data: { full_name: nama.value.trim() }, emailRedirectTo: back } });
        else if (lupa) r = await sb.auth.resetPasswordForEmail(email.value, { redirectTo: back });
        else if (baru) r = await sb.auth.updateUser({ password: pass.value });
        else r = await sb.auth.signInWithPassword({ email: email.value, password: pass.value });
        if (r.error) note.textContent = r.error.message;
        else if (lupa) note.textContent = "Jika email terdaftar, tautan pengaturan ulang akan dikirim.";
        else if (daftar && !r.data.session) note.textContent = "Cek email Anda untuk konfirmasi, lalu masuk.";
        else { location.hash = "#/"; location.reload(); return; }
      } catch (e) { note.textContent = "Tidak dapat terhubung ke server."; }
      submit.disabled = false;
    };
    main.replaceChildren(form);
  }

  /* ---------- sinkronisasi ---------- */
  function localData() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function useServer(row) {
    stopped = true; stamp = row.updated_at;
    localStorage.setItem(KEY, JSON.stringify(row.data)); setMeta(false); location.reload();
  }
  async function fetchRow() {
    var r = await sb.from("progress").select("data,updated_at").eq("user_id", user.id).maybeSingle();
    if (r.error) throw r.error; return r.data;
  }
  async function push() {
    if (stopped) return false;
    if (busy) { again = true; return false; }
    var data = localData(); if (!data) return true;
    busy = true; status("Menyimpan…");
    try {
      var row = { user_id: user.id, data: data, updated_at: new Date().toISOString() };
      var q = stamp ? sb.from("progress").update(row).eq("user_id", user.id).eq("updated_at", stamp) : sb.from("progress").insert(row);
      var r = await q.select("updated_at");
      if (r.error && r.error.code !== "23505") throw r.error;
      if (r.error || !r.data.length) { // diubah dari perangkat/tab lain
        var server = await fetchRow();
        if (server && window.confirm("Ada progres lebih baru dari perangkat atau tab lain.\n\nOK: pakai progres dari server.\nBatal: timpa dengan progres di sini.")) { useServer(server); return false; }
        stamp = server ? server.updated_at : null; again = true; return false;
      }
      stamp = r.data[0].updated_at; setMeta(again); status("Tersimpan"); return true;
    } catch (e) { status("Belum tersimpan (offline?)"); return false; }
    finally { busy = false; if (again && !stopped) { again = false; schedule(); } }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(push, 2000); }
  QE.save = function (storage, state) {
    if (stopped) return true;
    var ok = originalSave(storage, state); setMeta(true); schedule(); return ok;
  };

  async function logout() {
    clearTimeout(timer);
    if (meta().dirty && !(await push()) && !window.confirm("Ada progres yang belum tersimpan ke server dan akan hilang. Tetap keluar?")) return;
    stopped = true; await sb.auth.signOut({ scope: "local" });
    localStorage.removeItem(KEY); localStorage.removeItem(META); location.hash = "#/"; location.reload();
  }
  function userBar() {
    statusEl = el("small");
    var name = user.user_metadata.full_name || user.email;
    document.querySelector(".top").append(el("div", { className: "userbar" }, [el("span", { textContent: name }), statusEl, el("button", { className: "btn", textContent: "Keluar", onclick: logout })]));
  }

  async function boot() {
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
    var session = (await sb.auth.getSession()).data.session;
    if (recovery && session) return authView("baru");
    if (!session) return authView("masuk");
    user = session.user;
    var m = meta(), mine = m.uid === user.id;
    if (m.uid && !mine) { localStorage.removeItem(KEY); m = {}; } // jangan campur data antarpengguna
    try {
      var row = await fetchRow();
      if (row) {
        var keep = mine && m.dirty && (m.stamp === row.updated_at || !window.confirm("Progres di server berbeda dengan progres yang belum tersimpan di sini.\n\nOK: pakai progres server.\nBatal: pakai progres di sini."));
        stamp = row.updated_at;
        if (keep) setMeta(true); else { localStorage.setItem(KEY, JSON.stringify(row.data)); setMeta(false); }
      } else { if (!mine && localData()) setMeta(true); else setMeta(!!m.dirty); }
    } catch (e) {
      if (!mine) { main.textContent = "Tidak dapat mengambil progres dari server. Periksa koneksi dan pengaturan database, lalu muat ulang."; return; }
      stamp = m.stamp;
    }
    userBar(); if (meta().dirty) schedule(); startApp();
    window.addEventListener("online", function () { if (meta().dirty) push(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && meta().dirty) push(); });
    sb.auth.onAuthStateChange(function (event) { if (event === "SIGNED_OUT" && !stopped) { stopped = true; location.reload(); } });
  }
  main.textContent = "Memuat…";
  script("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js", boot);
})();
