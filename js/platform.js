/* Safarix Platformu düğmesi: ana sayfada Koç Bilge ve Bugünkü Safari kartlarının altında durur, öteki dersleri açar.
   Ders şeridi ve kaydırma: ana sayfanın en üstünde dersler yan yana durur; sağdan sola çekince sonraki, soldan sağa çekince önceki ders açılır.
   Kaydırma yalnız ana sayfada çalışır; soru, ders, oyun ya da açık pencere varken çalışmaz.
   Ders listesi ve adresler /safarix/ayar.js dosyasından gelir; o dosya yüklenmediyse düğme çizilmez. Yalnız Türkçe arayüzde. */
(function () {
  if ((document.documentElement.lang || 'tr').slice(0, 2) !== 'tr') return;
  const css = document.createElement('style');
  css.textContent = `
  .pfDug{display:flex;align-items:center;gap:12px;width:100%;min-height:76px;margin:10px 0;padding:12px 16px;border:0;border-radius:24px;text-align:left;font:inherit;color:#fff;cursor:pointer;background:linear-gradient(135deg,#1c7f67,#2a5fd0);box-shadow:0 6px 0 rgba(20,60,90,.35)}
  .pfDug:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(20,60,90,.35)}
  .pfDug:focus-visible{outline:4px solid #ffd24a;outline-offset:2px}
  .pfDug i{font-style:normal;font-size:38px;line-height:1}
  .pfDug span{flex:1;min-width:0;font-size:16px;line-height:1.3}
  .pfDug b{display:block;font-size:21px;line-height:1.2}
  .pfDug em{font-style:normal;font-size:24px}
  .pfSer{display:flex;gap:6px;margin:8px 0 10px}
  .pfSer a{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;min-height:46px;padding:4px;box-sizing:border-box;border-radius:16px;background:#fff;border:3px solid var(--line);color:#3b3346;font-size:clamp(13px,3.9vw,17px);font-weight:800;line-height:1.1;text-decoration:none;white-space:nowrap}
  .pfSer a i{font-style:normal;font-size:20px}
  @media (max-width:460px){.pfSer{gap:4px}.pfSer a{flex-direction:column;gap:0;padding:4px 2px;font-size:clamp(12px,3.6vw,16px)}}
  .pfSer a[aria-current]{border-color:var(--pf);background:color-mix(in srgb,var(--pf) 14%,#fff)}
  .pfSer a:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  body.pfKay{touch-action:pan-y}
  .pfPer{position:fixed;top:0;bottom:0;width:100%;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;text-align:center;pointer-events:none;will-change:transform}
  .pfPer i{font-style:normal;font-size:84px;line-height:1}.pfPer b{font-size:30px;line-height:1.15;text-shadow:0 2px 6px rgba(0,0,0,.35)}.pfPer span{font-size:18px;text-shadow:0 1px 4px rgba(0,0,0,.4)}
  .pfPer.git{transition:transform .22s ease-out;pointer-events:auto}
  @media (prefers-reduced-motion:reduce){.pfPer.git{transition:none}}`;
  document.head.appendChild(css);
  function dugme() {
    const A = window.SAFARIX_AYAR, hello = view.querySelector('.hello');
    if (!A || !hello || view.querySelector('.pfDug')) return;
    const diger = A.dersler.filter(d => d.id !== ((window.DERS || {}).id || 'mat')).map(d => d.ad).join(', ');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pfDug';
    b.innerHTML = `<i aria-hidden="true">🌍</i><span><b>${A.marka} Platformu</b>${window.DERS ? 'Diğer ders' : 'Yeni ders'}: ${diger}</span><em aria-hidden="true">▶</em>`;
    b.onclick = () => { try { window.sndTap && sndTap(); } catch (e) {} location.href = A.yol; };
    (view.querySelector('.sfKart') || view.querySelector('.kocK') || hello).after(b);
  }
  // ---------- ders şeridi ----------
  const suanki = () => (window.DERS || {}).id || 'mat';
  const kisa = d => d.kisa || d.ad.split(' ')[0];
  function serit() {
    const A = window.SAFARIX_AYAR, hello = view.querySelector('.hello');
    document.body.classList.toggle('pfKay', !!(A && hello));
    if (!A || !hello || A.dersler.length < 2 || view.querySelector('.pfSer')) return;
    const n = document.createElement('nav'); n.className = 'pfSer'; n.setAttribute('aria-label', 'Dersler');
    n.innerHTML = A.dersler.map(d => `<a href="${d.adres}" data-d="${d.id}" style="--pf:${d.renk}"${d.id === suanki() ? ' aria-current="page"' : ''}><i aria-hidden="true">${d.hayvan || d.emoji}</i>${kisa(d)}</a>`).join('');
    n.onclick = e => {
      const l = e.target.closest('a'); if (!l || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); const L = A.dersler, i = L.findIndex(d => d.id === suanki()), j = L.findIndex(d => d.id === l.dataset.d);
      if (j < 0 || i === j) return;
      try { window.sndTap && sndTap(); } catch (x) {}
      perde(L[j], j > i ? 1 : -1); void P.offsetWidth; ac(L[j]);
    };
    view.prepend(n);
  }

  // ---------- kaydırarak ders değiştirme ----------
  const KENAR = 24, KARAR = 12;           // ekran kenarı telefonun kendi geri hareketine kalır
  let K = null, P = null, acilan = false;
  function komsu(yon) { const L = (window.SAFARIX_AYAR || { dersler: [] }).dersler, i = L.findIndex(d => d.id === suanki()); return i < 0 ? null : L[i + yon] || null; }
  const uygun = () => !acilan && !!view.querySelector('.hello') && $('modal').classList.contains('hidden') && !(typeof Q !== 'undefined' && Q) && !document.getElementById('tahta');
  // Yana kayan bir alanın, yazı kutusunun ya da kaydırma çubuğunun içinde başlayan hareket oraya aittir
  function sahipli(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      if (/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(el.tagName)) return true;
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  }
  function perde(d, yon) {
    if (P) P.remove();
    P = document.createElement('div'); P.className = 'pfPer'; P.style.background = `linear-gradient(rgba(0,0,0,.18),rgba(0,0,0,.18)),${d.renk}`; P.style.left = yon > 0 ? '100%' : '-100%';
    P.innerHTML = `<i aria-hidden="true">${d.hayvan || d.emoji}</i><b>${d.ad}</b><span>Bırakınca açılır</span>`;
    document.body.appendChild(P);
  }
  const kaldir = () => { if (P) P.remove(); P = null; };
  function ac(d) {
    acilan = true; P.classList.add('git'); P.style.transform = `translateX(${P.style.left === '100%' ? '-100%' : '100%'})`;
    P.querySelector('span').textContent = 'Açılıyor…'; P.setAttribute('role', 'status');
    setTimeout(() => { location.href = d.adres; }, 200);
    setTimeout(() => { acilan = false; kaldir(); }, 12000);   // internet yoksa ekran kapalı kalmasın
  }
  function vazgec() { const p = P; P = null; if (!p) return; p.classList.add('git'); p.style.transform = 'none'; setTimeout(() => p.remove(), 240); }
  document.addEventListener('touchstart', e => {
    if (K && K.yon) vazgec();
    K = null; if (e.touches.length !== 1 || !uygun()) return;
    const t = e.touches[0]; if (t.clientX < KENAR || t.clientX > innerWidth - KENAR || sahipli(e.target)) return;
    K = { x: t.clientX, y: t.clientY, t: Date.now(), yon: 0, dx: 0 };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!K) return; const t = e.touches[0], dx = t.clientX - K.x, dy = t.clientY - K.y;
    if (!K.yon) {
      if (Math.abs(dx) < KARAR && Math.abs(dy) < KARAR) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.5) { K = null; return; }   // dikey hareket: sayfa kayar
      K.yon = dx < 0 ? 1 : -1; K.d = komsu(K.yon); if (!K.d) { K = null; return; }
      perde(K.d, K.yon);
    }
    K.dx = Math.max(0, -dx * K.yon); P.style.transform = `translateX(${-K.yon * K.dx}px)`;
  }, { passive: true });
  function birak(e) {
    const k = K; K = null; if (!k || !k.yon) return;
    const hizli = k.dx > 50 && k.dx / (Date.now() - k.t) > .5;
    if (e.type === 'touchend' && uygun() && (k.dx > Math.min(140, innerWidth * .3) || hizli)) ac(k.d); else vazgec();
  }
  document.addEventListener('touchend', birak); document.addEventListener('touchcancel', birak);
  addEventListener('pageshow', e => { if (e.persisted) { acilan = false; kaldir(); } });   // geri tuşuyla dönünce perde kalmasın

  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { dugme(); serit(); } catch (e) { console.warn('platform', e); } return r; };
  try { dugme(); serit(); } catch (e) { console.warn('platform', e); }   // ilk ana sayfa bu dosyadan önce çizilir
})();
