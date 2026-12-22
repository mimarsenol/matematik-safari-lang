/* Fen dersi motoru (sayfadan bağımsız; tarayıcıda ve testte aynı kod çalışır): içerik metnini çözer, altı turu ve soruları kurar.
   İçerik satırları (icerik/fen3-8.js), alanlar | ile ayrılır, kz = ünite içindeki kazanım numarası (virgülle birden çok):
   # id|ünite adı|kısa açıklama|simge        k kavram|simge|tanım|kz            a ders kartı başlığı|kz|metin|örnek; örnek
   s soru|kz|Sepet 🧊: nesne 🪨, nesne; Sepet: …   r soru|kz|adım > adım > adım   c çizim adı|kz (fen-cizim.js)
   d deney adı|simge|kz|düzenek|tahmin sorusu|tahmin / tahmin|gözlem|sonuç sorusu|doğru / yanlış / yanlış|açıklama
   n neden|sonuç|kz      y ifade|D ya da Y|açıklama|kz      q düzey 1-3|kz|soru|doğru|yanlış…|açıklama      g evde gözlem görevi
   Metin içinde *kalın*, tablo [[Başlık;Başlık//a;b//c;d]], çizgi grafik [[~yatay;dikey//0;5//1;9]]. */
import { CIZIM } from './fen-cizim.js';

export const YENI_PROGRAM = [3, 5, 6, 7];   // Türkiye Yüzyılı Maarif Modeli (2026); 4 ve 8: 2018 programı. 2026-2027 yıllık planına göre.
export const programAdi = g => YENI_PROGRAM.includes(g) ? 'Fen Bilimleri Dersi Öğretim Programı, Türkiye Yüzyılı Maarif Modeli, 2026' : 'Fen Bilimleri Dersi Öğretim Programı, 2018';
export const kodAdi = (u, kz) => `${YENI_PROGRAM.includes(u.sinif) ? 'FB' : 'F'}.${u.id}.${kz}`;
export const TUR_ADI = ['Keşfet', 'Sınıflandır', 'Deney', 'Şema ve sıra', 'Neden-sonuç', 'Ünite ölçmesi'];
export const TUR_SIMGE = ['🔎', '🧺', '🧪', '🧩', '💡', '🏆'];

const bol = (s, a = '|') => s.split(a).map(x => x.trim());
const kzL = s => bol(s, ',');
const simgeAyir = s => { const m = s.match(/^(.*?)\s*((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}])+)$/u); return m && m[1] ? { ad: m[1].trim(), e: m[2] } : { ad: s.trim(), e: '' }; };
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const kisaAd = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, h => HARF[h]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
export const kartAdi = (u, w) => `${u.id}:${kisaAd(w.ad)}`;

