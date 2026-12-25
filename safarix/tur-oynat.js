/* Ders turlarının ortak oynatıcısı (Fen ve Türkçe): motorun kurduğu adımları (kart, seçmeli, doğru-yanlış, sepet, sıralama, eşleştirme) matematiğin soru ekranı içinde oynatır.
   Ekran parçaları matematikle aynıdır: .qtop, .mascot, .qcard, .choices, .fb, .btn. Yıldız, puan ve seri app.js'teki finish() zincirinden geçer.
   S, Q, TOPICS, view, finish… uygulamanın genel değişkenleridir (app.js bu modülden sonra yüklenir, işlevler çağrılınca kullanılır).
   Derse özgü adımlar C.ek ile, derse özgü sözler C.soz ile verilir. */
import { yildiz, zengin } from './metin.js';
import { kartIsle, gunNo } from './kayit.js';

// ---------- sesli okuma: cihazın Türkçe sesi (ücretli ses hizmeti kullanılmaz) ----------
let ses = null;
const sesBul = () => { try { ses = speechSynthesis.getVoices().find(v => /^tr/i.test(v.lang)) || null; } catch (e) { /* ses yok */ } };
if ('speechSynthesis' in globalThis) { sesBul(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', sesBul); }
export const sus = () => { try { speechSynthesis.cancel(); } catch (e) { /* ses yok */ } };
export const sesVar = () => !!ses;
export function oku(kok) {
  sus(); if (!ses) return; const x = document.createElement('div');
  kok.forEach(k => { const c = k.cloneNode(true); c.querySelectorAll('svg,.nosay').forEach(y => y.remove()); c.querySelectorAll('td,th,button,p,h2,b.bas').forEach(y => y.append('. ')); x.append(c, '. '); });
  const u = new SpeechSynthesisUtterance((window.__speakText ? window.__speakText(x) : x.textContent).replace(/_{2,}/g, ' boşluk ')); u.voice = ses; u.lang = 'tr-TR'; u.rate = .92; speechSynthesis.speak(u);
}

// Dinleme metni: cümle cümle okunur (uzun metinde bazı tarayıcılar tek parçayı yarıda keser)
export function soyle(metin, hiz = .92, bitince) {
  sus(); if (!ses) return; const C = metin.match(/[^.!?…]+[.!?…]*[”"’)]*\s*/g) || [metin];
  C.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c.trim()); u.voice = ses; u.lang = 'tr-TR'; u.rate = hiz; if (i === C.length - 1 && bitince) u.onend = bitince; speechSynthesis.speak(u); });
}

/* C: { depo() → { K, uniteBul }, dersKur, TUR_ADI, TUR_SIMGE, soz, ek(arac) → { adımTürü: işlev }, adimda? } */
export function oynatici(C) {
  const Z = C.soz; let D = null;   // { L, i, d, t, ti, u, no, ad, jeton, q }
  const hayvan = () => TOPICS[D.ti].emoji;

  function tur(ti, no) {
    const u = C.depo().uniteBul(TOPICS[ti].id);
    basla(C.dersKur(u, no), { ti, no, u, ad: C.TUR_ADI[no - 1], yine: () => tur(ti, no) });
  }
  function basla(L, o) {
    stopTimer(); closeModal(); window.anlatimDur && anlatimDur();
    D = { L, i: 0, d: 0, t: 0, xp: 0, jeton: 0, u: C.depo().uniteBul(TOPICS[o.ti].id), ...o };
    Q = D.q = { oy: true, ti: o.ti };   // öteki modüller tur sürdüğünü bilsin
    adim();
  }
  function cik() {
    const git = () => { sus(); D = null; Q = null; home(); };
    if (!D.i) return D.bitince ? bitir() : git();
    onayla(`Bu turun başına dönersin. ${Z.kayitli}`, { emoji: '🥺', baslik: 'Çıkmak istiyor musun?', evet: 'Çık', hayir: 'Devam et' }).then(e => e && git());
  }
  function adim() {
    sus(); const a = D.L[D.i]; if (!a) return bitir();
    D.jeton++; D.kapi = false;
    view.innerHTML = `<div class="qtop"><button class="chip" id="qx" style="font-size:20px" aria-label="Çık">✖</button><div class="bar"><i style="width:${D.i / D.L.length * 100}%"></i></div><div class="chip">${D.i + 1}/${D.L.length}</div></div>
    <div class="mascot"><div class="ani" id="ani">${hayvan()}</div><div class="say" id="say"></div></div>
    <div class="qcard fenQ" id="qc"><div class="or" id="or"></div><div id="ipx"></div><div id="fbx"></div><div id="al"></div><div class="tools"><button class="btn ghost ${ses ? '' : 'hidden'}" id="sd">🔊 Oku</button><button class="btn ghost ${a.ipucu && !a.olcme ? '' : 'hidden'}" id="hb">💡 İpucu</button></div></div>`;
    $('qx').onclick = cik; $('sd').onclick = () => oku([$('say'), $('or'), $('fbx')]);
    $('hb').onclick = () => { D.ip = true; $('ipx').innerHTML = `<div class="fb hint">${a.ipucu}</div>`; $('hb').classList.add('hidden'); };
    D.ip = false; CIZ[a.tur](a); window.scrollTo(0, 0); C.adimda && C.adimda(a, D);
  }
  const yon = (m, alt) => { $('say').innerHTML = `<b>${m}</b>${alt ? `<small>${alt}</small>` : ''}`; };
  const orta = h => { $('or').innerHTML = h; };
  const ileri = () => { if (!D || D.kapi) return; D.kapi = true; D.i++; adim(); };
  const devam = (m = 'Devam ▶', f = ileri, c = '') => { $('al').innerHTML = `<button class="btn ${c}" id="dv">${m}</button>`; $('dv').onclick = f; };

  function puanla(a, dogru, p = 10) {
    D.t++; if (dogru) { D.d++; D.xp += p; floatText(`+${p} ⭐`); hop(); sndOk(); } else sndBad();
    if (D.ornek) return;
    const id = TOPICS[D.ti].id, s = S.stats[id] = S.stats[id] || { c: 0, w: 0 }; if (D.no) s[dogru ? 'c' : 'w']++;
    if (a.kart) kartIsle(C.depo().K(), a.kart, dogru && !D.ip, gunNo());
    save();
  }
  // Yanlış yapılan soru birkaç adım sonra bir kez daha gelir (taze hatırlama)
  const geriGetir = a => { if (!a.olcme && !a.tekrar && !D.ornek) D.L.splice(Math.min(D.i + 4, D.L.length), 0, { ...a, tekrar: 1 }); };
  const geriBildir = (ok, dogru, acik, yine) => {
    $('say').innerHTML = `<b>${ok ? pick(PRAISE) : 'Sorun yok, birlikte bakalım 👇'}</b>`; $('ipx').innerHTML = ''; $('hb').classList.add('hidden');
    $('fbx').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}" role="status"><b class="t">${ok ? '✅ Doğru' : `Doğrusu: ${zengin(dogru)}`}</b>${zengin(acik)}${yine ? '<br><small>Bunu birazdan yeniden deneyeceğiz.</small>' : ''}</div>`;
    $('fbx').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const bicim = L => L.some(s => s.length > 22 || s.split(' ').some(x => x.length > (L.length === 3 ? 9 : 13))) ? 'uzun' : L.length === 3 ? 'uc' : '';
  // Seçmeli adım: derste yanlışta bir hak daha, ölçmede ve iki seçenekte tek hak
  function secmeli(a, sik, dogru, acik) {
    let hata = false, son = false;
    $('or').insertAdjacentHTML('beforeend', `<div class="choices ${bicim(sik)}">${sik.map((s, i) => `<button class="choice" data-i="${i}">${zengin(s)}</button>`).join('')}</div>`);
    const B = [...view.querySelectorAll('.choice')];
    B.forEach(b => b.onclick = () => {
      if (son) return; const ok = sik[b.dataset.i] === dogru;
      if (!ok && !hata && !a.olcme && B.length > 2) { hata = true; b.classList.add('bad'); b.disabled = true; sndBad(); $('say').innerHTML = `<b>Neredeyse! ${a.ipucu ? 'İpucuna bak' : 'Bir daha düşün'} ve yeniden dene.</b>`; return; }
      son = true; B.forEach(x => { x.disabled = true; if (sik[x.dataset.i] === dogru) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
      puanla(a, ok && !hata); const y = (!ok || hata) && !a.olcme && !a.tekrar && !a.tekHak && !D.ornek; if (y) geriGetir(a);
      geriBildir(ok, dogru, acik, y); devam('Devam ▶', ileri, ok ? 'green' : '');
    });
  }
  const soruHtml = a => `${a.gorsel ? C.cizim(a.gorsel.ciz, { vurgu: a.gorsel.vurgu }) : ''}<div class="soru">${zengin(a.soru)}</div>`;
  const nesne = x => `${x.e ? `<span class="fenE" aria-hidden="true">${x.e}</span>` : ''}<b>${esc(x.ad)}</b>`;

  const CIZ = {
    kart(a) { yon(...Z.kart); orta(`<div class="fenB" aria-hidden="true">${a.w.e}</div><h2>${esc(a.w.ad)}</h2><div class="kap">${zengin(a.w.tanim)}</div>${a.w.ornek ? `<div class="trkO">${zengin(a.w.ornek)}</div>` : ''}`); devam(); },
    sec(a) { yon(esc(a.sub)); orta(soruHtml(a)); secmeli(a, a.sik, a.dogru, a.acik); },
    dy(a) { yon('Doğru mu, yanlış mı?', Z.dy); orta(soruHtml(a)); secmeli(a, a.sik, a.dogru, a.acik); },
    // Nesneler teker teker gelir, doğru sepete atılır
    sepet(a) {
      const P = a.s.sepet, kutu = P.map(() => []); let n = 0, hata = false; yon(zengin(a.s.soru), 'Nesneye bak, sonra doğru sepete dokun.');
      const ciz = () => {
        const x = a.L[n];
        orta(`<div class="fenN" id="fenN">${x ? nesne(x.x) : '🎉 <b>Hepsi yerinde!</b>'}</div><div class="fenP n${P.length}">${P.map((p, i) => `<button data-i="${i}" ${x ? '' : 'disabled'}><span class="bas">${p.e ? `<span aria-hidden="true">${p.e}</span> ` : '🧺 '}${esc(p.ad)}</span><span class="ic">${kutu[i].map(y => `<i>${y.e || ''} ${esc(y.ad)}</i>`).join('')}</span></button>`).join('')}</div>${x ? `<div class="muted">${n + 1} / ${a.L.length}</div>` : ''}`);
        if (!x) { yon(pick(PRAISE), 'Sepetlere bir daha bak: aynı sepettekilerin ortak özelliği ne?'); return devam('Devam ▶', ileri, 'green'); }
        view.querySelectorAll('.fenP button').forEach(b => b.onclick = () => {
          const i = +b.dataset.i;
          if (i !== x.i) { sndBad(); b.classList.add('bad'); b.disabled = true; if (!hata) { hata = true; $('say').innerHTML = '<b>Burası değil. Özelliğini bir daha düşün.</b>'; if (P.length > 2) return; } $('say').innerHTML = `<b>${esc(x.x.ad)}: ${esc(P[x.i].ad)}</b><small>Doğru sepete dokun.</small>`; view.querySelector(`.fenP [data-i="${x.i}"]`).classList.add('ok'); return; }
          puanla(a, !hata, 5); if (!hata) $('say').innerHTML = `<b>${pick(PRAISE)}</b>`; kutu[i].push(x.x); n++; hata = false; ciz();
        });
      }; ciz();
    },
    sirala(a) {
      const sec = []; let hata = 0; yon(zengin(a.s.soru), 'İlk adımdan başla, sırayla dokun.');
      const ciz = () => {
        orta(`<ol class="fenL">${sec.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="choices uzun">${a.L.map((x, i) => sec.includes(x) ? '' : `<button class="choice" data-i="${i}">${esc(x)}</button>`).join('')}</div>`);
        if (sec.length === a.s.L.length) { puanla(a, hata < 2); yon(pick(PRAISE), 'Sıra tamam!'); return devam('Devam ▶', ileri, 'green'); }
        view.querySelectorAll('.choice').forEach(b => b.onclick = () => { const x = a.L[b.dataset.i], d = a.s.L[sec.length]; if (x === d) { sndTap(); sec.push(x); return ciz(); } hata++; sndBad(); b.classList.add('bad'); $('say').innerHTML = hata % 2 ? '<b>Ondan önce bir adım daha var.</b>' : `<b>Sıradaki: ${esc(d)}</b>`; });
      }; ciz();
    },
    esle(a) {   // a.bas: [yönerge, alt yönerge, sol başlık, sağ başlık, yanlışta söylenen]
      let s = 0, kalan = a.L.length; const H = {}, W = a.bas || Z.esle; yon(zengin(W[0]), W[1]);
      orta(`<div class="fenM"><div><b class="bas">${W[2]}</b>${a.L.map((x, i) => `<button class="choice" data-n="${i}">${zengin(x.neden)}</button>`).join('')}</div><div><b class="bas">${W[3]}</b>${a.S.map(i => `<button class="choice" data-s="${i}">${zengin(a.L[i].sonuc)}</button>`).join('')}</div></div>`);
      const N = [...view.querySelectorAll('[data-n]')], isaret = i => { s = i; N.forEach((b, k) => { b.classList.toggle('sec', k === i); b.setAttribute('aria-pressed', k === i); }); }; isaret(0);
      N.forEach((b, i) => b.onclick = () => { sndTap(); isaret(i); });
      view.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
        if (s < 0) return; if (+b.dataset.s !== s) { H[s] = 1; sndBad(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 700); $('say').innerHTML = `<b>${W[4]}</b>`; return; }
        puanla(a, !H[s], 5); [N[s], b].forEach(x => { x.classList.remove('sec'); x.classList.add('ok'); x.disabled = true; }); $('say').innerHTML = `<b>${pick(PRAISE)}</b>`;
        if (--kalan) isaret(N.findIndex(x => !x.disabled)); else { s = -1; devam('Devam ▶', ileri, 'green'); }
      });
    }
  };

  function bitir() {
    const B = D; sus(); D = null;
    if (B.ornek) { Q = null; sndWin(); return B.bitince ? B.bitince() : home(); }
    const y = yildiz(B.d, B.t), k = C.depo().K(), id = B.no && `${B.u.id}.${B.no}`;
    if (id) k.bit[id] = Math.max(k.bit[id] || 0, y);
    if (B.no === 6) {   // ünite ölçmesi: yıldızı haritaya, hayvanı bahçeye yazar (matematikteki alıştırma turu gibi)
      if (S.learned && typeof S.learned === 'object') S.learned[TOPICS[B.ti].id] = S.learned[TOPICS[B.ti].id] || today();
      Q = { ti: B.ti, mode: 'practice', n: B.t, total: B.t, pts: B.d, correct: B.d, first: B.d, xp: B.xp, time: 0, cur: null }; finish();
      if ($('rA')) $('rA').onclick = B.yine; return;
    }
    Q = { ti: -1, mode: 'beceri', n: B.t, total: Math.max(1, B.t), pts: B.d, correct: B.d, first: B.d, xp: Math.min(150, B.xp), time: 0, cur: null };
    const xp = Q.xp; finish(); save(); topbar();
    const son = B.no && B.no < 6;
    view.innerHTML = `<div class="card res"><div style="font-size:64px">${B.emoji || TOPICS[B.ti].emoji}</div><h2>${B.no ? C.TUR_SIMGE[B.no - 1] + ' ' : ''}${esc(B.ad)}</h2>${B.no ? `<p class="muted" style="margin:0">${esc(TOPICS[B.ti].name)}</p>` : ''}
      <div class="stars">${[0, 1, 2].map(n => `<span>${n < y ? '⭐' : '☆'}</span>`).join('')}</div><p>${y === 3 ? Z.kusursuz : y ? 'Güzel! Bir kez daha yaparsan iyice yerleşir.' : 'Öğreniyorsun! Dersi bir daha dinleyip yeniden deneyelim.'}</p>
      <div class="stat"><div><b>${B.d}/${B.t}</b>doğru</div><div><b>${B.L.length}</b>adım</div><div><b>+${xp}</b>⭐ puan</div></div></div>
      <div class="row"><button class="btn ghost" id="rH">🗺️ Harita</button><button class="btn" id="rA">🔁 Tekrar</button></div>${son ? `<button class="btn green" id="rN">Sıradaki: ${C.TUR_SIMGE[B.no]} ${C.TUR_ADI[B.no]} ▶</button>` : ''}`;
    $('rH').onclick = home; $('rA').onclick = B.yine; if ($('rN')) $('rN').onclick = () => tur(B.ti, B.no + 1);
    if (y >= 2) { sndWin(); confetti(); } window.scrollTo(0, 0);
  }

  Object.assign(CIZ, C.ek({ get D() { return D; }, yon, orta, devam, ileri, secmeli, puanla, soruHtml, bicim }));
  return { tur, basla, bicim };
}
