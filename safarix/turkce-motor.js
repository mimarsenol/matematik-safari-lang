/* Türkçe dersi motoru (sayfadan bağımsız; tarayıcıda ve testte aynı kod çalışır): içerik metnini çözer, altı turu ve soruları kurar.
   İçerik satırları (icerik/tur1-8.js), alanlar | ile ayrılır. kz = kazanım: D dinleme, K konuşma, O okuma, Y yazma + resmî numara (O5; virgülle birden çok).
   # id|tema adı|kısa açıklama|simge
   k sözcük|simge|anlamı|içinde *sözcük* geçen örnek cümle|kz
   a ders kartı başlığı|kz|metin|örnek; örnek
   p okuma metni adı|simge|öykü, bilgi ya da şiir|kz|metin (paragraf: " // ", şiirde dize " // ", kıta " /// ")        l dinleme metni: aynı alanlar
   o kz|soru|doğru|yanlış…|açıklama            (üstündeki p ya da l metninin sorusu)
   s soru|kz|Sepet 🧊: sözcük, sözcük; Sepet: …     e yönerge|kz|Sol başlık = Sağ başlık|sol = sağ; sol = sağ     r soru|kz|adım > adım > adım
   c kz|simge|ke-le-bek  ya da  c kz|simge|Karışık verilecek cümle.
   b kz|soru|doğru|yanlış…|açıklama            (yazım, noktalama, dil bilgisi alıştırması)
   w kz|Cümle {yanlış=doğru} yazılır.|açıklama     (yanlış yazılan sözcüğü bul)
   y ifade|D ya da Y|açıklama|kz               q düzey 1-3|kz|soru|doğru|yanlış…|açıklama        g konuşma görevi|kz|yazma görevi|kz
   Yanlış sayısı: 1-4. sınıfta 2, 5-8. sınıfta 3. Metin içinde *kalın*, ~altı çizili~, " // " yeni satır, ____ boşluk, tablo [[Başlık;Başlık//a;b//c;d]]. */
import { bol, kzL, simgeAyir, kac, zengin, duz, karistir, sec1, sikSay, kartAdi, soruSec, kartSec } from './metin.js';
export { kisaAd, kartAdi, kac, zengin, duz, karistir, sikSay, yildiz } from './metin.js';

export const YENI_PROGRAM = [1, 2, 3, 5, 6, 7];   // Türkiye Yüzyılı Maarif Modeli (2026); 4 ve 8: 2019 programı
export const programAdi = g => YENI_PROGRAM.includes(g) ? `${g < 5 ? 'İlkokul' : 'Ortaokul'} Türkçe Dersi Öğretim Programı, Türkiye Yüzyılı Maarif Modeli, 2026` : 'Türkçe Dersi Öğretim Programı, 2019';
export const kodAdi = (u, kz) => YENI_PROGRAM.includes(u.sinif) ? `T.${kz[0]}.${u.sinif}.${kz.slice(1)}` : `T.${u.sinif}.${'DKOY'.indexOf(kz[0]) + 1}.${kz.slice(1)}`;
export const TUR_ADI = ['Söz avı', 'Oku ve anla', 'Dinle ve anla', 'Dil atölyesi', 'Yaz ve düzelt', 'Tema ölçmesi'];
export const TUR_SIMGE = ['🔎', '📖', '👂', '🧩', '✏️', '🏆'];