export function coz(metin) {
  const L = []; let u = null;
  for (const ham of metin.split('\n')) {
    const s = ham.trim(); if (!s) continue;
    const t = s[0], v = s.slice(2), f = bol(v), hata = m => { throw new Error(`${m}: ${s.slice(0, 120)}`); };
    if (s[1] !== ' ') hata('Satır türü bir harf olmalı');
    if (t === '#') { const [id, ad, alt, simge] = f; u = { id, sinif: +id.split('.')[0], no: +id.split('.')[1], ad, alt, simge, k: [], a: [], s: [], r: [], c: [], d: [], n: [], y: [], q: [], g: '' }; L.push(u); }
    else if (t === 'k') { if (f.length !== 4) hata('Alan sayısı'); u.k.push({ ad: f[0], e: f[1], tanim: f[2], kz: kzL(f[3]) }); }
    else if (t === 'a') { if (f.length < 3 || f.length > 4) hata('Alan sayısı'); u.a.push({ ad: f[0], kz: kzL(f[1]), metin: f[2], ornek: f[3] ? bol(f[3], ';') : [] }); }
    else if (t === 's') { if (f.length !== 3) hata('Alan sayısı'); u.s.push({ soru: f[0], kz: kzL(f[1]), sepet: bol(f[2], ';').map(x => { const i = x.indexOf(':'); if (i < 0) hata('Sepet'); return { ...simgeAyir(x.slice(0, i)), L: bol(x.slice(i + 1), ',').map(simgeAyir) }; }) }); }
    else if (t === 'r') { if (f.length !== 3) hata('Alan sayısı'); u.r.push({ soru: f[0], kz: kzL(f[1]), L: bol(f[2], ' > ') }); }
    else if (t === 'c') { if (!CIZIM[f[0]]) hata('Çizim yok'); u.c.push({ ciz: f[0], kz: kzL(f[1]) }); }
    else if (t === 'd') { if (f.length !== 10) hata('Alan sayısı ' + f.length); const [dogru, ...yanlis] = bol(f[8], ' / '); u.d.push({ ad: f[0], e: f[1], kz: kzL(f[2]), duzenek: f[3], tahmin: f[4], tL: bol(f[5], ' / '), gozlem: f[6], soru: f[7], dogru, yanlis, acik: f[9] }); }
    else if (t === 'n') { if (f.length !== 3) hata('Alan sayısı'); u.n.push({ neden: f[0], sonuc: f[1], kz: kzL(f[2]) }); }
    else if (t === 'y') { if (f.length !== 4 || !/^[DY]$/.test(f[1])) hata('Alan sayısı'); u.y.push({ ifade: f[0], dogru: f[1] === 'D', acik: f[2], kz: kzL(f[3]) }); }
    else if (t === 'q') { if (f.length !== (u.sinif <= 4 ? 7 : 8) || !/^[123]$/.test(f[0])) hata('Alan sayısı ' + f.length); u.q.push({ duzey: +f[0], kz: kzL(f[1]), soru: f[2], dogru: f[3], yanlis: f.slice(4, -1), acik: f[f.length - 1] }); }
    else if (t === 'g') u.g = v;
    else hata('Bilinmeyen satır türü');
  }
  return L;
}

