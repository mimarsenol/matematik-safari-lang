/* Fen turları: ortak oynatıcıya (tur-oynat.js) fene özgü adımları ekler: deney (tahmin et, gözle, sonuç çıkar), numaralı şema, evde gözlem görevi. */
import { dersKur, zengin, TUR_ADI, TUR_SIMGE } from './fen-motor.js';
import { CIZIM, cizim } from './fen-cizim.js';
import { oynatici, sus } from './tur-oynat.js';
export { sus, sesVar, oku } from './tur-oynat.js';

export const { tur, basla, bicim } = oynatici({
  depo: () => FEN, dersKur, TUR_ADI, TUR_SIMGE, cizim,
  soz: {
    kayitli: 'Öğrendiğin kavramlar kayıtlı kalır.', kart: ['Yeni bir kavram!', 'Oku, resmi düşün, kendi cümlenle söyle.'], dy: 'Bilim insanı gibi düşün.', kusursuz: 'Kusursuz! Tam bir bilim insanı gibi düşündün.',
    esle: ['Nedeni sonucuyla eşleştir.', 'Önce soldaki nedene, sonra sağdaki sonuca dokun.', 'Neden', 'Sonuç', 'Bu, ona uymuyor. “Neden?” diye sorarak oku.']
  },
  ek: A => ({
    // Tahmin et → gözle → sonuç çıkar
    deney(a) {
      const d = a.d, bas = `<div class="fenB" aria-hidden="true">${d.e}</div><h2>${esc(d.ad)}</h2>`, dz = `<div class="kap"><b class="bas">🧪 Düzenek</b><br>${zengin(d.duzenek)}</div>`;
      A.yon('Önce tahmin et!', 'Tahminde yanlış olmaz; sonra birlikte bakarız.');
      A.orta(`${bas}${dz}<div class="soru">${zengin(d.tahmin)}</div><div class="choices ${A.bicim(d.tL)}">${d.tL.map((s, i) => `<button class="choice" data-i="${i}">${zengin(s)}</button>`).join('')}</div>`);
      view.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        sndTap(); view.querySelectorAll('.choice').forEach(x => { x.disabled = true; }); b.classList.add('sec');
        A.devam('Deneyi yap ve gözle 👀', () => {
          sus(); $('al').innerHTML = ''; A.yon('Gözlemini oku.', 'Şimdi bundan ne sonuç çıkar?');
          A.orta(`${bas}${dz}<div class="kap goz"><b class="bas">👀 Gözlem</b><br>${zengin(d.gozlem)}</div><div class="muted">Tahminin: ${zengin(d.tL[b.dataset.i])}</div><div class="soru">${zengin(d.soru)}</div>`);
          A.secmeli(a, a.sik, d.dogru, d.acik); window.scrollTo(0, 0);
        });
      });
    },
    // "Kök kaç numara?": çizimdeki numaraya ya da alttaki düğmeye dokunulur
    sema(a) {
      const C = CIZIM[a.c.ciz], bitti = []; let n = 0, hata = false;
      const ciz = () => {
        const i = a.sira[n], son = n >= a.sira.length; A.yon(son ? pick(PRAISE) : `“${esc(C.p[i][0])}” kaç numara?`, son ? 'Çizimi bir kez daha gözden geçir.' : esc(C.ad));
        A.orta(`${cizim(a.c.ciz, { bitti })}${son ? `<ol class="fenL">${C.p.map(p => `<li>${esc(p[0])}</li>`).join('')}</ol>` : `<div class="fenNo">${C.p.map((_, k) => `<button data-i="${k}" ${bitti.includes(k) ? 'disabled' : ''}>${k + 1}</button>`).join('')}</div>`}`);
        if (son) return A.devam('Devam ▶', A.ileri, 'green');
        const dene = (k, b) => {
          if (bitti.includes(k)) return;
          if (k !== i) { sndBad(); b && b.classList.add('bad'); $('say').innerHTML = hata ? `<b>“${esc(C.p[i][0])}”: ${i + 1} numara.</b><small>${i + 1} numaraya dokun.</small>` : `<b>${k + 1} numara “${esc(C.p[k][0])}”.</b><small>“${esc(C.p[i][0])}” için bir daha bak.</small>`; hata = true; return; }
          A.puanla(a, !hata, 5); bitti.push(k); n++; hata = false; ciz();
        };
        view.querySelectorAll('.fenNo button').forEach(b => b.onclick = () => dene(+b.dataset.i, b));
        view.querySelectorAll('.fenS .ign').forEach((g, k) => { g.style.cursor = 'pointer'; g.onclick = () => dene(k); });
      }; ciz();
    },
    gorev(a) { A.yon('Şimdi çevrene bak!', 'Bilim evde ve bahçede de sürer.'); A.orta(`<div class="fenB" aria-hidden="true">🏡🔍</div><h2>Evde gözlem görevi</h2><div class="kap">${zengin(a.metin)}</div>`); A.devam('Tamam ✔', A.ileri, 'green'); }
  })
});
