/* Beceri turları: motor.js'in adımlarını (dinle, söyle, kalıp kur, oku, yaz, konuş) matematiğin soru ekranı içinde oynatır.
   Ekran parçaları matematikle aynıdır: .qtop, .mascot, .qcard, .choices, .fb, .btn. Yıldız, puan ve seri app.js'teki finish() zincirinden geçer.
   S, Q, TOPICS, view, finish… uygulamanın genel değişkenleridir (app.js bu modülden sonra yüklenir, işlevler çağrılınca kullanılır). */
import { dersKur, kelimeler, ayni, siraDogru, yildiz, dil } from './motor.js';
import { kartIsle, gunNo } from './kayit.js';
import { soyle as sesCal, sus, sesVar } from './ses.js';
import { resim } from './resim.js';

const AD = ['Yeni kelimeler', 'Kelimeler ve kalıplar', 'Dinle', 'Oku ve yaz', 'Konuş', 'Ünite ölçmesi'];
const turAd = no => dil.adlar ? dil.adlar[no] : AD[no - 1], sonrakiTur = no => dil.sira[dil.sira.indexOf(no) + 1];
const bekle = ms => new Promise(r => setTimeout(r, ms));
let D = null;   // { L, i, d, t, ti, u, no, ad, jeton, tr, q }
const hayvan = () => TOPICS[D.ti].emoji;
const canli = j => D && D.jeton === j && Q === D.q;
const soyle = (m, o) => sesCal(m, o);

export function tur(ti, no) {
  const u = ING.uniteBul(TOPICS[ti].id);
  basla(dersKur(u, no), { ti, no, u, ad: turAd(no), yine: () => tur(ti, no) });
}
export function basla(L, o) {
  stopTimer(); closeModal(); window.anlatimDur && anlatimDur();
  D = { L, i: 0, d: 0, t: 0, xp: 0, jeton: 0, u: ING.uniteBul(TOPICS[o.ti].id), ...o };
  Q = D.q = { oy: true, ti: o.ti };   // öteki modüller tur sürdüğünü bilsin
  adim();
}
function cik() {
  const don = D.geri || home, git = () => { sus(); D = null; Q = null; don(); };
  if (!D.i) return D.bitince ? bitir() : git();
  onayla('Bu turun başına dönersin. Öğrendiğin kelimeler kayıtlı kalır.', { emoji: '🥺', baslik: 'Çıkmak istiyor musun?', evet: 'Çık', hayir: 'Devam et' }).then(e => e && git());
}
function adim() {
  sus(); const a = D.L[D.i]; if (!a) return bitir();
  D.jeton++; D.kapi = false; D.tr = false;
  view.innerHTML = `<div class="qtop"><button class="chip" id="qx" style="font-size:20px" aria-label="Çık">✖</button><div class="bar"><i style="width:${D.i / D.L.length * 100}%"></i></div><div class="chip">${D.i + 1}/${D.L.length}</div></div>
  <div class="mascot"><div class="ani" id="ani">${hayvan()}</div><div class="say" id="say"></div></div>
  <div class="qcard" id="qc"><div class="or" id="or"></div><div id="fbx"></div><div id="al"></div><div class="tools ${a.olcme || a.tur === 'gorev' ? 'hidden' : ''}"><button class="btn ghost" id="hb">💡 Türkçesi</button></div></div>`;
  $('qx').onclick = cik;
  $('hb').onclick = () => { D.tr = !D.tr; view.querySelectorAll('.trk').forEach(x => x.classList.toggle('hidden', !D.tr)); };
  CIZ[a.tur](a);
  if (dil.acik && ['duy', 'soyle', 'tekrarla', 'kalip'].includes(a.tur)) { view.querySelectorAll('.trk').forEach(x => x.classList.remove('hidden')); $('hb').parentNode.classList.add('hidden'); }   // öğretirken Türkçesi baştan görünür
  if (!view.querySelector('.trk')) $('hb').parentNode.classList.add('hidden');
  window.scrollTo(0, 0);
}
const Y = s => dil.yon[s] || s;
const yon = (en, tr) => { $('say').innerHTML = `<b lang="${dil.kod}">${Y(en)}</b>${tr ? `<small>${tr}</small>` : ''}`; };
const trk = t => t ? `<div class="trk hidden">${esc(t)}</div>` : '';
const orta = h => { $('or').innerHTML = h; };
const buyuk = r => r ? `<div class="ingR">${resim(r)}</div>` : '';
const ileri = () => { if (D.kapi) return; D.kapi = true; D.i++; adim(); };
const devam = (m = 'Devam ▶', f = ileri, c = '') => { $('al').innerHTML = `<button class="btn ${c}" id="dv">${m}</button>`; $('dv').onclick = f; };
const sesDg = () => '<span class="ingS"><button type="button" class="ingB" id="sd" aria-label="Dinle">🔊</button><button type="button" class="ingB kc" id="sdy" aria-label="Yavaş dinle">🐢</button></span>';
const sesBag = m => { $('sd').onclick = () => soyle(m); $('sdy').onclick = () => soyle(m, { yavas: true }); };
// Klavyede olmayan harfler (Almancada ä ö ü ß): dokununca yazı kutusunda imlecin yerine girer
const tuslar = id => dil.tus.length ? `<div class="tusS" role="group" aria-label="Özel harfler" data-k="${id}">${dil.tus.map(h => `<button type="button" lang="${dil.kod}">${h}</button>`).join('')}</div>` : '';
const tusBag = () => view.querySelectorAll('.tusS button').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { const k = $(b.parentNode.dataset.k); if (!k || k.disabled) return; k.focus(); k.setRangeText(b.textContent, k.selectionStart, k.selectionEnd, 'end'); }; });
const sessiz = m => sesVar() ? '' : `<p class="def" lang="${dil.kod}">${esc(m)}</p>`;

