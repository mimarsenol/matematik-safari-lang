/* Safarix derslerinin ortak metin araçları (fen-motor.js ve turkce-motor.js kullanır): alan ayırma, kart adı, metin → HTML, tablo, grafik, karıştırma. */
export const bol = (s, a = '|') => s.split(a).map(x => x.trim());
export const kzL = s => bol(s, ',');
export const simgeAyir = s => { const m = s.match(/^(.*?)\s*((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}])+)$/u); return m && m[1] ? { ad: m[1].trim(), e: m[2] } : { ad: s.trim(), e: '' }; };
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const kisaAd = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, h => HARF[h]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
export const kartAdi = (u, w) => `${u.id}:${kisaAd(w.ad)}`;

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
// Tablo ve grafikten sonra:  // = yeni satır (dize, konuşma),  ~altı çizili~,  *kalın*
export const zengin = s => kac(s).replace(/\[\[(~?)(.+?)\]\]/g, (_, g, x) => g ? grafik(x) : tablo(x)).replace(/ \/\/ /g, '<br>').replace(/~(.+?)~/g, '<u>$1</u>').replace(/\*(.+?)\*/g, '<b>$1</b>');
export const duz = s => s.replace(/\[\[.+?\]\]/g, ' ').replace(/ \/\/ /g, ' ').replace(/[*~]/g, '').replace(/\s+/g, ' ').trim();

// ---------- yardımcılar ----------
export const karistir = (a, r = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const sec1 = (a, r) => a[Math.floor(r() * a.length)];
export const sikSay = g => g <= 4 ? 3 : 4;
export const yildiz = (d, t) => { const o = t ? d / t : 1; return o >= .9 ? 3 : o >= .7 ? 2 : o >= .5 ? 1 : 0; };
/* Ünite ölçmesine soru seçer: önce her kazanımdan bir soru, sonra düzeyleri dengeleyerek n'e tamamlar; kolaydan zora dizer. */
export function soruSec(L, n, r = Math.random) {
  const H = karistir(L, r), sec = [], gor = new Set();
  for (const q of H) if (sec.length < n && q.kz.some(k => !gor.has(k))) { sec.push(q); q.kz.forEach(k => gor.add(k)); }
  for (const d of [3, 2, 1, 3, 2, 3, 2, 1, 3, 2, 1, 3]) { const q = H.find(x => x.duzey === d && !sec.includes(x)); if (q && sec.length < n) sec.push(q); }
  for (const q of H) if (sec.length < n && !sec.includes(q)) sec.push(q);
  return sec.sort((a, b) => a.duzey - b.duzey);
}
// Aralıklı tekrar: önce günü gelen kartlar, sonra yeniler; yalnız verilen üniteler → [{ u, w }]
export function kartSec(U, kart, bugun, r = Math.random, n = 10) {
  const H = U.flatMap(u => u.k.map(w => ({ u, w, k: kart[kartAdi(u, w)] }))), a = H.filter(x => x.k && x.k[1] <= bugun).sort((x, y) => x.k[0] - y.k[0] || x.k[1] - y.k[1]), b = H.filter(x => !x.k), c = karistir(H.filter(x => x.k && x.k[1] > bugun), r);
  return karistir([...a, ...b, ...c].slice(0, n), r);
}
