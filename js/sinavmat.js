'use strict';
/* =========================================================
   Sınav paketi: matematik soruları ve hatırlatma notları (sinav.js açılınca yükler; ana sayfayı yavaşlatmaz)
   - Her konu, MEB'in 1. dönem 2. sınav konu soru dağılım tablosundaki kazanıma göre yazıldı (aşağıdaki KAPSAM).
     4. sınıf ve altında resmî tablo yoktur; konular aralık sonuna kadarki yıllık plana göredir.
   - ekle(konu, gen(): soru, not: [[başlık, metin]…]); dışarıya yalnız SINAV_KAPSAM.konular(sınıf) açılır.   Soru biçimi app.js ile aynıdır: { q, ans | simp | choices, vis, sub, hint, exp }.
   ========================================================= */
(function () {
  const INK = '#2d2a32', RENK = ['#ffb15c', '#7cc7ff', '#9be29b', '#ff9bb3', '#c7a4ff', '#ffe066'];
  const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const dc = x => { const [a, b] = String(Math.round(x * 1e6) / 1e6).split('.'); return nb(a) + (b ? ',' + b : ''); };
  const kes = (n, d) => fracText(n, d), r1 = x => Math.round(x * 10) / 10;
  const top = L => L.reduce((a, b) => a + b, 0);
  const karis = a => shuffle(a.slice());
  function sik(dogru, yanlis, f = x => String(x), n = 4) {
    const gor = new Set([f(dogru)]), o = [{ h: f(dogru), ok: true }];
    for (const y of yanlis) { const s = f(y); if (o.length < n && !gor.has(s)) { gor.add(s); o.push({ h: s, ok: false }); } }
    return shuffle(o);
  }
  const uzun = (q, o) => ({ q, long: true, ...o });
  const biri = L => pick(L)();
  const yz = (x, y, t, fs = 14, a = 'middle', c = INK) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${fs}" font-weight="800" text-anchor="${a}" fill="${c}">${t}</text>`;
  const svg = (w, h, g, en) => `<svg viewBox="0 0 ${r1(w)} ${r1(h)}" width="${Math.min(en || w, 320)}" role="img">${g}</svg>`;
  const kutu = L => `<div class="snvTab"><table>${L.map((r, i) => `<tr>${r.map(x => i ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</table></div>`;

  // ---------------------------------------------------------------- çizimler
  function cokgen(n, o = {}) {   // düzgün çokgen; ac: kapanmayan şekil, egri: bir kenarı eğri
    const c = 52, r = 42, P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n + (n === 4 ? Math.PI / 4 : 0); return [r1(c + r * Math.cos(a)), r1(c + r * Math.sin(a))]; });
    const yol = o.ac ? 'M' + P.map(p => p.join(',')).join(' L') : o.egri ? `M${P[0]} Q${c},${c} ${P[1]} L` + P.slice(2).map(p => p.join(',')).join(' L') + ' Z' : 'M' + P.map(p => p.join(',')).join(' L') + ' Z';
    return svg(104, 104, `<path d="${yol}" fill="${o.ac ? 'none' : RENK[n % 6]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 84);
  }
  function cemberler(r1c, r2c, d) {   // A ve B merkezli, C'de kesişen iki çember
    const k = 170 / (r1c + r2c + d), A = 14 + r1c * k, B = A + d * k, m = Math.max(r1c, r2c) * k, y0 = 12 + m;
    const x = (r1c * r1c - r2c * r2c + d * d) / (2 * d), y = Math.sqrt(Math.max(0, r1c * r1c - x * x)), C = [A + x * k, y0 - y * k];
    return svg(B + r2c * k + 14, 2 * m + 24, `<circle cx="${r1(A)}" cy="${r1(y0)}" r="${r1(r1c * k)}" fill="none" stroke="#3d8bff" stroke-width="2.5"/><circle cx="${r1(B)}" cy="${r1(y0)}" r="${r1(r2c * k)}" fill="none" stroke="#2f9e55" stroke-width="2.5"/>
      <polygon points="${r1(A)},${r1(y0)} ${r1(B)},${r1(y0)} ${r1(C[0])},${r1(C[1])}" fill="#ffe9b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${yz(A - 9, y0 + 14, 'A')}${yz(B + 9, y0 + 14, 'B')}${yz(C[0], C[1] - 6, 'C')}`, 260);
  }
  function sutun(ad, S, seri) {   // S: [[değer…]…] her grup için; seri: grup adları (birden çoksa)
    const mx = Math.max(...S.flat()), ad5 = mx <= 10 ? 2 : mx <= 25 ? 5 : mx <= 50 ? 10 : 20, ust = Math.ceil(mx / ad5) * ad5, W = 300, H = 150, sol = 34, gw = (W - sol - 8) / ad.length, bw = Math.min(26, gw * .78 / S.length);
    let g = '';
    for (let v = 0; v <= ust; v += ad5) { const y = 12 + H - v / ust * H; g += `<line x1="${sol}" x2="${W - 4}" y1="${y}" y2="${y}" stroke="${v ? '#e3e3e3' : INK}" stroke-width="${v ? 1 : 2}"/>${yz(sol - 5, y + 4, v, 11, 'end')}`; }
    ad.forEach((a, i) => { const x0 = sol + gw * i + (gw - bw * S.length) / 2; S.forEach((s, k) => { const h = s[i] / ust * H; g += `<rect x="${r1(x0 + k * bw)}" y="${r1(12 + H - h)}" width="${r1(bw - 2)}" height="${r1(h)}" fill="${RENK[(k + 1) % 6]}" stroke="${INK}" stroke-width="1.5"/>${yz(x0 + k * bw + bw / 2 - 1, 9 + H - h, s[i], 11)}`; }); g += yz(sol + gw * (i + .5), H + 28, a, 12); });
    if (seri) g += seri.map((s, k) => `<rect x="${sol + k * 110}" y="${H + 36}" width="12" height="12" fill="${RENK[(k + 1) % 6]}" stroke="${INK}"/>${yz(sol + 17 + k * 110, H + 47, s, 12, 'start')}`).join('');
    return svg(W, H + (seri ? 54 : 36), g);
  }
  function cizgi(ad, S, birim) {
    const mn = Math.min(...S), mx = Math.max(...S), a = Math.floor(mn / 5) * 5, b = Math.max(a + 10, Math.ceil(mx / 5) * 5), W = 300, H = 140, sol = 34, X = i => sol + 16 + i * (W - sol - 32) / (ad.length - 1), Y = v => 14 + H - (v - a) / (b - a) * H;
    let g = ''; for (let v = a; v <= b; v += 5) g += `<line x1="${sol}" x2="${W - 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e3e3"/>${yz(sol - 5, Y(v) + 4, v, 11, 'end')}`;
    g += `<polyline points="${S.map((v, i) => r1(X(i)) + ',' + r1(Y(v))).join(' ')}" fill="none" stroke="#3d8bff" stroke-width="3"/>` + S.map((v, i) => `<circle cx="${r1(X(i))}" cy="${r1(Y(v))}" r="4.5" fill="#e8475a"/>${yz(X(i), Y(v) - 8, v, 11)}${yz(X(i), H + 30, ad[i], 12)}`).join('');
    return svg(W, H + 38, g + (birim ? yz(4, 10, birim, 10, 'start') : ''));
  }
  function daire(ad, D) {   // D: merkez açılar (toplam 360)
    let a = -90, g = ''; const P = d => [r1(80 + 66 * Math.cos(d * Math.PI / 180)), r1(80 + 66 * Math.sin(d * Math.PI / 180))];
    D.forEach((d, i) => { const s = P(a), e = P(a + d), m = (a + d / 2) * Math.PI / 180; g += `<path d="M80,80 L${s} A66,66 0 ${d > 180 ? 1 : 0} 1 ${e} Z" fill="${RENK[i]}" stroke="${INK}" stroke-width="2"/>${yz(80 + 42 * Math.cos(m), 84 + 42 * Math.sin(m), d + '°', 12)}`; a += d; });
    return svg(290, 162, g + ad.map((x, i) => `<rect x="166" y="${30 + i * 26}" width="14" height="14" fill="${RENK[i]}" stroke="${INK}"/>${yz(186, 42 + i * 26, x, 13, 'start')}`).join(''));
  }
  function prizma(a, b, c, et) {   // en, derinlik, yükseklik
    const k = Math.min(150 / a, 70 / b * 1.4, 105 / c), w = Math.max(36, a * k), h = Math.max(30, c * k), d = Math.max(20, b * k * .5), x = 14, y = 12 + d * .6;
    const p = (...L) => L.map(q => q.map(r1).join(',')).join(' ');
    return svg(x + w + d + 74, y + h + 30, `<polygon points="${p([x, y], [x + d, y - d * .6], [x + d + w, y - d * .6], [x + w, y])}" fill="#ffe9b8" stroke="${INK}" stroke-width="2.5"/><polygon points="${p([x + w, y], [x + w + d, y - d * .6], [x + w + d, y - d * .6 + h], [x + w, y + h])}" fill="#ffc978" stroke="${INK}" stroke-width="2.5"/><rect x="${x}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="#ffd89a" stroke="${INK}" stroke-width="2.5"/>
      ${yz(x + w / 2, y + h + 20, et[0], 14)}${yz(x + w + d / 2 + 8, y + h - d * .3 + 18, et[1], 14, 'start')}${yz(x + w + d + 6, y - d * .6 + h / 2 + 5, et[2], 14, 'start')}`);
  }
  // Eş küplerden yapı: H[i][j] sütun yüksekliği; i sağa, j öne doğru artar. Öne ve sağa doğru yükseklik artmaz, bu yüzden gizli küp kalmaz.
  function yapi(H) {
    const c = 24, n = H.length, m = H[0].length, mx = Math.max(...H.flat()), ox = m * c + 10, oy = mx * c + 14; let g = '';
    const p = (i, j, k) => [r1(ox + (i - j) * c), r1(oy + (i + j) * c / 2 - k * c)], poly = (L, f) => `<polygon points="${L.map(q => q.join(',')).join(' ')}" fill="${f}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let k = 0; k < H[i][j]; k++)
      g += poly([p(i, j, k + 1), p(i + 1, j, k + 1), p(i + 1, j + 1, k + 1), p(i, j + 1, k + 1)], '#ffe9b8') + poly([p(i, j + 1, k + 1), p(i + 1, j + 1, k + 1), p(i + 1, j + 1, k), p(i, j + 1, k)], '#ffc978') + poly([p(i + 1, j, k + 1), p(i + 1, j + 1, k + 1), p(i + 1, j + 1, k), p(i + 1, j, k)], '#f0a94e');
    const y = oy + (n + m) * c / 2;
    return svg((n + m) * c + 20, y + 20, g + yz(ox + (n / 2 - m) * c - 10, oy + (n / 2 + m) * c / 2 + 20, 'ön', 13, 'middle', '#c2410c') + yz(ox + (n - m / 2) * c + 12, oy + (n + m / 2) * c / 2 + 20, 'sağ', 13, 'middle', '#1f4fa0'), 220);
  }
  const gorunus = S => { const c = 17, h = Math.max(...S, 1), H = 3; let g = ''; S.forEach((v, i) => { for (let k = 0; k < v; k++) g += `<rect x="${4 + i * c}" y="${4 + (H - 1 - k) * c}" width="${c}" height="${c}" fill="#ffd89a" stroke="${INK}" stroke-width="2"/>`; }); return `<svg viewBox="0 0 ${S.length * c + 8} ${H * c + 8}" width="${S.length * c + 14}" role="img" aria-label="Soldan sağa yükseklikler: ${S.join(', ')}">${g}</svg>`; };

  // ---------------------------------------------------------------- sayı okuma
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const uclu = n => [Math.floor(n / 100) ? (n >= 200 ? BIR[Math.floor(n / 100)] + ' ' : '') + 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
  const oku = n => { const B = ['', 'bin', 'milyon', 'milyar'], P = []; for (let i = 0; n; i++, n = Math.floor(n / 1000)) { const u = n % 1000; if (u) P.unshift(i === 1 && u === 1 ? 'bin' : (uclu(u) + ' ' + B[i]).trim()); } return P.join(' '); };
  const adlar = ['Zeynep', 'Ali', 'Elif', 'Mert', 'Defne', 'Kerem', 'Ayşe', 'Can'];

  const M = {};
  const ekle = (id, gen, not) => { M[id] = { gen, not }; };

  // ================================================================ 5. SINIF
  const CAD = { 3: 'üçgen', 4: 'dörtgen', 5: 'beşgen', 6: 'altıgen', 7: 'yedigen', 8: 'sekizgen' };
  ekle('m5cokgen', () => biri([
    () => { const n = R(5, 8); return uzun(`Düzlemde ${n} doğru, art arda ikişer ikişer kesişerek kapalı bir şekil oluşturuyor. Bu şeklin adı nedir?`, { choices: sik(CAD[n], karis([3, 4, 5, 6, 7, 8]).map(x => CAD[x])), hint: 'Çokgen, kenar sayısına göre adlandırılır.', exp: `Her doğru bir kenar oluşturur: ${n} kenar → <b>${CAD[n]}</b>.` }); },
    () => { const n = R(5, 8), s = pick(['köşe', 'iç açı', 'kenar']); return uzun(`Şekildeki çokgende kaç <b>${s}</b> vardır?`, { vis: cokgen(n), ans: n, hint: 'Köşeleri tek tek say.', exp: `Bir çokgenin kenar, köşe ve iç açı sayısı birbirine eşittir: <b>${n}</b>.` }); },
    () => { const n = R(4, 6), L = karis([3, 4, 5, 6, 7].filter(x => x !== n)); const o = [{ h: cokgen(n, chance(.5) ? { ac: 1 } : { egri: 1 }), ok: true }, ...L.slice(0, 3).map(x => ({ h: cokgen(x), ok: false }))]; return uzun('Hangisi çokgen <b>değildir</b>?', { choices: shuffle(o), hint: 'Çokgen kapalıdır ve bütün kenarları doğru parçasıdır.', exp: 'Çokgenin kenarları <b>doğru parçası</b> olmalı ve şekil <b>kapalı</b> olmalıdır. Seçilen şekilde bu özelliklerden biri yok.' }); },
    () => { const n = R(5, 8), a = R(3, 12); return uzun(`Bütün kenarları eşit olan bir ${CAD[n]}in bir kenarı ${a} cm. Çevresi kaç santimetredir?`, { vis: cokgen(n), ans: n * a, hint: 'Çevre, bütün kenarların toplamıdır.', exp: `${n} kenar var: ${n} × ${a} = <b>${n * a} cm</b>` }); },
    () => { const n = R(4, 8); return uzun(`Bir ${CAD[n]}in <b>bir köşesinden</b> kaç köşegen çizilebilir?`, { vis: cokgen(n), ans: n - 3, hint: 'Köşegen, komşu olmayan iki köşeyi birleştirir.', exp: `Köşenin kendisi ve iki komşusu çıkar: ${n} − 3 = <b>${n - 3}</b>` }); },
    () => uzun('Bütün dikdörtgenler için hangisi <b>her zaman</b> doğrudur?', { choices: sik(pick(['Karşılıklı kenarları eşittir', 'Dört iç açısı da diktir', 'Köşegenleri eşit uzunluktadır']), ['Dört kenarı da eşittir', 'Yalnız iki açısı diktir', 'Köşegenleri dik kesişir', 'Hiçbir kenarı paralel değildir']), hint: 'Uzun kenarı 8 cm, kısa kenarı 3 cm olan bir dikdörtgen düşün.', exp: 'Dikdörtgenin karşılıklı kenarları eşit ve paralel, <b>dört açısı 90°</b>, köşegenleri eşittir. Dört kenarın eşit olması yalnız karede olur.' })
  ]), [
    ['Çokgen nedir?', 'Doğru parçalarından oluşan <b>kapalı</b> şekildir. Eğri kenarı olan ya da kapanmayan şekil çokgen değildir.'],
    ['Say ve adlandır', 'Kenar sayısı = köşe sayısı = iç açı sayısı. 5 kenar beşgen, 6 kenar altıgen, 8 kenar sekizgen.'],
    ['Köşegen', 'Komşu olmayan iki köşeyi birleştirir. n kenarlı çokgende bir köşeden <b>n − 3</b> köşegen çizilir. Üçgende köşegen yoktur.'],
    ['Dörtgenleri karıştırma', 'Kare ve dikdörtgenin bütün açıları 90°. Karenin ayrıca bütün kenarları eşittir. Her kare bir dikdörtgendir, her dikdörtgen kare değildir.']
  ]);
  ekle('m5cember', () => {
    let a, b, d; const t = R(0, 2);
    do { a = R(4, 10); b = t === 0 ? a : t === 1 ? a : R(4, 10); d = t === 0 ? a : R(4, 12); } while (d >= a + b - 1 || d <= Math.abs(a - b) + 1 || (t === 1 && d === a) || (t === 2 && (a === b || a === d || b === d)));
    const vis = cemberler(a, b, d), giris = `A merkezli çemberin yarıçapı ${a} cm, B merkezli çemberin yarıçapı ${b} cm, |AB| = ${d} cm. Çemberler C noktasında kesişiyor.`;
    return biri([
      () => uzun(`${giris} <b>ABC üçgeninin çevresi</b> kaç santimetredir?`, { vis, ans: a + b + d, hint: '|AC| ve |BC| birer yarıçaptır.', exp: `|AC| = ${a}, |BC| = ${b}, |AB| = ${d}<br>${a} + ${b} + ${d} = <b>${a + b + d} cm</b>` }),
      () => { const T3 = ['Eşkenar üçgen', 'İkizkenar üçgen', 'Çeşitkenar üçgen']; return uzun(`${giris} ABC üçgeni kenarlarına göre nasıl bir üçgendir?`, { vis, choices: sik(T3[t], T3), hint: 'Üç kenarın uzunluğunu yaz ve karşılaştır.', exp: `Kenarlar ${a} cm, ${b} cm ve ${d} cm: <b>${T3[t]}</b>.${t === 0 ? ' (Üç kenarı eşit olduğu için aynı zamanda ikizkenardır; en özel adı eşkenardır.)' : ''}` }); },
      () => uzun(`${giris} <b>|AC|</b> kaç santimetredir?`, { vis, ans: a, hint: 'C noktası A merkezli çemberin üzerindedir.', exp: `C, A merkezli çemberin üzerinde. Merkezden çembere uzaklık yarıçaptır: <b>${a} cm</b>` })
    ]);
  }, [
    ['Yarıçap = kenar', 'Kesişen iki çemberin merkezleri A ve B, kesişim noktası C ise |AC| birinci çemberin, |BC| ikinci çemberin <b>yarıçapıdır</b>.'],
    ['Üçgenin türü', 'Yarıçaplar eşitse üçgen <b>ikizkenardır</b>. Merkezler arası uzaklık da yarıçapa eşitse <b>eşkenardır</b>. Üçü de farklıysa çeşitkenardır.'],
    ['Pergelle çiz', 'Eşkenar üçgen için: |AB| çiz, pergeli |AB| kadar aç, A ve B’den birer yay çiz. Yayların kesiştiği nokta C’dir.']
  ]);
  ekle('m5buyuk', () => biri([
    () => { const n = R(2, 48) * 1e6 + pick([0, R(1, 9)]) * 1e5 + R(1, 99) * 1000 + pick([R(1, 9), R(10, 99), R(100, 999)]), m = String(n); const y = [n + 9e5, +(m.slice(0, -3) + '000') + (n % 1000) * 10 % 1000, Math.floor(n / 1e6) * 1e6 + n % 1000 * 1000, n * 10, n + 9000]; return uzun(`“${oku(n)}” sayısının rakamlarla yazılışı hangisidir?`, { choices: sik(n, y, nb), hint: 'Sayıyı bölüklere ayır: milyonlar, binler, birler. Söylenmeyen basamağa 0 yazılır.', exp: `Bölük bölük yaz: <b>${nb(n)}</b>` }); },
    () => { let n; do { n = R(1e6, 98e6); } while (/(.).*\1/.test(String(n).slice(-7)) && chance(.95)); const s = String(n), L = [...s].map((c, i) => [c, s.length - 1 - i]).filter(([c]) => c !== '0' && s.split(c).length === 2), [c, k] = pick(L.length ? L : [[s[0], s.length - 1]]), v = +c * 10 ** k; return uzun(`${nb(n)} sayısında <b>${c}</b> rakamının basamak değeri kaçtır?`, { choices: sik(v, [v / 10, v * 10, v * 100, +c, v * 1000].filter(x => x >= 1), nb), hint: 'Rakamın sağında kaç basamak kaldığını say.', exp: `${c} rakamının sağında ${k} basamak var: <b>${nb(v)}</b>` }); },
    () => { const a = R(2, 9), b = R(1, 9), c = R(1, 9), d = R(1, 9), n = a * 1e6 + b * 1e4 + c * 1e3 + d * 10; return uzun(`${a} × 1 000 000 + ${b} × 10 000 + ${c} × 1 000 + ${d} × 10 biçiminde çözümlenen sayı hangisidir?`, { choices: sik(n, [a * 1e6 + b * 1e5 + c * 1e3 + d * 10, a * 1e5 + b * 1e4 + c * 1e3 + d * 10, a * 1e6 + b * 1e4 + c * 1e2 + d, a * 1e6 + b * 1e5 + c * 1e4 + d * 100], nb), hint: 'Yazılmayan basamakların yerine 0 koy.', exp: `Yüz binler, yüzler ve birler basamağı 0’dır: <b>${nb(n)}</b>` }); },
    () => { const n = R(2, 90) * 1e6 + R(100, 999) * 1000 + R(100, 999), k = pick([['binler', 1], ['milyonlar', 2], ['birler', 0]]), P = nb(n).split(' ').reverse().map(Number); return uzun(`${nb(n)} sayısının <b>${k[0]} bölüğündeki</b> sayı kaçtır?`, { ans: P[k[1]], hint: 'Sağdan başlayarak üçer üçer ayır: birler, binler, milyonlar.', exp: `Sağdan: birler ${P[0]}, binler ${P[1]}, milyonlar ${P[2]}. Cevap <b>${P[k[1]]}</b>.` }); }
  ]), [
    ['Bölüklere ayır', 'Sağdan başlayıp üçer üçer ayır: <b>birler, binler, milyonlar, milyarlar</b>. 24 305 017 → yirmi dört milyon üç yüz beş bin on yedi.'],
    ['Söylenmeyen basamağa sıfır', '“Beş milyon kırk bin yedi” → 5 <b>0</b>40 <b>00</b>7. En çok hata burada yapılır.'],
    ['Sayı değeri, basamak değeri', '7 312 000 sayısında 7’nin sayı değeri 7, basamak değeri 7 000 000’dur.'],
    ['Çözümleme', '3 050 200 = 3 × 1 000 000 + 5 × 10 000 + 2 × 100. Sıfırlar çözümlemede yazılmayabilir.']
  ]);
  ekle('m5problem', () => biri([
    () => { const a = R(12, 28), b = R(15, 35), c = R(40, 150), t = a * b; return uzun(`Bir okula her birinde ${a} kitap bulunan ${b} koli geldi. Kitapların ${c} tanesi sınıflara dağıtıldı, kalanı kütüphaneye kondu. Kütüphaneye kaç kitap kondu?`, { ans: t - c, hint: 'Önce gelen toplam kitabı bul.', exp: `${a} × ${b} = ${t}<br>${t} − ${c} = <b>${t - c}</b>` }); },
    () => { const k = R(12, 25), n = R(18, 40), f = R(1, k - 1), t = k * n + f; return uzun(`${nb(t)} yumurta, her birine ${k} yumurta sığan kolilere yerleştiriliyor. Bütün yumurtalar için <b>en az</b> kaç koli gerekir?`, { ans: n + 1, hint: 'Kalan yumurtalar için de bir koli gerekir.', exp: `${nb(t)} ÷ ${k} = ${n}, kalan ${f}<br>Kalan ${f} yumurta için bir koli daha: <b>${n + 1}</b>` }); },
    () => { const f = R(15, 40), n = R(6, 12), p = f * n + pick([10, 25, 40, 60]); return uzun(`${pick(adlar)}, tanesi ${f} liradan ${n} defter aldı. Kasaya ${p} lira verdi. Kaç lira para üstü alır?`, { ans: p - f * n, hint: 'Önce defterlerin tutarını bul.', exp: `${f} × ${n} = ${f * n}<br>${p} − ${f * n} = <b>${p - f * n} lira</b>` }); },
    () => { const x = R(120, 480), f = R(20, 90), t = 2 * x + f; return uzun(`Toplamları ${nb(t)} olan iki sayıdan büyüğü, küçüğünden ${f} fazladır. <b>Küçük</b> sayı kaçtır?`, { ans: x, hint: 'Farkı toplamdan çıkarırsan iki eşit sayı kalır.', exp: `${nb(t)} − ${f} = ${nb(2 * x)}<br>${nb(2 * x)} ÷ 2 = <b>${x}</b>` }); },
    () => { const p = R(1200, 2400), a = R(6, 9), b = R(250, 900), t = p * a + b; return uzun(`Bir aile bir televizyon için önce ${nb(b)} lira peşin verdi, kalanı ${a} eşit taksitle ödeyecek. Televizyonun fiyatı ${nb(t)} lira ise bir taksit kaç liradır?`, { ans: p, hint: 'Peşin verilen para önce fiyattan çıkarılır.', exp: `${nb(t)} − ${nb(b)} = ${nb(p * a)}<br>${nb(p * a)} ÷ ${a} = <b>${nb(p)} lira</b>` }); }
  ]), [
    ['Dört adımda çöz', '1) Verilenleri ve isteneni yaz. 2) Hangi işlemler gerektiğini planla. 3) Çöz. 4) Sonucu tahminle ve ters işlemle kontrol et.'],
    ['Hangi işlem?', '“Her birinde, tanesi” → çarpma. “Eşit paylaştırma, kaçar” → bölme. “Kaldı, farkı” → çıkarma. “Toplam, birlikte” → toplama.'],
    ['Kalanı yorumla', '125 kişi 40 kişilik otobüslerle taşınacaksa 125 ÷ 40 = 3, kalan 5. Kalanlar için bir otobüs daha gerekir: <b>4</b>.'],
    ['Açık uçlu soruda', 'İşlemleri tek tek göster ve sonucun yanına <b>birimini</b> yaz (lira, adet, kilogram).']
  ]);
  ekle('m5dikdortgen', () => biri([
    () => { const a = R(6, 15), b = R(2, a - 1), c = 2 * (a + b); return uzun(`Çevresi ${c} cm olan bir dikdörtgenin uzun kenarı ${a} cm. Kısa kenarı kaç santimetredir?`, { ans: b, hint: 'Çevrenin yarısı, uzun ve kısa kenarın toplamıdır.', exp: `${c} ÷ 2 = ${c / 2}<br>${c / 2} − ${a} = <b>${b} cm</b>` }); },
    () => { const a = R(5, 11), b = R(2, a - 1), c = 2 * (a + b), f = (x, y) => `${x} cm ve ${y} cm`; return uzun(`Çevresi ${c} cm olan bir dikdörtgenin kenar uzunlukları hangisi <b>olabilir</b>?`, { choices: sik(f(a, b), [f(a + b, a), f(a + 1, b + 1), f(2 * a, b + 1), f(a + 2, b)]), hint: `İki komşu kenarın toplamı ${c / 2} olmalı.`, exp: `${c} ÷ 2 = ${c / 2} ve ${a} + ${b} = ${c / 2}. Doğru cevap <b>${f(a, b)}</b>.` }); },
    () => { const s = R(5, 9), c = 4 * s; const L = [[s, s], [s + 1, s - 1], [s + 2, s - 2], [s + 3, s - 3]], f = p => `${p[0]} cm × ${p[1]} cm`; return uzun(`Aşağıdakilerin hepsinin çevresi ${c} cm. <b>Alanı en büyük</b> olan hangisidir?`, { choices: sik(f(L[0]), L.slice(1).map(f)), hint: 'Her birinin alanını hesapla.', exp: `Alanlar: ${L.map(p => p[0] * p[1]).join(', ')}. Çevre aynıyken kenarlar birbirine yaklaştıkça alan büyür: <b>${f(L[0])}</b>` }); },
    () => { const w = R(4, 9), h = R(3, 6); return uzun('Şekil 1 cm kenarlı birim karelere ayrıldı. Dikdörtgenin <b>alanı</b> kaç santimetrekaredir?', { vis: rectSVG(w, h, true), ans: w * h, hint: 'Bir sıradaki kare sayısını sıra sayısıyla çarp.', exp: `Bir sırada ${w} kare, ${h} sıra var: ${w} × ${h} = <b>${w * h} cm²</b>` }); },
    () => { const b = R(4, 12), a = b + R(2, 8); return uzun(`Kenarları ${a} m ve ${b} m olan dikdörtgen bahçenin çevresine 2 sıra tel çekilecek. Kaç metre tel gerekir?`, { ans: 4 * (a + b), hint: 'Önce çevreyi bul, sonra sıra sayısıyla çarp.', exp: `Çevre: 2 × (${a} + ${b}) = ${2 * (a + b)} m<br>2 sıra: ${2 * (a + b)} × 2 = <b>${4 * (a + b)} m</b>` }); }
  ]), [
    ['Çevre', 'Dikdörtgenin çevresi 2 × (uzun kenar + kısa kenar). Çevre biliniyorsa <b>yarısını</b> al: iki komşu kenarın toplamını verir.'],
    ['Aynı çevre, farklı kenarlar', 'Çevresi 20 cm olan dikdörtgen 9-1, 8-2, 7-3 ya da 6-4 cm olabilir. Hepsinin alanı farklıdır.'],
    ['Alan', 'İçine sığan birim kare sayısıdır: uzun kenar × kısa kenar. Birimi <b>cm²</b> ya da <b>m²</b>.'],
    ['Karıştırma', 'Çevre bir uzunluktur (cm). Alan bir yüzeydir (cm²). “Tel, çit, şerit” çevreyi; “halı, boya, fayans” alanı sorar.']
  ]);

  // ================================================================ 6. SINIF
  const BAS = ['onda birler', 'yüzde birler', 'binde birler'];
  ekle('m6ondalik', () => biri([
    () => { const r = karis([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), s = `${r[0]}${r[1]},${r[2]}${r[3]}${r[4]}`, k = R(2, 4), v = r[k] / 10 ** (k - 1); return uzun(`<b>${s}</b> sayısında ${r[k]} rakamının basamak değeri kaçtır?`, { choices: sik(v, [r[k], v * 10, v / 10, v * 100], dc), hint: `${r[k]} rakamı ${BAS[k - 2]} basamağında.`, exp: `${BAS[k - 2]} basamağı: ${F(r[k], 10 ** (k - 1))} = <b>${dc(v)}</b>` }); },
    () => { const a = R(1, 9), b = R(1, 9), c = R(1, 9), d = R(1, 9), v = a * 10 + b + c / 10 + d / 1000; return uzun(`${a} onluk, ${b} birlik, ${c} onda birlik ve ${d} binde birlikten oluşan sayı hangisidir?`, { choices: sik(dc(v), [dc(a * 10 + b + c / 10 + d / 100), dc(a * 10 + b + c / 100 + d / 1000), dc(b * 10 + a + c / 10 + d / 1000), dc(a * 10 + b + d / 10 + c / 1000)]), hint: 'Yüzde birler söylenmedi: oraya 0 yaz.', exp: `Yüzde birler basamağı 0: <b>${dc(v)}</b>` }); },
    () => { const a = R(2, 9), b = R(1, 9), c = R(1, 9); return uzun(`(${a} × 1) + (${b} × ${F(1, 10)}) + (${c} × ${F(1, 100)}) çözümlemesi hangi sayıya aittir?`, { choices: sik(dc(a + b / 10 + c / 100), [dc(a + c / 10 + b / 100), dc(a + b / 100 + c / 1000), dc(a * 10 + b + c / 10), dc(a + b / 10 + c / 1000)]), hint: F(1, 10) + ' onda birler basamağıdır.', exp: `${a} + ${dc(b / 10)} + ${dc(c / 100)} = <b>${dc(a + b / 10 + c / 100)}</b>` }); },
    () => { const t = R(2, 8), L = [t + .5, t + .05, t + .55, t + .505].map(x => Math.round(x * 1000) / 1000), b = chance(.5), d = b ? t + .55 : t + .05; return uzun(`Hangisi <b>en ${b ? 'büyüktür' : 'küçüktür'}</b>?`, { choices: sik(d, L, dc), hint: 'Virgülden sonraki basamak sayısını sıfır ekleyerek eşitle.', exp: `Üç basamağa tamamla: ${L.map(x => x.toFixed(3).replace('.', ',')).join(' · ')}. Cevap <b>${dc(d)}</b>.` }); }
  ]), [
    ['Virgülden sonrası', 'Sırasıyla <b>onda birler, yüzde birler, binde birler</b>. 4,275 → 2 onda birlik, 7 yüzde birlik, 5 binde birlik.'],
    ['Basamak değeri', '4,275 sayısında 7’nin basamak değeri 0,07 yani 7/100’dür.'],
    ['Çözümleme', '36,08 = (3 × 10) + (6 × 1) + (8 × 1/100). Onda birler basamağı 0 olduğu için yazılmadı.'],
    ['Karşılaştırma', 'Sondaki sıfır değeri değiştirmez: 0,5 = 0,50. Bu yüzden 0,5 sayısı 0,45’ten büyüktür. Rakam çok diye sayı büyük olmaz.']
  ]);
  ekle('m6kesirbolme', () => biri([
    () => { let a, b; do { a = R(2, 9); b = R(3, 9); } while (a % b === 0 || gcd(a, b) > 1); return uzun(`${a} ekmek ${b} kişiye eşit paylaştırılıyor. Bir kişiye kaç ekmek düşer?`, { choices: sik([a, b], [[b, a], [1, b], [a, a + b], [1, a]], x => F(x[0], x[1])), hint: 'Paylaştırılan paya, kişi sayısı paydaya yazılır.', exp: `${a} ÷ ${b} = <b>${F(a, b)}</b>` }); },
    () => { const [n, d, v] = pick([[3, 4, .75], [1, 4, .25], [2, 5, .4], [3, 5, .6], [1, 8, .125], [3, 8, .375], [5, 8, .625], [7, 4, 1.75], [9, 5, 1.8], [5, 4, 1.25]]); return uzun(`${F(n, d)} kesrinin ondalık gösterimi kaçtır?`, { ans: v, hint: `${n} sayısını ${d} sayısına böl.`, exp: `${n} ÷ ${d} = <b>${dc(v)}</b>` }); },
    () => { const b = R(3, 9), t = R(1, 4), k = R(1, b - 1), a = t * b + k; return uzun(`${a} ÷ ${b} işleminin sonucu hangi tam sayılı kesirdir?`, { choices: sik(`${t} ${F(k, b)}`, [`${k} ${F(t, b)}`, `${t} ${F(b, k)}`, `${t + 1} ${F(k, b)}`, `${t} ${F(k, a)}`]), hint: 'Bölüm tam kısım, kalan pay, bölen paydadır.', exp: `${a} = ${t} × ${b} + ${k} → <b>${t} ${F(k, b)}</b>` }); },
    () => { const b = pick([4, 5, 8]), a = R(1, b - 1); return uzun(`${F(a, b)} kesri hangi bölme işleminin sonucudur?`, { choices: sik(`${a} ÷ ${b}`, [`${b} ÷ ${a}`, `${a} ÷ ${a + b}`, `${b} ÷ ${a + b}`, `${a + b} ÷ ${b}`]), hint: 'Kesir çizgisi bölme anlamına gelir.', exp: `Pay ÷ payda: <b>${a} ÷ ${b}</b>` }); }
  ]), [
    ['Kesir çizgisi bölmedir', '3 ÷ 4 = 3/4. Paylaştırılan <b>paya</b>, kişi sayısı <b>paydaya</b> yazılır.'],
    ['Kesirden ondalığa', 'Payı paydaya böl: 3 ÷ 4 = 0,75. Ya da paydayı 10, 100, 1000 yap: 3/4 = 75/100.'],
    ['Tam sayılı kesir', '17 ÷ 5 → bölüm 3, kalan 2 → 3 tam 2/5.'],
    ['Devirli sayı', '1 ÷ 3 = 0,333… bölme hiç bitmez; üstüne çizgi konarak gösterilir.']
  ]);
  ekle('m6problem', () => biri([
    () => { const d = pick([4, 5, 8]), n = R(1, d - 1), t = d * R(12, 45); return uzun(`${t} sayfalık bir kitabın ${F(n, d)} kadarını okuyan ${pick(adlar)} için <b>geriye</b> kaç sayfa kalır?`, { ans: t - t / d * n, hint: 'Önce okunan sayfayı bul.', exp: `${t} ÷ ${d} = ${t / d}, ${t / d} × ${n} = ${t / d * n}<br>${t} − ${t / d * n} = <b>${t - t / d * n}</b>` }); },
    () => { const y = pick([10, 20, 25, 30, 40]), f = 20 * R(6, 30); return uzun(`${nb(f)} liralık bir montta %${y} indirim var. İndirimli fiyat kaç liradır?`, { ans: f - f * y / 100, hint: `%${y}, 100’de ${y} demektir.`, exp: `İndirim: ${f} × ${F(y, 100)} = ${f * y / 100}<br>${f} − ${f * y / 100} = <b>${dc(f - f * y / 100)} lira</b>` }); },
    () => { const a = R(12, 38) / 4, n = R(3, 8); return uzun(`Bir şişede ${dc(a)} dL meyve suyu var. ${n} şişede toplam kaç desilitre meyve suyu olur?`, { ans: a * n, hint: 'Virgülsüz gibi çarp, sonra virgülü yerine koy.', exp: `${dc(a)} × ${n} = <b>${dc(a * n)} dL</b>` }); },
    () => { const p = R(3, 9), k = pick([2, 4, 5]), t = p * R(1, 3); return uzun(`${t} kilogram fındık, her birine ${F(1, k)} kilogram konarak paketleniyor. Kaç paket olur?`, { ans: t * k, hint: 'Bir kilogramdan kaç paket çıkar?', exp: `${t} ÷ ${F(1, k)} = ${t} × ${k} = <b>${t * k}</b>` }); },
    () => { const b = pick([[1, 2, 1, 4], [1, 3, 1, 6], [2, 5, 3, 10], [1, 4, 3, 8], [1, 2, 1, 5]]), n = b[0] * b[3] + b[2] * b[1], d = b[1] * b[3]; return uzun(`Bir deponun önce ${F(b[0], b[1])} kadarı, sonra ${F(b[2], b[3])} kadarı dolduruldu. Deponun toplam kaçta kaçı doldu?`, { choices: sik(kes(n, d), [F(b[0] + b[2], b[1] + b[3]), kes(b[0] * b[2], d), kes(d - n, d), F(b[0] + b[2], b[3])]), hint: 'Paydaları eşitle.', exp: `${F(b[0], b[1])} + ${F(b[2], b[3])} = <b>${kes(n, d)}</b>` }); }
  ]), [
    ['Bir sayının kesir kadarı', '120’nin 3/5’i: 120 ÷ 5 = 24, 24 × 3 = <b>72</b>. “Kalan” soruluyorsa çıkarmayı unutma.'],
    ['Yüzde', '%25 = 25/100 = 1/4. 200 liranın %25’i 50 liradır; indirimli fiyat 150 liradır.'],
    ['Toplama ve çıkarma', 'Önce paydaları eşitle. Paydaları toplama! 1/2 + 1/4 = 2/4 + 1/4 = <b>3/4</b>.'],
    ['Çarpma ve bölme', 'Çarpmada payla pay, paydayla payda. Bölmede ikinci kesri <b>ters çevir ve çarp</b>.'],
    ['Ondalıkta virgül', 'Toplarken virgülleri alt alta getir. Çarparken virgülden sonraki basamakları say.']
  ]);
  const UZ = [['km', 1e6], ['m', 1000], ['dm', 100], ['cm', 10], ['mm', 1]];
  ekle('m6uzunluk', () => biri([
    () => { const L = [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'mm', 1000], ['cm', 'mm', 10], ['m', 'dm', 10]], [a, b, k] = pick(L), v = pick([R(2, 25), R(11, 89) / 10, R(101, 499) / 100]); return uzun(`${dc(v)} ${a} kaç ${b} eder?`, { ans: Math.round(v * k * 1000) / 1000, hint: `1 ${a} = ${nb(k)} ${b}`, exp: `Küçük birime çevirirken çarp: ${dc(v)} × ${nb(k)} = <b>${dc(v * k)} ${b}</b>` }); },
    () => { const L = [['m', 'km', 1000], ['cm', 'm', 100], ['mm', 'cm', 10], ['mm', 'm', 1000]], [a, b, k] = pick(L), v = k * R(11, 95) / 10; return uzun(`${nb(v)} ${a} kaç ${b} eder?`, { ans: v / k, hint: `1 ${b} = ${nb(k)} ${a}`, exp: `Büyük birime çevirirken böl: ${nb(v)} ÷ ${nb(k)} = <b>${dc(v / k)} ${b}</b>` }); },
    () => { const t = R(12, 30) / 10, n = R(2, 5), c = R(15, 30); return uzun(`${dc(t)} metrelik kurdeleden her biri ${c} cm olan ${n} parça kesildi. Kaç santimetre kurdele kaldı?`, { ans: Math.round(t * 100) - n * c, hint: 'Önce metreyi santimetreye çevir.', exp: `${dc(t)} m = ${Math.round(t * 100)} cm<br>${n} × ${c} = ${n * c}<br>${Math.round(t * 100)} − ${n * c} = <b>${Math.round(t * 100) - n * c} cm</b>` }); },
    () => { const m = R(2, 9), L = [[m, 'm'], [m * 100 + 40, 'cm'], [m * 1000 - 300, 'mm'], [m * 10 + 1, 'dm']], mm = x => x[0] * UZ.find(u => u[0] === x[1])[1], d = L.reduce((a, b) => mm(b) > mm(a) ? b : a), f = x => `${nb(x[0])} ${x[1]}`; return uzun('Hangisi <b>en uzundur</b>?', { choices: sik(f(d), L.map(f)), hint: 'Hepsini santimetreye çevir.', exp: L.map(x => `${f(x)} = ${dc(mm(x) / 10)} cm`).join('<br>') + `<br>En uzunu <b>${f(d)}</b>` }); },
    () => { const s = pick([['Bir karıncanın boyu', 'mm'], ['İki şehir arasındaki uzaklık', 'km'], ['Bir sınıfın boyu', 'm'], ['Bir kurşun kalemin boyu', 'cm']]); return uzun(`${s[0]} için en uygun ölçme birimi hangisidir?`, { choices: sik(s[1], ['km', 'm', 'cm', 'mm']), hint: 'Sayı ne çok büyük ne çok küçük çıkmalı.', exp: `${s[0]} <b>${s[1]}</b> ile ölçülür.` }); }
  ]), [
    ['Merdiven', 'km → m → dm → cm → mm. 1 km = 1000 m, 1 m = 10 dm = 100 cm = 1000 mm, 1 cm = 10 mm.'],
    ['Çarp mı, böl mü?', '<b>Küçük birime</b> geçerken çarp (3 m = 300 cm). <b>Büyük birime</b> geçerken böl (450 cm = 4,5 m).'],
    ['Problemde ilk iş', 'Bütün uzunlukları <b>aynı birime</b> çevir, sonra topla ya da çıkar. Cevabı sorulan birimde yaz.']
  ]);
  const AD5 = [['Kedi', 'Köpek', 'Kuş', 'Balık'], ['Elma', 'Muz', 'Çilek', 'Üzüm'], ['Futbol', 'Yüzme', 'Tenis', 'Satranç']], KONU5 = ['en sevdikleri hayvanı', 'en sevdikleri meyveyi', 'en sevdikleri sporu'];
  ekle('m6veri', () => {
    const k = R(0, 2), ad = AD5[k], S = karis([4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 4), v = sutun(ad, [S]), g = `Grafik, öğrencilerin ${KONU5[k]} gösteriyor.`, i = R(0, 3), j = (i + R(1, 3)) % 4;
    return biri([
      () => uzun(`${g} Araştırmaya kaç öğrenci katılmıştır?`, { vis: v, ans: top(S), hint: 'Bütün sütunları topla.', exp: `${S.join(' + ')} = <b>${top(S)}</b>` }),
      () => uzun(`${g} ${ad[i]} ve ${ad[j].toLocaleLowerCase('tr')} seçenlerin sayıları arasındaki fark kaçtır?`, { vis: v, ans: Math.abs(S[i] - S[j]), hint: 'İki sütunun değerini oku, büyükten küçüğü çıkar.', exp: `${Math.max(S[i], S[j])} − ${Math.min(S[i], S[j])} = <b>${Math.abs(S[i] - S[j])}</b>` }),
      () => { const L = karis([3, 5, 6, 8, 9, 11, 12, 14]).slice(0, 5), a = Math.max(...L) - Math.min(...L); return uzun(`Bir öğrencinin 5 günde çözdüğü soru sayıları: ${L.join(', ')}. Bu verinin <b>açıklığı</b> kaçtır?`, { ans: a, hint: 'En büyük değerden en küçük değeri çıkar.', exp: `${Math.max(...L)} − ${Math.min(...L)} = <b>${a}</b>` }); },
      () => { const o = R(6, 14), f = karis([[-3, -1, 0, 4], [-2, -2, 1, 3], [-4, 0, 2, 2], [-1, -1, -1, 3]])[0], L = f.map(x => o + x); return uzun(`Dört maçta atılan sayılar: ${L.join(', ')}. <b>Aritmetik ortalama</b> kaçtır?`, { ans: o, hint: 'Topla, veri sayısına böl.', exp: `${L.join(' + ')} = ${top(L)}<br>${top(L)} ÷ 4 = <b>${o}</b>` }); },
      () => { const [s, d] = pick([['Okulumuzdaki öğrenciler en çok hangi sporu seviyor?', 'Kategorik veri'], ['Sınıfımızdaki öğrencilerin kaç kardeşi var?', 'Nicel (sayılabilen) veri'], ['Öğrenciler okula hangi araçla geliyor?', 'Kategorik veri'], ['Öğrenciler ayda kaç kitap okuyor?', 'Nicel (sayılabilen) veri']]); return uzun(`“${s}” sorusuyla toplanan veri hangi türdendir?`, { choices: sik(d, ['Kategorik veri', 'Nicel (sayılabilen) veri']), hint: 'Cevap bir sayı mı, bir ad mı?', exp: `Cevaplar ${d[0] === 'K' ? 'ad ya da grup bildirir' : 'sayılarak bulunur'}: <b>${d}</b>` }); }
    ]);
  }, [
    ['Veri türleri', '<b>Kategorik</b>: ad, renk, tür (en sevilen meyve). <b>Nicel kesikli</b>: sayılarak bulunur (kardeş sayısı).'],
    ['Açıklık', 'En büyük değer − en küçük değer. Verinin ne kadar yayıldığını gösterir.'],
    ['Aritmetik ortalama', 'Verilerin toplamı ÷ veri sayısı. 4, 6, 11 → 21 ÷ 3 = <b>7</b>.'],
    ['Grafik okurken', 'Önce başlığa, sonra eksenlere ve <b>aralıkların kaçar kaçar</b> arttığına bak.']
  ]);
  ekle('m6deneysel', () => biri([
    () => { const n = pick([20, 40, 50, 60]), k = pick([2, 4, 5, 10]), c = n / k * R(1, Math.max(1, k - 1)), g = gcd(c, n); return uzun(`Bir madenî para ${n} kez atılıyor, ${c} kez tura geliyor. Bu deneye göre tura gelmesinin <b>deneysel olasılığı</b> kaçtır?`, { choices: sik(kes(c, n), [kes(n - c, n), kes(1, n), F(1, 6), F(1, 2), kes(c, n + c)]), hint: 'Turanın geldiği deneme sayısı ÷ toplam deneme sayısı', exp: `${F(c, n)}${g > 1 ? ' = ' + kes(c, n) : ''} → <b>${kes(c, n)}</b>` }); },
    () => { const S = [R(8, 18), R(8, 18), R(8, 18)], t = 50, a = S[0], b = S[1], c = t - a - b, R3 = [a, b, c], i = R(0, 2), ad = ['kırmızı', 'mavi', 'yeşil']; return uzun(`Bir torbadan top çekilip geri atılıyor. Sonuçlar tablodadır. ${ad[i][0].toLocaleUpperCase('tr') + ad[i].slice(1)} top çekmenin deneysel olasılığı hangisidir?`, { vis: kutu([['Renk', ...ad], ['Çekilme', ...R3]]), choices: sik(F(R3[i], t), [F(R3[(i + 1) % 3], t), F(1, 3), F(R3[i], t - R3[i]), F(R3[(i + 2) % 3], t), F(1, t)]), hint: 'Önce toplam çekiliş sayısını bul.', exp: `Toplam ${t} çekiliş, ${R3[i]} kez ${ad[i]}: <b>${F(R3[i], t)}</b>` }); },
    () => { const p = pick([[1, 4], [1, 5], [3, 10], [2, 5]]), n = 100 * R(1, 4); return uzun(`Bir basketbolcunun yaptığı atışlarda basket olmasının deneysel olasılığı ${F(p[0], p[1])}. Bu oyuncunun ${n} atışta yaklaşık kaç basket atması beklenir?`, { ans: n * p[0] / p[1], hint: `${n} sayısının ${p[0]}/${p[1]} kadarını bul.`, exp: `${n} ÷ ${p[1]} × ${p[0]} = <b>${n * p[0] / p[1]}</b>` }); }
  ]), [
    ['Deneysel olasılık', 'Olayın gerçekleşme sayısı ÷ toplam deneme sayısı. 50 atışta 20 tura → 20/50 = 2/5.'],
    ['Deneme arttıkça', 'Az denemede sonuç şaşırtabilir. Deneme sayısı arttıkça sonuç kararlı hâle gelir ve tahmin güçlenir.'],
    ['Tahminde kullan', 'Deneysel olasılık 3/10 ise 200 denemede yaklaşık 200 × 3/10 = <b>60</b> kez beklenir.']
  ]);

  // ================================================================ 7. SINIF
  ekle('m7rasyonel', () => biri([
    () => { const d = pick([5, 6, 8]), a = R(1, d - 2), t = d * R(15, 60), k = t - t / d * a, y = pick([2, 3]), kk = k % y === 0 ? y : 1; return uzun(`${pick(adlar)} ${t} lirasının ${F(a, d)} kadarını harcadı${kk > 1 ? `, kalan parasının ${F(1, kk)} kadarını biriktirdi` : ''}. ${kk > 1 ? 'Kaç lira <b>biriktirdi</b>?' : 'Kaç lirası <b>kaldı</b>?'}`, { ans: kk > 1 ? k / kk : k, hint: 'Önce harcanan parayı bul.', exp: `Harcanan: ${t} × ${F(a, d)} = ${t / d * a}<br>Kalan: ${k}${kk > 1 ? `<br>${k} ÷ ${kk} = <b>${k / kk}</b>` : ` → <b>${k}</b>`}` }); },
    () => { const s = -R(2, 9), a = R(10, 55) / 10, b = R(6, 40) / 10, v = Math.round((s + a - b) * 10) / 10; return uzun(`Sabah ${sg(s)} °C olan sıcaklık öğleye kadar ${dc(a)} °C arttı, akşam ${dc(b)} °C azaldı. Akşam sıcaklık kaç derecedir?`, { ans: v, hint: 'Artışı topla, azalışı çıkar.', exp: `${sg(s)} + ${dc(a)} = ${sg(Math.round((s + a) * 10) / 10).replace('.', ',')}<br>− ${dc(b)} → <b>${sg(v).replace('.', ',')} °C</b>` }); },
    () => { const u = pick([[3, 4], [2, 3], [3, 5]]), n = u[0] * R(4, 12); return uzun(`${n} metrelik ip, her biri ${F(u[0], u[1])} metre olan parçalara ayrılıyor. Kaç parça elde edilir?`, { ans: n * u[1] / u[0], hint: 'Bölmede ikinci kesri ters çevir, çarp.', exp: `${n} ÷ ${F(u[0], u[1])} = ${n} × ${F(u[1], u[0])} = <b>${n * u[1] / u[0]}</b>` }); },
    () => { const L = [[1, 2, 1, 3], [3, 4, 1, 6], [2, 3, 1, 4], [5, 6, 1, 2]], [a, b, c, d] = pick(L), n = -a * d + c * b, m = b * d; return uzun(`−${F(a, b)} + ${F(c, d)} işleminin sonucu kaçtır?`, { choices: sik(kes(n, m), [kes(-n, m), kes(-(a * d + c * b), m), kes(c - a, b + d), kes(a * d + c * b, m)]), hint: 'Paydaları eşitle, işaretlere dikkat et.', exp: `−${F(a * d / gcd(b, d), m / gcd(b, d))} + ${F(c * b / gcd(b, d), m / gcd(b, d))} = <b>${kes(n, m)}</b>` }); }
  ]), [
    ['İşlem sırası', 'Parantez → üs → çarpma ve bölme → toplama ve çıkarma.'],
    ['İşaretler', 'Çarpma ve bölmede aynı işaret <b>+</b>, farklı işaret <b>−</b>. Toplamada farklı işaretliler çıkarılır, büyük olanın işareti yazılır.'],
    ['“Kalanın” sözcüğüne dikkat', '“Kalan parasının yarısı” derken bütün değişir: önce kalanı bul, sonra yarısını al.'],
    ['Bölme', 'Birinciyi aynen yaz, ikinciyi ters çevir ve çarp: 6 ÷ 3/4 = 6 × 4/3 = <b>8</b>.']
  ]);
  const yeniYapi = () => { let H; do { const a = R(2, 3), b = 2; H = Array.from({ length: a }, () => Array(b).fill(0)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const ust = Math.min(i ? H[i - 1][j] : 3, j ? H[i][j - 1] : 3); H[i][j] = R(i + j === 0 ? 2 : 0, ust); } } while (H.some(r => !r[0]) || top(H.flat()) < 4 || new Set(H.map(r => r[0])).size < 2); return H; };
  ekle('m7gorunum', () => {
    const H = yeniYapi(), on = H.map(r => Math.max(...r)), sag = [...H[0].keys()].reverse().map(j => Math.max(...H.map(r => r[j]))).filter(Boolean), v = yapi(H);
    const boz = S => { const o = []; o.push(S.slice().reverse(), S.map((x, i) => i === 0 ? Math.max(1, x - 1) : x), S.map((x, i) => i === S.length - 1 ? Math.min(3, x + 1) : x), [...S, 1], S.map(() => Math.max(...S)), S.map((x, i) => i === 0 ? Math.min(3, x + 1) : x), [1, ...S]); return o.filter(x => x.join() !== S.join()); };
    return biri([
      () => uzun('Eş küplerle kurulan yapıya <b>önden</b> bakan biri hangi görünümü görür?', { vis: v, choices: sik(on, boz(on), gorunus), hint: 'Her sütunda en yüksek küpü say.', exp: `Önden bakınca soldan sağa yükseklikler: <b>${on.join(', ')}</b>` }),
      () => uzun('Eş küplerle kurulan yapıya <b>sağdan</b> bakan biri hangi görünümü görür?', { vis: v, choices: sik(sag, boz(sag), gorunus), hint: 'Sağdan bakınca öndeki sütun solda kalır.', exp: `Sağdan bakınca soldan sağa yükseklikler: <b>${sag.join(', ')}</b>` }),
      () => { const u = H.flat().filter(Boolean).length; return uzun('Eş küplerle kurulan yapıya <b>üstten</b> bakan biri kaç kare görür?', { vis: v, ans: u, hint: 'Yükseklik önemli değil: yerdeki sütunları say.', exp: `Zeminde ${u} sütun var: <b>${u}</b> kare` }); },
      () => { const u = top(H.flat()); return uzun('Yapıda kaç eş küp kullanılmıştır? (Görünmeyen küp yoktur.)', { vis: v, ans: u, hint: 'Sütun sütun say ve topla.', exp: `Sütunlar: ${H.flat().filter(Boolean).join(' + ')} = <b>${u}</b>` }); }
    ]);
  }, [
    ['Yönler', 'Önden ve arkadan görünüm birbirinin <b>aynadaki</b> görüntüsüdür. Sağdan ve soldan görünüm de öyle.'],
    ['Önden bakış', 'Her sütundaki <b>en yüksek</b> küp görünür; arkadaki alçak küpler gizlenir.'],
    ['Üstten bakış', 'Yükseklik belli olmaz. Yalnız zemindeki sütunların yeri görünür.'],
    ['Küp sayısı', 'Üstten görünüme her karenin yüksekliğini yaz ve topla.']
  ]);
  const uc = () => { let a, b, c; do { a = R(3, 12); b = R(2, 9); c = R(2, 10); } while (a < b); return [a, b, c]; };
  ekle('m7yuzey', () => biri([
    () => { const [a, b, c] = uc(), y = 2 * (a * b + b * c + a * c); return uzun('Dikdörtgenler prizmasının <b>yüzey alanı</b> kaç santimetrekaredir?', { vis: prizma(a, b, c, [a + ' cm', b + ' cm', c + ' cm']), ans: y, hint: 'Üç farklı yüz var; her birinden ikişer tane.', exp: `2 × (${a}·${b} + ${b}·${c} + ${a}·${c}) = 2 × ${y / 2} = <b>${y} cm²</b>` }); },
    () => { const a = R(3, 10); return uzun(`Bir ayrıtı ${a} cm olan küpün yüzey alanı kaç santimetrekaredir?`, { ans: 6 * a * a, hint: 'Küpün 6 eş yüzü vardır.', exp: `6 × ${a} × ${a} = <b>${6 * a * a} cm²</b>` }); },
    () => { const a = R(2, 9); return uzun(`Yüzey alanı ${6 * a * a} cm² olan küpün bir ayrıtı kaç santimetredir?`, { ans: a, hint: 'Önce bir yüzün alanını bul.', exp: `${6 * a * a} ÷ 6 = ${a * a}<br>${a} × ${a} = ${a * a} → <b>${a} cm</b>` }); },
    () => { const [a, b, c] = uc(), y = a * b + 2 * (b * c + a * c); return uzun(`Ayrıtları ${a} cm, ${b} cm ve yüksekliği ${c} cm olan <b>üstü açık</b> kutunun dış yüzeyi kaplanacak. Kaç santimetrekare kâğıt gerekir?`, { ans: y, hint: 'Üst yüz yok: 5 yüz kaplanır.', exp: `Taban: ${a * b}<br>Yanlar: 2 × (${b * c} + ${a * c}) = ${2 * (b * c + a * c)}<br>Toplam <b>${y} cm²</b>` }); }
  ]), [
    ['Yüzey alanı', 'Ayrıtlar a, b, c ise <b>2 × (a·b + b·c + a·c)</b>. Karşılıklı yüzler eştir.'],
    ['Küp', '6 eş kare yüzü vardır: <b>6 × a × a</b>.'],
    ['Üstü açık kutu', 'Bir yüz eksiktir: a·b + 2·(b·c + a·c). Soruda “kapaksız, üstü açık” sözlerini ara.'],
    ['Birim', 'Yüzey alanı cm², m² ile; hacim cm³, m³ ile yazılır.']
  ]);
  ekle('m7hacim', () => biri([
    () => { const [a, b, c] = uc(); return uzun('Dikdörtgenler prizmasının <b>hacmi</b> kaç santimetreküptür?', { vis: prizma(a, b, c, [a + ' cm', b + ' cm', c + ' cm']), ans: a * b * c, hint: 'Taban alanı × yükseklik', exp: `${a} × ${b} × ${c} = <b>${a * b * c} cm³</b>` }); },
    () => { const a = R(3, 6), b = R(2, 5), c = R(2, 5); return uzun(`Bir kutunun tabanına ${a * b} birim küp sığıyor. Kutuya bu katmandan ${c} tane üst üste konabiliyor. Kutunun hacmi kaç birimküptür?`, { ans: a * b * c, hint: 'Bir katmandaki küp sayısını katman sayısıyla çarp.', exp: `${a * b} × ${c} = <b>${a * b * c} birimküp</b>` }); },
    () => { const [a, b, c] = uc(); return uzun(`Hacmi ${a * b * c} cm³ olan dikdörtgenler prizmasının taban ayrıtları ${a} cm ve ${b} cm. Yüksekliği kaç santimetredir?`, { ans: c, hint: 'Hacmi taban alanına böl.', exp: `Taban: ${a} × ${b} = ${a * b}<br>${a * b * c} ÷ ${a * b} = <b>${c} cm</b>` }); },
    () => { const [a, b, c] = uc(); return uzun(`Bir dikdörtgenler prizmasının hacmi ${a * b * c} cm³. Yalnız yüksekliği <b>2 katına</b> çıkarılırsa yeni hacmi kaç santimetreküp olur?`, { ans: 2 * a * b * c, hint: 'Taban aynı kalıyor.', exp: `Yükseklik 2 katına çıkınca hacim de 2 katına çıkar: <b>${2 * a * b * c} cm³</b>` }); }
  ]), [
    ['Hacim', 'Cismin içine sığan birim küp sayısıdır. Prizmada <b>taban alanı × yükseklik = a × b × c</b>.'],
    ['Katman katman düşün', 'Tabana 12 küp sığıyor ve 5 katman varsa hacim 60 birimküptür.'],
    ['Eksik ayrıt', 'Hacim ve taban biliniyorsa yükseklik = hacim ÷ taban alanı.'],
    ['Küpün hacmi', 'a × a × a. Ayrıt 2 katına çıkarsa hacim <b>8 katına</b> çıkar.']
  ]);
  ekle('m7hbirim', () => biri([
    () => { const [a, b, k] = pick([['m³', 'dm³', 1000], ['dm³', 'cm³', 1000], ['L', 'cm³', 1000], ['m³', 'L', 1000], ['L', 'mL', 1000], ['cm³', 'mm³', 1000]]), v = pick([R(2, 9), R(12, 95) / 10]); return uzun(`${dc(v)} ${a} kaç ${b} eder?`, { ans: Math.round(v * k), hint: `1 ${a} = 1000 ${b}`, exp: `${dc(v)} × 1000 = <b>${nb(Math.round(v * k))} ${b}</b>` }); },
    () => { const [a, b] = pick([['cm³', 'dm³'], ['dm³', 'm³'], ['cm³', 'L'], ['L', 'm³']]), v = R(12, 98) * 100; return uzun(`${nb(v)} ${a} kaç ${b} eder?`, { ans: v / 1000, hint: `1000 ${a} = 1 ${b}`, exp: `${nb(v)} ÷ 1000 = <b>${dc(v / 1000)} ${b}</b>` }); },
    () => { const L = [R(2, 4) + ' dm³']; const v = parseInt(L[0], 10), S = [[v * 1000, `${v} dm³`], [v * 1000 + 400, `${nb(v * 1000 + 400)} cm³`], [v * 1000 - 500, `${dc(v - .5)} L`], [40, '40 cm³']], d = S.reduce((a, b) => b[0] > a[0] ? b : a); return uzun('Hangi hacim <b>en büyüktür</b>?', { choices: sik(d[1], S.map(x => x[1])), hint: 'Hepsini santimetreküpe çevir.', exp: S.map(x => `${x[1]} = ${nb(x[0])} cm³`).join('<br>') + `<br>En büyüğü <b>${d[1]}</b>` }); }
  ]), [
    ['Biner biner', 'Hacimde her basamak 1000’dir: 1 m³ = 1000 dm³, 1 dm³ = 1000 cm³.'],
    ['Sıvı ile bağlantı', '<b>1 dm³ = 1 litre</b>, 1 cm³ = 1 mL, 1 m³ = 1000 litre.'],
    ['Karıştırma', 'Uzunluk 10’ar, alan 100’er, hacim 1000’er değişir.']
  ]);
  ekle('m7prizmaprob', () => biri([
    () => { const a = 10 * R(3, 8), b = 10 * R(2, 5), c = 10 * R(2, 5); return uzun(`İç ölçüleri ${a} cm, ${b} cm ve ${c} cm olan akvaryum tamamen dolu. İçinde kaç <b>litre</b> su vardır?`, { ans: a * b * c / 1000, hint: '1000 cm³ = 1 litre', exp: `${a} × ${b} × ${c} = ${nb(a * b * c)} cm³<br>÷ 1000 = <b>${dc(a * b * c / 1000)} L</b>` }); },
    () => { const k = R(2, 5), p = R(2, 5), q = R(2, 4), r = R(2, 4); return uzun(`Ayrıtları ${k * p} cm, ${k * q} cm ve ${k * r} cm olan kutuya, bir ayrıtı ${k} cm olan küplerden en çok kaç tane sığar?`, { ans: p * q * r, hint: 'Her ayrıta kaç küp dizildiğini bul.', exp: `${k * p} ÷ ${k} = ${p}, ${k * q} ÷ ${k} = ${q}, ${k * r} ÷ ${k} = ${r}<br>${p} × ${q} × ${r} = <b>${p * q * r}</b>` }); },
    () => { const a = R(4, 8), b = R(3, 6), c = 3, f = pick([20, 25, 30]), y = 2 * (a * c + b * c); return uzun(`Tabanı ${a} m × ${b} m, yüksekliği ${c} m olan odanın yalnız <b>dört duvarı</b> boyanacak. 1 m² boya ${f} lira ise kaç lira ödenir? (Kapı ve pencere hesaba katılmıyor.)`, { ans: y * f, hint: 'Taban ve tavan boyanmıyor.', exp: `Duvarlar: 2 × (${a}·${c} + ${b}·${c}) = ${y} m²<br>${y} × ${f} = <b>${nb(y * f)} lira</b>` }); },
    () => { const a = 10 * R(3, 6), b = 10 * R(2, 4), h = R(12, 20), y = R(2, 6); return uzun(`Taban ayrıtları ${a} cm ve ${b} cm olan kapta su yüksekliği ${h} cm. Suya batan bir taş, su yüksekliğini ${h + y} cm yapıyor. Taşın hacmi kaç santimetreküptür?`, { ans: a * b * y, hint: 'Yükselen suyun hacmi, taşın hacmine eşittir.', exp: `Yükselme: ${y} cm<br>${a} × ${b} × ${y} = <b>${nb(a * b * y)} cm³</b>` }); }
  ]), [
    ['Hacim mi, yüzey mi?', '“Su, kum, kaç küp sığar” → <b>hacim</b>. “Boya, kâğıt, kaplama” → <b>yüzey alanı</b>.'],
    ['Hangi yüzler?', 'Yalnız duvarlar, üstü açık kutu, taban hariç… Hesaba katılacak yüzleri önce çiz.'],
    ['Kaç küp sığar?', 'Her ayrıtı küpün ayrıtına böl, bulduklarını çarp.'],
    ['Suya batan cisim', 'Taşırdığı ya da yükselttiği suyun hacmi, cismin hacmine eşittir: taban alanı × yükselme.']
  ]);
  ekle('m7veri', () => biri([
    () => { const o = R(10, 30), f = pick([[-4, -1, 0, 5], [-3, -2, 2, 3], [-6, 1, 1, 4], [-2, -2, -1, 5]]), L = f.map(x => o + x); return uzun(`Dört günün sıcaklıkları ${L.join(', ')} °C. <b>Aritmetik ortalama</b> kaç derecedir?`, { ans: o, hint: 'Topla, 4’e böl.', exp: `${top(L)} ÷ 4 = <b>${o} °C</b>` }); },
    () => { const L = karis([R(2, 5), R(6, 9), R(10, 13), R(14, 17), R(18, 22)]), s = L.slice().sort((a, b) => a - b); return uzun(`${L.join(', ')} verisinin <b>ortancası (medyanı)</b> kaçtır?`, { ans: s[2], hint: 'Önce küçükten büyüğe sırala.', exp: `${s.join(', ')} → ortadaki <b>${s[2]}</b>` }); },
    () => { const o = R(8, 15), a = R(1, 3), b = a + R(1, 3), L = [o - b, o - a, o + a, o + b]; return uzun(`${L.join(', ')} verisinin aritmetik ortalaması ${o}. <b>Ortalama mutlak sapması</b> kaçtır?`, { ans: (a + b) / 2, hint: 'Her verinin ortalamaya uzaklığını bul, sonra bunların ortalamasını al.', exp: `Uzaklıklar: ${b}, ${a}, ${a}, ${b}<br>(${b} + ${a} + ${a} + ${b}) ÷ 4 = <b>${dc((a + b) / 2)}</b>` }); },
    () => { const S = [R(8, 14), R(15, 20), R(10, 19), R(20, 26), R(12, 18)], ad = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'], F2 = S.slice(1).map((v, i) => v - S[i]), mx = Math.max(...F2), i = F2.indexOf(mx); if (F2.filter(x => x === mx).length > 1) return M.m7veri.gen(); const f = k => `${ad[k]} – ${ad[k + 1]}`; return uzun('Çizgi grafiği beş günün sıcaklığını gösteriyor. Sıcaklık hangi iki gün arasında <b>en çok artmıştır</b>?', { vis: cizgi(ad, S, '°C'), choices: sik(f(i), [0, 1, 2, 3].map(f)), hint: 'En dik yükselen parçayı bul.', exp: `${S[i]} → ${S[i + 1]}: ${mx} derece artış, <b>${f(i)}</b>` }); },
    () => { const a = 90, b = 95; return uzun(`İki markanın satışı ${a} ve ${b}. Grafiğin dikey ekseni <b>0 yerine 88’den</b> başlatılmış. Bu grafik için hangisi doğrudur?`, { choices: sik('Aradaki farkı olduğundan büyük gösterir', ['Aradaki farkı olduğundan küçük gösterir', 'Satış sayılarını değiştirir', 'Grafik her zaman böyle çizilmelidir']), hint: 'Sütun boylarını düşün: 2 birim ve 7 birim.', exp: 'Gerçek fark yalnız 5’tir ama sütunlardan biri ötekinin üç katından uzun görünür: <b>fark abartılır</b>. Grafik okurken eksenin nereden başladığına bakılır.' }); },
    () => { const [s, d] = pick([['Bir haftadaki sıcaklık değişimi', 'Çizgi grafiği'], ['Dört sınıfın topladığı kitap sayısı', 'Sütun grafiği'], ['Aylık gelirin harcama türlerine göre payları', 'Daire grafiği']]); return uzun(`“${s}” için en uygun gösterim hangisidir?`, { choices: sik(d, ['Çizgi grafiği', 'Sütun grafiği', 'Daire grafiği']), hint: 'Zaman mı, karşılaştırma mı, bütünün parçaları mı?', exp: `Zamanla değişim → çizgi, karşılaştırma → sütun, bütünün payları → daire. Cevap <b>${d}</b>.` }); }
  ]), [
    ['Merkezi anlatanlar', '<b>Ortalama</b>: toplam ÷ sayı. <b>Ortanca</b>: sıralayınca ortadaki. <b>Tepe değer</b>: en çok yinelenen.'],
    ['Ortalama mutlak sapma', 'Verilerin ortalamaya uzaklıklarının ortalaması. Küçükse veriler birbirine yakındır.'],
    ['Aşırı değer', 'Tek bir çok büyük ya da çok küçük değer ortalamayı bozar; o zaman ortanca daha iyi anlatır.'],
    ['Hangi grafik?', 'Zamanla değişim çizgi, karşılaştırma sütun, bütünün parçaları daire.'],
    ['Yanıltıcı grafik', 'Eksen 0’dan başlamıyorsa ya da aralıklar eşit değilse farklar olduğundan büyük görünebilir.']
  ]);

  // ================================================================ 8. SINIF
  const kok = n => `√${n}`, KS = [2, 3, 5, 6, 7];
  ekle('m8carpbol', () => biri([
    () => { const k = pick([2, 3, 5]), a = R(1, 3), b = a + R(1, 2), x = a * a * k, y = b * b * k; return { q: `${kok(x)} × ${kok(y)} = ?`, ans: a * b * k, hint: 'Kök içlerini çarp: √a × √b = √(a·b)', exp: `${kok(x)} × ${kok(y)} = ${kok(x * y)} = <b>${a * b * k}</b>` }; },
    () => { const k = pick(KS), b = R(2, 6); return { q: `${kok(b * b * k)} ÷ ${kok(k)} = ?`, ans: b, hint: '√a ÷ √b = √(a ÷ b)', exp: `${kok(b * b)} = <b>${b}</b>` }; },
    () => { const a = R(2, 5), b = R(2, 5), [m, n] = pick([[2, 3], [2, 5], [3, 5], [2, 7]]); return uzun(`${a}${kok(m)} × ${b}${kok(n)} işleminin sonucu hangisidir?`, { choices: sik(`${a * b}${kok(m * n)}`, [`${a + b}${kok(m * n)}`, `${a * b}${kok(m + n)}`, `${a + b}${kok(m + n)}`, `${a * b * m}${kok(n)}`]), hint: 'Katsayılar kendi arasında, kök içleri kendi arasında çarpılır.', exp: `${a} × ${b} = ${a * b}, ${kok(m)} × ${kok(n)} = ${kok(m * n)} → <b>${a * b}${kok(m * n)}</b>` }); },
    () => { const k = pick([2, 3, 5, 6, 7]), a = R(2, 5), n = a * a * k; return uzun(`${kok(n)} hangisiyle çarpılırsa sonuç bir <b>doğal sayı</b> olur?`, { choices: sik(kok(k), [2, 3, 5, 6, 7, 10].filter(x => x !== k).map(kok)), hint: `${kok(n)} ifadesini a√b biçiminde yaz.`, exp: `${kok(n)} = ${a}${kok(k)}. ${a}${kok(k)} × ${kok(k)} = ${a} × ${k} = ${a * k} → <b>${kok(k)}</b>` }); }
  ]), [
    ['Çarpma', '√a × √b = √(a·b). Katsayılar ayrı çarpılır: 2√3 × 5√2 = <b>10√6</b>.'],
    ['Bölme', '√a ÷ √b = √(a ÷ b). √48 ÷ √3 = √16 = <b>4</b>.'],
    ['Doğal sayı yapan çarpan', 'Önce a√b biçimine getir: √12 = 2√3. √3 ile çarpınca 2 × 3 = 6 olur. √12’nin kendisi, 2√3, 5√3 de olur.'],
    ['Tuzak', '√9 + √16 = 7’dir, √25 değildir. Çarpma kuralı toplamada <b>geçmez</b>.']
  ]);
  ekle('m8topla', () => biri([
    () => { const k = pick(KS), a = R(4, 9), b = R(2, 6), c = R(1, 3); return uzun(`${a}${kok(k)} + ${b}${kok(k)} − ${c}${kok(k)} işleminin sonucu hangisidir?`, { choices: sik(`${a + b - c}${kok(k)}`, [`${a + b - c}${kok(k * 2)}`, `${a + b + c}${kok(k)}`, `${a + b - c}${kok(3 * k)}`, `${a - b + c}${kok(k)}`]), hint: 'Kök içleri aynı: katsayılarla işlem yap.', exp: `${a} + ${b} − ${c} = ${a + b - c} → <b>${a + b - c}${kok(k)}</b>` }); },
    () => { const k = pick([2, 3, 5]), a = R(2, 4), b = a + R(1, 2), t = a + b; return uzun(`${kok(a * a * k)} + ${kok(b * b * k)} işleminin sonucu hangisidir?`, { choices: sik(`${t}${kok(k)}`, [kok(a * a * k + b * b * k), `${t}${kok(2 * k)}`, `${a * b}${kok(k)}`, `${t + 1}${kok(k)}`]), hint: 'Önce ikisini de a√b biçiminde yaz.', exp: `${kok(a * a * k)} = ${a}${kok(k)}, ${kok(b * b * k)} = ${b}${kok(k)} → <b>${t}${kok(k)}</b>` }); },
    () => { const k = pick([2, 3]), a = R(2, 5), b = R(1, 3); return uzun(`Kenarları ${kok(a * a * k)} cm ve ${kok(b * b * k)} cm olan dikdörtgenin çevresi kaç santimetredir?`, { choices: sik(`${2 * (a + b)}${kok(k)}`, [`${a + b}${kok(k)}`, `${2 * a * b}${kok(k)}`, `${2 * (a + b)}${kok(2 * k)}`, `${a * b * k}`]), hint: 'Önce sadeleştir, sonra 2 × (uzun + kısa).', exp: `2 × (${a}${kok(k)} + ${b === 1 ? '' : b}${kok(k)}) = <b>${2 * (a + b)}${kok(k)}</b>` }); }
  ]), [
    ['Aynı kök şart', 'Toplama ve çıkarma ancak <b>kök içleri aynıysa</b> yapılır: 5√2 + 3√2 = 8√2.'],
    ['Önce sadeleştir', '√12 + √27 = 2√3 + 3√3 = <b>5√3</b>. Kök içlerini doğrudan toplama.'],
    ['Olmayanı zorlama', '√2 + √3 daha sade yazılamaz; √5 değildir.']
  ]);
  ekle('m8gercek', () => biri([
    () => { const a = pick([[.04, .2], [.09, .3], [.16, .4], [.25, .5], [.36, .6], [.49, .7], [.64, .8], [.81, .9], [1.21, 1.1], [1.44, 1.2], [2.25, 1.5], [1.69, 1.3]]); return { q: `√${dc(a[0])} = ?`, ans: a[1], hint: 'Ondalık sayıyı kesre çevir, pay ve paydanın karekökünü al.', exp: `√(${Math.round(a[0] * 100)}/100) = ${Math.round(a[1] * 10)}/10 = <b>${dc(a[1])}</b>` }; },
    () => { let n; do { n = R(10, 160); } while (Number.isInteger(Math.sqrt(n))); const k = Math.floor(Math.sqrt(n)); return uzun(`${kok(n)} hangi iki ardışık doğal sayı arasındadır?`, { choices: sik(`${k} ile ${k + 1}`, [`${k - 1} ile ${k}`, `${k + 1} ile ${k + 2}`, `${k + 2} ile ${k + 3}`, `${Math.floor(n / 2)} ile ${Math.floor(n / 2) + 1}`]), hint: 'En yakın tam kare sayıları bul.', exp: `${k * k} &lt; ${n} &lt; ${(k + 1) ** 2} → <b>${k} ile ${k + 1}</b> arasında` }); },
    () => { const ir = chance(.5), I = karis([kok(7), kok(12), 'π', kok(20), kok(3)]), Q = karis([kok(25), '0,333…', F(5, 7), '−4', kok('0,09'), '1,25']); return uzun(`Hangisi <b>${ir ? 'irrasyonel' : 'rasyonel'}</b> bir sayıdır?`, { choices: ir ? sik(I[0], Q) : sik(Q[0], I), hint: 'İki tam sayının oranı olarak yazılabiliyorsa rasyoneldir.', exp: `<b>${ir ? I[0] : Q[0]}</b> ${ir ? 'iki tam sayının oranı olarak yazılamaz' : 'iki tam sayının oranı olarak yazılabilir'}. Tam kare olmayan sayıların karekökleri ve π irrasyoneldir.` }); }
  ]), [
    ['Ondalık sayının karekökü', '√0,49 = √(49/100) = 7/10 = <b>0,7</b>. Dikkat: √0,9 sayısı 0,3 değildir.'],
    ['Hangi iki sayı arasında?', '49 < 55 < 64 olduğundan √55, 7 ile 8 arasındadır ve 7’ye daha yakındır.'],
    ['Rasyonel mi, irrasyonel mi?', 'Tam sayılar, kesirler, devirli ondalıklar <b>rasyoneldir</b>. π ve √2, √3, √5 gibi sayılar <b>irrasyoneldir</b>. √16 = 4 rasyoneldir.'],
    ['Gerçek sayılar', 'Rasyonel ve irrasyonel sayıların tamamı.']
  ]);
  ekle('m8grafik', () => biri([
    () => { const ad = ['Kitap', 'Spor', 'Müzik', 'Oyun'], D = pick([[90, 120, 60, 90], [120, 60, 100, 80], [150, 90, 40, 80], [72, 108, 90, 90]]), t = 360 * R(1, 3) / pick([1, 2]), i = R(0, 3), v = t * D[i] / 360; return uzun(`Daire grafiği ${t} öğrencinin boş zaman etkinliğini gösteriyor. ${ad[i]} seçen kaç öğrenci vardır?`, { vis: daire(ad, D), ans: v, hint: `360° tüm öğrencileri gösterir; ${ad[i]} ${D[i]}°.`, exp: `${t} × ${F(D[i], 360)} = <b>${dc(v)}</b>` }); },
    () => { const t = pick([40, 60, 90, 120]), k = pick([2, 3, 4, 5, 6]), n = t / pick([4, 5, 10]); if (!Number.isInteger(n)) return M.m8grafik.gen(); return uzun(`${t} kişilik bir grupta ${n} kişi tenis seviyor. Daire grafiğinde tenisin <b>merkez açısı</b> kaç derece olur?`, { ans: n / t * 360, hint: 'Tamamı 360 derecedir.', exp: `${F(n, t)} × 360 = <b>${n / t * 360}°</b>` }); },
    () => { const ay = ['Eylül', 'Ekim', 'Kasım', 'Aralık'], A = [R(6, 20), R(6, 20), R(6, 20), R(6, 20)], B = [R(6, 20), R(6, 20), R(6, 20), R(6, 20)], f = A.map((x, i) => Math.abs(x - B[i])), mx = Math.max(...f); if (f.filter(x => x === mx).length > 1) return M.m8grafik.gen(); const tr = chance(.5); return tr ? uzun('Grafik iki sınıfın okuduğu kitap sayılarını gösteriyor. İki sınıf arasındaki fark <b>en çok</b> hangi aydadır?', { vis: sutun(ay, [A, B], ['8-A', '8-B']), choices: sik(ay[f.indexOf(mx)], ay), hint: 'Her ay iki sütunun farkını bul.', exp: `Farklar: ${ay.map((a, i) => `${a} ${f[i]}`).join(', ')} → <b>${ay[f.indexOf(mx)]}</b>` }) : uzun('Grafik iki sınıfın okuduğu kitap sayılarını gösteriyor. <b>8-A</b> dört ayda toplam kaç kitap okumuştur?', { vis: sutun(ay, [A, B], ['8-A', '8-B']), ans: top(A), hint: 'Yalnız 8-A’nın sütunlarını topla.', exp: `${A.join(' + ')} = <b>${top(A)}</b>` }); },
    () => { const [s, d, a] = pick([['Bir bebeğin aylara göre kilosu', 'Çizgi grafiği', 'Zamanla değişimi çizgi grafiği gösterir'], ['Bir okuldaki öğrencilerin ulaşım türlerinin bütün içindeki payları', 'Daire grafiği', 'Bütünün parçalarını daire grafiği gösterir'], ['Beş şehrin nüfusunun karşılaştırılması', 'Sütun grafiği', 'Grupları karşılaştırmayı sütun grafiği kolaylaştırır']]); return uzun(`“${s}” verisi için en uygun grafik hangisidir?`, { choices: sik(d, ['Çizgi grafiği', 'Sütun grafiği', 'Daire grafiği']), hint: 'Zaman mı, karşılaştırma mı, pay mı?', exp: `${a}: <b>${d}</b>` }); }
  ]), [
    ['Hangi grafik?', '<b>Çizgi</b>: zamanla değişim. <b>Sütun</b>: karşılaştırma. <b>Daire</b>: bütünün parçaları.'],
    ['Sayıdan açıya', 'Merkez açı = (parça ÷ bütün) × 360. 40 kişinin 10’u → 10/40 × 360 = <b>90°</b>.'],
    ['Açıdan sayıya', 'Parça = bütün × (açı ÷ 360). 60°, bütünün 1/6’sıdır.'],
    ['Çoklu grafik', 'Önce <b>renk açıklamasına</b> bak. Soru hangi grubu soruyorsa yalnız onun sütunlarını oku.'],
    ['Grafik çizerken', 'Başlık, eksen adları ve eşit aralıklar puan getirir.']
  ]);
  ekle('m8olasi', () => biri([
    () => { const [s, n, a] = pick([['Bir zar atılıyor', 6, '1, 2, 3, 4, 5, 6'], ['Haftanın bir günü rastgele seçiliyor', 7, 'haftanın 7 günü'], ['KALEM sözcüğünün harflerinden biri seçiliyor', 5, 'K, A, L, E, M'], ['1’den 12’ye kadar numaralı kartlardan biri çekiliyor', 12, '1’den 12’ye kadar 12 kart'], ['Yılın bir ayı rastgele seçiliyor', 12, '12 ay']]); return uzun(`${s}. Kaç <b>olası durum</b> vardır?`, { ans: n, hint: 'Gelebilecek bütün sonuçları say.', exp: `${a} → <b>${n}</b>` }); },
    () => { let a, b, c; do { a = R(2, 9); b = R(2, 9); c = R(2, 9); } while (new Set([a, b, c]).size < 3); const L = [['Kırmızı', a], ['Mavi', b], ['Sarı', c]], m = chance(.5), d = L.reduce((x, y) => (m ? y[1] > x[1] : y[1] < x[1]) ? y : x); return uzun(`Torbada ${a} kırmızı, ${b} mavi, ${c} sarı top var. Rastgele çekilen topun hangi renk olma olasılığı <b>daha ${m ? 'fazladır' : 'azdır'}</b>?`, { choices: sik(d[0], [...L.map(x => x[0]), 'Hepsi eşit']), hint: `Hangi renkten ${m ? 'en çok' : 'en az'} var?`, exp: `Sayısı ${m ? 'en çok' : 'en az'} olan renk: <b>${d[0]}</b> (${d[1]} top)` }); },
    () => { const [s, n] = pick([['Bir zar atıldığında 5 gelme', 6], ['1’den 10’a kadar numaralı kartlardan 7’yi çekme', 10], ['8 eş parçaya ayrılmış çarkta 3 numaranın gelme', 8], ['20 kişilik sınıfta kurada Ayşe’nin çıkma', 20]]); return uzun(`${s} olasılığı kaçtır?`, { choices: sik(F(1, n), [F(1, 2), F(5, n), F(1, n - 1), F(n - 1, n), '1']), hint: 'Her sonucun şansı eşit: 1/n', exp: `${n} eşit olasılıklı sonuçtan biri: <b>${F(1, n)}</b>` }); }
  ]), [
    ['Olası durum', 'Bir denemede çıkabilecek bütün sonuçlardır. Zarda 6, madenî parada 2.'],
    ['Eşit şans', 'Bütün sonuçların şansı eşitse her birinin olasılığı <b>1/n</b>’dir.'],
    ['Tek tek yaz', 'Olası durumları süslü ayraç içinde listele: zar için 1, 2, 3, 4, 5, 6. Atladığın var mı diye say.'],
    ['Az, eşit, fazla', 'Sayısı çok olanın olasılığı fazladır: 5 kırmızı, 3 mavi topta kırmızı daha olasıdır.']
  ]);
  ekle('m8olasilik', () => biri([
    () => { const a = R(2, 7), b = R(2, 7), c = R(1, 6), n = a + b + c, L = [['kırmızı', a], ['mavi', b], ['sarı', c]], [r, k] = pick(L); return uzun(`Torbada ${a} kırmızı, ${b} mavi, ${c} sarı top var. Rastgele çekilen topun <b>${r}</b> olma olasılığı kaçtır?`, { choices: sik(kes(k, n), [kes(k, n - k), F(1, 3), F(1, n), kes(n - k, n), F(1, k + 1)]), hint: 'İstenen durum ÷ tüm durumlar', exp: `${F(k, n)}${gcd(k, n) > 1 ? ' = ' + kes(k, n) : ''} → <b>${kes(k, n)}</b>` }); },
    () => { const [s, k, a] = pick([['çift sayı', 3, '2, 4, 6'], ['asal sayı', 3, '2, 3, 5'], ['4’ten büyük', 2, '5, 6'], ['3’ün katı', 2, '3, 6'], ['5’ten küçük', 4, '1, 2, 3, 4']]); return uzun(`Bir zar atılıyor. Üst yüze gelen sayının <b>${s}</b> olma olasılığı kaçtır?`, { choices: sik(kes(k, 6), [F(1, 6), kes(k === 3 ? 4 : 3, 6), kes(6 - k === k ? 5 : 6 - k, 6), F(1, k + 3), kes(2, 6)]), hint: 'Uygun sayıları yaz ve say.', exp: `Uygun: ${a} → ${F(k, 6)} = <b>${kes(k, 6)}</b>` }); },
    () => { const p = pick([[1, 3], [1, 4], [2, 5], [1, 5]]), k = p[0] * R(2, 5), n = k / p[0] * p[1]; return uzun(`Torbada ${k} kırmızı top ve bir miktar mavi top var. Kırmızı top çekme olasılığı ${F(p[0], p[1])} ise torbada kaç <b>mavi</b> top vardır?`, { ans: n - k, hint: 'Önce toplam top sayısını bul.', exp: `${F(p[0], p[1])} = ${F(k, n)} → toplam ${n}<br>${n} − ${k} = <b>${n - k}</b>` }); }
  ]), [
    ['Formül', 'Olasılık = istenen durum sayısı ÷ tüm durum sayısı. Sonucu sadeleştir.'],
    ['Tüm durumlar', 'Torbadaki <b>bütün</b> topları say, yalnız ötekileri değil. 3 kırmızı, 5 mavi → kırmızı 3/8 (3/5 değil).'],
    ['İstenenleri listele', '“Çift gelme” → 2, 4, 6 → 3 istenen durum, 6 tüm durum → 3/6 = 1/2.'],
    ['Zarda asal', '2, 3, 5 asaldır. <b>1 asal değildir.</b>']
  ]);
  ekle('m8cebir', () => biri([
    () => { const a = R(2, 7), b = R(2, 9), c = R(1, 9), t = R(0, 2), e = `${a}x² − ${b}x + ${c}`; return t === 0 ? uzun(`<b>${e}</b> ifadesinin kaç terimi vardır?`, { ans: 3, hint: 'Terimler + ve − ile ayrılır.', exp: `Terimler: ${a}x², −${b}x, ${c} → <b>3</b>` }) : t === 1 ? uzun(`<b>${e}</b> ifadesinin katsayılar toplamı kaçtır?`, { ans: a - b + c, hint: 'Sabit terim de bir katsayıdır; işaretleri unutma.', exp: `${a} + (−${b}) + ${c} = <b>${sg(a - b + c)}</b>` }) : uzun(`<b>${e}</b> ifadesinde x’li terimin katsayısı kaçtır?`, { choices: sik(sg(-b), [sg(b), sg(a), sg(c), sg(-c)]), hint: 'İşareti katsayıya dahildir.', exp: `−${b}x teriminin katsayısı <b>−${b}</b>’dir.` }); },
    () => { const a = R(2, 6), b = R(2, 7); return uzun(`${a}(x + ${b}) ifadesine <b>eşit</b> olan hangisidir?`, { choices: sik(`${a}x + ${a * b}`, [`${a}x + ${b}`, `x + ${a * b}`, `${a}x + ${a + b}`, `${a * b}x`]), hint: 'Parantezin dışındaki sayı iki terimle de çarpılır.', exp: `${a} · x + ${a} · ${b} = <b>${a}x + ${a * b}</b>` }); },
    () => { const a = R(2, 5), b = R(2, 6), c = R(1, 6), d = R(1, 6); return uzun(`${a}x + ${c} + ${b}x + ${d} ifadesinin en sade biçimi hangisidir?`, { choices: sik(`${a + b}x + ${c + d}`, [`${a + b + c + d}x`, `${a * b}x + ${c + d}`, `${a + b}x² + ${c + d}`, `${a + b}x + ${c * d + 1}`]), hint: 'Benzer terimleri topla.', exp: `${a}x + ${b}x = ${a + b}x, ${c} + ${d} = ${c + d} → <b>${a + b}x + ${c + d}</b>` }); }
  ]), [
    ['Terim, katsayı', '3x² − 5x + 2 → üç terim; katsayılar 3, −5 ve 2 (sabit terim).'],
    ['Benzer terim', 'Harfi ve üssü aynı olanlar toplanır: 4x + 3x = 7x. 4x + 3x² toplanmaz.'],
    ['Dağılma', '3(x + 4) = 3x + 12. Dışarıdaki sayı <b>her terimle</b> çarpılır.']
  ]);

  // ================================================================ 4. SINIF (yıllık plan: doğal sayılar, dört işlem)
  ekle('m4topla', () => biri([
    () => { const a = R(1200, 6400), b = R(1100, 3500); return uzun(`${nb(a)} + ${nb(b)} işleminin sonucu kaçtır?`, { ans: a + b, hint: 'Birlerden başla, elde varsa unutma.', exp: `${nb(a)} + ${nb(b)} = <b>${nb(a + b)}</b>` }); },
    () => { const b = R(1100, 4300), a = b + R(1200, 5200); return uzun(`${nb(a)} − ${nb(b)} işleminin sonucu kaçtır?`, { ans: a - b, hint: 'Yetmeyen basamakta onluk boz.', exp: `${nb(a)} − ${nb(b)} = <b>${nb(a - b)}</b>` }); },
    () => { const a = R(210, 780), b = R(110, 490), y = x => Math.round(x / 100) * 100, t = y(a) + y(b); return uzun(`${a} + ${b} işlemini, sayıları <b>en yakın yüzlüğe yuvarlayarak</b> tahmin et.`, { choices: sik(t, [t + 100, t - 100, t + 200, t - 200], nb), hint: 'Onlar basamağı 5 ve üstüyse yukarı yuvarla.', exp: `${y(a)} + ${y(b)} = <b>${nb(t)}</b>` }); },
    () => { const x = R(1200, 4800), b = R(900, 3000); return uzun(`Hangi sayıya ${nb(b)} eklersek ${nb(x + b)} olur?`, { ans: x, hint: 'Ters işlemi dene.', exp: `${nb(x + b)} − ${nb(b)} = <b>${nb(x)}</b>` }); }
  ]), [
    ['Alt alta yaz', 'Birler birlerin, onlar onların altına gelir. Toplamada <b>eldeyi</b>, çıkarmada <b>onluk bozmayı</b> unutma.'],
    ['Kontrol et', 'Çıkarmanın sonucunu çıkanla topla: eksileni bulmalısın.'],
    ['Tahmin', '473 + 218 → 500 + 200 = yaklaşık 700. Sonucun tahmine yakın olmalı.']
  ]);
  ekle('m4carp', () => biri([
    () => { const a = R(112, 380), b = R(12, 45); return uzun(`${a} × ${b} işleminin sonucu kaçtır?`, { ans: a * b, hint: 'Önce birlerle, sonra onlarla çarp; ikinci satırı bir basamak sola kaydır.', exp: `${a} × ${b % 10} = ${a * (b % 10)}<br>${a} × ${b - b % 10} = ${nb(a * (b - b % 10))}<br>Toplam <b>${nb(a * b)}</b>` }); },
    () => { const a = R(12, 95), k = pick([10, 100, 1000]); return uzun(`${a} × ${nb(k)} işleminin sonucu kaçtır?`, { ans: a * k, hint: 'Sayının sonuna sıfırları ekle.', exp: `<b>${nb(a * k)}</b>` }); },
    () => { const a = R(3, 9), b = R(3, 9); return uzun(`${a} × 5 × ${2 * b} işlemini kolay yoldan yap: önce 5 ile ${2 * b} sayısını çarp. Sonuç kaçtır?`, { ans: a * 10 * b, hint: `5 × ${2 * b} = ${10 * b}`, exp: `Çarpmada sıra değişince sonuç değişmez: ${a} × ${10 * b} = <b>${a * 10 * b}</b>` }); },
    () => { const n = R(12, 35), k = R(14, 36); return uzun(`Bir otobüste ${k} koltuk var. ${n} otobüste toplam kaç koltuk vardır?`, { ans: n * k, hint: 'Her otobüste eşit sayıda koltuk var: çarp.', exp: `${n} × ${k} = <b>${nb(n * k)}</b>` }); }
  ]), [
    ['İki basamaklıyla çarpma', '124 × 23: 124 × 3 = 372, 124 × 20 = 2480, toplam <b>2852</b>. İkinci satırı bir basamak sola kaydır.'],
    ['10, 100, 1000', 'Sayının sonuna bir, iki, üç sıfır ekle.'],
    ['Kolay yol', 'Çarpanların yeri değişse de sonuç aynıdır: 7 × 5 × 4 → 7 × 20 = 140.']
  ]);
  ekle('m4bol', () => biri([
    () => { const b = R(3, 9), c = R(120, 640); return uzun(`${nb(b * c)} ÷ ${b} işleminin sonucu kaçtır?`, { ans: c, hint: 'En büyük basamaktan başla.', exp: `<b>${c}</b> çünkü ${c} × ${b} = ${nb(b * c)}` }); },
    () => { const b = R(12, 25), c = R(11, 35), k = R(1, b - 1); return chance(.5) ? uzun(`${b * c + k} ÷ ${b} işleminde <b>kalan</b> kaçtır?`, { ans: k, hint: 'Kalan her zaman bölenden küçüktür.', exp: `${b} × ${c} = ${b * c}<br>${b * c + k} − ${b * c} = <b>${k}</b>` }) : uzun(`${b * c} ÷ ${b} işleminin sonucu kaçtır?`, { ans: c, hint: `${b} sayısının katlarını düşün.`, exp: `${b} × ${c} = ${b * c} → <b>${c}</b>` }); },
    () => { const k = pick([10, 100, 1000]), c = R(12, 95); return uzun(`${nb(c * k)} ÷ ${nb(k)} işleminin sonucu kaçtır?`, { ans: c, hint: 'Bölendeki sıfır kadar sıfır sil.', exp: `<b>${c}</b>` }); },
    () => { const b = R(4, 9), c = R(12, 60), k = R(1, b - 1); return uzun(`Bir bölme işleminde bölen ${b}, bölüm ${c}, kalan ${k}. <b>Bölünen</b> kaçtır?`, { ans: b * c + k, hint: 'Bölünen = bölen × bölüm + kalan', exp: `${b} × ${c} + ${k} = <b>${b * c + k}</b>` }); }
  ]), [
    ['Bölmenin parçaları', '<b>Bölünen = bölen × bölüm + kalan</b>. Sağlamayı bununla yap.'],
    ['Kalan', 'Kalan her zaman bölenden küçüktür. Büyükse bölmeye devam et.'],
    ['Kısa yol', '4500 ÷ 100 = 45: bölendeki sıfır sayısı kadar sıfır sil.'],
    ['Bölüme sıfır yaz', '612 ÷ 6: 1’in içinde 6 yok, bölüme <b>0</b> yaz → 102.']
  ]);
  ekle('m4problem', () => biri([
    () => { const a = R(6, 9), b = R(45, 95), p = 1000; return uzun(`Tanesi ${b} lira olan ${a} kitap alan biri ${nb(p)} lira verirse kaç lira geri alır?`, { ans: p - a * b, hint: 'Önce kitapların tutarını bul.', exp: `${a} × ${b} = ${a * b}<br>${nb(p)} − ${a * b} = <b>${p - a * b}</b>` }); },
    () => { const s = R(12, 24), n = R(11, 25), d = R(20, 60); return uzun(`Bir bahçıvan her sıraya ${s} fidan dikerek ${n} sıra yaptı. Elinde ${d} fidan kaldı. Başlangıçta kaç fidanı vardı?`, { ans: s * n + d, hint: 'Dikilenleri bul, kalanı ekle.', exp: `${s} × ${n} = ${s * n}<br>${s * n} + ${d} = <b>${s * n + d}</b>` }); },
    () => { const k = pick([4, 5, 6, 8]), c = R(21, 60), v = R(30, 90); return uzun(`${k * c + v} cevizin ${v} tanesi yenildi, kalanı ${k} torbaya eşit paylaştırıldı. Bir torbada kaç ceviz vardır?`, { ans: c, hint: 'Önce kalan cevizleri bul.', exp: `${k * c + v} − ${v} = ${k * c}<br>${k * c} ÷ ${k} = <b>${c}</b>` }); }
  ]), [
    ['İki adımlı problem', 'Cevap tek işlemle çıkmıyorsa kendine sor: “Önce neyi bulmalıyım?”'],
    ['İpucu sözler', '“Her birinde” → çarpma. “Eşit paylaştırma” → bölme. “Kaldı” → çıkarma. “Toplam” → toplama.'],
    ['Cevabı yaz', 'Sonucun yanına birimini yaz ve soruyu bir daha oku: Gerçekten bu mu sorulmuş?']
  ]);

  // ================================================================ 1-3. SINIF (dönem tekrarı)
  ekle('m2islem', () => biri([
    () => { const a = R(21, 58), b = R(11, 39); return { q: `${a} + ${b} = ?`, ans: a + b, hint: 'Önce birlikleri, sonra onlukları topla.', exp: `${a} + ${b} = <b>${a + b}</b>` }; },
    () => { const b = R(11, 45), a = b + R(12, 44); return { q: `${a} − ${b} = ?`, ans: a - b, hint: 'Yetmezse bir onluk boz.', exp: `${a} − ${b} = <b>${a - b}</b>` }; },
    () => { const a = R(15, 45), b = R(8, 14); return uzun(`${pick(adlar)} ${a} ceviz topladı. ${b} tanesini arkadaşına verdi. Kaç cevizi kaldı?`, { ans: a - b, hint: 'Verince azalır: çıkar.', exp: `${a} − ${b} = <b>${a - b}</b>` }); },
    () => { const a = R(14, 40), b = R(12, 38); return uzun(`Ağaçta ${a} kuş vardı. ${b} kuş daha geldi. Şimdi kaç kuş var?`, { ans: a + b, hint: 'Gelince çoğalır: topla.', exp: `${a} + ${b} = <b>${a + b}</b>` }); }
  ]), [
    ['Toplama', 'Birlikleri topla. 10 ya da daha çoksa bir onluğu onlara ekle: 27 + 15 → 7 + 5 = 12.'],
    ['Çıkarma', 'Birlikler yetmiyorsa bir onluk boz: 42 − 17 → 12 − 7 = 5, 3 − 1 = 2 → <b>25</b>.'],
    ['Kontrol', 'Çıkarmanın sonucunu geri ekle. 25 + 17 = 42 ✔']
  ]);
  ekle('m3sayi', () => biri([
    () => { const n = R(102, 987); return uzun(`“${oku(n)}” sayısı hangisidir?`, { choices: sik(n, [+String(n).split('').reverse().join(''), n + 100, n + 10, n - 1].filter(x => x > 99 && x < 1000 && x !== n), String, 3), hint: 'Yüzlük, onluk, birlik sırasıyla yaz.', exp: `<b>${n}</b>` }); },
    () => { const r = karis([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), k = R(0, 2), v = r[k] * [100, 10, 1][k]; return uzun(`${r.join('')} sayısında <b>${r[k]}</b> rakamının basamak değeri kaçtır?`, { ans: v, hint: ['Yüzler', 'Onlar', 'Birler'][k] + ' basamağında.', exp: `${r[k]} ${['yüzlük', 'onluk', 'birlik'][k]} = <b>${v}</b>` }); },
    () => { const a = R(1, 9), b = R(0, 9), c = R(1, 9); return uzun(`${a} yüzlük, ${b} onluk ve ${c} birlikten oluşan sayı kaçtır?`, { ans: a * 100 + b * 10 + c, hint: 'Onluk yoksa ortaya 0 yaz.', exp: `${a * 100} + ${b * 10} + ${c} = <b>${a * 100 + b * 10 + c}</b>` }); },
    () => { const k = pick([5, 10, 25, 50, 100]), b = k * R(1, 5); return uzun(`Kural: ${k}’er artıyor. ${[0, 1, 2].map(i => b + i * k).join(', ')}, <b>?</b> Sıradaki sayı kaçtır?`, { ans: b + 3 * k, hint: `Son sayıya ${k} ekle.`, exp: `${b + 2 * k} + ${k} = <b>${b + 3 * k}</b>` }); }
  ]), [
    ['Basamaklar', '462 → 4 yüzlük, 6 onluk, 2 birlik. 6’nın basamak değeri <b>60</b>’tır.'],
    ['Sıfırı unutma', '“Üç yüz beş” → 305. Onluk yoksa ortaya 0 yazılır.'],
    ['Karşılaştırma', 'Önce yüzlüklere bak, eşitse onluklara, sonra birliklere.']
  ]);
  ekle('m3para', () => biri([
    () => { const a = R(1, 3), b = R(1, 4), c = R(1, 4); return uzun(`${a} tane 50 lira, ${b} tane 10 lira ve ${c} tane 5 lira kaç lira eder?`, { ans: a * 50 + b * 10 + c * 5, hint: 'Her birini ayrı hesapla, sonra topla.', exp: `${a * 50} + ${b * 10} + ${c * 5} = <b>${a * 50 + b * 10 + c * 5} lira</b>` }); },
    () => { const f = R(12, 88), p = 100; return uzun(`${f} liralık oyuncak için 100 lira veren biri kaç lira geri alır?`, { ans: p - f, hint: '100’den çıkar.', exp: `100 − ${f} = <b>${p - f} lira</b>` }); },
    () => { const [b, k] = pick([[20, 5], [50, 10], [100, 20], [200, 50], [10, 5]]); return uzun(`Bir tane ${b} lira, kaç tane ${k} lira eder?`, { ans: b / k, hint: `${k}’er ${k}’er say.`, exp: `${k} × ${b / k} = ${b} → <b>${b / k}</b>` }); }
  ]), [
    ['Paralarımız', 'Kâğıt: 5, 10, 20, 50, 100, 200 lira. Madenî: 1 lira, 50, 25, 10, 5 kuruş. <b>1 lira = 100 kuruş.</b>'],
    ['Bozdurma', '1 tane 50 lira = 5 tane 10 lira. 1 tane 20 lira = 4 tane 5 lira.'],
    ['Para üstü', 'Verdiğin paradan fiyatı çıkar.']
  ]);

  // ================================================================ hazır konulardan gelenler (1-4. sınıf)
  const konudan = (tid, ust, not, id = tid) => ekle(id, () => { const t = TOPICS.find(x => x.id === tid), q = t.gen(R(1, ust)); if (q.choices && !q.fixed) shuffle(q.choices); return q; }, not);
  konudan('say', 2, [
    ['Tek tek say', 'Her birine dokunarak say. Son söylediğin sayı, kaç tane olduğunu gösterir.'],
    ['Onluk yap', '10 tanesini bir grup yap. 1 onluk ve 4 birlik = <b>14</b>.'],
    ['Önce tahmin et', 'Bakınca kaç tane olduğunu tahmin et, sonra sayıp kontrol et.']
  ]);
  konudan('oruntu', 2, [
    ['Kuralı bul', 'Yinelenen parçayı bul: kırmızı, mavi, kırmızı, mavi… Sıradaki kırmızıdır.'],
    ['Sayı örüntüsü', '2, 4, 6, 8 → her seferinde 2 artıyor. Sıradaki <b>10</b>.']
  ]);
  konudan('sirasayi', 2, [
    ['Sıra sayıları', 'Sırayı söyler: birinci, ikinci, üçüncü… Yazarken nokta koyarız: <b>3.</b> = üçüncü.'],
    ['Nereden başlıyor?', 'Önce sıranın hangi uçtan başladığına bak.']
  ]);
  konudan('basamak', 2, [
    ['Onluk ve birlik', '47 → 4 onluk, 7 birlik. 4’ün basamak değeri <b>40</b>, 7’ninki 7.'],
    ['Karşılaştırma', 'Önce onluklara bak. Onluğu çok olan büyüktür. Eşitse birliklere bak.']
  ]);
  konudan('para', 2, [
    ['Paralarımız', 'Kâğıt paralar 5, 10, 20, 50, 100, 200 lira. <b>1 lira = 100 kuruş.</b>'],
    ['Toplarken', 'En büyük paradan başla: 20 + 10 + 5 = <b>35 lira</b>.']
  ]);
  konudan('saat', 2, [
    ['Kısa ve uzun kol', 'Kısa kol (akrep) saati, uzun kol (yelkovan) dakikayı gösterir.'],
    ['Tam ve buçuk', 'Uzun kol 12’deyse <b>tam</b>, 6’daysa <b>buçuk</b>.']
  ]);
  konudan('uzunluk', 2, [
    ['Metre ve santimetre', '<b>1 metre = 100 santimetre.</b> Kalem santimetreyle, sınıf metreyle ölçülür.'],
    ['Ölçerken', 'Cetvelin 0 çizgisini cismin ucuna getir. Öteki ucun gösterdiği sayı uzunluktur.']
  ]);
  konudan('tekcift', 2, [
    ['Son basamağa bak', '0, 2, 4, 6, 8 ile biten <b>çift</b>; 1, 3, 5, 7, 9 ile biten <b>tek</b> sayıdır.'],
    ['Toplama', 'Tek + tek = çift, çift + çift = çift, tek + çift = tek.']
  ]);
  konudan('kutle', 2, [
    ['Kilogram ve gram', '<b>1 kilogram = 1000 gram.</b> Yarım kilogram 500 gramdır.'],
    ['Hangisi uygun?', 'Bir silgi gramla, bir karpuz kilogramla tartılır.']
  ]);
  konudan('buyuksayi', 2, [
    ['Bölüklere ayır', 'Sağdan üçer üçer: birler bölüğü, binler bölüğü. 304 025 → üç yüz dört bin yirmi beş.'],
    ['Basamak değeri', '304 025’te 4’ün basamak değeri <b>4000</b>’dir.'],
    ['Yuvarlama', 'Bir sağdaki rakam 5 ya da büyükse yukarı, küçükse aşağı: 467 → en yakın onluk 470, yüzlük 500.'],
    ['Sıralama', 'Basamak sayısı çok olan büyüktür. Eşitse soldan başlayıp rakamları karşılaştır.']
  ]);

  // ================================================================ KAPSAM: [soru üreteci, ad, simge, { MEB kodu: senaryolardaki soru sayıları }]
  const K = {
    1: [['say', 'Sayılar ve sayma', '🔢'], ['oruntu', 'Örüntüler', '🎨'], ['sirasayi', 'Sıra sayıları', '🥇']],
    2: [['m2islem', 'Toplama ve çıkarma', '➕'], ['basamak', 'Onluk ve birlik', '🧱'], ['para', 'Paralarımız', '🪙'], ['saat', 'Saatler', '🕐'], ['uzunluk', 'Uzunluk ölçme', '📏']],
    3: [['m3sayi', 'Üç basamaklı sayılar', '🧱'], ['tekcift', 'Tek ve çift sayılar', '🔢'], ['m3para', 'Paralarımız', '💰'], ['kutle', 'Kütle ölçme', '⚖️']],
    4: [['buyuksayi', 'Doğal sayılar', '🔢'], ['m4topla', 'Toplama ve çıkarma', '➕'], ['m4carp', 'Çarpma', '✖️'], ['m4bol', 'Bölme', '➗'], ['m4problem', 'Problemler', '🧩']],
    5: [['m5cokgen', 'Çokgenler', '🔷', { '5.3.5': [0, 0, 1, 0, 1], '5.3.6': [0, 1, 0, 1, 1] }], ['m5cember', 'Çemberle üçgen kurma', '⭕', { '5.3.7': [2, 2, 1, 1, 1] }], ['m5buyuk', 'Büyük sayılar', '🔢', { '5.1.1': [2, 2, 2, 2, 1] }], ['m5problem', 'Doğal sayı problemleri', '🧩', { '5.1.2': [2, 2, 2, 2, 2] }], ['m5dikdortgen', 'Dikdörtgende çevre ve alan', '📐', { '5.4.1': [1, 1, 1, 0, 0], '5.4.2': [1, 0, 0, 0, 0] }]],
    6: [['m6ondalik', 'Ondalık gösterimler', '🔟', { '6.1.5': [1, 0, 1, 0, 2] }], ['m6kesirbolme', 'Kesir ve bölme', '🍕', { '6.1.6': [1, 1, 1, 1, 1] }], ['m6problem', 'Kesir, ondalık, yüzde problemleri', '🧩', { '6.1.7': [2, 2, 2, 2, 2] }], ['m6uzunluk', 'Uzunluk ölçme birimleri', '📏', { '6.1.8': [1, 2, 1, 2, 1] }], ['m6veri', 'Veriyle çalışma', '📊', { '6.5.1': [2, 2, 1, 1, 0] }], ['m6deneysel', 'Gözleme dayalı olasılık', '🎲', { '6.6.1': [0, 0, 0, 1, 0] }]],
    7: [['m7rasyonel', 'Rasyonel sayı problemleri', '🧩', { '7.1.4': [0, 1, 0, 1, 2] }], ['m7gorunum', 'Küp yapılarının görünümleri', '🧊', { '7.4.1': [1, 0, 0, 1, 0] }], ['m7yuzey', 'Prizmanın yüzey alanı', '🎁', { '7.4.2': [1, 2, 2, 0, 0] }], ['m7hacim', 'Prizmanın hacmi', '📦', { '7.4.3': [0, 0, 0, 1, 1], '7.4.4': [1, 1, 1, 0, 1] }], ['m7hbirim', 'Hacim ölçme birimleri', '🧪', { '7.4.5': [1, 1, 1, 1, 1] }], ['m7prizmaprob', 'Yüzey alanı ve hacim problemleri', '🐠', { '7.4.6': [2, 2, 1, 2, 2] }], ['m7veri', 'Veriyle çalışma ve yorum', '📈', { '7.6.1': [2, 2, 2, 1, 0], '7.6.2': [1, 0, 0, 0, 0] }]],
    8: [['m8carpbol', 'Kareköklü çarpma ve bölme', '✖️', { '8.1.3.4': [1, 1, 1, 1, 2, 1], '8.1.3.6': [0, 1, 0, 1, 1, 0] }], ['m8topla', 'Kareköklü toplama ve çıkarma', '➕', { '8.1.3.5': [1, 1, 1, 1, 1, 2] }], ['m8gercek', 'Ondalık karekök, gerçek sayılar', '🔢', { '8.1.3.2': [0, 0, 1, 0, 0, 0], '8.1.3.7': [1, 0, 1, 1, 1, 0], '8.1.3.8': [0, 1, 0, 0, 0, 0] }], ['m8grafik', 'Çizgi, sütun, daire grafiği', '📊', { '8.4.1.1': [1, 0, 0, 1, 0, 1], '8.4.1.2': [2, 2, 2, 1, 2, 1] }], ['m8olasi', 'Olası durumlar', '🎲', { '8.5.1.1': [1, 0, 1, 1, 1, 1], '8.5.1.2': [1, 0, 0, 1, 1, 1], '8.5.1.3': [0, 1, 1, 1, 0, 0] }], ['m8olasilik', 'Olasılık hesaplama', '🎯', { '8.5.1.5': [2, 2, 0, 0, 0, 0] }], ['m8cebir', 'Cebirsel ifadeler', '🔤', { '8.2.1.1': [1, 0, 0, 0, 0, 0] }]]
  };
  window.SINAV_KAPSAM = { konular: G => (K[G] || []).map(([id, ad, e, k]) => ({ id, ad, e, kod: Object.keys(k || {}), p: k ? Object.values(k).map(s => ({ s, gen: M[id].gen })) : [{ s: null, gen: M[id].gen }], not: () => M[id].not })) };
})();
