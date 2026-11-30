'use strict';
/* Pilot ölçümü — kişisel veri yok: çocuk adı, e-posta, kullanıcı adı ya da serbest metin toplanmaz.
   Yalnızca sabit bir olay adı, isteğe bağlı bir sayı (ör. milisaniye, ipucu sayısı) ve zaman kaydedilir.
   Kimlik: online.js'in cihazda ürettiği rastgele ziyaretçi kimliği (vid); hesapla ilişkilendirilmez.
   Olaylar önce cihazda tutulur (localStorage, en çok 300); /api/olay varsa 15 sn'de bir toplu gönderilir, yoksa yalnız yerelde kalır.
   Olaylar: ilk_gorev_basla, ilk_etkilesim (sayfa açılışından ms), gorev_tamam (kullanılan ipucu sayısı), ipucu,
            yardimsiz_dogru, yardimsiz_yanlis, tekrar_basla, gun7_donus (ilk ziyaretten bu yana gün). */
(function () {
  const KEY = 'matSafari_olay', ILK = 'matSafari_ilkZiyaret', G7 = 'matSafari_g7';
  const IZIN = ['ilk_gorev_basla', 'ilk_etkilesim', 'gorev_tamam', 'ipucu', 'yardimsiz_dogru', 'yardimsiz_yanlis', 'tekrar_basla', 'gun7_donus'];
  const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const yaz = l => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-300))); } catch (e) {} };
  let kuyruk = [], kapali = false;

  window.olc = function (e, v) {
    if (!IZIN.includes(e)) return;
    const o = { e, t: Date.now() }; if (typeof v === 'number' && isFinite(v)) o.v = Math.round(v);
    const l = oku(); l.push(o); yaz(l); kuyruk.push(o);
  };
  async function gonder() {
    if (kapali || !kuyruk.length) return;
    let vid = ''; try { vid = localStorage.getItem('matSafari_vid') || ''; } catch (e) {}
    if (!/^[a-z0-9]{16,40}$/.test(vid)) return;
    const ev = kuyruk.splice(0, 50);
    try {
      const r = await fetch('/api/olay', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid, ev }) });
      if (r.status === 404 || r.status === 503) kapali = true;          // sunucu tarafı kurulu değil: yalnız yerelde kal
      else if (!r.ok) kuyruk.unshift(...ev);
    } catch (e) { kuyruk.unshift(...ev); }
  }
  setInterval(gonder, 15000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') gonder(); });

  // Yedinci gün dönüşü: ilk ziyaretten 7–13 gün sonra gelinirse bir kez
  try {
    const ilk = +localStorage.getItem(ILK);
    if (!ilk) localStorage.setItem(ILK, String(Date.now()));
    else { const gun = Math.floor((Date.now() - ilk) / 864e5); if (gun >= 7 && gun < 14 && !localStorage.getItem(G7)) { localStorage.setItem(G7, '1'); window.olc('gun7_donus', gun); } }
  } catch (e) {}

  // Pilot sırasında cihazdaki özet (konsoldan: olcumOzet())
  window.olcumOzet = () => {
    const l = oku(), say = {}; l.forEach(o => { say[o.e] = (say[o.e] || 0) + 1; });
    const ie = l.find(o => o.e === 'ilk_etkilesim');
    return { olaySayisi: l.length, say, ilkEtkilesimSn: ie ? +(ie.v / 1000).toFixed(1) : null };
  };
})();
