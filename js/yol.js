'use strict';
/* Gezinme: açık ekran adres çubuğuna yazılır (#zebra, #konu-calis, #bahce, #kupa, #gelisim, #carpim, #oyunlar, #konu-<id>; Ayarlar bir penceredir, altındaki ekran korunur);
   sayfa yenilenince aynı ekran yeniden açılır. Ekran, görünümdeki belirgin öğelerden anlaşılır (hangi düğmeyle açıldığı fark etmez).
   history.replaceState kullanılır: geçmişe yeni adım eklenmez, çalışma kilidinin geri tuşu korumasıyla çakışmaz. (en son yüklenir) */
(function () {
  const setH = h => {
    const want = h ? '#' + h : '';
    if (location.hash === want || (!h && !location.hash)) return;
    try { history.replaceState(history.state, '', location.pathname + location.search + want); } catch (e) {}
  };
  // Ders ve soru ekranında hangi konuda olunduğunu hatırla
  let lastTi = null;
  ['lesson', 'startQuiz'].forEach(n => {
    const f = window[n]; if (typeof f !== 'function') return;
    window[n] = function (i) { lastTi = i; return f.apply(this, arguments); };
  });
  const has = s => !!view.querySelector(s);
  function detect() {
    let h = null;
    if (has('.colv')) h = 'col';
    else if (has('.snvv')) h = 'sinav';
    else if (has('.zb')) h = 'zebra';
    else if (has('#kcGrid')) h = 'konu-calis';
    else if (has('#bzGrid')) h = 'bahce';
    else if (has('#lbList')) h = 'kupa';
    else if (has('#gH')) h = 'gelisim';
    else if (has('.ctlv') || has('.ctq')) h = 'carpim';
    else if (has('#oyH') || has('#oyQ')) h = 'oyunlar';
    else if (has('.gradeNav') || has('.region')) h = '';
    else if ((has('.qtop') || has('#ln')) && lastTi != null && TOPICS[lastTi]) h = 'konu-' + TOPICS[lastTi].id;
    if (h !== null) setH(h);
  }
  let dT = 0;
  new MutationObserver(() => { clearTimeout(dT); dT = setTimeout(detect, 0); }).observe(view, { childList: true });

  function go(hash) {
    const h = String(hash || '').replace(/^#/, '');
    try {
      if (h === 'zebra' && window.zebraGorev) return window.zebraGorev();
      if (h === 'col' && window.colSafarisi) return window.colSafarisi();
      if (h === 'sinav' && window.sinavHaftasi) return window.sinavHaftasi();
      if (h === 'konu-calis' && window.konuCalis) return window.konuCalis();
      if (h === 'bahce' && window.bahce) return window.bahce();
      if (h === 'kupa' && $('btnLb')) return $('btnLb').click();
      if (h === 'gelisim' && window.gelisim) return window.gelisim();
      if (h === 'carpim' && window.carpimTablosu) return window.carpimTablosu();
      if (h === 'oyunlar' && window.oyunParki) return window.oyunParki();
      if (h.startsWith('konu-')) {
        const i = TOPICS.findIndex(t => t.id === h.slice(5));
        if (i >= 0) { lastTi = i; return lesson(i, 0); }   // konu sayfalarından (/konu/…) gelen herkes derse girebilsin; sıra kilidi yalnız haritada
      }
    } catch (e) { console.warn('yol', e); }
    home();
  }
  // Buluttan kayıt gelince (hesap.js) ana sayfaya değil, açık olan ekrana dön
  window.yolYenile = () => go(location.hash);
  // Adres şimdi saklanır: 30 ms içinde yüklenen modüller ana sayfayı değiştirirse detect() adresi silebiliyor
  const ilk = location.hash;
  if (ilk.length > 1) setTimeout(() => go(ilk), 30);
})();
