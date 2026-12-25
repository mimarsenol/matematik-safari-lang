/* Türkçe turları: ortak oynatıcıya (tur-oynat.js) okuma metni, dinleme metni, sözcük/cümle kurma, yanlışı bulma ve konuşma-yazma görevi ekler. */
import { dersKur, metinHtml, duz, duzgun, zengin, TUR_ADI, TUR_SIMGE } from './turkce-motor.js';
import { oynatici, sus, sesVar, soyle, oku } from './tur-oynat.js';
export { sus, sesVar, oku } from './tur-oynat.js';

const sesli = m => duz(m.metin.replaceAll(' /// ', ' // ').split(' // ').map(x => /[.!?…,:;”]$/.test(x.trim()) ? x : x + '.').join(' '));
export const metinKutu = (m, acik = true) => `<details class="trkD" ${acik ? 'open' : ''}><summary>${m.e} ${esc(m.ad)}</summary><div class="trkM">${metinHtml(m)}</div></details>`;
const SES = '<div class="trkS"><button class="btn" data-hiz=".92">▶ Dinle</button><button class="btn ghost" data-hiz=".7">🐢 Yavaş dinle</button><button class="btn ghost" id="trkSus">⏹ Durdur</button></div>';
const sesBagla = m => { view.querySelectorAll('.trkS [data-hiz]').forEach(b => b.onclick = () => soyle(sesli(m), +b.dataset.hiz)); if ($('trkSus')) $('trkSus').onclick = sus; };
const okuma = m => { if ($('sd')) $('sd').onclick = () => { const x = $('fbx').textContent.trim() || $('or').querySelector('.soru'); x ? oku([$('or').querySelector('.soru') || $('or'), ...$('or').querySelectorAll('.choice'), $('fbx')].filter(Boolean)) : soyle(sesli(m)); }; };