export function coz(metin) {
  const L = []; let u = null, m = null;
  for (const ham of metin.split('\n')) {
    const s = ham.trim(); if (!s) continue;
    const t = s[0], f = bol(s.slice(2)), hata = x => { throw new Error(`${x} (${f.length} alan): ${s.slice(0, 120)}`); }, n = (...N) => N.includes(f.length) || hata('Alan sayısı');
    if (s[1] !== ' ') hata('Satır türü bir harf olmalı');
    const soru = i => ({ soru: f[i], dogru: f[i + 1], yanlis: f.slice(i + 2, -1), acik: f[f.length - 1] }), sik = u && sikSay(u.sinif);
    if (t === '#') { n(4); u = { id: f[0], sinif: +f[0].split('.')[0], no: +f[0].split('.')[1], ad: f[1], alt: f[2], simge: f[3], k: [], a: [], p: [], l: [], s: [], e: [], r: [], c: [], b: [], w: [], y: [], q: [], g: null }; L.push(u); }
    else if (t === 'k') { n(5); u.k.push({ ad: f[0], e: f[1], tanim: f[2], ornek: f[3], kz: kzL(f[4]) }); }
    else if (t === 'a') { n(3, 4); u.a.push({ ad: f[0], kz: kzL(f[1]), metin: f[2], ornek: f[3] ? bol(f[3], ';') : [] }); }
    else if (t === 'p' || t === 'l') { n(5); m = { ad: f[0], e: f[1], cins: f[2], kz: kzL(f[3]), metin: f[4], o: [] }; u[t].push(m); }
    else if (t === 'o') { n(sik + 3); m.o.push({ kz: kzL(f[0]), ...soru(1) }); }
    else if (t === 's') { n(3); u.s.push({ soru: f[0], kz: kzL(f[1]), sepet: bol(f[2], ';').map(x => { const i = x.indexOf(':'); if (i < 0) hata('Sepet'); return { ...simgeAyir(x.slice(0, i)), L: bol(x.slice(i + 1), ',').map(simgeAyir) }; }) }); }
    else if (t === 'e') { n(4); const b = bol(f[2], '='), c = bol(f[3], ';').map(x => bol(x, '=')); if (b.length !== 2 || c.some(x => x.length !== 2)) hata('Eşleştirme'); u.e.push({ soru: f[0], kz: kzL(f[1]), bas: b, L: c.map(x => ({ neden: x[0], sonuc: x[1] })) }); }
    else if (t === 'r') { n(3); u.r.push({ soru: f[0], kz: kzL(f[1]), L: bol(f[2], ' > ') }); }
    else if (t === 'c') { n(3); const hece = !/\s/.test(f[2]); u.c.push({ kz: kzL(f[0]), e: f[1], hece, L: f[2].split(hece ? '-' : /\s+/) }); }
    else if (t === 'b') { n(sik + 3); u.b.push({ kz: kzL(f[0]), ...soru(1) }); }
    else if (t === 'w') {
      n(3); const P = (f[1].match(/\{[^}]+\}\S*|\S+/g) || []).map(x => { const y = /^\{([^=}]+)=([^}]+)\}(\S*)$/.exec(x); return y ? { m: y[1] + y[3], d: y[2] + y[3] } : { m: x }; });
      if (P.filter(x => x.d).length !== 1 || P.length < 3) hata('Bir yanlış sözcük olmalı'); u.w.push({ kz: kzL(f[0]), L: P, acik: f[2] });
    }
    else if (t === 'y') { n(4); if (!/^[DY]$/.test(f[1])) hata('D ya da Y'); u.y.push({ ifade: f[0], dogru: f[1] === 'D', acik: f[2], kz: kzL(f[3]) }); }
    else if (t === 'q') { n(sik + 4); if (!/^[123]$/.test(f[0])) hata('Düzey'); u.q.push({ duzey: +f[0], kz: kzL(f[1]), ...soru(2) }); }
    else if (t === 'g') { n(4); u.g = { konus: f[0], kKz: kzL(f[1]), yaz: f[2], yKz: kzL(f[3]), kz: [...kzL(f[1]), ...kzL(f[3])] }; }
    else hata('Bilinmeyen satır türü');
  }
  return L;
}

// ---------- metin → HTML ----------
export const metinHtml = m => m.cins === 'şiir' ? m.metin.split(' /// ').map(k => `<p class="siir">${zengin(k)}</p>`).join('') : m.metin.split(' // ').map(p => `<p>${zengin(p)}</p>`).join('');

