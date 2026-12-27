/* Almanca paketi: İngilizcenin motoruna (motor.js, beceri.js, ingilizce.js) Almancaya özgü parçaları takar.
   - Yönergeler, kazanım kodları (DE.<sınıf>.<ünite>.<beceri>), yazım denetimi (isimde büyük harf, ä ö ü ß)
   - Ek soru türleri: anlam, artikel (der/die/das), çoğul; cümle kurmada yüklemin yeri
   Kelime satırı: k der Hund|köpek|🐕|die Hunde   (dördüncü alan çoğul; "die Pizzas/die Pizzen" gibi ikisi de doğruysa ilki sorulur)
   Öğretim sırası (küçük adımlar, önceden öğretilen sözler): almanca-ogretim.js. Sıfırdan başlangıç: almanca-hazirlik.js.
   Kalıpta çekimli fiilin önüne * konur: cümle kurma sorusunun yanlış şıkları bu fiilin yeri bozularak üretilir. */
import { dilKur, kelimeler, karistir, celdirici } from './motor.js';
import { OGRETIM } from './almanca-ogretim.js';

export const YON = {
  'Listen. Now you say it!': 'Hör zu. Jetzt sprichst du!', 'Listen and look.': 'Hör zu und schau.', 'Listen and tap the picture.': 'Hör zu und tippe auf das Bild.',
  'What is it? Tap the word.': 'Was ist das? Tippe auf das Wort.', 'Read and choose the word.': 'Lies und wähle das Wort.', 'Listen and tap the word.': 'Hör zu und tippe auf das Wort.',
  'Which word do you hear?': 'Welches Wort hörst du?', 'Think in English. What is it?': 'Denk auf Deutsch. Was ist das?', 'Listen. Then say it.': 'Hör zu. Dann sprich nach.',
  'Complete the sentence.': 'Ergänze den Satz.', 'Make the sentence.': 'Bilde den Satz.', 'Write the word.': 'Schreib das Wort.', 'Listen and write the word.': 'Hör zu und schreib das Wort.',
  'Listen. Do not read yet.': 'Hör zu. Lies noch nicht.', 'Listen again and read.': 'Hör noch einmal zu und lies mit.', 'Read quickly. Then listen.': 'Lies schnell. Dann hör zu.',
  'Check your writing.': 'Prüfe deinen Text.', 'What do you think about {0}?': 'Wie war {0}?', 'the listening': 'das Hören', 'the text': 'der Text', 'speaking': 'das Sprechen', 'my writing': 'mein Text',
  'I can read my writing.': 'Ich kann meinen Text lesen.', 'I used a capital letter.': 'Nomen schreibe ich groß.', 'I put a full stop.': 'Am Ende steht ein Punkt.',
  'It is easy!': 'Das ist leicht!', 'It is good!': 'Das ist gut!', 'It is hard. I will try again.': 'Das ist schwer. Ich übe noch einmal.',
  'Write about you.': 'Schreib über dich.', 'Write here…': 'Schreib hier …', 'What do you say?': 'Was sagst du?', 'Your turn!': 'Du bist dran!', 'Tell the story. Speak!': 'Erzähl! Sprich laut.', 'Use your English!': 'Benutze dein Deutsch!',
  'Look at the picture. What is it about?': 'Schau das Bild an. Worum geht es?', 'Look at the picture and the title: “{0}”. What is it about?': 'Schau das Bild und den Titel an: „{0}“. Worum geht es?',
  'Which word is it?': 'Welches Wort ist das?', 'Which article is correct?': 'Welcher Artikel ist richtig?', 'What is the plural?': 'Wie heißt der Plural?'
};

