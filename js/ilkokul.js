'use strict';
/* =========================================================
   Keşif Köyü — 1-4. sınıf müfredat tamamlayıcıları (MEB TYMM 1-3, 2018 4. sınıf)
   Örüntü/ritmik sayma, sıra sayıları, paralar, geometrik cisimler, tek-çift, kütle, sıvı ölçme,
   veri & grafik, büyük sayılar & yuvarlama, açılar, çokluğun kesir kadarı, 10/100/1000 ile ve çok basamaklı işlemler.
   - Haritada Şekil Bahçesi'nden sonra kendi bölgesi olarak durur.
   - Kilit zinciri sınıf sınıf ayrıdır: her sınıfın ilk konusu açık, sonrakiler bir öncekinden 1⭐ ister.
   - Yalnızca Türkçe sayfada devreye girer. (sekil.js'ten sonra yüklenir)
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;

  const INK = '#2d2a32', RED = '#e8475a', BLUE = '#3d8bff', GRN = '#3fae5a';
  const COLS = ['#ffb15c', '#7cc7ff', '#9be29b', '#ff9bb3', '#c7a4ff', '#ffe066'];
  const STK = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const r1 = x => Math.round(x * 10) / 10;
  const row = (...a) => `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center">${a.join('')}</div>`;
  const big = s => `<span style="font-size:34px;line-height:1.25;letter-spacing:2px">${s}</span>`;
  const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');     // 45 382
  // Doğru cevap + yanlışlar → 3-4 farklı seçenek
  function opts(ans, wrongs, fmt = x => String(x), n = 4) {
    const seen = new Set([fmt(ans)]), out = [{ h: fmt(ans), ok: true }];
    for (const w of wrongs) { const s = fmt(w); if (out.length < n && !seen.has(s)) { seen.add(s); out.push({ h: s, ok: false }); } }
    return shuffle(out);
  }
  const fixedOpts = (list, ans) => ({ choices: list.map(x => ({ h: x, ok: x === ans })), fixed: true });
  // Türkçe ekler
  const vow = s => { const m = s.toLowerCase().match(/[aeıioöuü](?=[^aeıioöuü]*$)/); return m ? m[0] : 'e'; };
  const ek = (s, kalin, ince) => /[aıou]/.test(vow(s)) ? kalin : ince;
  const SAY = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  function oku3(n) { const y = Math.floor(n / 100), o = Math.floor(n / 10) % 10, b = n % 10;
    return [y ? (y > 1 ? SAY[y] + ' ' : '') + 'yüz' : '', ON[o], SAY[b]].filter(Boolean).join(' '); }
  function oku(n) { if (!n) return 'sıfır'; const bin = Math.floor(n / 1000), k = n % 1000;
    return [bin ? (bin > 1 ? oku3(bin) + ' ' : '') + 'bin' : '', k ? oku3(k) : ''].filter(Boolean).join(' '); }
  const SIRA = n => { const w = oku(n), last = w.split(' ').pop(), v = vow(last), end = /[aeıioöuü]$/.test(last);
    const s = { a: 'ıncı', ı: 'ıncı', e: 'inci', i: 'inci', o: 'uncu', u: 'uncu', ö: 'üncü', ü: 'üncü' }[v]; return w + (end ? s.slice(1) : s); };
  const H4 = w => ({ a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' })[vow(w)];
  const sesli = w => /[aeıioöuü]$/i.test(w);
  const son = n => oku(n).split(' ').pop();
  const dag = n => { const w = son(n); return (sesli(w) ? 'ş' : '') + ek(w, 'ar', 'er'); };          // 2'şer, 5'er, 10'ar
  const dat = n => { const w = son(n); return (sesli(w) ? 'y' : '') + ek(w, 'a', 'e'); };            // 3'e, 6'ya
  const genI = ad => (sesli(ad) ? 'n' : '') + H4(ad) + 'n';                                        // Ece'nin, Ali'nin, Can'ın
  const kural = (s, down) => `${s}'${dag(s)} ${down ? 'azalıyor' : 'artıyor'}`;

  // ======================================================= 1) ÖRÜNTÜLER & RİTMİK SAYMA
  const ORN = ['🍎', '🍌', '🍇', '⭐', '🌙', '🔴', '🔵', '🟢', '🟡', '❤️', '🐟', '🌸'];
  function patUnit() { const [a, b, c] = shuffle(ORN.slice()).slice(0, 3); return pick([[a, b], [a, b, b], [a, a, b], [a, b, c], [a, b, c, c]]); }
  const ORUNTU = { id: 'oruntu', emoji: '🐑', animal: 'Kuzu Pamuk', name: 'Örüntüler & Ritmik Sayma',
    lesson: [
      ['Tekrar eden dizi', `Belli bir kurala göre tekrar eden dizilere <b>örüntü</b> denir.
       <div class="vis">${big('🍎🍌🍎🍌🍎🍌')}</div><div class="ex">Tekrar eden parça: <b>🍎🍌</b><br>Sıradaki: <b>🍎</b></div>
       <div class="tip">🐑 Pamuk der ki: Önce tekrar eden parçayı bul, sonra parmağınla say!</div>`],
      ['Ritmik sayma', `İkişer, beşer, onar sayarken her seferinde aynı miktar ekleriz.
       <div class="ex">2'şer: 2, 4, 6, 8, 10…<br>5'er: 5, 10, 15, 20…<br>10'ar: 10, 20, 30, 40…</div>
       <div class="tip">Geriye doğru sayarken aynı miktar çıkarılır: 50, 45, 40…</div>`],
      ['Sayı örüntüsünün kuralı', `Ardışık iki sayının farkı kuralı verir.
       <div class="ex">4, 7, 10, 13, …<br>7 − 4 = 3 → <b>3'er artıyor</b><br>Sıradaki: 13 + 3 = <b>16</b></div>
       <div class="tip">Kuralı bütün sayılarda dene; hepsine uymalı!</div>`],
    ],
    gen(d) {
      if (d === 1) {
        if (chance(.55)) { const u = patUnit(), L = u.length * 2 + R(0, u.length - 1), seq = Array.from({ length: L }, (_, i) => u[i % u.length]), ans = u[L % u.length];
          return { q: 'Sıradaki hangisi gelmeli?', vis: big(seq.join('') + '❓'), choices: opts(ans, shuffle([...new Set(u)]).concat(shuffle(ORN.slice())), x => x, 3),
            hint: 'Tekrar eden parçayı bul.', exp: `Tekrar eden parça: ${u.join('')}<br>Sıradaki: ${ans}` }; }
        const s = pick([2, 5, 10]), a = s * R(1, 6), seq = [a, a + s, a + 2 * s, a + 3 * s];
        return { q: `${seq.join(', ')}, ? <br><small>Ritmik saymaya devam et.</small>`, ans: a + 4 * s, hint: `${s}'${dag(s)} sayıyoruz.`, exp: `Her seferinde ${s} ekleniyor: ${seq[3]} + ${s} = ${a + 4 * s}` };
      }
      if (d === 2) {
        const s = pick([2, 3, 4, 5, 10, 100]), down = chance(.35), a = down ? s * R(8, 14) + R(0, s - 1) : R(1, 30) + (s === 100 ? 100 : 0), k = R(1, 3);
        const seq = Array.from({ length: 5 }, (_, i) => a + (down ? -1 : 1) * s * i), ans = seq[k], shown = seq.map((x, i) => i === k ? '?' : x);
        return { q: `Örüntüde ? yerine hangi sayı gelmeli?<br>${shown.join(', ')}`, ans, hint: 'Yan yana iki sayının farkını bul.', exp: `Kural: ${kural(s, down)}<br>? = ${ans}` };
      }
      if (chance(.5)) {
        const s = pick([2, 3, 4, 5, 6, 10, 25]), down = chance(.3), a = down ? s * R(10, 15) : R(1, 20), seq = Array.from({ length: 4 }, (_, i) => a + (down ? -1 : 1) * s * i);
        const wr = [[s, !down], [s + 1, down], [Math.max(1, s - 1), down], [s * 2, down]].map(([x, dd]) => kural(x, dd));
        return { q: `${seq.join(', ')} … <br>Bu örüntünün kuralı nedir?`, long: true, choices: opts(kural(s, down), wr),
          hint: 'İkinci sayıdan birinciyi çıkar.', exp: `${seq[0]} ile ${seq[1]} arasındaki fark ${s}. Her adımda ${s} ${down ? 'azalıyor' : 'artıyor'}.` };
      }
      const u = patUnit(), n = R(8, 15), ans = u[(n - 1) % u.length];
      return { q: `Bu örüntü böyle devam ediyor. <b>${n}.</b> şekil hangisi?`, vis: big(Array.from({ length: u.length * 2 }, (_, i) => u[i % u.length]).join('') + '…'), long: true,
        choices: opts(ans, shuffle([...new Set(u)]).concat(shuffle(ORN.slice())), x => x, 3), hint: `Tekrar eden parça ${u.length} şekilli. ${n}'i ${u.length}'lik gruplara ayır.`,
        exp: `Parça: ${u.join('')} (${u.length} şekil)<br>${n} = ${u.length} × ${Math.floor((n - 1) / u.length)} + ${(n - 1) % u.length + 1} → parçanın ${(n - 1) % u.length + 1}. şekli: ${ans}` };
    } };

  // ======================================================= 2) SIRA SAYILARI
  const HAY = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🐔', '🐷', '🐯', '🐨'];
  const sira = list => `<div style="display:flex;align-items:center;justify-content:center;gap:${list.length > 6 ? 1 : 4}px;font-size:${list.length > 6 ? 25 : 34}px">${'<small style="font-size:14px;color:#888">sol ⬅</small>' + list.map(e => `<span>${e}</span>`).join('') + '<small style="font-size:14px;color:#888">➡ sağ</small>'}</div>`;
  const SIRASAYI = { id: 'sirasayi', emoji: '🐌', animal: 'Salyangoz Yavaş', name: 'Sıra Sayıları',
    lesson: [
      ['Kaçıncı?', `Bir sıradaki yeri <b>sıra sayısı</b> ile söyleriz: birinci, ikinci, üçüncü…
       <div class="vis">${sira(['🐶', '🐱', '🐰', '🦊'])}</div><div class="ex">Soldan 1. 🐶 · 2. 🐱 · 3. 🐰 · 4. 🦊</div>
       <div class="tip">"3." yazınca "üçüncü" diye okunur. Sayının yanındaki nokta sıra bildirir.</div>`],
      ['Soldan mı, sağdan mı?', `Aynı hayvan soldan ve sağdan farklı sırada olabilir.
       <div class="vis">${sira(['🐶', '🐱', '🐰', '🦊', '🐻'])}</div><div class="ex">🐱 soldan <b>2.</b>, sağdan <b>4.</b><br>5 hayvan var: 2 + 4 − 1 = 5</div>
       <div class="tip">🐌 Yavaş der ki: Saymaya hangi uçtan başladığına dikkat et!</div>`],
    ],
    gen(d) {
      const n = d === 1 ? R(4, 6) : R(6, 9), list = shuffle(HAY.slice()).slice(0, n);
      if (d === 1) { const k = R(1, n), side = chance(.7) ? 'Soldan' : 'Sağdan', idx = side === 'Soldan' ? k - 1 : n - k;
        return { q: `${side} <b>${SIRA(k)}</b> (${k}.) hayvan hangisi?`, vis: sira(list), choices: opts(list[idx], list, x => x, 3), hint: `${side === 'Soldan' ? 'Soldan' : 'Sağdan'} başlayıp ${k}'${dat(k)} kadar say.`, exp: `${side} ${k}. hayvan: ${list[idx]}` }; }
      if (d === 2) { const i = R(0, n - 1), left = chance(.5);
        return { q: `${list[i]} ${left ? 'soldan' : 'sağdan'} kaçıncı sırada?`, vis: sira(list), ans: left ? i + 1 : n - i, hint: `${left ? 'Soldaki' : 'Sağdaki'} ilk hayvandan başlayarak say.`, exp: `${list[i]} ${left ? 'soldan' : 'sağdan'} ${left ? i + 1 : n - i}. sırada.` }; }
      const t = R(0, 3), ad = pick(['Ali', 'Elif', 'Can', 'Zeynep', 'Ece', 'Mert']);
      if (t === 0) { const N = R(7, 15), k = R(2, N - 1);
        return { q: `Bir sırada ${N} çocuk var. ${ad} soldan ${k}. sırada. ${ad} sağdan kaçıncı sırada?`, long: true, ans: N - k + 1, hint: `Toplam − soldan sıra + 1`, exp: `${N} − ${k} + 1 = ${N - k + 1}` }; }
      if (t === 1) { const a = R(2, 8), b = R(2, 8);
        return { q: `${ad} bir kuyrukta baştan ${a}., sondan ${b}. sırada. Kuyrukta kaç kişi var?`, long: true, ans: a + b - 1, hint: `${ad} iki kere sayıldı, bir kez çıkar.`, exp: `${a} + ${b} − 1 = ${a + b - 1}` }; }
      if (t === 2) { const k = R(2, 6);
        return { q: `Bir koşu yarışında ${ad}, ${k}. sıradaki koşucuyu geçti. ${ad} şimdi kaçıncı?`, long: true, ans: k, hint: 'Geçtiğin kişinin yerini alırsın!', exp: `${k}. sıradakini geçen onun yerine geçer: ${k}. olur.` }; }
      const a = R(3, 8), b = a + R(2, 5);
      return { q: `Bir sırada soldan ${a}. ile soldan ${b}. kişinin arasında kaç kişi var?`, long: true, ans: b - a - 1, hint: 'İki kişiyi saymadan aradakileri say.', exp: `${b} − ${a} − 1 = ${b - a - 1}` };
    } };

  // ======================================================= 3) PARALARIMIZ
  const coin = (v, kurus) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:${kurus ? 40 : 46}px;height:${kurus ? 40 : 46}px;border-radius:50%;background:${kurus ? '#e9c46a' : 'radial-gradient(#f4e3a1,#c9a227)'};border:3px solid #8a6d14;font-weight:800;font-size:${kurus ? 12 : 14}px;color:#4a3a05;margin:2px">${v}${kurus ? '<br>kr' : '₺'}</span>`;
  const NOTE_C = { 5: '#b9a7d6', 10: '#f2a0a8', 20: '#9fd6a6', 50: '#f6c38a', 100: '#9cc9ee', 200: '#e5a5d9' };
  const note = v => `<span style="display:inline-flex;align-items:center;justify-content:center;width:78px;height:42px;border-radius:6px;background:${NOTE_C[v]};border:2px solid ${INK};font-weight:800;font-size:17px;margin:2px">${v} ₺</span>`;
  const para = v => v === 1 ? coin(1) : note(v);
  const wallet = vals => `<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;max-width:330px;margin:auto">${vals.map(para).join('')}</div>`;
  const PARA = { id: 'para', emoji: '🐮', animal: 'İnek Sütlaç', name: 'Paralarımız',
    lesson: [
      ['Lira ve kuruş', `Paramızın birimi <b>Türk lirası</b> (₺). Daha küçük birimi <b>kuruş</b>.
       <div class="vis">${row(coin(5, 1), coin(10, 1), coin(25, 1), coin(50, 1), coin(1))}</div>
       <div class="ex"><b>1 lira = 100 kuruş</b><br>50 kuruş + 50 kuruş = 1 lira</div>`],
      ['Banknotlar', `Kâğıt paralarımız: <div class="vis">${row(note(5), note(10), note(20), note(50), note(100), note(200))}</div>
       <div class="tip">🐮 Sütlaç der ki: Paraları sayarken önce büyükleri, sonra küçükleri topla!</div>`],
      ['Para üstü', `Verdiğimiz paradan fiyatı çıkarırız.
       <div class="ex">Fiyat 35 ₺, verdiğin 50 ₺<br>50 − 35 = <b>15 ₺</b> para üstü</div>
       <div class="tip">İleri sayarak da bulabilirsin: 35 → 40 (5) → 50 (10) = 15</div>`],
    ],
    gen(d) {
      if (d === 1) { const pool = [1, 1, 5, 5, 10, 10, 20], vals = Array.from({ length: R(3, 5) }, () => pick(pool)).sort((a, b) => b - a), s = vals.reduce((a, b) => a + b, 0);
        return { q: 'Toplam kaç lira var?', vis: wallet(vals), ans: s, hint: 'Önce büyük paraları topla.', exp: `${vals.join(' + ')} = ${s} ₺` }; }
      if (d === 2) {
        const t = R(0, 2);
        if (t === 0) { const pr = R(3, 18) * 5 - R(0, 4), giv = [20, 50, 100].find(x => x > pr) || 100;
          return { q: `${pr} liralık bir oyuncak için ${giv} lira verdin. Kaç lira para üstü alırsın?`, long: true, vis: wallet([giv]), ans: giv - pr, hint: `${giv} − ${pr}`, exp: `${giv} − ${pr} = ${giv - pr} ₺` }; }
        if (t === 1) { const k = Array.from({ length: R(2, 4) }, () => pick([25, 50, 10, 5])), s = k.reduce((a, b) => a + b, 0);
          return { q: 'Toplam kaç kuruş var?', vis: row(...k.map(v => coin(v, 1))), ans: s, hint: '25 + 25 = 50, 50 + 50 = 100 kuruş.', exp: `${k.join(' + ')} = ${s} kuruş` }; }
        const L = R(1, 9), k = pick([0, 25, 50, 75]);
        return { q: `${L} lira ${k ? k + ' kuruş' : ''} kaç kuruştur?`, ans: L * 100 + k, hint: '1 lira = 100 kuruş', exp: `${L} × 100 = ${L * 100}${k ? ` + ${k} = ${L * 100 + k}` : ''} kuruş` };
      }
      const t = R(0, 2), ad = pick(['Ece', 'Ali', 'Defne', 'Kerem', 'Ayşe', 'Emir']);
      if (t === 0) { const a = R(2, 4), b = R(1, 3), sum = a * 20 + b * 5, pr = R(5, Math.floor(sum / 5) - 1) * 5 - pick([0, 0, 2, 3]);
        return { q: `${ad}'${genI(ad)} ${a} tane 20 liralığı ve ${b} tane 5 liralığı var. ${pr} liralık bir kitap aldı. Kaç lirası kaldı?`, long: true, ans: sum - pr,
          hint: 'Önce toplam parayı bul.', exp: `${a} × 20 + ${b} × 5 = ${sum}<br>${sum} − ${pr} = ${sum - pr} ₺` }; }
      if (t === 1) { const pr = R(4, 12), n = R(2, 5), giv = Math.ceil(pr * n / 50) * 50 + (chance(.5) ? 50 : 0);
        return { q: `Tanesi ${pr} lira olan defterden ${n} tane alıp ${giv} lira verdik. Para üstü kaç lira?`, long: true, ans: giv - pr * n, hint: 'Önce toplam fiyatı bul.', exp: `${n} × ${pr} = ${pr * n}<br>${giv} − ${pr * n} = ${giv - pr * n} ₺` }; }
      const mk = () => Array.from({ length: R(2, 4) }, () => pick([1, 5, 10, 20, 50])), A = [mk(), mk(), mk()], sums = A.map(a => a.reduce((x, y) => x + y, 0));
      if (new Set(sums).size < 3) return this.gen(3);
      const m = sums.indexOf(Math.max(...sums));
      return { q: 'Hangi cüzdanda en çok para var?', choices: A.map((a, i) => ({ h: wallet(a.sort((x, y) => y - x)), ok: i === m })), hint: 'Her cüzdanı ayrı ayrı topla.', exp: `Toplamlar: ${sums.join(' ₺, ')} ₺ → en çok ${sums[m]} ₺` };
    } };

  // ======================================================= 4) GEOMETRİK CİSİMLER
  const SF = ['#ffd27a', '#ffb15c', '#f39a3c'];   // ön / üst / yan tonları
  const gizli = (...seg) => seg.map(([p, q]) => `<line x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`).join('');
  const poly = (pts, f, dash) => `<polygon points="${pts.map(p => p.map(r1).join(',')).join(' ')}" fill="${f}" ${STK}${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
  function cisimSVG(k, w = 130, col) {
    const c = col || SF; let s = '';
    if (k === 'kup' || k === 'prizma') { const W = k === 'kup' ? 60 : 84, H = k === 'kup' ? 60 : 44, x = 20, y = 110 - H, o = 24;
      s = poly([[x, y], [x + W, y], [x + W, y + H], [x, y + H]], c[0]) + poly([[x, y], [x + o, y - o], [x + W + o, y - o], [x + W, y]], c[1]) + poly([[x + W, y], [x + W + o, y - o], [x + W + o, y + H - o], [x + W, y + H]], c[2]);
      const h = [x + o, y + H - o]; s += gizli([h, [x, y + H]], [h, [x + W + o, y + H - o]], [h, [x + o, y - o]]); }
    else if (k === 'ucprizma') { const a = [22, 110], b = [76, 110], t = [49, 62], o = [30, -22], m = p => [p[0] + o[0], p[1] + o[1]];
      s = poly([b, m(b), m(t), t], c[2]) + poly([a, b, t], c[0]) + gizli([a, m(a)], [m(a), m(b)], [m(a), m(t)]); }
    else if (k === 'piramit') { const A = [22, 108], B = [86, 108], C = [112, 88], D = [48, 88], T = [66, 22];
      s = poly([A, B, T], c[0]) + poly([B, C, T], c[2]) + gizli([A, D], [D, C], [D, T]); }
    else if (k === 'kure') s = `<circle cx="70" cy="72" r="46" fill="${c[0]}" ${STK}/><ellipse cx="70" cy="72" rx="46" ry="13" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="54" cy="54" r="9" fill="#fff" opacity=".6"/>`;
    else if (k === 'silindir') s = `<path d="M30 40 V104 A40 12 0 0 0 110 104 V40" fill="${c[2]}" ${STK}/><ellipse cx="70" cy="40" rx="40" ry="12" fill="${c[1]}" ${STK}/>`;
    else if (k === 'koni') s = `<path d="M30 104 L70 18 L110 104 A40 12 0 0 1 30 104 Z" fill="${c[2]}" ${STK}/><path d="M30 104 A40 12 0 0 1 110 104" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`;
    return `<svg viewBox="0 0 140 130" width="${w}">${s}</svg>`;
  }
  const CS = { kup: 'Küp', prizma: 'Dikdörtgenler prizması', ucprizma: 'Üçgen prizma', piramit: 'Kare piramit', kure: 'Küre', silindir: 'Silindir', koni: 'Koni' };
  const YKA = { kup: [6, 8, 12], prizma: [6, 8, 12], ucprizma: [5, 6, 9], piramit: [5, 5, 8] };
  const NESNE = [['🎲', 'zar', 'kup'], ['🧊', 'buz küpü', 'kup'], ['⚽', 'futbol topu', 'kure'], ['🏀', 'basketbol topu', 'kure'], ['🌍', 'dünya küresi', 'kure'], ['🥫', 'konserve kutusu', 'silindir'],
    ['🕯️', 'mum', 'silindir'], ['🥁', 'davul', 'silindir'], ['🍦', 'dondurma külahı', 'koni'], ['📦', 'koli', 'prizma'], ['🧱', 'tuğla', 'prizma'], ['🎁', 'hediye kutusu', 'prizma'], ['⛺', 'çadır', 'ucprizma']];
  const CISIM = { id: 'cisim2', emoji: '🦝', animal: 'Rakun Tıkır', name: 'Geometrik Cisimler',
    lesson: [
      ['Cisimler yer kaplar', `Elimize alabildiğimiz, yer kaplayan şekillere <b>geometrik cisim</b> denir.
       <div class="vis">${row(cisimSVG('kup', 80), cisimSVG('kure', 80), cisimSVG('silindir', 80), cisimSVG('koni', 80))}</div>
       <div class="ex">Küp · Küre · Silindir · Koni</div><div class="tip">🦝 Tıkır der ki: Zar küptür, top küredir, konserve kutusu silindirdir!</div>`],
      ['Prizmalar ve piramit', `<div class="vis">${row(cisimSVG('prizma', 90), cisimSVG('ucprizma', 80), cisimSVG('piramit', 80))}</div>
       <div class="ex">Dikdörtgenler prizması (koli) · Üçgen prizma (çadır) · Kare piramit</div>`],
      ['Yüz, köşe, ayrıt', `<b>Yüz</b>: cismin düz yüzeyleri. <b>Ayrıt</b>: iki yüzün birleştiği çizgi. <b>Köşe</b>: ayrıtların birleştiği nokta.
       <div class="ex">Küp: <b>6</b> yüz, <b>8</b> köşe, <b>12</b> ayrıt<br>Kare piramit: 5 yüz, 5 köşe, 8 ayrıt</div>
       <div class="tip">Küre, silindir ve koni yuvarlanabilir; çünkü eğri yüzeyleri vardır.</div>`],
    ],
    gen(d) {
      if (d === 1) { const k = pick(['kup', 'kure', 'silindir', 'koni', 'kup', 'kure']), pool = ['kup', 'kure', 'silindir', 'koni'];
        return { q: 'Bu cismin adı ne?', vis: cisimSVG(k, 150), choices: pool.map(x => ({ h: CS[x], ok: x === k })), fixed: true, hint: 'Yuvarlak mı, köşeli mi? Sivri ucu var mı?', exp: `Bu bir ${CS[k].toLowerCase()}.` }; }
      if (d === 2) {
        if (chance(.6)) { const [e, ad, k] = pick(NESNE), pool = shuffle(['kup', 'kure', 'silindir', 'koni', 'prizma', 'ucprizma'].filter(x => x !== k)).slice(0, 2).concat(k);
          return { q: `${ad[0].toUpperCase() + ad.slice(1)} hangi cisme benzer?`, vis: big(e), choices: shuffle(pool).map(x => ({ h: cisimSVG(x, 70) + `<br><small>${CS[x]}</small>`, ok: x === k })), hint: 'Nesnenin yüzlerini düşün: düz mü, eğri mi?', exp: `${ad[0].toUpperCase() + ad.slice(1)} → ${CS[k]}` }; }
        const roll = chance(.5), good = roll ? pick(['kure', 'silindir', 'koni']) : pick(['kup', 'prizma', 'ucprizma', 'piramit']), bad = shuffle((roll ? ['kup', 'prizma', 'ucprizma', 'piramit'] : ['kure', 'silindir', 'koni']).slice()).slice(0, 2);
        return { q: roll ? 'Hangisi yuvarlanabilir?' : 'Hangisinin hiç eğri yüzeyi yoktur?', choices: shuffle([good, ...bad]).map(x => ({ h: cisimSVG(x, 70), ok: x === good })), hint: 'Eğri yüzeyi olan cisimler yuvarlanır.', exp: `${CS[good]} ${roll ? 'eğri yüzeyi olduğu için yuvarlanır.' : 'yalnızca düz yüzlerden oluşur.'}` };
      }
      const k = pick(['kup', 'prizma', 'ucprizma', 'piramit']), w = R(0, 2), ad = ['yüzü', 'köşesi', 'ayrıtı'][w];
      if (chance(.25)) { const kk = pick(['kup', 'piramit', 'ucprizma']), sh = { kup: 'Kare', piramit: 'Üçgen', ucprizma: 'Üçgen' }[kk];
        return { q: kk === 'kup' ? 'Küpün yüzleri hangi şekildir?' : kk === 'piramit' ? 'Kare piramidin yan yüzleri hangi şekildir?' : 'Üçgen prizmanın iki tabanı hangi şekildir?', vis: cisimSVG(kk, 130), ...fixedOpts(['Kare', 'Üçgen', 'Daire', 'Dikdörtgen'].filter(x => kk === 'kup' ? x !== 'Dikdörtgen' : true).slice(0, 4), sh), hint: 'Cismin bir yüzünü kâğıda bastırıp çizdiğini düşün.', exp: `${sh}` }; }
      return { q: `Bu cismin kaç ${ad} var?`, sub: CS[k], vis: cisimSVG(k, 150), ans: YKA[k][w], hint: w === 0 ? 'Arkada görünmeyen yüzleri de say!' : w === 1 ? 'Sivri noktaları say; arkadakiler de var.' : 'Kenar çizgilerini say; arkadakiler de var.',
        exp: `${CS[k]}: ${YKA[k][0]} yüz, ${YKA[k][1]} köşe, ${YKA[k][2]} ayrıt` };
    } };

  // ======================================================= 5) TEK VE ÇİFT SAYILAR
  const ciftler = n => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:320px;margin:auto">${Array.from({ length: Math.ceil(n / 2) }, (_, i) => `<span style="border:2px dashed #aaa;border-radius:10px;padding:2px 4px;font-size:28px">${i * 2 + 1 < n ? '🧦🧦' : '🧦'}</span>`).join('')}</div>`;
  const TEKCIFT = { id: 'tekcift', emoji: '🦙', animal: 'Lama Lale', name: 'Tek ve Çift Sayılar',
    lesson: [
      ['Eşleştir', `Nesneleri ikişer eşleştir. Hiç artan yoksa sayı <b>çift</b>, bir tane artarsa <b>tek</b>tir.
       <div class="vis">${row(ciftler(6), ciftler(5))}</div><div class="ex">6 → çift (hepsi eşli)<br>5 → tek (1 çorap eşsiz)</div>`],
      ['Birler basamağına bak', `Bir sayının tek mi çift mi olduğunu <b>birler basamağı</b> söyler.
       <div class="ex">Çift: 0, 2, 4, 6, 8 ile biter → 34, 120, 586<br>Tek: 1, 3, 5, 7, 9 ile biter → 47, 203, 999</div>
       <div class="tip">🦙 Lale der ki: Sayı ne kadar büyük olursa olsun, yalnızca son rakama bak!</div>`],
      ['Toplamın tekliği', `<div class="ex">çift + çift = <b>çift</b><br>tek + tek = <b>çift</b><br>tek + çift = <b>tek</b></div>`],
    ],
    gen(d) {
      if (d === 1) { const n = R(3, 12); return { q: 'Çoraplar kaç tane? Bu sayı tek mi, çift mi?', vis: ciftler(n), ...fixedOpts(['Tek', 'Çift'], n % 2 ? 'Tek' : 'Çift'), hint: 'Eşsiz kalan çorap var mı?', exp: `${n} çorap → ${n % 2 ? 'bir tanesi eşsiz kaldı: tek' : 'hepsi eşli: çift'}` }; }
      if (d === 2) {
        if (chance(.5)) { const n = R(10, 999); return { q: `<b>${n}</b> tek mi, çift mi?`, ...fixedOpts(['Tek', 'Çift'], n % 2 ? 'Tek' : 'Çift'), hint: 'Birler basamağına bak.', exp: `Son rakam ${n % 10} → ${n % 2 ? 'tek' : 'çift'}` }; }
        const want = chance(.5) ? 0 : 1, good = R(5, 499) * 2 + want, bad = Array.from({ length: 3 }, () => R(5, 499) * 2 + 1 - want);
        return { q: `Hangisi ${want ? 'tek' : 'çift'} sayıdır?`, choices: opts(good, bad), hint: 'Son rakamlara bak.', exp: `${good}: son rakam ${good % 10} → ${want ? 'tek' : 'çift'}` };
      }
      const t = R(0, 2);
      if (t === 0) { const a = R(11, 99), b = R(11, 99); const s = (a + b) % 2 ? 'Tek' : 'Çift';
        return { q: `${a} + ${b} toplamı tek mi, çift mi? <small>(toplamadan bul!)</small>`, ...fixedOpts(['Tek', 'Çift'], s), hint: 'tek + tek = çift, tek + çift = tek', exp: `${a} ${a % 2 ? 'tek' : 'çift'}, ${b} ${b % 2 ? 'tek' : 'çift'} → toplam ${s.toLowerCase()} (${a + b})` }; }
      if (t === 1) { const a = R(5, 40), b = a + R(6, 20), odd = chance(.5); let c = 0; for (let x = a + 1; x < b; x++) if (x % 2 === (odd ? 1 : 0)) c++;
        return { q: `${a} ile ${b} arasında kaç tane ${odd ? 'tek' : 'çift'} sayı vardır? <small>(${a} ve ${b} hariç)</small>`, long: true, ans: c, hint: 'Aradaki sayıları sırayla yaz, işaretle.', exp: `${Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i).filter(x => x % 2 === (odd ? 1 : 0)).join(', ')} → ${c} tane` }; }
      let ds; do { ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); } while (!ds.some(x => x % 2 === 0) || !ds.some(x => x % 2));
      const evens = ds.filter(x => x % 2 === 0), last = Math.min(...evens), rest = ds.filter(x => x !== last).sort((a, b) => b - a), ans = +(rest.join('') + last);
      return { q: `${ds.join(', ')} rakamlarını birer kez kullanarak yazılabilecek <b>en büyük çift</b> sayı kaçtır?`, long: true, ans, hint: 'Çift olması için birler basamağına çift rakam gelmeli. Diğerlerini büyükten küçüğe diz.', exp: `Birler basamağına en küçük çift rakam (${last}), öne kalanlar büyükten küçüğe: ${ans}` };
    } };

  // ======================================================= 6) TARTMA: KÜTLE
  function terazi(L, Rr, tilt) {   // tilt: -1 sol ağır, 1 sağ ağır, 0 denge
    const a = tilt * 9, ly = 52 - a, ry = 52 + a;   // SVG y aşağı doğru büyür: ağır kefe (büyük y) aşağıda çizilir
    return `<svg viewBox="0 0 240 150" width="230"><rect x="112" y="60" width="16" height="70" fill="#a77b4f"/><rect x="80" y="128" width="80" height="10" rx="4" fill="#7a5533"/>
      <line x1="40" y1="${ly}" x2="200" y2="${ry}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="52" r="7" fill="${INK}"/>
      <path d="M8 ${ly + 26} h64 l-8 14 h-48 z" fill="#c9d3dc" ${STK}/><line x1="40" y1="${ly}" x2="20" y2="${ly + 26}" stroke="${INK}"/><line x1="40" y1="${ly}" x2="60" y2="${ly + 26}" stroke="${INK}"/>
      <path d="M168 ${ry + 26} h64 l-8 14 h-48 z" fill="#c9d3dc" ${STK}/><line x1="200" y1="${ry}" x2="180" y2="${ry + 26}" stroke="${INK}"/><line x1="200" y1="${ry}" x2="220" y2="${ry + 26}" stroke="${INK}"/>
      <text x="40" y="${ly + 22}" font-size="${L.length > 2 ? 15 : 26}" text-anchor="middle">${L}</text><text x="200" y="${ry + 22}" font-size="${Rr.length > 2 ? 15 : 26}" text-anchor="middle">${Rr}</text></svg>`;
  }
  const AGIR = [['🐘', 'fil', 5000], ['🐄', 'inek', 600], ['🐕', 'köpek', 20], ['🐈', 'kedi', 4], ['🍉', 'karpuz', 5], ['🍎', 'elma', .2], ['🎈', 'balon', .005], ['🎒', 'çanta', 3], ['🚗', 'araba', 1200], ['✏️', 'kalem', .01], ['📕', 'kitap', .5], ['🐭', 'fare', .02]];
  const KUTLE = { id: 'kutle', emoji: '🐴', animal: 'At Yıldız', name: 'Tartma: Kütle',
    lesson: [
      ['Hangisi daha ağır?', `Eşit kollu terazide <b>ağır olan kefe aşağı</b> iner.
       <div class="vis">${terazi('🍉', '🍎', -1)}</div><div class="ex">Karpuz elmadan daha ağır.</div>`],
      ['Kilogram ve gram', `Kütleyi <b>kilogram (kg)</b> ve <b>gram (g)</b> ile ölçeriz.
       <div class="ex"><b>1 kg = 1000 g</b><br>Yarım kilogram = 500 g<br>2 kg 300 g = 2300 g</div>
       <div class="tip">🐴 Yıldız der ki: Ağır şeyler kg, hafif şeyler g ile ölçülür. Bir elma yaklaşık 200 g!</div>`],
      ['Dengedeki terazi', `Terazi dengedeyse iki kefedeki kütleler <b>eşittir</b>.
       <div class="vis">${terazi('🍍', '1kg 500g', 0)}</div><div class="ex">Ananas = 1 kg + 500 g = 1500 g</div>`],
    ],
    gen(d) {
      if (d === 1) { let a, b; do { [a, b] = shuffle(AGIR.slice()).slice(0, 2); } while (a[2] === b[2]); const left = chance(.5) ? a : b, right = left === a ? b : a, heavy = left[2] > right[2] ? left : right;
        if (chance(.5)) return { q: 'Terazide hangisi daha ağır?', vis: terazi(left[0], right[0], left[2] > right[2] ? -1 : 1), ...fixedOpts([left[0], right[0]], heavy[0]), hint: 'Aşağı inen kefe daha ağırdır.', exp: `${heavy[0]} olan kefe aşağıda → ${heavy[1]} daha ağır.` };
        return { q: `Hangisi daha ağırdır: ${left[1]} m${H4(left[1])}, ${right[1]} m${H4(right[1])}?`, ...fixedOpts([left[0] + ' ' + left[1], right[0] + ' ' + right[1]], heavy[0] + ' ' + heavy[1]), hint: 'İkisini elinde tuttuğunu düşün.', exp: `${heavy[1][0].toUpperCase() + heavy[1].slice(1)} daha ağırdır.` }; }
      if (d === 2) { const t = R(0, 2);
        if (t === 0) { const k = R(1, 9), g = pick([0, 100, 250, 500, 750, R(1, 9) * 100]); return { q: `${k} kg ${g ? g + ' g' : ''} kaç gramdır?`, ans: k * 1000 + g, hint: '1 kg = 1000 g', exp: `${k} × 1000 = ${k * 1000}${g ? ` + ${g} = ${k * 1000 + g}` : ''} g` }; }
        if (t === 1) { const k = R(1, 3), m = R(0, 3), s = R(0, 3); if (!k && !m) return this.gen(2); const tot = k * 1000 + m * 500 + s * 100;
          return { q: 'Kefedeki ağırlıklar toplam kaç gram?', vis: row(...Array(k).fill(`<b style="background:#555;color:#fff;border-radius:6px;padding:6px 8px">1 kg</b>`), ...Array(m).fill(`<b style="background:#777;color:#fff;border-radius:6px;padding:4px 7px">500 g</b>`), ...Array(s).fill(`<b style="background:#999;color:#fff;border-radius:6px;padding:3px 6px">100 g</b>`)), ans: tot, hint: '1 kg = 1000 g', exp: `${[[k, 1000], [m, 500], [s, 100]].filter(z => z[0]).map(z => `${z[0]} × ${z[1]}`).join(' + ')} = ${tot} g` }; }
        const it = pick([['bir kamyon', 'kg'], ['bir çocuk', 'kg'], ['bir torba un', 'kg'], ['bir silgi', 'g'], ['bir kaşık şeker', 'g'], ['bir yumurta', 'g'], ['bir karpuz', 'kg'], ['bir mektup', 'g']]);
        return { q: `${it[0][0].toUpperCase() + it[0].slice(1)} tartılırken hangi birim kullanılır?`, ...fixedOpts(['kg', 'g'], it[1]), hint: 'Ağır şeyler kg, hafif şeyler g.', exp: `${it[0]} → ${it[1]}` };
      }
      const t = R(0, 2), e = pick(['🍉', '🎃', '🍍', '🧺']);
      if (t === 0) { const k = R(1, 3), g = pick([200, 300, 500, 700]), tot = k * 1000 + g;
        return { q: `Terazi dengede. ${e} kaç gramdır?`, vis: terazi(e, `${k}kg ${g}g`, 0), ans: tot, hint: 'Dengedeyse iki kefe eşittir. kg\'ı grama çevir.', exp: `${k} kg ${g} g = ${tot} g` }; }
      if (t === 1) { const k = R(2, 5), use = R(3, k * 4 - 1) * 250; return { q: `${k} kg pirincin ${use} gramı kullanıldı. Kaç gram pirinç kaldı?`, long: true, ans: k * 1000 - use, hint: 'Önce kg\'ı grama çevir.', exp: `${k} kg = ${k * 1000} g<br>${k * 1000} − ${use} = ${k * 1000 - use} g` }; }
      const n = R(3, 8), g = pick([125, 250, 200, 500]); return { q: `Tanesi ${g} gram olan ${n} paket bisküvi kaç gram eder?`, long: true, ans: n * g, hint: `${n} × ${g}`, exp: `${n} × ${g} = ${n * g} g${n * g >= 1000 ? ` (${Math.floor(n * g / 1000)} kg ${n * g % 1000} g)` : ''}` };
    } };

  // ======================================================= 7) SIVI ÖLÇME
  function kap(level, max = 1000, step = 100, w = 110) {   // mL ölçülü kap
    const H = 150, top = 20, bot = 170, y = v => bot - (v / max) * H; let ticks = '';
    for (let v = step; v <= max; v += step) { const lab = v % (step * 2) === 0 || step >= 250; ticks += `<line x1="70" y1="${y(v)}" x2="${lab ? 84 : 78}" y2="${y(v)}" stroke="${INK}" stroke-width="2"/>${lab ? `<text x="88" y="${y(v) + 4}" font-size="11" fill="${INK}">${v}</text>` : ''}`; }
    return `<svg viewBox="0 0 130 185" width="${w}"><rect x="20" y="${y(level)}" width="50" height="${bot - y(level)}" fill="#7cc7ff" opacity=".85"/><path d="M20 ${top} V${bot} H70 V${top}" fill="none" ${STK}/>${ticks}<text x="45" y="182" font-size="11" text-anchor="middle" fill="#666">mL</text></svg>`;
  }
  const bardak = lv => `<svg viewBox="0 0 60 80" width="58"><path d="M8 8 L14 74 H46 L52 8 Z" fill="#eef7ff" ${STK}/><path d="M${r1(8 + 6 * (1 - lv))} ${r1(74 - 66 * lv)} L14 74 H46 L${r1(52 - 6 * (1 - lv))} ${r1(74 - 66 * lv)} Z" fill="#7cc7ff"/><path d="M8 8 L14 74 H46 L52 8" fill="none" ${STK}/></svg>`;
  const SIVI = { id: 'sivi', emoji: '🦦', animal: 'Su Samuru Dalgıç', name: 'Sıvı Ölçme',
    lesson: [
      ['Hangisinde daha çok?', `Aynı kaplarda <b>sıvı seviyesi yüksek olan</b> daha çok sıvı alır.
       <div class="vis">${row(bardak(.8), bardak(.35))}</div><div class="ex">Soldaki bardakta daha çok su var.</div>`],
      ['Litre ve mililitre', `Sıvıları <b>litre (L)</b> ve <b>mililitre (mL)</b> ile ölçeriz.
       <div class="ex"><b>1 L = 1000 mL</b><br>Yarım litre = 500 mL · Çeyrek litre = 250 mL</div>
       <div class="tip">🦦 Dalgıç der ki: Bir su şişesi genelde 500 mL, büyük bir şişe 1 L ya da 1,5 L!</div>`],
      ['Ölçü kabını oku', `Sıvının üst yüzeyine göz hizasında bak, en yakın çizginin sayısını oku.
       <div class="vis">${kap(600)}</div><div class="ex">Bu kapta <b>600 mL</b> su var.</div>`],
    ],
    gen(d) {
      if (d === 1) { if (chance(.5)) { const a = R(2, 9) / 10; let b; do { b = R(2, 9) / 10; } while (Math.abs(a - b) < .2);
          const more = chance(.5), leftWins = more ? a > b : a < b, w = leftWins ? 'Soldaki' : 'Sağdaki';
          return { q: more ? 'Hangi bardakta daha çok su var?' : 'Hangi bardakta daha az su var?', vis: row(bardak(a), bardak(b)), ...fixedOpts(['Soldaki', 'Sağdaki'], w), hint: 'Aynı bardaklarda su seviyesine bak.', exp: `${w} bardakta su ${more ? 'daha yüksek' : 'daha alçak'}.` }; }
        const n = R(2, 6); return { q: 'Sürahideki su bu bardakları doldurdu. Sürahi kaç bardak su alıyor?', vis: row(...Array(n).fill(bardak(.9))), ans: n, hint: 'Dolu bardakları say.', exp: `${n} bardak` }; }
      if (d === 2) { const t = R(0, 2);
        if (t === 0) { const L = R(1, 5), m = pick([0, 250, 500, 750, R(1, 9) * 100]); return { q: `${L} L ${m ? m + ' mL' : ''} kaç mililitredir?`, ans: L * 1000 + m, hint: '1 L = 1000 mL', exp: `${L} × 1000${m ? ` + ${m}` : ''} = ${L * 1000 + m} mL` }; }
        if (t === 1) { const max = pick([500, 1000]), step = max === 500 ? 50 : 100, lv = R(1, max / step - 1) * step; return { q: 'Kapta kaç mL su var?', vis: kap(lv, max, step, 130), ans: lv, hint: 'Su yüzeyinin hizasındaki çizgiyi bul.', exp: `Su ${lv} çizgisinde → ${lv} mL` }; }
        const f = pick([['Yarım litre', 500], ['Çeyrek litre', 250], ['İki buçuk litre', 2500], ['Bir buçuk litre', 1500]]); return { q: `${f[0]} kaç mL eder?`, ans: f[1], hint: '1 L = 1000 mL', exp: `${f[0]} = ${f[1]} mL` };
      }
      const t = R(0, 2);
      if (t === 0) { const L = R(1, 3), g = pick([200, 250]), n = R(2, Math.floor(L * 1000 / g) - 1); return { q: `Sürahide ${L} L su vardı. ${g} mL'lik ${n} bardak dolduruldu. Sürahide kaç mL su kaldı?`, long: true, ans: L * 1000 - g * n, hint: 'Önce litreyi mL\'ye çevir.', exp: `${L} L = ${L * 1000} mL<br>${n} × ${g} = ${n * g}<br>${L * 1000} − ${n * g} = ${L * 1000 - n * g} mL` }; }
      if (t === 1) { const g = pick([250, 200, 500]), L = pick([1, 2, 3]); return { q: `${L} litre süt, ${g} mL'lik bardaklara paylaştırılırsa kaç bardak dolar?`, long: true, ans: L * 1000 / g, hint: `${L * 1000} ÷ ${g}`, exp: `${L} L = ${L * 1000} mL<br>${L * 1000} ÷ ${g} = ${L * 1000 / g} bardak` }; }
      const it = pick([['bir kova su', 'L'], ['bir şişe şurup dozu', 'mL'], ['bir küvetteki su', 'L'], ['bir çay kaşığı ilaç', 'mL'], ['bir aracın benzin deposu', 'L'], ['bir damla göz damlası', 'mL']]);
      return { q: `${it[0][0].toUpperCase() + it[0].slice(1)} hangi birimle ölçülür?`, ...fixedOpts(['L', 'mL'], it[1]), hint: 'Çok sıvı → litre, az sıvı → mililitre.', exp: `${it[0]} → ${it[1]}` };
    } };

  // ======================================================= 8) VERİ VE GRAFİK
  const KAT = [['🍎', 'Elma'], ['🍌', 'Muz'], ['🍓', 'Çilek'], ['🍊', 'Portakal'], ['🍇', 'Üzüm'], ['🍐', 'Armut']];
  const HAYK = [['🐶', 'Köpek'], ['🐱', 'Kedi'], ['🐦', 'Kuş'], ['🐟', 'Balık'], ['🐰', 'Tavşan']];
  const SPOR = [['⚽', 'Futbol'], ['🏀', 'Basketbol'], ['🏐', 'Voleybol'], ['🏊', 'Yüzme'], ['🎾', 'Tenis']];
  function veri(n, lo, hi) { const k = shuffle(pick([KAT, HAYK, SPOR]).slice()).slice(0, n); let v; do { v = k.map(() => R(lo, hi)); } while (new Set(v).size < n); return k.map((c, i) => ({ e: c[0], ad: c[1], v: v[i] })); }
  const resim = (D, per = 1) => `<table style="margin:auto;border-collapse:collapse;font-size:15px">${D.map(x => `<tr><td style="padding:3px 8px;text-align:right;border-right:2px solid ${INK}"><b>${x.ad}</b></td><td style="padding:3px 6px;font-size:22px;letter-spacing:1px">${x.e.repeat(x.v / per)}</td></tr>`).join('')}</table>${per > 1 ? `<div class="muted" style="font-size:14px;text-align:center">${D[0].e} = ${per} öğrenci</div>` : ''}`;
  const tally = n => { let s = ''; for (let i = 0; i < Math.floor(n / 5); i++) s += '<s style="text-decoration-thickness:2px">||||</s> '; return s + '|'.repeat(n % 5); };
  const cetele = D => `<table style="margin:auto;border-collapse:collapse;font-size:17px">${D.map(x => `<tr><td style="border:2px solid ${INK};padding:4px 10px">${x.e} ${x.ad}</td><td style="border:2px solid ${INK};padding:4px 10px;font-family:monospace;letter-spacing:1px;min-width:90px">${tally(x.v)}</td></tr>`).join('')}</table>`;
  function sutun(D, top) {
    const W = 260, H = 170, x0 = 34, y0 = 145, sc = 120 / top, bw = Math.min(40, (W - x0 - 10) / D.length - 12); let s = '';
    for (let v = 0; v <= top; v++) s += `<line x1="${x0}" y1="${y0 - v * sc}" x2="${W - 4}" y2="${y0 - v * sc}" stroke="${v % 5 ? '#e6e6e6' : '#bbb'}"/><text x="${x0 - 5}" y="${y0 - v * sc + 4}" font-size="11" text-anchor="end">${v}</text>`;
    D.forEach((x, i) => { const cx = x0 + 12 + i * (bw + 12); s += `<rect x="${cx}" y="${y0 - x.v * sc}" width="${bw}" height="${x.v * sc}" fill="${COLS[i % COLS.length]}" stroke="${INK}" stroke-width="2"/><text x="${cx + bw / 2}" y="${y0 + 18}" font-size="16" text-anchor="middle">${x.e}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}">${s}<line x1="${x0}" y1="${y0}" x2="${W - 4}" y2="${y0}" stroke="${INK}" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="15" stroke="${INK}" stroke-width="2"/></svg>`;
  }
  const GRAFIK = { id: 'grafik', emoji: '🦚', animal: 'Tavus Rengin', name: 'Veri ve Grafik',
    lesson: [
      ['Şekil grafiği', `Her şekil bir kişiyi gösterir. Sınıfın en sevdiği meyveler:
       <div class="vis">${resim([{ e: '🍎', ad: 'Elma', v: 5 }, { e: '🍌', ad: 'Muz', v: 3 }, { e: '🍓', ad: 'Çilek', v: 6 }])}</div><div class="ex">En çok sevilen: çilek (6)<br>Toplam: 5 + 3 + 6 = 14 öğrenci</div>`],
      ['Çetele tablosu', `Sayarken her biri için bir çizgi çekeriz. Beşinci çizgi dördünü <b>keser</b>.
       <div class="vis">${cetele([{ e: '🐶', ad: 'Köpek', v: 7 }, { e: '🐱', ad: 'Kedi', v: 4 }])}</div><div class="ex">Bir kesik grup (5) + 2 çizgi = 7</div>`],
      ['Sütun grafiği', `Sütunun tepesinden sola bakıp sayıyı oku.
       <div class="vis">${sutun([{ e: '⚽', v: 8 }, { e: '🏀', v: 5 }, { e: '🏊', v: 3 }], 10)}</div><div class="ex">Futbol 8, basketbol 5, yüzme 3</div>
       <div class="tip">🦚 Rengin der ki: Grafikteki en uzun sütun en çok seçileni gösterir!</div>`],
    ],
    gen(d) {
      if (d === 1) { const D = veri(3, 1, 7), x = pick(D);
        if (chance(.5)) return { q: `Grafiğe göre kaç öğrenci <b>${x.ad.toLowerCase()}</b> seçmiş?`, vis: resim(D), ans: x.v, hint: `${x.ad} satırındaki şekilleri say.`, exp: `${x.ad}: ${x.v}` };
        const most = chance(.6), m = D.reduce((a, b) => (most ? b.v > a.v : b.v < a.v) ? b : a);
        return { q: `En ${most ? 'çok' : 'az'} hangisi seçilmiş?`, vis: resim(D), ...fixedOpts(D.map(z => z.e + ' ' + z.ad), m.e + ' ' + m.ad), hint: most ? 'En uzun satırı bul.' : 'En kısa satırı bul.', exp: `${m.ad}: ${m.v}` }; }
      if (d === 2) { const D = veri(chance(.5) ? 3 : 4, 2, 10), x = pick(D);
        if (chance(.5)) return { q: `Çetele tablosuna göre <b>${x.ad}</b> kaç tane?`, vis: cetele(D), ans: x.v, hint: 'Kesilmiş her grup 5 eder.', exp: `${Math.floor(x.v / 5)} × 5 + ${x.v % 5} = ${x.v}` };
        return { q: `Sütun grafiğine göre ${x.e} kaç kişi seçmiş?`, vis: sutun(D, 10), ans: x.v, hint: 'Sütunun tepesinden sola doğru bak.', exp: `${x.ad}: ${x.v}` }; }
      const t = R(0, 2), D = veri(t === 2 ? 3 : 4, 2, 10), mx = D.reduce((a, b) => b.v > a.v ? b : a), mn = D.reduce((a, b) => b.v < a.v ? b : a), tot = D.reduce((a, b) => a + b.v, 0);
      if (t === 0) return { q: 'En çok seçilen, en az seçilenden kaç fazla?', vis: sutun(D, 10), ans: mx.v - mn.v, hint: 'En uzun ve en kısa sütunu bul, çıkar.', exp: `${mx.ad} ${mx.v} − ${mn.ad} ${mn.v} = ${mx.v - mn.v}` };
      if (t === 1) return { q: 'Ankete toplam kaç öğrenci katılmış?', vis: cetele(D), ans: tot, hint: 'Hepsini say ve topla.', exp: `${D.map(z => z.v).join(' + ')} = ${tot}` };
      const D2 = D.map(z => ({ ...z, v: z.v * 2 })), x = pick(D2);
      return { q: `Her şekil <b>2 öğrenciyi</b> gösteriyor. ${x.ad} kaç öğrenci seçmiş?`, vis: resim(D2, 2), ans: x.v, hint: 'Şekilleri say, 2 ile çarp.', exp: `${x.v / 2} şekil × 2 = ${x.v}` };
    } };

  // ======================================================= 9) BÜYÜK SAYILAR & YUVARLAMA
  const BAS = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler'];
  const BUYUK = { id: 'buyuksayi', emoji: '🐐', animal: 'Keçi Zıpzıp', name: 'Büyük Sayılar & Yuvarlama',
    lesson: [
      ['Bölükler', `Büyük sayıları sağdan üçerli gruplara (<b>bölük</b>) ayırarak okuruz.
       <div class="ex"><b>245 806</b><br>245 bin · 806<br>"iki yüz kırk beş bin sekiz yüz altı"</div>`],
      ['Basamak değeri', `Bir rakamın değeri bulunduğu basamağa göre değişir.
       <div class="ex">45 382 → 5 rakamı <b>binler</b> basamağında<br>Basamak değeri: <b>5000</b></div>
       <div class="tip">🐐 Zıpzıp der ki: Basamak değeri = rakam × basamağın değeri!</div>`],
      ['Yuvarlama', `En yakın onluğa yuvarlarken <b>birler</b>e, yüzlüğe yuvarlarken <b>onlar</b>a bak.
       <div class="ex">4 683 → en yakın yüzlük: onlar 8 (5 ve üstü) → <b>4 700</b><br>4 683 → en yakın onluk: birler 3 (5'ten küçük) → <b>4 680</b></div>
       <div class="tip">0-4 → aşağı, 5-9 → yukarı!</div>`],
    ],
    gen(d) {
      if (d === 1) { const n = R(10000, 99999), s = String(n), i = R(0, 4), dg = +s[i], pos = 4 - i; if (!dg || [...s].filter(c => c === s[i]).length > 1) return this.gen(1);
        if (chance(.4)) { const wr = [n + 1000 * pick([1, -1]), +(s.slice(0, 2) + s[3] + s[2] + s[4]), n + 10000 * pick([1, -1])].filter(x => x > 9999 && x < 100000 && x !== n);
          return { q: `"${oku(n)}" sayısı hangisidir?`, long: true, choices: opts(n, wr, nb), hint: 'Önce "bin"den önceki bölüğü yaz.', exp: `${oku(n)} = ${nb(n)}` }; }
        if (chance(.5)) return { q: `<b>${nb(n)}</b> sayısında <b>${dg}</b> rakamının basamak değeri kaçtır?`, ans: dg * 10 ** pos, hint: `${dg} hangi basamakta?`, exp: `${dg}, ${BAS[pos]} basamağında → ${dg} × ${nb(10 ** pos)} = ${nb(dg * 10 ** pos)}` };
        return { q: `<b>${nb(n)}</b> sayısında <b>${dg}</b> rakamı hangi basamaktadır?`, ...fixedOpts(['on binler', 'binler', 'yüzler', 'onlar', 'birler'], BAS[pos]), hint: 'Sağdan başla: birler, onlar, yüzler, binler…', exp: `${dg} → ${BAS[pos]} basamağı` }; }
      if (d === 2) { const n = R(1000, 99999), to = n >= 10000 ? pick([10, 100, 1000]) : pick([10, 100]), r = Math.round(n / to) * to, ad = { 10: 'onluğa', 100: 'yüzlüğe', 1000: 'binliğe' }[to];
        const look = Math.floor(n / (to / 10)) % 10;
        return { q: `<b>${nb(n)}</b> sayısını en yakın <b>${ad}</b> yuvarla.`, ans: r, hint: `${{ 10: 'Birler', 100: 'Onlar', 1000: 'Yüzler' }[to]} basamağına bak: 5 ve üstü yukarı.`, exp: `Bakılan rakam ${look} → ${look >= 5 ? 'yukarı' : 'aşağı'}: ${nb(r)}` }; }
      if (chance(.5)) { const base = R(100, 999) * 100 + R(0, 99), set = new Set([base]); while (set.size < 4) { const s = String(base).split(''); const i = R(1, 4), j = R(1, 4); [s[i], s[j]] = [s[j], s[i]]; const v = +s.join(''); if (v !== base) set.add(v); else set.add(base + R(1, 9) * pick([1, 10, 100])); }
        const arr = [...set], most = chance(.5), ans = most ? Math.max(...arr) : Math.min(...arr);
        return { q: `Hangisi en ${most ? 'büyük' : 'küçük'}?`, choices: shuffle(arr.map(v => ({ h: nb(v), ok: v === ans }))), hint: 'Soldan başlayarak basamakları karşılaştır.', exp: `${nb(ans)} en ${most ? 'büyük' : 'küçük'}` }; }
      let ds; do { ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5); } while (!ds.includes(0) && chance(.5));
      const mx = +ds.slice().sort((a, b) => b - a).join(''); const asc = ds.slice().sort((a, b) => a - b); if (asc[0] === 0) { const f = asc.findIndex(x => x > 0); [asc[0], asc[f]] = [asc[f], asc[0]]; } const mn = +asc.join('');
      const most = chance(.5);
      return { q: `${ds.join(', ')} rakamlarını birer kez kullanarak yazılabilecek beş basamaklı <b>en ${most ? 'büyük' : 'küçük'}</b> sayı kaçtır?`, long: true, ans: most ? mx : mn, hint: most ? 'Rakamları büyükten küçüğe diz.' : 'Küçükten büyüğe diz ama 0 başa gelemez!', exp: `${nb(most ? mx : mn)}` };
    } };

  // ======================================================= 10) AÇILAR
  function aciSVG(deg, rot = 0, w = 170, prot = false) {
    const cx = 110, cy = 120, L = 90, a = (rot) * Math.PI / 180, b = (rot + deg) * Math.PI / 180, P = t => [r1(cx + L * Math.cos(t)), r1(cy - L * Math.sin(t))];
    let s = '';
    if (prot) { s += `<path d="M${cx - 100} ${cy} A100 100 0 0 1 ${cx + 100} ${cy} Z" fill="#fff8e6" stroke="${INK}" stroke-width="2"/>`;
      for (let v = 0; v <= 180; v += 10) { const t = v * Math.PI / 180, r0 = v % 30 ? 92 : 86; s += `<line x1="${r1(cx + r0 * Math.cos(t))}" y1="${r1(cy - r0 * Math.sin(t))}" x2="${r1(cx + 100 * Math.cos(t))}" y2="${r1(cy - 100 * Math.sin(t))}" stroke="${INK}" stroke-width="1.5"/>${v % 30 ? '' : `<text x="${r1(cx + 74 * Math.cos(t))}" y="${r1(cy - 74 * Math.sin(t) + 4)}" font-size="11" text-anchor="middle" fill="${INK}">${v}</text>`}`; } }
    const [ax, ay] = P(a), [bx, by] = P(b), rr = 26, A1 = [r1(cx + rr * Math.cos(a)), r1(cy - rr * Math.sin(a))], B1 = [r1(cx + rr * Math.cos(b)), r1(cy - rr * Math.sin(b))];
    const arc = deg === 90 ? (() => { const k = 18, u = [Math.cos(a), -Math.sin(a)], v = [Math.cos(b), -Math.sin(b)]; return `<path d="M${r1(cx + k * u[0])} ${r1(cy + k * u[1])} L${r1(cx + k * (u[0] + v[0]))} ${r1(cy + k * (u[1] + v[1]))} L${r1(cx + k * v[0])} ${r1(cy + k * v[1])}" fill="none" stroke="${RED}" stroke-width="3"/>`; })()
      : `<path d="M${A1[0]} ${A1[1]} A${rr} ${rr} 0 ${deg > 180 ? 1 : 0} 0 ${B1[0]} ${B1[1]}" fill="none" stroke="${RED}" stroke-width="3"/>`;
    const xs = [cx, ax, bx], ys = [cy, ay, by], vb = prot ? '0 0 220 132' : `${Math.min(...xs) - 16} ${Math.min(...ys) - 16} ${Math.max(...xs) - Math.min(...xs) + 32} ${Math.max(...ys) - Math.min(...ys) + 32}`;
    return `<svg viewBox="${vb}" width="${w}" style="overflow:visible;max-height:${w}px">${s}${arc}<line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="${INK}"/></svg>`;
  }
  const tur = x => x < 90 ? 'Dar açı' : x === 90 ? 'Dik açı' : x < 180 ? 'Geniş açı' : 'Doğru açı';
  const ACI4 = { id: 'aci4', emoji: '🦀', animal: 'Yengeç Makas', name: 'Açılar',
    lesson: [
      ['Açı nedir?', `Başlangıç noktaları aynı olan iki ışının oluşturduğu şekle <b>açı</b> denir. Açıyı <b>derece (°)</b> ile ölçeriz.
       <div class="vis">${aciSVG(50, 10, 150)}</div><div class="tip">🦀 Makas der ki: Kıskaçlarımı ne kadar açarsam açı o kadar büyür!</div>`],
      ['Dar, dik, geniş', `<div class="vis">${row(aciSVG(45, 0, 90), aciSVG(90, 0, 90), aciSVG(130, 0, 90))}</div>
       <div class="ex"><b>Dar açı</b>: 90°'den küçük<br><b>Dik açı</b>: tam 90° (köşe kare işaretli)<br><b>Geniş açı</b>: 90° ile 180° arası</div>
       <div class="tip">Defterinin köşesi bir dik açıdır! Açıyı onunla karşılaştır.</div>`],
      ['Açıölçer', `Açıölçerin merkezini açının köşesine, 0 çizgisini bir kenarına koy. Öbür kenarın gösterdiği sayıyı oku.
       <div class="vis">${aciSVG(70, 0, 200, true)}</div><div class="ex">Bu açı <b>70°</b></div>`],
    ],
    gen(d) {
      if (d === 1) { const x = pick([R(20, 75), 90, 90, R(105, 160)]); return { q: 'Bu açı ne tür bir açıdır?', vis: aciSVG(x, R(0, 50), 170), ...fixedOpts(['Dar açı', 'Dik açı', 'Geniş açı'], tur(x)), hint: 'Defter köşesiyle (dik açı) karşılaştır.', exp: `${x}° → ${tur(x).toLowerCase()}` }; }
      if (d === 2) { if (chance(.65)) { const x = R(1, 17) * 10; return { q: 'Açıölçere göre bu açı kaç derecedir?', vis: aciSVG(x, 0, 230, true), ans: x, hint: '0\'dan başlayarak mavi kenara kadar onar onar say.', exp: `Mavi kenar ${x} çizgisinde → ${x}°` }; }
        const x = pick([R(1, 8) * 10 + 5, 90, R(10, 17) * 10, R(1, 8) * 10]); return { q: `<b>${x}°</b>'lik açı ne tür bir açıdır?`, ...fixedOpts(['Dar açı', 'Dik açı', 'Geniş açı'], tur(x)), hint: '90° ile karşılaştır.', exp: `${x}° ${x < 90 ? '< 90° → dar' : x === 90 ? '= 90° → dik' : '> 90° → geniş'}` }; }
      const t = R(0, 2);
      if (t === 0) { const h = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), x = 30 * Math.min(h, 12 - h); return { q: `Saat tam <b>${h}.00</b> iken akrep ile yelkovan arasındaki (küçük) açı ne tür bir açıdır?`, long: true, ...fixedOpts(['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'], tur(x)), hint: 'Saatteki iki sayı arası 30°.', exp: `${Math.min(h, 12 - h)} aralık × 30° = ${x}° → ${tur(x).toLowerCase()}` }; }
      if (t === 1) { const x = R(2, 8) * 10 + pick([0, 5]); return { q: `${x}°'lik bir açıyı <b>dik açıya</b> tamamlamak için kaç derece eklenmeli?`, long: true, ans: 90 - x, hint: 'Dik açı 90°.', exp: `90 − ${x} = ${90 - x}°` }; }
      const a = R(2, 7) * 10, b = R(2, 9) * 10, s = a + b; return { q: `${a}°'lik ve ${b}°'lik iki açı yan yana getirildi. Oluşan açı kaç derecedir?`, long: true, ans: s, hint: 'Açıları topla.', exp: `${a} + ${b} = ${s}° (${tur(s).toLowerCase()})` };
    } };

  // ======================================================= 11) ÇOKLUĞUN KESİR KADARI
  const kumeler = (n, k, e, mark) => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:340px;margin:auto">${Array.from({ length: k }, (_, i) => `<span style="border:2px dashed ${i < mark ? RED : '#aaa'};border-radius:10px;padding:2px 4px;font-size:22px;background:${i < mark ? '#ffe9ec' : 'none'}">${e.repeat(n / k)}</span>`).join('')}</div>`;
  const POS = { 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 8: 'i' }, ACC = { 2: 'sini', 3: 'ünü', 4: 'ünü', 5: 'ini', 6: 'sını', 8: 'ini' };
  const KESIRKADAR = { id: 'kesirkadar', emoji: '🐭', animal: 'Fare Peynir', name: 'Çokluğun Kesir Kadarı',
    lesson: [
      ['Eş gruplara ayır', `Bir çokluğun ${F(1, 3)}'ünü bulmak için onu <b>3 eş gruba</b> ayırır, <b>1 grubu</b> alırız.
       <div class="vis">${kumeler(12, 3, '🧀', 1)}</div><div class="ex">12'nin ${F(1, 3)}'ü = 12 ÷ 3 = <b>4</b></div>`],
      ['Birden çok grup', `${F(2, 3)} için 3 eş gruptan <b>2</b>'sini alırız.
       <div class="vis">${kumeler(12, 3, '🧀', 2)}</div><div class="ex">12 ÷ 3 = 4 → 4 × 2 = <b>8</b></div>
       <div class="tip">🐭 Peynir der ki: Önce paydaya böl, sonra payla çarp!</div>`],
      ['Bileşik ve tam sayılı kesir', `Payı paydasından büyük kesirler <b>bileşik kesir</b>dir; tam sayılı yazılabilir.
       <div class="ex">${F(7, 3)} = 2 tam ${F(1, 3)} (7 ÷ 3 = 2, kalan 1)<br>2 ${F(3, 5)} = ${F(13, 5)} (2 × 5 + 3 = 13)</div>`],
    ],
    gen(d) {
      if (d === 1) { const k = pick([2, 3, 4, 5]), per = R(2, 5), n = k * per, e = pick(['🍎', '🧀', '🍓', '⭐', '🐟']);
        return { q: `${n} tanenin ${F(1, k)}'${POS[k]} kaç tanedir?`, vis: kumeler(n, k, e, 1), ans: per, hint: `${n} tanesini ${k} eş gruba ayır.`, exp: `${n} ÷ ${k} = ${per}` }; }
      if (d === 2) { const k = pick([3, 4, 5, 6, 8]), m = R(2, k - 1), per = R(2, 8), n = k * per;
        if (chance(.5)) return { q: `${n} sayısının ${F(m, k)}'${POS[k]} kaçtır?`, ans: per * m, hint: 'Önce paydaya böl, sonra payla çarp.', exp: `${n} ÷ ${k} = ${per}<br>${per} × ${m} = ${per * m}` };
        const [it, itS] = pick([['ceviz', 'cevizi'], ['bilye', 'bilyesi'], ['kalem', 'kalemi'], ['çikolata', 'çikolatası']]), ad = pick(['Ece', 'Ali', 'Defne', 'Emir', 'Can']);
        return { q: `${ad}'${genI(ad)} ${n} ${itS} vardı. Bunların ${F(m, k)}'${ACC[k]} arkadaşına verdi. Kaç ${it} verdi?`, long: true, ans: per * m, hint: `${n} ÷ ${k}, sonra × ${m}`, exp: `${n} ÷ ${k} = ${per}<br>${per} × ${m} = ${per * m}` }; }
      const t = R(0, 2);
      if (t === 0) { const k = pick([2, 3, 4, 5]), v = R(2, 9); return { q: `Bir sayının ${F(1, k)}'${POS[k]} ${v} ise bu sayı kaçtır?`, ans: v * k, hint: `${k} eş grubun her biri ${v}.`, exp: `${v} × ${k} = ${v * k}` }; }
      if (t === 1) { const q = pick([3, 4, 5, 6]), w = R(1, 3), r = R(1, q - 1), n = w * q + r;
        return { q: `${F(n, q)} kesrinin tam sayılı yazılışı hangisidir?`, choices: opts(`${w} ${F(r, q)}`, [`${r} ${F(w, q)}`, `${w + 1} ${F(r, q)}`, `${w} ${F(q - r, q)}`, `${Math.max(1, w - 1)} ${F(r, q)}`]), hint: `${n} ÷ ${q}: bölüm tam kısım, kalan pay.`, exp: `${n} ÷ ${q} = ${w}, kalan ${r} → ${w} tam ${F(r, q)}` }; }
      const q = pick([3, 4, 5, 6, 8]), w = R(1, 4), r = R(1, q - 1);
      return { q: `${w} ${F(r, q)} = ${F('?', q)} &nbsp; ? kaçtır?`, ans: w * q + r, hint: 'Tamı paydayla çarp, payı ekle.', exp: `${w} × ${q} + ${r} = ${w * q + r}` };
    } };

  // ======================================================= 12) KISA YOLDAN ÇARPMA & BÖLME
  const ISLEM4 = { id: 'islem4', emoji: '🦡', animal: 'Porsuk Bilgin', name: '10, 100, 1000 ile İşlemler',
    lesson: [
      ['Sağa sıfır ekle', `Bir sayıyı 10, 100, 1000 ile çarpınca sağına 1, 2, 3 <b>sıfır</b> eklenir.
       <div class="ex">36 × 10 = 360<br>36 × 100 = 3 600<br>36 × 1000 = 36 000</div>`],
      ['Sondaki sıfırları sil', `Sonu sıfırla biten bir sayıyı 10, 100, 1000'e bölünce sondan o kadar sıfır silinir.
       <div class="ex">4 500 ÷ 10 = 450<br>4 500 ÷ 100 = 45</div>
       <div class="tip">🦡 Bilgin der ki: 40 × 300 için 4 × 3 = 12 yaz, sonra 3 sıfır ekle: 12 000!</div>`],
      ['Parçala ve çarp', `İki basamaklı sayıyla çarparken sayıyı onluk ve birliğe ayır.
       <div class="ex"><b>125 × 24</b><br>125 × 20 = 2 500<br>125 × 4 = 500<br>2 500 + 500 = <b>3 000</b></div>`],
      ['Tahmin et', `Sayıları en yakın onluğa ya da yüzlüğe yuvarlayıp sonucu tahmin edebiliriz.
       <div class="ex">48 × 21 ≈ 50 × 20 = <b>1 000</b></div>`],
    ],
    gen(d) {
      if (d === 1) { const m = pick([10, 100, 1000]), a = R(2, 99);
        if (chance(.6)) return { q: `${a} × ${nb(m)} = ?`, ans: a * m, hint: `Sağına ${String(m).length - 1} sıfır ekle.`, exp: `${a} × ${nb(m)} = ${nb(a * m)}` };
        const n = a * m; return { q: `${nb(n)} ÷ ${nb(m)} = ?`, ans: a, hint: `Sondan ${String(m).length - 1} sıfır sil.`, exp: `${nb(n)} ÷ ${nb(m)} = ${a}` }; }
      if (d === 2) { const t = R(0, 2);
        if (t === 0) { const a = R(2, 9) * 10 ** R(1, 2), b = R(2, 9) * 10 ** R(1, 2); return { q: `${nb(a)} × ${nb(b)} = ?`, ans: a * b, hint: 'Sıfır olmayan rakamları çarp, sonra sıfırları ekle.', exp: `${String(a).replace(/0+$/, '')} × ${String(b).replace(/0+$/, '')} = ${+String(a).replace(/0+$/, '') * +String(b).replace(/0+$/, '')}, sonuna ${(String(a).match(/0+$/) || [''])[0].length + (String(b).match(/0+$/) || [''])[0].length} sıfır → ${nb(a * b)}` }; }
        const a = R(101, 399), b = R(12, 39), t1 = a * Math.floor(b / 10) * 10, t2 = a * (b % 10);
        return { q: `${a} × ${b} = ?`, ans: a * b, hint: `${b} = ${Math.floor(b / 10) * 10} + ${b % 10}`, exp: `${a} × ${Math.floor(b / 10) * 10} = ${nb(t1)}<br>${a} × ${b % 10} = ${nb(t2)}<br>${nb(t1)} + ${nb(t2)} = ${nb(a * b)}` }; }
      const t = R(0, 2);
      if (t === 0) { const b = R(11, 25), q = R(12, 45), n = b * q; return { q: `${n} ÷ ${b} = ?`, ans: q, hint: `${b} × 10 = ${b * 10}, ${b} × 20 = ${b * 20}… ile yaklaş.`, exp: `${b} × ${q} = ${n} → ${n} ÷ ${b} = ${q}` }; }
      if (t === 1) { const a = R(2, 9) * 10 + pick([-2, -1, 1, 2]), b = R(2, 9) * 10 + pick([-1, 1]), e = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
        return { q: `${a} × ${b} işleminin sonucunu <b>tahmin et</b>. En yakın hangisi?`, long: true, choices: opts(e, [e * 10, e / 10, e * 2], nb), hint: 'İki sayıyı da en yakın onluğa yuvarla.', exp: `${a} ≈ ${Math.round(a / 10) * 10}, ${b} ≈ ${Math.round(b / 10) * 10} → ${nb(e)} (gerçek sonuç ${nb(a * b)})` }; }
      const k = R(12, 36), p = R(15, 48); return { q: `Bir kolide ${k} paket var. ${p} kolide kaç paket vardır?`, long: true, ans: k * p, hint: `${p} × ${k}`, exp: `${p} × ${k} = ${nb(k * p)}` };
    } };

  // ======================================================= haritaya yerleştir
  const NEW = [ORUNTU, SIRASAYI, PARA, CISIM, TEKCIFT, KUTLE, SIVI, GRAFIK, BUYUK, ACI4, KESIRKADAR, ISLEM4];
  const GR = { oruntu: 1, sirasayi: 1, para: 2, cisim2: 2, tekcift: 3, kutle: 3, sivi: 3, grafik: 3, buyuksayi: 4, aci4: 4, kesirkadar: 4, islem4: 4 };
  Object.assign(GRADES, GR);
  const after = REGIONS.findIndex(r => r.emoji === '🌷'), RI = after < 0 ? 1 : after + 1;
  TOPICS.forEach(t => { if (t.region >= RI) t.region++; });
  REGIONS.splice(RI, 0, { name: 'Keşif Köyü', grade: '1–4', emoji: '🏡', sub: 'Örüntü, para, cisimler, ölçme, grafik, büyük sayılar, açılar', bg: '#fdf1dc' });
  NEW.forEach(t => t.region = RI);
  const lastPrev = TOPICS.reduce((m, t, i) => t.region < RI ? i : m, -1);
  TOPICS.splice(lastPrev + 1, 0, ...NEW);
  // Kilit: her sınıfın konuları kendi zincirinde (sekil.js'teki YAN_ZINCIR kaydını kullanır)
  const ZN = window.YAN_ZINCIR = window.YAN_ZINCIR || {};
  NEW.forEach(t => ZN[t.id] = 'koy' + GR[t.id]);

  if (view.querySelector('.region')) home();
})();