// ---------- soru kuranlar: { tur:'sec', soru, sub, sik:[metin], dogru, acik, ipucu, kz } ----------
const kodlar = (u, x) => x.kz.map(k => kodAdi(u, k));
// İpucu: soruyla en çok sözcüğü ortak olan ders kartı (aynı kazanımdakiler önde)
const kokler = s => new Set((duz(s).toLocaleLowerCase('tr').match(/\p{L}{4,}/gu) || []).map(x => x.slice(0, 5)));
export const ipucu = (u, x) => {
  const S = kokler([x.soru, x.dogru, x.acik, x.ifade].filter(Boolean).join(' ')), puan = a => [...kokler(a.ad + ' ' + a.metin)].filter(k => S.has(k)).length + (a.kz.some(k => x.kz.includes(k)) ? 2 : 0);
  const a = u.a.reduce((e, y) => puan(y) > puan(e) ? y : e, u.a[0]); return `<b>${kac(a.ad)}:</b> ${zengin(a.metin.replace(/\[\[.+?\]\]/g, ''))}`;
};
const soruKur = (u, x, o, r) => { const q = { tur: 'sec', kz: kodlar(u, x), ...o, sik: karistir(o.sik, r) }; if (!q.ipucu) q.ipucu = ipucu(u, x); return q; };
const kartli = (u, w) => ({ kart: kartAdi(u, w), acik: `${w.e} *${w.ad}:* ${w.tanim} // ${w.ornek}` });
export const kavramSoru = (u, w, bicim, r = Math.random) => {   // bicim: 0 anlamdan sözcük, 1 sözcükten anlam, 2 cümlede boşluk
  const L = [w, ...karistir(u.k.filter(x => x !== w), r).slice(0, sikSay(u.sinif) - 1)], ilk = `${w.e} ${[...w.ad][0].toLocaleUpperCase('tr')} harfiyle başlar.`;
  return soruKur(u, w, bicim === 1 ? { soru: `${w.e} *${w.ad}* ne demektir?`, sub: 'Doğru anlamı seç.', sik: L.map(x => x.tanim), dogru: w.tanim, ipucu: `Bu cümlede düşün: ${zengin(w.ornek)}`, ...kartli(u, w) }
    : bicim === 2 ? { soru: `${w.ornek.replace(/\*.+?\*/, '____')} // (${w.tanim})`, sub: 'Boşluğa hangisi gelir?', sik: L.map(x => x.ad), dogru: w.ad, ipucu: ilk, ...kartli(u, w) }
      : { soru: w.tanim, sub: 'Bu anlam hangisinin?', sik: L.map(x => x.ad), dogru: w.ad, ipucu: ilk, ...kartli(u, w) }, r);
};
const sozcuk = x => (x.e ? x.e + ' ' : '') + x.ad;
export const farkliSoru = (u, s, r = Math.random) => {   // "Hangisi bu gruptandır?" ya da "Hangisi bu gruptan değildir?"
  const say = Math.max(...s.sepet.map(b => b.L.length)), top = s.sepet.flatMap(b => b.L).length;
  const n = Math.min(sikSay(u.sinif), Math.max(say, top - Math.min(...s.sepet.map(b => b.L.length))) + 1), b = sec1(s.sepet, r), diger = s.sepet.filter(x => x !== b).flatMap(x => x.L), ters = b.L.length >= n - 1 && r() < .5, x = sec1(ters ? diger : b.L, r);
  if (!ters && diger.length < n - 1) return farkliSoru(u, s, r);
  const y = karistir(ters ? b.L : diger, r).slice(0, n - 1), yer = s.sepet.find(q => q.L.includes(x));
  return soruKur(u, s, { soru: `*${b.ad}* grubuna ${ters ? 'girmeyen' : 'giren'} hangisidir?`, sub: s.soru, sik: [x, ...y].map(sozcuk), dogru: sozcuk(x), acik: `${sozcuk(x)} → *${yer.ad}*` }, r);
};
export const esSoru = (u, s, r = Math.random) => {
  const x = sec1(s.L, r); return soruKur(u, s, { soru: `*${x.neden}*`, sub: s.soru, sik: [x, ...karistir(s.L.filter(y => y !== x), r).slice(0, sikSay(u.sinif) - 1)].map(y => y.sonuc), dogru: x.sonuc, acik: `${x.neden} → *${x.sonuc}*` }, r);
};
export const siraSoru = (u, s, r = Math.random) => {
  const i = Math.floor(r() * (s.L.length - 1)), n = Math.min(sikSay(u.sinif), s.L.length - 1);
  return soruKur(u, s, { soru: `${s.soru} // *“${s.L[i]}”* bundan hemen sonra hangisi gelir?`, sub: 'Sıradakini bul.', sik: [s.L[i + 1], ...karistir(s.L.filter((_, k) => k !== i && k !== i + 1), r).slice(0, n - 1)], dogru: s.L[i + 1], acik: s.L.map((x, k) => k === i + 1 ? `*${x}*` : x).join(' → ') }, r);
};
export const dySoru = (u, y) => ({ tur: 'dy', soru: y.ifade, sub: 'Doğru mu, yanlış mı?', sik: ['Doğru', 'Yanlış'], dogru: y.dogru ? 'Doğru' : 'Yanlış', acik: y.acik, ipucu: ipucu(u, y), kz: kodlar(u, y) });
const secmeli = (u, q, sub, r, ek) => soruKur(u, q, { soru: q.soru, sub, sik: [q.dogru, ...q.yanlis], dogru: q.dogru, acik: q.acik, ...ek }, r);
export const bankaSoru = (u, q, r = Math.random) => secmeli(u, q, q.duzey === 3 ? 'Dikkatle oku, sonra seç.' : 'Doğru cevabı seç.', r, { duzey: q.duzey });
// Metin sorusu: metin ekranda durur (metin) ya da yalnız dinlenir (dinle)
export const metinSoru = (u, m, o, r = Math.random, dinle = false) => secmeli(u, o, m.ad, r, { [dinle ? 'dinle' : 'metin']: m, ipucu: dinle ? 'Metni bir kez daha dinle; sorudaki sözcükleri yakalamaya çalış.' : 'Metne dön; sorudaki sözcüklerin geçtiği yeri bul ve o bölümü yeniden oku.' });
export const duzgun = w => w.L.map(x => x.d ? `*${x.d}*` : x.m).join(' ');
const yalin = s => s.replace(/^[“"(–-]+|[.,;:!?…”")]+$/g, '');
export const yanlisSoru = (u, w, r = Math.random) => {   // dokunmalı "düzelt" adımının seçmeli biçimi
  const y = w.L.find(x => x.d), d = [...new Set(w.L.filter(x => !x.d).map(x => yalin(x.m)))].filter(x => x && x !== yalin(y.m));
  return soruKur(u, { ...w, soru: duzgun(w) }, { soru: w.L.map(x => x.m).join(' '), sub: 'Bu cümledeki yanlış sözcük hangisi?', sik: [yalin(y.m), ...karistir(d, r).slice(0, sikSay(u.sinif) - 1)], dogru: yalin(y.m), acik: `${duzgun(w)} // ${w.acik}` }, r);
};

