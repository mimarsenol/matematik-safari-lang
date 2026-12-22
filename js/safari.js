'use strict';
/* =========================================================
   Bugünkü Safari — ana deneyim (en son yüklenir; yalnızca Türkçe sayfada)
   - İlk açılış: tek adım "Kaçıncı sınıftasın?" (1–8) + ikincil "Örnek görevi dene" (ilerlemeye yazılmaz). Ad/e-posta/üyelik istenmez.
   - Ana sayfa: Koç Bilge + TEK görev kartı (sınıf · Bugünkü Safari, görsel, başlık, hedef, iş yükü, tek baskın eylem).
     Öneri seçili sınıf için kurulur: yarım görev → vakti gelmiş tekrar → sıradaki açık beceri (gorev.js). Koç konuşması aynı kaynaktan.
     Çark ana sayfadan Bahçem'e taşınır (ödül hakkı aynen kalır, kendiliğinden açılmaz); koçun ve "devam et"in ayrı başlat düğmeleri gizlenir.
   - Günlük görev = 5 puanlanan soru (standart alıştırma 10 soru olarak kalır). Tur kuralları:
       · Görev bitince mevcut tur sonucu gibi işlenir: 1 tur (günlük hedef 3 tur ve seri değişmedi), yıldız oranı 10 soru üzerinden; pilot konularda ilk 5 soru hikâyeli, kalanlar konunun normal soruları, puan görev sonunda eklenir.
       · Yarım görev tur sayılmaz, puan eklenmez; çözülen soruların doğru/yanlış kaydı (gelişim, hatalar) her soruda işlenir (eskisi gibi).
       · Çalışma kilidi (kilit.js) yalnız biten turu sayar; değiştirilmedi.
   - Kayıt: her sonuçlanan sorudan sonra S.gorev[sınıf] güncellenir (soru sırası, açık sorunun üretilmiş içeriği, sonuçlar, puan ara toplamı).
     Yenileme / geri / sekme kapanması: aynı soru açılır, puan ikinci kez verilmez.
   - Pilotlar: 1. sınıf "Çizgi'ye havuç ver" (sayma) ve 7. sınıf "Timsah kaç metre dalacak?" (tam sayılarla çarpma). Rehberli örnek puana sayılmaz.
   - İşaret ipucu: yalnızca sıfırdan farklı, mutlak değeri doğru, işareti ters yanıtta. Büyüklük hatasında gruplama ipucu.
   - Veli özeti (Ayarlar → Ebeveyn paneli üstü) ve ana sayfada "Veli" kutusu.
   - Geri alma: localStorage 'matSafari_akis' = 'eski' → bu modül hiç devreye girmez (eski akış).
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  try { if (localStorage.getItem('matSafari_akis') === 'eski') return; } catch (e) {}
  const G5 = window.Gorev; if (!G5) return;
  const N = G5.UZUNLUK;
  const olc = (e, v, g) => { try { window.olc && window.olc(e, v, g); } catch (e2) {} };
  const gun = () => today();
  const dnBugun = () => G5.gunNo(gun());
  const gradeOf = t => GRADES[t.id] || parseInt(String((REGIONS[t.region] || {}).grade || '1'), 10) || 1;
  const BOLGE_E = g => g <= 2 ? '🌼' : g <= 5 ? '🌳' : g === 6 ? '🏔️' : g === 7 ? '🏝️' : '🌋';
  const sinifBolge = g => Math.max(0, REGIONS.findIndex(r => r.emoji === BOLGE_E(g)));
  const tiOf = id => TOPICS.findIndex(t => t.id === id);
  const rid = () => Math.random().toString(36).slice(2, 10);
  const yerlestir = g => { S.grade = g; S.gradeR = sinifBolge(g); S.acikSinif = Math.max(+S.acikSinif || 0, g); };
  const GS = () => (S.gorev && typeof S.gorev === 'object') ? S.gorev : (S.gorev = {});
  const aktif = () => { const G = +S.grade || 0; return G ? GS()[G] || null : null; };
  // Kaydı yaz ve gerçekten yazıldığını doğrula (kota dolu, gizli mod vb. durumunda yanlış güvence verme)
  function kaydetDogrula() {
    try { const s = JSON.stringify(S); localStorage.setItem(KEY, s); return localStorage.getItem(KEY) === s; } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- stiller
  const css = document.createElement('style');
  css.textContent = `
  .sfKart{background:#fff;border-radius:24px;padding:14px;margin:10px 0;box-shadow:0 6px 0 rgba(0,0,0,.08);border:3px solid #ffd7b0}
  .sfUst{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;color:#7a5a2f;font-size:15px}
  .sfLink{background:none;border:0;color:#1f4fa0;font:inherit;font-weight:800;text-decoration:underline;cursor:pointer;min-height:44px;min-width:44px;padding:0 6px}
  .sfKoc{display:flex;gap:10px;align-items:center;margin:4px 0 8px}
  .sfKoc .kocA,.sfKoc .sfAv{width:56px;height:56px;flex:none;font-size:40px;line-height:56px;text-align:center}
  .sfKoc .kocA svg{width:56px;height:56px}
  .sfKoc span{background:#eef4ff;border-radius:14px;padding:8px 10px;font-size:15px;line-height:1.35}
  .sfKoc b{display:block;font-size:13px;color:#1f4fa0}
  .sfGorev{display:flex;gap:12px;align-items:center;margin:6px 0 10px}
  .sfGorsel{font-size:52px;line-height:1;background:#fff4e8;border-radius:20px;padding:10px;flex:none}
  .sfGorev h2{margin:0;font-size:22px;line-height:1.2}
  .sfGorev p{margin:2px 0 0;font-size:15px}
  .sfYuk{color:var(--muted);font-weight:700}
  .sfGo{display:block;width:100%;min-height:56px;border:0;border-radius:20px;background:linear-gradient(135deg,#ff9f43,#ff7a1a);color:#fff;font:inherit;font-size:21px;font-weight:900;cursor:pointer;box-shadow:0 5px 0 #d65f0a}
  .sfGo:active{transform:translateY(3px);box-shadow:0 2px 0 #d65f0a}
  .sfGo:focus-visible,.sfLink:focus-visible,.sfPilot button:focus-visible,.sfHv:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .sfTamam{background:#e9f9ee;border-radius:16px;padding:10px 12px;font-weight:800;color:#1d7a3e}
  .sfTamam small{display:block;font-weight:600;color:#3d6b4c;font-size:14px}
  .sfAlt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
  .sfBtn2{flex:1 1 160px;min-height:50px;border-radius:18px;border:3px solid #ffb877;background:#fff7ef;color:#a4500c;font:inherit;font-size:17px;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #ffd2a8;padding:8px 14px}
  .sfBtn2:active{transform:translateY(2px);box-shadow:0 2px 0 #ffd2a8}
  .sfBtn2.ana{background:linear-gradient(135deg,#3ec46d,#24a557);border-color:#24a557;color:#fff;box-shadow:0 4px 0 #1b7f43}
  .sfBtn2:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .sfOn{font-size:14px;color:#6b5a3a;margin:8px 0 0;background:#fffaf0;border-radius:12px;padding:6px 10px}
  .sfGizli{display:none!important}
  .sfSoz{margin:6px 0 8px;font-size:15px;line-height:1.4;color:#2d4a7a;background:#eef4ff;border-radius:12px;padding:8px 10px}
  .qtop .sfPuan{font-size:13px;white-space:nowrap;padding:4px 8px}
  @media (max-width:380px){.qtop .sfPuan{font-size:12px;padding:3px 6px}}
  .sfPilot{max-width:560px;margin:0 auto}
  .sfPilot .card{text-align:center}
  .sfPilot button{min-height:48px;min-width:48px}
  .sfTabak{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;min-height:72px;background:#f3fbe9;border:3px dashed #9fd47e;border-radius:18px;padding:8px;margin:8px 0}
  .sfTabak span{display:inline-flex;flex-direction:column;align-items:center;font-size:34px;line-height:1}
  .sfTabak span small{font-size:13px;font-weight:800;color:#3d6b4c}
  .sfRow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
  .sfHvlar{position:relative;display:grid;grid-template-columns:repeat(4,56px);gap:6px;justify-content:center;margin:6px auto}
  .sfHv{width:56px;height:56px;border-radius:14px;border:2px solid transparent;background:transparent;font-size:34px;cursor:pointer;position:relative;padding:0}
  .sfHv.say{border-color:#2f9e55;background:#e9f9ee}
  .sfHv.say::after{content:attr(data-n);position:absolute;right:-2px;top:-6px;background:#2f9e55;color:#fff;border-radius:999px;font-size:12px;font-weight:900;padding:0 5px;line-height:18px}
  .sfDalis{display:flex;gap:12px;align-items:stretch;justify-content:center}
  .sfDalis svg{width:150px;height:auto;flex:none}
  .sfDalis .croc{transition:transform .6s ease}
  .sfEs{font-size:22px;font-weight:800;text-align:left;align-self:center;min-width:150px}
  .sfEs div{margin:4px 0}
  @media (prefers-reduced-motion:reduce){.sfDalis .croc{transition:none}}
  .sfVeli{background:#f6fbff;border:2px solid #d6e6fb;border-radius:14px;padding:10px 12px;margin:6px 0 10px;font-size:15px}
  .sfVeli h4{margin:8px 0 2px;font-size:15px}.sfVeli p{margin:2px 0}
  .sfVeli .yok{color:var(--muted)}
  details.sfDetay summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- görev seçimi (seçili sınıf)
  const weakOf = id => Object.entries(S.weak || {}).filter(([k]) => k.split(':')[0] === id).reduce((a, [, v]) => a + (v.m || 1), 0);
  function konular(G) {
    const K = (S.kontrol && typeof S.kontrol === 'object') ? S.kontrol : {};
    return TOPICS.map((t, i) => ({ t, i })).filter(x => gradeOf(x.t) === G)
      .map(({ t, i }) => ({ id: t.id, sira: i, yildiz: S.stars[t.id] || 0, zayif: weakOf(t.id), kontrolVade: K[t.id] ? K[t.id].vade : null }));
  }
  function secim(G) { return G5.sec(konular(G), GS()[G] || null, gun()); }
  // Önceki sınıftan önkoşul önerisi (ayrı ve gerekçeli)
  function onkosul(G) {
    let en = null;
    TOPICS.forEach(t => { const g = gradeOf(t); if (g < G) { const w = weakOf(t.id); if (w && (!en || w > en.w)) en = { t, w }; } });
    return en;
  }

  // ---------------------------------------------------------------- pilotlar
  const nums = (L, k) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
  const HV = (n, e = '🥕', ad = 'havuç') => {   // dağınık küme: her nesne sayarken işaretlenebilir (klavye ile de); sayı söylenmez
    const yer = nums([...Array(16).keys()], n).sort((a, b) => a - b);
    let h = `<div class="sfHvlar" role="group" aria-label="Sayılacak ${ad} resmi. Her birine dokunarak işaretleyebilirsin.">`;
    for (let k = 0; k < 16; k++) h += yer.includes(k) ? `<button type="button" class="sfHv" aria-label="${ad}" aria-pressed="false" style="transform:translate(${Math.round(Math.random() * 10 - 5)}px,${Math.round(Math.random() * 10 - 5)}px)">${e}</button>` : '<i></i>';
    return h + '</div>';
  };
  // Dikey sayı doğrusu: 0 su yüzeyi, altı negatif. gizli: son konumu gösterme
  function dalisSVG(max, konum) {
    const H = 250, y0 = 36, sc = (H - y0 - 14) / max, y = v => y0 + (-v) * sc;
    let s = `<svg viewBox="0 0 150 ${H}" role="img" aria-label="Dikey sayı doğrusu: su yüzeyi 0, aşağısı negatif sayılar"><rect x="0" y="${y0}" width="150" height="${H - y0}" fill="#d8f0ff"/>
      <path d="M0 ${y0} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#3a9ad9" stroke-width="3"/>
      <line x1="60" y1="${y0 - 26}" x2="60" y2="${H - 6}" stroke="#2d2a32" stroke-width="2"/>`;
    for (let v = 0; v <= max; v += 5) s += `<line x1="54" x2="66" y1="${y(-v)}" y2="${y(-v)}" stroke="#2d2a32" stroke-width="2"/><text x="72" y="${y(-v) + 5}" font-size="15" font-weight="700" fill="#2d2a32">${v ? '−' + v : '0'}</text>`;
    s += `<text x="72" y="${y0 - 12}" font-size="12" fill="#1f4fa0">su yüzeyi</text>`;
    if (konum != null) s += `<g class="croc" style="transform:translate(0px,${y(konum) - y0}px)"><text x="10" y="${y0 + 10}" font-size="30" aria-hidden="true">🐊</text></g>`;
    return s + '</svg>';
  }
  const PILOT = {
    say: {
      baslik: 'Çizgi\'ye havuç ver', hedef: 'Nesneleri tek tek saymayı keşfet', gorsel: '🦓🥕',
      parametre() { return { hedef: 3 + Math.floor(Math.random() * 3), k: nums([3, 4, 5, 6, 7], 2).concat(nums([6, 7, 8, 9, 10], 2), [5 + Math.floor(Math.random() * 5)]) }; },
      soru(n, p) {
        const k = p.k[n], ctx = n === 4;
        const e = ctx ? '🍎' : '🥕', ad = ctx ? 'elma' : 'havuç';
        return { q: ctx ? 'Sepette kaç elma var?' : 'Burada kaç havuç var?', sub: 'Her birine bir kez dokunarak sayabilirsin.', vis: HV(k, e, ad), ans: k, pilotSay: 1,
          hint: `Her ${ad}a bir kez dokun ve sayıyı söyle: 1, 2, 3… En son söylediğin sayı cevaptır.`,
          exp: `Tek tek sayınca: ${Array.from({ length: k }, (_, i) => i + 1).join(', ')} → <b>${k} ${ad}</b>` };
      }
    },
    tamcarp: {
      baslik: 'Timsah kaç metre dalacak?', hedef: 'Negatif sayılarla çarpmayı keşfet', gorsel: '🐊',
      parametre() {
        const ciftler = nums([[3, 4], [3, 6], [4, 3], [2, 7], [4, 4], [3, 5], [2, 8], [4, 6], [5, 3], [2, 9]], 5);
        return { c: ciftler };
      },
      soru(n, p) {
        const [a, b] = p.c[n], ab = a * b;
        const buyuk = `Önce sayıları çarp: ${a} × ${b} = ? Sonra işarete karar ver.`;
        if (n === 0) return { q: `Dişli her dalışta ${b} metre aşağı iniyor. ${a} dalış sonunda hangi seviyede?`, long: true, sub: 'Cevabı metre olarak yaz (eksi tuşu işareti değiştirir).',
          vis: `<div class="sfDalis">${dalisSVG(Math.max(10, Math.ceil((ab + 2) / 5) * 5), null)}</div>`, ans: -ab,
          hint: `Her dalış (−${b}). ${a} dalış: ${Array(a).fill(`(−${b})`).join(' + ')} = ${a} × (−${b})`,
          isaretIpucu: `${ab} sayısını doğru buldun. Dişli suyun altında. 0'ın altında hangi işareti kullanırız?`, buyuklukIpucu: `Her dalış ${b} metre. ${a} dalışı grupla: ${Array(a).fill(b).join(' + ')} = ?`,
          exp: `${Array(a).fill(`(−${b})`).join(' + ')} = ${a} × (−${b}) = <b>−${ab}</b><br>Dişli 0'ın ${ab} metre altında: −${ab}.` };
        if (n === 1) return { q: `Dişli ${a} kez dalıyor, her dalışta ${b} metre iniyor. Hangi işlem bunu gösterir?`, long: true,
          choices: [{ h: `${a} × (−${b})`, ok: true }, { h: `${a} × ${b}`, ok: false }, { h: `${a} + (−${b})`, ok: false }, { h: `(−${a}) + ${b}`, ok: false }],
          hint: `Her dalış bir (−${b}). Aynı şeyi ${a} kez eklemek çarpmadır.`,
          exp: `${a} dalış × her biri (−${b}) = ${a} × (−${b}) = −${ab}` };
        if (n === 2 || n === 3) { const ters = n === 3;
          return { q: ters ? `(−${b}) × ${a} = ?` : `${a} × (−${b}) = ?`, ans: -ab, hint: buyuk,
            isaretIpucu: `${ab} sayısını doğru buldun. Bir pozitif ile bir negatifin çarpımı 0'ın altına düşer. İşaret ne olmalı?`, buyuklukIpucu: buyuk,
            exp: `${a} × ${b} = ${ab}<br>İşaretler farklı → sonuç negatif<br>Cevap: <b>−${ab}</b>` }; }
        return { q: `Sıcaklık her saat ${b} °C azalıyor. ${a} saatteki toplam değişim kaç °C?`, long: true, sub: 'Azalma, değişimin 0\'ın altında olması demek.', ans: -ab,
          hint: `Her saat (−${b}) °C. ${a} saat: ${a} × (−${b})`, isaretIpucu: `${ab} sayısını doğru buldun. Sıcaklık azalıyor: değişim 0'ın altında. İşareti ne olmalı?`, buyuklukIpucu: `Her saat ${b} °C. ${a} saat: ${a} × ${b} = ?`,
          exp: `${a} × (−${b}) = <b>−${ab}</b> °C (sıcaklık ${ab} °C düştü)` };
      }
    }
  };
  // Pilot giriş (rehberli örnek, puana sayılmaz)
  function sayGiris(bitince, ornek) {
    stopTimer && stopTimer(); Q = null; closeModal();
    const hedef = 3 + Math.floor(Math.random() * 3); let n = 0, son = false;
    const ciz = () => {
      view.innerHTML = `<div class="sfPilot"><div class="card"><div style="font-size:54px" aria-hidden="true">🦓</div>
        <h2 style="margin:4px 0">Çizgi'ye ${hedef} havuç ver.</h2>
        <p class="muted" style="margin:0">Her dokunuşta bir havuç tabağa gelir. Sayarak ver!${ornek ? ' (Örnek görev: ilerlemene yazılmaz.)' : ''}</p>
        <div class="sfTabak" aria-live="polite">${Array.from({ length: n }, (_, i) => `<span>🥕<small>${i + 1}</small></span>`).join('') || '<span style="font-size:15px;color:var(--muted)">Tabak boş</span>'}</div>
        <p id="sfMsg" style="font-weight:800;min-height:1.4em">${n === hedef ? `Tamam! ${Array.from({ length: hedef }, (_, i) => i + 1).join(', ')} → ${hedef} havuç 🎉` : n > hedef ? 'Fazla oldu! Birini geri al.' : `Verdiğin: ${n}`}</p>
        <div class="sfRow"><button class="btn green" id="sfVer" style="width:auto">🥕 Havuç ver</button><button class="btn ghost" id="sfGeri" style="width:auto" ${n ? '' : 'disabled'}>↶ Geri al</button></div>
        ${n === hedef ? `<button class="btn" id="sfBitti" style="margin-top:10px">${ornek ? 'Harika! Şimdi sınıfını seç ▶' : `Şimdi sen say: ${N} soru ▶`}</button>` : ''}
        <p class="muted" style="font-size:13px;margin:8px 0 0">Klavye: Enter ya da boşluk = ver, Geri tuşu = geri al</p></div>
        <button class="btn ghost" id="sfCik">🗺️ Haritaya dön</button></div>`;
      $('sfVer').onclick = () => { sndTap && sndTap(); n++; ciz(); $('sfVer').focus(); };
      $('sfGeri').onclick = () => { n = Math.max(0, n - 1); ciz(); ($('sfGeri').disabled ? $('sfVer') : $('sfGeri')).focus(); };
      if ($('sfBitti')) $('sfBitti').onclick = () => { son = true; document.removeEventListener('keydown', kb); bitince(); };
      $('sfCik').onclick = () => { document.removeEventListener('keydown', kb); ornek ? ilkAcilis() : home(); };
    };
    const kb = e => { if (son || !view.querySelector('.sfTabak')) return document.removeEventListener('keydown', kb);
      if (e.key === 'Backspace') { e.preventDefault(); $('sfGeri') && !$('sfGeri').disabled && $('sfGeri').click(); } };
    document.addEventListener('keydown', kb);
    ciz(); window.scrollTo(0, 0);
  }
  function dalisGiris(bitince) {
    stopTimer && stopTimer(); Q = null; closeModal();
    let adim = 0, tahmin = null;   // adim: 0 tahmin, 1 0'da, 2 −5'te, 3 −10'da, 4 eşitlik tamam
    const es = () => [adim >= 2 ? '(−5)' : '', adim >= 3 ? '(−5) + (−5)' : '', adim >= 4 ? '= 2 × (−5)' : '', adim >= 4 ? '= <b>−10</b>' : ''].filter(Boolean);
    const ciz = () => {
      const konum = adim <= 1 ? 0 : adim === 2 ? -5 : -10;
      view.innerHTML = `<div class="sfPilot"><div class="card"><h2 style="margin:0 0 4px">🐊 Dişli dalışa çıkıyor</h2>
        <p style="margin:0 0 6px">Dişli her dalışta <b>5 metre aşağı</b> iniyor. İki dalış sonunda hangi seviyede?</p>
        <div class="sfDalis">${dalisSVG(15, konum)}<div class="sfEs" aria-live="polite">${es().map(x => `<div>${x}</div>`).join('') || '<div class="muted" style="font-size:16px">Burada eşitliği birlikte kuracağız.</div>'}</div></div>
        <div id="sfMsg" style="font-weight:700;min-height:1.4em;margin:6px 0" aria-live="polite">${adim === 0 ? 'Önce tahmin et: Dişli hangi yöne gidecek?' : tahmin === 'asagi' && adim === 1 ? 'Evet! Suyun altı 0\'ın altında: orada negatif sayılar var.' : adim === 1 ? 'Dalış aşağı doğrudur. Suyun altı 0\'ın altındaki sayılardır.' : adim === 2 ? 'Bir dalış: 0 → −5' : adim === 3 ? 'İki dalış: −5 → −10. Aynı adımı iki kez ekledik.' : 'İki kez (−5) eklemek, 2 × (−5) demek. Sonuç: −10.'}</div>
        <div class="sfRow">${adim === 0 ? '<button class="btn blue" data-y="yukari" style="width:auto">⬆️ Yukarı</button><button class="btn blue" data-y="asagi" style="width:auto">⬇️ Aşağı</button>'
          : adim < 3 ? `<button class="btn" id="sfDal" style="width:auto">🐊 Dal (−5)</button>` : adim === 3 ? '<button class="btn" id="sfEsit" style="width:auto">Eşitliği tamamla</button>'
          : `<button class="btn green" id="sfBitti">Bu bir örnekti. Şimdi sıra sende: ${N} soru ▶</button>`}</div></div>
        <button class="btn ghost" id="sfCik">🗺️ Haritaya dön</button></div>`;
      view.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { sndTap && sndTap(); tahmin = b.dataset.y; adim = 1; ciz(); $('sfDal') && $('sfDal').focus(); });
      if ($('sfDal')) $('sfDal').onclick = () => { sndTap && sndTap(); adim++; ciz(); (($('sfDal') || $('sfEsit')) || {}).focus && ($('sfDal') || $('sfEsit')).focus(); };
      if ($('sfEsit')) $('sfEsit').onclick = () => { adim = 4; ciz(); $('sfBitti').focus(); };
      if ($('sfBitti')) $('sfBitti').onclick = bitince;
      $('sfCik').onclick = () => home();
    };
    ciz(); window.scrollTo(0, 0);
  }
  const GIRIS = { say: sayGiris, tamcarp: dalisGiris };
  const PILOT_SORU = 5;   // pilotta hikâyeli soru sayısı; görevin geri kalanı konunun normal soruları

  // ---------------------------------------------------------------- görev başlatma / sürdürme
  let bekleyen = null;
  function gorevBasla() {
    const G = +S.grade || 0; if (!G) return sinifPenceresi();
    const sel = secim(G); if (!sel || sel.tur === 'tamam') return;
    let g = GS()[G];
    if (!g || g.bitti || g.tid !== sel.id) {
      const pil = PILOT[sel.id];
      g = GS()[G] = { id: rid(), d: gun(), tid: sel.id, tur: sel.tur, n: 0, res: [], st: null, item: null, pilot: pil ? 1 : 0, p: pil ? pil.parametre() : null, giris: 0, bitti: 0 };
      olc('gorev_basla', null, g.id); if (!S.sfIlkBasla) { S.sfIlkBasla = 1; window.olc && window.olc('ilk_gorev_basla'); }
    } else olc('gorev_devam', g.n, g.id);
    save();
    const ti = tiOf(g.tid); if (ti < 0) { delete GS()[G]; save(); return home(); }
    if (g.pilot && !g.giris && g.n === 0) return GIRIS[g.tid](() => { g.giris = 1; S.learned = S.learned || {}; S.learned[g.tid] = 1; save(); quizBaslat(g, ti); });
    quizBaslat(g, ti);
  }
  function quizBaslat(g, ti) {
    if (g.pilot) { S.learned = S.learned || {}; S.learned[g.tid] = 1; }
    bekleyen = g.id; startQuiz(ti, 'practice');
  }
  // Sonuçlanmış soru içeriğini sakla (fonksiyon içeren soru saklanmaz → yenilemede o yuva için yeni soru üretilir)
  const ALAN = ['q', 'sub', 'vis', 'ans', 'at', 'simp', 'choices', 'fixed', 'long', 'hint', 'hintText', 'exp', 'ti', 'd', 'benzer', 'isaretIpucu', 'buyuklukIpucu', 'pilotSay'];
  function kes(q) {
    if (Object.values(q).some(v => typeof v === 'function')) return null;
    const o = {}; ALAN.forEach(k => { if (q[k] !== undefined) o[k] = q[k]; });
    try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; }
  }
  function geriYukle(g) {
    const s = g.st; if (!s) return;
    Q.n = g.n; Q.pts = s.pts; Q.correct = s.correct; Q.first = s.first; Q.xp = s.xp;
    if (s.A) Q.A = s.A; if (s.forced) Q.forced = s.forced;
  }

  const _nextQ = nextQ;
  nextQ = function () {
    if (Q && Q.n === 0 && !Q.gorev && bekleyen && Q.mode === 'practice') {
      const g = aktif();
      if (g && g.id === bekleyen && TOPICS[Q.ti] && TOPICS[Q.ti].id === g.tid) {
        Q.gorev = g.id; Q.total = N; geriYukle(g); try { sessionStorage.setItem('sfAcik', g.id); } catch (e) {}
        // Pilot sorular iç üreticiyi atladığı için ekran.js'in zorluk basamağı (Q.A) baştan kurulur; yoksa yıldız 2'de takılır
        if (g.pilot && !Q.A) { const st = S.stars[g.tid] || 0; Q.A = { d: st >= 2 ? 2 : 1, s: 0, max: st >= 2 ? 2 : 1 }; }
      }
      bekleyen = null;
    }
    if (!Q || !Q.gorev) return _nextQ.apply(this, arguments);
    const g = aktif(); if (!g || g.id !== Q.gorev) return _nextQ.apply(this, arguments);
    if (Q.n >= Q.total) return finish();
    if (g.item && g.item.n === Q.n && g.item.q) {
      Q.cur = { ...g.item.q, hintText: g.item.q.hintText || g.item.q.hint, ti: Q.ti, tries: g.item.t || 0, hint: !!g.item.h, input: '', done: false };
      Q.forced = null; render(); return;
    }
    if (g.pilot && PILOT[g.tid] && Q.n < PILOT_SORU) {
      const q = PILOT[g.tid].soru(Q.n, g.p);
      if (q.choices) shuffle(q.choices);
      Q.cur = { ...q, hintText: q.hint, ti: Q.ti, d: 1, tries: 0, hint: false, input: '', done: false }; render();   // Q.forced korunur: ilk normal soruda benzer soru gelir
    } else _nextQ.apply(this, arguments);
    if (Q && Q.cur) { const k = kes(Q.cur); g.item = k ? { n: Q.n, q: k } : null; save(); }
  };

  // ---------------------------------------------------------------- cevap: işaret / büyüklük ipucu + sonuç kaydı
  const VK = 21;   // veli özeti için tutulan gün
  function vlog(tid, r, isaret) {
    const L = (S.vlog && typeof S.vlog === 'object') ? S.vlog : (S.vlog = {});
    const d = gun(), g = L[d] || (L[d] = {}), x = g[tid] || (g[tid] = { n: 0, b: 0, d: 0, y: 0, s: 0 });
    x.n++; x[r === 'bagimsiz' ? 'b' : r === 'destekli' ? 'd' : 'y']++; if (isaret) x.s++;
    const keep = Object.keys(L).sort((a, b) => G5.gunNo(b) - G5.gunNo(a)).slice(0, VK); Object.keys(L).forEach(k => { if (!keep.includes(k)) delete L[k]; });
    if (S.sfSoruGun !== d) { S.sfSoruGun = d; olc('soru_cozdu'); }
  }
  function kontrolIsle(tid, r) {
    const K = S.kontrol; if (!K || !K[tid]) return;
    const k = K[tid], dn = dnBugun();
    if (k.vade > dn || k.son === gun()) return;   // vakti gelmedi ya da bugün zaten denendi (yalnız ilk soru sayılır)
    k.son = gun();
    olc('gecikmeli_kontrol', r === 'bagimsiz' ? 1 : 0);
    if (r === 'bagimsiz') { const p = G5.kontrolPlanla(dn, (k.asama || 0) + 1); if (p) { k.vade = p.vade; k.asama = p.asama; } else delete K[tid]; }
    else if (r === 'destekli') k.vade = dn + 1;     // aynı aşamada ertesi gün tekrar (ceza yok)
    else delete K[tid];                              // yanlış: zayıf noktaya döndü (telafi.js), kontrol yeniden planlanacak
  }
  window.safariKontrol = function (tid) {
    S.kontrol = (S.kontrol && typeof S.kontrol === 'object') ? S.kontrol : {};
    const p = G5.kontrolPlanla(dnBugun(), 0); S.kontrol[tid] = { vade: p.vade, asama: 0 }; olc('kontrol_planla');
  };

  const _outcome = outcome;
  outcome = function (ok, paint) {
    const q = Q && Q.cur;
    if (q && q.done) return;                       // çift tıklama / çift gönderim: ikinci kez puan ya da kayıt yok
    if (!q || !Q || Q.mode === 'speed') return _outcome.apply(this, arguments);
    if (!ok && !q.choices && typeof q.ans === 'number') {
      const p = parseIn(q.input || ''); const tur = p ? G5.yanitTuru(q.ans, p.v) : 'gecersiz';
      if (tur === 'isaret') q._isaret = 1;
      if (q.tries === 0) {
        if (tur === 'isaret') q.hintText = q.isaretIpucu || `${Math.abs(q.ans)} sayısını doğru buldun. Şimdi işarete bak: sonuç 0'ın üstünde mi altında mı?`;
        else if (tur === 'buyukluk' && q.buyuklukIpucu) q.hintText = q.buyuklukIpucu;
      }
    }
    const once = q.done;
    _outcome.apply(this, arguments);
    const ga = aktif();
    if (Q && Q.gorev && ga && ga.id === Q.gorev && !q.done && ga.item && ga.item.n === Q.n) { ga.item.t = q.tries; ga.item.h = q.hint ? 1 : 0; save(); }
    if (Q && Q.gorev && ga && ga.pilot && q.done && !ok && Q.n + 1 < PILOT_SORU) {
      const fb = $('fbx'); if (fb) fb.querySelectorAll('*').forEach(el => { if (el.childNodes) el.childNodes.forEach(n => { if (n.nodeType === 3 && n.textContent.includes('Sıradaki soru buna benzer olacak.')) n.textContent = n.textContent.replace('Sıradaki soru buna benzer olacak.', 'Görevin ilerleyen sorularında buna benzer bir soru göreceksin.'); }); });
    }
    if (!Q || !q.done || once) return;
    const r = G5.sonuc({ dogru: ok, deneme: q.tries, ipucu: q.hint });
    try { vlog(TOPICS[q.ti].id, r, q._isaret); kontrolIsle(TOPICS[q.ti].id, r); } catch (e) { console.warn('safari', e); }
    const ch = view.querySelector('.sfPuan'); if (ch) ch.textContent = `Tur sonunda +${Q.xp} ⭐`;
    const g = aktif();
    if (Q.gorev && g && g.id === Q.gorev) {
      g.res.push({ r, s: q._isaret ? 1 : 0 }); g.n = Q.n + 1; g.item = null;
      g.st = { pts: Q.pts, correct: Q.correct, first: Q.first, xp: Q.xp, A: Q.A || null, forced: Q.forced || null };
      save();
    } else save();
  };

  // ---------------------------------------------------------------- soru ekranı: çıkış ve "tur sonunda" puan
  const _render = render;
  render = function () {
    _render.apply(this, arguments);
    if (!Q || Q.mode === 'speed') return;
    const top = view.querySelector('.qtop');
    if (top && !top.querySelector('.sfPuan')) top.insertAdjacentHTML('beforeend', `<div class="chip sfPuan" title="Puan tur bitince eklenir">Tur sonunda +${Q.xp} ⭐</div>`);
    const qx = $('qx'); if (qx) { qx.setAttribute('aria-label', 'Çık'); qx.onclick = cikis; }
    // Sayma: dokunulan nesneye sıra numarası koy (yeniden dokununca kaldır); sayılan miktar okunmaz, yalnız "sayıldı" durumu
    const hv = [...view.querySelectorAll('.sfHv')], sira = [];   // dokunma sırasıyla numaralandır
    hv.forEach(b => b.onclick = () => {
      const i = sira.indexOf(b);
      if (i >= 0) { sira.splice(i, 1); b.classList.remove('say'); b.setAttribute('aria-pressed', 'false'); }
      else { sira.push(b); b.classList.add('say'); b.setAttribute('aria-pressed', 'true'); }
      sira.forEach((x, k) => { x.dataset.n = k + 1; });
      sndTap && sndTap();
    });
  };
  function cikis() {
    if (!Q) return home();
    if (Q.gorev) {
      const g = aktif(), k = g ? g.res.length : 0;
      if (!k) return home();
      if (k >= N) {
        openModal(`<div class="head"><div class="big">🏁</div><h2>Tüm sorular tamamlandı!</h2><p>Görevi bitirip puanını al.</p></div>
          <div class="row"><button class="btn ghost" id="sfKc2">Sonra</button><button class="btn" id="sfBit">Görevi bitir</button></div>`);
        $('sfBit').onclick = () => { closeModal(); finish(); };
        $('sfKc2').onclick = () => { closeModal(); kaydetDogrula(); Q = null; home(); };
        return;
      }
      openModal(`<div class="head"><div class="big">💾</div><h2>${k} soru tamamlandı.</h2><p>Sonra ${k + 1}. sorudan devam edebilirsin.</p>
        <p class="muted" style="font-size:15px">Puanın görev bitince eklenir.</p></div>
        <div class="row"><button class="btn ghost" id="sfDv">Devam et</button><button class="btn" id="sfKc">Kaydet ve çık</button></div>`);
      $('sfDv').onclick = closeModal;
      $('sfKc').onclick = () => {
        if (kaydetDogrula()) { closeModal(); Q = null; home(); return; }
        openModal(`<div class="head"><div class="big">⚠️</div><h2>Kaydedilemedi</h2><p>Bu cihaz şu an kayıt yapamadı. Görevde kalıp bitirebilir ya da yeniden deneyebilirsin.</p></div>
          <div class="row"><button class="btn ghost" id="sfKal">Görevde kal</button><button class="btn" id="sfTek">Yeniden dene</button></div>`);
        $('sfKal').onclick = closeModal; $('sfTek').onclick = () => { if (kaydetDogrula()) { closeModal(); Q = null; home(); } };
      };
      return;
    }
    if (Q.n === 0 && !(Q.cur && Q.cur.done)) return home();
    const n = Q.n + (Q.cur && Q.cur.done ? 1 : 0);
    openModal(`<div class="head"><div class="big">🥺</div><h2>Çıkmak istiyor musun?</h2>
      <p>Bu turun puanı ve yıldızı tur sonunda verilir; şimdi çıkarsan eklenmez.</p>
      <p class="muted" style="font-size:15px">Çözdüğün ${n} sorunun doğru/yanlış kaydı gelişimine işlendi.</p></div>
      <div class="row"><button class="btn ghost" onclick="closeModal()">Devam et</button><button class="btn" id="sfCk">Çık</button></div>`);
    $('sfCk').onclick = () => { closeModal(); home(); };
  }

  // ---------------------------------------------------------------- tur sonu
  const _finish = finish;
  finish = function () {
    const gid = Q && Q.gorev, g = aktif();
    if (gid && g && g.id === gid) {
      if (g.bitti) { Q = null; return home(); }        // çift tetiklenme: ikinci kez ödül verme
      g.bitti = 1; g.d = gun(); g.item = null; save(); olc('gorev_bitti', null, g.id); window.olc && window.olc('gorev_tamam');
    }
    const r = _finish.apply(this, arguments);
    if (gid && g && g.id === gid) try { ozetKart(g); } catch (e) { console.warn('safari', e); }
    return r;
  };
  function ozetKart(g) {
    const b = g.res.filter(x => x.r === 'bagimsiz').length, d = g.res.filter(x => x.r === 'destekli').length, y = g.res.length - b - d;
    const el = document.createElement('div'); el.className = 'card res';
    el.innerHTML = `<h2 style="margin:0">✅ Bugünkü görev tamamlandı</h2>
      <p style="margin:6px 0">${g.res.length} soru · ilk denemede yardımsız: <b>${b}</b> · destekle düzeltilen: <b>${d}</b> · çözümü gösterilen: <b>${y}</b></p>
      <p class="muted" style="margin:0">${sonrakiMetin()}</p>`;
    view.prepend(el);
  }
  function sonrakiMetin() {
    const K = S.kontrol || {}, dn = dnBugun();
    const v = Object.entries(K).map(([id, k]) => ({ id, v: k.vade })).filter(x => tiOf(x.id) >= 0 && gradeOf(TOPICS[tiOf(x.id)]) === (+S.grade || 0)).sort((a, b) => a.v - b.v)[0];   // yalnız seçili sınıfın konuları
    if (v) { const gn = v.v - dn; return `Sonraki tekrar: ${TOPICS[tiOf(v.id)].name} · ${gn <= 1 ? 'yarın' : gn + ' gün sonra'}`; }
    return 'Yarın yeni bir görev seni bekliyor.';
  }

  // ---------------------------------------------------------------- ana sayfa: tek görev kartı
  function kartBilgi(G) {
    const sel = secim(G); if (!sel) return null;
    const ti = tiOf(sel.id), g = GS()[G];
    if (ti < 0) { if (g && g.tid === sel.id) { delete GS()[G]; save(); return kartBilgi(G); } return null; }   // kayıtlı konu artık yoksa görevi sıfırla
    const t = TOPICS[ti], pil = PILOT[sel.id];
    const tur = sel.tur === 'devam' && g ? g.tur : sel.tur;   // sürdürülen görevin kendi türü
    const baslik = pil ? pil.baslik : t.name, gorsel = pil ? pil.gorsel : t.emoji;
    let hedef = pil ? pil.hedef : sel.tur === 'yeni' ? 'Yeni konu: önce kısa anlatım, sonra sorular' : sel.tur === 'tekrar' ? 'Tekrar: daha önce zorlandığın yerden' : 'Pekiştir: bildiğini sağlamlaştır';
    if (!pil && sel.tur === 'devam' && g) hedef = g.tur === 'tekrar' ? 'Tekrar: daha önce zorlandığın yerden' : g.tur === 'yeni' ? 'Yeni konu' : 'Pekiştir: bildiğini sağlamlaştır';
    let eylem = 'Göreve başla', soz;
    if (sel.tur === 'tamam') soz = 'Bugünkü görevi bitirdin, harika! 🎉 İstersen ek çalışma yapabilirsin; zorunlu değil.';
    else if (sel.tur === 'devam' && g && g.n >= N) { eylem = 'Görevi bitir'; soz = `${N} sorunun hepsini çözdün! Görevi bitirip puanını al.`; }
    else if (sel.tur === 'devam' && g && g.n > 0) { eylem = `${g.n + 1}. sorudan devam et`; soz = `Kaldığın yerdeyiz: ${g.n} soruyu bitirdin. Hadi tamamlayalım!`; }
    else if (tur === 'tekrar') soz = `Bugün önce ${esc(t.name)} konusuna kısa bir tekrar yapalım; geçen sefer biraz zorlamıştı.`;
    else if (tur === 'pekistir') soz = `${esc(t.name)} konusunu biliyorsun. Bugün biraz daha sağlamlaştıralım.`;
    else soz = pil ? (sel.id === 'say' ? 'Çizgi acıktı! Havuçları sayarak verelim, sonra sen say.' : 'Dişli dalışa hazır! Önce birlikte bakalım, sonra sen çöz.') : `Bugün yeni bir konu keşfediyoruz: ${esc(t.name)}.`;
    return { sel, t, ti, g, baslik, gorsel, hedef, eylem, soz };
  }
  function kart() {
    const hello = view.querySelector('.hello'); if (!hello || view.querySelector('.sfKart')) return;
    const G = +S.grade || 0;
    const kocA = view.querySelector('.kocK .kocA'); const kocHTML = kocA ? `<div class="kocA">${kocA.innerHTML}</div>` : '<div class="sfAv" aria-hidden="true">🦁</div>';
    const el = document.createElement('section'); el.className = 'sfKart'; el.setAttribute('aria-labelledby', 'sfB');
    // Ana sayfada tek başlangıç: çarkın, koçun ve "devam et"in ayrı başlat düğmeleri ile güçlendirme kartı gizlenir (verileri aynen kalır)
    // Koç Bilge'nin kendi kartı (tanışma, günlük plan, haftalık hedef, Koçum) tam boyutuyla en üstte kalır; görev kartı onun altına gelir.
    // Yalnız geçmişi olmayan yeni kullanıcıda yanıltıcı "Kaldığım yerden devam et" gizlenir; diğer özellikler (çark, güçlendirme) yerinde.
    const kocK = view.querySelector('.kocK:not(.kocSon)');
    if (kocK && kocK !== hello.nextElementSibling) hello.after(kocK);
    if (!S.son) view.querySelectorAll('.goNext').forEach(x => x.classList.add('sfGizli'));
    if (kocK) { const ilk = kocK.querySelector('[data-k="ilk"]'); if (ilk && G) { ilk.textContent = '▶ Bugünkü göreve başla'; ilk.onclick = () => { sndTap && sndTap(); gorevBasla(); }; } }
    const sozHTML = soz => kocK ? `<p class="sfSoz">💬 ${soz}</p>` : `<div class="sfKoc">${kocHTML}<span><b>Koç Bilge</b>${soz}</span></div>`;
    const yerles = () => (kocK ? kocK.after(el) : hello.after(el));
    if (!G) {
      el.innerHTML = `${sozHTML('Sana uygun bugünkü görevi hazırlamam için sınıfını seçer misin?')}
        <button class="sfGo" id="sfGo">Sınıfımı seç</button>`;
      yerles(); $('sfGo').onclick = sinifPenceresi; return;
    }
    const k = kartBilgi(G); if (!k) return;
    const tamam = k.sel.tur === 'tamam';
    const on = onkosul(G);
    el.innerHTML = `<div class="sfUst"><span>${G}. sınıf · Bugünkü Safari</span><button class="sfLink" id="sfSinif">Sınıfı değiştir</button></div>
      ${sozHTML(k.soz)}
      <div class="sfGorev"><div class="sfGorsel" aria-hidden="true">${k.gorsel}</div><div><h2 id="sfB">${esc(k.baslik)}</h2><p>${esc(k.hedef)}</p><p class="sfYuk">${N} soru${k.g && !k.g.bitti && k.g.n ? ` · ${k.g.n}/${N} tamam` : ''}</p></div></div>
      ${tamam ? `<div class="sfTamam" role="status">✅ Bugünkü görev tamamlandı<small>${sonrakiMetin()}</small></div>
        <div class="sfAlt"><button class="sfBtn2 ana" id="sfEk">📚 İstersen ek çalışma</button>${window.kocEkrani && S.koc && S.koc.tanisti && !kocK ? '<button class="sfBtn2" id="sfKoc">📋 Koçum</button>' : ''}</div>`
        : `<button class="sfGo" id="sfGo">${k.eylem} ▶</button>${window.kocEkrani && S.koc && S.koc.tanisti && !kocK ? '<div class="sfAlt"><button class="sfBtn2" id="sfKoc">📋 Koçum</button></div>' : ''}`}
      ${on ? `<p class="sfOn">↩️ Önceki sınıftan öneri: <b>${esc(on.t.name)}</b> konusunda zorlanmıştın; bu konu ${G}. sınıf konularına temel oluyor. <button class="sfLink" id="sfOnk">Çalış</button></p>` : ''}`;
    yerles();
    $('sfSinif').onclick = sinifPenceresi;
    if ($('sfGo')) $('sfGo').onclick = () => { sndTap && sndTap(); gorevBasla(); };
    if ($('sfEk')) $('sfEk').onclick = () => window.konuCalis ? window.konuCalis(G) : null;
    if ($('sfKoc')) $('sfKoc').onclick = () => window.kocEkrani();
    if ($('sfOnk')) $('sfOnk').onclick = () => topicSheet(tiOf(on.t.id));
    if (!S.sfKartGor) { S.sfKartGor = 1; olc('gorev_kart_gor', 1); save(); }
    // "Bugünkü Tekrar": önce bütün zayıf noktalar (güçlendirme), sonra eski davranış
    const tk = $('gTek');
    if (tk) {
      const w = Object.keys(S.weak || {}).filter(k => { const i = tiOf(k.split(':')[0]); return i >= 0 && gradeOf(TOPICS[i]) === G; }).length;
      if (w) { tk.onclick = () => { sndTap && sndTap(); window.olc && window.olc('tekrar_basla'); startQuiz(-1, 'fix'); }; const b = tk.querySelector('b'); if (b) b.textContent = +b.textContent + w; else tk.insertAdjacentHTML('beforeend', `<b>${w}</b>`); }
    }
    // Veli alanına ana sayfadan erişim (mevcut Ayarlar erişim kuralları aynen)
    const tiles = view.querySelector('.tiles');
    if (tiles && !tiles.querySelector('[data-veli]')) {
      tiles.insertAdjacentHTML('beforeend', '<button data-veli="1" style="background:linear-gradient(180deg,#eaf3ff,#d4e6ff)"><b aria-hidden="true">👨‍👩‍👧</b>Veli</button>');
      tiles.querySelector('[data-veli]').onclick = () => settings();
    }
  }
  function sinifPenceresi() {
    const G = +S.grade || 0;
    openModal(`<div class="head"><div class="big" aria-hidden="true">🎒</div><h2>Kaçıncı sınıftasın?</h2>
      <p class="muted">Sınıf değişince eski ilerlemen silinmez.</p></div>
      <div class="sinifSec" role="group" aria-label="Sınıf seç">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}" class="${n === G ? 'on' : ''}" aria-pressed="${n === G}">${n}<small>sınıf</small></button>`).join('')}</div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    document.querySelectorAll('#sheet .sinifSec button').forEach(b => b.onclick = () => { sndTap && sndTap(); yerlestir(+b.dataset.g); save(); closeModal(); home(); });
  }

  // ---------------------------------------------------------------- ilk açılış: tek adım
  // Konu sayfasından (/konu/…, /carpim-tablosu) gelen yeni ziyaretçi önce aradığı dersi görsün; sınıf sorusu ana sayfaya dönünce sorulur
  let dogrudan = /^#(konu-(?!calis$).+|carpim$)/.test(location.hash) ? 1 : 0;   // 1: ders bekleniyor · 2: derste · 0: normal akış
  new MutationObserver(() => {
    if (!dogrudan) return;
    if (view.querySelector('#ln, .lesson, .qtop, .ctlv, .ctq')) dogrudan = 2;
    else if (dogrudan === 2 && view.querySelector('.hello')) { dogrudan = 0; if (!S.welcomed) setTimeout(ilkAcilis, 0); }
  }).observe(view, { childList: true });
  function ilkAcilis() {
    if (dogrudan) { if (document.querySelector('#sheet .sinifSec')) closeModal(); return; }
    stopTimer && stopTimer(); Q = null;
    openModal(`<div class="head"><div class="big" aria-hidden="true">🦓🦁🐊</div><h2>Kaçıncı sınıftasın?</h2>
      <p class="muted">Sana uygun bugünkü görevi hazırlayalım. Sonra istediğin zaman değiştirebilirsin.</p></div>
      <div class="sinifSec" role="group" aria-label="Sınıf seç">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}">${n}<small>sınıf</small></button>`).join('')}</div>
      <button class="btn ghost" id="ioOrnek">Örnek görevi dene</button>
      <div style="text-align:center"><button class="sfLink" id="ioGiris">Hesabım var, giriş yap</button></div>`);
    document.querySelectorAll('#sheet .sinifSec button').forEach(b => b.onclick = () => {
      sndTap && sndTap(); yerlestir(+b.dataset.g); S.welcomed = true; S.sinifSoruldu = 1; save(); closeModal(); home();
      setTimeout(() => { const go = $('sfGo'); go && go.focus({ preventScroll: true }); }, 50);
    });
    $('ioOrnek').onclick = () => { closeModal(); (window.DERS && DERS.ornek || sayGiris)(() => ilkAcilis(), true); };
    $('ioGiris').onclick = () => { S.welcomed = true; save(); closeModal(); const b = $('btnAcc'); b && b.click(); };
    const f = document.querySelector('#sheet .sinifSec button'); f && f.focus({ preventScroll: true });
  }
  welcome = ilkAcilis;

  // ---------------------------------------------------------------- çark: Bahçem'e taşı, kendiliğinden açılmasın (ödül hakkı aynen)
  function carkSessiz() {
    const d = new Date(), b = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    S.cark = S.cark || {}; const c = S.cark;
    if (c.gun !== b) { c.gun = b; c.acildi = 0; c.cevrildi = 0; c.odul = 0; c.bitti = 0; c.hak = 2; c.kazandi = 0; }
    c.acildi = 1;
  }
  function carkDugmesi() {
    if (!window.carkifelek || view.querySelector('.sfCark') || !S.welcomed || !$('bzGrid')) return;
    const c = S.cark || {}, d = new Date(), b = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, bugunMu = c.gun === b;
    if (bugunMu && c.bitti) return;
    const el = document.createElement('button'); el.className = 'ckBtn sfCark';
    el.innerHTML = bugunMu && c.cevrildi && c.odul ? `🎁 <b>⭐ ${c.odul}</b> ödülün seni bekliyor` : '🎡 <b>Günün çarkı</b> · çevir, puan kazan';
    el.onclick = () => { sndTap && sndTap(); window.carkifelek(); };
    (view.firstElementChild ? view.firstElementChild.after(el) : view.prepend(el));
  }
  // bahce.js kendi iç bahce() çağrısını kullandığı için (alt menü, ana sayfa bandı, yeniden çizim) sarmalayıcı yetmez: ekranı izle
  new MutationObserver(() => {
    try { carkDugmesi(); } catch (e) {}
    if (bekleyen && !view.querySelector('.lesson, .qtop, .sfPilot')) bekleyen = null;   // dersten görev dışı bir ekrana geçildi
  }).observe(view, { childList: true });

  // ---------------------------------------------------------------- veli özeti
  const ONERI = {
    tamcarp: 'Evde 0\'dan başlayıp iki kez 3 adım geri gidin. Nerede durdunuz?',
    say: 'Evdeki 5–10 nesneyi karışık dizin; her birine bir kez dokunarak birlikte sayın.',
    carp: 'Masaya 3 tabak koyun, her birine 4 nesne. Kaç nesne oldu? Toplama ile çarpmayı karşılaştırın.'
  };
  function veliOzet() {
    const L = S.vlog || {}, gunler = Object.keys(L).sort((a, b) => G5.gunNo(b) - G5.gunNo(a));
    if (!gunler.length) return `<div class="sfVeli"><p class="yok">Bu cihazda henüz soru sonucu kaydı yok. Önceki çalışmalarda ipucu bilgisi tutulmadığı için yardım durumu <b>bilinmiyor</b>.</p></div>`;
    const son = gunler[0], gunAd = son === gun() ? 'Bugün' : `Son çalışma (${son.split('-').reverse().join('.')})`, G = L[son];
    const satir = Object.entries(G).map(([id, x]) => ({ t: TOPICS[tiOf(id)], id, x })).filter(o => o.t);
    const top = satir.reduce((a, o) => a + o.x.n, 0);
    let h = `<div class="sfVeli"><h4>📅 ${gunAd} ne çalıştı?</h4>`;
    h += satir.map(o => `<p>${o.t.emoji} <b>${esc(o.t.name)}</b> · ${o.x.n} soru tamamlandı<br><small>İlk denemede yardımsız doğru: ${o.x.b} · destekle düzeltilen: ${o.x.d} · çözümü gösterilen: ${o.x.y}</small></p>`).join('');
    h += `<h4>🧭 Nerede desteğe ihtiyaç duydu?</h4>`;
    if (top < 2) h += '<p class="yok">Henüz değerlendirme için yeterli soru yok.</p>';
    else {
      const des = satir.filter(o => o.x.n >= 2 && (o.x.d + o.x.y) > 0);
      h += des.length ? des.map(o => `<p>${esc(o.t.name)}: ${o.x.d + o.x.y} soruda destek aldı${o.x.s ? `; ${o.x.s === 1 ? 'bir soruda' : o.x.s + ' soruda'} işaret karıştı` : ''}.</p>`).join('') : '<p>Bu çalışmada belirgin bir destek ihtiyacı görünmedi.</p>';
      h += `<h4>🤝 Birlikte ne deneyebiliriz?</h4>`;
      const ilk = des[0];
      h += ilk ? `<p>${ONERI[ilk.id] || 'Bu konudan bir soruyu çocuğunuz size sesli anlatarak çözsün; nerede durakladığına birlikte bakın.'}</p>` : '<p>Bir sonraki gün kısa bir kontrolle aynı beceriyi yeniden göreceğiz.</p>';
    }
    return h + '<p class="yok" style="font-size:13px;margin-top:6px">Az soruda doğruluk yüzdesi tek başına hüküm değildir. Bu özet önceki günlerdeki ipucu bilgisini içermez (bilinmiyor).</p></div>';
  }
  const _settings = settings;
  settings = function () {
    _settings.apply(this, arguments);
    try {
      const h = [...document.querySelectorAll('#sheet h3')].find(x => /Ebeveyn/.test(x.textContent)); if (!h) return;
      const p = h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling : null;
      if (p) p.textContent = 'Önce yalnız çalışılan becerilerin özeti; tüm konu tablosu aşağıda, ayrıntıda.';
      (p || h).insertAdjacentHTML('afterend', veliOzet());
      const tb = document.querySelector('#sheet table.st');
      if (tb && !tb.closest('details')) {
        const d = document.createElement('details'); d.className = 'sfDetay';
        d.innerHTML = `<summary>📋 Tüm konular (ayrıntı)</summary><label style="display:block;margin:4px 0">Göster: <select id="sfFil"><option value="c">Yalnız çalışılanlar</option><option value="a">Tümü</option><option value="z">%70 altı (en az 5 soru)</option></select></label>
          <p class="muted" style="font-size:13px;margin:0 0 4px">%70 eşiği yalnız yeterli soru varsa (en az 5) yol gösterir; az soruda hüküm değildir.</p>`;
        tb.before(d); d.appendChild(tb);
        const fil = () => { const v = $('sfFil').value; [...tb.querySelectorAll('tr')].slice(1).forEach(tr => { const td = tr.children, n = +td[3].textContent || 0, acc = parseInt((td[2].textContent || '').replace('%', ''), 10);
          tr.hidden = v === 'c' ? !n : v === 'z' ? !(n >= 5 && acc < 70) : false; }); };
        $('sfFil').onchange = fil; fil();
      }
    } catch (e) { console.warn('safari veli', e); }
  };

  // ---------------------------------------------------------------- ana sayfa bağlantısı
  const _home = home;
  home = function () {
    bekleyen = null;
    try { sessionStorage.removeItem('sfAcik'); } catch (e) {}
    try { carkSessiz(); } catch (e) {}
    const r = _home.apply(this, arguments);
    try { kart(); } catch (e) { console.warn('safari', e); }
    return r;
  };
  // Yenileme: yarım görevin konusu açıksa görevi sürdür (yol.js konu-<id>'yi ders olarak açar)
  // Yenileme: görev ekranındayken sayfa yenilenirse aynı sorudan sürdür (sekme oturumu işareti; yol.js adresi önce sıfırlayabiliyor)
  let acikti = null; try { acikti = sessionStorage.getItem('sfAcik'); } catch (e) {}
  setTimeout(() => {
    const g = aktif();
    if (acikti && g && g.id === acikti && !g.bitti && !Q) gorevBasla();
    acikti = null;
  }, 300);
  window.sfFixG = () => +S.grade || 0;   // telafi.js güçlendirme turunu seçili sınıfa sınırlar
  window.sfGradeOf = gradeOf;
  window.safari = { gorevBasla, secim, kartBilgi, ilkAcilis, aktif, veliOzet };
  // Modül, ilk ana sayfa çizildikten sonra yükleniyor: bir kez kendimiz bağlanalım
  try { carkSessiz(); } catch (e) {}
  if (view.querySelector('.hello')) { try { kart(); } catch (e) { console.warn('safari', e); } }
  if (!S.welcomed && !$('modal').classList.contains('hidden') && document.querySelector('#sheet .sinifSec')) ilkAcilis();
})();
