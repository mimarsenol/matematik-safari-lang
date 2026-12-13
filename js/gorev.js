'use strict';
/* Bugünkü Safari kuralları (saf fonksiyonlar; tarayıcıda window.Gorev, Node testlerinde module.exports).
   - Görev seçimi: önce yarım kalmış görev, sonra bugün bitmiş görev (tamam), sonra vakti gelmiş tekrar, sonra sıradaki açık beceri.
   - Sabit uzunluk: yanlıştan sonraki benzer soru sıradaki puanlanan yuvayı kullanır; son soruda tekrar kuyruğuna gider.
   - İşaret hatası: yalnızca sıfırdan farklı, mutlak değeri doğru, işareti ters yanıt.
   - Ölçüm oranları: pay ve payda ayrı döner (hedef değil, gerçekleşen değer). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Gorev = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const UZUNLUK = 10;           // günlük görevde puanlanan soru sayısı (standart tur ile aynı)
  const KONTROL = [1, 7];       // gecikmeli kontrol: ertesi gün ve 7. gün (yapılandırılabilir)

  // Gün numarası (yerel takvim): 'YYYY-M-D' → gün
  const gunNo = s => { const [y, m, d] = String(s).split('-').map(Number); return Math.round(new Date(y, (m || 1) - 1, d || 1).getTime() / 864e5); };

  /* Görev seçimi.
     konular: [{ id, sira, yildiz, zayif (zorlanma sayısı, 0 = yok), kontrolVade (gün no ya da null) }] — yalnız seçili sınıfın konuları
     g: bu sınıfın kayıtlı görevi (ya da null), bugun: 'YYYY-M-D' */
  function sec(konular, g, bugun) {
    const dn = gunNo(bugun);
    if (g && !g.bitti && g.tid) return { tur: 'devam', id: g.tid };
    if (g && g.bitti && g.d === bugun) return { tur: 'tamam', id: g.tid };
    const L = konular.slice().sort((a, b) => a.sira - b.sira);
    const vadeli = L.filter(k => k.kontrolVade != null && k.kontrolVade <= dn);
    const zayif = L.filter(k => k.zayif > 0).sort((a, b) => b.zayif - a.zayif || a.sira - b.sira);
    if (zayif.length) return { tur: 'tekrar', id: zayif[0].id, neden: 'zayif' };
    if (vadeli.length) return { tur: 'tekrar', id: vadeli[0].id, neden: 'kontrol' };
    const yeni = L.find(k => !(k.yildiz >= 1));
    if (yeni) return { tur: 'yeni', id: yeni.id };
    const eksik = L.filter(k => k.yildiz < 3).sort((a, b) => a.yildiz - b.yildiz || a.sira - b.sira)[0];
    if (eksik) return { tur: 'pekistir', id: eksik.id };
    return L.length ? { tur: 'pekistir', id: L[0].id } : null;
  }

  // Yanlış sonrası pekiştirme: sıradaki puanlanan yuva varsa orada benzer soru, yoksa tekrar kuyruğu. Toplam asla büyümez.
  const pekistirme = (n, toplam) => (n + 1 < toplam ? 'yuva' : 'kuyruk');

  // İşaret hatası mı? (boş/geçersiz giriş ve sıfır hariç)
  function isaretHatasi(dogru, giris) {
    if (typeof dogru !== 'number' || typeof giris !== 'number' || !isFinite(dogru) || !isFinite(giris)) return false;
    if (dogru === 0 || giris === 0) return false;
    return Math.abs(giris + dogru) < 1e-9;
  }
  // Yanıt türü (tanı değil, yalnızca hangi ipucunun gösterileceği)
  function yanitTuru(dogru, giris) {
    if (giris == null || typeof giris !== 'number' || !isFinite(giris)) return 'gecersiz';
    if (Math.abs(giris - dogru) < 1e-9) return 'dogru';
    if (isaretHatasi(dogru, giris)) return 'isaret';
    return 'buyukluk';
  }

  // Bir soru sonucu: bagimsiz = ilk denemede, ipucusuz, çözüm gösterilmeden doğru
  function sonuc({ dogru, deneme, ipucu }) {
    if (dogru && deneme === 0 && !ipucu) return 'bagimsiz';
    if (dogru) return 'destekli';
    return 'yanlis';
  }

  // Gecikmeli kontrol planı: ertesi gün, sonra 7. gün. Kaçırılan gün cezalandırılmaz (vade geçmiş kontrol bekler).
  function kontrolPlanla(dn, asama = 0) { return asama < KONTROL.length ? { vade: dn + KONTROL[asama], asama } : null; }

  /* Ölçüm oranları. olaylar: [{ e, t, g?, v? }] (tek cihaz/profil; sunucuda profil başına birleştirilir)
     Profil = olay listesinin sahibi; burada tek profil için 0/1 değerleri döner, toplama sunucu ya da test tarafında yapılır. */
  function oranlar(profiller, simdi = Date.now()) {
    const r = { baslama: [0, 0], tamamlama: [0, 0], gecikmeli: [0, 0], kontrolDonus: [0, 0], gun7: [0, 0] };
    for (const ev of profiller) {
      const gor = ev.filter(o => o.e === 'gorev_kart_gor'), bas = ev.filter(o => o.e === 'gorev_basla'), bit = ev.filter(o => o.e === 'gorev_bitti');
      const ilkKart = gor.find(o => o.v === 1);
      if (ilkKart) { r.baslama[1]++; if (bas.some(o => o.t >= ilkKart.t)) r.baslama[0]++; }
      const basG = new Set(bas.map(o => o.g).filter(Boolean)), bitG = new Set(bit.map(o => o.g).filter(g => basG.has(g)));
      r.tamamlama[0] += bitG.size; r.tamamlama[1] += basG.size;
      const plan = ev.filter(o => o.e === 'kontrol_planla').length, k = ev.filter(o => o.e === 'gecikmeli_kontrol');
      r.gecikmeli[0] += k.filter(o => o.v === 1).length; r.gecikmeli[1] += k.length;
      r.kontrolDonus[0] += k.length; r.kontrolDonus[1] += plan;
      const ilk = bas.length ? Math.min(...bas.map(o => o.t)) : null;
      if (ilk != null) {
        const d0 = new Date(ilk); d0.setHours(0, 0, 0, 0);
        const d7 = new Date(d0); d7.setDate(d7.getDate() + 7); const d8 = new Date(d7); d8.setDate(d8.getDate() + 1);
        if (simdi >= d8.getTime()) { r.gun7[1]++; if (ev.some(o => o.e === 'soru_cozdu' && o.t >= d7.getTime() && o.t < d8.getTime())) r.gun7[0]++; }
      }
    }
    return r;
  }
  return { UZUNLUK, KONTROL, gunNo, sec, pekistirme, isaretHatasi, yanitTuru, sonuc, kontrolPlanla, oranlar };
});