/* Alıştırma, oyun, düello ve Çöl Safarisi soruları. Düzey 1: söz varlığı ve temel kural, 2: uygulama, 3: metin ve yorum. metin: okuma parçalı sorular da gelsin */
export function soruUret(u, d, r = Math.random, metin = true) {
  const t = sec1(d === 1 ? ['kavram', 'kavram', 'q', 'q', 'q', 'farkli', 'b'] : d === 2 ? ['q', 'q', 'q', 'b', 'es', 'dy', 'yanlis', 'farkli'] : ['q', 'q', 'q', ...(metin ? ['metin', 'metin'] : []), 'yanlis', 'sira'], r);
  if (t === 'kavram') return kavramSoru(u, sec1(u.k, r), Math.floor(r() * 3), r);
  if (t === 'farkli') return farkliSoru(u, sec1(u.s, r), r);
  if (t === 'es') return esSoru(u, sec1(u.e, r), r);
  if (t === 'dy') return dySoru(u, sec1(u.y, r));
  if (t === 'b') return secmeli(u, sec1(u.b, r), 'Kuralı düşün, sonra seç.', r);
  if (t === 'yanlis') return yanlisSoru(u, sec1(u.w, r), r);
  if (t === 'sira') return siraSoru(u, sec1(u.r, r), r);
  if (t === 'metin') { const m = sec1(u.p, r); return metinSoru(u, m, sec1(m.o, r), r); }
  return bankaSoru(u, sec1(u.q.filter(q => q.duzey === d), r), r);
}

