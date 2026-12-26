'use strict';
/* =========================================================
   Safari Koşusu — girişler, kurallar ve sonuç ekranı (oyunlar.js'ten sonra yüklenir; yalnızca Türkçe sayfada)
   - Konunun kendi hayvanı kendi doğasına göre ilerler: karada koşar, gökte uçar, denizde yüzer.
   - Yolda soru kapıları çıkar: doğru kapı puan ve bir yavru kazandırır, yanlış kapı bir can götürür (3 can).
     Soru gelince koşu yavaşlar, seçim yapılmadan kapıya girilmez: yavaş okuyan çocuk cezalandırılmaz.
     Engele çarpmak can götürmez, yalnızca meyve düşürür; canı sadece sorular belirler.
   - Üç doğru üst üste: dev modu. Beş soruda bir etap (günün saati değişir) ve bir can.
   - Kurtarılan yavrular toplanır (S.oy.mac.y) ve süs açar. Rekor konu başınadır (S.oy.mac.r).
   - Tur sonu finish() zincirinden geçer: puan, seri, günlük hedef, gelişim, haftalık liste diğer oyunlar gibi sayılır.
   - Çizim motoru (macera-motor.js) ve oyun (macera-oyun.js) yalnızca oyun açılınca indirilir.
   ========================================================= */

