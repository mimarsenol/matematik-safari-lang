/* Ders motoru (sayfadan bağımsız): içerik metnini çözer, dersi adımlara böler, her adıma kazanım kodunu yazar.
   Sıra her zaman: duy → anla → söyle → kalıp kur → konuş → hatırla. Türkçe yalnız istenince görünür. */
import { vaktiGelen } from './kayit.js';

// Dil paketi: motor her yabancı dil dersinde aynıdır. Varsayılan İngilizcedir; Almanca kendi paketini dilKur ile takar (almanca.js).
export const dil = {
  kod: 'en', ad: 'İngilizce', ini: 'İngilizcesini', e: 'İngilizceye',
  yon: {},                                   // tur ekranlarındaki İngilizce yönergelerin o dildeki karşılığı (boşsa İngilizce kalır)
  sade: s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ''),
  yaziDogru: null,                           // yazılan kelimenin denetimi; yoksa ayni()
  yazilir: (w, g) => w.en.length <= (g <= 2 ? 7 : 12) && !w.en.includes(' '),
  tus: [],                                   // klavyede bulunmayabilen harfler
  tanimYok: 'duyKelime',                     // açıklaması olmayan kelimede sorulacak tür
  cogul: false,                              // kelime satırının dördüncü alanı çoğul mu?
  ekAdim: null,                             // (u, ders no, r) → dile özgü ek adımlar (artikel, çoğul…)
  gunlukAdim: null,                          // günlük tekrarda dile özgü soru sırası
  yaziEk: null,                              // serbest yazıda dile özgü denetim: [tamam mı, metin]
  kazanim: null, programAdi: null,
  acik: false,                               // öğretim adımlarında (dinle, söyle, kalıp) Türkçesi baştan görünsün mü?
  sira: [1, 2, 3, 4, 5, 6], adlar: null,     // ünitedeki turların sırası ve adları (Almancada 9 küçük adım)
  ders: null,                                // (u, tur no, r, yardımcılar) → dile özgü ders akışı; boş dönerse ortak akış
  unite: null,                               // çözülen her üniteye dile özgü bilgi ekler (okunuş, öğretim sırası)
  olcmeTr: 4,                                // ünite ölçmesinde sorunun Türkçesi bu sınıfa kadar görünür
  az: null                                   // günlük tekrarda bilinen kelime 10'dan azsa ne yapılacağı
};
export const dilKur = p => Object.assign(dil, p);
const Y = s => dil.yon[s] || s;

export const YENI_PROGRAM = [2, 3, 5, 6];           // Türkiye Yüzyılı Maarif Modeli (2025); 4, 7, 8: 2018 programı; 1: resmî program yok
export const programAdi = g => dil.programAdi ? dil.programAdi(g) : g === 1 ? 'Hazırlık (resmî kazanım yok)' : YENI_PROGRAM.includes(g) ? 'Türkiye Yüzyılı Maarif Modeli, 2025' : 'İngilizce Dersi Öğretim Programı, 2018';
const bol = (s, a = '|') => s.split(a).map(x => x.trim());
const cift = s => { const [en, tr] = s.split('~'); return { en: en.trim(), tr: (tr || '').trim() }; };
const soruCoz = s => { const [q, ...c] = bol(s); const kz = /^(L|R)\d$/.test(c[c.length - 1]) ? c.pop() : ''; return { ...cift(q), dogru: c[0], yanlis: c.slice(1), kz }; };