export const { tur, basla, bicim } = oynatici({
  depo: () => TURKCE, dersKur, TUR_ADI, TUR_SIMGE,
  soz: {
    kayitli: 'Öğrendiğin sözcükler kayıtlı kalır.', kart: ['Yeni bir sözcük!', 'Oku, resmini düşün, kendi cümleni kur.'], dy: 'Kuralı düşün, sonra karar ver.', kusursuz: 'Kusursuz! Türkçeyi ustaca kullandın.',
    esle: ['Eşleştir.', 'Önce soldakine, sonra sağdaki eşine dokun.', '', '', 'Bunlar eş değil. İkisini de bir daha oku.']
  },
  ek: A => ({
    metin(a) {
      const m = a.m; A.yon(m.cins === 'şiir' ? 'Önce şiiri oku.' : 'Önce metni oku.', m.cins === 'şiir' ? 'Dizelerin sonunda biraz dur, sesini duyguya göre değiştir.' : 'Noktada dur, virgülde kısa bir nefes al. Sorularda metin yine burada olacak.');
      A.orta(`<div class="fenB" aria-hidden="true">${m.e}</div><h2>${esc(m.ad)}</h2><div class="kap trkM">${metinHtml(m)}</div>`); $('sd').onclick = () => soyle(sesli(m)); A.devam('Okudum, sorulara geç ▶');
    },
    dinle(a) {
      const m = a.m, v = sesVar(); A.yon(v ? 'Şimdi dinleme zamanı!' : 'Bu metni bir büyüğün sana okusun.', v ? 'Gözünü kapat, yalnız dinle. İstersen bir daha dinle.' : 'Cihazında Türkçe ses yok. Yalnızsan sesli sesli kendin oku.');
      A.orta(`<div class="fenB" aria-hidden="true">👂</div><h2>${m.e} ${esc(m.ad)}</h2>${v ? SES + '<button class="btn ghost" id="trkG">📄 Metni göster</button>' : ''}<div class="kap trkM ${v ? 'hidden' : ''}" id="trkY">${metinHtml(m)}</div>`);
      $('sd').classList.add('hidden'); sesBagla(m); if ($('trkG')) $('trkG').onclick = () => { $('trkY').classList.toggle('hidden'); $('trkG').textContent = $('trkY').classList.contains('hidden') ? '📄 Metni göster' : '🙈 Metni gizle'; };
      A.devam('Dinledim, sorulara geç ▶');
    },
    sec(a) {
      const m = a.metin || a.dinle; A.yon(esc(a.sub));
      A.orta(`${a.metin || a.dinle && !sesVar() ? metinKutu(m) : a.dinle ? SES : ''}<div class="soru">${zengin(a.soru)}</div>`); if (m) { sesBagla(m); okuma(m); }
      A.secmeli(a, a.sik, a.dogru, a.acik);
    },
    // Heceden sözcük, sözcükten cümle: parçalara sırayla dokunulur
    kur(a) {
      const s = a.s, sec = []; let hata = 0; A.yon(s.hece ? 'Heceleri birleştir, sözcüğü kur.' : 'Sözcükleri sırala, cümleyi kur.', s.hece ? 'İlk heceden başla.' : 'Cümle büyük harfle başlar, noktalama işaretiyle biter.');
      const birlesik = L => L.join(s.hece ? '' : ' ');
      const ciz = () => {
        const son = sec.length === s.L.length;
        A.orta(`${s.e ? `<div class="fenB" aria-hidden="true">${s.e}</div>` : ''}<div class="prc ust trkK" aria-live="polite">${esc(birlesik(sec.map(i => a.L[i]))) || '…'}</div><div class="prc">${son ? '' : a.L.map((x, i) => `<button data-i="${i}" ${sec.includes(i) ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div>`);
        if (son) { A.puanla(a, hata < 2); A.yon(pick(PRAISE), 'Şimdi bir kez sesli oku.'); return A.devam('Devam ▶', A.ileri, 'green'); }
        view.querySelectorAll('.prc [data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i, d = s.L[sec.length]; if (a.L[i] === d) { sndTap(); sec.push(i); return ciz(); } hata++; sndBad(); $('say').innerHTML = hata % 2 ? '<b>Önce başka bir parça gelmeli.</b>' : `<b>Sıradaki: “${esc(d)}”</b>`; });
      }; ciz();
    },
    // Cümlede yanlış yazılan sözcüğe dokunulur, doğrusu yerine yazılır
    duzelt(a) {
      const w = a.w; let hata = 0, bitti = false; A.yon('Bu cümlede bir sözcük yanlış.', 'Onu bul ve dokun.');
      A.orta(`<div class="prc trkW">${w.L.map((x, i) => `<button data-i="${i}">${esc(x.m)}</button>`).join('')}</div>`);
      const B = [...view.querySelectorAll('.trkW button')];
      B.forEach((b, i) => b.onclick = () => {
        if (bitti) return; const x = w.L[i];
        if (!x.d) { hata++; sndBad(); b.disabled = true; if (hata < 2) { $('say').innerHTML = `<b>“${esc(x.m)}” doğru.</b><small>Bir daha ara.</small>`; return; } }
        bitti = true; const k = w.L.findIndex(y => y.d); B.forEach(y => { y.disabled = true; }); B[k].textContent = w.L[k].d; B[k].classList.add('ok');
        A.puanla(a, !hata); $('say').innerHTML = `<b>${hata ? 'Sorun yok, doğrusu böyle 👇' : pick(PRAISE)}</b>`;
        $('fbx').innerHTML = `<div class="fb ${hata ? 'bad' : 'ok'}" role="status"><b class="t">${zengin(duzgun(w))}</b>${zengin(a.w.acik)}</div>`; A.devam('Devam ▶', A.ileri, 'green');
      });
    },
    gorev(a) {
      const k = a.cins === 'konus'; A.yon(k ? 'Şimdi söz sende!' : 'Şimdi kalem sende!', k ? 'Aynanın karşısında ya da bir büyüğüne anlat.' : 'Defterine yaz, sonra bir daha oku ve düzelt.');
      A.orta(`<div class="fenB" aria-hidden="true">${k ? '🗣️' : '📝'}</div><h2>${k ? 'Konuşma görevi' : 'Yazma görevi'}</h2><div class="kap">${zengin(a.metin)}</div>`); A.devam('Tamam ✔', A.ileri, 'green');
    }
  }),
  // Yeni okumaya başlayan 1. sınıfta yönerge ve soru kendiliğinden sesli okunur
  adimda(a, D) { if (D.u && D.u.sinif === 1 && S.sound && !['metin', 'dinle'].includes(a.tur) && !a.metin && !a.dinle) oku([$('say'), $('or')]); }
});