// ---------- metin → HTML ----------
export const kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const satirlar = s => s.split('//').map(x => bol(x, ';'));
function tablo(s) { const [b, ...L] = satirlar(s); return `<table class="fenT"><thead><tr>${b.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${L.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
export function grafik(s) {
  const [b, ...H] = satirlar(s), sozlu = H.some(p => isNaN(+p[0])), P = H.map((p, i) => [sozlu ? i : +p[0], p[1], p[0]]), X = P.map(p => p[0]),   // yatay eksen ay adı gibi sözcük de olabilir
    Y = P.map(p => +p[1]), x1 = Math.max(...X), y0 = Math.min(0, ...Y), y1 = Math.max(...Y), x0 = Math.min(...X) > x1 / 2 ? Math.min(...X) : 0, px = x => 60 + (x - x0) / (x1 - x0) * 222, py = y => 168 - (y - y0) / (y1 - y0) * 142;
  const yL = [...new Set(Y)].sort((a, c) => a - c).filter((y, i, A) => !i || py(A[i - 1]) - py(y) > 11), xL = [...new Set(X)];
  return `<svg class="fenG" viewBox="0 0 310 208" role="img" aria-label="${b[0]} ve ${b[1]} grafiği: ${P.map(p => `${p[2]} → ${p[1]}`).join(', ')}"><path d="M52 16V168H300" fill="none" stroke="#3b3a46" stroke-width="2"/>${yL.map(y => `<path d="M52 ${py(y)}H294" stroke="#d9d4e2" stroke-dasharray="3 4"/><text x="46" y="${py(y) + 4}" text-anchor="end">${y}</text>`).join('')}${xL.map(x => `<text x="${px(x)}" y="183" text-anchor="middle">${P.find(p => p[0] === x)[2]}</text>`).join('')}<path d="${P.map((p, i) => (i ? 'L' : 'M') + px(+p[0]).toFixed(1) + ' ' + py(+p[1]).toFixed(1)).join('')}" fill="none" stroke="#e2574c" stroke-width="3.5" stroke-linejoin="round"/><text x="176" y="202" text-anchor="middle" font-weight="700">${b[0]}</text><text x="56" y="11" font-weight="700">${b[1]}</text></svg>`;
}
export const zengin = s => kac(s).replace(/\[\[(~?)(.+?)\]\]/g, (_, g, x) => g ? grafik(x) : tablo(x)).replace(/\*(.+?)\*/g, '<b>$1</b>');
export const duz = s => s.replace(/\[\[.+?\]\]/g, ' ').replace(/\*/g, '').replace(/\s+/g, ' ').trim();

// ---------- yardımcılar ----------
export const karistir = (a, r = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sec1 = (a, r) => a[Math.floor(r() * a.length)];
export const sikSay = g => g <= 4 ? 3 : 4;
const kodlar = (u, x) => x.kz.map(k => kodAdi(u, k));
// Bir soruyu çözmeye yetecek ipucu: aynı kazanımın ders kartındaki bilgi
export const ipucu = (u, x) => { const a = u.a.find(y => y.kz.some(k => x.kz.includes(k))) || u.a[0]; return `<b>${kac(a.ad)}:</b> ${zengin(a.metin.replace(/\[\[.+?\]\]/g, ''))}`; };

// ---------- seçmeli soru kuranlar: { tur:'sec', soru, sub, sik:[{h}], dogru, acik, ipucu, kz } ----------
const soruKur = (u, x, o, r) => ({ tur: 'sec', ipucu: ipucu(u, x), kz: kodlar(u, x), ...o, sik: karistir(o.sik, r) });
export const kavramSoru = (u, w, ters, r = Math.random) => {
  const L = [w, ...karistir(u.k.filter(x => x !== w), r).slice(0, sikSay(u.sinif) - 1)];
  return ters ? soruKur(u, w, { soru: `${w.e} *${w.ad}* ne demektir?`, sub: 'Doğru açıklamayı seç.', sik: L.map(x => x.tanim), dogru: w.tanim, acik: `*${w.ad}:* ${w.tanim}`, kart: kartAdi(u, w), ipucu: `Şunu düşün: ${w.e}` }, r)
    : soruKur(u, w, { soru: w.tanim, sub: 'Bu hangi kavram?', sik: L.map(x => x.ad), dogru: w.ad, acik: `${w.e} *${w.ad}:* ${w.tanim}`, kart: kartAdi(u, w), ipucu: `${w.e} ${[...w.ad][0]} harfiyle başlar.` }, r);
};
const nesne = x => (x.e ? x.e + ' ' : '') + x.ad;
export const farkliSoru = (u, s, r = Math.random) => {   // "Hangisi katıdır?" (bir doğru) ya da "Hangisi katı değildir?"
  const say = Math.max(...s.sepet.map(b => b.L.length)), top = s.sepet.flatMap(b => b.L).length;   // sepetler küçükse seçenek sayısı azalır
  const n = Math.min(sikSay(u.sinif), Math.max(say, top - Math.min(...s.sepet.map(b => b.L.length))) + 1), b = sec1(s.sepet, r), diger = s.sepet.filter(x => x !== b).flatMap(x => x.L), ters = b.L.length >= n - 1 && r() < .5, x = sec1(ters ? diger : b.L, r);
  if (!ters && diger.length < n - 1) return farkliSoru(u, s, r);
  const y = karistir(ters ? b.L : diger, r).slice(0, n - 1), yer = s.sepet.find(q => q.L.includes(x));
  return soruKur(u, s, { soru: `*${b.ad}* grubuna ${ters ? 'girmeyen' : 'giren'} hangisidir?`, sub: s.soru, sik: [x, ...y].map(nesne), dogru: nesne(x), acik: `${nesne(x)} → *${yer.ad}*` }, r);
};
export const siraSoru = (u, s, r = Math.random) => {
  const i = Math.floor(r() * (s.L.length - 1)), n = Math.min(sikSay(u.sinif), s.L.length - 1);
  return soruKur(u, s, { soru: `${s.soru}${/[.?!:)]$/.test(s.soru) ? '' : ':'} *“${s.L[i]}”* adımından hemen sonra hangisi gelir?`, sub: 'Sıradakini bul.', sik: [s.L[i + 1], ...karistir(s.L.filter((_, k) => k !== i && k !== i + 1), r).slice(0, n - 1)], dogru: s.L[i + 1], acik: s.L.map((x, k) => k === i + 1 ? `*${x}*` : x).join(' → ') }, r);
};
export const semaSoru = (u, c, r = Math.random) => {
  const C = CIZIM[c.ciz], i = Math.floor(r() * C.p.length), n = Math.min(sikSay(u.sinif), C.p.length);
  return soruKur(u, c, { gorsel: { ciz: c.ciz, vurgu: i }, soru: `${C.ad}: *${i + 1}* numara neyi gösterir?`, sub: 'Çizime bak.', sik: [C.p[i][0], ...karistir(C.p.filter((_, k) => k !== i).map(x => x[0]), r).slice(0, n - 1)], dogru: C.p[i][0], acik: C.p.map((x, k) => k === i ? `*${k + 1}: ${x[0]}*` : `${k + 1}: ${x[0]}`).join(' · ') }, r);
};
export const nedenSoru = (u, x, r = Math.random) => {
  const ters = r() < .5, alan = ters ? 'neden' : 'sonuc', L = [x, ...karistir(u.n.filter(y => y !== x && y.neden !== x.neden && y.sonuc !== x.sonuc), r).slice(0, sikSay(u.sinif) - 1)];
  return soruKur(u, x, { soru: ters ? x.sonuc : x.neden, sub: ters ? 'Bunun nedeni hangisidir?' : 'Bunun sonucu hangisidir?', sik: L.map(y => y[alan]), dogru: x[alan], acik: `${x.neden} → *${x.sonuc}*` }, r);
};
export const dySoru = (u, y) => ({ tur: 'dy', soru: y.ifade, sub: 'Doğru mu, yanlış mı?', sik: ['Doğru', 'Yanlış'], dogru: y.dogru ? 'Doğru' : 'Yanlış', acik: y.acik, ipucu: ipucu(u, y), kz: kodlar(u, y) });
export const bankaSoru = (u, q, r = Math.random) => soruKur(u, q, { soru: q.soru, sub: q.duzey === 3 ? 'Dikkatle oku, sonra seç.' : 'Doğru cevabı seç.', sik: [q.dogru, ...q.yanlis], dogru: q.dogru, acik: q.acik, duzey: q.duzey }, r);
const deneySoru = (u, d, r) => soruKur(u, d, { soru: `🧪 ${d.duzenek} *Gözlem:* ${d.gozlem} ${d.soru}`, sub: d.ad, sik: [d.dogru, ...d.yanlis], dogru: d.dogru, acik: d.acik }, r);

/* Alıştırma, oyun, düello ve Çöl Safarisi soruları. Düzey 1: kavram ve temel bilgi, 2: ilişki, 3: deney, tablo ve yorum */
export function soruUret(u, d, r = Math.random) {
  const L = d === 1 ? ['kavram', 'ters', 'q', 'q', 'q', 'farkli'] : d === 2 ? ['q', 'q', 'q', 'neden', 'dy', 'farkli', ...(u.c.length ? ['sema'] : [])] : ['q', 'q', 'q', 'deney', 'neden', ...(u.r.length ? ['sira'] : [])];
  const t = sec1(L, r);
  if (t === 'kavram' || t === 'ters') return kavramSoru(u, sec1(u.k, r), t === 'ters', r);
  if (t === 'farkli') return farkliSoru(u, sec1(u.s, r), r);
  if (t === 'neden') return nedenSoru(u, sec1(u.n, r), r);
  if (t === 'dy') return dySoru(u, sec1(u.y, r));
  if (t === 'sema') return semaSoru(u, sec1(u.c, r), r);
  if (t === 'deney') return deneySoru(u, sec1(u.d, r), r);
  if (t === 'sira') return siraSoru(u, sec1(u.r, r), r);
  return bankaSoru(u, sec1(u.q.filter(q => q.duzey === d), r), r);
}

// ---------- altı tur ----------
export function dersKur(u, no, r = Math.random) {
  const A = [];
  if (no === 1) {
    for (let i = 0; i < u.k.length; i += 3) { const b = u.k.slice(i, i + 3); b.forEach(w => A.push({ tur: 'kart', w, kz: kodlar(u, w) })); karistir(b, r).forEach(w => A.push(kavramSoru(u, w, false, r))); }
    karistir(u.k, r).slice(0, 3).forEach(w => A.push(kavramSoru(u, w, true, r)));
  } else if (no === 2) {
    u.s.forEach(s => { A.push({ tur: 'sepet', s, L: karistir(s.sepet.flatMap((b, i) => b.L.map(x => ({ x, i }))), r), kz: kodlar(u, s) }); A.push(farkliSoru(u, s, r)); });
    A.push(farkliSoru(u, sec1(u.s, r), r));
  } else if (no === 3) u.d.forEach(d => A.push({ tur: 'deney', d, sik: karistir([d.dogru, ...d.yanlis], r), kz: kodlar(u, d) }));
  else if (no === 4) {
    u.c.forEach(c => A.push({ tur: 'sema', c, sira: karistir(CIZIM[c.ciz].p.map((_, i) => i), r), kz: kodlar(u, c) }));
    u.r.forEach(s => { let L = karistir(s.L, r); if (L.join() === s.L.join()) L = L.reverse(); A.push({ tur: 'sirala', s, L, kz: kodlar(u, s) }); A.push(siraSoru(u, s, r)); });
  } else if (no === 5) {
    const N = karistir(u.n, r); for (let i = 0; i < N.length; i += 4) { const L = N.slice(i, i + 4); if (L.length > 1) A.push({ tur: 'esle', L, S: karistir(L.map((_, k) => k), r), kz: [...new Set(L.flatMap(x => kodlar(u, x)))] }); }
    karistir(u.y, r).forEach(y => A.push(dySoru(u, y)));
    A.push({ tur: 'gorev', metin: u.g, kz: [] });
  } else return olcmeKur(u, r);
  return A;
}
/* Ünite ölçmesi: derslerde ve öteki turlarda gösterilmeyen soru bankasından en az 10 soru. Önce her kazanımdan bir soru, kolaydan zora. */
export function olcmeKur(u, r = Math.random, n = u.sinif === 8 ? 14 : 12) {
  const H = karistir(u.q, r), sec = [], gor = new Set();
  for (const q of H) if (sec.length < n && q.kz.some(k => !gor.has(k))) { sec.push(q); q.kz.forEach(k => gor.add(k)); }
  for (const d of [3, 2, 1, 3, 2, 3, 2, 1, 3, 2, 1, 3]) { const q = H.find(x => x.duzey === d && !sec.includes(x)); if (q && sec.length < n) sec.push(q); }
  for (const q of H) if (sec.length < n && !sec.includes(q)) sec.push(q);
  return sec.sort((a, b) => a.duzey - b.duzey).map(q => ({ ...bankaSoru(u, q, r), olcme: 1 }));
}
// Fen Kartlarım tekrarı: önce günü gelen kavramlar, sonra yeniler; yalnız seçili sınıf
export function gunlukKur(U, kart, bugun, r = Math.random, n = 10) {
  const H = U.flatMap(u => u.k.map(w => ({ u, w, k: kart[kartAdi(u, w)] }))), a = H.filter(x => x.k && x.k[1] <= bugun).sort((x, y) => x.k[0] - y.k[0] || x.k[1] - y.k[1]), b = H.filter(x => !x.k), c = karistir(H.filter(x => x.k && x.k[1] > bugun), r);
  return karistir([...a, ...b, ...c].slice(0, n), r).map((x, i) => kavramSoru(x.u, x.w, i % 3 === 2, r));
}
export const yildiz = (d, t) => { const o = t ? d / t : 1; return o >= .9 ? 3 : o >= .7 ? 2 : o >= .5 ? 1 : 0; };
/* Uygulamanın tek başına ölçemediği kazanımlar (tasarlama, deney yapma, araştırma, tartışma, davranış): burada alıştırılır, evde gözlem göreviyle ve okulda tamamlanır */
const KISMI = new Set(`3.1.1 3.4.2 3.8.3 5.1.3 5.1.4 5.2.2 5.3.4 5.5.6 5.6.2 5.7.3 6.1.2 6.1.4 6.2.2 6.3.9 6.4.7 6.5.2 6.5.6 6.6.1 6.6.2 6.7.4 7.1.2 7.1.3 7.3.2 7.3.4 7.3.5 7.3.7 7.3.9 7.5.3 7.5.10 7.6.2 7.7.2
4.2.1.6 4.3.1.1 4.3.2.4 4.4.2.1 4.4.4.1 4.4.4.2 4.4.5.3 4.5.1.2 4.5.2.1 4.5.3.3 4.5.4.2 4.5.5.3 4.6.1.1 4.7.1.2 8.2.2.3 8.2.5.2 8.2.5.3 8.4.4.3 8.4.4.5 8.4.4.6 8.4.6.1 8.4.6.2 8.5.1.2 8.6.3.3 8.6.4.1 8.6.4.2 8.6.4.4 8.6.4.5 8.7.3.2 8.7.3.4 8.7.3.6`.split(/\s+/));
export const kismi = kod => KISMI.has(kod.replace(/^FB?\./, ''));
