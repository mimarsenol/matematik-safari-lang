'use strict';
/* Sade başlangıç ve ana sayfa (çocuk için tek net adım). Diğer modüller ana sayfayı kurduktan sonra düzeni sadeleştirir.
   Misafir başlangıcı (karşılama):  sınıfını seç (ya da atla) → "İlk görevimi oyna" → ilk etkileşim. Ad ya da hesap istenmez.
   Ana sayfa:
     1) Kocaman ana düğme: ilk ziyarette "İlk görevimi oyna" (Zebralara yem hazırla), sonra "Kaldığım yerden devam et" (S.son).
     2) İkincil girişler: "Bugünkü Tekrar" ve "Konu Çalış" (sınıfa göre doğrudan alıştırma; macera kilidi burada engel değildir).
     3) Büyük afişler (Bahçem, Çarpım, Oyunlar) küçük kutulara dönüşür; bahçede bekleyen bir şey varsa kırmızı nokta.
     4) "Sınıfa git" (1–8): seçilen sınıfın bütün konuları gösterilir (bölgesi ne olursa olsun); seçilen sınıf ve altındaki sınıfların konuları açıktır (S.acikSinif), seçim hatırlanır (S.grade).
     5) İlk görev bitene kadar teknik sayaçlar (çevrimiçi, toplamlar, günlük tur) ve hesap kartı gösterilmez.
   Ödül kuralı: macera yıldızları her konuda en iyi sonuç olarak tutulur; Konu Çalış'ta kazanılanlar da haritada sayılır,
   aynı görevi tekrarlamak yıldızı ikinci kez vermez. İlk görev ödülü yalnızca bir kez verilir (zebra.js). */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .goNext{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0 8px;padding:14px 16px;border-radius:24px;border:0;cursor:pointer;
    background:linear-gradient(135deg,#ff9f43,#ff7a1a);color:#fff;font:inherit;text-align:left;box-shadow:0 6px 0 #d65f0a;animation:gnPulse 2.4s ease-in-out infinite}
  .goNext:active{transform:translateY(4px);box-shadow:0 2px 0 #d65f0a}
  .goNext:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .goNext .gnE{font-size:46px;line-height:1;background:rgba(255,255,255,.25);border-radius:18px;padding:6px 8px;flex:none}
  .goNext .gnT{flex:1;min-width:0;display:flex;flex-direction:column}
  .goNext small{font-size:14px;font-weight:700;opacity:.95}
  .goNext b{font-size:21px;font-weight:900;line-height:1.15}
  .goNext span{font-size:13px;opacity:.95}
  .goNext i{font-style:normal;font-size:30px;flex:none}
  @keyframes gnPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.015)}}
  @media (prefers-reduced-motion:reduce){.goNext{animation:none}}
  .ikincil{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}
  .ikincil button{min-height:52px;border-radius:16px;border:2px solid var(--line);background:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer;color:#3a2e1f}
  .ikincil button:focus-visible,.tiles button:focus-visible{outline:4px solid #ff8a3d}
  .ikincil button b{background:#ff6b6b;color:#fff;border-radius:999px;padding:0 7px;font-size:13px;margin-left:4px}
  .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:0 0 10px}
  .tiles button{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:18px;border:0;cursor:pointer;
    font:inherit;font-weight:800;font-size:14px;color:#3a2e1f;box-shadow:0 4px 0 rgba(0,0,0,.12)}
  .tiles button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.12)}
  .tiles button b{font-size:32px;line-height:1.1;font-weight:400}
  .tiles .dot{position:absolute;top:6px;right:8px;width:12px;height:12px;border-radius:50%;background:#ff4d4d;border:2px solid #fff}
  .sadeHid{display:none!important}
  .region.kapali{display:none}
  /* Bölgeler içerikleri kadar yer kaplar; boş kalan yana diğer bölge gelir */
  .bolgeler{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}
  .bolgeler>.region.kapali{display:none!important}
  .bolgeler>.region{margin:0;flex:var(--n,1) 1 calc(var(--n,1) * 128px + 24px);max-width:100%;min-width:0;padding:10px 8px 14px}
  .bolgeler>.region h2{font-size:18px;margin-left:4px}
  .bolgeler>.region .sub{font-size:13px;margin-left:4px}
  .bolgeler .path{display:flex!important;flex-flow:row wrap;justify-content:center;align-items:flex-start;gap:6px 4px}
  .bolgeler .path .node{width:124px;margin:0!important}
  .bolgeler .node .bub{width:80px;height:80px;font-size:42px}
  .bolgeler .node .nm{font-size:14px}
  @media (max-width:999px){
    /* Tek konulu bölge telefonda/tablette kısa ve yatay: başlık solda, konu sağda */
    .bolgeler>.region.tek{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr;align-items:center;column-gap:6px}
    .bolgeler>.region.tek>h2{grid-column:1;grid-row:1;align-self:end}
    .bolgeler>.region.tek>.sub{grid-column:1;grid-row:2;align-self:start}
    .bolgeler>.region.tek>.path{grid-column:2;grid-row:1/3}
  }
  @media (min-width:700px){
    .bolgeler>.region{flex-basis:calc(var(--n,1) * 158px + 28px)}
    .bolgeler .path .node{width:154px}.bolgeler .node .bub{width:92px;height:92px;font-size:50px}
  }
  /* Geniş ekranda harita sayfası daha geniş: yanlarda boşluk kalmasın */
  @media (min-width:1000px){
    #app:has(.bolgeler){max-width:min(1240px,96vw)}
    .gradeNav .gn{grid-template-columns:repeat(8,1fr)!important}
    .gradeNav button{flex-direction:column;align-items:center;text-align:center;gap:2px;padding:8px 4px}
    .gradeNav button span{align-items:center}
    #view:has(.bolgeler) .ikincil,#view:has(.bolgeler) .tiles{display:inline-grid;width:calc(50% - 5px);vertical-align:top}
    #view:has(.bolgeler) .tiles{margin-left:10px}
    #view:has(.bolgeler) .ikincil button{min-height:76px}
  }
  .gradeNav button.on{outline:4px solid #ff8a3d;outline-offset:-2px}
  body.ilkOnce .hello p:not(#online):not(#totals),body.ilkOnce .hello .goal{display:none!important}
  .sinifSec{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
  .sinifSec button{min-height:64px;border-radius:18px;border:3px solid var(--line);background:#fff;font:inherit;font-size:26px;font-weight:900;cursor:pointer}
  .sinifSec button small{display:block;font-size:12px;font-weight:700;color:var(--muted)}
  .sinifSec button.on{border-color:#ff8a3d;background:#fff4e8}
  .sinifSec button:focus-visible{outline:4px solid #1f4fa0}
  .kcList{display:flex;flex-direction:column;gap:8px;margin:8px 0}
  .kcList button{display:flex;align-items:center;gap:10px;text-align:left;min-height:56px;padding:8px 12px;border-radius:16px;border:2px solid var(--line);background:#fff;font:inherit;cursor:pointer}
  .kcList button b{font-size:30px;line-height:1}.kcList button span{flex:1;font-weight:800}.kcList button small{display:block;font-weight:600;color:var(--muted);font-size:13px}
  .kcList button em{font-style:normal;font-size:14px;color:var(--muted)}
  `;
  document.head.appendChild(css);

  const regionOf = i => (TOPICS[i] || {}).region || 0;
  const firstOpenIn = r => TOPICS.findIndex((t, i) => t.region === r && unlocked(i) && !((S.stars[t.id] || 0) >= 1));
  const nextOverall = () => TOPICS.findIndex((t, i) => unlocked(i) && !((S.stars[t.id] || 0) >= 1));
  const BOLGE_E = g => g <= 2 ? '🌼' : g <= 5 ? '🌳' : g === 6 ? '🏔️' : g === 7 ? '🏝️' : '🌋';
  const sinifBolge = g => Math.max(0, REGIONS.findIndex(r => r.emoji === BOLGE_E(g)));   // sınıf → harita bölgesi (araya bölge eklenince kaymasın)
  const gradeOf = t => GRADES[t.id] || parseInt(String((REGIONS[t.region] || {}).grade || '1'), 10) || 1;
  const ilkBitti = () => !!(S.zebra && S.zebra.done) || TOPICS.some(t => (S.stars[t.id] || 0) >= 1);
  const zebraIlk = () => (!window.DERS || !!window.zebraGorev) && (!S.grade || S.grade <= 5);   // 1–5. sınıf ya da sınıfı atlayan: ilk görev Zebra

  // ---------------------------------------------------------------- misafir başlangıcı
  function karsila() {
    let g = S.grade || 0;
    const ciz = () => {
      openModal(`<div class="head"><div class="big" aria-hidden="true">🦓🦁🐧</div><h2>${T('Merhaba! Kaçıncı sınıftasın?')}</h2>
        <p class="muted">${T('Sınıfına kadar olan bütün konular açık olacak, en baştan başlamak zorunda değilsin. Sonra istediğin zaman değiştirebilirsin.')}</p></div>
        <div class="sinifSec" role="group" aria-label="${T('Sınıf seç')}">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}" class="${g === n ? 'on' : ''}" aria-pressed="${g === n}">${n}<small>${T('sınıf')}</small></button>`).join('')}</div>
        <button class="btn green" id="kOyna" style="font-size:20px">▶ ${T('İlk görevimi oyna')}</button>
        <button class="btn ghost" id="kAtla">${g ? T('Haritayı keşfet') : T('Sınıfı atla, örnek görevle başla')}</button>
        <button class="btn ghost" id="kGiris" style="font-size:15px">👤 ${T('Hesabım var, giriş yap')}</button>`);
      document.querySelectorAll('.sinifSec button').forEach(b => b.onclick = () => { sndTap && sndTap(); g = +b.dataset.g; ciz(); const o = $('kOyna'); o && o.focus(); });
      $('kOyna').onclick = () => basla(g, true);
      $('kAtla').onclick = () => g ? basla(g, false) : basla(0, true);
      $('kGiris').onclick = () => { S.welcomed = true; save(); closeModal(); const b = $('btnAcc'); b && b.click(); };
      const f = document.querySelector('.sinifSec button.on') || document.querySelector('.sinifSec button'); f && f.focus({ preventScroll: true });
    };
    ciz();
  }
  function basla(g, oyna) {
    S.welcomed = true;
    if (g) { S.grade = g; S.gradeR = sinifBolge(g); }
    save(); closeModal();
    if (!oyna) return home();
    if (zebraIlk() && window.zebraGorev) return window.zebraGorev();
    const i = firstOpenIn(S.gradeR || 0); home();
    if (i >= 0) lesson(i, 0);
  }

  // ---------------------------------------------------------------- devam noktası (S.son)
  ['startQuiz', 'lesson'].forEach(n => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function (i) { if (i >= 0 && TOPICS[i]) S.son = { k: 'konu', i: TOPICS[i].id }; return f.apply(this, arguments); }; });
  function devam() {
    const s = S.son || {};
    if (s.k === 'zebra' && window.zebraGorev) return window.zebraGorev();
    if (s.k === 'ct' && window.carpimBasla) return window.carpimBasla(+s.t || 1);
    if (s.k === 'konu') { const i = TOPICS.findIndex(t => t.id === s.i); if (i >= 0) return (S.stars[TOPICS[i].id] || 0) ? startQuiz(i, 'practice') : lesson(i, 0); }
    const i = siradaki(); if (i >= 0) return (S.stars[TOPICS[i].id] || 0) ? startQuiz(i, 'practice') : lesson(i, 0);
  }
  function siradaki() { const R = S.gradeR || 0; let i = firstOpenIn(R); if (i < 0) i = nextOverall(); return i; }
  function devamEtiketi() {
    const s = S.son || {};
    if (s.k === 'zebra') return [ '🦓', T('Zebralara yem hazırla') ];
    if (s.k === 'ct') return [ '✖️', T`×${s.t} tablosu` ];
    if (s.k === 'konu') { const t = TOPICS.find(x => x.id === s.i); if (t) return [ t.emoji, t.name ]; }
    const i = siradaki(); return i >= 0 ? [ TOPICS[i].emoji, TOPICS[i].name ] : [ '🏆', T('Karışık tekrar') ];
  }

  // ---------------------------------------------------------------- Bugünkü Tekrar
  function bugunkuSayi() { return (window.carpimTekrarSayisi ? Math.min(8, window.carpimTekrarSayisi()) : 0) + Math.min(10, (S.mistakes || []).length); }
  function bugunku() {
    sndTap && sndTap();
    window.olc && window.olc('tekrar_basla');
    if (window.carpimTekrarSayisi && window.carpimTekrarSayisi() > 0) return window.carpimTekrar();
    if ((S.mistakes || []).length && typeof mistakes === 'function') return mistakes();
    openModal(`<div class="head"><div class="big">🌟</div><h2>${T('Bugün tekrar edecek bir şey yok!')}</h2><p class="muted">${T('Yeni bir görevle devam edebilirsin. Öğrendiklerin silinmez; vakti gelince burada tekrar karşına çıkar.')}</p></div>
      <button class="btn" id="btD">▶ ${T('Kaldığım yerden devam et')}</button><button class="btn ghost" onclick="closeModal()">${T('Kapat')}</button>`);
    $('btD').onclick = () => { closeModal(); devam(); };
  }

  // ---------------------------------------------------------------- Konu Çalış (sınıfa göre doğrudan alıştırma)
  function konuCalis(g) {
    stopTimer && stopTimer(); Q = null; closeModal && closeModal();
    g = g || S.grade || 3;
    const list = TOPICS.map((t, i) => ({ t, i })).filter(x => gradeOf(x.t) === g);
    const carpim = !window.DERS && g >= 2 && g <= 5;
    view.innerHTML = `<div class="card"><h2 style="margin:0">📚 ${T('Konu Çalış')}</h2>
      <p class="muted" style="margin:4px 0">${T('İstediğin konuyu doğrudan alıştır. Macerada önerilen sıra korunur ama burada kilit yok. Kazandığın yıldızlar haritada da sayılır; aynı konuyu tekrar çalışmak yıldızı ikinci kez vermez.')}</p>
      <div class="sinifSec" id="kcGrid" role="group" aria-label="${T('Sınıf')}">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}" class="${n === g ? 'on' : ''}" aria-pressed="${n === g}">${n}<small>${T('sınıf')}</small></button>`).join('')}</div>
      <div class="kcList">
        ${carpim ? `<button data-ct="1"><b>✖️</b><span>${T('Çarpım tabloları (×1–×10)')}<small>${T('Zebra Çizgi · istediğin tabloyu seç, kilitliyse önerilen önkoşulu görürsün')}</small></span><em>▶</em></button>` : ''}
        ${list.map(({ t, i }) => { const st = S.stars[t.id] || 0, lock = !unlocked(i);
          return `<button data-i="${i}"><b>${t.emoji}</b><span>${esc(t.name)}<small>${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}${lock && i > 0 ? ' · ' + T`macerada önce: ${esc(TOPICS[i - 1].name)}` : ''}</small></span><em>▶</em></button>`; }).join('')}
      </div></div><button class="btn ghost" id="kcH">🗺️ ${T('Haritaya dön')}</button>`;
    view.querySelectorAll('#kcGrid button').forEach(b => b.onclick = () => { sndTap && sndTap(); S.grade = +b.dataset.g; S.gradeR = sinifBolge(S.grade); save(); konuCalis(S.grade); });
    view.querySelectorAll('.kcList [data-i]').forEach(b => b.onclick = () => { sndTap && sndTap(); konuSec(+b.dataset.i); });
    const ct = view.querySelector('[data-ct]'); if (ct) ct.onclick = () => { sndTap && sndTap(); window.carpimTablosu && window.carpimTablosu(); };
    $('kcH').onclick = () => home();
    window.scrollTo(0, 0);
  }
  function konuSec(i) {
    const t = TOPICS[i], lock = !unlocked(i);
    if (!lock) return topicSheet(i);
    // Kilitli konu: isteğe bağlı önkoşul önerisi + doğrudan alıştırma
    openModal(`<div class="head"><div class="big">${t.emoji}</div><h2>${esc(t.name)}</h2>
      <p>${T`Macerada bu konu, <b>${esc(TOPICS[i - 1].name)}</b> konusundan sonra geliyor.`}</p>
      <p class="muted" style="font-size:15px">${T('Önce onu hatırlamak ister misin? İstersen doğrudan da çalışabilirsin.')}</p></div>
      <button class="btn blue" id="ksP">↩️ ${T`Önce: ${esc(TOPICS[i - 1].name)}`}</button>
      <button class="btn" id="ksL">📖 ${T('Önce mantığını öğren')}</button>
      <button class="btn green" id="ksG">✏️ ${T('Doğrudan alıştır (10 soru)')}</button>
      <button class="btn ghost" onclick="closeModal()">${T('Kapat')}</button>`);
    $('ksP').onclick = () => { closeModal(); konuSec(i - 1); };
    $('ksL').onclick = () => { closeModal(); lesson(i, 0); };
    $('ksG').onclick = () => { closeModal(); startQuiz(i, 'practice'); };
  }
  window.konuCalis = konuCalis; window.bugunkuTekrar = bugunku; window.devamEt = devam;

  // ---------------------------------------------------------------- bölge kutularını satırlara yerleştir
  // Sıra korunur; ama bir kutu önceki bir satırdaki boşluğa sığıyorsa oraya geçer (soldaki/sağdaki boşluk dolar).
  // Satırında tek kalan tek konulu bölge "tek" olur (dar ekranda yatay, kısa görünüm).
  function paketle() {
    const box = view.querySelector('.bolgeler'); if (!box) return;
    const W = box.clientWidth; if (!W) return;
    const wide = innerWidth >= 700, nodeW = wide ? 158 : 128, pad = wide ? 28 : 24, gap = 10;
    const rows = [];
    [...box.children].filter(sec => !sec.classList.contains('kapali')).forEach(sec => {
      const w = Math.min(W, Math.max(1, +sec.dataset.n || 1) * nodeW + pad);
      let r = rows.find(r => r.used + gap + w <= W);
      if (!r) { r = { used: -gap, list: [] }; rows.push(r); }
      r.used += gap + w; r.list.push(sec);
    });
    rows.forEach((r, ri) => r.list.forEach((sec, k) => { sec.style.order = ri * 100 + k; sec.classList.toggle('tek', r.list.length === 1 && +sec.dataset.n === 1); }));
  }
  let pT = 0; addEventListener('resize', () => { clearTimeout(pT); pT = setTimeout(paketle, 120); });

  // ---------------------------------------------------------------- ana sayfa düzeni
  function sadele() {
    const hello = view.querySelector('.hello'); if (!hello || view.querySelector('.goNext')) return;
    document.body.classList.toggle('ilkOnce', !ilkBitti());
    const nAll = nextOverall();
    if (S.grade) S.gradeR = sinifBolge(S.grade); else if (S.gradeR == null || !REGIONS[S.gradeR]) S.gradeR = nAll >= 0 ? regionOf(nAll) : 0;
    const R = S.gradeR;

    // 1) Ana düğme
    let go;
    if (!ilkBitti() && zebraIlk()) {
      go = `<button class="goNext" id="gNext"><div class="gnE" aria-hidden="true">🦓</div><div class="gnT"><small>${T('İlk görevin')}</small><b>${T('İlk görevimi oyna')}</b>
        <span>${T('Zebralara yem hazırla · birkaç dakika')}</span></div><i aria-hidden="true">▶</i></button>`;
    } else {
      const [e, ad] = devamEtiketi();
      go = `<button class="goNext" id="gNext"><div class="gnE" aria-hidden="true">${e}</div><div class="gnT"><small>${T('Kaldığım yerden devam et')}</small><b>${esc(ad)}</b></div><i aria-hidden="true">▶</i></button>`;
    }
    hello.insertAdjacentHTML('afterend', go);
    $('gNext').onclick = () => { sndTap && sndTap(); (!ilkBitti() && zebraIlk() && window.zebraGorev) ? window.zebraGorev() : devam(); };

    // 2) İkincil girişler
    const bs = bugunkuSayi();
    $('gNext').insertAdjacentHTML('afterend', `<div class="ikincil"><button id="gTek">🔁 ${T('Bugünkü Tekrar')}${bs ? `<b>${bs}</b>` : ''}</button><button id="gKonu">📚 ${T('Konu Çalış')}</button></div>`);
    $('gTek').onclick = bugunku;
    $('gKonu').onclick = () => { sndTap && sndTap(); konuCalis(); };

    // 3) Afişleri küçük kutulara çevir
    const tiles = [];
    const ban = (id, emoji, name, bg) => {
      const b = $(id); if (!b) return;
      const small = (b.querySelector('small') || {}).textContent || '';
      const dot = id === 'bzBan' && /bekliyor|acıktı|yavru/i.test(small);
      b.classList.add('sadeHid');
      tiles.push(`<button data-ban="${id}" style="background:${bg}"><b aria-hidden="true">${emoji}</b>${name}${dot ? `<span class="dot" aria-label="${T('yeni')}"></span>` : ''}</button>`);
    };
    ban('bzBan', '🦁', T('Bahçem'), 'linear-gradient(180deg,#e7f8d9,#c9eeb0)');
    ban('ctBan', (window.DERS && DERS.kutu) || '✖️', T('Çarpım'), 'linear-gradient(180deg,#efe9ff,#dcd0ff)');
    ban('oyBan', '🎮', T('Oyunlar'), 'linear-gradient(180deg,#fff1d6,#ffe0a8)');
    if (tiles.length) {
      view.querySelector('.ikincil').insertAdjacentHTML('afterend', `<div class="tiles">${tiles.join('')}</div>`);
      view.querySelectorAll('[data-ban]').forEach(b => b.onclick = () => { const o = $(b.dataset.ban); o && o.click(); });
    }

    // 4) "Sınıfa git": seçilen sınıfın TÜM konuları (hangi bölgede olursa olsun) gösterilir, diğer sınıflarınki gizlenir.
    //    Kilitler aynen kalır; bir sınıfın hiç konusu olmayan bölgeleri tümden gizlenir.
    let G = +S.grade || 0;
    if (!(G >= 1 && G <= 8)) { const n = nextOverall(); G = n >= 0 ? gradeOf(TOPICS[n]) : 1; }
    view.querySelectorAll('section.region').forEach(sec => {
      let any = false;
      sec.querySelectorAll('.node[data-i]').forEach(b => { const t = TOPICS[+b.dataset.i], on = !!t && gradeOf(t) === G; b.classList.toggle('sadeHid', !on); if (on) any = true; });
      sec.classList.toggle('kapali', !any);
      // Bölge başlığındaki sınıf aralığı ("1–4. Sınıf ·") kafa karıştırmasın: yalnızca bölge adı kalsın
      const r = REGIONS[+sec.id.slice(3)], h2 = sec.querySelector('h2'); if (r && h2) h2.textContent = `${r.emoji} ${r.name}`;
    });
    // Görünen bölgeleri tek bir esnek kapta topla: az konulu bölgeler daralır, yan yana dizilir
    const secs = [...view.querySelectorAll('section.region')];
    if (secs.length) {
      let box = view.querySelector('.bolgeler');
      if (!box) { box = document.createElement('div'); box.className = 'bolgeler'; secs[0].before(box); }
      secs.forEach(sec => { const n = sec.querySelectorAll('.node[data-i]:not(.sadeHid)').length; sec.style.setProperty('--n', Math.max(1, n)); sec.dataset.n = n; box.appendChild(sec); });
      paketle();
    }
    const gn = view.querySelector('.gradeNav');
    if (gn) {
      const h3 = gn.querySelector('h3'); if (h3) h3.textContent = T('📚 Sınıfa git');
      const first = view.querySelector('.bolgeler') || view.querySelector('section.region'); if (first) first.before(gn);
      const say = g => TOPICS.filter(t => gradeOf(t) === g).length;
      gn.querySelector('.gn').innerHTML = (window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(g => { const r = REGIONS[sinifBolge(g)] || {};
        return `<button data-g="${g}" class="${g === G ? 'on' : ''}" style="background:${r.bg || '#fff'}"><b>${r.emoji || '📘'}</b><span><strong>${T`${g}. Sınıf`}</strong><small>${T`${say(g)} konu`}</small></span></button>`; }).join('');
      gn.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        sndTap && sndTap(); S.grade = +b.dataset.g; S.gradeR = sinifBolge(S.grade); save(); home();
        setTimeout(() => { const s = view.querySelector('section.region:not(.kapali)'); if (s) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - (($('top') || {}).offsetHeight || 0) - 8, behavior: 'smooth' }); }, 60);
      });
    }

    // 5) Hesap kartı: ilk görevden önce gizli, sonra en alta
    const acc = $('hReg') && $('hReg').closest('.card');
    if (acc) { if (!ilkBitti()) acc.classList.add('sadeHid'); else { const mb = view.querySelector('.mapbtns'); if (mb) mb.before(acc); } }
  }

  // ---------------------------------------------------------------- sınıfa göre açık konular
  // Kimse en baştan başlamak zorunda kalmasın: seçilen sınıf ve altındaki bütün sınıfların konuları açıktır.
  // Açılan en yüksek sınıf hatırlanır (S.acikSinif); alt sınıfa bakmaya dönünce kilitler geri gelmez.
  const acikSinif = () => { const g = Math.max(+S.acikSinif || 0, +S.grade || 0); if (g && g !== S.acikSinif) S.acikSinif = g; return g; };
  const _unlocked = unlocked;
  unlocked = function (i) {
    if (_unlocked.apply(this, arguments)) return true;
    const t = TOPICS[i], A = acikSinif();
    return !!(t && A && gradeOf(t) <= A);
  };
  // Sınıfını hiç seçmemiş (eski ya da "atla" diyen) kullanıcıya bir kez sor
  function sinifSor() {
    if (S.grade || S.sinifSoruldu || !S.welcomed || !$('modal').classList.contains('hidden') || (typeof Q !== 'undefined' && Q) || !view.querySelector('.hello')) return;
    S.sinifSoruldu = 1; save();
    openModal(`<div class="head"><div class="big" aria-hidden="true">🎒</div><h2>${T('Kaçıncı sınıftasın?')}</h2>
      <p class="muted">${T('Sınıfına kadar olan bütün konuları senin için açalım. En baştan başlamak zorunda değilsin!')}</p></div>
      <div class="sinifSec" role="group" aria-label="${T('Sınıf seç')}">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}">${n}<small>${T('sınıf')}</small></button>`).join('')}</div>
      <button class="btn ghost" id="ssGec">${T('Şimdilik geç')}</button>`);
    document.querySelectorAll('.sinifSec button').forEach(b => b.onclick = () => {
      sndTap && sndTap(); S.grade = +b.dataset.g; S.gradeR = sinifBolge(S.grade); acikSinif(); save(); closeModal(); home();
      if (typeof floatText === 'function') floatText(T`🔓 ${S.grade}. sınıfa kadar bütün konular açıldı!`);
    });
    $('ssGec').onclick = () => closeModal();
  }

  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { sadele(); setTimeout(sinifSor, 1500); } catch (e) { console.warn('sade', e); } return r; };
  // Karşılama: ad ve hesap istemeden sınıf seçimiyle başla (eski karşılamanın yerine)
  welcome = karsila;
  if (view.querySelector('.hello')) sadele();
  if (!S.welcomed && view.querySelector('.hello')) karsila();
})();
