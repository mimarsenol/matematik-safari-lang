'use strict';
/* =========================================================
   Tek ekran ana sayfa (play.js'ten sonra yüklenir; bütün derslerde aynıdır)
   - Kaydırma yoktur: üstte ders şeridi, Koç Bilge ve bugünkü görev, altında büyük kutular. Yükseklik ekrana göre paylaşılır.
   - Öteki modüller ana sayfaya kartlarını eskisi gibi ekler; bu modül onları gizler, içeriklerini okuyup kutuya çevirir ve
     dokununca asıl düğmeyi çalıştırır. Kutusu olmayan (ya da sonradan eklenen) her düğme kendiliğinden "Daha fazla" penceresine düşer:
     yeni bir özellik ana ekranı bir daha uzatmaz.
   - "Konular" ikinci ekrandır: seçili sınıfın bütün konuları, sütun sayısı ekrana göre ayarlanarak tek bakışta.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const css = document.createElement('style');
  css.textContent = `
  body.anaAc #view>*:not(.pfSer):not(.ana){display:none!important}
  body.anaAc #altbilgi{display:none}
  body.anaAc:not(.focus) #app{padding-bottom:0!important;max-width:min(1080px,100%)}
  body.anaAc #view{padding-bottom:0}
  body.anaAc .pfSer{margin-top:6px;margin-bottom:0}
  .ana{height:var(--anaH,70vh);display:flex;flex-direction:column;gap:10px;padding:8px 0 12px;min-width:0}
  .ana button{font:inherit;color:inherit;cursor:pointer;min-width:0}
  .ana button:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .anaK{flex:none;background:#fff;border:3px solid #a9c5f5;border-radius:24px;padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px;min-width:0}
  .anaU{display:flex;gap:10px;align-items:center;min-width:0}
  .anaU .kocA{flex:none;width:64px;height:64px;margin:0}.anaU .kocA>*{width:100%;height:100%}
  .anaU .kocA:not(:has(svg,img)){font-size:46px;line-height:64px;text-align:center}
  .anaS{flex:1;min-width:0}
  .anaS h1{font-size:19px;line-height:1.2;margin:0;overflow-wrap:anywhere}
  .anaS p{margin:2px 0 0;font-size:15px;line-height:1.3;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
  .anaS p b{color:#3a55c4}
  .anaG{flex:none;display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:20px;min-height:72px;padding:8px 14px;text-align:left;color:#fff!important;background:linear-gradient(180deg,#ff8a2f,#ea6410);box-shadow:0 5px 0 #b84a06}
  .anaG:active,.anaT button:active,.anaN button:active{transform:translateY(3px)}
  .anaG.ok{background:linear-gradient(180deg,#27a765,#1b8a50);box-shadow:0 5px 0 #126338}
  .anaG i{flex:none;font-style:normal;font-size:40px;line-height:1;letter-spacing:-.1em;max-width:92px}.anaG span{flex:1;min-width:0;font-size:15px;line-height:1.2;font-weight:700}
  .anaG b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;font-size:21px;line-height:1.2;overflow:hidden}.anaG em{flex:none;font-style:normal;font-size:24px}
  .anaY{display:flex;gap:8px}
  .anaY button{flex:1 1 auto;border:2px solid #c9d8f7;background:#f3f7ff;color:#24479b!important;border-radius:14px;min-height:44px;padding:4px 6px;font-weight:800!important;font-size:clamp(13px,3.9vw,15px)!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .anaT{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:10px}
  .anaT button{position:relative;border:0;border-radius:20px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:var(--z);box-shadow:0 4px 0 var(--g);font-weight:800;min-height:56px}
  .anaT button i{font-style:normal;font-size:clamp(26px,5.2vh,44px);line-height:1.1}
  .anaT button b{font-size:clamp(13px,4vw,17px);line-height:1.1;text-align:center}
  .anaR{position:absolute;top:5px;right:6px;min-width:24px;height:24px;border-radius:12px;padding:0 6px;background:#d42f45;color:#fff;font-size:14px;line-height:24px;text-align:center}
  .anaR.n{min-width:14px;width:14px;height:14px;padding:0}
  .anaB{flex:none;display:flex;justify-content:center;gap:4px 12px;flex-wrap:wrap;font-size:13px;line-height:1.2;font-weight:700;color:#5f5969;text-align:center;max-height:32px;overflow:hidden}
  .anaB:empty{display:none}
  /* sıkışınca: önce söz kısalır, sonra ikinci sıra düğmeler ve alt satır gider */
  .ana.s1{gap:8px;padding:6px 0 10px}.ana.s1 .anaS p{-webkit-line-clamp:3}.ana.s1 .anaU .kocA{width:52px;height:52px}.ana.s1 .anaG{min-height:62px}
  .ana.s2 .anaB{font-size:12px}.ana.s3 .anaB{display:none}.ana.s2 .anaG b{font-size:18px}.ana.s2 .anaT button{flex-direction:column;min-height:50px}.ana.s2 .anaT button i{font-size:24px}.ana.s2 .anaT button b{font-size:clamp(13px,3.7vw,14px)}.ana.s2 .anaK{padding:8px 10px 10px;gap:6px}
  .ana.s3 .anaS p{-webkit-line-clamp:2}.ana.s3 .anaG{min-height:52px;padding:4px 12px}.ana.s3 .anaG i{font-size:30px}.ana.s3 .anaG b{font-size:17px;-webkit-line-clamp:2}.ana.s3 .anaU .kocA{width:44px;height:44px}.ana.s3 .anaT{gap:7px}.ana.s3 .anaT button{min-height:44px}
  .ana.s4 .anaY button{min-height:40px}.ana.s4 .anaU .kocA{width:38px;height:38px}.ana.s4 .anaS h1{font-size:16px}.ana.s4 .anaS p{font-size:14px;line-height:1.2;-webkit-line-clamp:1}.ana.s4 .anaT button{gap:0;padding:1px 3px;min-height:40px}.ana.s4 .anaT button i{font-size:18px}.ana.s4 .anaG{min-height:46px}.ana.s4 .anaG b{font-size:15px}.ana.s4 .anaG span{font-size:13px;line-height:1.1}.ana.s4 .anaG i{font-size:26px}.ana.s4 .anaK{padding:6px 8px 8px}
  /* yan yana: tablet, bilgisayar ve yatay telefon */
  @media (min-width:760px) and (orientation:landscape),(orientation:landscape) and (max-height:500px){
    .ana:not(.har){display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:minmax(0,1fr) auto;gap:14px}
    .anaK{justify-content:safe center;gap:14px;padding:16px 18px}.anaB{grid-column:1/-1}
    .ana.s2 .anaK,.ana.s3 .anaK,.ana.s4 .anaK{gap:6px;padding:8px 12px}
  }
  @media (min-width:760px) and (min-height:620px) and (orientation:landscape){.anaU{flex-direction:column;text-align:center}.anaS{width:100%}}
  @media (min-width:700px) and (min-height:620px){
    .anaK{padding:16px 18px;gap:14px}.anaU .kocA{width:150px;height:150px}.ana.s1 .anaU .kocA{width:96px;height:96px}.anaS h1{font-size:28px;white-space:normal}.anaS p{font-size:19px;-webkit-line-clamp:5}
    .anaG{min-height:92px}.anaG i{font-size:56px}.anaG b{font-size:27px}.anaG span{font-size:18px}.anaG i{max-width:150px}
    .anaT button i{font-size:clamp(40px,7vh,64px)}.anaT button b{font-size:20px}.anaY button{font-size:clamp(14px,1.6vw,17px)!important}
  }
  @media (max-height:480px){
    body.anaAc #nav button{flex-direction:row;justify-content:center;gap:6px;font-size:14px;padding:4px 2px;min-height:44px}body.anaAc #nav button b{font-size:20px}
    body.anaAc .pfSer{margin-top:2px}body.anaAc .pfSer a{flex-direction:row;min-height:36px;padding-top:0;padding-bottom:0;gap:6px}.ana{padding:5px 0 7px!important}
    .ana .anaT{gap:7px}.ana .anaG{min-height:52px;padding:4px 12px}.ana .anaU .kocA{width:44px;height:44px}.ana .anaG i{font-size:30px}.ana .anaY button{font-size:13px!important;padding:2px 4px;min-height:40px}.ana.s4 .anaK{gap:4px;padding:4px 8px 6px;border-width:2px}.ana.s4 .anaS p{-webkit-line-clamp:1}.ana.s4 .anaS h1{font-size:14px}.ana.s4 .anaU .kocA{width:32px;height:32px}.ana.s4 .anaG{min-height:44px;padding:2px 10px}body.anaAc #top{padding-top:calc(3px + env(safe-area-inset-top));padding-bottom:3px}
  }
  @media (max-height:480px) and (max-width:480px){   /* çok küçük dikey telefon: beş ders sekmesi ve alt menü yan yana sığsın */
    body.anaAc .pfSer{gap:3px}body.anaAc .pfSer a{padding:0 1px;border-width:2px;font-size:clamp(11px,3.7vw,14px)}body.anaAc .pfSer a i{display:none}
    body.anaAc #nav button{flex-direction:column;gap:0;font-size:12px;padding:2px 1px}body.anaAc #nav button b{font-size:18px}
  }
  @media (max-height:480px) and (max-width:640px) and (orientation:landscape){body.anaAc .pfSer a{font-size:14px;gap:4px}.ana:not(.har){grid-template-columns:1fr 1fr}.ana .anaY button{font-size:12px!important}.ana.s4 .anaT button b{font-size:12px}}
  /* konular ekranı */
  .anaH{flex:none;display:flex;align-items:center;gap:8px}
  .anaH button{border:0;background:#fff;border-radius:14px;min-height:46px;min-width:46px;padding:4px 14px;font-weight:800;font-size:17px;box-shadow:0 3px 0 var(--line)}
  .anaH h1{margin:0;font-size:21px;line-height:1.15;flex:1;text-align:center}
  .anaC{flex:none;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px}
  .anaC button{border:2px solid #eadfcd;background:#fff;border-radius:14px;min-height:46px;padding:0;font-weight:800;font-size:19px;line-height:1.05}
  .anaC button small{display:block;font-size:12px;font-weight:700}
  .anaC button.on{background:#ff8a3d;border-color:#d4600f;color:#2b1a08}
  .anaHc{flex:none;display:flex;flex-direction:column;gap:8px}
  .ana.dar .anaHc{flex-direction:row;gap:5px}.ana.dar .anaC{flex:1}.ana.dar .anaH h1,.ana.dar .anaH button span{display:none}.ana.dar .anaH button{min-width:44px;min-height:44px;padding:0}.ana.dar .anaC button{min-height:44px}
  @media (max-width:359px){.ana.dar .anaC{gap:3px}.ana.dar .anaC button small{display:none}}
  body.anaKn .pfSer{display:none}
  .anaN{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--s,3),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:8px}
  .anaN button{position:relative;border:3px solid transparent;border-radius:18px;background:var(--z,#fff);padding:4px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;overflow:hidden;box-shadow:0 3px 0 rgba(90,70,40,.16);font-weight:800;line-height:1.12}
  .anaN button i{font-style:normal;font-size:var(--e,34px);line-height:1.1;flex:none}
  .anaN button b{font-size:var(--y,14px);line-height:1.14;overflow-wrap:break-word;hyphens:auto;min-width:0;max-width:100%;text-align:center}
  .anaN button b .ingAlt{display:none}
  .anaN button small{position:absolute;top:3px;left:5px;font-size:12px;line-height:1.1;letter-spacing:-2px}.anaN button small:empty{display:none}
  .anaN.sira button{flex-direction:row;gap:5px;padding:3px 5px;justify-content:flex-start}.anaN.sira button b{text-align:left}.anaN.sira button.locked::after{top:auto;bottom:1px}
  .anaN.yalin button i{display:none}.anaN.yalin button{padding:1px 2px;border-width:2px}.anaN.yalin button b{line-height:1.06}
  .anaN button.next{border-color:#ff7a1f;background:#fff}
  .anaN button.locked i{filter:grayscale(1);opacity:.6}.anaN button.locked::after{content:"🔒";position:absolute;top:3px;right:5px;font-size:14px}
  /* Daha fazla penceresi */
  .anaD{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
  .anaD button,.anaD a{border:0;border-radius:16px;background:#f4efe6;color:#2d2a32;font:inherit;font-weight:800;font-size:16px;line-height:1.2;min-height:56px;padding:8px 10px;text-align:left;cursor:pointer;display:flex;align-items:center;gap:8px;text-decoration:none}
  .anaD i{font-style:normal;font-size:26px;flex:none}
  @media (max-width:340px){.anaD{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);

  let konularda = false, imza = '';
  const metin = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
  const bul = s => [...view.querySelectorAll(s)].find(e => !e.closest('.ana')) || null;
  const tikla = e => { try { window.sndTap && sndTap(); } catch (x) {} if (e && e.isConnected) e.click(); else home(); };
  const gizliMi = e => e.classList.contains('sfGizli') || e.hidden;
  // "📒 Hatalarım (5)" → ['📒', 'Hatalarım', 5]
  function ayir(t) { const m = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u200d\ufe0f\u20e3])+)\s*/u.exec(t), n = /\((\d+)\)\s*$/.exec(t); return [m ? m[1] : '', t.slice(m ? m[0].length : 0).replace(/\s*\(\d+\)\s*$/, '').trim(), n ? +n[1] : 0]; }

  // ---------------------------------------------------------------- kutular (önem sırasıyla); el: asıl düğme
  const RENK = { konu: ['#ffe2b8', '#e2b777'], sinav: ['#ffc9a8', '#e58f5c'], kosu: ['#e6d3ff', '#bd9ee6'], oyun: ['#ffd3df', '#e39bb0'], col: ['#ffe39a', '#dcb552'], kart: ['#d6e4ff', '#a3bde8'], tek: ['#c9f0e4', '#8fcdb9'], oly: ['#fff0a8', '#d9c258'], cark: ['#ffd9c2', '#e3aa86'], guc: ['#ffd0cc', '#e09a94'], hata: ['#dcefc2', '#abc986'], daha: ['#ece7df', '#c9c0b2'], haz: ['#d3f2c4', '#9ccb86'] };
  const hz = () => window.DERS && DERS.hazirlik, hzOnce = () => hz() && hz().once();   // Almanca "Sıfırdan başla" basamağı (almanca-hazirlik.js)
  function kutular() {
    const L = [{ k: 'konu', e: '📚', ad: 'Konular', is: () => { konularda = true; ciz(true); } }], ekle = (k, el, e, ad, r) => { if (el && !gizliMi(el)) L.push({ k, el, e, ad, r }); };
    const hzK = hz() && { k: 'haz', e: '🐣', ad: 'Sıfırdan başla', is: hz().ac }, go = bul('.sfKart .sfGo,.sfKart #sfEk');
    if (hzK && hzOnce() && go) L.push({ k: 'haz', el: go, e: '🎯', ad: 'Bugünkü görev' }); else if (hzK && !hz().bitti()) L.push(hzK);
    ekle('sinav', bul('.snvBan'), '📝', 'Sınav Haftası', -1);   // 15 gün görünür; sonra .snvArs düğmesi "Daha fazla"ya düşer (sinav.js)
    const kosu = bul('.mcBan'); ekle('kosu', kosu, metin(kosu && kosu.querySelector('.e')) || '🏃', 'Safari Koşusu');
    ekle('oyun', bul('#oyBan'), '🎮', 'Oyunlar');
    const col = bul('.colBan'); ekle('col', col, metin(col && col.querySelector('.e')) || '🐫', 'Çöl Safarisi');
    const kart = bul('[data-ban="ctBan"]'); if (kart) { const e = metin(kart.querySelector('b')); ekle('kart', kart, e, metin(kart).replace(e, '').trim()); }
    const tek = bul('#gTek'); ekle('tek', tek, '🔁', 'Tekrar', tek && +metin(tek.querySelector('b')) || 0);
    ekle('oly', bul('.olyBan'), '🏅', 'Olimpiyat', -1);
    const ck = bul('.ckBtn'); ekle('cark', ck, ck && /🎁/.test(metin(ck)) ? '🎁' : '🎡', 'Günün çarkı', -1);
    ekle('guc', bul('#wGo'), '🎯', 'Güçlendir');
    const h = bul('#mMist'); ekle('hata', h, '📒', 'Hatalarım', ayir(metin(h))[2]);
    if (hzK && hz().bitti()) L.push(hzK);   // bitince sona geçer, yer yoksa "Daha fazla"da kalır
    return L;
  }
  // Kutuya sığmayanlar ve tanınmayan bütün düğmeler
  function kalanlar(gosterilen) {
    const L = kutular().filter(k => !gosterilen.includes(k.k)).map(k => ({ el: k.el, is: k.is, e: k.e, ad: k.ad, r: k.r })), var_ = new Set(kutular().map(k => k.el)), AD = { gKonu: 'Konu Çalış', hReg: 'Hesap aç', sfOnk: 'Önceki sınıftan öneri' }, SIM = { hReg: '☁️', sfOnk: '↩️' };
    const al = el => {
      if (el.dataset.ban && var_.has($(el.dataset.ban))) return;
      if (var_.has(el) || gizliMi(el) || el.closest('.sadeHid') || el.classList.contains('sadeHid') || el.disabled) return; var_.add(el);
      const i = el.querySelector('i,.e,.sv-e'), b = el.querySelector('b,strong'), [e, ad] = ayir(metin(el)); let isim = AD[el.id], s = SIM[el.id] || e;
      if (!isim) { if (el.classList.contains('svSerit')) { isim = 'Seviye yolum'; s = s || '🧭'; } else if (el.classList.contains('yrBtn')) isim = 'Yorumlar ve gelişenler'; else isim = b && ayir(metin(b))[1] && !el.closest('.tiles') && el.children.length > 1 ? ayir(metin(b))[1] : ad; }
      if (!s && i) s = ayir(metin(i))[0]; L.push({ el, e: s || '▶', ad: isim.slice(0, 48) });
    };
    [...view.children].forEach(c => {
      if (c.matches('.ana,.pfSer,.hello,.kocK,.gradeNav,.bolgeler,.region')) return;
      if (c.matches('.sfKart')) { const o = c.querySelector('#sfOnk'); if (o) al(o); return; }
      if (c.matches('button,a')) return al(c); c.querySelectorAll('button,a').forEach(al);
    });
    return L;
  }
  const sayac = () => [metin($('online')), metin($('totals'))].filter(Boolean);   // çevrimiçi / üye sayıları (online.js)
  function daha(gosterilen, disi) {
    try { window.sndTap && sndTap(); } catch (x) {}
    const L = kalanlar(gosterilen).filter(x => !disi.includes(x.el));
    openModal(`<div class="head"><h2>Daha fazla</h2>${sayac().length ? `<p class="muted">${esc(sayac().join(' · '))}</p>` : ''}</div><div class="anaD">${L.map((x, i) => `<button data-i="${i}"><i aria-hidden="true">${x.e}</i><span>${esc(x.ad)}${x.r > 0 ? ` (${x.r})` : ''}</span></button>`).join('')}${window.DERS ? '' : '<a href="/konular"><i aria-hidden="true">📖</i><span>Yazılı konu anlatımları</span></a>'}</div><button class="btn ghost" id="anaKp">Kapat</button>`);
    $('sheet').querySelectorAll('.anaD [data-i]').forEach(b => b.onclick = () => { const x = L[+b.dataset.i]; closeModal(); x.is ? x.is() : tikla(x.el); }); $('anaKp').onclick = closeModal;
  }

  // ---------------------------------------------------------------- ana ekran
  function anaHTML() {
    const koc = bul('.kocK:not(.kocSon)'), sf = bul('.sfKart'), G = +S.grade || 0, av = koc && koc.querySelector('.kocA') || sf && sf.querySelector('.kocA');
    const soz = koc && koc.querySelector('.kocB span'), sfs = sf && sf.querySelector('.sfSoz,.sfKoc span'), go = sf && sf.querySelector('.sfGo'), ek = sf && sf.querySelector('#sfEk'), tamam = sf && sf.querySelector('.sfTamam'), dv = bul('#gNext');
    const baslik = metin(sf && sf.querySelector('#sfB')), gorsel = metin(sf && sf.querySelector('.sfGorsel')), yuk = metin(sf && sf.querySelector('.sfYuk'));
    // Yeni öğrenciye koçun tanışma sözü, sonra günün sözü; plan varsa kısaca eklenir
    const konusma = (S.koc && S.koc.tanisti || !soz ? '' : metin(soz)) || metin(soz) || metin(sfs).replace(/^💬\s*/, '');
    const is = {}; let g = '';
    if (!G && go) { g = `<button class="anaG" data-is="go"><i aria-hidden="true">🎒</i><span><b>Sınıfımı seç</b>Görevini hazırlayalım</span><em aria-hidden="true">▶</em></button>`; is.go = go; }
    else if (tamam) { g = `<button class="anaG ok" data-is="go"><i aria-hidden="true">✅</i><span><b>Bugünkü görev tamam!</b>İstersen ek çalışma yap</span><em aria-hidden="true">▶</em></button>`; is.go = ek; }
    else if (go) { g = `<button class="anaG" data-is="go"><i aria-hidden="true">${gorsel}</i><span>${esc(metin(go).replace(/\s*▶\s*$/, ''))}<b>${esc(baslik)}</b>${esc(yuk)}</span><em aria-hidden="true">▶</em></button>`; is.go = go; }
    else if (dv) { g = `<button class="anaG" data-is="go"><i aria-hidden="true">${metin(dv.querySelector('.gnE'))}</i><span><b>${esc(metin(dv.querySelector('b')))}</b>Kaldığın yerden devam et</span><em aria-hidden="true">▶</em></button>`; is.go = dv; }
    const bas = G && hzOnce();
    if (bas) { g = `<button class="anaG" data-is="go"><i aria-hidden="true">${bas.e}</i><span>${esc(bas.ust)}<b>${esc(bas.ad)}</b>${esc(bas.alt)}</span><em aria-hidden="true">▶</em></button>`; is.go = bas.is; }
    // İkinci sıra: sınıf değiştir, koçun günlük planı, Koçum. "Devam et" yer varsa burada, yoksa "Daha fazla"da
    const sn = sf && sf.querySelector('#sfSinif'), kb = koc ? [...koc.querySelectorAll('.kocBt button')].filter(b => b.dataset.k !== 'ilk') : [], P = koc ? [...koc.querySelectorAll('.kocP i')] : [];
    const yan = []; if (sn) yan.push([sn, `${G}. sınıf ▾`, 'Sınıfı değiştir']);
    kb.filter((b, i) => !(i === 0 && kb.length > 1 && b.dataset.k === 'ekran')).forEach(b => yan.push(b.dataset.k === 'go' && P.length ? [b, `▶ Planım ${P.filter(x => x.classList.contains('ok')).length}/${P.length}`, 'Koçun planı: ' + metin(b).replace(/^▶\s*/, '')] : [b, metin(b), '']));
    if (dv && !gizliMi(dv) && is.go !== dv && yan.length < 2) yan.push([dv, '▶ ' + metin(dv.querySelector('b')), 'Kaldığım yerden devam et']);
    const y = yan.map(([b, ad, aria], i) => { is['y' + i] = b; return `<button data-is="y${i}"${aria ? ` aria-label="${esc(ad + ', ' + aria)}"` : ''}>${esc(ad)}</button>`; }).join('');
    const say = sayac(), dr = S.day && S.day.date === today() ? S.day.rounds : 0;
    const K = kutular(), goster = K.slice(0, 8), adlar = goster.map(k => k.k);
    goster.forEach(k => { is[k.k] = k.is || k.el; }); is.daha = () => daha(adlar, yan.map(x => x[0]));
    const R = r => r > 0 ? `<span class="anaR">${r > 99 ? '99+' : r}</span>` : r < 0 ? '<span class="anaR n" role="img" aria-label="yeni"></span>' : '';
    const h = `<section class="anaK" aria-label="Koç Bilge ve bugünkü görev"><div class="anaU"><div class="kocA" aria-hidden="true">${av ? av.innerHTML : '🦁'}</div><div class="anaS"><h1>Merhaba ${esc(S.name || '')}!</h1><p><b>Koç Bilge:</b> ${esc(bas ? bas.soz : konusma)}</p></div></div>${g}${y ? `<div class="anaY">${y}</div>` : ''}</section>
      <nav class="anaT" aria-label="Bölümler">${goster.concat([{ k: 'daha', e: '☰', ad: 'Daha fazla' }]).map(k => `<button data-is="${k.k}" style="--z:${RENK[k.k][0]};--g:${RENK[k.k][1]}"><i aria-hidden="true">${k.e}</i><b>${esc(k.ad)}</b>${R(k.r)}</button>`).join('')}</nav>
      <div class="anaB"><span>🎯 Bugün ${Math.min(dr, GOAL)}/${GOAL} tur</span>${say.map(s => `<span>${esc(s)}</span>`).join('')}</div>`;
    return [h, is];
  }

  // ---------------------------------------------------------------- konular ekranı
  function konuHTML() {
    const N = [...view.querySelectorAll('.region .node[data-i]')].filter(n => !n.classList.contains('sadeHid')), D = [...view.querySelectorAll('.gradeNav [data-g]')], on = D.find(b => b.classList.contains('on')), G = on ? +on.dataset.g : 0, is = { geri: () => { konularda = false; ciz(true); } };
    N.forEach((n, i) => { is['n' + i] = n; }); D.forEach(b => { is['g' + b.dataset.g] = b; });
    const h = `<div class="anaHc"><div class="anaH"><button data-is="geri" aria-label="Ana ekrana dön">◀<span> Ana ekran</span></button><h1>${G ? G + '. sınıf konuları' : 'Konular'}</h1></div>
      <div class="anaC" role="group" aria-label="Sınıf seç">${D.map(b => `<button data-is="g${b.dataset.g}" class="${b === on ? 'on' : ''}" aria-pressed="${b === on}">${b.dataset.g}<small>sınıf</small></button>`).join('')}</div></div>
      <div class="anaN" data-n="${N.length}">${N.map((n, i) => { const z = n.closest('.region'); return `<button data-is="n${i}" class="${n.classList.contains('locked') ? 'locked ' : ''}${n.classList.contains('next') ? 'next' : ''}" style="--z:${z ? z.style.background : '#fff'}"><i aria-hidden="true">${metin(n.querySelector('.bub')).replace('🔒', '')}</i><b>${(n.querySelector('.nm') || {}).innerHTML || ''}</b><small aria-label="${(metin(n.querySelector('.st')).match(/⭐/g) || []).length} yıldız">${metin(n.querySelector('.st')).replace(/☆/g, '')}</small></button>`; }).join('')}</div>`;
    return [h, is];
  }

  // ---------------------------------------------------------------- çiz ve sığdır
  let isler = {};
  function ciz(zorla) {
    const h = bul('.hello'); document.body.classList.toggle('anaAc', !!h); document.body.classList.toggle('anaKn', !!h && konularda); if (!h) return;
    let a = view.querySelector(':scope>.ana'); const [html, is] = konularda ? konuHTML() : anaHTML(); isler = is;
    if (a && !zorla && html === imza) return;
    if (!a) { a = document.createElement('div'); a.onclick = e => { const b = e.target.closest('[data-is]'); if (!b) return; const f = isler[b.dataset.is]; if (typeof f === 'function') { try { window.sndTap && sndTap(); } catch (x) {} f(); } else tikla(f); }; }
    const s = view.querySelector(':scope>.pfSer'), odak = a.contains(document.activeElement) && document.activeElement.dataset.is;
    a.className = 'ana' + (konularda ? ' har' : ''); a.innerHTML = html; imza = html; if (!a.isConnected) s ? s.after(a) : view.prepend(a);
    if (odak) { const b = a.querySelector(`[data-is="${odak}"]`); b && b.focus({ preventScroll: true }); }
    sigdir(); if (zorla) window.scrollTo(0, 0);
  }
  function sigdir() {
    const a = view.querySelector(':scope>.ana'); if (!a) return;
    const nav = $('nav'), ust = a.getBoundingClientRect().top + window.scrollY, H = Math.max(150, Math.floor(window.innerHeight - ust - (nav ? nav.offsetHeight : 0)));
    a.style.setProperty('--anaH', H + 'px'); a.classList.remove('s1', 's2', 's3', 's4');
    const N = a.querySelector('.anaN');
    if (N) { a.classList.toggle('dar', H < 640); return konuSigdir(N); }
    const T0 = a.querySelector('.anaT'), art = T0.children.length % 3; T0.lastElementChild.style.gridColumnEnd = art ? 'span ' + (4 - art) : '';   // son satır boş kalmasın
    const tas = () => { const T = a.querySelector('.anaT'), K = a.querySelector('.anaK'); return a.scrollHeight > H + 1 || T.scrollHeight > T.clientHeight + 1 || K.scrollHeight > K.clientHeight + 1 || [...T.children].some(b => b.scrollHeight > b.clientHeight + 1); };
    for (let i = 1; i <= 4 && tas(); i++) a.classList.add('s' + i);
  }
  // Yazısı kesilmeyen dizilişler içinden en büyük yazılı olanı seçer (sütun sayısı; simge üstte ya da solda; son çare simgesiz)
  function konuSigdir(N) {
    const n = +N.dataset.n || 1, w = N.clientWidth, h = N.clientHeight, D = [...N.children]; let iyi = null; if (!n || !w) return;
    const dene = (s, y, tip) => {
      const kw = (w - 8 * (s - 1)) / s, kh = (h - 8 * (Math.ceil(n / s) - 1)) / Math.ceil(n / s); if (kh < 38 || kw < 74) return false;
      const e = tip === 'sira' ? kis(Math.min(kh * .6, kw * .26), 18, 60) : kis(Math.min(kh * (tip === 'kucuk' ? .27 : .42), kw * .6), 16, 96);
      N.classList.toggle('sira', tip === 'sira'); N.classList.toggle('yalin', tip === 'yalin');
      N.style.setProperty('--s', s); N.style.setProperty('--y', y + 'px'); N.style.setProperty('--e', e + 'px');
      return D.every(b => b.scrollHeight <= b.clientHeight + 1 && [...b.children].every(c => c.scrollWidth <= c.clientWidth + 1 || c.tagName === 'SMALL') && b.scrollWidth <= b.clientWidth + 1);
    };
    D.forEach(b => { b.style.gridColumnEnd = ''; });
    ara: for (const y of [20, 18, 16, 15, 14, 13, 12, 11]) for (const tip of y > 12 ? ['ust', 'sira'] : ['ust', 'sira', 'kucuk', 'yalin']) {
      const S_ = []; for (let s = 1; s <= Math.min(8, n); s++) S_.push(s);
      // kutuları kareye en yakın olandan başla
      S_.sort((p, q) => bic(p) - bic(q)); for (const s of S_) if (dene(s, y, tip)) { iyi = s; break ara; }
    }
    function bic(s) { const r = Math.ceil(n / s); return Math.abs(Math.log((w / s) / (h / r) / 1.15)); }
    if (!iyi) { iyi = [...Array(8)].map((_, i) => i + 1).filter(s => w / s >= 74).pop() || 2; N.classList.remove('sira'); N.classList.add('yalin'); N.style.setProperty('--s', iyi); N.style.setProperty('--y', '12px'); }
    const art = n % iyi; if (art) D[n - 1].style.gridColumnEnd = 'span ' + (iyi - art + 1);   // son satır boş kalmasın
  }
  const kis = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)));

  // Modüller ana sayfayı parça parça (bazıları sonradan) çizer: değişen içerik kutulara yansır, başka ekrana geçince düzen kapanır
  const kendi = m => { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return !!(t && t.closest('.ana')) || (m.target === view && [...m.addedNodes, ...m.removedNodes].every(n => n.classList && n.classList.contains('ana'))); };
  let bekle = 0;
  new MutationObserver(L => {
    if (L.every(kendi)) return; const h = !!bul('.hello'); if (!h) { document.body.classList.remove('anaAc'); return; }
    if (!view.querySelector(':scope>.ana')) return ciz(); cancelAnimationFrame(bekle); bekle = requestAnimationFrame(() => ciz());
  }).observe(view, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', sigdir); document.addEventListener('visibilitychange', () => { if (!document.hidden) sigdir(); });
  if (window.ResizeObserver) { const r = new ResizeObserver(sigdir); [$('top'), $('nav')].forEach(e => e && r.observe(e)); }
  document.fonts && document.fonts.ready.then(sigdir);

  // Alt menüdeki ilk düğme hep ana ekrana döner; konudan çıkınca konular ekranı açık kalır
  const nb = document.querySelector('#nav [data-n="home"]');
  if (nb) { nb.innerHTML = '<b>🏠</b>Ana ekran'; nb.setAttribute('aria-label', 'Ana ekran'); nb.addEventListener('click', () => { konularda = false; }, true); }
  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { ciz(true); } catch (e) { console.warn('ana', e); document.body.classList.remove('anaAc'); } return r; };
  window.anaEkran = { ciz, konular: () => { konularda = true; home(); }, kutular, kalanlar };
  try { ciz(true); } catch (e) { console.warn('ana', e); document.body.classList.remove('anaAc'); }
})();