// ---------- altı tur ----------
const karisik = (L, r) => { let K = karistir(L, r); if (K.join('|') === L.join('|')) K = L.slice().reverse(); return K; };
export function dersKur(u, no, r = Math.random) {
  const A = [];
  if (no === 1) {
    for (let i = 0; i < u.k.length; i += 3) { const b = u.k.slice(i, i + 3); b.forEach(w => A.push({ tur: 'kart', w, kz: kodlar(u, w) })); karistir(b, r).forEach(w => A.push(kavramSoru(u, w, 0, r))); }
    karistir(u.k, r).slice(0, 5).forEach((w, i) => A.push(kavramSoru(u, w, i < 3 ? 2 : 1, r)));
  } else if (no === 2) u.p.forEach(m => { A.push({ tur: 'metin', m, kz: kodlar(u, m) }); m.o.forEach(o => A.push(metinSoru(u, m, o, r))); });
  else if (no === 3) u.l.forEach(m => { A.push({ tur: 'dinle', m, kz: kodlar(u, m) }); m.o.forEach(o => A.push(metinSoru(u, m, o, r, true))); });
  else if (no === 4) {
    u.s.forEach(s => { A.push({ tur: 'sepet', s, L: karistir(s.sepet.flatMap((b, i) => b.L.map(x => ({ x, i }))), r), kz: kodlar(u, s) }); A.push(farkliSoru(u, s, r)); });
    u.e.forEach(s => A.push({ tur: 'esle', bas: [s.soru, 'Önce soldakine, sonra sağdaki eşine dokun.', kac(s.bas[0]), kac(s.bas[1]), 'Bunlar eş değil. İkisini de bir daha oku.'], L: s.L, S: karisik(s.L.map((_, k) => k), r), kz: kodlar(u, s) }));
    u.c.forEach(s => A.push({ tur: 'kur', s, L: karisik(s.L, r), kz: kodlar(u, s) }));
    u.r.forEach(s => A.push({ tur: 'sirala', s, L: karisik(s.L, r), kz: kodlar(u, s) }));
  } else if (no === 5) {
    karistir(u.b, r).forEach(q => A.push(secmeli(u, q, 'Kuralı düşün, sonra seç.', r)));
    u.w.forEach(w => A.push({ tur: 'duzelt', w, kz: kodlar(u, w) }));
    karistir(u.y, r).forEach(y => A.push(dySoru(u, y)));
    A.push({ tur: 'gorev', cins: 'konus', metin: u.g.konus, kz: u.g.kKz.map(k => kodAdi(u, k)) }, { tur: 'gorev', cins: 'yaz', metin: u.g.yaz, kz: u.g.yKz.map(k => kodAdi(u, k)) });
  } else return olcmeKur(u, r);
  return A;
}
// Tema ölçmesi: derslerde ve öteki turlarda gösterilmeyen soru bankasından en az 10 soru
export const olcmeKur = (u, r = Math.random, n = u.sinif === 8 ? 14 : 12) => soruSec(u.q, n, r).map(q => ({ ...bankaSoru(u, q, r), olcme: 1 }));
// Söz Kartlarım tekrarı: anlamdan sözcük, cümlede boşluk ve sözcükten anlam dönüşümlü
export const gunlukKur = (U, kart, bugun, r = Math.random, n = 10) => kartSec(U, kart, bugun, r, n).map((x, i) => kavramSoru(x.u, x.w, [0, 2, 1][i % 3], r));

/* Uygulamanın tek başına ölçemediği kazanımlar: konuşma, metin yazma, kendi sürecini yönetme. Burada yol gösterilir ve alıştırılır; konuşma ve yazma göreviyle, okulda tamamlanır. */
const OLCULEN_Y = { 1: '3', 2: '3', 3: '3', 4: '10 13 16 17 18 22', 5: '15 16', 6: '20 21', 7: '20 21', 8: '15 16 18 19 20' };
export const kismi = (kod, ad = '') => {
  const yeni = /^T\.[DKOY]/.test(kod), p = kod.split('.'), c = yeni ? p[1] : 'DKOY'[p[2] - 1], g = yeni ? p[2] : p[1];
  return c === 'K' || (c === 'Y' ? !OLCULEN_Y[g].split(' ').includes(p[3]) : /yönetebilme|sürecin|uyarlayabilme|stratejilerini|canlandır|sorular sorar|sesli ve sessiz|tonlama|^Şiir okur|yazı karakterleri|türün özelliklerine uygun biçimde okur|görüşlerini|düşüncelerini|çözümler üretir/.test(ad));
};