// ---------------------------------------------------------------- saf kurallar (tests/macera.test.js)
(function (kok) {
  const UC = '🦉🦅🦜🦩🦢🦆🦇🐝🐞🦋', YUZ = '🐊🐢🐧🦭🦦🐬🐳🐋🦈🐠🐟🐡🐙🦑🦀🦞';
  const mod = e => { const k = [...String(e)][0]; return [...UC].includes(k) ? 'uc' : [...YUZ].includes(k) ? 'yuz' : 'kos'; };
  const FIIL = { kos: 'koş', uc: 'uç', yuz: 'yüz' };
  const karis = (L, z) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  // Sayı cevabına yakın, inandırıcı iki yanlış
  function yakin(a, z, eksi) {
    const b = Math.abs(a), tam = Number.isInteger(a), k = tam ? 0 : Math.min(4, (String(Math.round(b * 1e4) / 1e4).split('.')[1] || '').length), bir = Math.pow(10, -k);
    let L = tam ? (b <= 10 ? [1, -1, 2, -2, 3] : b < 100 ? [1, -1, 2, -2, 10, -10] : b < 1000 ? [1, -1, 10, -10, 100, -100] : [10, -10, 100, -100, 1000, -1000]).map(d => a + d) : [a + bir, a - bir, a + 2 * bir, a * 10, a / 10, a + .5];
    if (tam && b > 11 && b < 1000) { const t = +String(b).split('').reverse().join('') * Math.sign(a); if (t !== a) L.push(t, t); }
    L = karis(L.map(v => Math.round(v * 1e5) / 1e5).filter(v => v !== a && (eksi || v >= 0)), z);
    const s = []; for (const v of L) { if (!s.includes(v)) s.push(v); if (s.length === 2) break; }
    for (let d = 1; s.length < 2; d++) { const v = Math.round((a + d * bir) * 1e5) / 1e5; if (v !== a && !s.includes(v)) s.push(v); }
    return s;
  }
  // Kapılara yazılacak seçenekler (2 ya da 3). y: {F, yaz, sg}; kurulamıyorsa null
  function secenek(q, z, y, eksi) {
    if (!q) return null;
    if (q.choices) {
      const d = q.choices.filter(c => c.ok), w = q.choices.filter(c => !c.ok); if (d.length !== 1 || !w.length) return null;
      const al = new Set([d[0], ...karis(w, z).slice(0, 2)]), L = q.choices.filter(c => al.has(c)); return (q.fixed ? L : karis(L, z)).map(c => ({ h: c.h, ok: !!c.ok }));
    }
    const kes = /^\s*<span class="frac"><span>([−-]?\d+)<\/span><span>(\d+)<\/span><\/span>\s*$/.exec(q.at || '');
    if (q.simp || kes) {                                          // kesir cevap: payı ya da paydayı şaşırt
      const [n, d] = q.simp || [+kes[1].replace('−', '-'), +kes[2]], ayni = (a, b) => Math.abs(a[0] / a[1] - b[0] / b[1]) < 1e-9, s = [];
      if (d === 1) return karis([{ h: y.sg(n), ok: true }, ...yakin(n, z, eksi || n < 0).map(v => ({ h: y.sg(v), ok: false }))], z);
      for (const c of karis([[n + 1, d], [n, d + 1], [n - 1, d], [n, d - 1], [d, n], [n + 1, d + 1], [n + 2, d]], z)) if (c[1] > 1 && (c[0] > 0 || (n < 0 && c[0] < 0)) && !ayni(c, [n, d]) && !s.some(e => ayni(e, c))) { s.push(c); if (s.length === 2) break; }
      return s.length < 2 ? null : karis([{ h: y.F(n, d), ok: true }, ...s.map(c => ({ h: y.F(c[0], c[1]), ok: false }))], z);
    }
    if (!Number.isFinite(q.ans)) return null;
    let yaz = v => y.yaz(v);
    if (q.at) { const s = y.yaz(q.ans), p = String(q.at).split(s); if (p.length !== 2 || /\d/.test((p[0].slice(-1) || '') + (p[1][0] || ''))) return null; yaz = v => p[0] + y.yaz(v) + p[1]; }
    return karis([{ h: yaz(q.ans), ok: true }, ...yakin(q.ans, z, eksi || q.ans < 0).map(v => ({ h: yaz(v), ok: false }))], z);
  }
  // Üç seçenek üç şerit; iki seçenek sol ve sağ şerit (orta kapalı)
  const seritler = n => (n === 2 ? [0, 2] : [0, 1, 2]);
  // Kolaydan zora; son soru yanlışsa bir basamak kolaylaşır
  const zorluk = (n, sonYanlis) => Math.max(1, (n < 3 ? 1 : n < 7 ? 2 : 3) - (sonYanlis ? 1 : 0));
  const puan = (kombo, hizli) => 100 * Math.min(5, Math.max(1, kombo)) + (hizli ? 50 : 0);
  const hiz = (etap, sinif) => Math.min(17, (sinif && sinif <= 2 ? 8.5 : sinif <= 4 ? 10 : 11) + etap * .9);
  const yildizPuan = (dogru, meyve) => dogru * 6 + Math.min(15, Math.floor(meyve / 10));
  // Koşu bölümü: engel ve meyve sıraları. Her sırada en az bir şerit "dolu" değildir; meyve hep geçilebilir şerittedir.
  function yol(z, uzun, etap) {
    const L = [], sec = a => a[Math.floor(z() * a.length)]; let s = 4, l = 1, son = '', kutu = z() < .75 ? .3 + z() * .4 : 2;
    while (s < uzun - 4) {
      const r = z(), t = s < 14 ? 'dalga' : r < .2 ? 'dalga' : r < .5 ? 'dolu' : r < .76 ? 'alcak' : 'yuksek', b = L.length; l = Math.max(0, Math.min(2, l + sec([-1, 0, 1])));
      if (kutu < s / uzun) { kutu = 2; L.push({ t: 'kutu', l, s: s + 1 }); s += 8; continue; }
      if (t === 'dalga') { const y = sec([-1, 1]); for (let i = 0; i < 6; i++) L.push({ t: 'meyve', l: Math.max(0, Math.min(2, i < 3 ? l : l + y)), s: s + i * 1.7, y: 0 }); s += 10; }
      else if (t === 'dolu') { const n = z() < .35 + etap * .12 ? 2 : 1, d = karis([0, 1, 2].filter(k => k !== l), z).slice(0, n); d.forEach(k => L.push({ t: 'engel', tip: 'dolu', l: k, s: s + 4 })); for (let i = 0; i < 5; i++) L.push({ t: 'meyve', l, s: s + .6 + i * 1.7, y: 0 }); s += 10; }
      else { const hep = z() < .3 + etap * .1; [0, 1, 2].forEach(k => { if (k === l || hep) L.push({ t: 'engel', tip: t, l: k, s: s + 4.5 }); }); for (let i = 0; i < 5; i++) L.push({ t: 'meyve', l, s: s + 1.1 + i * 1.7, y: t === 'alcak' ? [0, .9, 1.45, .9, 0][i] : 0 }); s += 11; }
      if (t === son && z() < .3) s += 2; son = t; if (L.length === b) s += 4;
    }
    return L;
  }
  const SUS = [['fiyonk', '🎀', 5, 'Fiyonk'], ['sapka', '🎉', 15, 'Parti şapkası'], ['gozluk', '🕶️', 30, 'Güneş gözlüğü'], ['tac', '👑', 60, 'Taç'], ['roket', '🚀', 100, 'Roket']];
  kok.MaceraKural = { mod, FIIL, yakin, secenek, seritler, zorluk, puan, hiz, yildizPuan, yol, SUS, UC, YUZ, CAN: 3, ETAP: 5, DEV: 3 };
})(typeof window !== 'undefined' ? window : self);

