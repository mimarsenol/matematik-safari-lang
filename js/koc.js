'use strict';
/* =========================================================
   Safari Koçu — öğrenciyi yönlendiren, takip eden ve motive eden kişisel koç (Koç Bilge: kasketli, düdüklü koç figürü, SVG)
   - Tanışma: haftalık hedef (3 / 5 / 7 gün) seçilir.
   - Her gün 3 adımlık plan: ① tekrar (hatalar / çarpım tekrarı) ya da en zayıf konu, ② zayıf konuyu güçlendir / 2⭐'ı 3⭐ yap,
     ③ sınıfındaki sıradaki eksik konu (önce anlatım). Plan, sınıfa (S.grade) ve gerçek sonuçlara göre kurulur.
   - Süreci koç yürütür: her tur bitince sonuç ekranının üstünde koç konuşur (sonuca göre övgü / yol gösterme)
     ve tek düğmeyle sıradaki adıma geçirir; yıldızsız turda önce anlatımı, gerekiyorsa önceki konuyu önerir.
   - Takip: haftalık hedef (gün), haftalık soru sayısı ve doğruluk (geçen haftayla karşılaştırma), sınıf raporu
     (eksik · pekiştirilecek · güçlü konular). Pazartesi ilk açılışta geçen haftanın karnesi.
   - Ana sayfada koç kartı; "Koçum" ekranı. Veriler S.koc içinde (hesapla birlikte buluta gider).
   - Yalnızca Türkçe sayfada. (sosyal.js / tavsiye.js'ten sonra yüklenir)
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const KAD = 'Koç Bilge', GUN = 864e5, KE = '📣';
  // Koç figürü: aslan koç (uygulamanın aslanı) — kasketli, eşofmanlı, boynunda düdük, patisinde not panosu
  const KOC = `<svg class="kocSvg" viewBox="0 0 120 120" aria-label="Koç Bilge (aslan)" role="img">
    <circle cx="60" cy="60" r="58" fill="#e6efff"/>
    <path d="M14 120 Q16 94 40 88 L80 88 Q104 94 106 120 Z" fill="#1f4fa0"/>
    <path d="M24 98 Q27 110 26 120 M96 98 Q93 110 94 120" stroke="#fff" stroke-width="3.5" fill="none"/>
    <path d="M30 94 Q33 107 32 120 M90 94 Q87 107 88 120" stroke="#e8475a" stroke-width="2.5" fill="none"/>
    <path d="M60 104 V120" stroke="#cfd6e4" stroke-width="2"/>
    <circle cx="87.0" cy="52.0" r="10" fill="#e07f26"/><circle cx="84.3" cy="63.7" r="10" fill="#c9681f"/><circle cx="76.8" cy="73.1" r="10" fill="#e07f26"/><circle cx="66.0" cy="78.3" r="10" fill="#c9681f"/><circle cx="54.0" cy="78.3" r="10" fill="#e07f26"/><circle cx="43.2" cy="73.1" r="10" fill="#c9681f"/><circle cx="35.7" cy="63.7" r="10" fill="#e07f26"/><circle cx="33.0" cy="52.0" r="10" fill="#c9681f"/><circle cx="35.7" cy="40.3" r="10" fill="#e07f26"/><circle cx="43.2" cy="30.9" r="10" fill="#c9681f"/><circle cx="54.0" cy="25.7" r="10" fill="#e07f26"/><circle cx="66.0" cy="25.7" r="10" fill="#c9681f"/><circle cx="76.8" cy="30.9" r="10" fill="#e07f26"/><circle cx="84.3" cy="40.3" r="10" fill="#c9681f"/>
    <circle cx="60" cy="52" r="24" fill="#c9681f"/>
    <circle cx="42" cy="36" r="6.5" fill="#f6b45a"/><circle cx="78" cy="36" r="6.5" fill="#f6b45a"/><circle cx="42" cy="36" r="3" fill="#e89a4a"/><circle cx="78" cy="36" r="3" fill="#e89a4a"/>
    <circle cx="60" cy="54" r="21" fill="#f6b45a"/>
    <path d="M43 36 Q43 20 60 19 Q77 20 77 36 Z" fill="#e8475a"/>
    <path d="M43 36 Q60 31 92 38 Q88 43 77 41 Q60 39 43 41 Z" fill="#b8293a"/>
    <circle cx="60" cy="19.5" r="2.4" fill="#b8293a"/>
    <text x="60" y="33" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="10" fill="#fff">K</text>
    <path d="M47 46 q5 -3 9 0 M64 46 q5 -3 9 0" stroke="#7a3f12" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="51" r="3" fill="#2d2a32"/><circle cx="68" cy="51" r="3" fill="#2d2a32"/>
    <circle cx="53" cy="50" r="1" fill="#fff"/><circle cx="69" cy="50" r="1" fill="#fff"/>
    <ellipse cx="60" cy="63" rx="12" ry="9" fill="#fde7c3"/>
    <path d="M55 58 Q60 55 65 58 Q62 62 60 62 Q58 62 55 58 Z" fill="#5a2e12"/>
    <path d="M60 62 V65 M53 66 Q56.5 70 60 65 Q63.5 70 67 66" stroke="#5a2e12" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <circle cx="51" cy="63" r=".9" fill="#b07a4a"/><circle cx="53" cy="66" r=".9" fill="#b07a4a"/><circle cx="69" cy="63" r=".9" fill="#b07a4a"/><circle cx="67" cy="66" r=".9" fill="#b07a4a"/>
    <path d="M50 88 Q55 100 60 102 Q65 100 70 88" fill="none" stroke="#f5b13d" stroke-width="2"/>
    <rect x="53" y="100" width="14" height="8" rx="4" fill="#d9dee8" stroke="#6b7280" stroke-width="1.5"/><circle cx="56.5" cy="104" r="1.6" fill="#6b7280"/>
    <g transform="rotate(-8 92 102)"><rect x="80" y="88" width="26" height="31" rx="3" fill="#a8743f"/><rect x="83" y="94" width="20" height="22" fill="#fff"/><rect x="88" y="85" width="10" height="6" rx="2" fill="#9aa3b2"/>
    <path d="M86 100 l2 2 l3 -4 M93 100 h8 M86 107 l2 2 l3 -4 M93 107 h8 M86 113 h15" stroke="#2f6fe0" stroke-width="1.6" fill="none"/></g>
    <ellipse cx="84" cy="102" rx="6" ry="5" fill="#f6b45a"/><path d="M81 100 v3 M84 99.5 v3.5 M87 100 v3" stroke="#c9681f" stroke-width="1"/>
  </svg>`;
  window.KOC_SVG = KOC;   // Sınav Haftası ekranı da aynı koçu gösterir
  const K = () => { const k = S.koc = S.koc || {}; k.son = k.son || {}; k.gunler = k.gunler || []; return k; };
  const dkey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();   // app.js today() biçimi
  const bugun = () => dkey(new Date());
  const pazartesi = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const haftaGunleri = (bas) => Array.from({ length: 7 }, (_, i) => { const x = new Date(bas); x.setDate(x.getDate() + i); return dkey(x); });
  const gradeOf = t => GRADES[t.id] || parseInt(String((REGIONS[t.region] || {}).grade || '1'), 10) || 1;
  const ilkBitti = () => !!(S.zebra && S.zebra.done) || TOPICS.some(t => (S.stars[t.id] || 0) >= 1);
  const ad = () => (S.name || '').split(' ')[0] || 'Kaşif';
  const idx = id => TOPICS.findIndex(t => t.id === id);
  const pick1 = a => a[Math.floor(Math.random() * a.length)];

  // ------------------------------------------------ analiz
  function durumOf(t) {
    const st = S.stars[t.id] || 0, s = S.stats[t.id] || { c: 0, w: 0 }, n = s.c + s.w, acc = n ? s.c / n : null;
    const zayifNokta = Object.keys(S.weak || {}).filter(k => k.startsWith(t.id + ':')).length;
    const son = K().son[t.id] || 0;
    let d;
    if (!st && !n) d = 'eksik';
    else if (!st || (acc != null && n >= 6 && acc < .7) || zayifNokta >= 2) d = 'zayif';
    else if (st < 3 || zayifNokta || (son && Date.now() - son > 21 * GUN)) d = 'pekistir';
    else d = 'tamam';
    return { t, i: idx(t.id), st, n, acc, zayifNokta, d };
  }
  function analiz(g) {
    g = g || S.grade || 3;
    const L = TOPICS.filter(t => gradeOf(t) === g && t.id !== 'zebra').map(durumOf);
    const by = k => L.filter(x => x.d === k);
    const zayif = by('zayif').sort((a, b) => (a.acc ?? 1) - (b.acc ?? 1) || a.st - b.st);
    const pek = by('pekistir').sort((a, b) => a.st - b.st || (a.acc ?? 1) - (b.acc ?? 1));
    return { g, L, eksik: by('eksik'), zayif, pek, tamam: by('tamam') };
  }
  const tekrarSayisi = () => (window.carpimTekrarSayisi ? Math.min(8, window.carpimTekrarSayisi()) : 0) + Math.min(10, (S.mistakes || []).length);

  // ------------------------------------------------ günlük plan
  function plan(yenile) {
    const k = K();
    if (!yenile && k.plan && k.plan.date === bugun() && k.plan.g === (S.grade || 3)) return k.plan;
    const A = analiz(), adim = [], kullan = new Set();
    const ekle = (tip, x) => { if (adim.length >= 3 || (x && kullan.has(x.t.id))) return; if (x) kullan.add(x.t.id); adim.push({ tip, id: x ? x.t.id : null, ok: false }); };
    if (tekrarSayisi() > 0) ekle('tekrar');
    if (A.zayif[0]) ekle('guclendir', A.zayif[0]);
    if (A.eksik[0]) ekle('yeni', A.eksik[0]);
    for (const x of A.pek) ekle('pekistir', x);
    for (const x of A.zayif.slice(1)) ekle('guclendir', x);
    for (const x of A.eksik.slice(1)) ekle('yeni', x);
    if (adim.length < 3 && A.g < 8) { const B = analiz(A.g + 1); for (const x of B.eksik) ekle('yeni', x); }
    for (const x of A.tamam.sort(() => Math.random() - .5)) ekle('hiz', x);
    k.plan = { date: bugun(), g: S.grade || 3, adim, bitti: false };
    save(); return k.plan;
  }
  const ETIKET = { tekrar: ['🔁', 'Bugünkü tekrar', 'Hatalarını ve tekrar zamanı gelenleri çöz'], guclendir: ['💪', 'Güçlendir', 'Zorlandığın konuyu sağlamlaştıralım'],
    yeni: ['🧩', 'Yeni konu', 'Önce anlatım, sonra 10 soru'], pekistir: ['⭐', 'Pekiştir', 'Bir yıldız daha kap'], hiz: ['⚡', 'Hız turu', 'Bildiğin konuda rekor dene'] };
  function adimAd(a) {
    const [e, b] = ETIKET[a.tip], t = a.id && TOPICS[idx(a.id)];
    return t ? `${e} ${b}: ${t.emoji} ${esc(t.name)}` : `${e} ${b}`;
  }
  function adimBaslat(a) {
    sndTap && sndTap(); closeModal();
    const i = a.id ? idx(a.id) : -1;
    K().aktif = a.id || a.tip; save();
    if (a.tip === 'tekrar') return window.bugunkuTekrar ? window.bugunkuTekrar() : home();
    if (i < 0) return home();
    if (a.tip === 'yeni') return lesson(i, 0);
    if (a.tip === 'hiz') return startQuiz(i, 'speed');
    return startQuiz(i, 'practice');
  }
  const sonraki = p => (p || plan()).adim.find(a => !a.ok);

  // ------------------------------------------------ takip: gün, hafta
  function gunKaydet() { const k = K(), b = bugun(); if (!k.gunler.includes(b)) { k.gunler.push(b); k.gunler = k.gunler.slice(-60); } }
  function haftaOzet(bas) {
    const gunler = haftaGunleri(bas), H = S.hist || {};
    let q = 0, c = 0, x = 0; gunler.forEach(g => { const h = H[g]; if (h) { q += h.q || 0; c += h.c || 0; x += h.x || 0; } });
    const aktif = gunler.filter(g => K().gunler.includes(g) || (H[g] && H[g].q)).length;
    return { gunler, aktif, q, c, x, acc: q ? c / q : null };
  }
  const hedef = () => K().hedef || 4;
  const sonAktifGun = () => { const L = [...K().gunler, ...Object.keys(S.hist || {}).filter(g => (S.hist[g] || {}).q)].map(g => { const [y, m, d] = g.split('-').map(Number); return new Date(y, m - 1, d).getTime(); }); return L.length ? Math.max(...L) : 0; };

  // ------------------------------------------------ koçun sözleri
  function gununMesaji() {
    const k = K(), p = plan(), kalan = p.adim.filter(a => !a.ok).length, bu = haftaOzet(pazartesi());
    const gecen = sonAktifGun(), ara = gecen ? Math.floor((Date.now() - gecen) / GUN) : 0;
    if (!k.bugunSelam || k.bugunSelam !== bugun()) {
      if (ara >= 3) return `Seni özledim ${ad()}! ${ara} gün oldu. Hiç dert değil, bugün kısa ve kolay bir planla yeniden ısınalım 💛`;
    }
    if (!kalan) return pick1([`Bugünkü planı bitirdin ${ad()}! 🎉 Beynin şu an çok mutlu. İstersen bir adım daha ekleyebilirim.`, `Harika iş çıkardın! Bugünlük hedef tamam ✅ Yarın yeni planla buradayım.`]);
    const sr = typeof streakNow === 'function' ? streakNow() : 0;
    if (sr >= 3 && kalan === p.adim.length) return `🔥 ${sr} gündür buradasın, bu artık bir alışkanlık! Bugünün ${p.adim.length} adımı hazır.`;
    if (bu.aktif === hedef() - 1 && !K().gunler.includes(bugun())) return `Haftalık hedefine sadece 1 gün kaldı! Bugünkü planı yaparsan hedef tamam 🎯`;
    if (kalan < p.adim.length) return `Güzel gidiyorsun! ${p.adim.length - kalan}/${p.adim.length} adım tamam. Sıradaki adım seni bekliyor 👇`;
    return pick1([`Merhaba ${ad()}! Bugün senin için ${p.adim.length} adımlık bir plan hazırladım. Birlikte yapalım mı?`,
      `Hazır mısın ${ad()}? Bugünkü planda ${p.adim.length} kısa adım var. Hadi başlayalım! 🚀`,
      `Her gün biraz, her hafta çok! Bugünün planı hazır ${ad()} 💪`]);
  }

  // ------------------------------------------------ tanışma
  function tanis(sonra) {
    openModal(`<div class="head"><div class="kocBuyuk">${KOC}</div><h2>Merhaba ${esc(ad())}, ben ${KAD}!</h2>
      <p>${T('Senin matematik koçunum.')} Her gün sana <b>3 adımlık</b> bir plan hazırlayacağım: eksik konularını tamamlayacağız, zorlandığın yerleri güçlendireceğiz.</p>
      <p class="muted">Haftada kaç gün çalışmak istersin?</p></div>
      <div class="kocHedef">${[[3, '🌱', 'Rahat'], [5, '🌳', 'Düzenli'], [7, '🏆', 'Şampiyon']].map(([n, e, b]) => `<button data-h="${n}"><b>${e}</b>${n} gün<small>${b}</small></button>`).join('')}</div>
      <p class="muted" style="font-size:14px;text-align:center">Sınıfın: <b>${S.grade || 3}. sınıf</b> · haritadaki "Sınıfa git" ile değiştirebilirsin.</p>`);
    $('sheet').querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
      const k = K(); k.hedef = +b.dataset.h; k.tanisti = Date.now(); save(); sndOk && sndOk();
      closeModal(); floatText && floatText(`${KE} Anlaştık: haftada ${k.hedef} gün!`); (sonra || kocEkrani)();
    });
  }

  // ------------------------------------------------ ana sayfa kartı
  function kart() {
    if (view.querySelector('.kocK')) return;
    const ref = view.querySelector('.goNext') || view.querySelector('.hello'); if (!ref) return;
    // İlk görevden önce de koç karşılar ve süreci başlatır
    if (!ilkBitti()) {
      const ilkMi = /İlk/.test(($('gNext') || {}).textContent || '');
      const el0 = document.createElement('div'); el0.className = 'kocK';
      el0.innerHTML = `<div class="kocUst"><div class="kocA">${KOC}</div><div class="kocB"><b>${KAD}</b><span>Merhaba${S.name && !S.nameAuto ? ' ' + esc(ad()) : ''}! ${T('Ben senin matematik koçunum.')} Bu yolculuğu birlikte yürüyeceğiz. ${ilkMi ? 'İlk görevinle başlayalım' : 'Kaldığın yerden devam edelim'} 💪</span></div></div>
        <div class="kocBt"><button class="kocGo" data-k="ilk">▶ ${ilkMi ? 'İlk görevime başla' : 'Devam edelim'}</button></div>`;
      ref.before(el0);
      el0.querySelector('[data-k]').onclick = () => { typeof sndTap === 'function' && sndTap(); const g = $('gNext'); g ? g.click() : home(); };
      return;
    }
    const k = K(), p = plan(), bu = haftaOzet(pazartesi());
    // tekrar adımı ayrı bir ekranda yapılır (çarpım tekrarı vb.): oradan dönünce ya da yapılacak tekrar kalmayınca tamam say
    const ta = p.adim.find(a => a.tip === 'tekrar' && !a.ok);
    if (ta && (k.aktif === 'tekrar' || tekrarSayisi() === 0)) { ta.ok = true; k.aktif = null; gunKaydet(); save(); }
    const s = sonraki(p);
    const el = document.createElement('div'); el.className = 'kocK';
    el.innerHTML = `<div class="kocUst"><div class="kocA">${KOC}</div><div class="kocB"><b>${KAD}</b><span>${k.tanisti ? esc(gununMesaji()) : 'Merhaba! ' + T('Ben senin matematik koçunum.') + ' Seninle tanışmak istiyorum 👋'}</span></div></div>
      ${k.tanisti ? `<div class="kocP">${p.adim.map(a => `<i class="${a.ok ? 'ok' : ''}">${a.ok ? '✓' : ETIKET[a.tip][0]}</i>`).join('')}<span>Bugünün planı ${p.adim.filter(a => a.ok).length}/${p.adim.length} · Bu hafta ${bu.aktif}/${hedef()} gün</span></div>` : ''}
      <div class="kocBt">${!k.tanisti ? `<button class="kocGo" data-k="tanis">👋 Tanışalım</button>` : s ? `<button class="kocGo" data-k="go">▶ ${adimAd(s)}</button>` : `<button class="kocGo" data-k="ekran">🎉 Plan tamam · raporuma bak</button>`}
      ${k.tanisti ? `<button class="kocEk" data-k="ekran">📋 Koçum</button>` : ''}</div>`;
    ref.before(el);
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sndTap && sndTap(); const x = b.dataset.k; if (x === 'tanis') tanis(); else if (x === 'go') adimBaslat(sonraki()); else kocEkrani(); });
    // haftalık karne (Pazartesi ilk açılış)
    const hid = dkey(pazartesi());
    if (k.tanisti && k.karne !== hid) {
      const once = new Date(pazartesi()); once.setDate(once.getDate() - 7); const G = haftaOzet(once);
      k.karne = hid; save();
      if (G.q || G.aktif) setTimeout(() => { if ($('modal').classList.contains('hidden') && !Q) karne(G); }, 1200);
    }
    k.bugunSelam = bugun(); save();
  }
  function karne(G) {
    const ok = G.aktif >= hedef();
    openModal(`<div class="head"><div class="kocBuyuk">${KOC}</div><h2>📒 Geçen haftanın karnesi</h2>
      <div class="kocKarne"><div><b>${G.aktif}/${hedef()}</b>gün</div><div><b>${G.q}</b>soru</div><div><b>${G.acc == null ? '–' : '%' + Math.round(G.acc * 100)}</b>doğruluk</div></div>
      <p>${ok ? `Hedefini tutturdun ${esc(ad())}! 🏆 Seninle gurur duyuyorum. Bu hafta da aynı tempoyla devam!` : G.aktif ? `${G.aktif} gün çalıştın, bu da bir başarı 👏 Bu hafta hedefin ${hedef()} gün, birlikte başarırız!` : 'Yeni hafta yeni başlangıç! Bu hafta birlikte hedefini tutturalım 💪'}</p></div>
      <button class="btn" id="kKa">▶ Bu haftaya başla</button>`);
    $('kKa').onclick = () => { closeModal(); kocEkrani(); };
  }

  // ------------------------------------------------ Koçum ekranı
  function kocEkrani() {
    stopTimer && stopTimer(); Q = null; closeModal();
    const k = K(); if (!k.tanisti) return tanis();
    const p = plan(), A = analiz(), bas = pazartesi(), bu = haftaOzet(bas), once = new Date(bas); once.setDate(once.getDate() - 7); const G = haftaOzet(once);
    const GA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const satir = (x, tip) => `<button class="kocS" data-i="${x.i}" data-tip="${tip}"><b>${x.t.emoji}</b><span>${esc(x.t.name)}<small>${'⭐'.repeat(x.st)}${'☆'.repeat(3 - x.st)}${x.acc != null && x.n >= 3 ? ` · doğruluk %${Math.round(x.acc * 100)}` : ''}</small></span><em>▶</em></button>`;
    const fark = bu.acc != null && G.acc != null ? Math.round((bu.acc - G.acc) * 100) : null;
    view.innerHTML = `<div class="kocK" style="margin-top:0"><div class="kocUst"><div class="kocA">${KOC}</div><div class="kocB"><b>${KAD}</b><span>${esc(gununMesaji())}</span></div></div></div>
      <div class="card"><h3 class="kocH">📅 Bugünün planı</h3>
        ${p.adim.map((a, j) => `<div class="kocAdim ${a.ok ? 'ok' : ''}"><i>${a.ok ? '✓' : j + 1}</i><span>${adimAd(a)}<small>${ETIKET[a.tip][2]}</small></span>${a.ok ? '<em>Tamam</em>' : `<button data-a="${j}">Başla ▶</button>`}</div>`).join('')}
        ${p.adim.every(a => a.ok) ? `<button class="btn green" id="kEk">➕ Bir adım daha ver</button>` : ''}</div>
      <div class="card"><h3 class="kocH">🎯 Haftalık hedef: ${bu.aktif}/${hedef()} gün</h3>
        <div class="kocHafta">${bu.gunler.map((g, j) => `<div class="${K().gunler.includes(g) || (S.hist && S.hist[g] && S.hist[g].q) ? 'on' : ''} ${g === bugun() ? 'bu' : ''}"><b>${K().gunler.includes(g) || (S.hist && S.hist[g] && S.hist[g].q) ? '🔥' : '·'}</b>${GA[j]}</div>`).join('')}</div>
        <div class="kocBar"><i style="width:${Math.min(100, bu.aktif / hedef() * 100)}%"></i></div>
        <p class="muted" style="margin:6px 0 0">Bu hafta <b>${bu.q}</b> soru${bu.acc != null ? ` · doğruluk <b>%${Math.round(bu.acc * 100)}</b>` : ''}${fark != null && fark ? ` · geçen haftaya göre <b style="color:${fark > 0 ? '#2f9e55' : '#e8475a'}">${fark > 0 ? '+' : ''}${fark}</b> puan ${fark > 0 ? '📈' : ''}` : ''}</p>
        <button class="kocLink" id="kH">Hedefi değiştir</button></div>
      <div class="card"><h3 class="kocH">📊 ${A.g}. sınıf raporun · ${A.tamam.length}/${A.L.length} konu tamam</h3>
        <div class="kocBar"><i style="width:${A.L.length ? (A.tamam.length + A.pek.length * .6 + A.zayif.length * .3) / A.L.length * 100 : 0}%"></i></div>
        ${A.eksik.length ? `<h4>🧩 Eksik konuların (${A.eksik.length})</h4><p class="muted kocNot">Bunlara henüz hiç başlamadın. Sırayla gideceğiz.</p>${A.eksik.slice(0, 6).map(x => satir(x, 'yeni')).join('')}${A.eksik.length > 6 ? `<p class="muted kocNot">+${A.eksik.length - 6} konu daha</p>` : ''}` : ''}
        ${A.zayif.length ? `<h4>💪 Güçlendirmemiz gerekenler</h4><p class="muted kocNot">Burada zorlandın. Birkaç tur daha yaparsak sağlamlaşır.</p>${A.zayif.map(x => satir(x, 'guclendir')).join('')}` : ''}
        ${A.pek.length ? `<h4>⭐ Pekiştirilecekler</h4><p class="muted kocNot">Konuyu biliyorsun; 3 yıldız ya da biraz tekrar kaldı.</p>${A.pek.slice(0, 6).map(x => satir(x, 'pekistir')).join('')}` : ''}
        ${A.tamam.length ? `<h4>🌟 Güçlü yanların</h4><div class="kocGuclu">${A.tamam.map(x => `<span>${x.t.emoji} ${esc(x.t.name)}</span>`).join('')}</div>` : ''}
        ${!A.eksik.length && !A.zayif.length && !A.pek.length ? `<p>🏆 ${A.g}. sınıfın bütün konularını tamamladın! ${A.g < 8 ? `Hazırsan ${A.g + 1}. sınıfa geçebiliriz.` : T('Sen bir matematik şampiyonusun!')}</p>` : ''}
      </div>
      <button class="btn ghost" id="kHome">🗺️ Haritaya dön</button>`;
    window.scrollTo(0, 0);
    view.querySelectorAll('[data-a]').forEach(b => b.onclick = () => adimBaslat(p.adim[+b.dataset.a]));
    view.querySelectorAll('.kocS').forEach(b => b.onclick = () => { const t = TOPICS[+b.dataset.i]; adimBaslat({ tip: b.dataset.tip, id: t.id }); });
    if ($('kEk')) $('kEk').onclick = () => { const ex = plan(true); const yeni = ex.adim.find(a => !p.adim.some(b => b.id === a.id && b.tip === a.tip)) || ex.adim[0];
      K().plan = { ...p, adim: [...p.adim, { ...yeni, ok: false }] }; save(); kocEkrani(); };
    $('kH').onclick = () => tanis();
    $('kHome').onclick = () => home();
  }

  // ------------------------------------------------ süreci koç yürütür: tur sonu
  let onceAcc = null;
  const _start = startQuiz;
  startQuiz = function (i, mode) { try { const t = TOPICS[i]; const s = t && S.stats[t.id]; onceAcc = s && s.c + s.w >= 5 ? s.c / (s.c + s.w) : null; } catch (e) { onceAcc = null; } return _start.apply(this, arguments); };
  const _finish = finish;
  finish = function () {
    const q = Q ? { ti: Q.ti, mode: Q.mode, pts: Q.pts, total: Q.total, correct: Q.correct } : null;
    const r = _finish.apply(this, arguments);
    try { if (q) turSonu(q); } catch (e) { console.warn('koc', e); }
    return r;
  };
  function turSonu(q) {
    const k = K(); gunKaydet();
    const t = q.ti >= 0 ? TOPICS[q.ti] : null;
    if (t) k.son[t.id] = Date.now();
    const p = plan(), oncekiBitti = p.adim.every(a => a.ok);
    const speed = q.mode === 'speed', ratio = q.total && isFinite(q.total) ? q.pts / q.total : 0;
    // yıldızı uygulamanın kendi sonuç ekranından oku (yıldız kuralı başka modüllerce değiştirilebiliyor)
    const yEl = view.querySelector('.res .stars');
    const stars = speed ? null : yEl ? (yEl.textContent.match(/⭐/g) || []).length : ratio >= .95 ? 3 : ratio >= .8 ? 2 : ratio >= .6 ? 1 : 0;
    const acc = q.total && isFinite(q.total) ? q.correct / q.total : null;
    // plan adımı: yıldızsız biten tur adımı kapatmaz (koç önce anlatıma yönlendirir, adım açık kalır)
    let eslesti = null;
    if (stars !== 0) for (const a of p.adim) if (!a.ok && ((t && a.id === t.id) || (!t && a.tip === 'tekrar'))) { a.ok = true; eslesti = a; break; }
    k.aktif = null; save();
    if (!k.tanisti || !ilkBitti()) return;
    let soz, ek = '';
    if (speed) soz = pick1(['Hızlandıkça beynin otomatiğe geçiyor ⚡ Süper!', 'Hız turu tamam! Bildiğin konuyu böyle tekrar etmek çok iyi.']);
    else if (stars === 0) {
      soz = `Bu konu biraz zorladı, bu çok normal ${esc(ad())} 🤗 Önce ${t ? esc(t.animal) : 'rehberin'} ile mantığına bakalım, sonra birlikte tekrar deneriz.`;
      if (t) { ek = `<button class="kocGo" data-k="ders">📖 Önce anlatıma bakalım</button>`;
        const on = TOPICS[q.ti - 1]; if (on && gradeOf(on) <= gradeOf(t) && (S.stars[on.id] || 0) < 2) ek += `<button class="kocEk" data-k="onceki">↩️ Önce: ${on.emoji} ${esc(on.name)}</button>`; }
    } else if (stars === 1) soz = 'Konuyu kaptın! 👏 Bir tur daha yaparsak iyice sağlamlaşır.';
    else if (stars === 2) soz = pick1(['Çok iyi! 3 yıldıza çok az kaldı ⭐⭐', 'Süper gidiyorsun! Biraz daha pratikle bu konu tamamen senin.']);
    else if (stars === 3) soz = pick1([`Kusursuz ${esc(ad())}! 🏆 Bu konuyu fethettin.`, 'Mükemmel! Bu konuda artık ustasın 🌟']);
    else soz = 'Tekrar yapmak en akıllıca iş! 🔁';
    if (onceAcc != null && acc != null && acc - onceAcc >= .15 && !speed) soz += ` Üstelik bu konuda eskiye göre çok daha iyisin 📈`;
    const s = sonraki(p), yeniBitti = !oncekiBitti && p.adim.every(a => a.ok);
    if (yeniBitti) { soz += ` <b>Bugünkü planın tamam! 🎉</b>`; sndWin && sndWin(); confetti && confetti(['📣', '🎉', '⭐']); }
    const bu = haftaOzet(pazartesi());
    if (yeniBitti && bu.aktif >= hedef() && k.hedefTebrik !== dkey(pazartesi())) { k.hedefTebrik = dkey(pazartesi()); save(); soz += ` Haftalık hedefini de tutturdun 🏆`; }
    let go = '';
    if (stars === 0 && t) go = ek;
    else if (stars === 1 && t && !eslesti) go = `<button class="kocGo" data-k="tekrar">🔁 Bir tur daha</button>`;
    if (s) go += `<button class="${go ? 'kocEk' : 'kocGo'}" data-k="sonraki">▶ Sıradaki: ${adimAd(s)}</button>`;
    else go += `<button class="${go ? 'kocEk' : 'kocGo'}" data-k="ekran">📋 Koçum: raporuma bak</button>`;
    const el = document.createElement('div'); el.className = 'kocK kocSon';
    el.innerHTML = `<div class="kocUst"><div class="kocA">${KOC}</div><div class="kocB"><b>${KAD}</b><span>${soz}</span></div></div>
      <div class="kocP">${p.adim.map(a => `<i class="${a.ok ? 'ok' : ''}">${a.ok ? '✓' : ETIKET[a.tip][0]}</i>`).join('')}<span>Bugünün planı ${p.adim.filter(a => a.ok).length}/${p.adim.length}</span></div>
      <div class="kocBt">${go}</div>`;
    view.prepend(el);
    view.querySelectorAll('button').forEach(b => { if (b.id === 'rN' || /^Sıradaki konu/.test(b.textContent.trim())) b.hidden = true; });   // yönlendirmeyi koç yapar
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const x = b.dataset.k;
      if (x === 'ders') { sndTap && sndTap(); return lesson(q.ti, 0); }
      if (x === 'onceki') return adimBaslat({ tip: 'guclendir', id: TOPICS[q.ti - 1].id });
      if (x === 'tekrar') return adimBaslat({ tip: 'guclendir', id: t.id });
      if (x === 'sonraki') return adimBaslat(sonraki());
      kocEkrani();
    });
  }

  // ------------------------------------------------ ana sayfaya bağla
  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { kart(); } catch (e) { console.warn('koc', e); } return r; };
  window.kocEkrani = kocEkrani;
  window.__koc = { plan, analiz, haftaOzet, turSonu, tanis, karne, pazartesi };

  const css = document.createElement('style');
  css.textContent = `
  .kocK{background:linear-gradient(135deg,#eaf4ff,#f3ecff);border:3px solid #9ec5ff;border-radius:22px;padding:12px;margin:10px 0}
  .kocUst{display:flex;gap:10px;align-items:flex-start}
  .kocA{width:84px;flex:none;animation:kocZ 2.4s ease-in-out infinite;transform-origin:50% 90%}
  .kocA .kocSvg,.kocBuyuk .kocSvg{display:block;width:100%;height:auto}
  .kocBuyuk{width:140px;margin:0 auto;animation:kocZ 2.4s ease-in-out infinite;transform-origin:50% 90%}
  @keyframes kocZ{50%{transform:translateY(-4px) rotate(-4deg)}}
  .kocB{flex:1;background:#fff;border-radius:16px;padding:8px 12px;position:relative;font-size:16px;line-height:1.4;box-shadow:0 2px 0 rgba(0,0,0,.06)}
  .kocB:before{content:'';position:absolute;left:-8px;top:16px;border:8px solid transparent;border-right-color:#fff;border-left:0}
  .kocB b:first-child{display:block;font-size:13px;color:#5b6bd6}
  .kocP{display:flex;align-items:center;gap:5px;margin:8px 0 2px;flex-wrap:wrap}
  .kocP i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#fff;border:2px solid #c9d8f5;font-style:normal;font-size:15px}
  .kocP i.ok{background:#2f9e55;border-color:#2f9e55;color:#fff;font-weight:900}
  .kocP span{font-size:13.5px;font-weight:800;color:#5a5566;margin-left:4px}
  .kocBt{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  .kocGo,.kocEk{flex:1 1 200px;border:0;border-radius:16px;padding:11px 12px;font:inherit;font-weight:900;font-size:16px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.15)}
  .kocGo{background:#3d6bff;color:#fff}.kocEk{background:#fff;color:#3d4a8a;flex:0 1 auto}
  .kocGo:active,.kocEk:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.15)}
  .kocHedef{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
  .kocHedef button{border:2px solid var(--line);background:#fff;border-radius:16px;padding:10px 4px;font:inherit;font-weight:900;font-size:17px;cursor:pointer;display:flex;flex-direction:column;align-items:center}
  .kocHedef button b{font-size:32px}.kocHedef button small{font-weight:700;opacity:.7;font-size:13px}
  .kocH{margin:0 0 8px;font-size:18px}
  .kocAdim{display:flex;align-items:center;gap:10px;padding:8px;border-radius:14px;border:2px solid var(--line);margin:6px 0;background:#fff}
  .kocAdim i{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#eef3ff;font-style:normal;font-weight:900;flex:none}
  .kocAdim.ok{opacity:.75}.kocAdim.ok i{background:#2f9e55;color:#fff}
  .kocAdim span{flex:1;font-weight:800;display:flex;flex-direction:column}.kocAdim small{font-weight:600;opacity:.7;font-size:13px}
  .kocAdim button{border:0;background:#3d6bff;color:#fff;border-radius:12px;padding:8px 12px;font:inherit;font-weight:900;cursor:pointer}
  .kocAdim em{font-style:normal;color:#2f9e55;font-weight:900}
  .kocHafta{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px;font-weight:800}
  .kocHafta div{background:#f4f2f7;border-radius:10px;padding:4px 0}.kocHafta div b{display:block;font-size:20px}
  .kocHafta div.on{background:#fff1dc}.kocHafta div.bu{outline:2px solid #3d6bff}
  .kocBar{height:12px;background:#eee;border-radius:8px;overflow:hidden;margin-top:8px}.kocBar i{display:block;height:100%;background:linear-gradient(90deg,#57c26b,#2f9e55);border-radius:8px}
  .kocLink{background:none;border:0;color:#3d6bff;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer;padding:6px 0 0}
  .card h4{margin:14px 0 2px}.kocNot{margin:0 0 4px;font-size:14px}
  .kocS{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:2px solid var(--line);background:#fff;border-radius:14px;padding:7px 10px;margin:4px 0;font:inherit;cursor:pointer}
  .kocS b{font-size:26px}.kocS span{flex:1;font-weight:800;display:flex;flex-direction:column}.kocS small{font-weight:600;opacity:.7;font-size:12.5px}.kocS em{font-style:normal;color:#3d6bff}
  .kocGuclu{display:flex;flex-wrap:wrap;gap:6px}.kocGuclu span{background:#e9f8e4;border-radius:12px;padding:4px 8px;font-weight:700;font-size:14px}
  .kocKarne{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.kocKarne div{background:#f4f2f7;border-radius:14px;padding:8px;font-size:13px}.kocKarne b{display:block;font-size:24px}`;
  document.head.appendChild(css);

  if (view.querySelector('.hello')) home();
})();
