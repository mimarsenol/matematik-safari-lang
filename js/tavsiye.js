'use strict';
/* =========================================================
   Tavsiye et — paylaşım ekranı + haftada en fazla bir kez nazik hatırlatma
   - Paylaşım ekranı: hazır metinler (arkadaşa, aileye, öğretmene, kendi başarım), metin düzenlenebilir;
     Paylaş (telefonun paylaşım menüsü) · WhatsApp · Kopyala.
   - Hatırlatma yalnızca düzenli kullananlara: son 14 günde en az 3 farklı gün, ilk kullanımdan 3+ gün sonra,
     son gösterimden 7+ gün sonra; soru çözerken ya da başka pencere açıkken asla çıkmaz.
     "Bir daha sorma" denirse ya da kişi zaten paylaştıysa bir daha gösterilmez (paylaştıysa 30 gün sonra en fazla bir kez).
   - Yalnızca Türkçe sayfada.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const SITE = (window.DERS && DERS.adres) || 'https://mathsafarix.com';
  const GUN = 864e5;
  const st = () => { S.tv = S.tv || { gun: [], son: 0, red: 0 }; return S.tv; };
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const yildiz = () => Object.values(S.stars || {}).reduce((a, b) => a + (+b || 0), 0);

  // ------------------------------------------------ hazır metinler (kullanıcı değiştirebilir)
  function metinler() {
    const y = yildiz(), ad = (S.name && !S.nameAuto) ? S.name : '';
    const L = [
      { k: 'arkadas', e: '🙋', b: 'Arkadaşıma',
        t: `Selam! Son zamanlarda ${T('Math Safarix ile matematik')} çalışıyorum. Hayvanlarla oyun gibi, hiç sıkıcı değil 🦁 Senin de haberin olsun istedim, bir göz at: ${SITE}` },
      { k: 'aile', e: '🏠', b: 'Aileye / veliye',
        t: `Merhaba! ${T("Math Safarix diye bir uygulama kullanıyoruz: 1-8. sınıf matematiğini oyunlarla anlatıyor, LGS'ye de hazırlıyor.")} Ücretsiz ve telefonda çalışıyor. Belki sizin de işinize yarar: ${SITE}` },
      { k: 'ogretmen', e: '🍎', b: 'Öğretmenime',
        t: `Merhaba hocam, ${T('Math Safarix')} diye bir uygulama buldum. Konuları hayvan karakterlerle anlatıp alıştırma yaptırıyor. Sınıfta da işe yarayabilir diye düşündüm: ${SITE}` },
    ];
    if (y >= 3) L.push({ k: 'basari', e: '⭐', b: 'Başarımla',
      t: `${T('Math Safarix')}'te şimdiye kadar ${y} yıldız topladım ⭐ Sen de gelip bana yetişebilir misin? 😄 ${SITE}` });
    if (ad) L.forEach(x => { if (x.k === 'arkadas') x.t = x.t.replace('Selam!', `Selam, ben ${ad}!`); });
    return L;
  }

  // ------------------------------------------------ paylaşım ekranı
  function tavsiye(kaynak) {
    const L = metinler();
    let sec = L[0];
    openModal(`<div class="head"><div class="big">💌</div><h2>Arkadaşlarına öner</h2><p class="muted">Hazır bir metin seç; istersen kendi sözlerinle değiştir.</p></div>
      <div class="tvSec">${L.map((x, i) => `<button data-i="${i}" class="${i ? '' : 'on'}">${x.e} ${x.b}</button>`).join('')}</div>
      <textarea id="tvMetin" class="tvMetin" rows="5" maxlength="600"></textarea>
      <div class="tvBt">
        ${navigator.share ? '<button class="btn share" id="tvPay">📤 Paylaş</button>' : ''}
        <button class="btn" id="tvWa" style="background:#25d366">WhatsApp</button>
        <button class="btn ghost" id="tvKop">🔗 Kopyala</button>
      </div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    const ta = $('tvMetin'); ta.value = sec.t;
    $('sheet').querySelectorAll('.tvSec [data-i]').forEach(b => b.onclick = () => {
      sndTap && sndTap(); sec = L[+b.dataset.i]; ta.value = sec.t;
      $('sheet').querySelectorAll('.tvSec button').forEach(x => x.classList.toggle('on', x === b));
    });
    const metin = () => { let t = ta.value.trim() || sec.t; if (!t.includes(SITE.replace(/^https?:\/\//, ''))) t += ' ' + SITE; return t; };
    const oldu = () => { const s = st(); s.paylasti = Date.now(); save && save(); floatText && floatText('💌 Teşekkürler!'); };
    if ($('tvPay')) $('tvPay').onclick = async () => {
      try { await navigator.share({ title: T('Math Safarix'), text: metin() }); oldu(); }
      catch (e) { if (!(e && e.name === 'AbortError')) $('tvKop').click(); }
    };
    $('tvWa').onclick = () => { window.open('https://wa.me/?text=' + encodeURIComponent(metin()), '_blank', 'noopener'); oldu(); };
    $('tvKop').onclick = async () => {
      try { await navigator.clipboard.writeText(metin()); $('tvKop').textContent = '✅ Kopyalandı'; oldu(); }
      catch (e) { ta.select(); $('tvKop').textContent = 'Metni seçtim, kopyalayabilirsin'; }
    };
  }
  window.tavsiye = tavsiye;

  // ------------------------------------------------ haftalık nazik hatırlatma
  function uygunMu(now = Date.now()) {
    const s = st();
    if (s.kapali) return false;
    if (window.seviye && window.seviye() < 3) return false;   // öneri penceresi Safari Ustası seviyesinde açılır
    if (s.paylasti && now - s.paylasti < 30 * GUN) return false;
    if (now - (s.son || 0) < 7 * GUN) return false;
    const sinir = new Date(now - 14 * GUN).toISOString().slice(0, 10);
    if (s.gun.filter(g => g >= sinir).length < 3) return false;
    if (!s.ilk || now - s.ilk < 3 * GUN) return false;
    return true;
  }
  function mesgulMu() {
    return !$('modal').classList.contains('hidden') || (typeof Q !== 'undefined' && Q) || view.querySelector('.sq') || !(view.querySelector('.region') || view.querySelector('.hello'));
  }
  function hatirlat() {
    const s = st(); s.son = Date.now(); save && save();
    const ad = (S.name && !S.nameAuto) ? `, ${esc(S.name)}` : '';
    openModal(`<div class="head"><div class="big">🦁💌</div><h2>Safari arkadaşlarla daha eğlenceli${ad}!</h2>
      <p>${T('Math Safarix')}'i düzenli kullandığını görüyoruz, harikasın! 🌟</p><p class="muted">Sevdiğin birine önermek ister misin? Hazır bir mesaj var, istersen değiştirebilirsin.</p></div>
      <button class="btn share" id="tvEvet">💌 Evet, öner</button>
      <button class="btn ghost" id="tvSonra">Şimdi değil</button>
      <button class="tvAsla" id="tvAsla">Bir daha sorma</button>`);
    $('tvEvet').onclick = () => tavsiye('hatirlatma');
    $('tvSonra').onclick = () => { s.red = (s.red || 0) + 1; save && save(); closeModal(); };
    $('tvAsla').onclick = () => { s.kapali = 1; save && save(); closeModal(); floatText && floatText('Tamam, bir daha sormayacağız 👍'); };
  }

  // gün kaydı
  (() => { const s = st(), b = bugun(); if (!s.ilk) s.ilk = Date.now(); if (!s.gun.includes(b)) { s.gun.push(b); s.gun = s.gun.slice(-30); save && save(); } })();
  // oturumda 90 sn geçtikten sonra, kişi haritadayken ve boştayken bir kez dener
  const t0 = Date.now(); let denendi = false;
  const tik = setInterval(() => {
    if (denendi) return clearInterval(tik);
    if (Date.now() - t0 < 90e3 || document.visibilityState !== 'visible' || mesgulMu()) return;
    denendi = true; clearInterval(tik);
    if (uygunMu()) hatirlat();
  }, 5000);

  const css = document.createElement('style');
  css.textContent = `
  .tvSec{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:6px 0}
  .tvSec button{border:2px solid var(--line);background:#fff;border-radius:14px;padding:8px;font:inherit;font-weight:800;font-size:15px;cursor:pointer}
  .tvSec button.on{border-color:var(--pri);background:#fff4e8}
  .tvMetin{width:100%;box-sizing:border-box;border:2px solid var(--line);border-radius:14px;padding:10px;font:inherit;font-size:16px;line-height:1.4;resize:vertical}
  .tvBt{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px}
  .tvBt .btn{margin:6px 0}
  .tvAsla{display:block;margin:8px auto 0;background:none;border:0;color:#8a8494;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer}`;
  document.head.appendChild(css);
  window.__tavsiye = { uygunMu, hatirlat };
})();
