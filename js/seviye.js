'use strict';
/* =========================================================
   Seviyeler: yeni kullanıcıya sade uygulama, puan (⭐ S.xp) arttıkça özellikler aşama aşama açılır.
     🌱 Kaşif   (0+)    : ana düğme, Bugünkü Tekrar, Konu Çalış, Safari Koçu, Bahçem, Çarpım, Hatalarım, Hayvanlar, Hesap, Ayarlar
     🧭 Gezgin  (1000+) : + Oyun Parkı, Karışık Tekrar, Gelişimim
     🦁 Usta    (5000+) : + Kupa (liderlik, düello), Bildirimler (Safari Olimpiyatları), Arkadaşlarına öner
   - Bu modül gelmeden önce uygulamayı kullanmış olanlar (puanı olanlar) hiçbir şey kaybetmez: hepsi açık kalır.
   - Konular ve dersler hiçbir zaman kilitlenmez; yalnızca ek özellikler aşamalıdır.
   - Yeni seviyeye geçince kutlama penceresi açılır ve yeni açılanlar gösterilir.
   - Üst çubuktaki "Sv" rozeti seviye adını gösterir; dokununca seviye yolu açılır.
   ========================================================= */
(function () {
  const SV = [
    { n: 1, min: 0, e: '🌱', ad: 'Kaşif', acik: ['🗺️ Macera haritası ve dersler', '📣 Safari Koçu', '🔁 Bugünkü Tekrar · 📚 Konu Çalış', T('✖️ Çarpım Tablosu') + ' · 🦁 Bahçem', '📒 Hatalarım · 🐾 Hayvanlar'] },
    { n: 2, min: 1000, e: '🧭', ad: 'Gezgin', acik: ['🎮 Oyun Parkı', '🎲 Karışık Tekrar', '📈 Gelişimim'] },
    { n: 3, min: 5000, e: '🦁', ad: 'Safari Ustası', acik: ['🏆 Kupa: sıralama ve düellolar', '🏅 Safari Olimpiyatları ve bildirimler', '💌 Arkadaşlarına öner'] },
  ];
  const st = () => { S.sv = S.sv || {}; return S.sv; };
  // Eski kullanıcılar: bu modülden önce puan kazanmış olanlara her şey açık kalır
  (() => { const s = st(); if (s.basla == null) { s.basla = 1; if ((S.xp || 0) > 0) s.acik = 3; s.gordu = Math.max(s.acik || 1, puanSv()); save(); } })();
  function puanSv() { const x = S.xp || 0; return x >= 5000 ? 3 : x >= 1000 ? 2 : 1; }
  function seviye() { return Math.max(puanSv(), st().acik || 1); }
  window.seviye = seviye;

  const css = document.createElement('style');
  css.textContent = `
  body.svAz2 #oyBan, body.svAz2 [data-ban="oyBan"], body.svAz2 #mMix, body.svAz2 #mGel, body.svAz2 #nav [data-n="gel"],
  body.svAz3 #btnBil, body.svAz3 #btnLb, body.svAz3 #nav [data-n="lb"], body.svAz3 #mSh{display:none!important}
  #lvl{cursor:pointer}
  .svSerit{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 8px;padding:8px 12px;border:2px solid var(--line);border-radius:16px;background:#fff;font:inherit;text-align:left;cursor:pointer;color:#3a2e1f}
  .svSerit .svE{font-size:26px;flex:none}
  .svSerit .svT{flex:1;min-width:0;font-size:14px;font-weight:700}
  .svSerit .svT b{font-size:15px}
  .svBar{height:9px;border-radius:9px;background:#f1ead9;overflow:hidden;margin-top:4px}
  .svBar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#7bd389,#2fb36b)}
  .svYol{display:flex;flex-direction:column;gap:8px;margin:8px 0;text-align:left}
  .svK{border:2px solid var(--line);border-radius:16px;padding:10px 12px;background:#fff}
  .svK.on{border-color:#2fb36b;background:#effaf1}
  .svK.kilit{opacity:.75;background:#faf8f3}
  .svK h3{margin:0 0 4px;font-size:17px}
  .svK ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5}
  .svYeni ul{list-style:none;padding:0;margin:8px 0;font-size:17px;font-weight:800;line-height:1.8}`;
  document.head.appendChild(css);

  function uygula() {
    const n = seviye();
    document.body.classList.toggle('svAz2', n < 2);
    document.body.classList.toggle('svAz3', n < 3);
    const l = $('lvl'); if (l) { const s = SV[n - 1]; l.textContent = `${s.e} ${s.ad}`; l.title = 'Seviye yolu'; }
  }

  function sonraki() { const n = seviye(); return n < 3 ? SV[n] : null; }
  function serit() {
    const s = SV[seviye() - 1], x = sonraki();
    if (!x) return '';
    const onceki = s.min, kalan = Math.max(0, x.min - (S.xp || 0)), yuzde = Math.min(100, Math.max(0, ((S.xp || 0) - onceki) / (x.min - onceki) * 100));
    return `<button class="svSerit" id="svSerit"><span class="svE">${s.e}</span><span class="svT"><b>${s.ad}</b> · ${x.e} ${x.ad} olmaya <b>${kalan} ⭐</b> kaldı
      <div class="svBar"><i style="width:${yuzde}%"></i></div></span><span aria-hidden="true">›</span></button>`;
  }

  function yolEkrani() {
    const n = seviye(), x = S.xp || 0;
    openModal(`<div class="head"><div class="big">${SV[n - 1].e}</div><h2>Seviye yolun</h2><p class="muted">Soru çözdükçe ⭐ puan kazanırsın. Puanın arttıkça yeni özellikler açılır.</p><p><b>Puanın: ${x} ⭐</b></p></div>
      <div class="svYol">${SV.map(s => `<div class="svK ${s.n === n ? 'on' : s.n > n ? 'kilit' : ''}"><h3>${s.n > n ? '🔒' : s.e} ${s.ad} <small class="muted">${s.min ? s.min + ' ⭐' : 'başlangıç'}</small></h3>
        <ul>${s.acik.map(a => `<li>${a}</li>`).join('')}</ul></div>`).join('')}</div>
      <button class="btn" onclick="closeModal()">Tamam</button>`);
  }
  window.seviyeYolu = yolEkrani;

  function kutla(n) {
    const s = SV[n - 1];
    typeof sndWin === 'function' && sndWin(); typeof confetti === 'function' && confetti(['🎉', '⭐', s.e]);
    openModal(`<div class="head svYeni"><div class="big">${s.e}🎉</div><h2>Artık ${s.ad} oldun!</h2><p>${S.xp} ⭐ topladın. Yeni özellikler açıldı:</p>
      <ul>${s.acik.map(a => `<li>${a}</li>`).join('')}</ul></div>
      <button class="btn" id="svOk">Harika, keşfedeyim!</button>`);
    $('svOk').onclick = () => { closeModal(); if (view.querySelector('.hello')) home(); };
  }
  function kontrol() {
    const s = st(), n = seviye();
    if (n > (s.gordu || 1)) {
      s.gordu = n; save(); uygula();
      setTimeout(() => { if ($('modal').classList.contains('hidden')) kutla(n); else { const t = setInterval(() => { if ($('modal').classList.contains('hidden')) { clearInterval(t); kutla(n); } }, 1500); } }, 1200);
    }
  }

  const _top = topbar;
  topbar = function () { const r = _top.apply(this, arguments); try { uygula(); } catch (e) {} return r; };
  const _home = home;
  home = function () {
    const r = _home.apply(this, arguments);
    try {
      uygula();
      const h = view.querySelector('.hello');
      if (h && (S.xp || 0) > 0 && !$('svSerit')) { const sr = serit(); if (sr) { h.insertAdjacentHTML('afterend', sr); $('svSerit').onclick = () => { typeof sndTap === 'function' && sndTap(); yolEkrani(); }; } }
      kontrol();
    } catch (e) { console.warn('seviye', e); }
    return r;
  };
  const _finish = finish;
  finish = function () { const r = _finish.apply(this, arguments); try { uygula(); kontrol(); } catch (e) { console.warn('seviye', e); } return r; };

  const l = $('lvl'); if (l) l.onclick = () => { typeof sndTap === 'function' && sndTap(); yolEkrani(); };
  uygula();
  if (view.querySelector('.hello')) home();
  window.__seviye = { SV, puanSv, kontrol, uygula };
})();
