'use strict';
/* Sade ana sayfa (çocuklar için tek net adım). Diğer modüller ana sayfayı kurduktan sonra düzeni sadeleştirir:
   1) En üstte kocaman "Sıradaki görevin" düğmesi (yıldızı yoksa önce ders, varsa alıştırma).
   2) Büyük afişler (Bahçem, Çarpım, Oyunlar) yan yana küçük kutulara dönüşür; bahçede bekleyen bir şey varsa kırmızı nokta.
   3) Yalnızca seçili sınıfın bölgesi açık (sınıf düğmeleri haritanın altında); basınca o bölge açılır ve seçim hatırlanır (S.gradeR).
   4) "Hesap aç" kartı ilk yıldızdan önce gösterilmez, sonra sayfanın altına iner.
   Hiçbir modülün kendi kodu değiştirilmez; bu dosya en son (yol.js'ten önce) yüklenir. */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .goNext{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0 8px;padding:14px 16px;border-radius:24px;border:0;cursor:pointer;
    background:linear-gradient(135deg,#ff9f43,#ff7a1a);color:#fff;font:inherit;text-align:left;box-shadow:0 6px 0 #d65f0a;animation:gnPulse 2.4s ease-in-out infinite}
  .goNext:active{transform:translateY(4px);box-shadow:0 2px 0 #d65f0a}
  .goNext .gnE{font-size:46px;line-height:1;background:rgba(255,255,255,.25);border-radius:18px;padding:6px 8px;flex:none}
  .goNext .gnT{flex:1;min-width:0;display:flex;flex-direction:column}
  .goNext small{font-size:14px;font-weight:700;opacity:.9}
  .goNext b{font-size:21px;font-weight:900;line-height:1.15}
  .goNext span{font-size:13px;opacity:.9}
  .goNext i{font-style:normal;font-size:30px;flex:none}
  @keyframes gnPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.015)}}
  .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:0 0 10px}
  .tiles button{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:18px;border:0;cursor:pointer;
    font:inherit;font-weight:800;font-size:14px;color:#3a2e1f;box-shadow:0 4px 0 rgba(0,0,0,.12)}
  .tiles button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.12)}
  .tiles button b{font-size:32px;line-height:1.1;font-weight:400}
  .tiles .dot{position:absolute;top:6px;right:8px;width:12px;height:12px;border-radius:50%;background:#ff4d4d;border:2px solid #fff}
  .sadeHid{display:none!important}
  .region.kapali{display:none}
  .gradeNav button.on{outline:4px solid #ff8a3d;outline-offset:-2px}
  `;
  document.head.appendChild(css);

  const regionOf = i => (TOPICS[i] || {}).region || 0;
  const firstOpenIn = r => TOPICS.findIndex((t, i) => t.region === r && unlocked(i) && !((S.stars[t.id] || 0) >= 1));
  const nextOverall = () => TOPICS.findIndex((t, i) => unlocked(i) && !((S.stars[t.id] || 0) >= 1));

  function sadele() {
    const hello = view.querySelector('.hello'); if (!hello || view.querySelector('.goNext')) return;
    const nAll = nextOverall();
    if (S.gradeR == null || !REGIONS[S.gradeR]) S.gradeR = nAll >= 0 ? regionOf(nAll) : 0;
    const R = S.gradeR;

    // 1) Sıradaki görev: seçili sınıftaki ilk açık konu; yoksa genel sıradaki; hepsi bittiyse karışık tekrar
    let i = firstOpenIn(R); if (i < 0) i = nAll;
    let go;
    if (i >= 0) {
      const t = TOPICS[i], st = S.stars[t.id] || 0;
      go = `<button class="goNext" id="gNext"><div class="gnE">${t.emoji}</div><div class="gnT"><small>${T('Sıradaki görevin')}</small><b>${esc(t.name)}</b>
        <span>${st ? T('Alıştırma · 10 soru') : T`${esc((t.animal || '').split(' ')[0])} önce anlatacak`}</span></div><i>▶</i></button>`;
    } else go = `<button class="goNext" id="gNext"><div class="gnE">🏆</div><div class="gnT"><small>${T('Bütün konuları bitirdin!')}</small><b>${T('Karışık tekrar yap')}</b></div><i>▶</i></button>`;
    hello.insertAdjacentHTML('afterend', go);
    $('gNext').onclick = () => {
      sndTap && sndTap();
      if (i < 0) { const b = $('mMix'); return b ? b.click() : null; }
      (S.stars[TOPICS[i].id] || 0) ? startQuiz(i, 'practice') : lesson(i, 0);
    };

    // 2) Afişleri küçük kutulara çevir
    const tiles = [];
    const ban = (id, emoji, name, bg) => {
      const b = $(id); if (!b) return;
      const small = (b.querySelector('small') || {}).textContent || '';
      const dot = id === 'bzBan' && /bekliyor|acıktı|yavru/i.test(small);
      b.classList.add('sadeHid');
      tiles.push(`<button data-ban="${id}" style="background:${bg}"><b>${emoji}</b>${name}${dot ? '<span class="dot"></span>' : ''}</button>`);
    };
    ban('bzBan', '🦁', T('Bahçem'), 'linear-gradient(180deg,#e7f8d9,#c9eeb0)');
    ban('ctBan', '✖️', T('Çarpım'), 'linear-gradient(180deg,#efe9ff,#dcd0ff)');
    ban('oyBan', '🎮', T('Oyunlar'), 'linear-gradient(180deg,#fff1d6,#ffe0a8)');
    if (tiles.length) {
      $('gNext').insertAdjacentHTML('afterend', `<div class="tiles">${tiles.join('')}</div>`);
      view.querySelectorAll('[data-ban]').forEach(b => b.onclick = () => { const o = $(b.dataset.ban); o && o.click(); });
    }

    // 3) Yalnızca seçili sınıfın bölgesi açık
    view.querySelectorAll('section.region').forEach(s => s.classList.toggle('kapali', s.id !== 'reg' + R));
    const gn = view.querySelector('.gradeNav');
    if (gn) {
      const h3 = gn.querySelector('h3'); if (h3) h3.textContent = T('📚 Başka sınıfa geç');
      const reg = $('reg' + R); if (reg) reg.after(gn);   // sınıf seçimi bir kere yapılır: konu haritasının altında dursun
      gn.querySelectorAll('[data-r]').forEach(b => {
        b.classList.toggle('on', +b.dataset.r === R);
        b.onclick = () => { sndTap && sndTap(); S.gradeR = +b.dataset.r; save(); home(); const s = $('reg' + S.gradeR); s && s.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      });
    }

    // 4) Hesap kartı: ilk yıldızdan önce gizli, sonra en alta
    const acc = $('hReg') && $('hReg').closest('.card');
    if (acc) {
      const stars = TOPICS.reduce((a, t) => a + (S.stars[t.id] || 0), 0);
      if (!stars) acc.classList.add('sadeHid');
      else { const mb = view.querySelector('.mapbtns'); if (mb) mb.before(acc); }
    }
  }

  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { sadele(); } catch (e) { console.warn('sade', e); } return r; };
  if (view.querySelector('.hello')) sadele();
})();
