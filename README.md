# Latihan SKD CPNS 2026 — TWK, TIU, TKP

Platform latihan **per topik** dengan **evaluasi per subtopik**: pelajari satu topik, kerjakan soal topik itu, lalu lihat bagian mana yang sudah kuat dan mana yang perlu dipelajari ulang. Situs ini statis (HTML, CSS, JavaScript murni), sehingga dapat dihosting gratis di **GitHub Pages**. Login dan penyimpanan progres per pengguna memakai Supabase (lihat `supabase/schema.sql` dan `assets/js/config.js`); tanpa konfigurasi, progres tersimpan di browser.

Materi mengikuti **Keputusan Menteri PANRB Nomor 674 Tahun 2026** dan tiga modul belajar (TWK, TIU, TKP). Soal adalah bahan latihan buatan sendiri, **bukan soal resmi**.

## Fitur

- **Latihan per topik dan subtopik** (51 subtopik: 21 TWK, 24 TIU, 6 TKP) dengan ringkasan konsep dan rujukan bab modul.
- **Dua mode**: *Latihan* (umpan balik dan pembahasan langsung) dan *Ujian* (tanpa umpan balik, navigasi bebas, penanda soal, pewaktu).
- **Simulasi penuh** per komponen (TWK 30, TIU 35, TKP 45 soal) dengan anggaran waktu sesuai SKD.
- **Latihan adaptif**: soal dialokasikan lebih banyak ke subtopik yang lemah dan soal yang pernah salah.
- **Evaluasi otomatis** setelah tiap kuis: skor, perkiraan capaian terhadap ambang batas, level penguasaan tiap subtopik, catatan pola (terburu-buru, kurang konsep, terlalu pasif pada TKP, dan lain-lain), rekomendasi bab untuk dibaca ulang, serta tombol *Ulangi soal yang salah*.
- **Pembahasan dan jalan instan** untuk setiap soal; TKP menampilkan skor kelima opsi.
- **Riwayat dan tren** akurasi, **ekspor/impor** progres (JSON), tema terang/gelap.

## Bank soal

| Komponen | Soal statis | Soal otomatis |
|---|---|---|
| TWK | 184 | – |
| TIU | 81 (silogisme, logika bersyarat, induktif, analitis, serta soal dari modul) | Tak terbatas: ±70 pola generator untuk berhitung, deret (termasuk tabel dua kolom), perbandingan kuantitatif, soal cerita, dan figural bergambar (SVG) |
| TKP | 88 (tiap opsi bernilai 1–5) | – |

Soal numerik TIU dibuat program dengan jawaban **dihitung otomatis** dan diuji ulang pada puluhan ribu contoh (`npm test`).

## Menjalankan di komputer sendiri

```bash
python3 -m http.server 8000     # lalu buka http://localhost:8000
```
Atau buka `index.html` langsung di browser.

## Hosting di GitHub Pages

1. Buat repositori baru di GitHub (misalnya `cpns-quiz`).
2. Unggah **seluruh isi folder ini** ke cabang `main` (lewat *Add file → Upload files*, atau `git push`).
3. Buka **Settings → Pages**. Pada *Build and deployment*, pilih **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, lalu **Save**.
4. Tunggu satu sampai dua menit. Situs aktif di `https://<username>.github.io/<nama-repositori>/`.

Berkas `.nojekyll` sudah disertakan. Semua jalur berkas bersifat relatif, jadi situs berjalan di subfolder repositori tanpa pengaturan tambahan.

## Alur belajar yang disarankan

1. Baca bab modul untuk satu topik (misalnya TWK → Nasionalisme).
2. Di platform, buka **TWK → Nasionalisme → Uji topik ini**.
3. Baca halaman evaluasi: subtopik berstatus *Prioritas perbaikan* atau *Perlu latihan* harus dibaca ulang (rujukan bab ditampilkan).
4. Pakai **Latih subtopik ini** pada subtopik yang lemah sampai berstatus *Cukup baik* atau *Kuat*.
5. Setelah beberapa topik selesai, kerjakan **Simulasi penuh** dan pantau tren di **Riwayat**.

### Cara penilaian

- **Penguasaan subtopik** = rata-rata berbobot dari maksimal 30 jawaban terakhir (jawaban terbaru lebih berbobot).
- **TWK/TIU**: *Kuat* ≥ 85%, *Cukup baik* 70–84%, *Perlu latihan* 50–69%, *Prioritas perbaikan* < 50%.
- **TKP** memakai rata-rata skor/5: *Kuat* ≥ 4,2; *Cukup baik* ≥ 3,7; *Perlu latihan* ≥ 3,0; di bawahnya *Prioritas perbaikan*. Ambang batas komponen 166/225 setara rata-rata 3,69 per soal.
- **Status materi** pada kuis topik: *Siap lanjut* bila akurasi ≥ 80% (TKP ≥ 4,2) dan tidak ada subtopik lemah; *Hampir siap* bila ≥ 65% (TKP ≥ 3,7); selain itu *Perlu mempelajari ulang*.
- **Perkiraan skor** adalah ekstrapolasi dari satu sesi; pakai simulasi penuh untuk gambaran lebih akurat.

