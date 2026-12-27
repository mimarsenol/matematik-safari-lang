'use strict';
/* =========================================================
   Safarix Türkçe: matematiğin uygulamasına Türkçe içeriğini takar (İngilizce ve fenle aynı düzen: ingilizce.js, fen.js).
   boot.js bu dosyayı ortaokul.js'ten hemen sonra, oyunlar/bahçe/koç/sade… modüllerinden önce yükler. Yaptıkları:
   1) TOPICS / REGIONS / GRADES yerine 1–8. sınıfın 58 teması geçer. Hayvanlar matematiğin kendi konu listesinden alınır.
   2) Her temanın dersi (sözcükler, dil bilgisi, okuma parçası) ve soru üreticisi.
   3) Konu penceresine 6 tur (söz avı, oku ve anla, dinle ve anla, dil atölyesi, yaz ve düzelt, ölçme) ve kazanım listesi eklenir.
   4) Çarpım Tablosu'nun yerine Söz Kartlarım (aralıklı tekrar), Oyun Parkı'na Türkçe soruları ve cümle kurma bağlanır.
   ========================================================= */
(function () {
  const F = window.TURKCE; if (!F || !window.DERS) return;
  const { motor: M, kayit: KY, tur: B, OZET, TEMA, U } = F;
  const K = () => { if (!S.tur || typeof S.tur !== 'object') S.tur = KY.BOS(); S.tur.bit = S.tur.bit || {}; S.tur.kart = S.tur.kart || {}; return S.tur; };
  const bugun = () => KY.gunNo();
  const konuId = u => 'tur' + u.id.replace('.', '');
  const uniteBul = id => U.find(u => konuId(u) === id);
  const sinifU = g => U.filter(u => u.sinif === g);
  F.K = K; F.uniteBul = uniteBul;

  // Matematikte puanla açılan bölümler (Oyun Parkı, Gelişimim, Kupa…) Türkçede de baştan açıktır
  DEF.sv = { basla: 1, acik: 3, gordu: 3 }; if (!S.sv || S.sv.basla == null) S.sv = { ...DEF.sv };

  // ---------------------------------------------------------------- 1) bölgeler ve konular
  // Bölge simgeleri matematikle aynıdır: sade.js ve safari.js sınıfın bölgesini simgesinden bulur
  const BOLGE = [
    { name: 'Hece Çayırı', grade: '1–2', emoji: '🌼', sub: 'Sesler, heceler, ilk cümleler', bg: '#fff1c9' },
    { name: 'Masal Bahçesi', grade: '1–2', emoji: '🌷', sub: 'Öyküler, zıt sözcükler, noktalama', bg: '#f1e6fb' },
    { name: 'Söz Ormanı', grade: '3–5', emoji: '🌳', sub: 'Eş ve zıt anlam, konu, ana fikir', bg: '#dff3d6' },
    { name: 'Öykü Köyü', grade: '3–5', emoji: '🏡', sub: 'Deyimler, metin türleri, yazım', bg: '#fdf1dc' },
    { name: 'Kök ve Ek Dağı', grade: '6', emoji: '🏔️', sub: 'Yapım ve çekim ekleri, karşılaştırma, ses olayları', bg: '#e4ecf8' },
    { name: 'Şiir Kıyısı', grade: '6', emoji: '🌊', sub: 'Amaç, koşul, söz sanatları', bg: '#d9f1f6' },
    { name: 'Roman Adası', grade: '7', emoji: '🏝️', sub: 'Çıkarım, ekler, ikna, metin yapıları', bg: '#e2f5ea' },
    { name: 'Sanat Koyu', grade: '7', emoji: '🌅', sub: 'Zarflar, eleştiri, açık ve örtük anlam', bg: '#fbe8cf' },
    { name: 'Paragraf Zirvesi', grade: '8', emoji: '🌋', sub: 'Fiilimsi, cümlenin ögeleri, paragraf', bg: '#f6e1e6' },
    { name: 'Usta Kampı', grade: '8', emoji: '🏕️', sub: 'Cümle türleri, anlatım bozukluğu, sözel mantık', bg: '#e8f0e0' }
  ];
  const bolgeNo = u => { const b = u.sinif <= 2 ? 0 : u.sinif <= 5 ? 2 : (u.sinif - 4) * 2; return b + (u.no > Math.ceil(sinifU(u.sinif).length / 2) ? 1 : 0); };
  // Hayvanlar doğrudan matematiğin konularından: önce aynı sınıfın rehberleri, yetmezse boşta kalanlar
  // (fok simgesi Windows 10'da görünmediği için alınmaz)
  const havuz = TOPICS.map(t => ({ e: t.emoji, a: t.animal, g: GRADES[t.id] || 0 })).filter(h => h.e !== '\u{1F9AD}'), rehber = {};
  for (let g = 1; g <= 8; g++) sinifU(g).forEach(u => { const i = havuz.findIndex(h => h.g === g); if (i >= 0) rehber[u.id] = havuz.splice(i, 1)[0]; });
  U.forEach(u => { if (!rehber[u.id]) { const ad = sinifU(u.sinif).map(x => (rehber[x.id] || {}).e), i = havuz.findIndex(h => !ad.includes(h.e)); rehber[u.id] = havuz.splice(Math.max(0, i), 1)[0]; } });

  // ---------------------------------------------------------------- 2) ders kartları
  const parca = (L, n) => { const k = Math.ceil(L.length / n), b = Math.ceil(L.length / k); return Array.from({ length: k }, (_, i) => L.slice(i * b, i * b + b)); };
  function dersKur(u) {
    const A = [], W = parca(u.k, u.sinif <= 2 ? 3 : 4), her = u.a.length / W.length;
    const sozler = i => A.push([W.length > 1 ? `Yeni sözler ${i + 1}` : 'Yeni sözler', `<div class="fenKs">${W[i].map(w => `<div><span class="nosay e">${w.e}</span> <b>${esc(w.ad)}:</b> ${M.zengin(w.tanim)}<small>${M.zengin(w.ornek)}</small></div>`).join('')}</div>`]);
    u.a.forEach((a, i) => {
      A.push([esc(a.ad), M.zengin(a.metin) + (a.ornek.length ? `<div class="ex"><b>Örnek:</b><br>${a.ornek.map(x => '• ' + M.zengin(x)).join('<br>')}</div>` : '')]);
      W.forEach((_, n) => { if (Math.floor((n + 1) * her) - 1 === i) sozler(n); });
    });
    const p = u.p[0]; A.push([`📖 ${esc(p.ad)}`, `Birlikte okuyalım.<div class="ex trkM">${M.metinHtml(p)}</div>`]);
    A.push(['Sıra sende: konuş ve yaz!', `Dil, kullandıkça güzelleşir.<div class="tip">🗣️ ${M.zengin(u.g.konus)}</div><div class="tip">📝 ${M.zengin(u.g.yaz)}</div>`]);
    return A;
  }

  // ---------------------------------------------------------------- 3) sorular (hepsi seçmeli)
  const soruHtml = q => ({
    q: (q.metin ? B.metinKutu(q.metin) : '') + M.zengin(q.soru), long: true, sub: esc(q.sub), vis: '',
    choices: q.sik.map(s => ({ h: M.zengin(s), ok: s === q.dogru })), hint: q.ipucu, exp: `<span${q.kart ? ` data-kart="${esc(q.kart)}"` : ''}>${M.zengin(q.acik)}</span>`
  });
  F.soruHtml = soruHtml;   // sınav paketi (sinavek.js) aynı biçimi kullanır
  // Kişisel turda vakti gelen sözcükler önce sorulur, aynı soru art arda gelmez. Düello ve Çöl Safarisi'nde seçim herkes için rastgeledir.
  const kisisel = () => !window.TOHUMLU && !!(Q && Q.mode && Q.ti != null && Q.mode !== 'oyun');
  const son = {};
  function soruUret(u, d) {
    const s = son[u.id] = son[u.id] || [], b = bugun(); let q;
    if (kisisel() && d < 3 && chance(.25)) { const L = u.k.filter(w => { const k = K().kart[M.kartAdi(u, w)]; return k && k[1] <= b; }); if (L.length) { q = M.kavramSoru(u, pick(L), d === 2 ? 2 : 0); if (!s.includes(q.soru)) { s.push(q.soru); return soruHtml(q); } } }
    for (let i = 0; i < (kisisel() ? 10 : 1); i++) { q = M.soruUret(u, d, Math.random, !window.TOHUMLU); if (!s.includes(q.soru)) break; }
    if (kisisel()) { s.push(q.soru); if (s.length > 16) s.shift(); }
    return soruHtml(q);
  }

  // Listeler const: içeriği yerinde değişir, öteki modüller aynı listeyi görür
  REGIONS.length = 0; REGIONS.push(...BOLGE);
  Object.keys(GRADES).forEach(k => delete GRADES[k]);
  TOPICS.length = 0;
  U.forEach(u => {
    const id = konuId(u), h = rehber[u.id]; let L = null; GRADES[id] = u.sinif;
    TOPICS.push({ id, region: bolgeNo(u), emoji: h.e, animal: h.a, name: u.ad, get lesson() { return L || (L = dersKur(u)); }, set lesson(x) { L = x; }, gen: d => soruUret(u, d) });
  });

  Object.assign(DERS, {
    kutu: '📚',
    sus: B.sus,
    ornek: bitince => { const L = M.dersKur(U[0], 1); B.basla([L[0], L[1], M.kavramSoru(U[0], U[0].k[0]), M.dySoru(U[0], U[0].y[0])], { ti: 0, ad: 'Örnek görev', ornek: true, bitince }); },
    yenilik: [{ id: 'turkce-acildi', t: Date.UTC(2026, 11, 25), e: '📚', b: 'Türkçe dersi açıldı', m: '1–8. sınıf için 58 tema: sözcük avla, oku, dinle, cümle kur, yanlışı bul. Matematikteki bütün oyunlar, bahçe ve Koç Bilge burada da var.' }]
  });

  // Cevaptan sonra söz kartı güncellenir (yalnız ilk deneme)
  const _outcome = outcome;
  outcome = function (ok) {
    const q = Q && Q.cur, ilk = q && q.tries === 0, r = _outcome.apply(this, arguments);
    const m = ilk && /data-kart="([^"]+)"/.exec(q.exp); if (m) { KY.kartIsle(K(), m[1], ok && !q.hint, bugun()); save(); }
    if (q && q.done) view.querySelectorAll('#fbx details').forEach(x => { x.open = true; });   // kural açıklamada anlatılır: açık gelir
    return r;
  };
  const _render = render;
  render = function () {
    const r = _render.apply(this, arguments), c = view.querySelector('.choices'), b = c && B.bicim([...c.children].map(x => x.textContent)); view.querySelector('.qcard') && view.querySelector('.qcard').classList.add('fenQ');
    if (b) c.classList.add(b);
    return r;
  };

  // ---------------------------------------------------------------- 4) harita ve konu penceresi
  const _home = home;
  home = function () {
    B.sus(); const r = _home.apply(this, arguments), h = view.querySelector('.hello');
    if (h && !$('ctBan')) {
      const v = tekrarSay(), g = String(seciliSinif()), n = Object.keys(K().kart).filter(k => k[0] === g).length;
      h.insertAdjacentHTML('afterend', `<button class="oyban" id="ctBan"><div class="e">📚</div><div style="flex:1"><b>Söz Kartlarım</b><small>${n} sözcükle tanıştın${v ? ` · ${v} sözcüğün tekrar zamanı` : ''}</small></div><span style="font-size:26px">▶</span></button>`);
      $('ctBan').onclick = () => { sndTap(); sozKartlarim(); };
    }
    return r;
  };
  const _topicSheet = topicSheet;
  topicSheet = function (i) {
    _topicSheet.apply(this, arguments);
    const son_ = $('tS'), u = TOPICS[i] && uniteBul(TOPICS[i].id); if (!son_ || !u) return;
    $('tL').textContent = '📖 Önce dersi dinle';
    const h = document.querySelector('#sheet .head .muted'); if (h) h.insertAdjacentHTML('beforebegin', `<p style="margin:2px 0;font-weight:700">${u.simge} ${esc(u.alt)}</p>`);
    son_.insertAdjacentHTML('afterend', `<h3 style="margin:12px 0 2px;font-size:18px">🎯 Türkçe turları</h3><div class="ingG">${M.TUR_SIMGE.map((e, n) => { const y = K().bit[`${u.id}.${n + 1}`]; return `<button data-b="${n + 1}" class="${y ? 'y' : ''}"><b aria-hidden="true">${e}</b><span>${M.TUR_ADI[n]}<small>${y === undefined ? 'Henüz yapılmadı' : '⭐'.repeat(y) + '☆'.repeat(3 - y)}</small></span></button>`; }).join('')}</div>
      <button class="btn ghost" id="tK">📋 Veli için: kazanımlar</button>`);
    document.querySelectorAll('#sheet [data-b]').forEach(b => b.onclick = () => { sndTap(); closeModal(); B.tur(i, +b.dataset.b); });
    $('tK').onclick = () => kazanimlar(i, u);
  };
  function kazanimlar(i, u) {
    const L = TEMA[u.id].split(' ');
    openModal(`<div class="head"><div class="big">📋</div><h2>${esc(u.ad)}</h2><p class="muted">${esc(M.programAdi(u.sinif))}</p></div>
      ${M.YENI_PROGRAM.includes(u.sinif) ? '' : '<p>Bu sınıfın programı kazanımları temaya değil beceriye göre verir; temalara dağılım bu uygulamanındır.</p>'}
      <ul class="kzl">${L.map(k => `<li><b>${k}</b> ${esc(OZET[k])}${M.kismi(k, OZET[k]) ? '<br><small>Burada yol gösterilir ve alıştırılır; konuşma ve yazma göreviyle, okulda tamamlanır.</small>' : ''}</li>`).join('')}</ul>
      <p>🗣️ <b>Konuşma görevi:</b> ${M.zengin(u.g.konus)}</p><p>📝 <b>Yazma görevi:</b> ${M.zengin(u.g.yaz)}</p><button class="btn" id="kzK">Tamam</button>`);
    $('kzK').onclick = () => topicSheet(i);
  }

  // ---------------------------------------------------------------- 5) Söz Kartlarım ve aralıklı tekrar (Çarpım Tablosu'nun yeri)
  const seciliSinif = () => Math.max(1, Math.min(8, +S.grade || 1));
  const tekrarSay = () => { const g = String(seciliSinif()); return KY.vaktiGelen(K(), bugun()).filter(a => a[0] === g).length; };
  function tekrar() { const g = seciliSinif(); B.basla(M.gunlukKur(sinifU(g), K().kart, bugun()), { ti: TOPICS.findIndex(t => GRADES[t.id] === g), ad: 'Bugünkü Tekrar', emoji: '📚', yine: tekrar }); }
  window.carpimTekrarSayisi = tekrarSay; window.carpimTekrar = tekrar;   // sade.js ve koc.js "Bugünkü Tekrar"ı bu adlarla çağırır
  function sozKartlarim(uid) {
    stopTimer(); Q = null; closeModal();
    const g = seciliSinif(), L = sinifU(g), kart = (u, w) => K().kart[M.kartAdi(u, w)], u = L.find(x => x.id === uid) || L.find(x => x.k.some(w => !kart(x, w))) || L[0], v = tekrarSay();
    view.innerHTML = `<div class="card"><h2 style="margin:0">📚 Söz Kartlarım</h2><p class="muted" style="margin:4px 0">Önce sözcüğün anlamını kendin söyle, sonra karta dokun ve karşılaştır. Kartlar unutmak üzereyken yeniden sorulur.</p>
      <button class="btn green" id="kelT">🔁 10 sözcüklük tekrar${v ? ` · ${v} sözcüğün zamanı geldi` : ''}</button>
      <label style="display:block;margin:6px 0"><b>Tema:</b> <select id="kelU" class="txt" style="font-size:17px;width:100%;box-sizing:border-box;margin:2px 0">${L.map(x => `<option value="${x.id}" ${x === u ? 'selected' : ''}>${x.no}. ${esc(x.ad)}</option>`).join('')}</select></label>
      <div class="kel fen">${u.k.map((w, i) => { const k = kart(u, w), n = k ? k[0] : 0; return `<button data-w="${i}" class="${n > 2 ? 'y' : ''}" aria-expanded="false"><span class="fenKe" aria-hidden="true">${w.e}</span><span>${esc(w.ad)}</span><small></small><i aria-label="Kart düzeyi ${n}/6">${'●'.repeat(n)}${'○'.repeat(6 - n)}</i></button>`; }).join('')}</div></div>
      <button class="btn ghost" id="kelH">🗺️ Haritaya dön</button>`;
    view.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { sndTap(); const s = b.querySelector('small'), ac = !s.textContent; s.textContent = ac ? M.duz(u.k[+b.dataset.w].tanim) : ''; b.setAttribute('aria-expanded', ac); if (ac && S.sound) B.oku([s]); });
    $('kelU').onchange = () => sozKartlarim($('kelU').value); $('kelT').onclick = () => { sndTap(); tekrar(); }; $('kelH').onclick = home;
    window.scrollTo(0, 0);
  }
  window.sozKartlarim = sozKartlarim;

  // ---------------------------------------------------------------- 6) Oyun Parkı soruları
  // Soru sözcüğün anlamı, cevap bir sayıdır (sözcük sırası); sınıflar karışmaz.
  const SOZ = U.flatMap(u => u.k.map(w => ({ u, w })));
  const oyunSinif = lv => { const g = seciliSinif(), n = Math.ceil(g / 2) === lv ? g : lv * 2 - 1; return n; };
  const baslanan = g => { const L = sinifU(g), b = L.filter(u => S.stars[konuId(u)] >= 1 || u.k.some(w => K().kart[M.kartAdi(u, w)])); return b.length > 1 ? b : [...new Set([...b, ...L])].slice(0, 2); };
  const kisa = w => w.ad.length <= 22 && w.ad.split(' ').every(x => x.length <= 12) && w.tanim.length <= 110;   // balona ve düello düğmesine sığan sözcükler
  let sonHavuz = [], sonSoz = -1;
  DERS.oyun = {
    gen(lv) {
      const B_ = baslanan(oyunSinif(lv)); sonHavuz = SOZ.map((x, i) => i).filter(i => B_.includes(SOZ[i].u) && kisa(SOZ[i].w));
      let i; do { i = pick(sonHavuz); } while (sonHavuz.length > 3 && i === sonSoz); sonSoz = i;
      return { q: `<span class="fenO">${M.zengin(SOZ[i].w.tanim)}</span>`, a: i };
    },
    // Yanlış seçenekler aynı ünitedendir ki iki doğru cevap çıkmasın (ünite içinde açıklamalar ayrıktır)
    secenek(a, n) { const u = SOZ[a].u; return shuffle([a, ...shuffle(sonHavuz.filter(i => i !== a && SOZ[i].u === u)).slice(0, n - 1)]); },
    yaz: v => `<span class="fenA">${esc(SOZ[v].w.ad)}</span>`,
    zipla
  };
  // Çekirge parçaların üstünden sırayla zıplar: heceden sözcük, sözcükten cümle
  function zipla({ lv, gm, begin, alive, isPaused, quitAsk, finishGame, setBest, best, again }) {
    const H = oyunSinif(lv), B_ = baslanan(H), once = shuffle(B_.flatMap(u => u.c)), C = [...once, ...shuffle(sinifU(H).filter(u => !B_.includes(u)).flatMap(u => u.c))].slice(0, 8), g = { id: 'zipla', lv, n: 0, total: C.length, correct: 0, score: 0 };
    begin(g); sonraki();
    function sonraki() {
      if (!alive(g)) return; if (g.n >= g.total) return bitti_();
      const c = C[g.n], X = shuffle(c.L.map((w, i) => ({ w, i }))), ara = c.hece ? '' : ' '; let n = 0, hata = 0; if (X.every((x, i) => x.i === i)) X.reverse();
      view.innerHTML = `<div class="qtop"><button class="chip" id="qx" style="font-size:20px">✖</button><div class="bar"><i style="width:${g.n / g.total * 100}%"></i></div><div class="chip">${g.n + 1}/${g.total}</div></div>
        <div class="mascot"><div class="ani" id="ani">${gm.e}</div><div class="say" id="say">${c.hece ? 'Hecelere sırayla zıpla, sözcüğü kur!' : 'Sözcüklere sırayla zıpla, cümleyi kur!'}</div></div>
        <div class="qcard" id="qc"><div class="fenB">${c.e}</div><div class="yapC" id="yapC"></div><div class="yap" id="yap">${X.map((x, k) => `<button data-k="${k}">${esc(x.w)}</button>`).join('')}<span class="cek" id="cek" style="left:calc(50% - 19px);top:4px">${gm.e}</span></div><div id="fbx"></div></div>`;
      $('qx').onclick = () => quitAsk(g);
      view.querySelectorAll('#yap button').forEach(b => b.onclick = () => {
        if (n >= c.L.length || isPaused(g) || b.disabled) return; g.started = true; const x = X[+b.dataset.k], k = $('cek'); k.style.left = b.offsetLeft + b.offsetWidth / 2 - 19 + 'px'; k.style.top = b.offsetTop - 34 + 'px';
        if (x.w === c.L[n]) {
          n++; b.classList.add('ok'); b.disabled = true; sndTap(); $('yapC').textContent = c.L.slice(0, n).join(ara);
          if (n === c.L.length) { const p = hata ? 10 : 20; g.score += p; if (!hata) g.correct++; sndOk(); hop(); floatText('+' + p); $('say').textContent = pick(PRAISE); if (S.sound) B.oku([$('yapC')]); setTimeout(() => { if (alive(g)) { g.n++; sonraki(); } }, 2200); }
        } else { hata++; sndBad(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); $('say').innerHTML = hata > 1 ? `Sıradaki: <b>${esc(c.L[n])}</b>` : 'Önce başka bir parça gelmeli.'; }
      });
    }
    function bitti_() {
      const rec = setBest('zipla', lv, g.score);
      finishGame(g, { total: g.total, correct: g.correct, xp: Math.round(g.score / 2), rec, again,
        stats: `<div><b>${g.correct}/${g.total}</b>ilk denemede</div><div><b>${g.score}</b>puan</div><div><b>${best('zipla', lv)}</b>rekor</div>`,
        msg: g.correct >= g.total - 1 ? 'Cümle ustası oldun! 🦗' : g.correct ? 'Çok iyi! Cümleler yerine oturuyor.' : 'Önce büyük harfle başlayanı bul, sonra zıpla. Bir dahakine daha iyi olacak!' });
    }
  }
  if (view.querySelector('.hello')) home();
})();
