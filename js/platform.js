/* Safarix Platformu düğmesi: ana sayfada Koç Bilge ve Bugünkü Safari kartlarının altında durur, öteki dersleri açar.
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
  .pfDug em{font-style:normal;font-size:24px}`;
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
  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { dugme(); } catch (e) { console.warn('platform', e); } return r; };
  try { dugme(); } catch (e) { console.warn('platform', e); }   // ilk ana sayfa bu dosyadan önce çizilir
})();