## Pemetaan kisi-kisi (Kepmen 674/2026) ke subtopik

| Komponen | Materi menurut keputusan | Subtopik di platform |
|---|---|---|
| TWK | Nasionalisme | sejarah, simbol, wawasan, sikap, konsep |
| TWK | Integritas | konsep dan BerAKHLAK, antikorupsi, situasional |
| TWK | Bela negara | dasar hukum, lima nilai dan bentuk, ancaman |
| TWK | Empat konsensus | Pancasila, UUD 1945, lembaga dan hierarki, NKRI, Bhinneka |
| TWK | Bahasa Indonesia | ejaan, kata baku, pembentukan kata, kalimat efektif, paragraf |
| TIU | Verbal: silogisme, penalaran induktif, analitis | silogisme, logika bersyarat, induktif, analitis |
| TIU | Numerik: berhitung, deret angka, perbandingan kuantitatif (2–3 data), soal cerita | pecahan, persen, estimasi, trik, akar, bilangan; deret (4 jenis); dua dan tiga data; 5 jenis soal cerita |
| TIU | Figural: serial, analogi, penalaran matriks | serial, analogi, matriks |
| TKP | Pelayanan publik, jejaring kerja, sosial budaya, adaptasi TIK, profesionalisme, anti radikalisme | satu subtopik per materi |

## Struktur berkas

```
index.html                 halaman tunggal (routing lewat #/...)
assets/css/style.css       gaya
assets/js/app.js           antarmuka
assets/js/engine.js        mesin: pemilihan soal, penilaian, evaluasi, penyimpanan
assets/js/generators.js    generator soal TIU (numerik, deret, figural SVG)
data/taxonomy.js           komponen, topik, subtopik, rujukan modul, konsep kunci
data/bank-twk.js           bank soal TWK
data/bank-tiu.js           bank soal TIU statis
data/bank-tkp.js           bank soal TKP
tests/                     pengujian otomatis (data, generator, UI)
tools/                     sumber soal dan skrip penyusun bank
```

## Menambah soal

Buka berkas bank yang sesuai di folder `data/` dan **tambahkan baris di bagian akhir daftar** (jangan menyisipkan di tengah agar riwayat tetap konsisten). Kunci subtopik ada di `data/taxonomy.js`.

**TWK dan TIU**: `[subtopik, soal, jawaban benar, [4 pengecoh], pembahasan, jalan instan (opsional), HTML tambahan (opsional)]`
```js
["nas-sejarah", "Hari Kebangkitan Nasional diperingati pada…", "20 Mei", ["1 Juni", "17 Agustus", "28 Oktober", "10 November"], "Berdirinya Budi Utomo 1908."]
```

**TKP**: `[subtopik, situasi, [[opsi, skor 1–5] × 5], pembahasan]` (kelima skor harus 1, 2, 3, 4, 5 tepat satu kali)
```js
["tkp-pelayanan", "Seorang warga ...", [["Opsi terbaik", 5], ["Opsi kedua", 4], ["Opsi ketiga", 3], ["Opsi keempat", 2], ["Opsi terburuk", 1]], "Alasan penilaian."]
```
Urutan opsi diacak otomatis saat soal tampil. Hindari menulis “pilihan A/B” pada pembahasan karena urutan berubah. Penebalan teks memakai `**tebal**`.

Jalankan `npm install` lalu `npm test` setelah mengubah bank untuk memastikan format benar.

**Subtopik baru**: tambahkan objek pada `subs` di `data/taxonomy.js` (id, topik, nama, rujukan, tiga konsep kunci), lalu beri soal dengan id tersebut.

**Generator baru** (TIU): di `assets/js/generators.js` tambahkan `reg("id-subtopik", "nama", function (r) { ... })`. Kembalikan `{q, o, a, e, h}` dan, bila memungkinkan, `val` dan `ev` (ekspresi JS yang menghitung jawaban secara independen) agar uji otomatis dapat memverifikasinya.

## Cadangan progres

Progres tersimpan **per browser dan per perangkat**. Gunakan **Pengaturan → Ekspor progres** secara berkala dan **Impor progres** untuk memindahkannya. Menghapus data situs di browser akan menghapus progres.

## Pengujian

```bash
npm install
npm test          # data, mesin, dan 40 ribuan soal hasil generator
npm run test:ui   # uji asap antarmuka (jsdom)
```

## Catatan

- Skor opsi TKP adalah penilaian penyusun dan dapat berbeda satu angka dari kunci resmi pada opsi yang berdekatan.
- Soal dan perkiraan skor bukan prediksi hasil seleksi sesungguhnya.
- Jumlah soal per subtopik pada ujian resmi tidak diatur dalam keputusan; alokasi pada platform bersifat proporsional.