(function () {
  if (typeof window === 'undefined' || typeof TOPICS === 'undefined') return;
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const K = window.MaceraKural, KAYNAK = document.currentScript && document.currentScript.src;
  const tiOf = id => TOPICS.findIndex(t => t.id === id), sinif = t => GRADES[t.id] || 0;

  // Kayıt: r rekorlar (konu → puan), y kurtarılan yavru, s takılı süs, son: son oynanan konu, n: oyun sayısı
  function M() { if (!S.oy || typeof S.oy !== 'object') S.oy = {}; const m = S.oy.mac || (S.oy.mac = {}); m.r = m.r || {}; m.y = m.y || 0; m.n = m.n || 0; return m; }

  const css = document.createElement('style');
  css.textContent = `
  .mcBan{position:relative;display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:22px;padding:12px 14px;margin:4px 0 12px;text-align:left;color:#fff;font:inherit;cursor:pointer;overflow:hidden;
    background:linear-gradient(100deg,#7b3ff2 0%,#e5408f 55%,#ff8a3d 100%);box-shadow:0 5px 0 #8f2a72,0 10px 20px rgba(150,50,120,.22)}
  .mcBan.uc{background:linear-gradient(100deg,#2f6bf2 0%,#5a9bff 50%,#a06bff 100%);box-shadow:0 5px 0 #2a4fae,0 10px 20px rgba(50,80,170,.22)}
  .mcBan.yuz{background:linear-gradient(100deg,#0a6fb5 0%,#0fa3b1 55%,#2dc79a 100%);box-shadow:0 5px 0 #0b5a80,0 10px 20px rgba(20,110,140,.22)}
  .mcBan:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mcBan .e{font-size:44px;line-height:1;transform:scaleX(-1);animation:mcZip .7s ease-in-out infinite alternate}
  .mcBan b{display:block;font-size:21px;line-height:1.15}.mcBan span{display:block;font-size:15px;line-height:1.25}
  .mcBan i{margin-left:auto;flex:none;font-style:normal;font-weight:900;font-size:17px;background:#fff;color:#7a2a8a;border-radius:999px;padding:9px 14px}
  .mcBan:focus-visible,#tM:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  @keyframes mcZip{from{transform:scaleX(-1) translateY(2px) rotate(-3deg)}to{transform:scaleX(-1) translateY(-4px) rotate(4deg)}}
  #tM{background:linear-gradient(100deg,#7b3ff2,#e5408f);box-shadow:0 5px 0 #8f2a72;color:#fff}
  #tM.uc{background:linear-gradient(100deg,#2f6bf2,#8b6bff);box-shadow:0 5px 0 #2a4fae}#tM.yuz{background:linear-gradient(100deg,#0a6fb5,#12a594);box-shadow:0 5px 0 #0b5a80}
  .oygames .mcBan{grid-column:1/-1;margin:0}
  .mcYk{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:linear-gradient(#3f9ff0,#cfeaff);color:#fff;font-size:22px;font-weight:800}
  .mcYk b{font-size:64px;animation:mcZip .5s ease-in-out infinite alternate}
  @media (prefers-reduced-motion:reduce){.mcBan .e,.mcYk b{animation:none;transform:scaleX(-1)}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- oyunu yükle ve aç
  let yuk = null;
  const betik = ad => new Promise((ok, hata) => { const s = document.createElement('script'); s.src = KAYNAK ? KAYNAK.replace(/macera\.js/, ad) : ad; s.async = false; s.onload = ok; s.onerror = () => { s.remove(); hata(new Error(ad)); }; document.head.appendChild(s); });
  function ac(ti) {
    if (document.querySelector('#mc,.mcYk')) return; closeModal();
    if (!(ti >= 0)) ti = oneri();
    const p = document.createElement('div'); p.className = 'mcYk'; p.setAttribute('role', 'status'); p.innerHTML = `<b aria-hidden="true">${TOPICS[ti].emoji}</b>Isınıyor…`; document.body.appendChild(p);
    yuk = yuk || Promise.all([betik('macera-motor.js'), betik('macera-oyun.js')]);
    yuk.then(() => new Promise(r => setTimeout(r, 30))).then(() => window.MaceraOyun.ac(ti)).then(ok => { p.remove(); if (!ok) window.bildir('Bu cihazda üç boyutlu çizim kapalı görünüyor. Oyun Parkı\'ndaki öteki oyunları oynayabilirsin.', { emoji: '🎮', baslik: 'Koşu açılamadı' }); })
      .catch(e => { console.warn('macera', e); yuk = null; p.remove(); document.querySelector('#mc') && document.querySelector('#mc').remove(); window.bildir('Oyun indirilemedi. İnternet bağlantını kontrol edip yeniden dener misin?', { emoji: '📡', baslik: 'Bağlantı yok' }); });
  }
  // Sınıfın konularından: son oynanan, yoksa yıldızı eksik ilk konu
  function oneri() {
    const G = +S.grade || 0, L = TOPICS.map((t, i) => i).filter(i => !G || sinif(TOPICS[i]) === G), s = tiOf(M().son);
    if (L.includes(s)) return s; const i = L.find(k => unlocked(k) && !((S.stars[TOPICS[k].id] || 0) >= 3)); return i >= 0 ? i : L.length ? L[0] : 0;
  }

  // ---------------------------------------------------------------- girişler
  function afis(ti, metin) {
    const t = TOPICS[ti], m = K.mod(t.emoji), b = document.createElement('button'); b.className = 'mcBan ' + m;
    b.innerHTML = `<div class="e" aria-hidden="true">${t.emoji}</div><div style="min-width:0"><b>Safari Koşusu</b><span>${metin || `${t.animal} ile ${K.FIIL[m]}, soruları bil, yavruları kurtar!`}</span></div><i>Oyna</i>`;
    b.onclick = () => { sndTap(); ac(ti); }; return b;
  }
  const _home = home;
  home = function () {
    const r = _home.apply(this, arguments);
    try {                                                          // Koç Bilge ve bugünkü görev üstte kalır; afiş çalışma düğmelerinden sonra gelir
      const h = view.querySelector('.hello'); if (h && !view.querySelector('.mcBan')) { const y = view.querySelector('#oyBan'); y ? y.before(afis(oneri())) : (view.querySelector('.kocK') || h).after(afis(oneri())); }
    } catch (e) { console.warn('macera', e); }
    return r;
  };
  const _topicSheet = topicSheet;
  topicSheet = function (i) {
    const r = _topicSheet.apply(this, arguments), p = $('tP'), t = TOPICS[i];
    if (p && t && !$('tM')) { const m = K.mod(t.emoji), b = document.createElement('button'); b.className = 'btn ' + m; b.id = 'tM'; b.textContent = `${t.emoji} ${t.animal} ile ${K.FIIL[m]} (oyun)`; b.onclick = () => { sndTap(); ac(i); }; p.after(b); }
    return r;
  };

  // ---------------------------------------------------------------- sonuç (oyun bitince finish zinciri)
  // o: {ti, dogru, soru, meyve, yavru, enKombo, skor, metre, yanlis: [{q, vis, a, x}]}
  function bitti(o) {
    const m = M(), t = TOPICS[o.ti], eski = m.r[t.id] || 0; m.n++; m.son = t.id; o.rekor = o.skor > eski; o.eski = eski; if (o.rekor) m.r[t.id] = o.skor;
    const once = m.y; m.y += o.yavru; o.sus = K.SUS.filter(s => once < s[2] && m.y >= s[2]);
    o.xp = K.yildizPuan(o.dogru, o.meyve);
    if (!o.soru) { save(); Q = null; return home(); }
    Q = { ti: -1, mode: 'oyun', mac: o, n: o.soru, total: o.soru, correct: o.dogru, first: o.dogru, pts: 0, xp: o.xp, time: 0, cur: null };
    finish();
  }
  const _finish = finish;
  finish = function () { const o = Q && Q.mac, r = _finish.apply(this, arguments); if (o) sonuc(o); return r; };
  function sonuc(o) {
    const t = TOPICS[o.ti], m = K.mod(t.emoji), iyi = o.dogru / o.soru, m0 = M(); save(); topbar();
    view.innerHTML = `<div class="card res"><div style="font-size:64px">${t.emoji}</div><h2>${o.rekor && o.eski ? 'Yeni rekor!' : iyi >= .8 ? 'Harika bir yolculuktu!' : 'Güzel yol aldınız!'}</h2>
        <p style="font-size:34px;font-weight:900;margin:2px 0">${o.skor.toLocaleString('tr')}</p><p class="muted" style="margin:0">${o.rekor ? (o.eski ? `Önceki rekorun ${o.eski.toLocaleString('tr')}` : 'Bu hayvanla ilk rekorun') : `Rekorun ${o.eski.toLocaleString('tr')}`} · ${o.metre} metre</p>
        <div class="stat"><div><b>${o.dogru}/${o.soru}</b>doğru</div><div><b>${o.yavru}</b>yavru kurtuldu</div><div><b>${o.enKombo}</b>en uzun seri</div></div>
        <p class="muted" style="font-size:15px;margin:4px 0 0">+${o.xp} ⭐ puan kazandın</p></div>
      ${o.sus.map(s => `<div class="card res"><div style="font-size:52px">${s[1]}</div><h2>${s[3]} açıldı!</h2><p>Toplam ${m0.y} yavru kurtardın. Başlangıç ekranında takabilirsin.</p></div>`).join('')}
      ${S.day.rounds === GOAL ? `<div class="card res"><h2>🎯 Günlük hedef tamam!</h2><p>${streakNow()} gündür serin devam ediyor 🔥</p></div>` : ''}
      ${o.yanlis.length ? `<details class="card" ${iyi < .6 ? 'open' : ''}><summary style="cursor:pointer;min-height:44px;font-weight:800">💡 Takıldığın ${o.yanlis.length} soru</summary><div class="list">${o.yanlis.map(y => `<div class="it"><div>${y.q}</div>${y.vis ? `<div class="vis">${y.vis}</div>` : ''}<div>Doğrusu: <b>${y.a}</b></div>${y.x ? `<div class="steps">${y.x}</div>` : ''}</div>`).join('')}</div></details>` : ''}
      ${iyi < .6 ? `<button class="btn blue" id="mcD">📖 ${t.name} dersini aç</button>` : ''}
      <div class="row"><button class="btn ghost" id="mcH">🗺️ Harita</button><button class="btn" id="mcT">${t.emoji} Yeniden ${K.FIIL[m]}</button></div>`;
    window.scrollTo(0, 0); $('mcH').onclick = home; $('mcT').onclick = () => ac(o.ti); if ($('mcD')) $('mcD').onclick = () => lesson(o.ti, 0);
    if (o.rekor || iyi >= .8) { sndWin(); confetti([t.emoji, '⭐', '🏆', '🎈']); }
  }

  window.macera = { ac, bitti, kayit: M, kart: y => { if (y) y.prepend(afis(oneri())); } };
  if (view.querySelector('.hello')) home();
})();
