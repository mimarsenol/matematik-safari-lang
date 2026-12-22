'use strict';
/* =========================================================
   Google Play: Android'de uygulamaya yönlendirme + bir süre kullanınca Play'de yorum isteme
   - Tarayıcıda (Android, uygulama kurulu değilse): ana sayfada kalıcı "Google Play'den indir" düğmesi ve
     kendi penceremizle davet. Davet 3 günde bir, en fazla 5 kez; "Bir daha sorma" denebilir. Site kullanılmaya devam eder.
   - Play uygulamasının içinde: 3 ayrı gün çalışmış, 150+ puanlı kişiye iyi geçen bir turdan sonra Play'de yorum daveti.
     14 günde bir, en fazla 3 kez; Play'i açan kişiye bir daha sorulmaz. Yorum karşılığında ödül verilmez, puan yönlendirilmez.
   - Soru çözerken ya da başka pencere açıkken ikisi de çıkmaz. Yalnızca Türkçe sayfada.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const PAKET = 'com.mathsafarix.app', GUN = 864e5, AD = 'matSafari_play';
  const ADRES = 'https://play.google.com/store/apps/details?id=' + PAKET;
  const oku = () => { try { return JSON.parse(localStorage.getItem(AD) || 'null') || {}; } catch (e) { return {}; } };
  const yaz = o => { try { localStorage.setItem(AD, JSON.stringify(Object.assign(oku(), o))); } catch (e) {} };

  // Uygulama siteyi kendi paket adıyla açar; başka uygulamalardan (Google, Gmail…) gelen bağlantılar sayılmaz
  const uygulamada = (() => {
    try {
      if (document.referrer.startsWith('android-app://' + PAKET)) sessionStorage.setItem(AD, '1');
      return sessionStorage.getItem(AD) === '1';
    } catch (e) { return document.referrer.startsWith('android-app://' + PAKET); }
  })();
  if (uygulamada) yaz({ uyg: Date.now() });   // Chrome ile uygulama aynı kaydı paylaşır: tarayıcı da kurulu olduğunu bilir
  const tarayicida = /Android/i.test(navigator.userAgent) && !uygulamada && !window.Capacitor && !matchMedia('(display-mode: standalone)').matches;
  let kurulu = Date.now() - (oku().uyg || 0) < 60 * GUN;

  const bos = () => $('modal').classList.contains('hidden') && !(typeof Q !== 'undefined' && Q) && !!view.querySelector('.hello') && document.visibilityState === 'visible';
  const baglanti = (id, yazi) => `<a class="btn plAc" id="${id}" href="${ADRES}" target="_blank" rel="noopener">${yazi}</a>`;

  // ------------------------------------------------ 1) tarayıcıdan uygulamaya
  function indirilebilir(now = Date.now()) {
    const p = oku();
    return tarayicida && !kurulu && !p.kapali && (p.n || 0) < 5 && now - (p.son || 0) >= 3 * GUN;
  }
  function indirSor() {
    yaz({ son: Date.now(), n: (oku().n || 0) + 1 });
    openModal(`<div class="head"><div class="big">🦁📲</div><h2>Uygulamamız Google Play'de!</h2>
      <p>Telefonuna kur, safariyi ana ekrandan tek dokunuşla aç. Ücretsiz.</p>
      <p class="muted">Hesabın varsa uygulamada aynı hesapla gir; puanların seninle gelir.</p></div>
      ${baglanti('plIndir', "▶ Google Play'den indir")}
      <button class="btn ghost" id="plSonra">Tarayıcıda devam et</button>
      <button class="tvAsla" id="plAsla">Bir daha sorma</button>`);
    $('plIndir').onclick = () => { setTimeout(closeModal, 300); };
    $('plSonra').onclick = () => closeModal();
    $('plAsla').onclick = () => { yaz({ kapali: 1 }); closeModal(); };
  }
  function dugme() {
    const eski = view.querySelector('.plDug');
    if (!tarayicida || kurulu) { if (eski) eski.remove(); return; }
    const h = view.querySelector('.hello'); if (!h || eski) return;
    const a = document.createElement('a'); a.className = 'plDug'; a.href = ADRES; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<i aria-hidden="true">📲</i><span><b>Uygulamayı indir</b>Google Play\'de ücretsiz</span><em aria-hidden="true">▶</em>';
    (view.querySelector('.sfKart') || view.querySelector('.kocK') || h).after(a);   // Koç Bilge ve Bugünkü Safari hep üstte kalır
  }

  // ------------------------------------------------ 2) uygulamada bir süre sonra yorum
  const aktifGun = () => Object.values(S.hist || {}).filter(v => v && v.q > 0).length;
  function yorumlanabilir(now = Date.now()) {
    const p = oku();
    if (!uygulamada || p.yKapali || p.yGitti || (p.yn || 0) >= 3 || now - (p.yson || 0) < 14 * GUN) return false;
    // Site içi yorum ve arkadaşına öner pencereleriyle üst üste binmesin
    if (now - ((S.yr || {}).son || 0) < 3 * GUN || now - ((S.tv || {}).son || 0) < 3 * GUN) return false;
    return (S.xp || 0) >= 150 && aktifGun() >= 3;
  }
  function yorumSor() {
    yaz({ yson: Date.now(), yn: (oku().yn || 0) + 1 });
    S.yr = S.yr || { sor: 0, son: 0 }; S.yr.son = Date.now(); save();   // site içi yorum isteği 10 gün sonraya kalır
    openModal(`<div class="head"><div class="big">🦁⭐</div><h2>Safari hakkında ne düşünüyorsun?</h2>
      <p>Görüşünü Google Play'de yazarsan uygulamayı daha iyi yapmamıza yardım edersin.</p>
      <p class="muted">Bu ekranı annene ya da babana göster; yorumu birlikte yazın.</p></div>
      ${baglanti('plYorum', "⭐ Google Play'de yorum yaz")}
      <button class="btn ghost" id="plSonra">Şimdi değil</button>
      <button class="tvAsla" id="plAsla">Bir daha sorma</button>`);
    $('plYorum').onclick = () => { yaz({ yGitti: 1 }); setTimeout(closeModal, 300); };
    $('plSonra').onclick = () => closeModal();
    $('plAsla').onclick = () => { yaz({ yKapali: 1 }); closeModal(); };
  }

  // ------------------------------------------------ zamanlama
  let iyiTur = false, soruldu = false;
  const _finish = finish;
  finish = function () {
    const q = Q, r = _finish.apply(this, arguments);
    try { const n = q && (q.mode === 'speed' ? q.n : q.total); if (n >= 5 && q.correct / n >= .7) iyiTur = true; } catch (e) {}
    return r;
  };
  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { dugme(); } catch (e) { console.warn('play', e); } return r; };
  // Ana sayfa art arda iki bakışta boşsa sorar: başka bir pencere tam açılırken araya girmez. Oturumda en fazla bir pencere.
  let sakin = 0;
  function bak() {
    if (soruldu) return;
    sakin = bos() ? sakin + 1 : 0;
    if (sakin < 2) return;
    if (indirilebilir()) { soruldu = true; indirSor(); }
    else if (iyiTur) { iyiTur = false; if (yorumlanabilir()) { soruldu = true; yorumSor(); } }
  }
  function basla() { try { dugme(); } catch (e) { console.warn('play', e); } if (tarayicida || uygulamada) setInterval(bak, 1500); }
  // Chrome, kurulu uygulamayı manifest'teki kayıttan bildirir
  if (tarayicida && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(l => { if (l.some(x => x.id === PAKET)) kurulu = true; }).catch(() => {}).then(basla);
  } else basla();

  const css = document.createElement('style');
  css.textContent = `
  a.plAc{display:block;text-align:center;text-decoration:none;box-sizing:border-box}
  .plDug{display:flex;align-items:center;gap:12px;box-sizing:border-box;width:100%;min-height:68px;margin:10px 0;padding:10px 16px;border-radius:24px;text-decoration:none;color:#fff;background:#146c43;box-shadow:0 6px 0 #0c4a2d}
  .plDug:active{transform:translateY(3px);box-shadow:0 3px 0 #0c4a2d}
  .plDug:focus-visible,a.plAc:focus-visible{outline:4px solid #ffd24a;outline-offset:2px}
  .plDug i{font-style:normal;font-size:34px;line-height:1}
  .plDug span{flex:1;min-width:0;font-size:16px;line-height:1.3}
  .plDug b{display:block;font-size:20px;line-height:1.2}
  .plDug em{font-style:normal;font-size:22px}`;
  document.head.appendChild(css);
  window.__play = { indirilebilir, yorumlanabilir, indirSor, yorumSor, uygulamada, tarayicida };
})();
