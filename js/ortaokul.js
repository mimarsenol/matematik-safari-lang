'use strict';
/* =========================================================
   Usta Kampı — 5-8. sınıf müfredat tamamlayıcıları (TYMM 5-7, 2018 8. sınıf / 2027 LGS)
   8: öteleme-yansıma, eşlik-benzerlik, grafikler, koordinat & doğru, karekök (irrasyonel, ondalık, a√b), aralarında asal &
      ondalık çözümleme & eşitsizlik, piramit-koni-açınım. 7: yamuk & eşkenar dörtgen alanı, hacim birimleri & küp yapıları,
      tümleyen & ayrık olaylar. 6: paralel doğrular & açılar, alan birimleri & paralelkenar & merkez açı.
      5: çok basamaklı sayılar, örüntü & algoritma, veri (sıklık, mod, açıklık).
   - Haritada kendi bölgesi; kilit zinciri sınıf sınıf (her sınıfın ilk konusu açık).
   - Yalnızca Türkçe sayfada. (ilkokul.js'ten sonra yüklenir)
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;

  const INK = '#2d2a32', RED = '#e8475a', BLUE = '#3d8bff', GRN = '#2f9e55', COLS = ['#ffb15c', '#7cc7ff', '#9be29b', '#ff9bb3', '#c7a4ff', '#ffe066'];
  const STK = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const r1 = x => Math.round(x * 10) / 10;
  const row = (...a) => `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center">${a.join('')}</div>`;
  const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const dc = x => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
  const pt = (x, y) => `(${sg(x)}, ${sg(y)})`;
  function opts(ans, wrongs, fmt = x => String(x), n = 4) {
    const seen = new Set([fmt(ans)]), out = [{ h: fmt(ans), ok: true }];
    for (const w of wrongs) { const s = fmt(w); if (out.length < n && !seen.has(s)) { seen.add(s); out.push({ h: s, ok: false }); } }
    return shuffle(out);
  }
  const fixedOpts = (list, ans) => ({ choices: list.map(x => ({ h: x, ok: x === ans })), fixed: true });
  const lbl = (x, y, t, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.fs || 15}" font-weight="800" text-anchor="${o.a || 'middle'}" fill="${o.c || INK}">${t}</text>`;

  // ------------------------------------------------ koordinat düzlemi
  function duzlem(items, o = {}) {   // items: {pts:[[x,y]...], c, kapali, ad:[...]} | {nokta:[x,y], ad, c} | {dogru:[a,b]}
    const N = o.N || 5, s = o.s || 22, W = (2 * N) * s + 40, O = W / 2, X = x => O + x * s, Y = y => O - y * s;
    let g = '';
    for (let i = -N; i <= N; i++) g += `<line x1="${X(i)}" y1="${Y(-N)}" x2="${X(i)}" y2="${Y(N)}" stroke="#e3e3e3"/><line x1="${X(-N)}" y1="${Y(i)}" x2="${X(N)}" y2="${Y(i)}" stroke="#e3e3e3"/>`;
    g += `<line x1="${X(-N) - 6}" y1="${O}" x2="${X(N) + 8}" y2="${O}" stroke="${INK}" stroke-width="2"/><line x1="${O}" y1="${Y(-N) + 6}" x2="${O}" y2="${Y(N) - 8}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = -N; i <= N; i++) if (i && (N <= 5 || i % 2 === 0)) g += lbl(X(i), O + 14, sg(i), { fs: 10 }) + lbl(O - 8, Y(i) + 4, sg(i), { fs: 10, a: 'end' });
    g += lbl(X(N) + 10, O - 6, 'x', { fs: 13 }) + lbl(O + 10, Y(N) - 2, 'y', { fs: 13 });
    for (const it of items) {
      if (it.dogru) { const [a, b] = it.dogru, x1 = -N - .5, x2 = N + .5; g += `<line x1="${X(x1)}" y1="${Y(a * x1 + b)}" x2="${X(x2)}" y2="${Y(a * x2 + b)}" stroke="${it.c || BLUE}" stroke-width="3"/>`; }
      if (it.pts) { g += `<polygon points="${it.pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="${it.c || COLS[0]}" fill-opacity=".75" stroke="${INK}" stroke-width="2"/>`;
        (it.ad || []).forEach((a, i) => { const [x, y] = it.pts[i]; g += lbl(X(x) + 9, Y(y) - 6, a, { fs: 12 }); }); }
      if (it.nokta) { const [x, y] = it.nokta; g += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${it.c || RED}"/>${it.ad ? lbl(X(x) + 10, Y(y) - 8, it.ad, { fs: 14, c: it.c || RED }) : ''}`; }
    }
    return `<svg viewBox="0 0 ${W} ${W}" width="${Math.min(W, 260)}">${g}</svg>`;
  }

  // ================================================ 8) ÖTELEME VE YANSIMA
  const UCG = () => { const x = R(-4, 1), y = R(-1, 3); let w, c; do { w = R(1, 3); c = R(0, 2); } while (2 * c === w);   // ikizkenar olursa yansıması ötelemeyle aynı görünür
    return [[x, y], [x + w, y], [x + c, y + R(1, 2)]]; };
  const DONUSUM = { id: 'donusum', emoji: '🦢', animal: 'Kuğu Ayna', name: 'Öteleme ve Yansıma',
    lesson: [
      ['Öteleme', `Şekli döndürmeden, belirli bir yönde kaydırmaya <b>öteleme</b> denir. Şeklin boyutu ve yönü değişmez.
       <div class="ex">A(1, 2) noktası 3 birim sağa, 2 birim aşağı ötelenirse<br>x: 1 + 3 = 4 · y: 2 − 2 = 0 → <b>A'(4, 0)</b></div>
       <div class="tip">Sağ/sol x'i, yukarı/aşağı y'yi değiştirir.</div>`],
      ['Eksenlere göre yansıma', `<div class="ex"><b>x eksenine</b> göre yansıma: (x, y) → (x, −y)<br><b>y eksenine</b> göre yansıma: (x, y) → (−x, y)</div>
       <div class="vis">${duzlem([{ pts: [[1, 1], [3, 1], [1, 3]], ad: ['A', 'B', 'C'] }, { pts: [[-1, 1], [-3, 1], [-1, 3]], c: COLS[1], ad: ["A'", "B'", "C'"] }], { s: 18 })}</div>
       <div class="tip">🦢 Ayna der ki: Yansımada aynaya olan uzaklık iki tarafta da aynıdır!</div>`],
      ['Art arda dönüşümler', `Önce birini, sonra diğerini uygula.
       <div class="ex">A(2, 3) → x eksenine göre yansıma → (2, −3) → 1 birim sola öteleme → <b>(1, −3)</b></div>`],
    ],
    gen(d) {
      const ad = (dx, dy) => [dx ? `${Math.abs(dx)} birim ${dx > 0 ? 'sağa' : 'sola'}` : '', dy ? `${Math.abs(dy)} birim ${dy > 0 ? 'yukarı' : 'aşağı'}` : ''].filter(Boolean).join(', ');
      if (d === 1) { const x = R(-4, 4), y = R(-4, 4); let dx, dy; do { dx = R(-4, 4); dy = R(-4, 4); } while ((!dx && !dy) || Math.abs(x + dx) > 6 || Math.abs(y + dy) > 6);
        const a = [x + dx, y + dy];
        return { q: `A${pt(x, y)} noktası <b>${ad(dx, dy)}</b> ötelenirse görüntüsü hangi nokta olur?`, long: true, vis: duzlem([{ nokta: [x, y], ad: 'A' }]),
          choices: opts(pt(...a), [pt(x - dx, y - dy), pt(x + dy, y + dx), pt(x + dx, y - dy), pt(x - dx, y + dy)]), hint: 'Sağa/sola x\'e, yukarı/aşağı y\'ye eklenir.', exp: `x: ${sg(x)} ${dx >= 0 ? '+' : '−'} ${Math.abs(dx)} = ${sg(a[0])}<br>y: ${sg(y)} ${dy >= 0 ? '+' : '−'} ${Math.abs(dy)} = ${sg(a[1])}<br>A'${pt(...a)}` }; }
      if (d === 2) { let x, y; do { x = R(-5, 5); y = R(-5, 5); } while (!x || !y); const ex = chance(.5) ? 'x' : 'y', a = ex === 'x' ? [x, -y] : [-x, y];
        return { q: `A${pt(x, y)} noktasının <b>${ex} eksenine</b> göre yansıması hangisidir?`, long: true, vis: duzlem([{ nokta: [x, y], ad: 'A' }]),
          choices: opts(pt(...a), [pt(-x, -y), ex === 'x' ? pt(-x, y) : pt(x, -y), pt(y, x)]), hint: ex === 'x' ? 'x eksenine göre yansımada y\'nin işareti değişir.' : 'y eksenine göre yansımada x\'in işareti değişir.', exp: `(x, y) → ${ex === 'x' ? '(x, −y)' : '(−x, y)'}: ${pt(...a)}` }; }
      if (chance(.5)) { const P = UCG(), t = R(0, 2); let Q, dog;
        if (t === 0) { const dx = R(1, 3), dy = R(-2, 1); Q = P.map(([x, y]) => [x + dx, y + dy - 0]); dog = 'Öteleme'; }
        else if (t === 1) { Q = P.map(([x, y]) => [x, -y]); dog = 'x eksenine göre yansıma'; } else { Q = P.map(([x, y]) => [-x, y]); dog = 'y eksenine göre yansıma'; }
        if (Q.some(([x, y]) => Math.abs(x) > 5 || Math.abs(y) > 5)) return this.gen(3);
        return { q: 'Turuncu üçgene hangi dönüşüm uygulanınca mavi üçgen elde edilmiştir?', long: true, vis: duzlem([{ pts: P }, { pts: Q, c: COLS[1] }]),
          ...fixedOpts(['Öteleme', 'x eksenine göre yansıma', 'y eksenine göre yansıma'], dog), hint: 'Şekil ters döndü mü? Döndüyse hangi eksene göre?', exp: dog }; }
      const x = R(-4, 4), y = R(-4, 4), ex = chance(.5) ? 'x' : 'y', dx = R(-3, 3) || 2, b = ex === 'x' ? [x, -y] : [-x, y], a = [b[0] + dx, b[1]];
      return { q: `A${pt(x, y)} noktası önce <b>${ex} eksenine göre yansıtılıyor</b>, sonra <b>${Math.abs(dx)} birim ${dx > 0 ? 'sağa' : 'sola'}</b> öteleniyor. Son görüntü hangisi?`, long: true,
        choices: opts(pt(...a), [pt(x + dx, y), pt(b[0] - dx, b[1]), pt(-a[0], a[1]), pt(a[0], -a[1])]), hint: 'Sırayla: önce yansıma, sonra öteleme.', exp: `Yansıma: ${pt(...b)}<br>Öteleme: ${pt(...a)}` };
    } };

  // ================================================ 8) EŞLİK VE BENZERLİK
  function ucgenler(a, b, c, k, adlar = ['A', 'B', 'C', 'D', 'E', 'F'], soru = null) {
    // a: taban, b: sol kenar etiketleri; çizim oranı k
    const s = 16, L = (x0, k2, ad, et) => { const B = 7 * s * k2, H = 5 * s * k2, p = [[x0, 130], [x0 + B, 130], [x0 + B * .35, 130 - H]];
      return `<polygon points="${p.map(q => q.map(r1).join(',')).join(' ')}" fill="${k2 === 1 ? COLS[0] : COLS[1]}" fill-opacity=".7" ${STK}/>` +
        lbl(p[0][0] - 8, p[0][1] + 14, ad[0], { fs: 13 }) + lbl(p[1][0] + 8, p[1][1] + 14, ad[1], { fs: 13 }) + lbl(p[2][0], p[2][1] - 6, ad[2], { fs: 13 }) +
        lbl((p[0][0] + p[1][0]) / 2, 148, et[0], { c: RED }) + lbl((p[1][0] + p[2][0]) / 2 + 12, (p[1][1] + p[2][1]) / 2, et[1], { c: RED, a: 'start' }) + lbl((p[0][0] + p[2][0]) / 2 - 10, (p[0][1] + p[2][1]) / 2, et[2], { c: RED, a: 'end' }); };
    return `<svg viewBox="0 0 330 160" width="320">${L(14, .8, adlar.slice(0, 3), a)}${L(150, 1.3, adlar.slice(3), b)}</svg>`;
  }
  const BENZERLIK = { id: 'benzerlik', emoji: '🦌', animal: 'Geyik Ölçek', name: 'Eşlik ve Benzerlik',
    lesson: [
      ['Eş ve benzer', `Karşılıklı kenarları ve açıları <b>eşit</b> olan üçgenler <b>eş</b> (≅); açıları eşit, kenarları <b>orantılı</b> olanlar <b>benzer</b> (∼) üçgenlerdir.
       <div class="ex">ABC ∼ DEF ise AB/DE = BC/EF = AC/DF = <b>k</b> (benzerlik oranı)</div>`],
      ['Eksik kenarı bul', `<div class="ex">AB = 4, DE = 6 → k = 4/6 = 2/3<br>BC = 8 ise EF = 8 · 6/4 = <b>12</b></div>
       <div class="tip">🦌 Ölçek der ki: Karşılık gelen kenarları doğru eşleştir: harflerin sırası sana yol gösterir!</div>`],
      ['Gölge problemleri', `Aynı anda güneş ışınları aynı açıyla gelir; boy ve gölge üçgenleri benzerdir.
       <div class="ex">2 m'lik çubuğun gölgesi 3 m. Gölgesi 12 m olan ağacın boyu: 2/3 = h/12 → <b>h = 8 m</b></div>`],
    ],
    gen(d) {
      if (d === 1) { const k = pick([2, 3, 4]), a = R(2, 6), b = R(3, 7);
        if (chance(.5)) return { q: `ABC ∼ DEF ve benzerlik oranı ${F(1, k)}. AB = ${a} cm ise DE kaç cm?`, ans: a * k, hint: 'AB/DE = 1/' + k, exp: `DE = ${a} × ${k} = ${a * k} cm`, vis: ucgenler([a, '', ''], ['?', '', ''], 0, k) };
        const ok = chance(.5), m = pick([2, 3]), s1 = [3, 4, 5].map(x => x * R(1, 2)), s2 = s1.map((x, i) => x * m + (ok || i < 2 ? 0 : R(1, 2)));
        return { q: `Kenarları ${s1.join(', ')} ve ${s2.join(', ')} olan iki üçgen benzer midir?`, long: true, ...yesNo(ok), hint: 'Karşılıklı kenarların oranları eşit mi?', exp: s1.map((x, i) => `${s2[i]}/${x}`).join(', ') + (ok ? ` hepsi ${m} → benzer` : ' oranlar eşit değil → benzer değil') }; }
      if (d === 2) { const ab = R(2, 6), k = pick([1.5, 2, 2.5, 3]), de = ab * k, bc = R(3, 8), ef = bc * k; if (!Number.isInteger(de) || !Number.isInteger(ef)) return this.gen(2);
        return { q: `ABC ∼ DEF. AB = ${ab}, DE = ${de}, BC = ${bc} ise EF kaçtır?`, vis: ucgenler([ab, bc, ''], [de, '?', ''], 0, k), ans: ef, hint: 'Önce benzerlik oranını bul: DE/AB', exp: `k = ${de}/${ab} = ${dc(k)}<br>EF = ${bc} × ${dc(k)} = ${ef}` }; }
      const c = R(1, 3), g = R(2, 4), m = R(2, 6), G = g * m, h = c * m;
      return { q: `${c} m boyundaki bir çubuğun gölgesi ${g} m. Aynı anda gölgesi ${G} m olan bir direğin boyu kaç metredir?`, long: true, ans: h, hint: 'Boy/gölge oranı ikisinde aynı.', exp: `${c}/${g} = h/${G} → h = ${G} × ${c} / ${g} = ${h} m` };
    } };

  // ================================================ 8) GRAFİKLER (sütun, çizgi, daire)
  const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  function cizgi(vals, lab, top, step) {
    const W = 300, x0 = 36, y0 = 150, sc = 120 / top, dx = (W - x0 - 14) / (vals.length - 1); let s = '';
    for (let v = 0; v <= top; v += step) s += `<line x1="${x0}" y1="${y0 - v * sc}" x2="${W - 6}" y2="${y0 - v * sc}" stroke="#e3e3e3"/>${lbl(x0 - 6, y0 - v * sc + 4, v, { fs: 11, a: 'end' })}`;
    const P = vals.map((v, i) => [x0 + i * dx, y0 - v * sc]);
    s += `<polyline points="${P.map(p => p.map(r1).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3"/>` + P.map((p, i) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="4.5" fill="${RED}"/>${lbl(p[0], y0 + 16, lab[i], { fs: 11 })}`).join('');
    return `<svg viewBox="0 0 ${W} 172" width="${W}">${s}<line x1="${x0}" y1="${y0}" x2="${W - 6}" y2="${y0}" stroke="${INK}" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="18" stroke="${INK}" stroke-width="2"/></svg>`;
  }
  function pasta(dil) {   // dil: [{ad, a (derece)}]
    let s = '', a0 = -90; const cx = 90, cy = 90, r = 78;
    dil.forEach((d, i) => { const a1 = a0 + d.a, P = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], [x1, y1] = P(a0), [x2, y2] = P(a1), m = P((a0 + a1) / 2);
      s += `<path d="M${cx} ${cy} L${r1(x1)} ${r1(y1)} A${r} ${r} 0 ${d.a > 180 ? 1 : 0} 1 ${r1(x2)} ${r1(y2)} Z" fill="${COLS[i % COLS.length]}" stroke="#fff" stroke-width="2"/>`;
      s += lbl(cx + (m[0] - cx) * .62, cy + (m[1] - cy) * .62 + 5, d.g ? d.a + '°' : '?', { fs: 13 }); a0 = a1; });
    return `<div style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap"><svg viewBox="0 0 180 180" width="170">${s}</svg><div style="font-size:15px;text-align:left">${dil.map((d, i) => `<div><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${COLS[i % COLS.length]};vertical-align:-2px"></span> ${d.ad}</div>`).join('')}</div></div>`;
  }
  const GRAFIK8 = { id: 'grafik8', emoji: '🦃', animal: 'Hindi Çizgi', name: 'Veri Analizi: Grafikler',
    lesson: [
      ['Hangi grafik?', `<div class="ex"><b>Sütun grafiği</b>: grupları karşılaştırır.<br><b>Çizgi grafiği</b>: zamanla değişimi gösterir.<br><b>Daire grafiği</b>: bütünün parçalarını gösterir (toplam 360°).</div>`],
      ['Çizgi grafiği', `<div class="vis">${cizgi([12, 15, 11, 18], ['Pzt', 'Sal', 'Çar', 'Per'], 20, 5)}</div><div class="ex">En büyük artış Çarşamba → Perşembe: 18 − 11 = <b>7</b></div>`],
      ['Daire grafiği', `Dilimin açısı, o grubun bütüne oranını gösterir.
       <div class="ex">120 öğrenci, dilim 90° → 120 × 90/360 = <b>30 öğrenci</b></div>
       <div class="tip">🦃 Çizgi der ki: 360° = hepsi, 180° = yarısı, 90° = dörtte biri!</div>`],
    ],
    gen(d) {
      if (d === 1) { const n = R(5, 7), v = Array.from({ length: n }, () => R(1, 9) * 2), i = R(0, n - 1);   // çift değerler: her nokta bir ızgara çizgisinin üstünde
        return { q: `Grafikte bir haftalık sıcaklıklar (°C) var. <b>${GUN[i]}</b> günü sıcaklık kaç derece?`, long: true, vis: cizgi(v, GUN.slice(0, n), 20, 2), ans: v[i], hint: 'Noktanın hizasından sola bak.', exp: `${GUN[i]}: ${v[i]} °C` }; }
      if (d === 2) { const N = pick([36, 72, 120, 180, 240, 360]), angs = []; let left = 360; const k = R(3, 4);
        for (let i = 0; i < k - 1; i++) { const a = pick([30, 45, 60, 90, 120].filter(x => x < left - 30)); angs.push(a); left -= a; } angs.push(left);
        if (angs.some(a => (N * a) % 360) || new Set(angs).size < angs.length - 1) return this.gen(2);
        const ADS = shuffle(['Futbol', 'Basketbol', 'Yüzme', 'Voleybol', 'Tenis']), j = R(0, k - 1), dil = angs.map((a, i) => ({ ad: ADS[i], a, g: true }));
        return { q: `Daire grafiği ${N} öğrencinin sevdiği sporları gösteriyor. <b>${ADS[j]}</b> sevenler kaç kişi?`, long: true, vis: pasta(dil), ans: N * angs[j] / 360, hint: `${N} × ${angs[j]} / 360`, exp: `${N} × ${angs[j]}° / 360° = ${N * angs[j] / 360}` }; }
      if (chance(.4)) { const s = pick([['Bir bitkinin 6 hafta boyunca boyunun değişimi', 'Çizgi grafiği'], ['Sınıftaki öğrencilerin en sevdiği 4 meyvenin sayıları', 'Sütun grafiği'], ['Aile bütçesinin harcama kalemlerine göre dağılımı (bütünün parçaları)', 'Daire grafiği'], ['Bir şehrin yıllara göre nüfusu', 'Çizgi grafiği'], ['Okuldaki öğrencilerin yüzde kaçının hangi ulaşım aracını kullandığı', 'Daire grafiği']]);
        return { q: `${s[0]} için en uygun grafik hangisi?`, long: true, ...fixedOpts(['Sütun grafiği', 'Çizgi grafiği', 'Daire grafiği'], s[1]), hint: 'Zamanla değişim → çizgi, bütünün parçaları → daire, karşılaştırma → sütun.', exp: s[1] }; }
      const n = 6, v = Array.from({ length: n }, () => R(1, 9) * 2), ds =   /* çift değerler + 2'lik ızgara: artışlar çizgiden okunur, en büyük artış diğerlerinden en az 2 fazla */ v.slice(1).map((x, i) => x - v[i]), m = Math.max(...ds); if (m <= 0 || ds.filter(x => x === m).length > 1) return this.gen(3);
      const i = ds.indexOf(m), cev = `${GUN[i]} → ${GUN[i + 1]}`;
      return { q: 'Sıcaklık en çok hangi iki gün arasında arttı?', vis: cizgi(v, GUN.slice(0, n), 20, 2), choices: opts(cev, ds.map((_, k) => `${GUN[k]} → ${GUN[k + 1]}`)), hint: 'En dik çıkan çizgi parçasını bul.', exp: `${cev}: ${v[i]} → ${v[i + 1]} (+${m})` };
    } };

  // ================================================ 8) KOORDİNAT SİSTEMİ VE DOĞRU
  const den = (a, b) => `y = ${a === 1 ? '' : a === -1 ? '−' : sg(a)}x${b ? (b > 0 ? ' + ' + b : ' − ' + (-b)) : ''}`;
  const KOORDINAT = { id: 'koordinat', emoji: '🐋', animal: 'Balina Eksen', name: 'Koordinat Sistemi & Doğru',
    lesson: [
      ['Sıralı ikili', `Bir noktanın yeri <b>(x, y)</b> ile verilir: önce yatay (x), sonra dikey (y).
       <div class="vis">${duzlem([{ nokta: [3, 2], ad: 'A(3, 2)' }, { nokta: [-2, -3], ad: 'B(−2, −3)', c: BLUE }], { s: 18 })}</div>`],
      ['Tablo ve denklem', `<b>y = 2x + 1</b> için: x = 0 → y = 1, x = 1 → y = 3, x = 2 → y = 5. Bu noktalar bir <b>doğru</b> üzerindedir.
       <div class="tip">🐋 Eksen der ki: Bir nokta doğrunun üstünde mi? x'i denklemde yerine koy, y tutuyor mu bak!</div>`],
      ['Gerçek hayat', `Taksi: açılış 15 TL, km başına 10 TL → <b>y = 10x + 15</b>. 7 km: 10·7 + 15 = <b>85 TL</b>`],
    ],
    gen(d) {
      if (d === 1) { let x, y; do { x = R(-5, 5); y = R(-5, 5); } while (!x || !y);
        if (chance(.5)) return { q: 'A noktasının koordinatları hangisidir?', vis: duzlem([{ nokta: [x, y], ad: 'A' }]), choices: opts(pt(x, y), [pt(y, x), pt(-x, y), pt(x, -y), pt(-y, -x)]), hint: 'Önce x (yatay), sonra y (dikey).', exp: `A${pt(x, y)}` };
        const b = x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
        return { q: `${pt(x, y)} noktası kaçıncı bölgededir?`, ...fixedOpts(['1. bölge', '2. bölge', '3. bölge', '4. bölge'], b + '. bölge'), hint: '1. bölge (+,+), 2. bölge (−,+), 3. bölge (−,−), 4. bölge (+,−)', exp: `x ${x > 0 ? 'pozitif' : 'negatif'}, y ${y > 0 ? 'pozitif' : 'negatif'} → ${b}. bölge` }; }
      if (d === 2) { const a = R(-3, 3) || 2, b = R(-5, 5), x = R(-3, 4);
        if (chance(.5)) return { q: `${den(a, b)} doğrusunda x = ${sg(x)} iken y kaçtır?`, ans: a * x + b, hint: 'x yerine sayıyı yaz.', exp: `y = ${sg(a)} · ${pn(x)} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${sg(a * x + b)}` };
        const ok = chance(.5), y = a * x + b + (ok ? 0 : pick([-2, -1, 1, 2]));
        return { q: `${pt(x, y)} noktası ${den(a, b)} doğrusu üzerinde midir?`, ...yesNo(ok), hint: 'x\'i yerine koy, bulduğun y ile karşılaştır.', exp: `${sg(a)} · ${pn(x)} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${sg(a * x + b)} ${ok ? '= y → üzerinde' : `≠ ${sg(y)} → üzerinde değil`}` }; }
      if (chance(.5)) { const a = pick([-2, -1, 1, 2, 3]), b = R(-3, Math.min(3, 5 - a));   // (1, a+b) noktası 5'lik ızgaranın dışına taşmasın
        return { q: 'Grafiği verilen doğrunun denklemi hangisidir?', vis: duzlem([{ dogru: [a, b] }, { nokta: [0, b] }, { nokta: [1, a + b] }]), choices: opts(den(a, b), [den(-a, b), den(a, -b), den(b || 1, a), den(a + 1, b)]),
          hint: 'y eksenini kestiği yer sabit terim; x 1 artınca y kaç artıyor?', exp: `y eksenini ${sg(b)}'de kesiyor, x 1 artınca y ${sg(a)} değişiyor → ${den(a, b)}` }; }
      const ac = R(10, 20), km = R(6, 12), x = R(3, 15), ad = pick([['Taksi', 'açılış', 'km başına', 'km'], ['Otopark', 'giriş', 'saat başına', 'saat'], ['Sinema kulübü', 'üyelik', 'film başına', 'film']]);
      return { q: `${ad[0]}: ${ad[1]} ücreti ${ac} TL, ${ad[2]} ${km} TL. ${x} ${ad[3]} için kaç TL ödenir?`, long: true, ans: ac + km * x, hint: `y = ${km}x + ${ac}`, exp: `${km} · ${x} + ${ac} = ${ac + km * x} TL` };
    } };

  // ================================================ 8) KAREKÖK: İRRASYONEL, ONDALIK, a√b
  const kok = (a, b) => `${a === 1 ? '' : a}√${b}`;
  const sadele = n => { let a = 1, b = n; for (let k = 2; k * k <= b; k++) while (b % (k * k) === 0) { b /= k * k; a *= k; } return [a, b]; };
  const KAREKOK2 = { id: 'karekok2', emoji: '🦏', animal: 'Gergedan Kök', name: 'Karekök: İrrasyonel & a√b',
    lesson: [
      ['İrrasyonel sayılar', `Tam kare olmayan doğal sayıların karekökü kesir olarak yazılamaz: <b>irrasyonel</b>dir.
       <div class="ex">√16 = 4 (rasyonel) · √15 ≈ 3,87 (irrasyonel)<br>√15, 3 ile 4 arasındadır çünkü 9 &lt; 15 &lt; 16.</div>`],
      ['a√b biçimi', `<div class="ex">√72 = √(36 · 2) = <b>6√2</b><br>3√5 = √(9 · 5) = <b>√45</b></div><div class="tip">🦏 Kök der ki: İçeriden en büyük tam kare çarpanı çıkar!</div>`],
      ['Ondalık ve işlemler', `<div class="ex">√0,49 = 0,7 · √0,0025 = 0,05<br>√12 · √3 = √36 = 6 · √50 ÷ √2 = √25 = 5</div>`],
    ],
    gen(d) {
      if (d === 1) { if (chance(.5)) { const sq = R(2, 12) ** 2, ir = shuffle([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 18, 20].slice()).slice(0, 3), irr = chance(.5);
          const good = irr ? `√${ir[0]}` : `√${sq}`, bad = irr ? [R(2, 12) ** 2, (R(2, 12)) ** 2, R(2, 9) ** 2].map(x => `√${x}`) : ir.map(x => `√${x}`);
          return { q: `Hangisi ${irr ? 'irrasyonel' : 'rasyonel'} bir sayıdır?`, choices: opts(good, bad), hint: 'Kök içi tam kare mi?', exp: irr ? `${ir[0]} tam kare değil → √${ir[0]} irrasyonel` : `√${sq} = ${Math.sqrt(sq)} → rasyonel` }; }
        let n; do { n = R(3, 120); } while (Number.isInteger(Math.sqrt(n))); const a = Math.floor(Math.sqrt(n));
        return { q: `√${n} hangi iki ardışık tam sayı arasındadır?`, choices: opts(`${a} ile ${a + 1}`, [`${a - 1} ile ${a}`, `${a + 1} ile ${a + 2}`, `${Math.floor(n / 2)} ile ${Math.floor(n / 2) + 1}`]), hint: 'Yakınındaki tam kareleri bul.', exp: `${a * a} &lt; ${n} &lt; ${(a + 1) ** 2} → ${a} &lt; √${n} &lt; ${a + 1}` }; }
      if (d === 2) { const t = R(0, 2);
        if (t === 0) { const k = pick([2, 3, 5, 6, 7]), a = R(2, 6), n = a * a * k; return { q: `√${n} sayısının a√b biçimi hangisidir?`, choices: opts(kok(a, k), [kok(k, a), kok(a * a, k), kok(a, k * a), kok(Math.max(2, a - 1), k + 1)]), hint: 'Kök içinden en büyük tam kare çarpanı çıkar.', exp: `√${n} = √(${a * a} · ${k}) = ${kok(a, k)}` }; }
        if (t === 1) { const a = R(2, 7), k = pick([2, 3, 5, 6, 7, 10]); return { q: `${kok(a, k)} = √? &nbsp; ? kaçtır?`, ans: a * a * k, hint: 'Katsayının karesini köke al.', exp: `${a}² · ${k} = ${a * a * k}` }; }
        const v = R(1, 9), b = pick([10, 100]); return { q: `√${dc((v * v) / (b * b))} kaçtır?`, choices: opts(dc(v / b), [dc(v / b / 10), dc(v / b * 10), dc((v * v) / b), dc((v + 1) / b)]), hint: 'Ondalığı kesre çevir: pay ve paydanın karekökü.', exp: `√(${v * v}/${b * b}) = ${v}/${b} = ${dc(v / b)}` };
      }
      const t = R(0, 2);
      if (t === 0) { const k = pick([2, 3, 5, 6]), a = R(1, 4), b = R(1, 4); return { q: `√${a * a * k} · √${b * b * k} = ?`, ans: a * b * k, hint: 'Kök içlerini çarp.', exp: `√${a * a * k * b * b * k} = ${a * b * k}` }; }
      if (t === 1) { const k = pick([2, 3, 5]), a = R(2, 6); return { q: `√${a * a * k} ÷ √${k} = ?`, ans: a, hint: 'Kök içlerini böl.', exp: `√${a * a * k / k} = √${a * a} = ${a}` }; }
      let n; do { n = R(8, 98); } while (sadele(n)[1] === n || sadele(n)[1] === 1); const [, b] = sadele(n);
      return { q: `√${n} ile çarpımı bir doğal sayı olan <b>en küçük</b> doğal sayı kaçtır?`, long: true, ans: b, hint: `√${n}'i a√b biçiminde yaz.`, exp: `√${n} = ${kok(...sadele(n))} → √${b} ile çarpmalı: en küçük ${b}` };
    } };

  // ================================================ 8) ARALARINDA ASAL, ONDALIK ÇÖZÜMLEME, EŞİTSİZLİK
  function sdogru(a, op) {   // sayı doğrusu üzerinde eşitsizlik
    const x0 = 20, W = 300, s = 26, mid = W / 2, X = v => mid + (v - a) * s, kapali = op.includes('≤') || op.includes('≥'), sag = op.includes('>');
    let g = `<line x1="${x0}" y1="40" x2="${W - 10}" y2="40" stroke="${INK}" stroke-width="2"/>`;
    for (let v = a - 5; v <= a + 5; v++) g += `<line x1="${X(v)}" y1="34" x2="${X(v)}" y2="46" stroke="${INK}" stroke-width="2"/>${lbl(X(v), 66, sg(v), { fs: 12 })}`;
    g += `<line x1="${X(a)}" y1="40" x2="${sag ? W - 12 : x0 + 2}" y2="40" stroke="${RED}" stroke-width="6"/><circle cx="${X(a)}" cy="40" r="7" fill="${kapali ? RED : '#fff'}" stroke="${RED}" stroke-width="3"/>`;
    return `<svg viewBox="0 0 ${W} 76" width="${W}">${g}</svg>`;
  }
  const SAYI8 = { id: 'sayi8', emoji: '🐗', animal: 'Yaban Domuzu Asal', name: 'Aralarında Asal, Çözümleme & Eşitsizlik',
    lesson: [
      ['Aralarında asal', `1'den başka ortak böleni olmayan sayılar <b>aralarında asal</b>dır. EBOB'ları 1'dir.
       <div class="ex">8 ve 15 → aralarında asal (ikisi de asal değil!)<br>12 ve 18 → değil (ortak bölen 6)</div>`],
      ['Ondalık çözümleme', `<div class="ex">4,307 = 4 · 10${'<sup>0</sup>'} + 3 · 10<sup>−1</sup> + 0 · 10<sup>−2</sup> + 7 · 10<sup>−3</sup></div>`],
      ['Eşitsizlik ve sayı doğrusu', `<div class="ex">x &gt; 2: boş daire, sağa · x ≥ 2: dolu daire, sağa<br>"en az 18" → x ≥ 18 · "en çok 40" → x ≤ 40</div>
       <div class="vis">${sdogru(2, '≥')}</div><div class="tip">🐗 Asal der ki: Dolu daire "eşit de olabilir" demek!</div>`],
    ],
    gen(d) {
      if (d === 1) { const pairs = [], bads = []; while (pairs.length < 1 || bads.length < 3) { const a = R(4, 30), b = R(4, 30); if (a === b) continue; (gcd(a, b) === 1 ? pairs : bads).push(`${a} ve ${b}`); }
        if (chance(.5)) return { q: 'Hangi sayı ikilisi aralarında asaldır?', choices: opts(pairs[0], bads), hint: 'Ortak bölenleri ara; yalnızca 1 olmalı.', exp: `${pairs[0]}: ortak bölen yalnızca 1` };
        const a = R(4, 40), b = R(4, 40); if (a === b) return this.gen(1); const ok = gcd(a, b) === 1;
        return { q: `${a} ve ${b} aralarında asal mıdır?`, ...yesNo(ok), hint: 'EBOB\'unu bul.', exp: `EBOB(${a}, ${b}) = ${gcd(a, b)} → ${ok ? 'aralarında asal' : 'aralarında asal değil'}` }; }
      if (d === 2) { const ds = [R(1, 9), R(0, 9), R(0, 9), R(1, 9)], v = ds[0] + ds[1] / 10 + ds[2] / 100 + ds[3] / 1000, P10 = k => `10<sup>${k < 0 ? '−' + -k : k}</sup>`;
        const coz = (arr, ks) => arr.map((x, i) => `${x} · ${P10(ks[i])}`).join(' + ');
        if (chance(.5)) return { q: `${dc(v)} sayısının çözümlenmiş biçimi hangisidir?`, long: true, choices: opts(coz(ds, [0, -1, -2, -3]), [coz(ds, [1, 0, -1, -2]), coz(ds, [0, 1, 2, 3]), coz(ds.slice().reverse(), [0, -1, -2, -3])]), hint: 'Virgülden sonraki ilk basamak 10⁻¹.', exp: coz(ds, [0, -1, -2, -3]) };
        return { q: `${coz(ds, [1, -1, -2, -3])} = ?`, long: true, choices: opts(dc(ds[0] * 10 + ds[1] / 10 + ds[2] / 100 + ds[3] / 1000), [dc(v), dc(ds[0] * 10 + ds[1] + ds[2] / 10 + ds[3] / 100), dc(ds[0] * 100 + ds[1] / 10 + ds[2] / 100 + ds[3] / 1000)]), hint: '10¹ = 10, 10⁻¹ = 0,1 …', exp: dc(ds[0] * 10 + ds[1] / 10 + ds[2] / 100 + ds[3] / 1000) }; }
      if (chance(.55)) { const a = R(-3, 6), op = pick(['>', '≥', '<', '≤']);
        return { q: 'Sayı doğrusunda gösterilen eşitsizlik hangisidir?', vis: sdogru(a, op), ...fixedOpts(['>', '≥', '<', '≤'].map(o => `x ${o} ${sg(a)}`), `x ${op} ${sg(a)}`), hint: 'Daire dolu mu boş mu? Ok hangi yöne?', exp: `${op.includes('=') || op === '≥' || op === '≤' ? 'Dolu' : 'Boş'} daire, ${op.includes('>') ? 'sağa' : 'sola'} → x ${op} ${sg(a)}` }; }
      const s = pick([['Ehliyet almak için yaş <b>en az 18</b> olmalı.', 'x ≥ 18'], ['Asansör <b>en çok 8</b> kişi taşır.', 'x ≤ 8'], ['Sınavı geçmek için puan <b>50\'den fazla</b> olmalı.', 'x > 50'], ['Hız <b>90 km/sa\'ten az</b> olmalı.', 'x < 90'], ['Çanta <b>en fazla 5 kg</b> olabilir.', 'x ≤ 5']]);
      const n = s[1].split(' ')[2]; return { q: `${s[0]} Bu durumu x ile gösteren eşitsizlik hangisi?`, long: true, ...fixedOpts(['>', '≥', '<', '≤'].map(o => `x ${o} ${n}`), s[1]), hint: '"en az" → ≥, "en çok" → ≤, "fazla" → >, "az" → <', exp: s[1] };
    } };

  // ================================================ 8) PİRAMİT, KONİ, AÇINIM
  const poly = (pts, f, extra = '') => `<polygon points="${pts.map(p => p.map(r1).join(',')).join(' ')}" fill="${f}" ${STK}${extra}/>`;
  function acinim(k) {
    let s = '';
    if (k === 'silindir') s = `<circle cx="110" cy="30" r="22" fill="${COLS[1]}" ${STK}/><rect x="40" y="52" width="140" height="70" fill="${COLS[0]}" ${STK}/><circle cx="110" cy="144" r="22" fill="${COLS[1]}" ${STK}/>`;
    else if (k === 'koni') s = `<path d="M110 8 L55 88 A97 97 0 0 0 165 88 Z" fill="${COLS[0]}" ${STK}/><circle cx="110" cy="138" r="24" fill="${COLS[1]}" ${STK}/>`;
    else if (k === 'piramit') { const a = 40, c = [90, 60]; s = poly([[c[0], c[1]], [c[0] + a, c[1]], [c[0] + a, c[1] + a], [c[0], c[1] + a]], COLS[1]) + poly([[c[0], c[1]], [c[0] + a, c[1]], [c[0] + a / 2, c[1] - 40]], COLS[0]) + poly([[c[0] + a, c[1]], [c[0] + a, c[1] + a], [c[0] + a + 40, c[1] + a / 2]], COLS[0]) + poly([[c[0], c[1] + a], [c[0] + a, c[1] + a], [c[0] + a / 2, c[1] + a + 40]], COLS[0]) + poly([[c[0], c[1]], [c[0], c[1] + a], [c[0] - 40, c[1] + a / 2]], COLS[0]); }
    else if (k === 'ucprizma') s = poly([[40, 60], [180, 60], [180, 110], [40, 110]], COLS[0]) + `<line x1="40" y1="85" x2="180" y2="85" stroke="${INK}" stroke-width="2"/>` + poly([[40, 60], [40, 110], [10, 85]], COLS[1]) + poly([[180, 60], [180, 110], [210, 85]], COLS[1]);
    else if (k === 'kup') { const a = 34, x = 60, y = 20; [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].forEach(([i, j]) => s += poly([[x + i * a, y + j * a], [x + (i + 1) * a, y + j * a], [x + (i + 1) * a, y + (j + 1) * a], [x + i * a, y + (j + 1) * a]], COLS[(i + j) % 3])); }
    return `<svg viewBox="0 0 220 172" width="210">${s}</svg>`;
  }
  const AD_C = { silindir: 'Silindir', koni: 'Koni', piramit: 'Kare piramit', ucprizma: 'Üçgen prizma', kup: 'Küp' };
  const PIRAMIT = { id: 'piramit', emoji: '🦈', animal: 'Köpekbalığı Tepe', name: 'Piramit, Koni & Açınım',
    lesson: [
      ['Piramit ve koni', `<b>Piramit</b>: tabanı çokgen, yan yüzleri bir tepe noktasında birleşen üçgenler. <b>Koni</b>: tabanı daire, yan yüzü eğri.
       <div class="ex">Kare piramit: 5 yüz, 5 köşe, 8 ayrıt<br>Üçgen piramit: 4 yüz, 4 köşe, 6 ayrıt</div>`],
      ['Açınımlar', `<div class="vis">${row(acinim('silindir'), acinim('koni'))}</div><div class="ex">Silindir: 2 daire + 1 dikdörtgen · Koni: 1 daire + 1 daire dilimi</div>`],
      ['Silindirin yüzey alanı', `<div class="ex">Toplam alan = 2 · πr² + 2πr · h<br>r = 3, h = 5, π = 3 → 2·27 + 2·3·3·5 = 54 + 90 = <b>144</b></div>
       <div class="tip">🦈 Tepe der ki: Dikdörtgenin uzun kenarı, tabandaki dairenin çevresidir!</div>`],
    ],
    gen(d) {
      if (d === 1) { const k = pick(['kare', 'ucgen', 'besgen', 'altigen']), n = { kare: 4, ucgen: 3, besgen: 5, altigen: 6 }[k], w = R(0, 2), ad = ['yüzü', 'köşesi', 'ayrıtı'][w], v = [n + 1, n + 1, 2 * n][w];
        if (chance(.3)) return { q: 'Koninin tabanı hangi şekildir?', ...fixedOpts(['Daire', 'Üçgen', 'Kare', 'Dikdörtgen'], 'Daire'), hint: 'Dondurma külahını ters çevir.', exp: 'Koninin tabanı dairedir.' };
        return { q: `Tabanı ${{ kare: 'kare', ucgen: 'üçgen', besgen: 'beşgen', altigen: 'altıgen' }[k]} olan piramidin kaç ${ad} vardır?`, ans: v, hint: `Taban ${n} kenarlı: yan yüz sayısı da ${n}.`, exp: `${n} yan yüz + 1 taban = ${n + 1} yüz · ${n} + 1 tepe = ${n + 1} köşe · ${n} taban + ${n} yan = ${2 * n} ayrıt` }; }
      if (d === 2) { const k = pick(['silindir', 'koni', 'piramit', 'ucprizma', 'kup']);
        return { q: 'Bu açınım hangi cisme aittir?', vis: acinim(k), ...fixedOpts(Object.values(AD_C), AD_C[k]), hint: 'Kaç taban var, yan yüzler hangi şekilde?', exp: AD_C[k] }; }
      const r = R(1, 5), h = R(2, 10), t = R(0, 1);
      if (t === 0) return { q: `Yarıçapı ${r} cm, yüksekliği ${h} cm olan silindirin <b>toplam yüzey alanı</b> kaç cm²? (π = 3)`, long: true, ans: 2 * 3 * r * r + 2 * 3 * r * h, hint: '2πr² + 2πrh', exp: `2 · 3 · ${r}² + 2 · 3 · ${r} · ${h} = ${6 * r * r} + ${6 * r * h} = ${6 * r * r + 6 * r * h}` };
      return { q: `Yarıçapı ${r} cm, yüksekliği ${h} cm olan silindirin açınımındaki dikdörtgenin taban çevresine eşit olan kenarı kaç cm? (π = 3)`, long: true, ans: 6 * r, hint: 'Taban çevresi: 2πr', exp: `2 · 3 · ${r} = ${6 * r} cm` };
    } };

  // ================================================ 7) YAMUK VE EŞKENAR DÖRTGEN ALANI
  function yamukSVG(a, c, h) { const s = 14, B = a * s, T = c * s, H = h * s, x0 = 20, y0 = 20 + H, off = (B - T) / 2;
    return `<svg viewBox="0 0 ${B + 40} ${H + 50}" width="${Math.min(260, B + 40)}">${poly([[x0, y0], [x0 + B, y0], [x0 + off + T, y0 - H], [x0 + off, y0 - H]], COLS[0])}<line x1="${x0 + off}" y1="${y0 - H}" x2="${x0 + off}" y2="${y0}" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>
      ${lbl(x0 + B / 2, y0 + 18, a)}${lbl(x0 + off + T / 2, y0 - H - 6, c)}${lbl(x0 + off + 6, y0 - H / 2 + 4, h, { c: RED, a: 'start' })}</svg>`; }
  function eskenarSVG(e, f) { const s = 12, E = e * s / 2, Fh = f * s / 2, cx = E + 20, cy = Fh + 14;
    return `<svg viewBox="0 0 ${2 * E + 40} ${2 * Fh + 28}" width="${Math.min(260, 2 * E + 40)}">${poly([[cx - E, cy], [cx, cy - Fh], [cx + E, cy], [cx, cy + Fh]], COLS[3])}<line x1="${cx - E}" y1="${cy}" x2="${cx + E}" y2="${cy}" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/><line x1="${cx}" y1="${cy - Fh}" x2="${cx}" y2="${cy + Fh}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="5 4"/>
      ${lbl(cx + E / 2, cy - 6, e, { c: RED })}${lbl(cx + 8, cy + Fh / 2, f, { c: BLUE, a: 'start' })}</svg>`; }
  const ALAN7 = { id: 'alan7', emoji: '🦞', animal: 'Istakoz Kıskaç', name: 'Yamuk & Eşkenar Dörtgen Alanı',
    lesson: [
      ['Yamuk', `Yamuğun alanı: <b>(alt taban + üst taban) / 2 × yükseklik</b>
       <div class="vis">${yamukSVG(10, 6, 4)}</div><div class="ex">(10 + 6) / 2 × 4 = <b>32</b> birimkare</div>`],
      ['Eşkenar dörtgen', `Alanı: <b>köşegenlerin çarpımı / 2</b>
       <div class="vis">${eskenarSVG(10, 6)}</div><div class="ex">10 × 6 / 2 = <b>30</b> birimkare</div>
       <div class="tip">🦞 Kıskaç der ki: Eşkenar dörtgenin köşegenleri birbirini dik keser!</div>`],
    ],
    gen(d) {
      const t = d === 1 ? R(0, 1) : d === 2 ? R(0, 1) : 2;
      if (t === 0) { let a, c, h; do { a = R(6, 16); c = R(2, a - 2); h = R(2, 9); } while ((a + c) * h % 2);
        if (d === 1) return { q: 'Yamuğun alanı kaç birimkaredir?', vis: yamukSVG(a, c, h), ans: (a + c) * h / 2, hint: '(alt + üst) / 2 × yükseklik', exp: `(${a} + ${c}) / 2 × ${h} = ${(a + c) * h / 2}` };
        return { q: `Alanı ${(a + c) * h / 2} cm² olan yamuğun tabanları ${a} cm ve ${c} cm ise yüksekliği kaç cm?`, long: true, ans: h, hint: 'Alan = (a + c)/2 × h → h = 2 · Alan / (a + c)', exp: `h = 2 · ${(a + c) * h / 2} / ${a + c} = ${h}` }; }
      if (t === 1) { let e, f; do { e = R(4, 16); f = R(4, 14); } while (e * f % 2);
        if (d === 1) return { q: 'Eşkenar dörtgenin alanı kaç birimkaredir?', vis: eskenarSVG(e, f), ans: e * f / 2, hint: 'Köşegenler çarpımı / 2', exp: `${e} × ${f} / 2 = ${e * f / 2}` };
        return { q: `Alanı ${e * f / 2} cm² olan eşkenar dörtgenin bir köşegeni ${e} cm ise diğer köşegeni kaç cm?`, long: true, ans: f, hint: 'f = 2 · Alan / e', exp: `2 · ${e * f / 2} / ${e} = ${f}` }; }
      const a = R(8, 14), c = R(3, a - 3), h = R(3, 6) * 2, kg = R(2, 5) * 10;
      return { q: `Tabanları ${a} m ve ${c} m, yüksekliği ${h} m olan yamuk biçimindeki bahçenin her m²'sine ${kg} TL'lik çim ekilecek. Toplam kaç TL?`, long: true, ans: (a + c) * h / 2 * kg, hint: 'Önce alanı bul.', exp: `Alan = (${a} + ${c}) / 2 × ${h} = ${(a + c) * h / 2} m²<br>× ${kg} = ${nb((a + c) * h / 2 * kg)} TL` };
    } };

  // ================================================ 7) HACİM BİRİMLERİ & KÜP YAPILARI
  function kupYapi(H) {   // H: [[h,...],...] satır (derinlik) × sütun yükseklikleri, izometrik
    const a = 22, ox = 120, oy = 150, P = (x, y, z) => [ox + (x - y) * a * .87, oy + (x + y) * a * .5 - z * a];
    const face = (pts, f) => `<polygon points="${pts.map(p => p.map(r1).join(',')).join(' ')}" fill="${f}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    let s = ''; const D = H.length, W = H[0].length;
    for (let y = D - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) for (let z = 0; z < H[y][x]; z++) {
      // görünür yüzler: üst, sol-ön, sağ-ön (arkadan öne çizim)
    }
    const cubes = []; for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) for (let z = 0; z < H[y][x]; z++) cubes.push([x, y, z]);
    cubes.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]).forEach(([x, y, z]) => {
      s += face([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#ffd27a');
      s += face([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#f39a3c');
      s += face([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], '#ffb15c');
    });
    return `<svg viewBox="0 0 240 200" width="220">${s}</svg>`;
  }
  const HACIM7 = { id: 'hacim7', emoji: '🐃', animal: 'Manda Kutu', name: 'Hacim Birimleri & Küp Yapıları',
    lesson: [
      ['Birim küpler', `Bir yapının hacmi, içindeki <b>birim küp</b> sayısıdır. Görünmeyen (arkada, altta) küpleri de say!
       <div class="vis">${kupYapi([[2, 1], [1, 1]])}</div><div class="ex">Bu yapıda <b>5</b> birim küp var.</div>`],
      ['Hacim birimleri', `<div class="ex">1 m³ = 1000 dm³ · 1 dm³ = 1000 cm³<br><b>1 dm³ = 1 L</b> · 1 cm³ = 1 mL</div>
       <div class="tip">🐃 Kutu der ki: Hacim birimleri biner biner büyür!</div>`],
    ],
    gen(d) {
      if (d === 1) { const D = R(1, 2), W = R(2, 3); let H;
        // İki sıralı yapıda arka sütun, önündeki ve çaprazındaki sütundan alçaksa çizimde tamamen gizlenir: o durumda yeniden üret
        do { H = Array.from({ length: D }, () => Array.from({ length: W }, () => R(1, 3))); } while (D === 2 && !H[0].every((h, x) => h >= H[1][x] && (x + 1 >= W || h >= H[1][x + 1])));
        const n = H.flat().reduce((a, b) => a + b, 0);
        return { q: 'Yapıda kaç birim küp vardır? (Görünmeyen küpler yok; her sütun yerden başlar.)', long: true, vis: kupYapi(H), ans: n, hint: 'Sütun sütun say: her sütunun yüksekliği.', exp: `${H.flat().join(' + ')} = ${n}` }; }
      if (d === 2) { const t = R(0, 2);
        if (t === 0) { const v = R(2, 9); return { q: `${v} dm³ kaç cm³'tür?`, ans: v * 1000, hint: '1 dm³ = 1000 cm³', exp: `${v} × 1000 = ${nb(v * 1000)} cm³` }; }
        if (t === 1) { const v = R(1, 9) * 500; return { q: `${nb(v)} cm³ kaç litredir?`, choices: opts(dc(v / 1000), [dc(v / 100), dc(v / 10000), dc(v)]), hint: '1000 cm³ = 1 dm³ = 1 L', exp: `${nb(v)} cm³ = ${dc(v / 1000)} dm³ = ${dc(v / 1000)} L` }; }
        const v = R(2, 6); return { q: `${v} m³ kaç dm³'tür?`, ans: v * 1000, hint: '1 m³ = 1000 dm³', exp: `${v} × 1000 = ${nb(v * 1000)} dm³` }; }
      const a = R(2, 6), b = R(2, 6), c = R(2, 5); if (chance(.5)) { const k = a * b * c;
        return { q: `Ayrıtları ${a} cm, ${b} cm, ${c} cm olan kutuyu tamamen doldurmak için 1 cm³'lük kaç küp gerekir?`, long: true, ans: k, hint: 'Hacim = a × b × c', exp: `${a} × ${b} × ${c} = ${k}` }; }
      const A = R(2, 5) * 10, B2 = R(2, 5) * 10, C = R(1, 4) * 10, L = A * B2 * C / 1000;
      return { q: `İç ölçüleri ${A} cm × ${B2} cm × ${C} cm olan akvaryum kaç litre su alır?`, long: true, ans: L, hint: 'cm³ → L için 1000\'e böl.', exp: `${A} × ${B2} × ${C} = ${nb(A * B2 * C)} cm³ = ${L} L` };
    } };

  // ================================================ 7) TÜMLEYEN VE AYRIK OLAYLAR, OLASILIK KARŞILAŞTIRMA
  const torba = (k, m, y) => `<div style="font-size:26px;letter-spacing:2px;max-width:300px;margin:auto">${'🔴'.repeat(k)}${'🔵'.repeat(m)}${'🟢'.repeat(y || 0)}</div>`;
  const OLAY7 = { id: 'olay7', emoji: '🐠', animal: 'Balık Şans', name: 'Tümleyen & Ayrık Olaylar',
    lesson: [
      ['Tümleyen olay', `Bir olayın <b>olmaması</b>, tümleyen olaydır. P(A) + P(A') = 1
       <div class="ex">Kırmızı çekme olasılığı ${F(3, 8)} ise kırmızı çekmeme olasılığı 1 − ${F(3, 8)} = <b>${F(5, 8)}</b></div>`],
      ['Ayrık olaylar', `Aynı anda gerçekleşemeyen olaylar <b>ayrık</b>tır.
       <div class="ex">Zar: "2 gelmesi" ile "5 gelmesi" ayrık ✔️<br>"çift gelmesi" ile "4 gelmesi" ayrık değil ✖️ (4 çifttir)</div>`],
      ['Karşılaştırma', `Olasılığı büyük olan olay daha olasıdır.
       <div class="tip">🐠 Şans der ki: Kesirleri karşılaştırırken paydaları eşitle!</div>`],
    ],
    gen(d) {
      if (d === 1) { const k = R(1, 6), m = R(1, 6), n = k + m;
        return { q: 'Torbadan rastgele bir top çekiliyor. Kırmızı <b>gelmeme</b> olasılığı nedir?', vis: torba(k, m), choices: opts(fracText(m, n), [fracText(k, n), fracText(m, k + n + 1), fracText(1, n)].filter(x => x !== fracText(m, n))), hint: '1 − P(kırmızı)', exp: `1 − ${F(k, n)} = ${fracText(m, n)}` }; }
      if (d === 2) { const S = pick([['2 gelmesi', '5 gelmesi', true], ['çift sayı gelmesi', '4 gelmesi', false], ['tek sayı gelmesi', 'çift sayı gelmesi', true], ['3\'ten büyük gelmesi', '5 gelmesi', false], ['asal sayı gelmesi', '4 gelmesi', true], ['asal sayı gelmesi', 'çift sayı gelmesi', false], ['1 gelmesi', '6 gelmesi', true]]);
        return { q: `Bir zar atılıyor. "${S[0]}" ve "${S[1]}" olayları ayrık mıdır?`, long: true, ...yesNo(S[2]), hint: 'İkisi aynı anda olabilir mi?', exp: S[2] ? 'Aynı anda olamazlar → ayrık' : 'İkisinin de gerçekleştiği bir sonuç var → ayrık değil' }; }
      if (chance(.5)) { const p = R(1, 9), q = 10; return { q: `Bir olayın olma olasılığı ${dc(p / q)} ise olmama olasılığı kaçtır?`, choices: opts(dc((q - p) / q), [dc(p / q), dc(1 + p / q), dc((q - p) / 100)]), hint: '1\'den çıkar.', exp: `1 − ${dc(p / q)} = ${dc((q - p) / q)}` }; }
      let a, b, c, e; do { a = R(1, 5); b = R(1, 5); c = R(1, 5); e = R(1, 5); } while (a / (a + b) === c / (c + e));
      const ilk = a / (a + b) > c / (c + e);
      return { q: 'Hangi torbadan kırmızı top çekme olasılığı daha fazladır?', vis: row(`<div><b>1. torba</b>${torba(a, b)}</div>`, `<div><b>2. torba</b>${torba(c, e)}</div>`), ...fixedOpts(['1. torba', '2. torba'], ilk ? '1. torba' : '2. torba'), hint: 'Her torbada kırmızı / toplam kesrini bul.', exp: `1. torba ${F(a, a + b)}, 2. torba ${F(c, c + e)} → ${ilk ? '1' : '2'}. torba` };
    } };

  // ================================================ 6) PARALEL DOĞRULAR VE AÇILAR
  function paralelSVG(th, kn, kx) {   // th: kesenin yatayla açısı (dar); kn: bilinen açının konumu, kx: x'in konumu. Konum: kesişim (0 üst,1 alt) × bölge (0 sağ-üst,1 sol-üst,2 sol-alt,3 sağ-alt)
    const y1 = 60, y2 = 140, dx = 80 / Math.tan(th * Math.PI / 180), xA = 150 + dx / 2, xB = 150 - dx / 2, C = [[xA, y1], [xB, y2]];
    let s = `<line x1="10" y1="${y1}" x2="290" y2="${y1}" stroke="${INK}" stroke-width="3"/><line x1="10" y1="${y2}" x2="290" y2="${y2}" stroke="${INK}" stroke-width="3"/>
      <line x1="${r1(xA + (xA - xB) * .6)}" y1="${r1(y1 - 48)}" x2="${r1(xB - (xA - xB) * .6)}" y2="${r1(y2 + 48)}" stroke="${BLUE}" stroke-width="3"/>${lbl(296, y1 + 5, 'd₁', { fs: 13, a: 'start' })}${lbl(296, y2 + 5, 'd₂', { fs: 13, a: 'start' })}`;
    const yon = [0, 180 - th, 180, 360 - th];   // bölgelerin başlangıç açıları (sağdan, saat yönü tersine) → bölge açıklıkları th, 180-th, th, 180-th
    const orta = b => { const st = [0, th, 180, 180 + th][b], gen = b % 2 ? 180 - th : th; return (st + gen / 2) * Math.PI / 180; };
    const yaz = (k, t, c) => { const [cx, cy] = C[k >> 2], b = k & 3, a = orta(b), r = b % 2 ? 28 : 50; return lbl(cx + r * Math.cos(a), cy - r * Math.sin(a) + 5, t, { c, fs: 14 }); };
    s += yaz(kn, (kn & 1 ? 180 - th : th) + '°', RED) + yaz(kx, 'x', GRN);
    return `<svg viewBox="0 0 310 200" width="300">${s}</svg>`;
  }
  const PARALEL = { id: 'paralel', emoji: '🦇', animal: 'Yarasa Kesen', name: 'Paralel Doğrular ve Açılar',
    lesson: [
      ['Kesen ve açılar', `İki paralel doğruyu bir <b>kesen</b> kestiğinde 8 açı oluşur. Bunların hepsi ya <b>α</b> ya da <b>180° − α</b>'dır.
       <div class="vis">${paralelSVG(60, 0, 6)}</div>`],
      ['Adları', `<div class="ex"><b>Yöndeş</b> açılar eşittir (aynı köşe, farklı kesişim).<br><b>İç ters</b> ve <b>dış ters</b> açılar eşittir.<br><b>Karşı durumlu</b> açıların toplamı 180°'dir.</div>
       <div class="tip">🦇 Kesen der ki: Dar açılar birbirine, geniş açılar birbirine eşit!</div>`],
      ['Dörtgenin açıları', `Bir dörtgenin iç açıları toplamı <b>360°</b>'dir. (Üçgende 180°)`],
    ],
    gen(d) {
      if (d === 3 && chance(.5)) { const a = R(60, 120), b = R(60, 120), c = R(50, 110), x = 360 - a - b - c; if (x < 30 || x > 170) return this.gen(3);
        return { q: `Bir dörtgenin üç iç açısı ${a}°, ${b}° ve ${c}° ise dördüncü açısı kaç derecedir?`, long: true, ans: x, hint: 'Dörtgende iç açılar toplamı 360°.', exp: `360 − ${a} − ${b} − ${c} = ${x}°` }; }
      const th = R(35, 75), kn = R(0, 7); let kx; do { kx = R(0, 7); } while (kx === kn || (d === 1 && (kx & 1) !== (kn & 1)));
      const val = k => k & 1 ? 180 - th : th, ans = val(kx);
      return { q: 'd₁ ∥ d₂. Buna göre x kaç derecedir?', vis: paralelSVG(th, kn, kx), ans, hint: 'Dar açılar eşit, geniş açılar eşit; dar + geniş = 180°.', exp: (kx & 1) === (kn & 1) ? `x ile ${val(kn)}° aynı türden açılar → x = ${ans}°` : `x ile ${val(kn)}° bütünler → x = 180 − ${val(kn)} = ${ans}°` };
    } };

  // ================================================ 6) ALAN BİRİMLERİ, PARALELKENAR, MERKEZ AÇI
  function pkSVG(a, h) { const s = 14, B = a * s, H = h * s, o = 30;
    return `<svg viewBox="0 0 ${B + o + 40} ${H + 46}" width="${Math.min(280, B + o + 40)}">${poly([[20, 20 + H], [20 + B, 20 + H], [20 + B + o, 20], [20 + o, 20]], COLS[2])}<line x1="${20 + o}" y1="20" x2="${20 + o}" y2="${20 + H}" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>${lbl(20 + B / 2, 38 + H, a)}${lbl(26 + o, 24 + H / 2, h, { c: RED, a: 'start' })}</svg>`; }
  function merkezSVG(a) { const P = t => [r1(90 + 70 * Math.cos(t * Math.PI / 180)), r1(90 - 70 * Math.sin(t * Math.PI / 180))], [x1, y1] = P(0), [x2, y2] = P(a);
    return `<svg viewBox="0 0 180 180" width="170"><circle cx="90" cy="90" r="70" fill="#fff8e6" ${STK}/><path d="M${x1} ${y1} A70 70 0 ${a > 180 ? 1 : 0} 0 ${x2} ${y2}" fill="none" stroke="${RED}" stroke-width="6"/>
      <line x1="90" y1="90" x2="${x1}" y2="${y1}" stroke="${BLUE}" stroke-width="3"/><line x1="90" y1="90" x2="${x2}" y2="${y2}" stroke="${BLUE}" stroke-width="3"/><circle cx="90" cy="90" r="4" fill="${INK}"/>${lbl(90 + 24 * Math.cos(a / 2 * Math.PI / 180), 95 - 24 * Math.sin(a / 2 * Math.PI / 180), '?', { c: BLUE })}</svg>`; }
  const ALAN6 = { id: 'alan6', emoji: '🦑', animal: 'Mürekkep Balığı Ölçü', name: 'Alan Birimleri, Paralelkenar & Merkez Açı',
    lesson: [
      ['Alan birimleri', `Alan birimleri <b>yüzer yüzer</b> büyür.
       <div class="ex">1 m² = 100 dm² = 10 000 cm²<br>1 dekar = 1000 m² · 1 hektar = 10 000 m²</div>`],
      ['Paralelkenar', `Alan = <b>taban × yükseklik</b> (yükseklik tabana diktir, kenar değil!)
       <div class="vis">${pkSVG(10, 5)}</div><div class="ex">10 × 5 = <b>50</b> birimkare</div>`],
      ['Merkez açı ve yay', `Köşesi çemberin merkezinde olan açıya <b>merkez açı</b> denir. Gördüğü yayın ölçüsü merkez açıya eşittir.
       <div class="tip">🦑 Ölçü der ki: Çemberin tamamı 360°, yarısı 180°!</div>`],
    ],
    gen(d) {
      if (d === 1) { if (chance(.5)) { const a = R(4, 16), h = R(2, 9); return { q: 'Paralelkenarın alanı kaç birimkaredir?', vis: pkSVG(a, h), ans: a * h, hint: 'Taban × yükseklik', exp: `${a} × ${h} = ${a * h}` }; }
        const v = R(2, 9); return { q: `${v} m² kaç dm²'dir?`, ans: v * 100, hint: '1 m² = 100 dm²', exp: `${v} × 100 = ${v * 100} dm²` }; }
      if (d === 2) { if (chance(.5)) { const a = pick([40, 60, 72, 90, 120, 135, 150, 210, 240]); return { q: 'Kırmızı yayın ölçüsü kaç derecedir?', sub: `Merkez açı: ${a}°`, vis: merkezSVG(a), ans: a, hint: 'Yay ölçüsü = merkez açı', exp: `${a}°` }; }
        const k = pick([2, 3, 4, 5, 6, 8, 10, 12]); return { q: `Bir yay, çemberin ${F(1, k)} kadarıdır. Bu yayı gören merkez açı kaç derecedir?`, long: true, ans: 360 / k, hint: '360°\'yi böl.', exp: `360 ÷ ${k} = ${360 / k}°` }; }
      const t = R(0, 2);
      if (t === 0) { const v = R(2, 9); return { q: `${v} hektar kaç m²'dir?`, ans: v * 10000, hint: '1 hektar = 10 000 m²', exp: `${nb(v * 10000)} m²` }; }
      if (t === 1) { const a = R(5, 15), h = R(3, 9); return { q: `Alanı ${a * h} cm² olan paralelkenarın tabanı ${a} cm ise bu tabana ait yüksekliği kaç cm?`, long: true, ans: h, hint: 'Yükseklik = Alan ÷ taban', exp: `${a * h} ÷ ${a} = ${h}` }; }
      const v = R(2, 9) * 5; return { q: `${v} dekarlık tarlanın alanı kaç m²'dir?`, ans: v * 1000, hint: '1 dekar = 1000 m²', exp: `${nb(v * 1000)} m²` };
    } };

  // ================================================ 5) ÇOK BASAMAKLI SAYILAR
  const BAS9 = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar', 'on milyonlar', 'yüz milyonlar'];
  const BUYUK5 = { id: 'buyuk5', emoji: '🐡', animal: 'Balon Balığı Milyon', name: 'Çok Basamaklı Sayılar',
    lesson: [
      ['Milyonlar', `Sağdan üçerli bölükler: <b>birler, binler, milyonlar</b>.
       <div class="ex">23 405 718 → 23 milyon 405 bin 718</div>`],
      ['Basamak değeri ve yuvarlama', `<div class="ex">47 856 210 sayısında 7'nin basamak değeri: <b>7 000 000</b><br>En yakın milyona: 48 000 000 · en yakın bine: 47 856 000</div>
       <div class="tip">🐡 Milyon der ki: Yuvarlarken bir sağdaki basamağa bak: 5 ve üstü yukarı!</div>`],
    ],
    gen(d) {
      const n = R(1e6, 99e6), s = String(n);
      if (d === 1) { const i = R(0, s.length - 1), dg = +s[i], pos = s.length - 1 - i; if (!dg || [...s].filter(c => c === s[i]).length > 1) return this.gen(1);
        if (chance(.5)) return { q: `<b>${nb(n)}</b> sayısında <b>${dg}</b> rakamının basamak değeri kaçtır?`, ans: dg * 10 ** pos, hint: 'Rakam × bulunduğu basamağın değeri', exp: `${dg} → ${BAS9[pos]} basamağı → ${nb(dg * 10 ** pos)}` };
        return { q: `<b>${nb(n)}</b> sayısında <b>${dg}</b> hangi basamaktadır?`, choices: opts(BAS9[pos], BAS9.filter((_, k) => k < s.length)), hint: 'Sağdan say: birler, onlar, yüzler…', exp: BAS9[pos] }; }
      if (d === 2) { const to = pick([1000, 10000, 1e6]), r = Math.round(n / to) * to, ad = { 1000: 'bine', 10000: 'on bine', 1e6: 'milyona' }[to];
        return { q: `<b>${nb(n)}</b> sayısını en yakın <b>${ad}</b> yuvarla.`, ans: r, hint: 'Bir sağdaki basamağa bak.', exp: nb(r) }; }
      const base = R(10, 99) * 1e6 + R(0, 999) * 1e3, set = new Set([base]); while (set.size < 4) set.add(base + pick([1, -1]) * pick([1e3, 1e4, 1e5, 1e6]) * R(1, 3));
      const arr = [...set], big = chance(.5), ans = big ? Math.max(...arr) : Math.min(...arr);
      return { q: `Hangisi en ${big ? 'büyük' : 'küçük'}?`, choices: shuffle(arr.map(v => ({ h: nb(v), ok: v === ans }))), hint: 'Soldan basamak basamak karşılaştır.', exp: nb(ans) };
    } };

  // ================================================ 5) ÖRÜNTÜ VE ALGORİTMA
  function kareOruntu(k) { // k. adım: k×k kare düzeni (adım adım)
    return row(...[1, 2, 3].map(n => { let s = ''; const a = 12; for (let i = 0; i < n + k - 1; i++) for (let j = 0; j < n + k - 1; j++) s += `<rect x="${j * a}" y="${i * a}" width="${a - 1}" height="${a - 1}" fill="${COLS[1]}"/>`;
      const W = (n + k - 1) * a; return `<div style="text-align:center"><svg viewBox="0 0 ${W} ${W}" width="${W}">${s}</svg><br><small>${n}. adım</small></div>`; }));
  }
  const ORUNTU5 = { id: 'oruntu5', emoji: '🦍', animal: 'Goril Kural', name: 'Örüntü ve Algoritma',
    lesson: [
      ['Kuralı bul', `Örüntünün kuralını harf ile yazabiliriz.
       <div class="ex">4, 7, 10, 13, … → her adım 3 artıyor: <b>3n + 1</b><br>10. terim: 3 · 10 + 1 = <b>31</b></div>`],
      ['Algoritma', `Adım adım uygulanan işlem sırasına <b>algoritma</b> denir.
       <div class="ex">Başla: 5 → 2 ile çarp → 3 çıkar → tekrar et<br>5 → 7 → 11 → 19</div>
       <div class="tip">🦍 Kural der ki: Kuralı ilk iki terimde değil, hepsinde dene!</div>`],
    ],
    gen(d) {
      if (d === 1) { const a = R(2, 6), b = R(-2, 5), seq = [1, 2, 3, 4].map(n => a * n + b); if (seq[0] <= 0) return this.gen(1);
        return { q: `${seq.join(', ')}, … örüntüsünün kuralı hangisidir? (n: terim sırası)`, long: true, choices: opts(`${a}n ${b >= 0 ? '+' : '−'} ${Math.abs(b)}`, [`${a}n ${b >= 0 ? '−' : '+'} ${Math.abs(b)}`, `${a + 1}n ${b - 1 >= 0 ? '+' : '−'} ${Math.abs(b - 1)}`, `n + ${a}`, `${b + a}n`]), hint: 'Artış miktarı n\'nin katsayısıdır.', exp: `Artış ${a} → ${a}n; 1. terim ${seq[0]} = ${a} · 1 ${b >= 0 ? '+' : '−'} ${Math.abs(b)}` }; }
      if (d === 2) { if (chance(.5)) { const a = R(2, 7), b = R(-3, 6), n = R(10, 30); if (a + b <= 0) return this.gen(2); const seq = [1, 2, 3].map(k => a * k + b);
          return { q: `${seq.join(', ')}, … örüntüsünün <b>${n}. terimi</b> kaçtır?`, ans: a * n + b, hint: 'Önce kuralı bul.', exp: `Kural ${a}n ${b >= 0 ? '+' : '−'} ${Math.abs(b)} → ${a} · ${n} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${a * n + b}` }; }
        const k = R(1, 2), n = R(4, 7); return { q: `Şekil örüntüsünde her adımda kare sayısı bu şekilde artıyor. <b>${n}. adımda</b> kaç kare olur?`, long: true, vis: kareOruntu(k), ans: (n + k - 1) ** 2, hint: 'Her adımda kenar 1 artıyor.', exp: `${n}. adım: ${n + k - 1} × ${n + k - 1} = ${(n + k - 1) ** 2}` }; }
      const s = R(2, 9), m = R(2, 3), c = R(1, 5), t = R(2, 4); let v = s; const st = [s]; for (let i = 0; i < t; i++) { v = v * m - c; st.push(v); }
      return { q: `Başla: <b>${s}</b> → ${m} ile çarp → ${c} çıkar → sonucu yeni başlangıç yap. Bu algoritma <b>${t} kez</b> uygulanınca hangi sayı çıkar?`, long: true, ans: v, hint: 'Adım adım yaz.', exp: st.join(' → ') };
    } };

  // ================================================ 5) VERİ: SIKLIK, MOD, AÇIKLIK
  const VERI5 = { id: 'veri5', emoji: '🐪', animal: 'Deve Sıklık', name: 'Veri: Sıklık, Mod, Açıklık',
    lesson: [
      ['Sıklık tablosu', `Bir değerin kaç kez tekrarlandığına <b>sıklık</b> denir. Veriyi tabloya ve sütun grafiğine dökebiliriz.`],
      ['Mod ve açıklık', `<div class="ex"><b>Mod (tepe değer)</b>: en çok tekrar eden değer<br><b>Açıklık</b>: en büyük − en küçük<br>Veri: 3, 5, 5, 8, 2 → mod 5, açıklık 8 − 2 = 6</div>
       <div class="tip">🐪 Sıklık der ki: Önce veriyi küçükten büyüğe sırala, sonra bak!</div>`],
    ],
    gen(d) {
      const veri = () => { let v; do { v = Array.from({ length: R(7, 10) }, () => R(1, 12)); } while (!(() => { const c = {}; v.forEach(x => c[x] = (c[x] || 0) + 1); const m = Math.max(...Object.values(c)); return m > 1 && Object.values(c).filter(x => x === m).length === 1; })()); return v; };
      const mod = v => { const c = {}; v.forEach(x => c[x] = (c[x] || 0) + 1); return +Object.keys(c).reduce((a, b) => c[a] >= c[b] ? a : b); };
      if (d === 1) { const v = veri(), k = pick(v); return { q: `Öğrencilerin okuduğu kitap sayıları: <b>${v.join(', ')}</b>. Kaç öğrenci <b>${k}</b> kitap okumuş?`, long: true, ans: v.filter(x => x === k).length, hint: `${k} sayısını say.`, exp: `${k}: ${v.filter(x => x === k).length} kez` }; }
      if (d === 2) { const v = veri(); if (chance(.5)) return { q: `Veri: <b>${v.join(', ')}</b>. Bu verinin modu (tepe değeri) kaçtır?`, long: true, ans: mod(v), hint: 'En çok tekrar eden değer.', exp: `Sıralı: ${v.slice().sort((a, b) => a - b).join(', ')} → mod ${mod(v)}` };
        return { q: `Veri: <b>${v.join(', ')}</b>. Bu verinin açıklığı kaçtır?`, long: true, ans: Math.max(...v) - Math.min(...v), hint: 'En büyük − en küçük', exp: `${Math.max(...v)} − ${Math.min(...v)} = ${Math.max(...v) - Math.min(...v)}` }; }
      const S = shuffle(['Kedi', 'Köpek', 'Kuş', 'Balık']), f = S.map(() => R(2, 12)); if (new Set(f).size < 4) return this.gen(3);
      const tbl = `<table style="margin:auto;border-collapse:collapse;font-size:16px">${S.map((s, i) => `<tr><td style="border:2px solid ${INK};padding:4px 10px">${s}</td><td style="border:2px solid ${INK};padding:4px 10px;text-align:center"><b>${f[i]}</b></td></tr>`).join('')}</table>`;
      if (chance(.5)) { const i = f.indexOf(Math.max(...f)); return { q: 'Sıklık tablosuna göre verinin modu hangisidir?', vis: tbl, ...fixedOpts(S, S[i]), hint: 'Sıklığı en büyük olan.', exp: `${S[i]} (${f[i]})` }; }
      const top = f.reduce((a, b) => a + b, 0); return { q: `Tablo, öğrencilerin en sevdiği hayvanı gösteriyor. Ankete <b>toplam</b> kaç öğrenci katılmış?`, long: true, vis: tbl, ans: top, hint: 'Bütün sıklıkları topla.', exp: `${f.join(' + ')} = ${top}` };
    } };

  // ================================================ haritaya yerleştir
  const NEW = [BUYUK5, ORUNTU5, VERI5, PARALEL, ALAN6, ALAN7, HACIM7, OLAY7, DONUSUM, BENZERLIK, GRAFIK8, KOORDINAT, KAREKOK2, SAYI8, PIRAMIT];
  const GR = { buyuk5: 5, oruntu5: 5, veri5: 5, paralel: 6, alan6: 6, alan7: 7, hacim7: 7, olay7: 7, donusum: 8, benzerlik: 8, grafik8: 8, koordinat: 8, karekok2: 8, sayi8: 8, piramit: 8 };
  Object.assign(GRADES, GR);
  const after = REGIONS.findIndex(r => r.emoji === '🌋'), RI = after < 0 ? REGIONS.length : after + 1;
  TOPICS.forEach(t => { if (t.region >= RI) t.region++; });
  REGIONS.splice(RI, 0, { name: 'Usta Kampı', grade: '5–8', emoji: '🏕️', sub: 'Dönüşüm, benzerlik, grafikler, koordinat, karekök, alanlar, hacim, olasılık', bg: '#e8f0e0' });
  NEW.forEach(t => t.region = RI);
  const lastPrev = TOPICS.reduce((m, t, i) => t.region < RI ? i : m, -1);
  TOPICS.splice(lastPrev + 1, 0, ...NEW);
  const ZN = window.YAN_ZINCIR = window.YAN_ZINCIR || {};
  NEW.forEach(t => ZN[t.id] = 'kamp' + GR[t.id]);

  if (view.querySelector('.region')) home();
})();
