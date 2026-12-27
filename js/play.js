'use strict';
/* =========================================================
   Google Play: Android'de uygulama zorunlu + bir süre kullanınca Play'de yorum isteme
   - Android tarayıcısında (uygulama kurulu değilse) tam ekran "uygulamayı indir" ekranı açılır; indirmeden site kullanılamaz, kapatılamaz.
     Play uygulamasının içi, ana ekrana eklenmiş site, iPhone/iPad, bilgisayar ve Google Play'i olmayan Huawei cihazları kapsam dışıdır.
     Konu sayfaları (/konu/…, /konular), gizlilik ve hesap silme bu betiği yüklemez, herkese açık kalır.
   - "Uygulamayı aç" uygulama kuruluysa onu açar (tanınmayan kurulu cihaz kilitli kalmasın), değilse Play'e gider.
   - Tarayıcıda hesapsız ilerlemesi olan çocuk, ekrandan ayrılmadan hesap açıp puanlarını saklayabilir.
   - Play uygulamasının içinde: 3 ayrı gün çalışmış, 150+ puanlı kişiye iyi geçen bir turdan sonra Play'de yorum daveti.
     14 günde bir, en fazla 3 kez; Play'i açan kişiye bir daha sorulmaz. Yorum karşılığında ödül verilmez, puan yönlendirilmez.
     Soru çözerken ya da başka pencere açıkken çıkmaz.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const PAKET = 'com.mathsafarix.app', GUN = 864e5, AD = 'matSafari_play';
  const ADRES = 'https://play.google.com/store/apps/details?id=' + PAKET;
  const INDIR = ADRES + '&referrer=' + encodeURIComponent('utm_source=mathsafarix&utm_medium=site');   // Play Console'da siteden gelen indirmeler ayrı görünür
  const AC = 'intent://mathsafarix.com/#Intent;scheme=https;package=' + PAKET + ';S.browser_fallback_url=' + encodeURIComponent(INDIR) + ';end';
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
  const ua = navigator.userAgent, playYok = /HuaweiBrowser|HMSCore|HarmonyOS/i.test(ua);
  const tarayicida = /Android/i.test(ua) && !playYok && !uygulamada && !window.Capacitor && !matchMedia('(display-mode: standalone)').matches;
  let kurulu = Date.now() - (oku().uyg || 0) < 60 * GUN;

  const bos = () => $('modal').classList.contains('hidden') && !(typeof Q !== 'undefined' && Q) && !!view.querySelector('.hello') && document.visibilityState === 'visible';
  const baglanti = (id, yazi) => `<a class="btn plAc" id="${id}" href="${ADRES}" target="_blank" rel="noopener">${yazi}</a>`;

  // ------------------------------------------------ 1) tarayıcıdan uygulamaya: zorunlu indirme ekranı
  let kapi = null, hesapta = false;
  const hesapVar = () => { try { return !!localStorage.getItem('matSafari_auth'); } catch (e) { return false; } };
  const kilit = v => [...document.body.children].forEach(e => { if (e !== kapi) e.inert = v; });   // alt menü dahil sayfanın tamamı
  function kapiAc() {
    if (kapi || !tarayicida || kurulu) return;
    kapi = document.createElement('div'); kapi.id = 'plKapi';
    kapi.setAttribute('role', 'dialog'); kapi.setAttribute('aria-modal', 'true'); kapi.setAttribute('aria-labelledby', 'plBas');
    kapi.innerHTML = `<div class="plIc"><img src="/icons/icon-192.png" alt="" width="112" height="112">
      <h1 id="plBas">Safari artık uygulamada!</h1>
      <p>Matematik, İngilizce, Fen, Türkçe ve Almanca tek uygulamada. Devam etmek için ücretsiz uygulamayı indir.</p>
      <a class="btn green plAc" id="plIndir" href="${INDIR}">▶ Google Play'den indir</a>
      <a class="btn ghost plAc" id="plUyg" href="${AC}">Zaten yüklü, uygulamayı aç</a>
      <small>Hesabın varsa uygulamada aynı hesapla gir; puanların seninle gelir.</small>
      ${(S.xp || 0) > 0 && !hesapVar() ? '<button class="tvAsla" id="plHesap">Puanlarım kaybolmasın: önce hesap aç</button>' : ''}</div>`;
    document.body.appendChild(kapi); document.body.classList.add('plKilit'); kilit(true);
    if ($('plHesap')) $('plHesap').onclick = hesapAc;
    if ($('plIndir').focus) $('plIndir').focus({ preventScroll: true });
  }
  function kapiKapat() { if (!kapi) return; kapi.remove(); kapi = null; document.body.classList.remove('plKilit'); kilit(false); }
  // Hesap penceresi (hesap.js) açıkken ekran çekilir; pencere kapanınca geri gelir
  function hesapAc() { kapiKapat(); hesapta = true; settings(); const b = $('sA'); if (b) b.click(); }
  function kapiBak() {
    if (hesapta && !$('modal').classList.contains('hidden')) return;
    hesapta = false; if (kurulu) kapiKapat(); else kapiAc();
  }
  // Chrome, kurulu uygulamayı manifest'teki kayıttan bildirir. Cevabı esastır: uygulama silindiyse eski "uyg" kaydı ekranı engellemez.
  // "uyg" kaydı yalnız bunu bildiremeyen tarayıcılarda kullanılır.
  const kuruluMu = () => navigator.getInstalledRelatedApps
    ? navigator.getInstalledRelatedApps().then(l => { kurulu = l.some(x => x.id === PAKET); }).catch(() => {}) : Promise.resolve();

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
  // Ana sayfa art arda iki bakışta boşsa sorar: başka bir pencere tam açılırken araya girmez. Oturumda en fazla bir pencere.
  let sakin = 0;
  function bak() {
    if (soruldu) return;
    sakin = bos() ? sakin + 1 : 0;
    if (sakin < 2) return;
    if (iyiTur) { iyiTur = false; if (yorumlanabilir()) { soruldu = true; yorumSor(); } }
  }
  if (uygulamada) setInterval(bak, 1500);
  const hazir = !tarayicida ? Promise.resolve() : kuruluMu().then(() => {
    kapiBak(); setInterval(kapiBak, 700);
    // Play'den dönünce uygulama kurulduysa ekran kalkar, silindiyse gelir
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') kuruluMu(); });
  });

  const css = document.createElement('style');
  css.textContent = `
  a.plAc{display:block;text-align:center;text-decoration:none;box-sizing:border-box}
  a.plAc:focus-visible{outline:4px solid #ffd24a;outline-offset:2px}
  body.plKilit{overflow:hidden}
  #plKapi{position:fixed;inset:0;z-index:60;display:flex;overflow:auto;padding:16px;box-sizing:border-box;text-align:center;background:linear-gradient(180deg,var(--bg),var(--bg2))}
  .plIc{margin:auto;width:100%;max-width:420px}
  .plIc img{display:block;margin:0 auto min(16px,2vh);width:min(112px,18vh);height:auto;border-radius:26px;box-shadow:var(--shadow)}
  .plIc h1{margin:0 0 8px;font-size:clamp(23px,4.2vh,32px);line-height:1.15}
  .plIc p{margin:0 0 min(18px,2.4vh);font-size:clamp(15px,2.4vh,18px);line-height:1.4}
  .plIc small{display:block;margin-top:10px;font-size:14px;color:#5f5968}
  .plIc .tvAsla{color:#5f5968;min-height:44px}
  @media (max-height:420px) and (orientation:landscape){.plIc img{display:none}}`;
  document.head.appendChild(css);
  window.__play = { yorumlanabilir, yorumSor, kapiBak, uygulamada, tarayicida, hazir };
})();