export function coz(metin) {
  const L = []; let u = null;
  for (const ham of metin.split('\n')) {
    const s = ham.trim(); if (!s) continue;
    const i = s.indexOf(' '), t = s.slice(0, i), v = s.slice(i + 1).trim();
    if (t === '#') { const [id, ad, tr, resim] = bol(v); u = { id, sinif: +id.split('.')[0], no: +id.split('.')[1], ad, tr, resim, k: [], p: [], ses: [], din: null, oku: null, yaz: [], kon: [], anl: [], gor: '', tL: [], tR: [], z: {}, not: [], es: [] }; L.push(u); continue; }
    if (t === 'k') { const [en, tr, resim, tanim] = bol(v); u.k.push(dil.cogul ? { en, tr, resim, tanim: '', cogul: tanim ? bol(tanim, '/') : [] } : { en, tr, resim, tanim: tanim || '' }); }   // çoğulu olan dilde dördüncü alan çoğuldur (ilki sorulur, ötekiler de doğrudur)
    else if (t === 'n') { const [ad, metin, ...ornek] = bol(v); u.not.push({ ad, metin, ornek }); }   // dil bilgisi kartı
    else if (t === 'e') u.es.push(v);   // cümle kurmada kabul edilen öteki doğru sıra
    else if (t === 'p') { let [soru, cevap, resim, tr] = bol(v); const fiil = cevap.split(' ').findIndex(x => x[0] === '*'); cevap = cevap.replace('*', ''); const m = cevap.match(/\[(.+?)\]/), sec = m ? m[1].split('/') : []; u.p.push({ soru, resim, tr, fiil, sablon: cevap.replace(/\[.+?\]/, '___'), sec, cevap: cevap.replace(/\[.+?\]/, sec[0] || '') }); }
    else if (t === 's') u.ses = bol(v, ';').map(x => bol(x, '/').map(y => { const [w, r] = y.split('='); return { w: w.trim(), r: (r || '').trim() }; }));
    else if (t === 'D' || t === 'O') { const [ad, resim, konu] = bol(v); u[t === 'D' ? 'din' : 'oku'] = { ad, resim, konu: bol(konu, '/'), s: [], q: [] }; }
    else if (t === 'd') { const j = v.indexOf(':'); u.din.s.push({ kim: v.slice(0, j).trim(), en: v.slice(j + 1).trim() }); }
    else if (t === 'o') u.oku.s.push(v);
    else if (t === 'dq') u.din.q.push(soruCoz(v));
    else if (t === 'oq') u.oku.q.push(soruCoz(v));
    else if (t === 'y') u.yaz.push(v.split(/(\[.+?\])/).filter(Boolean).map(x => x[0] !== '[' ? x : x.includes('/') ? x.slice(1, -1).split('/') : x.slice(1, -1)));   // düz metin ya da seçenek listesi
    else if (t === 'c') { const [soz, cevap, yanlis, tr, resim, kz] = bol(v); u.kon.push({ soz, cevap, yanlis, tr, resim, kz: kz || '' }); }
    else if (t === 'a') { const [en, kz] = bol(v); u.anl.push({ en, kz: kz || '' }); }
    else if (t === 'g') u.gor = v;
    else if (t === 'tL' || t === 'tR') { const [m, ...r] = bol(v); u[t].push({ metin: m, ...soruCoz(r.join('|')) }); }
    else if (t === 'z') v.split(' ').forEach(x => { const [a, b] = x.split('='); u.z[a] = b.split(','); });
    else throw new Error('Bilinmeyen satır türü: ' + s);
  }
  if (dil.unite) L.forEach(dil.unite);
  return L;
}

// ---------- kazanım etiketleri ----------
const YENI = { duy: 'V1', sec: 'V1', kelime: 'V1', tanim: 'V1', icinden: 'V1', harf: 'W2', sesav: 'P1', soyle: 'P1 S2', kalip: 'G1 S2', bosluk: 'G1', sirala: 'G1',
  'din.tahmin': 'L1', 'din.hikaye': 'L2', 'din.ana': 'L2', 'din.soru': 'L3', 'din.yansit': 'L4', 'oku.tahmin': 'R1', 'oku.metin': 'R2', 'oku.ana': 'R2', 'oku.soru': 'R3', 'oku.yansit': 'R4',
  'yaz.hazir': 'W1', 'yaz.kopya': 'W2', 'yaz.sirala': 'W3', 'yaz.bosluk': 'W4', 'yaz.kendin': 'W5', 'yaz.yansit': 'W6',
  'kon.hazir': 'S1', 'kon.tekrar': 'S2', 'kon.sec': 'S3', 'kon.sirala': 'S4', 'kon.konus': 'S5', 'kon.anlat': 'S5', 'kon.yansit': 'S6' };
export function kazanim(u, tur, ozel) {
  if (dil.kazanim) return dil.kazanim(u, tur);
  if (u.sinif === 1) return [];
  if (YENI_PROGRAM.includes(u.sinif)) return (YENI[tur] || '').split(' ').filter(Boolean).map(k => `ENG.${u.id}.${k}`);
  const z = { din: 'L', oku: 'R', yaz: 'W', kon: 'S' }[tur.split('.')[0]], a = tur.split('.')[1];
  if (!z || ['tahmin', 'yansit', 'hazir'].includes(a)) return [];
  const kod = ozel ? ozel.split(',') : (a === 'anlat' ? u.z.A : u.z[z]) || [];
  return kod.map(k => `E${u.id}.${k}`);
}
// Uygulamanın tek başına ölçemediği beceriler: alıştırılır, ayrıca ünitedeki evde/sınıfta konuşma göreviyle tamamlanır
export const kismi = kod => /\.(S\d|SI\d|SP\d|W5|W6|W\d|L4|R4|S4\.\d|SP3\.\d|P3\.1)$/.test(kod);

