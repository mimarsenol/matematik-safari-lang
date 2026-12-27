'use strict';
/* =========================================================
   Safarix yabancı dil dersleri: matematiğin uygulamasına İngilizce içeriği takar; Almanca da bu dosyayı kullanır.
   Dile özgü her şey pakettedir: M.dil (motor.js) ve I.PAKET (almanca.js: bölgeler, ek sorular, duyuru). Paket yoksa ders İngilizcedir.
   boot.js bu dosyayı ortaokul.js'ten hemen sonra, oyunlar/bahçe/koç/sade… modüllerinden önce yükler. Yaptıkları:
   1) TOPICS / REGIONS / GRADES yerine 64 ünite geçer. Hayvanlar (emoji + ad) matematiğin kendi konu listesinden alınır.
   2) Her ünitenin dersi (tahta kartları) ve soru üreticisi; İngilizce kısımlar İngilizce sesle okunur.
   3) Konu penceresine 6 beceri turu (dinle, konuş, oku, yaz…) ve kazanım listesi eklenir.
   4) Çarpım Tablosu'nun yerine Kelimelerim (aralıklı tekrar), Oyun Parkı'na İngilizce sorular bağlanır.
   ========================================================= */
(function () {
  const I = window.ING; if (!I || !window.DERS) return;
  const { motor: M, kayit: KY, ses, resim, beceri: B, U, HAZ = [] } = I, L_ = M.dil, P_ = I.PAKET || {}, ON = DERS.id;   // ON: konu ve kayıt öneki (ing, alm)
  const ILK = Math.min(...U.map(u => u.sinif)), SON = 8;
  const K = () => { if (!S[ON] || typeof S[ON] !== 'object') S[ON] = KY.BOS(); const k = S[ON]; k.bit = k.bit || {}; k.kart = k.kart || {}; return k; };
  const bugun = () => KY.gunNo();
  const en = (s, kisi) => `<span lang="${L_.kod}"${kisi ? ` data-kisi="${kisi}"` : ''}>${esc(s)}</span>`;
  const duyD = (m, oto) => `<span class="ingS"><button type="button" class="ingB" data-en="${esc(m)}"${oto ? ' data-oto' : ''} aria-label="Dinle">🔊</button><button type="button" class="ingB kc" data-en="${esc(m)}" data-yavas aria-label="Yavaş dinle">🐢</button></span>${ses.sesVar() ? '' : `<br>${en(m)}`}`;
  const buyukR = r => `<div class="ingR">${resim(r)}</div>`;
  const kisaMi = L => L.every(s => /^\P{L}{1,12}$/u.test(s) || /^(svg|renk|bayrak):/.test(s));   // seçenekler resim mi?
  const uniteBul = id => U.find(u => ON + u.id.replace('.', '') === id);
  const sinifU = g => U.filter(u => u.sinif === g);
  const artikel = w => { const a = L_.cogul && /^(der|die|das) /.exec(w.en); return a ? ` class="art-${a[1]}"` : ''; };   // artikel renkleri: der mavi, die kırmızı, das yeşil
  I.K = K; I.uniteBul = uniteBul;

  // Matematikte puanla açılan bölümler (Oyun Parkı, Gelişimim, Kupa…) İngilizcede baştan açıktır
  DEF.sv = { basla: 1, acik: 3, gordu: 3 }; if (!S.sv || S.sv.basla == null) S.sv = { ...DEF.sv };
  if (S.grade && S.grade < ILK) S.grade = ILK;

  // ---------------------------------------------------------------- 1) bölgeler ve konular
  // Bölge simgeleri matematikle aynıdır: sade.js ve safari.js sınıfın bölgesini simgesinden bulur
  const BOLGE = P_.BOLGE || [
    { name: 'Merhaba Çayırı', grade: '1–2', emoji: '🌼', sub: 'Selamlaşma, aile, okul, ilk kelimeler', bg: '#fff1c9' },
    { name: 'Renkli Bahçe', grade: '1–2', emoji: '🌷', sub: 'Renkler, oyunlar, hayvanlar, yiyecekler', bg: '#f1e6fb' },
    { name: 'Kelime Ormanı', grade: '3–5', emoji: '🌳', sub: 'Okul, aile, duygular, günlük yaşam', bg: '#dff3d6' },
    { name: 'Sohbet Köyü', grade: '3–5', emoji: '🏡', sub: 'Şehir, doğa, yiyecekler, etkinlikler', bg: '#fdf1dc' },
    { name: 'Cümle Dağı', grade: '6', emoji: '🏔️', sub: 'Okul yaşamı, aile, çevre', bg: '#e4ecf8' },
    { name: 'Hikâye Kıyısı', grade: '6', emoji: '🌊', sub: 'Şehir, evren, doğa, gelecek', bg: '#d9f1f6' },
    { name: 'Macera Adası', grade: '7', emoji: '🏝️', sub: 'Görünüş, spor, yaşam öyküleri, hayvanlar', bg: '#e2f5ea' },
    { name: 'Yolculuk Koyu', grade: '7', emoji: '🌅', sub: 'Kutlamalar, hayaller, çevre, gezegenler', bg: '#fbe8cf' },
    { name: 'İngilizce Zirvesi', grade: '8', emoji: '🌋', sub: 'Arkadaşlık, gençlik, mutfak, iletişim', bg: '#f6e1e6' },
    { name: 'Usta Kampı', grade: '8', emoji: '🏕️', sub: 'Macera, turizm, ev işleri, bilim', bg: '#e8f0e0' }
  ];
  const bolgeNo = u => { const b = u.sinif <= 2 ? 0 : u.sinif <= 5 ? 2 : (u.sinif - 4) * 2; return b - (P_.BOLGE ? 2 : 0) + (u.no > Math.ceil(sinifU(u.sinif).length / 2) ? 1 : 0); };
  // Hayvanlar doğrudan matematiğin konularından: önce aynı sınıfın rehberleri, yetmezse boşta kalanlar
  const havuz = TOPICS.map(t => ({ e: t.emoji, a: t.animal, g: GRADES[t.id] || 0 })), rehber = {};
  for (let g = 1; g <= 8; g++) sinifU(g).forEach(u => { const i = havuz.findIndex(h => h.g === g); if (i >= 0) rehber[u.id] = havuz.splice(i, 1)[0]; });
  U.forEach(u => { if (!rehber[u.id]) { const ad = sinifU(u.sinif).map(x => (rehber[x.id] || {}).e), i = havuz.findIndex(h => !ad.includes(h.e)); rehber[u.id] = havuz.splice(Math.max(0, i), 1)[0]; } });

  // ---------------------------------------------------------------- 2) ders kartları
  const tr = L => `<details class="nosay ingTr"><summary>💡 Türkçesi</summary><div>${L.map(esc).join('<br>')}</div></details>`;
  const satir = (m, r, kisi, ad) => `<div class="ingK" role="button" tabindex="0" data-en="${esc(m)}"${kisi ? ` data-kisi="${kisi}"` : ''}>${r ? `<span class="nosay">${resim(r)}</span> ` : ''}${ad ? `<b class="nosay">${esc(ad)}: </b>` : ''}${en(m, kisi)}</div>`;
  // Dil bilgisi örneğinde *vurgu* kalın yazılır; seslendirilen metinde yıldız kalmaz
  const ornekSatir = a => { const d = a.replace(/\*/g, ''); return satir(d).replace(en(d), () => `<span lang="${L_.kod}">${esc(a).replace(/\*(.+?)\*/g, '<b>$1</b>')}</span>`); };
  const parca = (L, n) => { const k = Math.ceil(L.length / n), b = Math.ceil(L.length / k); return Array.from({ length: k }, (_, i) => L.slice(i * b, i * b + b)); };
  function dersKur(u) {
    const A = [], n = u.sinif <= 2 ? 3 : 4, W = parca(u.k, n), P = parca(u.p, 2);
    W.forEach((L, i) => A.push([`Yeni kelimeler ${i + 1}`, `Dinle, bak ve sen de söyle.<div class="ingKs">${L.map(w => satir(w.en, w.resim)).join('')}</div>${tr(L.map(w => `${w.en} = ${w.tr}`))}`]));
    P.forEach((L, i) => A.push([P.length > 1 ? `Soru ve cevap ${i + 1}` : 'Soru ve cevap', `${i ? 'Soruyu duy, cevabı tekrar et.' : 'Biri sorar, öteki cevap verir. Cevabı sen de söyle.'}${L.map(p => `<div class="ex">${satir(p.soru, p.resim)}${satir(p.cevap, '', 1)}</div>`).join('')}${tr(L.map(p => p.tr))}`]));
    if (u.ses.length) A.push(['Kulağını eğit', `Bu kelimeler birbirine benzer. Farkı duyabiliyor musun?<div class="ex">${u.ses.map(c => `<div class="ingKs">${c.map(x => satir(x.w, x.r)).join('')}</div>`).join('')}</div>`]);
    const kim = [...new Set(u.din.s.map(c => c.kim))];
    A.push([`🎧 ${u.din.ad}`, `Şimdi bir konuşma dinleyelim.<div class="ex">${u.din.s.map(c => satir(c.en, '', kim.indexOf(c.kim) % 3, c.kim)).join('')}</div>`]);
    A.push([`📖 ${u.oku.ad}`, `Birlikte okuyalım.<div class="ex">${u.oku.s.map(s => satir(s, '')).join('')}</div>`]);
    u.not.forEach(n => A.push([`🧩 ${n.ad}`, `${zengin(n.metin)}<div class="ex">${n.ornek.map(x => { const [a, t] = x.split('~'); return ornekSatir(a.trim()) + (t ? `<small class="nosay">${esc(t.trim())}</small>` : ''); }).join('')}</div>`]));
    A.push(['Sıra sende: konuş!', `Hayvan rehberin söyler, sen cevap verirsin.${parca(u.kon, u.kon.length)[0].slice(0, 3).map(c => `<div class="ex">${satir(c.soz, c.resim)}${satir(c.cevap, '', 1)}</div>`).join('')}<div class="tip">🏡 Evde dene: ${gorevHtml(u.gor)}</div>`]);
    return A;
  }
  // Küçük adımlı ders (Almanca): tahtada yalnız sıradaki adım anlatılır, Türkçesi ve okunuşu baştan görünür. Ünite bitince dersin tamamı açılır
  const notKart = n => [`🧩 ${n.ad}`, `${zengin(n.metin)}<div class="ex">${n.ornek.map(x => { const [a, t] = x.split('~'); return ornekSatir(a.trim()) + (t ? `<small class="nosay">${esc(t.trim())}</small>` : ''); }).join('')}</div>`];
  const sozKart = (L, ad) => parca(L, 6).map(x => [ad, `İçinde bu sözler geçecek. Dokun, dinle.<div class="ingKs">${x.map(w => `<div>${satir(w.en)}<small class="ingOk nosay">${esc(w.tr)}</small></div>`).join('')}</div>`]);
  function adimDersi(u, s) {
    const T = dersKur(u), A = [], bas = `Küçük adım ${s + 1}/${P_.ADIM}`, bul = e => T.find(k => k[0].startsWith(e)), kel = L => `<div class="ingKs">${L.map(w => `<div>${satir(w.en, w.resim)}<small class="ingOk nosay">${esc(w.tr)}${w.oku ? ` · 🗣️ ${esc(w.oku)}` : ''}</small></div>`).join('')}</div>`;
    if (s < 3) {
      const L = P_.bolum(u);
      if (s) A.push(['Önce hatırlayalım', `Geçen adımın sözleri. Dokun, dinle.${kel(L[s - 1])}`]);
      A.push([`${bas} · Yeni kelimeler`, `Bu adımda ${L[s].length} yeni söz var. Dinle, bak ve sen de söyle.${kel(L[s])}`]);
      if (s === 2) A.push(...(u.ses.length ? [bul('Kulağını')] : []), ...P_.kartlar(u, 8).map(notKart));
    } else if (s < 5) {
      const P = s === 3 ? u.sira.slice(0, 3) : u.sira.slice(3);
      P.forEach((x, i) => { A.push(...x.not.map(notKart), [`${bas} · Cümle ${i + 1}/3`, `Biri sorar, öteki cevap verir. Cevabı sen de söyle.<div class="ex">${satir(x.p.soru, x.p.resim)}${satir(x.p.cevap, '', 1)}<small class="nosay">${esc(x.p.tr)}</small></div>`]); });
      if (s === 4) A.push(...u.sonNot.map(notKart), ...P_.kartlar(u, 9).map(notKart));
    } else A.push(...sozKart(u.soz.D, `${bas} · 🎧 Önce yeni sözler`), bul('🎧'), ...sozKart(u.soz.O, `${bas} · 📖 Önce yeni sözler`), bul('📖'), bul('Sıra sende'));
    return A;
  }
  // Başlayan adım tur bitene dek değişmez (kartlar soru soru işlenir): S.adim = { ünite: [adım, o andaki tur kaydı sayısı] }
  const turSay = u => Object.keys(K().bit).filter(a => a.startsWith(u.id + '.')).length;
  const hesapAdim = u => P_.asama(u, K(), (S.stars[ON + u.id.replace('.', '')] || 0) >= 1);
  function adimi(u, tut) {
    if (!P_.asama) return 6; const a = S.adim && S.adim[u.id]; if (a && a[1] === turSay(u)) return a[0];
    const s = hesapAdim(u); if (tut && s < P_.ADIM) { S.adim = S.adim || {}; S.adim[u.id] = [s, turSay(u)]; } return s;
  }
  // Dil bilgisi notu: *kalın*, "yabancı dildeki söz"
  const zengin = m => gorevHtml(m).replace(/\*(.+?)\*/g, '<b>$1</b>');
  // Görev metnindeki tırnak içi İngilizce, İngilizce sesle okunsun
  const gorevHtml = m => esc(m).replace(/&quot;(.+?)&quot;/g, (_, x) => (L_.kod === 'de' ? /[çğışÇĞİŞ]/ : /[çğıöşüÇĞİÖŞÜ]/).test(x) ? `“${x}”` : `<span lang="${L_.kod}">${x}</span>`);

  // ---------------------------------------------------------------- 3) sorular (hepsi seçmeli; Türkçesi yalnız ipucunda)
  const secenek = (L, d, f = x => en(x)) => L.map(x => ({ h: f(x), ok: x === d }));
  const aciklama = (m, t, u, w) => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button type="button" class="ingB" data-en="${esc(m)}"${w ? ` data-kart="${u.id}:${esc(w.en)}"` : ''} aria-label="Dinle">🔊</button><span>${en(m)}${t ? `<br>${esc(t)}` : ''}</span></div>`;
  const celdir = (u, w, n) => M.karistir([w, ...M.celdirici(u, w, n, undefined, 'resim')]);
  const TUR = {
    duyResim(u, w) { return { q: duyD(w.en, 1), sub: 'Dinle, doğru resme dokun.', choices: secenek(celdir(u, w, M.sikSay(u.sinif) - 1).map(x => x.resim), w.resim, resim), hint: `Türkçesi: <b>${esc(w.tr)}</b>`, exp: aciklama(w.en, w.tr, u, w) }; },
    resimKelime(u, w) { return { q: buyukR(w.resim), sub: `Bu ne? ${L_.ini} seç.`, choices: secenek(celdir(u, w, M.sikSay(u.sinif) - 1).map(x => x.en), w.en), hint: `Türkçesi: <b>${esc(w.tr)}</b>`, exp: aciklama(w.en, w.tr, u, w) }; },
    duyKelime(u, w) { return { q: duyD(w.en, 1), sub: 'Dinle, duyduğun kelimeyi seç.', choices: secenek(celdir(u, w, M.sikSay(u.sinif) - 1).map(x => x.en), w.en), hint: `Türkçesi: <b>${esc(w.tr)}</b>`, exp: aciklama(w.en, w.tr, u, w) }; },
    tanim(u, w) { if (!w.tanim) return TUR[L_.tanimYok](u, w); return { q: en(w.tanim), long: true, sub: 'Açıklamaya uyan kelimeyi seç.', choices: secenek(celdir(u, w, 3).map(x => x.en), w.en), hint: `Türkçesi: <b>${esc(w.tr)}</b>`, exp: aciklama(w.en, `${w.tr} · ${w.tanim}`, u, w) }; },
    sesAyirt(u) { const c = pick(u.ses), d = pick(c), r = c.every(x => x.r); return { q: duyD(d.w, 1), sub: r ? 'Hangisini duyuyorsun? Resmine dokun.' : 'Hangi kelimeyi duyuyorsun?', choices: M.karistir(c).map(x => ({ h: r ? resim(x.r) : en(x.w), ok: x === d })), hint: 'Kaplumbağaya dokun, yavaş dinle.', exp: aciklama(d.w, '', u) }; },
    bosluk(u) { const p = pick(u.p); return { q: `${en(p.soru)}<br>${en(p.sablon)}`, long: true, vis: buyukR(p.resim), sub: 'Boşluğa hangisi gelir?', choices: secenek(M.karistir(p.sec), p.sec[0]), hint: esc(p.tr), exp: aciklama(p.cevap, p.tr, u) }; },
    cevapSec(u) { const c = pick(u.kon); return { q: `${en(c.soz)} ${duyD(c.soz, 1)}`, long: true, vis: buyukR(c.resim), sub: 'Sen ne dersin?', choices: secenek(M.karistir([c.cevap, c.yanlis]), c.cevap), hint: esc(c.tr), exp: aciklama(c.cevap, c.tr, u) }; },
    cumle(u) {
      if (P_.cumle) return P_.cumle(u, { aciklama, secenek, buyukR, duyD });
      const L = u.p.filter(p => { const n = M.kelimeler(p.cevap).length; return n >= 3 && n <= 9 && !/[.!?] /.test(p.cevap); }), p = pick(L.length ? L : u.p), s = (p.cevap.match(/[.!?]$/) || [''])[0], W = M.kelimeler(p.cevap), Y = new Set([p.cevap]);
      for (let i = 0; i < 40 && Y.size < 4; i++) { const x = W.slice(), a = R(W.length > 3 ? 1 : 0, W.length - 2); [x[a], x[a + 1]] = [x[a + 1], x[a]]; if (!a) { if (!/^I\b/.test(x[1])) x[1] = x[1].charAt(0).toLowerCase() + x[1].slice(1); x[0] = x[0].charAt(0).toUpperCase() + x[0].slice(1); } Y.add(x.join(' ') + s); }
      return { q: esc(p.tr), long: true, vis: buyukR(p.resim), sub: 'Hangi cümle doğru sırada?', choices: secenek(M.karistir([...Y]), p.cevap), hint: `Dinle: ${duyD(p.cevap)}`, exp: aciklama(p.cevap, p.tr, u) };
    },
    dinle(u) { const q = pick(u.din.q), k = kisaMi([q.dogru, ...q.yanlis]); return { q: `${duyD(u.din.s.map(c => c.en).join(' '), 1)}<br>${en(q.en)}`, long: true, sub: '🎧 ' + u.din.ad, choices: secenek(M.karistir([q.dogru, ...q.yanlis]), q.dogru, k ? resim : undefined), hint: esc(q.tr), exp: `<div>${u.din.s.map(c => `${esc(c.kim)}: ${en(c.en)}`).join('<br>')}</div>` }; },
    oku(u) { const q = pick(u.oku.q), k = kisaMi([q.dogru, ...q.yanlis]); return { q: `<div style="text-align:left;font-weight:600">${u.oku.s.map(s => en(s)).join('<br>')}</div><br>${en(q.en)}`, long: true, sub: '📖 ' + u.oku.ad, choices: secenek(M.karistir([q.dogru, ...q.yanlis]), q.dogru, k ? resim : undefined), hint: esc(q.tr), exp: `${en(q.en)}<br><b>${k ? resim(q.dogru) : en(q.dogru)}</b><br>${esc(q.tr)}` }; }
  };
  if (P_.TUR) Object.assign(TUR, P_.TUR({ aciklama, secenek, celdir, buyukR, en }));
  I.TUR = TUR;   // sınav paketi (sinavek.js) aynı soruları kullanır
  // Kişisel tur: vakti gelen kelimeler önce sorulur, aynı soru art arda gelmez. Düello ve Çöl Safarisi'nde seçim herkes için rastgeledir.
  const kisisel = () => !window.TOHUMLU && !!(Q && Q.mode && Q.ti != null && Q.mode !== 'oyun');
  const son = {};
  function kelimeSec(u) {
    if (kisisel() && chance(.5)) { const b = bugun(), L = u.k.filter(w => { const k = K().kart[`${u.id}:${w.en}`]; return k && k[1] <= b; }); if (L.length) return pick(L); }
    return pick(u.k);
  }
  function soruUret(asil, d) {
    let u = asil, yeni = [];
    if (P_.asama && kisisel()) {   // kişisel turda yalnız öğretilen sorulur; adımın yeni kelimeleri önce ve bir kez mutlaka gelir
      const kendi = Q.ti >= 0 && TOPICS[Q.ti] && uniteBul(TOPICS[Q.ti].id) === asil, s = adimi(asil, kendi), g = s < P_.ADIM && !kendi ? Math.max(0, s - 1) : s;
      u = P_.gorunen(asil, g); if (kendi && s < 3) yeni = P_.bolum(asil)[s].filter(w => !K().kart[`${asil.id}:${w.en}`]);
    }
    const L = P_.duzey ? P_.duzey(u, d) : d === 1 ? ['duyResim', 'duyResim', 'resimKelime', 'resimKelime', ...(u.ses.length ? ['sesAyirt'] : [])]
      : d === 2 ? ['bosluk', 'bosluk', u.sinif >= 5 ? 'tanim' : 'duyKelime', 'cevapSec', 'duyResim'] : ['cumle', 'cumle', 'dinle', 'oku', u.sinif >= 5 ? 'tanim' : 'bosluk'];
    const s = son[u.id] = son[u.id] || []; let q, iz;
    for (let i = 0; i < (kisisel() ? 8 : 1); i++) { const w = yeni.length ? pick(yeni) : kelimeSec(u); q = TUR[pick(yeni.length ? ['duyResim', 'resimKelime', 'anlam'] : L)](u, w); iz = q.exp + q.sub; if (!kisisel() || !s.includes(iz)) break; }
    if (kisisel()) { s.push(iz); if (s.length > 12) s.shift(); }
    return q;
  }

  // Listeler const: içeriği yerinde değişir, öteki modüller aynı listeyi görür
  REGIONS.length = 0; REGIONS.push(...BOLGE);
  Object.keys(GRADES).forEach(k => delete GRADES[k]);
  TOPICS.length = 0;
  U.forEach(u => {
    const id = ON + u.id.replace('.', ''), h = rehber[u.id]; let L = null, LA = -1; GRADES[id] = u.sinif;
    TOPICS.push({ id, region: bolgeNo(u), emoji: h.e, animal: h.a, name: u.ad, tr: u.tr, get lesson() { const s = P_.asama ? adimi(u) : 6; if (!L || s !== LA) { L = s < 6 && u.sira ? adimDersi(u, s) : dersKur(u); LA = s; } return L; }, set lesson(x) { L = x; LA = P_.asama ? adimi(u) : 6; }, gen: d => soruUret(u, d) });
  });

  // ---------------------------------------------------------------- 4) ses: dokun-dinle, kendiliğinden çalma, anlatım
  const cal = (el, yavas) => { window.anlatimDur && anlatimDur(); ses.soyle(el.dataset.en, { yavas, kisi: +el.dataset.kisi || 0 }); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-en]'); if (b) { e.preventDefault(); cal(b, b.hasAttribute('data-yavas')); } });
  document.addEventListener('keydown', e => { const b = (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.ingK[data-en]') ? e.target : null; if (b) { e.preventDefault(); cal(b); } });
  // Yeni soru ekrana gelince dinleme parçası bir kez kendiliğinden çalar (sesler kapalıysa çalmaz)
  const oto = () => { const L = document.querySelectorAll('#view [data-oto],#sheet [data-oto]'); if (L.length !== 1) return; const el = L[0]; el.removeAttribute('data-oto'); if (S.sound && !document.hidden) ses.soyle(el.dataset.en); };
  let eski = '';
  const izle = new MutationObserver(() => { oto(); const b = view.querySelector('.qtop') ? 'soru' : ''; if (eski && !b) ses.sus(); eski = b; });
  izle.observe(view, { childList: true, subtree: true }); izle.observe($('sheet'), { childList: true, subtree: true });
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  Object.assign(DERS, {
    kutu: '📇',
    sus: ses.sus,
    // Sesli anlatımda İngilizce parça: söyle, sonra çocuk tekrar edecek kadar bekle
    soyle: async (m, kisi, hiz) => { await ses.soyle(m, { kisi, yavas: hiz === 'slow' }); await bekle(Math.min(2600, 700 + m.length * 45)); },
    oku: q => { const x = document.createElement('div'); x.innerHTML = q.q; const b = x.querySelector('[data-en]'), m = b ? b.dataset.en : [...x.querySelectorAll(`[lang=${L_.kod}]`)].map(e => e.textContent).join(' '); if (m) ses.soyle(m); },
    ornek: bitince => B.basla([...M.dersKur(U[0], 1).slice(0, 3), M.dersKur(U[0], 1).find(a => a.tur === 'sec'), M.dersKur(U[0], 1).find(a => a.tur === 'soyle')], { ti: 0, ad: 'Örnek görev', ornek: true, bitince }),
    yenilik: P_.yenilik || [{ id: 'ing-acildi', t: Date.UTC(2026, 11, 22), e: '🦜', b: 'İngilizce dersi açıldı', m: '1–8. sınıf için 64 ünite: dinle, oku, yaz ve konuş. Matematikteki bütün oyunlar, bahçe ve Koç Bilge burada da var.' }]
  });

  // Cevaptan sonra: doğru İngilizce duyulur, kelime kartı güncellenir (yalnız ilk deneme)
  const _outcome = outcome;
  outcome = function (ok) {
    const q = Q && Q.cur, ilk = q && q.tries === 0, r = _outcome.apply(this, arguments);
    if (!q || !ilk && !q.done) return r;
    const x = document.createElement('div'); x.innerHTML = q.exp; const b = x.querySelector('[data-en]');
    if (ilk && b && b.dataset.kart) { KY.kartIsle(K(), b.dataset.kart, ok && !q.hint, bugun()); save(); }
    if (q.done && b && S.sound && (!Q || Q.mode !== 'speed')) setTimeout(() => { if (Q && Q.cur === q) ses.soyle(b.dataset.en); }, 420);
    return r;
  };
  // Küçük adımlı ünitede alıştırma turu bir adımı bitirir; ünitenin yıldızı ve hayvanı son adımda gelir (ünite ölçmesi de verir)
  if (P_.asama) {
    const _finish = finish;
    finish = function () {
      const t = Q && Q.mode === 'practice' && !Q.olcme && TOPICS[Q.ti], u = t && uniteBul(t.id), s = u ? adimi(u) : 6; if (s >= P_.ADIM) return _finish.apply(this, arguments);
      const o = Q.total ? Q.pts / Q.total : 0, gecti = o >= .6, ti = Q.ti, q = Q, y = M.yildiz(Q.pts, Q.total);
      if (gecti) { P_.adimBitir(u, K(), s, bugun()); if (S.learned) delete S.learned[t.id]; }   // sıradaki adım yine önce anlatımla açılır
      if (S.adim) delete S.adim[u.id];
      if (gecti && s === P_.ADIM - 1) { S.learned = S.learned || {}; S.learned[t.id] = today(); return _finish.apply(this, arguments); }
      Q = { ...q, ti: -1, mode: 'beceri', gorev: undefined }; const xp = q.xp; _finish.apply(this, arguments);
      const n = gecti ? s + 1 : s;
      view.innerHTML = `<div class="card res"><div style="font-size:64px">${t.emoji}</div><h2>${gecti ? `Küçük adım ${n}/${P_.ADIM} tamam!` : 'Bu adımı bir daha yapalım'}</h2><p class="muted" style="margin:0">${esc(t.name)}</p>
        <div class="stars">${[0, 1, 2].map(i => `<span>${i < y ? '⭐' : '☆'}</span>`).join('')}</div><div class="adimC" role="img" aria-label="${n}/${P_.ADIM} adım">${Array.from({ length: P_.ADIM }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
        <p>${gecti ? `Altı adım bitince ünitenin yıldızı ve ${esc(t.animal)} senin!` : 'Acele yok. Anlatımı bir kez daha dinle, sonra yeniden dene.'}</p>
        <div class="stat"><div><b>${q.correct}/${q.total}</b>doğru</div><div><b>${q.first}</b>ilk denemede</div><div><b>+${xp}</b>⭐ puan</div></div></div>
        <div class="row"><button class="btn ghost" id="rH">🗺️ Harita</button><button class="btn green" id="rN">${gecti ? 'Sıradaki adım ▶' : '📖 Anlatımı dinle ▶'}</button></div>`;
      $('rH').onclick = home; $('rN').onclick = () => lesson(ti, 0);
      if (y >= 2) { sndWin(); confetti(); } window.scrollTo(0, 0);
    };
  }
  const _render = render;
  render = function () {
    const r = _render.apply(this, arguments), c = view.querySelector('.choices');
    if (c && [...c.children].some(b => b.textContent.length > 20)) c.classList.add('uzun');
    else if (c && c.children.length === 3) c.classList.add('uc');
    return r;
  };

  // ---------------------------------------------------------------- 5) harita ve konu penceresi
  const _home = home;
  home = function () {
    ses.sus(); const r = _home.apply(this, arguments);
    view.querySelectorAll('.node[data-i]').forEach(n => { const t = TOPICS[+n.dataset.i], m = n.querySelector('.nm'); if (t && m && !m.querySelector('.ingAlt')) m.insertAdjacentHTML('beforeend', `<span class="ingAlt">${esc(t.tr)}</span>`); });
    const h = view.querySelector('.hello');
    if (h && !$('ctBan')) {
      const v = tekrarSay(), n = Object.keys(K().kart).length;
      h.insertAdjacentHTML('afterend', `<button class="oyban" id="ctBan"><div class="e">📇</div><div style="flex:1"><b>Kelimelerim</b><small>${n} kelimeyle tanıştın${v ? ` · ${v} kelimenin tekrar zamanı` : ''}</small></div><span style="font-size:26px">▶</span></button>`);
      $('ctBan').onclick = () => { sndTap(); kelimelerim(); };
    }
    return r;
  };
  const BECERI = { 1: '👂', 2: '🧩', 3: '🎧', 4: '📖', 5: '💬', 6: '🏆', 7: '👂', 8: '👂', 9: '🧩' }, BAD = L_.adlar || { 1: 'Kelimeler', 2: 'Kalıplar', 3: 'Dinle', 4: 'Oku ve yaz', 5: 'Konuş', 6: 'Ünite ölçmesi' };
  // Sonradan bölünen turlar (7–9): daha ilerisini yapmış çocukta "geçildi" görünür
  const gecildi = (u, n) => n > 6 && L_.sira.slice(L_.sira.indexOf(n) + 1).some(x => K().bit[`${u.id}.${x}`] !== undefined);
  const _topicSheet = topicSheet;
  topicSheet = function (i) {
    _topicSheet.apply(this, arguments);
    const son_ = $('tS'), u = TOPICS[i] && uniteBul(TOPICS[i].id); if (!son_ || !u) return;
    const as = adimi(u); $('tL').textContent = as < 6 && P_.asama ? `📖 Dersi dinle · küçük adım ${as + 1}/${P_.ADIM}` : '📖 Önce dersi dinle';
    if (I.hazirlikAc && u.no === 1 && !I.hazirlikBitti()) { $('tL').insertAdjacentHTML('beforebegin', '<button class="btn ghost" id="tHz">🐣 Hiç bilmiyorum, sıfırdan başlat</button>'); $('tHz').onclick = () => { sndTap(); I.hazirlikAc(); }; }
    const h = document.querySelector('#sheet .head .muted'); if (h) h.insertAdjacentHTML('beforebegin', `<p style="margin:2px 0;font-weight:700">${esc(u.tr)}</p>`);
    son_.insertAdjacentHTML('afterend', `<h3 style="margin:12px 0 2px;font-size:18px">🎯 Beceri turları</h3><div class="ingG">${L_.sira.map(n => { const y = K().bit[`${u.id}.${n}`]; return `<button data-b="${n}" class="${y ? 'y' : ''}"><b aria-hidden="true">${BECERI[n]}</b><span>${BAD[n]}<small>${y === undefined ? gecildi(u, n) ? 'Geçildi' : 'Henüz yapılmadı' : '⭐'.repeat(y) + '☆'.repeat(3 - y)}</small></span></button>`; }).join('')}</div>
      ${P_.sesYok && !ses.sesVar() ? `<p class="muted" style="margin:4px 0">🔇 ${P_.sesYok}</p>` : ''}
      <button class="btn ghost" id="tK">📋 Veli için: kazanımlar</button>`);
    document.querySelectorAll('#sheet [data-b]').forEach(b => b.onclick = () => { sndTap(); closeModal(); B.tur(i, +b.dataset.b); });
    $('tK').onclick = () => kazanimlar(i, u);
  };
  function kazanimlar(i, u) {
    const m = new Map(); L_.sira.forEach(n => M.dersKur(u, n).forEach(a => a.kz.forEach(k => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(n); })));
    openModal(`<div class="head"><div class="big">📋</div><h2>${esc(u.ad)}</h2><p class="muted">${esc(M.programAdi(u.sinif))}</p></div>
      ${m.size ? `<ul class="kzl">${[...m].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => `<li><b>${k}</b> · ${[...n].map(x => BAD[x]).join(', ')}${M.kismi(k) ? '<br><small>Burada alıştırılır; evde konuşma ya da yazma göreviyle tamamlanır.</small>' : ''}</li>`).join('')}</ul>` : '<p>1. sınıfta resmî İngilizce dersi yok. Bu bölüm 2. sınıfa hazırlıktır; resmî kazanım içermez.</p>'}
      <p>🏡 <b>Evde konuşma görevi:</b> ${esc(u.gor)}</p><button class="btn" id="kzK">Tamam</button>`);
    $('kzK').onclick = () => topicSheet(i);
  }

  // ---------------------------------------------------------------- 6) Kelimelerim ve aralıklı tekrar (Çarpım Tablosu'nun yeri)
  const seciliSinif = () => Math.max(ILK, Math.min(SON, +S.grade || ILK));
  const tekrarSay = () => { const g = String(seciliSinif()); return KY.vaktiGelen(K(), bugun()).filter(a => a[0] === g || HAZ.length && a[0] === '0').length; };
  function tekrar() { const g = seciliSinif(); B.basla(M.gunlukKur([...HAZ, ...sinifU(g)], K(), bugun()), { ti: TOPICS.findIndex(t => GRADES[t.id] === g), ad: 'Bugünkü Tekrar', emoji: '📇', yine: tekrar }); }
  window.carpimTekrarSayisi = tekrarSay; window.carpimTekrar = tekrar;   // sade.js ve koc.js "Bugünkü Tekrar"ı bu adlarla çağırır
  function kelimelerim(uid) {
    stopTimer(); Q = null; closeModal();
    const g = seciliSinif(), L = [...sinifU(g), ...HAZ], u = L.find(x => x.id === uid) || L.find(x => x.k.some(w => !K().kart[`${x.id}:${w.en}`])) || L[0], v = tekrarSay();
    view.innerHTML = `<div class="card"><h2 style="margin:0">📇 Kelimelerim</h2><p class="muted" style="margin:4px 0">Dokun, dinle ve sen de söyle. Türkçesi dokununca görünür. Kartlar unutmak üzereyken yeniden sorulur.</p>
      <button class="btn green" id="kelT">🔁 10 kelimelik tekrar${v ? ` · ${v} kelimenin zamanı geldi` : ''}</button>
      <label style="display:block;margin:6px 0"><b>Ünite:</b> <select id="kelU" class="txt" style="font-size:17px;width:100%;box-sizing:border-box;margin:2px 0">${L.map(x => `<option value="${x.id}" ${x === u ? 'selected' : ''}>${x.sinif ? `${x.no}. ${esc(x.ad)} (${esc(x.tr)})` : `🐣 Sıfırdan ${x.no}: ${esc(x.ad)}`}</option>`).join('')}</select></label>
      <div class="kel">${u.k.map((w, i) => { const k = K().kart[`${u.id}:${w.en}`]; return `<button data-w="${i}" class="${k && k[0] > 2 ? 'y' : ''}">${resim(w.resim)}<span lang="${L_.kod}"${artikel(w)}>${esc(w.en)}</span><small></small><i aria-label="Kart düzeyi ${k ? k[0] : 0}/6">${'●'.repeat(k ? k[0] : 0)}${'○'.repeat(6 - (k ? k[0] : 0))}</i></button>`; }).join('')}</div></div>
      <button class="btn ghost" id="kelH">🗺️ Haritaya dön</button>`;
    view.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const w = u.k[+b.dataset.w]; b.querySelector('small').textContent = w.tr + (w.oku ? ` · 🗣️ ${w.oku}` : '') + (w.cogul && w.cogul[0] ? w.cogul[0] === '=' ? ' · hep çoğul' : ` · çoğulu: ${w.cogul[0]}` : ''); ses.soyle(w.en); });
    $('kelU').onchange = () => kelimelerim($('kelU').value); $('kelT').onclick = () => { sndTap(); tekrar(); }; $('kelH').onclick = home;
    window.scrollTo(0, 0);
  }
  window.kelimelerim = kelimelerim;

  // ---------------------------------------------------------------- 7) Oyun Parkı soruları
  // Cevap bir sayıdır (kelime sırası); 5000 ve üstü "yazı olarak göster" demektir. Sınıflar karışmaz.
  let SOZ = [];
  const oyunSinif = lv => { const g = seciliSinif(); return Math.ceil(g / 2) === lv ? g : Math.max(ILK, lv * 2 - 1); };
  const sozler = lv => { const L = M.oyunKelime(sinifU(oyunSinif(lv)), K(), HAZ); return L.map(w => { let i = SOZ.indexOf(w); if (i < 0) i = SOZ.push(w) - 1; return i; }); };
  let sonHavuz = [], sonSoz = -1;
  DERS.oyun = {
    gen(lv, oyun) {
      const L = sozler(lv); let i; do { i = pick(L); } while (L.length > 3 && i === sonSoz); sonSoz = i; sonHavuz = L; const w = SOZ[i];
      if (oyun === 'balon') { if (S.sound) ses.soyle(w.en); return { q: en(w.en), a: i }; }
      return { q: buyukR(w.resim), a: i + 5000 };
    },
    secenek(a, n) { const t = a >= 5000 ? 5000 : 0; return shuffle([a, ...shuffle(sonHavuz.filter(i => i !== a - t)).slice(0, n - 1).map(i => i + t)]); },
    yaz: v => v >= 5000 ? `<span class="ingO" lang="${L_.kod}">${esc(SOZ[v - 5000].en)}</span>` : resim(SOZ[v].resim),
    zipla
  };
  // Çekirge kelimelerin üstünden sırayla zıplar, cümle kurulur
  function zipla({ lv, gm, begin, alive, isPaused, quitAsk, finishGame, setBest, best, again }) {
    const H = sinifU(oyunSinif(lv)), g = { id: 'zipla', lv, n: 0, total: 10, correct: 0, score: 0 };
    const bas = H.filter(u => (S.stars[ON + u.id.replace('.', '')] || 0) >= 1), C = shuffle((bas.length ? bas : H.slice(0, 2)).flatMap(u => [...u.p, ...u.kon].map(p => ({ en: p.cevap, tr: p.tr.replace(/\s*\([^)]*\)/g, ''), r: p.resim }))).filter(c => { const n = M.kelimeler(c.en).length; return n >= 3 && n <= 8 && !/[.!?] /.test(c.en); }));
    begin(g); sonraki();
    function sonraki() {
      if (!alive(g)) return; if (g.n >= g.total) return son();
      const c = C[g.n % C.length], W = M.kelimeler(c.en), X = shuffle(W.map((w, i) => ({ w, i }))), sec = []; let hata = 0, bitti = false;
      if (X.every((x, i) => x.i === i)) X.reverse();
      view.innerHTML = `<div class="qtop"><button class="chip" id="qx" style="font-size:20px">✖</button><div class="bar"><i style="width:${g.n / g.total * 100}%"></i></div><div class="chip">${g.n + 1}/${g.total}</div></div>
        <div class="mascot"><div class="ani" id="ani">${gm.e}</div><div class="say" id="say">Yapraklara doğru sırayla zıpla, cümleyi kur!</div></div>
        <div class="qcard" id="qc"><div class="ingR">${resim(c.r)}</div><div class="muted">${esc(c.tr)}</div>${duyD(c.en, 1)}<div class="yapC" id="yapC" lang="${L_.kod}"></div><div class="yap" id="yap">${X.map((x, k) => `<button data-k="${k}" lang="${L_.kod}">${esc(x.w)}</button>`).join('')}<span class="cek" id="cek" style="left:calc(50% - 19px);top:6px">${gm.e}</span></div><div id="fbx"></div></div>`;
      $('qx').onclick = () => quitAsk(g);
      const git = b => { const k = $('cek'); k.style.left = b.offsetLeft + b.offsetWidth / 2 - 19 + 'px'; k.style.top = b.offsetTop - 34 + 'px'; };
      view.querySelectorAll('#yap button').forEach(b => b.onclick = () => {
        if (bitti || isPaused(g) || b.disabled) return; g.started = true; const w = X[+b.dataset.k].w; git(b);
        if (w === W[sec.length]) {
          sec.push(w); b.classList.add('ok'); b.disabled = true; sndTap(); $('yapC').textContent = sec.join(' ') + (sec.length === W.length ? (c.en.match(/[.!?]$/) || [''])[0] : '');
          if (sec.length === W.length) { bitti = true; const p = hata ? 5 : 10; g.score += p; if (!hata) g.correct++; sndOk(); hop(); floatText('+' + p); $('say').textContent = pick(PRAISE); if (S.sound) setTimeout(() => alive(g) && ses.soyle(c.en), 350); setTimeout(() => { if (alive(g)) { g.n++; sonraki(); } }, 1500 + c.en.length * 45); }
        } else { hata++; sndBad(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); $('say').innerHTML = hata > 1 ? `Sıradaki kelime: ${en(W[sec.length])}` : 'Cümleyi bir daha dinle 🔊'; }
      });
    }
    function son() {
      const rec = setBest('zipla', lv, g.score);
      finishGame(g, { total: g.total, correct: g.correct, xp: Math.round(g.score / 2), rec, again,
        stats: `<div><b>${g.correct}/${g.total}</b>ilk denemede</div><div><b>${g.score}</b>puan</div><div><b>${best('zipla', lv)}</b>rekor</div>`,
        msg: g.correct >= 9 ? 'Cümle ustası oldun! 🦗' : g.correct >= 6 ? 'Çok iyi! Cümleler yerine oturuyor.' : 'Önce cümleyi dinle, sonra zıpla. Bir dahakine daha iyi olacak!' });
    }
  }
  if (I.hazirlikTak) I.hazirlikTak(I);
  if (view.querySelector('.hello')) home();
})();
