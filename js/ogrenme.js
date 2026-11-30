'use strict';
/* Öğrenme kuralları (saf fonksiyonlar; tarayıcıda window.Ogrenme, Node testlerinde module.exports).
   - Yardımlı / yardımsız doğru ayrımı: cevap gösterildikten ya da ipucundan sonra gelen doğru "yardımlı"dır.
   - Aralıklı tekrar: yardımsız doğru, yeni bir günse kutuyu bir basamak ilerletir → 1, 3, 7, 14, 30 gün sonra tekrar.
     Yardımlı doğru ertesi güne, yanlış aynı güne (bugün) tekrar koyar. Hız aralığı etkilemez (hız yalnızca isteğe bağlı Hız Turu'nda ölçülür).
   - Beceri durumları: usta (3 farklı günde yardımsız) · yardimsiz (yardımsız yapabiliyor) · tekrar (tekrar öneriliyor) · ogreniyor · yeni.
   - Zebra ilk görevi için soru üretimi: eşit gruplar (sıra × sıradaki yem) ve tipik "toplama" yanılgısının yakalanması. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Ogrenme = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const ARALIK = [0, 1, 3, 7, 14, 30];      // kutu → kaç gün sonra tekrar
  const USTA_GUN = 3;                        // ustalık: bu kadar farklı günde yardımsız doğru

  // Eski kayıtlarda (yardım ayrımı yokken) hızlı-doğru günleri (f.d) zaten yardımsızdı: geriye uyum için devralınır
  const gunler = f => Array.isArray(f.ud) ? f.ud : Array.isArray(f.d) ? f.d : [];
  // Bir cevabı olgu kaydına işler. f: olgu kaydı (yerinde güncellenir), gun: 'YYYY-M-D', dn: gün numarası
  function isle(f, { dogru, yardimli, gun, dn }) {
    f.ud = gunler(f).slice();                         // yardımsız doğru yapılan günler (eski kayıtta hızlı-doğru günleri devralınır)
    f.ya = f.ya || 0;                                 // yardımlı doğru sayısı
    if (typeof f.b !== 'number') f.b = 0;
    if (dogru && !yardimli) {
      if (!f.ud.includes(gun)) { f.ud.push(gun); f.ud = f.ud.slice(-8); f.b = Math.min(ARALIK.length - 1, f.b + 1); }
      f.due = dn + ARALIK[Math.max(1, f.b)];
      f.sy = gun;                                     // son yardımsız doğru
    } else if (dogru) { f.ya++; f.due = dn + 1; }
    else { f.b = 0; f.due = dn; }
    return f;
  }
  function durum(f, dn) {
    if (!f || !f.n) return 'yeni';
    const ud = gunler(f).length;
    if (ud >= USTA_GUN && (f.h || 0) < 2) return (f.due || 0) <= dn ? 'tekrar' : 'usta';
    if ((f.due || 0) <= dn && (f.h || 0) >= 1) return 'tekrar';
    if (ud >= 1 && (f.h || 0) < 2) return (f.due || 0) <= dn ? 'tekrar' : 'yardimsiz';
    return (f.due || 0) <= dn ? 'tekrar' : 'ogreniyor';
  }
  const ETIKET = { usta: '🏅 Ustalaştı', yardimsiz: '✅ Yardımsız yapabiliyor', tekrar: '🔁 Tekrar öneriliyor', ogreniyor: '🌱 Öğreniyor', yeni: '⚪ Henüz yok' };

  // Bugünkü tekrar: vakti gelenlerden en çok ihtiyaç duyulanlar (zorlanılan, sonra en eski vadeli), en çok n tane
  function bugunku(liste, dn, n = 8) {
    return liste.filter(x => x.f && x.f.n && (x.f.due || 0) <= dn)
      .sort((a, b) => ((b.f.h || 0) - (a.f.h || 0)) || ((a.f.due || 0) - (b.f.due || 0)))
      .slice(0, n);
  }

  // Zebra görevi soruları. Yanıt seçeneklerine tipik yanılgı (a + b) bilerek konur.
  function secenekler(a, b, rnd = Math.random) {
    const dogru = a * b, set = new Set([dogru, a + b]);
    const aday = [dogru + a, dogru - b, dogru + b, dogru - a, dogru + 1, dogru + 2].filter(x => x > 0);
    while (set.size < 4 && aday.length) set.add(aday.splice(Math.floor(rnd() * aday.length), 1)[0]);
    const s = [...set];
    for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
    return s;
  }
  function yanilgi(a, b, cevap) {
    if (cevap === a * b) return null;
    if (cevap === a + b) return 'topladi';
    return 'baska';
  }
  // İlk görev: 4 × 3 (yerleştirme), sonra yeni sayılarla yardımlı bir soru, sonra yardımsız bir soru
  function zebraPlani(rnd = Math.random) {
    const yeni = [[3, 5], [5, 2], [2, 6], [3, 4]], yalin = [[5, 2], [2, 4], [3, 3], [4, 2]];
    const i = Math.floor(rnd() * yeni.length);
    let j = Math.floor(rnd() * yalin.length); if (yalin[j][0] === yeni[i][0] && yalin[j][1] === yeni[i][1]) j = (j + 1) % yalin.length;
    return { model: [4, 3], tekrar: yeni[i], yalin: yalin[j] };
  }
  return { ARALIK, USTA_GUN, isle, durum, ETIKET, bugunku, secenekler, yanilgi, zebraPlani };
});