// ---------- yardımcılar ----------
export const karistir = (a, r = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const sikSay = g => g <= 2 ? 3 : 4;
export const kelimeler = s => s.replace(/[.!?]$/, '').split(/\s+/);
const sade = s => dil.sade(s).replace(/\s+/g, ' ').trim();
export const ayni = (a, b) => sade(a) === sade(b);
export const siraDogru = (a, cumle, es = []) => [cumle, ...es].some(x => ayni(a, x));
const buyuk = s => s.charAt(0).toUpperCase() + s.slice(1);

export function dersAdlari(g) { return ['Yeni kelimeler', 'Kelimeler ve kalıplar', 'Dinle', g <= 2 ? 'Oku ve yaz' : 'Oku, yaz', 'Konuş', 'Ünite sonu ölçme']; }

// Yanlış seçenekler: aynı resmi paylaşan kelimeler (Turkey, Turkish) bir arada sorulmaz
export function celdirici(u, w, n, r, alan) { const g = new Set([w.resim]); return karistir(u.k, r).filter(x => x.en !== w.en && x[alan] && !g.has(x.resim) && g.add(x.resim)).slice(0, n); }
export function kelimeAdim(u, w, tur, r) {
  const n = sikSay(u.sinif) - 1, a = { tur, w, kart: `${u.id}:${w.en}`, kz: kazanim(u, tur) };
  if (tur === 'sec') { if (!w.resim) return kelimeAdim(u, w, 'tanim', r); a.sik = karistir([w, ...celdirici(u, w, n, r, 'resim')], r); }
  if (tur === 'kelime') { if (!w.resim) return kelimeAdim(u, w, 'tanim', r); a.sik = karistir([w, ...celdirici(u, w, n, r, 'en')], r); }
  if (tur === 'anlam') a.sik = karistir([w, ...celdirici(u, w, n, r, 'en')], r);
  if (tur === 'tanim') { a.sik = karistir([w, ...celdirici(u, w, n, r, 'en')], r); if (!w.tanim) a.tur = dil.tanimYok; }
  if (tur === 'harf') a.harf = karistir([...w.en.replace(/ /g, '')], r);
  return a;
}
const bosluk = (u, p, r, tur = 'bosluk') => ({ tur: 'bosluk', p, sik: karistir(p.sec, r), kz: kazanim(u, tur) });
const sirala = (u, cumle, tr, r, tur = 'sirala', resim = '') => { const d = kelimeler(cumle); let s = karistir(d, r); if (s.join() === d.join()) s = d.slice().reverse(); return { tur: 'sirala', cumle, es: u.es, tr, resim, parca: s, kz: kazanim(u, tur) }; };
const soru = (u, q, tur, ek, r) => ({ tur: 'soru', soru: q.en, tr: q.tr, dogru: q.dogru, sik: karistir([q.dogru, ...q.yanlis], r), kz: kazanim(u, tur, q.kz), ...ek });
const yansit = (u, tur, cumle) => ({ tur: 'yansit', cumle, kz: kazanim(u, tur) });

export function dersKur(u, no, r = Math.random) {
  return dil.ders && dil.ders(u, no, r, { kelimeAdim, bosluk, sirala, kur: () => ortakDers(u, no, r) }) || ortakDers(u, no, r);
}
function ortakDers(u, no, r) {
  const g = u.sinif, orta = Math.ceil(u.k.length / 2), A = [];
  const kelimeDers = L => {
    for (let i = 0; i < L.length; i += 3) {
      const b = L.slice(i, i + 3);
      b.forEach(w => A.push(kelimeAdim(u, w, 'duy', r)));
      karistir(b, r).forEach(w => A.push(kelimeAdim(u, w, 'sec', r)));
      b.forEach(w => A.push(kelimeAdim(u, w, 'soyle', r)));
    }
  };
  if (no === 1) {
    const L = u.k.slice(0, orta); kelimeDers(L);
    karistir(L, r).slice(0, 3).forEach(w => A.push(kelimeAdim(u, w, 'icinden', r)));
    karistir(L, r).slice(0, 3).forEach(w => A.push(kelimeAdim(u, w, g >= 5 && w.tanim ? 'tanim' : 'kelime', r)));
    u.ses.forEach(c => { const d = c[Math.floor(r() * c.length)]; A.push({ tur: 'sesav', d, sik: c, kz: kazanim(u, 'sesav') }); });
  } else if (no === 2) {
    const L = u.k.slice(orta); kelimeDers(L);
    u.p.forEach((p, i) => { A.push({ tur: 'kalip', p, kz: kazanim(u, 'kalip') }); if (i % 2) { A.push(bosluk(u, u.p[i - 1], r), bosluk(u, p, r)); } });
    karistir(u.p, r).slice(0, 2).forEach(p => A.push(sirala(u, p.cevap, p.tr, r, 'sirala', p.resim)));
    karistir(L, r).slice(0, 3).forEach(w => A.push(kelimeAdim(u, w, 'icinden', r)));
  } else if (no === 3) {
    const D = u.din, ek = { metin: D, kaynak: 'din' };
    A.push({ tur: 'soru', soru: Y('Look at the picture. What is it about?'), tr: 'Resme bak. Sence ne hakkında?', resim: D.resim, dogru: D.konu[0], sik: karistir(D.konu, r), tahmin: 1, kz: kazanim(u, 'din.tahmin') });
    A.push({ tur: 'hikaye', D, gizli: 1, kz: kazanim(u, 'din.hikaye') });
    A.push(soru(u, D.q[0], 'din.ana', ek, r));
    A.push({ tur: 'hikaye', D, kz: kazanim(u, 'din.hikaye') });
    D.q.slice(1).forEach(q => A.push(soru(u, q, 'din.soru', ek, r)));
    D.s.slice(0, 3).forEach(c => A.push({ tur: 'tekrarla', en: c.en, resim: D.resim, kz: kazanim(u, 'soyle') }));
    A.push(yansit(u, 'din.yansit', Y('the listening')));
  } else if (no === 4) {
    const O = u.oku, ek = { metin: O, kaynak: 'oku' };
    A.push({ tur: 'soru', soru: Y('Look at the picture and the title: “{0}”. What is it about?').replace('{0}', O.ad), tr: 'Resme ve başlığa bak. Sence ne hakkında?', resim: O.resim, dogru: O.konu[0], sik: karistir(O.konu, r), tahmin: 1, kz: kazanim(u, 'oku.tahmin') });
    A.push({ tur: 'metin', O, kz: kazanim(u, 'oku.metin') });
    O.q.forEach((q, i) => A.push(soru(u, q, i ? 'oku.soru' : 'oku.ana', ek, r)));
    A.push(yansit(u, 'oku.yansit', Y('the text')));
    const h = karistir(u.k.filter(w => w.resim), r).slice(0, 2);
    h.forEach(w => A.push({ ...kelimeAdim(u, w, 'kelime', r), kz: kazanim(u, 'yaz.hazir') }));
    karistir(u.k.filter(w => dil.yazilir(w, g)), r).slice(0, 2).forEach(w => A.push({ ...kelimeAdim(u, w, 'harf', r), tur: g <= 2 ? 'harf' : 'yazk', kz: kazanim(u, 'yaz.kopya') }));
    const p = karistir(u.p, r);
    A.push(sirala(u, p[0].cevap, p[0].tr, r, 'yaz.sirala', p[0].resim), bosluk(u, p[1] || p[0], r, 'yaz.bosluk'));
    A.push({ tur: 'kendin', yaz: u.yaz, serbest: g >= 5, kz: kazanim(u, 'yaz.kendin') });
    A.push({ tur: 'yansit', yazi: 1, cumle: Y('my writing'), kz: kazanim(u, 'yaz.yansit') });
  } else if (no === 5) {
    karistir(u.k, r).slice(0, 3).forEach(w => A.push({ ...kelimeAdim(u, w, 'icinden', r), kz: kazanim(u, 'kon.hazir') }));
    u.kon.forEach(c => A.push({ tur: 'konsec', c, sik: karistir([c.cevap, c.yanlis], r), kz: kazanim(u, 'kon.sec', c.kz) }, { tur: 'tekrarla', en: c.cevap, tr: c.tr, resim: c.resim, kz: kazanim(u, 'kon.tekrar', c.kz) }));
    const en = u.kon.map(c => c.cevap).filter(x => { const n = kelimeler(x).length; return n > 2 && n < 9 && !/[.!?] /.test(x); })[0] || u.p[0].cevap;
    A.push(sirala(u, en, (u.kon.find(c => c.cevap === en) || {}).tr || '', r, 'kon.sirala'));
    A.push({ tur: 'konus', kon: u.kon, kz: [...new Set(u.kon.flatMap(c => kazanim(u, 'kon.konus', c.kz)))] });
    A.push({ tur: 'anlat', anl: u.anl, resim: u.resim, kz: [...new Set(u.anl.flatMap(a => kazanim(u, 'kon.anlat', a.kz)))] });
    A.push(yansit(u, 'kon.yansit', Y('speaking')));
    A.push({ tur: 'gorev', metin: u.gor, kz: [] });
  } else return olcmeKur(u, r);
  if (dil.ekAdim) A.push(...dil.ekAdim(u, no, r));
  return A;
}

// Ünite sonu ölçme: derste görülmemiş dinleme ve okuma metinleriyle en az 10 soru
export function olcmeKur(u, r = Math.random) {
  const g = u.sinif, k = karistir(u.k, r), p = karistir(u.p, r), A = [];
  k.slice(0, 2).forEach(w => A.push(kelimeAdim(u, w, 'sec', r)));
  k.slice(2, 4).forEach(w => A.push(kelimeAdim(u, w, g >= 5 && w.tanim ? 'tanim' : 'kelime', r)));
  A.push(bosluk(u, p[0], r), bosluk(u, p[1], r), sirala(u, (p[2] || p[0]).cevap, (p[2] || p[0]).tr, r, 'sirala', (p[2] || p[0]).resim));
  if (dil.ekAdim) A.push(...dil.ekAdim(u, 6, r));
  u.tL.forEach(q => A.push({ ...soru(u, q, 'din.soru', {}, r), duy: q.metin }));
  u.tR.forEach(q => A.push({ ...soru(u, q, 'oku.soru', {}, r), oku: q.metin }));
  return A.map(a => ({ ...a, olcme: 1 }));
}

// Günlük 10: önce vakti gelen kelimeler, sonra son öğrenilenler; aynı kelime iki kez gelmez, türler karışır
export function gunlukKur(uniteler, kayit, bugun, r = Math.random, n = 10) {
  const bul = a => { const i = a.indexOf(':'), u = uniteler.find(x => x.id === a.slice(0, i)), w = u && u.k.find(x => x.en === a.slice(i + 1)); return w && { u, w }; };
  const gelen = vaktiGelen(kayit, bugun), diger = karistir(Object.keys(kayit.kart).filter(a => !gelen.includes(a)), r), L = [...gelen, ...diger].map(bul).filter(Boolean);
  if (L.length < n && dil.az) L.push(...dil.az(uniteler, kayit, L.length));
  else if (L.length < n) { const b = Math.max(0, uniteler.findIndex(x => !kayit.bit[x.id + '.1'])); for (const u of [...uniteler.slice(b), ...uniteler.slice(0, b)]) for (const w of u.k) if (L.length < n && !L.some(o => o.w.en === w.en)) L.push({ u, w }); }
  const tekil = [], gor = new Set(); for (const o of L) if (!gor.has(o.w.en) && tekil.length < n) { gor.add(o.w.en); tekil.push(o); }
  if (dil.az) for (let i = 0, m = tekil.length; m && tekil.length < n; i++) tekil.push({ ...tekil[i % m], tekrar: 1 + Math.floor(i / m) });   // az kelime bilen çocuğa aynı kelime başka soru türüyle gelir
  return karistir(tekil, r).map(({ u, w, tekrar = 0 }, i) => dil.gunlukAdim ? dil.gunlukAdim(u, w, i, r, kelimeAdim, tekrar, kayit) : kelimeAdim(u, w, u.sinif >= 5 ? ['tanim', 'kelime', 'sec', 'yazk'][i % 4] : ['sec', 'kelime', 'sec', 'icinden'][i % 4], r));
}
// Oyun kelimeleri: önce çocuğun öğrendikleri, azsa sınıfın ilk ünitesi
export function oyunKelime(U, kayit, ek = []) {
  const L = [...ek, ...U].flatMap(u => u.k.filter(w => w.resim && kayit.kart[`${u.id}:${w.en}`])), H = L.length >= 8 ? L : [...L, ...U[0].k.filter(w => w.resim)], g = new Set();
  return H.filter(w => !g.has(w.resim) && !g.has(w.en) && g.add(w.resim) && g.add(w.en));
}
export const yildiz = (d, t) => { const o = t ? d / t : 1; return o >= .9 ? 3 : o >= .7 ? 2 : o >= .5 ? 1 : 0; };
