const fs=require('fs');
const ex=JSON.parse(fs.readFileSync('extracted.json','utf8'));
const strip=(s,p)=>String(s).replace(p,'').trim();
/* ---------- TWK ---------- */
const twkSubs=['nas-sejarah','nas-sejarah','nas-wawasan','nas-simbol','nas-sikap','nas-sikap','nas-konsep','nas-sejarah',
 'int-antikorupsi','int-antikorupsi','int-konsep','int-antikorupsi','int-situasi','int-konsep','int-situasi','int-situasi',
 'bn-nilai','bn-dasar','bn-dasar','bn-nilai','bn-ancaman','bn-dasar',
 'kk-pancasila','kk-pancasila','kk-uud','kk-uud','kk-lembaga','kk-uud','kk-nkri','kk-bhinneka','kk-bhinneka','kk-lembaga','kk-uud','kk-uud',
 'bi-ejaan','bi-ejaan','bi-katabaku','bi-katabaku','bi-morfologi','bi-katabaku','bi-kalimat','bi-kalimat','bi-kalimat','bi-paragraf','bi-paragraf','bi-paragraf','bi-paragraf','bi-paragraf','bi-paragraf','bi-morfologi'];
if(twkSubs.length!==ex.twk.length) throw new Error('map twk '+twkSubs.length+' vs '+ex.twk.length);
const twkRows=ex.twk.map((x,i)=>{
  let why=x.why;
  if(/Pilihan A keliru/.test(why)) why='Ikrar ketiga berbunyi menjunjung bahasa persatuan, bahasa Indonesia. Opsi “mengaku berbahasa satu” tidak sesuai dengan bunyi ikrar.';
  if(/^A, B, D, dan E/.test(why)) why='Opsi lain mengandung pleonasme: saling…tolong-menolong, maju ke depan, saling…satu sama lain, serta sangat…sekali. Kalimat efektif adalah yang hemat kata.';
  const correct=x.opts[x.a]; const wr=x.opts.filter((_,j)=>j!==x.a);
  return [twkSubs[i],x.q,correct,wr,why];
});
const newA=require('./twk-new-a.js'), newB=require('./twk-new-b.js');
const twkAll=twkRows.concat(newA,newB);
/* ---------- TIU ---------- */
const tiuSubs=['hit-estimasi','hit-akar','hit-pecahan','hit-persen','hit-trik','hit-trik','hit-akar','hit-estimasi','hit-akar','hit-bilangan',
 'der-bertingkat','der-bertingkat','der-bertingkat','der-khusus','der-khusus','der-khusus','der-tabel','der-tabel','der-tabel',
 'kuan-dua','kuan-dua','kuan-dua','kuan-dua','kuan-tiga','cer-usia','cer-kerja','cer-jarak','cer-aritsos','cer-persamaan','cer-persamaan','cer-aritsos',
 'ver-silogisme','ver-bersyarat','ver-silogisme','ver-induktif','ver-induktif','ver-analitis','ver-analitis','fig-serial','fig-analogi','fig-matriks'];
const tbl=(A,B)=>'<table class="qtbl"><thead><tr><th>Kolom A</th><th>Kolom B</th></tr></thead><tbody>'+A.map((a,i)=>'<tr><td>'+a+'</td><td>'+B[i]+'</td></tr>').join('')+'</tbody></table>';
const tiuRows=[];
ex.tiu.forEach((x,i)=>{
  if(!x.opts) return; // figural bergambar -> pakai generator SVG
  let q=x.q, qh=null;
  if(/opsi D dan E pada gambar/.test(q)) q='Hasil dari √8 + √2 adalah…';
  if(/Tabel 1 pada Bab 4.4/.test(q)){ q='Perhatikan tabel berikut. Nilai X adalah…'; qh=tbl([5,7,9,'X',13],[21,45,77,117,165]); }
  if(/Tabel 2 pada Bab 4.4/.test(q)){ q='Perhatikan tabel berikut. Nilai X adalah…'; qh=tbl([2,3,5,8,13],[5,9,17,33,'X']); }
  if(/^Kolom A: 2, 4, 6, 8/.test(q)){ q='Perhatikan tabel berikut. Nilai X adalah…'; qh=tbl([2,4,6,8],[6,20,42,'X']); }
  const e=strip(x.why[0],/^\*\*Proses:\*\*\s*/), h=strip(x.why[1]||'',/^\*\*Cara cepat:\*\*\s*/);
  const correct=x.opts[x.a], wr=x.opts.filter((_,j)=>j!==x.a);
  const row=[tiuSubs[tiuRows.length],q,correct,wr,e,h]; if(qh) row.push(qh); tiuRows.push(row);
});
if(tiuRows.length!==38) throw new Error('tiu rows '+tiuRows.length);
const tiuAll=tiuRows.concat(require('./tiu-verbal.js'));
/* ---------- TKP ---------- */
const tmap={'Pelayanan publik':'tkp-pelayanan','Jejaring kerja':'tkp-jejaring','Sosial budaya':'tkp-sosbud','Adaptasi TIK':'tkp-tik','Profesionalisme':'tkp-prof','Anti radikalisme':'tkp-anti'};
const tkpRows=ex.tkp.map(x=>[tmap[x.topik],x.stem,x.opts,x.why]);
const tkpAll=tkpRows.concat(require('./tkp-new.js'));
function out(file,varName,rows,comment){
  const body=rows.map(r=>' '+JSON.stringify(r)).join(',\n');
  fs.writeFileSync('../data/'+file,'/* '+comment+' */\nwindow.'+varName+' = [\n'+body+'\n];\n');
}
out('bank-twk.js','BANK_TWK',twkAll,'Bank soal TWK. Format: [subtopik, soal, jawaban benar, [4 pengecoh], pembahasan]. Tambahkan soal baru HANYA di akhir daftar agar riwayat tetap konsisten.');
out('bank-tiu.js','BANK_TIU',tiuAll,'Bank soal TIU statis. Format: [subtopik, soal, benar, [4 pengecoh], proses, jalan instan, (opsional) HTML tabel]. Soal numerik tak terbatas dibuat oleh assets/js/generators.js.');
out('bank-tkp.js','BANK_TKP',tkpAll,'Bank soal TKP. Format: [subtopik, situasi, [[opsi, skor 1-5] x5], pembahasan]. Tambahkan soal baru HANYA di akhir daftar.');
console.log('TWK',twkAll.length,'TIU',tiuAll.length,'TKP',tkpAll.length);