// ---------- kazanımlar: TYMM Çoklu Yabancı Dil Eğitim Modeli, Almanca Öğretim Programı (2025)
const KZ = { duy: 'W2.1', sec: 'W2.1', kelime: 'W2.1', tanim: 'W2.1', anlam: 'W2.1', icinden: 'W2.1', harf: 'W2.1', sesav: 'P3.1', soyle: 'P3.1', kalip: 'G1.1', bosluk: 'G1.1', sirala: 'G1.1', artikel: 'G1.1 W2.1', cogul: 'G1.1 W2.1',
  'din.tahmin': 'H1.1', 'din.hikaye': 'H1.2', 'din.ana': 'H1.2', 'din.soru': 'H1.2', 'din.yansit': 'H1.2', 'oku.tahmin': 'L2.1', 'oku.metin': 'L2.3', 'oku.ana': 'L2.3', 'oku.soru': 'L2.3', 'oku.yansit': 'L2.3',
  'yaz.hazir': 'S4.1', 'yaz.kopya': 'S4.1', 'yaz.sirala': 'S4.1', 'yaz.bosluk': 'S4.1', 'yaz.kendin': 'S4.4', 'yaz.yansit': 'S4.4',
  'kon.hazir': 'SP3.1', 'kon.tekrar': 'SP3.3', 'kon.sec': 'SP3.3', 'kon.sirala': 'SP3.3', 'kon.konus': 'SP3.3', 'kon.anlat': 'SP3.4', 'kon.yansit': 'SP3.3' };
const kazanim = (u, tur) => !u.sinif ? [] : (KZ[tur] || '').split(' ').filter(Boolean).map(k => u.sinif <= 6 ? ({ 'S4.4': 'S4.1', 'SP3.4': 'SP3.3' })[k] || k : k).map(k => `DE.${u.id}.${k}`);   // 5 ve 6. sınıf programında S4.4 ve SP3.4 yoktur