function puanla(a, dogru) {
  D.t++; if (dogru) { D.d++; D.xp += 10; floatText('+10 ⭐'); hop(); sndOk(); } else sndBad();
  if (D.ornek) return;
  const id = TOPICS[D.ti].id, s = S.stats[id] = S.stats[id] || { c: 0, w: 0 }; if (D.no) s[dogru ? 'c' : 'w']++;
  if (a.kart) kartIsle(ING.K(), a.kart, dogru, gunNo());
  save();
}
// Yanlış yapılan soru birkaç adım sonra bir kez daha gelir (taze hatırlama)
const geriGetir = a => { if (!a.olcme && !a.tekrar && !D.ornek) D.L.splice(Math.min(D.i + 4, D.L.length), 0, { ...a, tekrar: 1 }); };
const geriBildir = (ok, m) => { $('say').innerHTML = `<b>${ok ? pick(PRAISE) : 'Sorun yok, birlikte bakalım 👇'}</b>`; $('fbx').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}" role="status"><b class="t">${ok ? '✅ ' + pick(PRAISE) : `Doğrusu: ${m}`}</b>${ok ? '' : 'Bunu birazdan yeniden deneyeceğiz.'}</div>`; };

// Ortak seçmeli adım: derste yanlışta bir hak daha, ölçmede tek hak
function secmeli(a, sik, dogru, { resimli = false, sonra = '', tek = false } = {}) {
  const j = D.jeton, goster = s => resimli ? resim(s) : `<span lang="${dil.kod}">${esc(s)}</span>`; let hata = false, son = false;
  $('or').insertAdjacentHTML('beforeend', `<div class="choices ${tek ? 'uzun' : sik.length === 3 ? 'uc' : ''}">${sik.map((s, i) => `<button class="choice" data-i="${i}">${goster(s)}</button>`).join('')}</div>`);
  const B = [...view.querySelectorAll('.choice')];
  B.forEach(b => b.onclick = () => {
    if (son) return; const ok = sik[b.dataset.i] === dogru;
    if (!ok && !hata && !a.olcme && B.length > 2) { hata = true; b.classList.add('bad'); b.disabled = true; sndBad(); $('say').innerHTML = '<b>Neredeyse! Bir daha dinle ve dene.</b>'; sonra && soyle(sonra, { yavas: true }); return; }
    son = true; B.forEach(x => { x.disabled = true; if (sik[x.dataset.i] === dogru) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
    puanla(a, ok && !hata); if (!ok || hata) geriGetir(a);
    geriBildir(ok, goster(dogru)); devam('Devam ▶', ileri, ok ? 'green' : '');
    if (sonra && !a.olcme) setTimeout(() => canli(j) && soyle(sonra), 420);
  });
}
// "Söyle" geri sayımı: önce çocuk söyler, sonra örnek çalar
async function geriSay(j, n = 3) { for (let i = n; i > 0; i--) { const s = $('sy'); if (!s || !canli(j)) return false; s.classList.add('dn'); s.textContent = i; await bekle(1000); } if (!canli(j)) return false; $('sy').classList.remove('dn'); $('sy').textContent = '🗣️'; return true; }
function ozDenetim(a) { $('al').innerHTML = '<div class="row"><button class="btn ghost" id="bT">🔁 Bir daha</button><button class="btn green" id="bA">😀 Söyledim!</button></div>'; $('bA').onclick = ileri; $('bT').onclick = () => { if (a.kart && a.tur === 'icinden' && !D.ornek) { kartIsle(ING.K(), a.kart, false, gunNo()); save(); } adim(); }; }
function soylet(a, en, r, tr) {
  const j = D.jeton; yon('Listen. Now you say it!', 'Dinle, sonra yüksek sesle sen söyle.');
  orta(`${buyuk(r)}<div class="en ${en.length > 22 ? 'uz' : ''}" lang="${dil.kod}">${esc(en)}</div>${a.w ? okunus(a.w) : ''}${sesDg()}<div class="sayac hidden" id="sy" aria-hidden="true"></div>${trk(tr)}`); sesBag(en); devam('Geç ▶', ileri, 'ghost');
  (async () => { await soyle(en); if (!canli(j)) return; $('sy').classList.remove('hidden'); if (!await geriSay(j, 2)) return; await bekle(900 + en.length * 45); if (!canli(j)) return; await soyle(en); if (canli(j)) ozDenetim(a); })();
}

const okunus = w => w.oku ? `<div class="okn" aria-label="Türkçe okunuşu">🗣️ ${esc(w.oku)}</div>` : '';
const CIZ = {
  // Türkçe açıklama kartı: *kalın* sözler, dokununca okunan örnekler, istenirse harf tablosu
  bilgi(a) {
    const kalin = s => esc(s).replace(/\*(.+?)\*/g, `<b lang="${dil.kod}">$1</b>`), duzS = s => s.replace(/\*/g, ''); $('say').innerHTML = '<b>Önce birlikte bakalım.</b>';
    orta(`<h2>${esc(a.ad)}</h2><p class="blg">${kalin(a.metin)}</p>${a.harfler ? `<div class="hrf" lang="${dil.kod}">${a.harfler.map(h => `<button type="button" data-m="${h}">${h}</button>`).join('')}</div>` : ''}<div class="hik${a.ornek.length > 3 ? ' iki' : ''}">${a.ornek.map(o => `<button type="button" data-m="${esc(duzS(o.en).split('→').pop())}">${o.resim ? `<i>${resim(o.resim)}</i>` : ''}<span lang="${dil.kod}">${esc(o.en).replace(/\*(.+?)\*/g, '<b>$1</b>')}</span>${o.tr ? `<small>${esc(o.tr)}</small>` : ''}</button>`).join('')}</div>`);
    view.querySelectorAll('.or [data-m]').forEach(b => b.onclick = () => soyle(b.dataset.m)); devam('Anladım ▶', ileri, 'green');
  },
  duy(a) {
    const w = a.w, j = D.jeton; yon('Listen and look.', 'Dinle ve bak.');
    orta(`${buyuk(w.resim)}${sesDg()}<div class="en ${sesVar() ? 'hidden' : ''}" id="yz" lang="${dil.kod}">${esc(w.en)}</div>${okunus(w)}${w.tanim ? `<div class="def" lang="${dil.kod}">${esc(w.tanim)}</div>` : ''}${trk(w.tr)}`); sesBag(w.en); devam();
    (async () => { await soyle(w.en); if (!canli(j)) return; await bekle(300); if (!canli(j)) return; $('yz').classList.remove('hidden'); await soyle(w.en, { yavas: true }); })();
  },
  sec(a) { yon('Listen and tap the picture.', 'Dinle, doğru resme dokun.'); orta(sesDg() + sessiz(a.w.en) + (a.olcme ? '' : trk(a.w.tr))); sesBag(a.w.en); soyle(a.w.en); secmeli(a, a.sik.map(w => w.resim), a.w.resim, { resimli: true, sonra: a.w.en }); },
  kelime(a) { yon('What is it? Tap the word.', 'Bu ne? Doğru kelimeye dokun.'); orta(buyuk(a.w.resim) + (a.olcme ? '' : trk(a.w.tr))); secmeli(a, a.sik.map(w => w.en), a.w.en, { sonra: a.w.en }); },
  tanim(a) { yon('Read and choose the word.', 'Açıklamayı oku, kelimeyi seç.'); orta(`<div class="def" lang="${dil.kod}">${esc(a.w.tanim)}</div>${a.olcme ? '' : trk(a.w.tr)}`); secmeli(a, a.sik.map(w => w.en), a.w.en, { sonra: a.w.en }); },
  duyKelime(a) { yon('Listen and tap the word.', 'Dinle, duyduğun kelimeye dokun.'); orta(sesDg() + (sesVar() ? '' : `<p class="def">${esc(a.w.tr)}</p>`) + (a.olcme ? '' : trk(a.w.tr))); sesBag(a.w.en); soyle(a.w.en); secmeli(a, a.sik.map(w => w.en), a.w.en, { sonra: a.w.en }); },
  sesav(a) { yon('Which word do you hear?', 'Hangi kelimeyi duyuyorsun?'); orta(sesDg() + sessiz(a.d.w)); sesBag(a.d.w); soyle(a.d.w); const r = a.sik.every(x => x.r); secmeli(a, a.sik.map(x => r ? x.r : x.w), r ? a.d.r : a.d.w, { resimli: r, sonra: a.d.w }); },
  // Dile özgü seçmeli adımlar (Almanca): artikel, çoğul, anlam
  anlam(a) { yon('Which word is it?', 'Türkçesine bak, doğru kelimeyi seç.'); orta(`<div class="en uz">${esc(a.w.tr)}</div>`); secmeli(a, a.sik.map(w => w.en), a.w.en, { sonra: a.w.en }); },
  artikel(a) { yon('Which article is correct?', 'Doğru artikeli seç: der, die, das.'); orta(`${buyuk(a.w.resim)}<div class="en" lang="${dil.kod}">___ ${esc(a.ad)}</div>${a.olcme ? '' : trk(a.w.tr)}`); secmeli(a, a.sik, a.dogru, { sonra: a.w.en }); },
  cogul(a) { yon('What is the plural?', 'Kelimenin çoğulunu seç.'); orta(`<div class="ingR">${resim(a.w.resim)}${resim(a.w.resim)}</div><div class="en uz" lang="${dil.kod}">${esc(a.w.en)} → die …</div>${a.olcme ? '' : trk(a.w.tr)}`); secmeli(a, a.sik, a.dogru, { sonra: a.dogru }); },
  soyle(a) { soylet(a, a.w.en, a.w.resim, a.w.tr); },
  tekrarla(a) { soylet(a, a.en, a.resim, a.tr); },
  icinden(a) {
    const j = D.jeton; yon('Think in English. What is it?', `Resme bak, ${dil.ini} aklından söyle.`);
    orta(`${buyuk(a.w.resim)}<div class="sayac" id="sy" aria-hidden="true">3</div><div class="en hidden" id="yz" lang="${dil.kod}">${esc(a.w.en)}</div>`);
    (async () => { if (!await geriSay(j)) return; $('yz').classList.remove('hidden'); $('sy').classList.add('hidden'); await soyle(a.w.en); if (canli(j)) ozDenetim(a); })();
  },
  kalip(a) {
    const p = a.p, j = D.jeton; yon('Listen. Then say it.', 'Soruyu ve cevabı dinle, sonra sen söyle.');
    orta(`${buyuk(p.resim)}<button class="knb" id="k1"><span class="av">${hayvan()}</span><span class="bl" lang="${dil.kod}">${esc(p.soru)}</span></button><button class="knb sg" id="k2"><span class="av">🙂</span><span class="bl" lang="${dil.kod}">${esc(p.cevap)}</span></button>${trk(p.tr)}`);
    $('k1').onclick = () => soyle(p.soru); $('k2').onclick = () => soyle(p.cevap, { kisi: 1 }); devam('Geç ▶', ileri, 'ghost');
    (async () => { await soyle(p.soru); if (!canli(j)) return; await bekle(250); if (!canli(j)) return; await soyle(p.cevap, { kisi: 1 }); if (canli(j)) ozDenetim(a); })();
  },
  bosluk(a) { const p = a.p; yon('Complete the sentence.', 'Cümleyi tamamla.'); orta(`${buyuk(p.resim)}<div class="def" lang="${dil.kod}">${esc(p.soru)}</div><div class="en uz" lang="${dil.kod}">${esc(p.sablon)}</div>${a.olcme ? '' : trk(p.tr)}`); secmeli(a, a.sik, p.sec[0], { sonra: p.cevap }); },
  sirala(a) {
    yon('Make the sentence.', 'Kelimeleri sırala, cümleyi kur.'); const nokta = (a.cumle.match(/[.!?]$/) || [''])[0], sec = []; let hata = false, bitti = false;
    orta(`${buyuk(a.resim)}${a.olcme ? '' : trk(a.tr) + sesDg()}<div class="prc ust" id="pu" aria-label="Cümlen" lang="${dil.kod}"></div><div class="prc" id="pa" lang="${dil.kod}">${a.parca.map((p, i) => `<button data-i="${i}">${esc(p)}</button>`).join('')}</div>`);
    if (!a.olcme) { sesBag(a.cumle); soyle(a.cumle); }
    const ciz = () => { if (bitti) return; $('pu').innerHTML = sec.map((i, n) => `<button data-n="${n}">${esc(a.parca[i])}</button>`).join('') + (sec.length === a.parca.length ? `<b style="font-size:26px">${nokta}</b>` : ''); view.querySelectorAll('#pa button').forEach((b, i) => b.disabled = sec.includes(i)); view.querySelectorAll('#pu button').forEach(b => b.onclick = () => { if (!bitti) { sec.splice(+b.dataset.n, 1); ciz(); } }); $('dv').disabled = sec.length < a.parca.length; };
    devam('Kontrol ✔', () => {
      const ok = siraDogru(sec.map(i => a.parca[i]).join(' '), a.cumle, a.es);
      if (!ok && !hata && !a.olcme) { hata = true; sndBad(); sec.length = 0; ciz(); $('say').innerHTML = '<b>Neredeyse! Bir daha dinle ve dene.</b>'; soyle(a.cumle, { yavas: true }); return; }
      bitti = true; view.querySelectorAll('.prc button').forEach(b => { b.disabled = true; }); puanla(a, ok && !hata); if (!ok) geriGetir(a); geriBildir(ok, `<span lang="${dil.kod}">${esc(a.cumle)}</span>`); devam('Devam ▶', ileri, ok ? 'green' : ''); if (!a.olcme) soyle(a.cumle);
    });
    view.querySelectorAll('#pa button').forEach((b, i) => b.onclick = () => { sec.push(i); ciz(); }); ciz();
  },
  harf(a) {
    const w = a.w, hedef = w.en.replace(/ /g, ''), sec = []; let hata = false, bitti = false; yon('Write the word.', 'Harfleri sırala, kelimeyi yaz.');
    orta(`${buyuk(w.resim)}${sesDg()}<div class="prc ust" id="pu" lang="${dil.kod}"></div><div class="prc" id="pa" lang="${dil.kod}">${a.harf.map((h, i) => `<button data-i="${i}">${esc(h)}</button>`).join('')}</div>${trk(w.tr)}`); sesBag(w.en); soyle(w.en);
    const ciz = () => {
      if (bitti) return; $('pu').innerHTML = sec.map(i => `<button>${esc(a.harf[i])}</button>`).join(''); view.querySelectorAll('#pu button').forEach((b, n) => b.onclick = () => { if (!bitti) { sec.splice(n, 1); ciz(); } }); view.querySelectorAll('#pa button').forEach((b, i) => b.disabled = sec.includes(i));
      if (sec.length < hedef.length) return;
      if (sec.map(i => a.harf[i]).join('') !== hedef) { hata = true; sndBad(); sec.length = 0; $('pu').innerHTML = `<b style="font-size:26px;letter-spacing:4px">${esc(w.en)}</b>`; view.querySelectorAll('#pa button').forEach(b => b.disabled = false); soyle(w.en, { yavas: true }); return; }
      bitti = true; view.querySelectorAll('.prc button').forEach(b => { b.disabled = true; }); puanla(a, !hata); geriBildir(true); soyle(w.en); devam('Devam ▶', ileri, 'green');
    };
    view.querySelectorAll('#pa button').forEach((b, i) => b.onclick = () => { sec.push(i); ciz(); });
  },
  yazk(a) {
    const w = a.w; let hata = false; yon('Listen and write the word.', 'Dinle ve kelimeyi yaz.');
    orta(`${buyuk(w.resim)}${w.tanim ? `<div class="def" lang="${dil.kod}">${esc(w.tanim)}</div>` : sesVar() ? '' : `<p class="def">${esc(w.tr)}</p>`}${sesDg()}<input class="txt" id="gi" aria-label="Kelime" lang="${dil.kod}" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40">${tuslar('gi')}<div id="ip" class="en uz"></div>${trk(w.tr)}`); sesBag(w.en); tusBag(); soyle(w.en);
    const bak = () => { const v = $('gi').value; if (!v.trim()) return $('gi').focus(); const d = dil.yaziDogru ? dil.yaziDogru(v, w.en) : ayni(v, w.en) || '', ok = d === true; if (!ok && !hata) { hata = true; sndBad(); $('ip').textContent = w.en; $('say').innerHTML = `<b>${d || 'Bak ve kelimeyi bir kez daha yaz.'}</b>`; $('gi').value = ''; $('gi').focus(); soyle(w.en, { yavas: true }); return; } $('gi').disabled = true; puanla(a, ok && !hata); geriBildir(ok, esc(w.en)); devam('Devam ▶', ileri, ok ? 'green' : ''); };
    devam('Kontrol ✔', bak); $('gi').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); bak(); } };
  },
  hikaye(a) {
    const H = a.D, j = D.jeton, gizli = a.gizli && sesVar(), kim = [...new Set(H.s.map(c => c.kim))]; let calan = false;
    yon(gizli ? 'Listen. Do not read yet.' : 'Listen again and read.', gizli ? 'Önce yalnız dinle.' : 'Yeniden dinle, yazıyı da takip et.');
    orta(`${buyuk(H.resim)}<h2 lang="${dil.kod}">${esc(H.ad)}</h2><button type="button" class="ingB" id="sd" aria-label="Dinle">▶</button>${gizli ? '' : `<div class="hik" lang="${dil.kod}">${H.s.map((c, i) => `<button data-i="${i}"><b>${esc(c.kim)}:</b><span>${esc(c.en)}</span></button>`).join('')}</div>`}`);
    const B = [...view.querySelectorAll('.hik button')], isaret = i => B.forEach((b, n) => b.classList.toggle('on', n === i));
    const cal = async () => { if (calan) return; calan = true; for (let i = 0; i < H.s.length; i++) { if (!canli(j)) return; isaret(i); await soyle(H.s[i].en, { kisi: kim.indexOf(H.s[i].kim) }); await bekle(250); } calan = false; if (canli(j)) { isaret(-1); devam(); } };
    $('sd').onclick = cal; B.forEach((b, i) => b.onclick = () => { if (!calan) soyle(H.s[i].en, { kisi: kim.indexOf(H.s[i].kim) }); }); devam(gizli ? 'Geç ▶' : 'Devam ▶', ileri, 'ghost'); cal();
  },
  metin(a) {
    const O = a.O; yon('Read quickly. Then listen.', 'Önce kendin oku, sonra dinle.');
    orta(`${buyuk(O.resim)}<h2 lang="${dil.kod}">${esc(O.ad)}</h2><div class="hik" lang="${dil.kod}">${O.s.map(s => `<button><span>${esc(s)}</span></button>`).join('')}</div>${sesDg()}`);
    sesBag(O.s.join(' ')); view.querySelectorAll('.hik button').forEach((b, i) => b.onclick = () => soyle(O.s[i])); devam();
  },
  soru(a) {
    yon(esc(a.soru), !a.olcme || D.u.sinif <= dil.olcmeTr ? esc(a.tr) : ''); const m = a.metin; let h = buyuk(a.resim);
    if (a.duy) h += sesDg() + sessiz(a.duy); if (a.oku) h += `<div class="kap" lang="${dil.kod}">${esc(a.oku)}</div>`;
    if (a.soz) h += `<p class="szk">📘 ${a.soz.map(s => `<span><b lang="${dil.kod}">${esc(s.en)}</b> ${esc(s.tr)}</span>`).join('')}</p>`;
    if (m && a.kaynak === 'oku') h += `<div class="kap" lang="${dil.kod}">${m.s.map(esc).join('<br>')}</div>`; if (m && a.kaynak === 'din') h += '<button class="btn ghost" id="yd">🎧 Yeniden dinle</button>';
    orta(h); if (a.duy) { sesBag(a.duy); soyle(a.duy); } else if (!a.olcme) soyle(a.soru);
    if ($('yd')) $('yd').onclick = () => sesVar() ? soyle(m.s.map(c => c.en).join(' ')) : ($('yd').outerHTML = `<div class="kap" lang="${dil.kod}">${m.s.map(c => esc(c.en)).join('<br>')}</div>`);
    if (a.tahmin) { $('or').insertAdjacentHTML('beforeend', `<div class="choices uzun">${a.sik.map(s => `<button class="choice" lang="${dil.kod}">${esc(s)}</button>`).join('')}</div>`); const B = [...view.querySelectorAll('.choice')]; B.forEach(b => b.onclick = () => { B.forEach(x => { x.disabled = true; if (x.textContent === a.dogru) x.classList.add('ok'); }); soyle(a.dogru); devam('Bakalım ▶'); }); return; }
    const kisa = a.sik.every(s => /^\P{L}{1,12}$/u.test(s) || /^(svg|renk|bayrak):/.test(s));
    secmeli(a, a.sik, a.dogru, { resimli: kisa, tek: !kisa && a.sik.some(s => s.length > 20), sonra: kisa ? '' : a.dogru });
  },
  yansit(a) {
    const yaz = a.yazi, L = (yaz ? ['I can read my writing.', 'I used a capital letter.', 'I put a full stop.'] : ['It is easy!', 'It is good!', 'It is hard. I will try again.']).map(Y), E = yaz ? ['📖', '🔠', '⏺️'] : ['😄', '🙂', '🤔'];
    yon(yaz ? 'Check your writing.' : Y('What do you think about {0}?').replace('{0}', esc(a.cumle)), yaz ? 'Yazını kontrol et, yaptıklarına dokun.' : 'Nasıl geçti? Birine dokun ve sen de söyle.'); orta(`<div class="choices uzun">${L.map((s, i) => `<button class="choice" aria-pressed="false" lang="${dil.kod}">${E[i]}&nbsp; ${s}</button>`).join('')}</div>`); devam(); $('dv').disabled = true;
    const B = [...view.querySelectorAll('.choice')]; B.forEach((b, i) => b.onclick = () => { if (!yaz) B.forEach(x => { if (x !== b) { x.classList.remove('ok'); x.setAttribute('aria-pressed', false); } }); b.classList.toggle('ok'); b.setAttribute('aria-pressed', b.classList.contains('ok')); soyle(L[i]); $('dv').disabled = !B.some(x => x.classList.contains('ok')); });
  },
  kendin(a) {
    yon('Write about you.', a.serbest ? 'Örneğe bak, kendi cümlelerini yaz. Yazdığın kaydedilmez.' : 'Sana uyan kelimeleri seç, sonra oku.');
    orta(`<div class="srt" lang="${dil.kod}">${a.yaz.map((y, i) => `<p>${y.map((x, n) => Array.isArray(x) ? `<select data-i="${i}.${n}" aria-label="Kelime seç">${x.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : esc(x)).join('')}</p>`).join('')}</div>${a.serbest ? `<textarea id="ya" lang="${dil.kod}" aria-label="Senin yazın" autocomplete="off" spellcheck="false" maxlength="600" placeholder="${Y('Write here…')}"></textarea>${tuslar('ya')}<div id="yb" style="width:100%"></div>` : ''}${sesDg()}`);
    const metin = () => a.yaz.map((y, i) => y.map((x, n) => Array.isArray(x) ? view.querySelector(`select[data-i="${i}.${n}"]`).value : x).join('')).join(' ');
    $('sd').onclick = () => soyle(metin()); $('sdy').onclick = () => soyle(metin(), { yavas: true });
    if (!a.serbest) return devam(); tusBag();
    devam('Kontrol ✔', () => {
      const v = $('ya').value.trim(), n = v ? v.split(/\s+/).length : 0, gerek = 8 + (D.u.sinif - 5) * 4, L = [[n >= gerek, `En az ${gerek} kelime (${n})`], [/^\P{L}*\p{Lu}/u.test(v), 'Büyük harfle başlıyor'], [/[.!?]$/.test(v), 'Noktayla bitiyor'], dil.yaziEk ? dil.yaziEk(v) : [!/(^|\s)i(\s|$|')/.test(v), '“I” büyük yazılmış']];
      $('yb').innerHTML = `<div class="fb ${L.every(x => x[0]) ? 'ok' : 'hint'}">${L.map(x => (x[0] ? '✅ ' : '⬜ ') + x[1]).join('<br>')}</div>`;
      if (L.every(x => x[0])) { sndOk(); devam('Devam ▶', ileri, 'green'); soyle(v); } else if (!$('ga')) { $('al').insertAdjacentHTML('beforeend', '<button class="btn ghost" id="ga">Geç ▶</button>'); $('ga').onclick = ileri; }
    });
  },
  konsec(a) { const c = a.c; yon('What do you say?', 'Sen ne dersin? Uygun cevabı seç.'); orta(`${buyuk(c.resim)}<button class="knb" id="k1"><span class="av">${hayvan()}</span><span class="bl" lang="${dil.kod}">${esc(c.soz)}</span></button>${trk(c.tr)}`); $('k1').onclick = () => soyle(c.soz); soyle(c.soz); secmeli(a, a.sik, c.cevap, { sonra: c.cevap, tek: true }); },
  konus(a) {
    let i = 0; const ciz = async () => {
      const c = a.kon[i], j = ++D.jeton; yon(`${Y('Your turn!')} ${i + 1}/${a.kon.length}`, 'Rehberin soruyor. Yüksek sesle sen cevap ver.');
      orta(`${buyuk(c.resim)}<button class="knb" id="k1"><span class="av">${hayvan()}</span><span class="bl" lang="${dil.kod}">${sesVar() ? '🔊 …' : esc(c.soz)}</span></button><div class="sayac" id="sy" aria-hidden="true">🗣️</div><button class="knb sg hidden" id="k2"><span class="av">🙂</span><span class="bl" lang="${dil.kod}">${esc(c.cevap)}</span></button>${trk(c.tr)}`);
      if (D.tr) view.querySelectorAll('.trk').forEach(x => x.classList.remove('hidden'));
      $('k1').onclick = () => { $('k1').querySelector('.bl').textContent = c.soz; soyle(c.soz); }; $('k2').onclick = () => soyle(c.cevap, { kisi: 1 });
      devam('😀 Söyledim, göster!', () => { $('k2').classList.remove('hidden'); $('sy').classList.add('hidden'); i++; devam(i < a.kon.length ? 'Devam ▶' : 'Bitti ✔', () => i < a.kon.length ? ciz() : ileri(), 'green'); soyle(c.cevap, { kisi: 1 }); }, 'green');
      await soyle(c.soz); if (canli(j) && $('sy') && !$('sy').classList.contains('hidden')) $('sy').classList.add('dn');
    }; ciz();
  },
  anlat(a) {
    yon('Tell the story. Speak!', 'Önce dinle. Sonra yazıyı gizle ve kendin anlat.'); let g = false; const hepsi = a.anl.map(x => x.en).join(' ');
    orta(`${buyuk(a.resim)}<div class="hik" lang="${dil.kod}">${a.anl.map(x => `<button><span>${esc(x.en)}</span></button>`).join('')}</div><div class="row" style="width:100%"><button class="btn ghost" id="b1">🔊 Dinle</button><button class="btn ghost" id="b2">🙈 Yazıyı gizle</button></div>`);
    const B = [...view.querySelectorAll('.hik button')]; B.forEach((b, i) => b.onclick = () => soyle(a.anl[i].en)); $('b1').onclick = () => soyle(hepsi);
    $('b2').onclick = () => { g = !g; $('b2').textContent = g ? '👁️ Yazıyı göster' : '🙈 Yazıyı gizle'; B.forEach((b, i) => { const s = a.anl[i].en; b.firstChild.textContent = g ? kelimeler(s).slice(0, 2).join(' ') + ' …' : s; }); if (g) devam('😀 Anlattım!', ileri, 'green'); }; devam(); soyle(hepsi);
  },
  gorev(a) { yon('Use your English!', 'Öğrendiklerini gerçek hayatta kullan.'); orta(`<div class="ingR" aria-hidden="true">🏡💬</div><h2>Evde konuşma görevi</h2><div class="kap">${esc(a.metin)}</div>`); devam('Tamam ✔', ileri, 'green'); }
};

function bitir() {
  const B = D; sus(); D = null;
  if (B.ornek) { Q = null; sndWin(); return B.bitince ? B.bitince() : home(); }
  const y = yildiz(B.d, B.t), k = ING.K(), id = B.bit || B.no && `${B.u.id}.${B.no}`;
  if (id) k.bit[id] = Math.max(k.bit[id] || 0, y);
  if (B.no === 6) {   // ünite ölçmesi: yıldızı haritaya, hayvanı bahçeye yazar (matematikteki alıştırma turu gibi)
    if (S.learned && typeof S.learned === 'object') S.learned[TOPICS[B.ti].id] = S.learned[TOPICS[B.ti].id] || today();
    Q = { ti: B.ti, mode: 'practice', n: B.t, total: B.t, pts: B.d, correct: B.d, first: B.d, xp: B.xp, time: 0, cur: null, olcme: 1 }; finish();
    if ($('rA')) $('rA').onclick = B.yine; return;
  }
  Q = { ti: -1, mode: 'beceri', n: B.t, total: Math.max(1, B.t), pts: B.d, correct: B.d, first: B.d, xp: Math.min(150, B.xp), time: 0, cur: null };
  const xp = Q.xp; finish(); save(); topbar();
  const son = B.no && sonrakiTur(B.no) ? { ad: `Sıradaki: ${turAd(sonrakiTur(B.no))}`, f: () => tur(B.ti, sonrakiTur(B.no)) } : B.sonra;
  view.innerHTML = `<div class="card res"><div style="font-size:64px">${B.emoji || TOPICS[B.ti].emoji}</div><h2>${esc(B.ad)}</h2>${B.no || B.alt ? `<p class="muted" style="margin:0">${esc(B.alt || TOPICS[B.ti].name)}</p>` : ''}
    <div class="stars">${[0, 1, 2].map(n => `<span>${n < y ? '⭐' : '☆'}</span>`).join('')}</div><p>${y === 3 ? `Kusursuz! Kulağın ${dil.e} alıştı.` : y ? 'Güzel! Bir kez daha yaparsan iyice yerleşir.' : 'Öğreniyorsun! Bir kez daha dinleyip söyleyelim.'}</p>
    <div class="stat"><div><b>${B.d}/${B.t}</b>doğru</div><div><b>${B.L.length}</b>adım</div><div><b>+${xp}</b>⭐ puan</div></div></div>
    <div class="row"><button class="btn ghost" id="rH">🗺️ Harita</button><button class="btn" id="rA">🔁 Tekrar</button></div>${son ? `<button class="btn green" id="rN">${esc(son.ad)} ▶</button>` : ''}`;
  $('rH').onclick = home; $('rA').onclick = B.yine; if ($('rN')) $('rN').onclick = son.f;
  if (y >= 2) { sndWin(); confetti(); } window.scrollTo(0, 0);
}