// ---------- isimler, artikel, çoğul
export const isim = w => { const m = /^(der|die|das) (\S+)$/.exec(w.en); return m && { a: m[1], ad: m[2] }; };
const IKILI = ['der Laptop', 'die E-Mail'];   // iki artikeli de doğru olanlar sorulmaz
export const artikelli = u => u.k.filter(w => isim(w) && w.cogul[0] !== '=' && !IKILI.includes(w.en));   // "=" yalnız çoğul kullanılan isim (die Eltern)
export const cogullu = u => u.k.filter(w => isim(w) && w.cogul[0] && w.cogul[0] !== '=');
const uml = s => { const i = Math.max(s.toLowerCase().lastIndexOf('au'), ...['a', 'o', 'u'].map(h => { const j = s.toLowerCase().lastIndexOf(h); return h === 'u' && s[j - 1] && /[aeäAEÄ]/.test(s[j - 1]) ? -1 : j; })); if (i < 0 || /[äöü]/i.test(s)) return s; const h = s[i]; return s.slice(0, i) + ({ a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' })[h] + s.slice(i + 1); };
export function cogulSik(w, r) {
  const { ad } = isim(w), L = /e$/.test(ad) ? [ad, ad + 's', uml(ad), ad + 'r'] : /(er|el|en|chen)$/.test(ad) ? [ad, ad + 's', ad + 'e', uml(ad), ad + 'en'] : [ad, ad + 'e', ad + 'en', ad + 's', uml(ad) + 'e', uml(ad) + 'er'];
  return karistir([w.cogul[0], ...karistir([...new Set(L.map(x => 'die ' + x))].filter(x => !w.cogul.includes(x)), r).slice(0, 3)], r);
}
const artikelAdim = (u, w) => ({ tur: 'artikel', w, ad: isim(w).ad, sik: ['der', 'die', 'das'], dogru: isim(w).a, kart: `${u.id}:${w.en}`, kz: kazanim(u, 'artikel') });
const cogulAdim = (u, w, r) => ({ tur: 'cogul', w, sik: cogulSik(w, r), dogru: w.cogul[0], kart: `${u.id}:${w.en}`, kz: kazanim(u, 'cogul') });
// Artikel soruları 5. sınıfta aile ünitesinde (der Vater, die Mutter, das Baby), çoğul okul ünitesinde başlar; önce açıklama kartı gelir
export const artikelAcik = u => u.sinif > 5 || u.no >= 3, cogulAcik = u => u.sinif > 5 || u.no >= 4;
function ekAdim(u, no, r) {
  const m = { 8: [3, 0], 9: [0, 2], 6: [2, 1] }[no], n = m && [artikelAcik(u) ? m[0] : 0, cogulAcik(u) ? m[1] : 0]; if (!n) return [];
  return [...karistir(artikelli(u), r).slice(0, n[0]).map(w => artikelAdim(u, w)), ...karistir(cogullu(u), r).slice(0, n[1]).map(w => cogulAdim(u, w, r))];
}

// ---------- küçük adımlar: her turda 4–5 yeni kelime ya da 3 yeni kalıp; önce açıklama ve dinleme, sonra tanıma, en son yazma
export const KELIME_TUR = [1, 7, 8], SIRA = [1, 7, 8, 2, 9, 3, 4, 5, 6];   // 1–6 eski kayıtlarla aynı turlardır, 7–9 bölünen parçalardır
const ADLAR = { 1: 'Kelimeler 1', 7: 'Kelimeler 2', 8: 'Kelimeler 3', 2: 'Cümleler 1', 9: 'Cümleler 2', 3: 'Dinle', 4: 'Oku ve yaz', 5: 'Konuş', 6: 'Ünite ölçmesi' };
export const bolum = u => { const n = Math.ceil(u.k.length / 3), a = n, b = Math.ceil((u.k.length - n) / 2); return [u.k.slice(0, a), u.k.slice(a, a + b), u.k.slice(a + b)]; };
const soz = s => (s || '').split('|').filter(Boolean).map(x => { const i = x.lastIndexOf('='); return { en: x.slice(0, i).trim(), tr: x.slice(i + 1).trim(), resim: '' }; });
function unite(u) {
  const o = OGRETIM[u.id]; if (!o) return;
  u.sira = []; let not = [];   // [{ not: önce gösterilecek kartlar, p: kalıp }]
  for (const x of o.s.split(' ')) { const [n, L] = x.split(':'); if (+n) not.push(u.not[n - 1]); for (const i of L.split(',').filter(Boolean)) { u.sira.push({ not, p: u.p[i - 1] }); not = []; } }
  u.sonNot = not; u.soz = { D: soz(o.D), O: soz(o.O), T: soz(o.T) };
  if (o.oku) o.oku.split('|').forEach((x, i) => { u.k[i].oku = x; });
}
export const KART = {
  artikel: { ad: 'der, die, das: neden üç tane?', metin: 'Türkçede “anne” deriz, önüne bir şey koymayız. Almancada ise her ismin önünde küçük bir sözcük durur: *der*, *die* ya da *das*. Buna artikel denir. Hangi ismin hangisini aldığı çoğu zaman ezberdir. Bu yüzden kelimeyi artikeliyle, tek parça gibi öğren.', ornek: ['*der* Vater~baba', '*die* Mutter~anne', '*das* Baby~bebek'] },
  cogul: { ad: 'Birden çok olunca', metin: 'Türkçede sona -ler, -lar ekleriz: kitap, kitaplar. Almancada tek bir ek yoktur: kimi kelime *-e*, kimi *-er*, *-n* ya da *-s* alır. Bazen a, o, u harfi de ä, ö, ü olur. Kolay yanı şu: çoğulda artikel hep *die* olur.', ornek: ['der Stift → *die* Stift*e*~kalem → kalemler', 'das Buch → *die* B*ü*ch*er*~kitap → kitaplar', 'die Schere → *die* Schere*n*~makas → makaslar'] }
};
// Açıklama kartı yalnız konu ilk açıldığında ve her sınıfın ilk ünitesinde gelir
const ilkUnite = (u, sinif5) => u.sinif === 5 ? u.no === sinif5 : u.no === 1;
export const kartlar = (u, no) => no === 8 && ilkUnite(u, 3) ? [KART.artikel] : no === 9 && ilkUnite(u, 4) ? [KART.cogul] : [];
const bilgi = n => ({ tur: 'bilgi', ad: n.ad, metin: n.metin, ornek: n.ornek.map(x => { const [en, tr] = x.split('~'); return { en: en.trim(), tr: (tr || '').trim() }; }), kz: [] });
const beser = L => { const k = Math.ceil(L.length / 5), b = Math.ceil(L.length / Math.max(1, k)); return Array.from({ length: k }, (_, i) => L.slice(i * b, i * b + b)); };
// Metinden önce: içinde geçecek yeni sözler, ardından küçük bir yoklama
function onceSoz(u, L, m, r) {
  return beser(L).flatMap(b => [{ tur: 'bilgi', ad: '📘 Önce yeni sözler', metin: m, ornek: b.map(({ en, tr }) => ({ en, tr })), kz: [] },
    ...(b.length > 2 ? karistir(b, r).slice(0, 2).map(w => ({ tur: 'anlam', w, sik: karistir([w, ...karistir(b.filter(x => x !== w), r).slice(0, 2)], r), kz: kazanim(u, 'anlam') })) : [])]);
}
export const daralt = (u, k) => ({ ...u, k });
// Yeni kelime dizisi: 2–3 kelimelik parçalarla dinle → resmini bul → söyle; seçenekler yalnız o ana kadar görülenlerdir
export function yeniKelime(u, L, once, r, kelimeAdim) {
  const A = []; let g = once.slice();
  for (let i = 0; i < L.length;) {
    const kalan = L.length - i, b = L.slice(i, i + (kalan === 4 || kalan <= 2 ? 2 : 3)); i += b.length; g = [...g, ...b]; const v = daralt(u, g);
    b.forEach(w => A.push(kelimeAdim(v, w, 'duy', r)));
    if (g.length > 1) karistir(b, r).forEach(w => A.push(kelimeAdim(v, w, 'sec', r)));
    b.forEach(w => A.push(kelimeAdim(v, w, 'soyle', r)));
  }
  karistir(L, r).forEach(w => A.push(kelimeAdim(daralt(u, g), w, 'kelime', r)));
  karistir(once, r).slice(0, 3).forEach((w, i) => A.push(kelimeAdim(daralt(u, g), w, i % 2 ? 'anlam' : 'sec', r)));   // önceki adımdan hatırlama
  return A;
}
function ders(u, no, r, { kelimeAdim, bosluk, sirala, kur }) {
  if (!u.sira) return null;
  const b = KELIME_TUR.indexOf(no), B = bolum(u);
  if (b >= 0) {
    const A = yeniKelime(u, B[b], B.slice(0, b).flat(), r, kelimeAdim);
    if (no === 8) {
      A.push({ tur: 'bilgi', ad: '👂 Kulağını eğit', metin: 'Bu kelimeler birbirine benzer. Dokun, dinle, farkı duymaya çalış.', ornek: u.ses.flatMap(c => c.map(x => ({ en: x.w, tr: '', resim: x.r }))), kz: [] });
      u.ses.forEach(c => A.push({ tur: 'sesav', d: c[Math.floor(r() * c.length)], sik: c, kz: kazanim(u, 'sesav') }));
      A.push(...kartlar(u, 8).map(bilgi), ...ekAdim(u, 8, r));
    }
    return A;
  }
  if (no === 2 || no === 9) {
    const L = no === 2 ? u.sira.slice(0, 3) : u.sira.slice(3), A = [];
    for (const x of L) A.push(...x.not.map(bilgi), { tur: 'kalip', p: x.p, kz: kazanim(u, 'kalip') }, bosluk(u, x.p, r));
    if (no === 9) A.push(...u.sonNot.map(bilgi));
    const kisa = L.map(x => x.p).sort((a, c) => kelimeler(a.cevap).length - kelimeler(c.cevap).length);
    kisa.slice(0, no === 2 ? 1 : 2).forEach(p => A.push(sirala(u, p.cevap, p.tr, r, 'sirala', p.resim)));
    if (no === 9) A.push(...karistir(u.sira.slice(0, 3), r).slice(0, 2).map(x => bosluk(u, x.p, r)));
    karistir(u.k, r).slice(0, 3).forEach((w, i) => A.push(kelimeAdim(u, w, i % 2 ? 'anlam' : 'kelime', r)));
    if (no === 9) A.push(...kartlar(u, 9).map(bilgi), ...ekAdim(u, 9, r));
    return A;
  }
  const A = kur();
  if (no === 3) return [...onceSoz(u, u.soz.D, 'Birazdan bir konuşma dinleyeceksin. İçinde bu sözler geçecek. Dokun, dinle.', r), ...A];
  if (no === 4) {
    const kolay = u.sinif === 5 && u.no <= 3; let n = 0;   // ilk üç ünitede yazma: harfleri sırala, kelime seç; klavyeyle yazma sonra gelir
    return [...onceSoz(u, u.soz.O, 'Birazdan bir metin okuyacaksın. İçinde bu sözler geçecek. Dokun, dinle.', r), ...A.map(a => a.tur === 'yazk' && u.sinif === 5 && (kolay || !n++) && a.w.en.length <= 12 ? { ...a, tur: 'harf' } : a.tur === 'yazk' && kolay ? { ...kelimeAdim(u, a.w, 'kelime', r), kz: a.kz } : a.tur === 'kendin' && kolay ? { ...a, serbest: false } : a)];
  }
  if (no === 5) {   // önce soruyu ve cevabı Türkçesiyle dinle ve söyle, sonra cevabı kendin seç
    const S = A.filter(a => a.tur === 'konsec'), i = A.findIndex(a => a.tur === 'konsec'), G = A.filter(a => a.tur !== 'konsec' && a.tur !== 'tekrarla');
    G.splice(i, 0, ...u.kon.map(c => ({ tur: 'kalip', p: { soru: c.soz, cevap: c.cevap, tr: c.tr, resim: c.resim }, kz: kazanim(u, 'kon.tekrar') })), ...karistir(S, r));
    return G;
  }
  if (no === 6) return A.map(a => { const m = a.duy || a.oku, L = m ? u.soz.T.filter(t => t.en.toLowerCase().replace(/^(der|die|das|ein|eine|er|sie|wir|ich|man) /, '').split(/[^a-zäöüß0-9]+/).filter(k => k.length > 2).every(k => new RegExp(`(^|[^a-zäöüß])${k}([^a-zäöüß]|$)`).test(m.toLowerCase()))) : []; return L.length ? { ...a, soz: L } : a; });
  return null;
}

// ---------- alıştırma ve günlük görev: ünite 6 küçük adımda açılır, sorular yalnız öğretilenden gelir
// 0–2: kelimeler, 3–4: cümleler, 5: metinler ve konuşma, 6: ünite bitti. Kayıtta ünite.0 = biten cümle/metin adımı sayısı,
// (ünite no + 50).0 = alıştırmayla biten kelime adımı sayısı. Kelime kartından çıkarılmaz: yanlış bilinen kelimenin de kartı olur
export const ADIM = 6;
const kelimeAnahtar = u => `${u.sinif}.${u.no + 50}.0`;
export function asama(u, k, eskiYildiz) {
  const b = n => k.bit[`${u.id}.${n}`] !== undefined, z = k.bit[u.id + '.0'];
  if (z === 3 || b(6) || b(3) && b(4) || eskiYildiz && z === undefined) return ADIM;   // küçük adımlardan önce yıldız almış ünite bitmiş sayılır
  if (z === 2 || b(9)) return 5;
  if (z === 1 || b(2)) return 4;
  const n = k.bit[kelimeAnahtar(u)] || 0, i = KELIME_TUR.findIndex((t, j) => j >= n && !b(t));
  return i < 0 ? 3 : i;
}
export function adimBitir(u, k, s, bugun) {
  if (s < 3) bolum(u)[s].forEach(w => { const a = `${u.id}:${w.en}`; if (!k.kart[a]) k.kart[a] = [1, bugun + 1, bugun]; });
  const a = s < 3 ? kelimeAnahtar(u) : u.id + '.0'; k.bit[a] = Math.max(k.bit[a] || 0, s < 3 ? s + 1 : s - 2);
}
export function gorunen(u, s) {
  if (s >= ADIM) return u; const B = bolum(u);
  return { ...u, k: B.slice(0, Math.min(3, s + 1)).flat(), p: s < 3 ? [] : u.sira.slice(0, s === 3 ? 3 : 6).map(x => x.p), ses: s >= 2 ? u.ses : [], adim: s };
}

// ---------- yazım
const duz = s => s.trim().replace(/\s+/g, ' ').replace(/[.!?]$/, '');
const kat = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
export function yaziDogru(v, hedef) {
  const a = duz(v), b = duz(hedef); if (a === b) return true;
  if (a.toLowerCase() === b.toLowerCase()) return /^(der|die|das) /.test(b) ? 'Büyük harfe dikkat: isim büyük, artikel küçük harfle başlar.' : 'Büyük ve küçük harfe dikkat et.';
  if (kat(a) === kat(b)) return 'Harflere dikkat: ä, ö, ü ve ß tuşlarını kullan.';
  if (b.replace(/^(der|die|das) /, '') === a) return 'Artikelini de yaz: der, die ya da das.';
  return '';
}
// Serbest yazıda küçük harfle başlamış ders ismi var mı? Fiil ya da sıfat olarak da geçen sözcüklere bakılmaz
let ISIM = null; const FIIL = ['essen', 'morgen', 'arm', 'reise', 'frage', 'spiel', 'plan', 'laden', 'gericht', 'braten', 'kochen', 'regeln', 'freundlich'];
const yaziEk = v => {
  ISIM = ISIM || new Set((globalThis.ING ? globalThis.ING.U : []).flatMap(u => u.k.map(isim).filter(Boolean).map(x => x.ad.toLowerCase())).filter(x => !FIIL.includes(x)));
  const k = v.split(/[^\p{L}-]+/u).find(x => x && x === x.toLowerCase() && ISIM.has(x));
  return [!k, k ? `İsimler büyük harfle başlar: ${k} → ${k[0].toUpperCase() + k.slice(1)}` : 'İsimler büyük harfle yazılmış'];
};

dilKur({
  kod: 'de', ad: 'Almanca', ini: 'Almancasını', e: 'Almancaya', yon: YON, cogul: true,
  sade: s => s.toLowerCase().replace(/[^a-zäöüß0-9' ]/g, ''), yaziDogru, yaziEk, kazanim, ekAdim, tanimYok: 'anlam',
  yazilir: w => w.en.length <= 16 && w.en.split(' ').length <= 2, tus: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  programAdi: () => 'Çoklu Yabancı Dil Eğitim Modeli, Almanca (Maarif Modeli, 2025)',
  acik: true, sira: SIRA, adlar: ADLAR, ders, unite, olcmeTr: 5,
  // Yazma ve artikel yalnız iyice öğrenilmiş kartta sorulur; şıklar çocuğun tanıdığı kelimelerdir
  gunlukAdim(u, w, i, r, kelimeAdim, tekrar, kayit) {
    const d = (kayit.kart[`${u.id}:${w.en}`] || [0])[0], T = d < 3 || u.sinif === 0 ? ['kelime', 'sec', 'anlam'] : ['anlam', 'kelime', 'sec', 'yazk', 'artikel'], t = T[(w.en.length + tekrar) % T.length];
    if (t === 'artikel' && artikelli(u).includes(w) && artikelAcik(u)) return artikelAdim(u, w);
    const B = u.k.filter(x => x === w || kayit.kart[`${u.id}:${x.en}`]);
    return kelimeAdim(B.length > 3 ? daralt(u, B) : u, w, t === 'artikel' ? 'kelime' : t, r);
  },
  // 10 kelime bilmeyen çocuk: bildikleri yeter; hiç bilmiyorsa sınıfın ilk ünitesinin ilk 5 kelimesi
  az(U, kayit, n) { if (n >= 4) return []; const L = U.filter(u => u.sinif), u = L.find(x => kayit.bit[x.id + '.1'] === undefined) || L[0]; return bolum(u)[0].map(w => ({ u, w })); }
});

// ---------- cümle kurma: düz cümlede çekimli fiil ikinci ögedir; yanlış şıklarda fiil kesin yanlış yerdedir
const KUCUK = /^(Ich|Du|Er|Sie|Es|Wir|Ihr|Man|Mein|Meine|Dein|Deine|Unser|Unsere|Der|Die|Das|Ein|Eine|Am|Im|Um|In|Auf|Aus|Nach|Zu|Mit|Bei|Vor|Für|Dort|Hier|Heute|Zuerst|Dann|Danach|Mir|Jeden|Viele|Alle|Meistens|Beim|Zum)$/;
const kucult = s => KUCUK.test(s) ? s[0].toLowerCase() + s.slice(1) : s, buyut = s => s[0].toUpperCase() + s.slice(1);
const AD = /^(Elif|Paul|Lena|Mia|Kaya|Schneider)$/;   // ad başa gelirse seslenme gibi okunur (“Paul, das ist …”)
export const cumleUygun = p => p.fiil >= 1 && !/[.!?] |, aber /.test(p.cevap) && kelimeler(p.cevap).length - (/,$/.test(p.cevap.split(' ')[0]) ? 1 : 0) >= 4 && kelimeler(p.cevap).length <= 10;
export function cumleSik(p) {
  const son = (p.cevap.match(/[.!?]$/) || [''])[0], T = kelimeler(p.cevap), on = /,$/.test(T[0]) ? T.shift() : '', v = p.fiil - (on ? 1 : 0), G = T.filter((_, i) => i !== v), Y = [];
  const kur = L => { const x = L.map((s, i) => i ? s : kucult(s)); return on ? `${on} ${x.join(' ')}${son}` : buyut(x.join(' ')) + son; };
  const alt = L => { const x = L.slice(); const i = x.indexOf(T[0]); if (i > 0 && !(T[0] === 'Sie' && /en$/.test(T[v]))) x[i] = kucult(x[i]); return x; };
  for (let i = v + 1; i < T.length; i++) Y.push(kur([...G.slice(0, i), T[v], ...G.slice(i)]));
  if (v === 1 && !AD.test(T[T.length - 1])) Y.push(kur(alt([T[T.length - 1], ...T.slice(0, -1)])));   // başta iki öge: “Fußball ich spiele gern.”
  if (v > 1) Y.push(kur([T[0], T[v], ...G.slice(1)]));                                                // fiil baştaki ögenin içinde: “Am haben Montag wir Mathe.”
  return [...new Set(Y)].filter(x => x !== p.cevap);
}

const KURAL = [[/(ung|heit|keit|schaft|tion|tät)$/, 'die', '-ung, -heit, -keit, -schaft, -tion, -tät ile bitenler die alır.'], [/in$/, 'die', 'Meslekte -in eki kadını gösterir: die.'], [/(chen|lein)$/, 'das', '-chen ve -lein küçültme ekidir: das.'], [/(tag|woch|abend|morgen|mittag)$/i, 'der', 'Günler ve gün bölümleri der alır (die Nacht hariç).']];
const ipucu = w => { const { a, ad } = isim(w), k = KURAL.find(k => k[0].test(ad) && k[1] === a); return k ? k[2] : 'Kelimeyi artikeliyle birlikte ezberle: resme bak, sesli söyle.'; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const PAKET = {
  BOLGE: [
    { name: 'Hallo Ormanı', grade: '3–5', emoji: '🌳', sub: 'Tanışma, ülkeler, aile', bg: '#dff3d6' },
    { name: 'Okul Köyü', grade: '3–5', emoji: '🏡', sub: 'Okul, ders programı, spor', bg: '#fdf1dc' },
    { name: 'Günlük Yaşam Dağı', grade: '6', emoji: '🏔️', sub: 'Hobiler, günüm, mevsimler', bg: '#e4ecf8' },
    { name: 'Şehir Kıyısı', grade: '6', emoji: '🌊', sub: 'Evim, çevrem, hayvanlar', bg: '#d9f1f6' },
    { name: 'Dostluk Adası', grade: '7', emoji: '🏝️', sub: 'Arkadaşlık, yemek, hafta sonu', bg: '#e2f5ea' },
    { name: 'Yolculuk Koyu', grade: '7', emoji: '🌅', sub: 'Vücudumuz, ev kuralları, gezi', bg: '#fbe8cf' },
    { name: 'Almanca Zirvesi', grade: '8', emoji: '🌋', sub: 'Okul kuralları, bayramlar, mutfak', bg: '#f6e1e6' },
    { name: 'Gelecek Kampı', grade: '8', emoji: '🏕️', sub: 'Medya, şehir ve doğa, meslekler', bg: '#e8f0e0' }
  ],
  sesYok: 'Bu cihazda Almanca ses yok. Almanca sözler ekranda yazıyla gösterilir. Ses için cihazının ayarlarından Almanca konuşma sesini ekleyebilirsin.',
  yenilik: [{ id: 'alm-sifirdan', t: Date.UTC(2026, 11, 27, 18), e: '🐣', b: 'Almancaya sıfırdan başla', m: 'Hiç Almanca bilmeyenler için 12 küçük adım: selamlar, sesler, sayılar ve renkler, Türkçe okunuşlarıyla. Üniteler de daha yavaş: her adımda 4–5 yeni kelime.' },
    { id: 'alm-acildi', t: Date.UTC(2026, 11, 27), e: '🐺', b: 'Almanca dersi açıldı', m: '5–8. sınıf için 24 ünite: dinle, oku, yaz ve konuş. Artikeller, çoğullar ve ä ö ü ß tuşları da burada. Oyunlar, bahçe ve Koç Bilge seninle.' }],
  asama, adimBitir, gorunen, ADIM, kartlar, SIRA,
  bolum,
  duzey: (u, d) => {
    const s = u.adim, art = artikelAcik(u) && artikelli(u).length > 2, cog = cogulAcik(u) && cogullu(u).length > 2, a = art ? ['artikel'] : ['anlam'], c = cog ? ['cogul'] : ['bosluk'];
    if (s < 3) return d === 1 ? ['duyResim', 'duyResim', 'resimKelime', 'resimKelime', 'anlam'] : ['anlam', 'resimKelime', 'duyKelime', ...(s === 2 ? ['sesAyirt', ...a] : [])];
    if (s < 5) return d === 1 ? ['resimKelime', 'anlam', 'bosluk', 'bosluk'] : d === 2 ? ['bosluk', 'bosluk', ...a, 'anlam'] : ['bosluk', ...(u.p.some(cumleUygun) ? ['cumle', 'cumle'] : ['bosluk']), ...(s === 4 ? c : ['anlam'])];
    return d === 1 ? ['duyResim', 'duyResim', 'resimKelime', 'resimKelime', 'anlam', ...a, ...(u.ses.length ? ['sesAyirt'] : [])] : d === 2 ? ['bosluk', 'bosluk', 'anlam', 'cevapSec', ...a, ...c] : ['cumle', 'cumle', 'dinle', 'oku', 'bosluk', ...c];
  },
  cumle(u, { aciklama, secenek, buyukR, duyD }) {
    const L = u.p.filter(cumleUygun), p = L[Math.floor(Math.random() * L.length)];
    return { q: esc(p.tr), long: true, vis: buyukR(p.resim), sub: 'Hangi cümle doğru sırada?', choices: secenek(karistir([p.cevap, ...karistir(cumleSik(p)).slice(0, 3)]), p.cevap), hint: `Dinle: ${duyD(p.cevap)}`, exp: aciklama(p.cevap, p.tr, u) };
  },
  TUR: ({ aciklama, secenek, buyukR, en }) => {
    const sec = L => L[Math.floor(Math.random() * L.length)], bul = (L, w) => L.includes(w) ? w : sec(L);
    return {
      anlam(u, w) { return { q: esc(w.tr), sub: 'Almancası hangisi?', choices: secenek(karistir([w, ...celdirici(u, w, 3, undefined, 'en')]).map(x => x.en), w.en), hint: `Türkçesi: <b>${esc(w.tr)}</b><br>${buyukR(w.resim)}`, exp: aciklama(w.en, w.tr, u, w) }; },
      artikel(u, w0) { const w = bul(artikelli(u), w0), i = isim(w); return { q: `___ ${en(i.ad)}`, vis: buyukR(w.resim), sub: 'Doğru artikel hangisi?', choices: secenek(['der', 'die', 'das'], i.a), hint: `Türkçesi: <b>${esc(w.tr)}</b>. ${ipucu(w)}`, exp: aciklama(w.en, w.tr, u, w) }; },
      cogul(u, w0) { const w = bul(cogullu(u), w0); return { q: `${en(w.en)} → ?`, vis: `${buyukR(w.resim)}`, sub: 'Çoğulu hangisi?', choices: secenek(cogulSik(w), w.cogul[0]), hint: `Türkçesi: <b>${esc(w.tr)}</b>. Çoğulda artikel hep die olur.`, exp: aciklama(w.cogul[0], `${w.tr} (çoğul)`, u) }; }
    };
  }
};
