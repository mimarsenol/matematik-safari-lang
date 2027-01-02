'use strict';
/* =========================================================
   Safari Keşfi — girişler, kurallar ve sonuç ekranı (oyunlar.js'ten sonra yüklenir; yalnızca Türkçe sayfada)
   - Hikâye: Gökkuşağı Feneri söndü, yedi renk kristali yedi diyara dağıldı. Çocuk konunun hayvanıyla bölüm bölüm yürür,
     kristalleri toplar, sekizinci bölümde feneri yakar. Sonra daha zor sorularla Altın Yolculuk açılır.
   - Her bölümde 6 durak vardır: hayvan durur, soru büyük ve sakin bir kartta sorulur (süre yok, can yok).
     Doğru cevap yolu açar: kapı, köprü, sandık, araç… İlk yanlışta ipucu, ikincide çözüm ve aynı durak için yeni soru gelir.
   - Bölüm yıldızı ilk denemede bilinen sorulardan gelir; bitirilen bölüm her durumda sıradakini açar.
   - Kayıt (S.oy.mac): k sınıfa göre yolculuk {b: {bölüm: yıldız}, t: tur, ara: yarım bölüm}, h hazineler, y kurtarılan yavru
     (süs açar), s takılı süs, son: son konu, n: oyun sayısı. Eski koşunun rekorları (r) silinmez, kullanılmaz.
   - Bölüm sonu finish() zincirinden geçer: puan, seri, günlük hedef, gelişim, haftalık liste diğer oyunlar gibi sayılır.
   - Çizim motoru (macera-motor.js) ve oyun (macera-oyun.js) yalnızca oyun açılınca indirilir.
   ========================================================= */

// ---------------------------------------------------------------- saf kurallar (tests/macera.test.js)
(function (kok) {
  const UC = '🦉🦅🦜🦩🦢🦆🦇🐝🐞🦋', YUZ = '🐊🐢🐧🦭🦦🐬🐳🐋🦈🐠🐟🐡🐙🦑🦀🦞';
  const mod = e => { const k = [...String(e)][0]; return [...UC].includes(k) ? 'uc' : [...YUZ].includes(k) ? 'yuz' : 'kos'; };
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
  // Karttaki seçenekler (seçmelide en çok 4, sayıda 3). y: {F, yaz, sg}; kurulamıyorsa null
  function secenek(q, z, y, eksi) {
    if (!q) return null;
    if (q.choices) {
      const d = q.choices.filter(c => c.ok), w = q.choices.filter(c => !c.ok); if (d.length !== 1 || !w.length) return null;
      const al = new Set([d[0], ...karis(w, z).slice(0, 3)]), L = q.choices.filter(c => al.has(c)); return (q.fixed ? L : karis(L, z)).map(c => ({ h: c.h, ok: !!c.ok }));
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
  // Kolaydan zora; son durakta takıldıysa bir basamak kolaylaşır, Altın Yolculuk bir basamak zor başlar
  const zorluk = (i, takildi, tur) => Math.max(1, Math.min(3, (i < 2 ? 1 : i < 4 ? 2 : 3) + (tur ? 1 : 0) - (takildi ? 1 : 0)));
  const yildizPuan = (dogru, parilti) => dogru * 6 + Math.min(10, parilti);
  // Bölüm yıldızı: hepsi ilk denemede 3, en az yarısı 2, bitiren herkese 1
  const bolumYildiz = (ilk, n) => (ilk >= n ? 3 : ilk * 2 >= n ? 2 : 1);
  const acik = (k, i) => i === 0 || !!(k.b || {})[i - 1];
  const sirada = k => { for (let i = 0; i < YER.length; i++) if (!(k.b || {})[i]) return i; return -1; };   // -1: yolculuk bitti
  // Sınıfın yolculuk kaydı
  function yolculuk(m, G) { m.k = m.k || {}; const k = m.k[G] || (m.k[G] = {}); k.b = k.b || {}; k.t = k.t || 0; return k; }
  const YER = [['🌲', 'Fısıldayan Orman'], ['🌾', 'Savana Düzlüğü'], ['🏜️', 'Kum Tapınağı'], ['🐠', 'Mercan Denizi'], ['☁️', 'Bulut Adaları'], ['❄️', 'Buz Ülkesi'], ['🍄', 'Parıltı Mağarası'], ['🌈', 'Fener Tepesi']];
  const SUS = [['fiyonk', '🎀', 5, 'Fiyonk'], ['sapka', '🎉', 15, 'Parti şapkası'], ['gozluk', '🕶️', 30, 'Güneş gözlüğü'], ['tac', '👑', 60, 'Taç'], ['roket', '🚀', 100, 'Roket']];
  kok.MaceraKural = { mod, yakin, karis, secenek, zorluk, yildizPuan, bolumYildiz, acik, sirada, yolculuk, YER, SUS, UC, YUZ, DURAK: 6 };
})(typeof window !== 'undefined' ? window : self);

(function () {
  if (typeof window === 'undefined' || typeof TOPICS === 'undefined') return;
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const K = window.MaceraKural, KAYNAK = document.currentScript && document.currentScript.src;
  const tiOf = id => TOPICS.findIndex(t => t.id === id), sinif = t => GRADES[t.id] || 0;

  function M() { if (!S.oy || typeof S.oy !== 'object') S.oy = {}; const m = S.oy.mac || (S.oy.mac = {}); m.h = m.h || {}; m.y = m.y || 0; m.n = m.n || 0; return m; }

  const css = document.createElement('style');
  css.textContent = `
  .mcBan{position:relative;display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:22px;padding:12px 14px;margin:4px 0 12px;text-align:left;color:#fff;font:inherit;cursor:pointer;overflow:hidden;
    background:linear-gradient(100deg,#1b7f5c 0%,#2f6bd8 55%,#7b4fe0 100%);box-shadow:0 5px 0 #24488f,0 10px 20px rgba(40,80,150,.22)}
  .mcBan:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mcBan .e{font-size:44px;line-height:1;transform:scaleX(-1);animation:mcZip 1.2s ease-in-out infinite alternate}
  .mcBan b{display:block;font-size:21px;line-height:1.15}.mcBan span{display:block;font-size:15px;line-height:1.25}
  .mcBan i{margin-left:auto;flex:none;font-style:normal;font-weight:900;font-size:17px;background:#fff;color:#24488f;border-radius:999px;padding:9px 14px}
  .mcBan:focus-visible,#tM:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  @keyframes mcZip{from{transform:scaleX(-1) translateY(2px) rotate(-3deg)}to{transform:scaleX(-1) translateY(-4px) rotate(4deg)}}
  #tM{background:linear-gradient(100deg,#1b7f5c,#2f6bd8);box-shadow:0 5px 0 #24488f;color:#fff}
  .oygames .mcBan{grid-column:1/-1;margin:0}
  .mcYk{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:linear-gradient(#3f9ff0,#cfeaff);color:#fff;font-size:22px;font-weight:800}
  .mcYk b{font-size:64px;animation:mcZip .5s ease-in-out infinite alternate}
  @media (prefers-reduced-motion:reduce){.mcBan .e,.mcYk b{animation:none;transform:scaleX(-1)}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- oyunu yükle ve aç
  let yuk = null;
  const betik = ad => new Promise((ok, hata) => { const s = document.createElement('script'); s.src = KAYNAK ? KAYNAK.replace(/macera\.js/, ad) : ad; s.async = false; s.onload = ok; s.onerror = () => { s.remove(); hata(new Error(ad)); }; document.head.appendChild(s); });
  function ac(ti, bolum) {
    if (document.querySelector('#mc,.mcYk')) return; closeModal();
    if (!(ti >= 0)) ti = oneri();
    const p = document.createElement('div'); p.className = 'mcYk'; p.setAttribute('role', 'status'); p.innerHTML = `<b aria-hidden="true">${TOPICS[ti].emoji}</b>Çanta hazırlanıyor…`; document.body.appendChild(p);
    yuk = yuk || Promise.all([betik('macera-motor.js'), betik('macera-oyun.js')]);
    yuk.then(() => new Promise(r => setTimeout(r, 30))).then(() => window.MaceraOyun.ac(ti, bolum)).then(ok => { p.remove(); if (!ok) window.bildir('Bu cihazda üç boyutlu çizim kapalı görünüyor. Oyun Parkı\'ndaki öteki oyunları oynayabilirsin.', { emoji: '🎮', baslik: 'Keşif açılamadı' }); })
      .catch(e => { console.warn('macera', e); yuk = null; p.remove(); document.querySelector('#mc') && document.querySelector('#mc').remove(); window.bildir('Oyun indirilemedi. İnternet bağlantını kontrol edip yeniden dener misin?', { emoji: '📡', baslik: 'Bağlantı yok' }); });
  }
  // Sınıfın konularından: son oynanan, yoksa yıldızı eksik ilk konu
  function oneri() {
    const G = +S.grade || 0, L = TOPICS.map((t, i) => i).filter(i => !G || sinif(TOPICS[i]) === G), s = tiOf(M().son);
    if (L.includes(s)) return s; const i = L.find(k => unlocked(k) && !((S.stars[TOPICS[k].id] || 0) >= 3)); return i >= 0 ? i : L.length ? L[0] : 0;
  }

  // ---------------------------------------------------------------- girişler
  function afis(ti, metin) {
    const t = TOPICS[ti], k = K.yolculuk(M(), sinif(t)), i = K.sirada(k), b = document.createElement('button'); b.className = 'mcBan';
    b.innerHTML = `<div class="e" aria-hidden="true">${t.emoji}</div><div style="min-width:0"><b>Safari Keşfi</b><span>${metin || (i < 0 ? 'Fener yandı! Altın Yolculuk seni bekliyor' : `${i + 1}. bölüm: ${K.YER[i][1]}`)}</span></div><i>Keşfet</i>`;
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
    if (p && t && !$('tM')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'tM'; b.textContent = `🧭 ${t.animal} ile keşfe çık (oyun)`; b.onclick = () => { sndTap(); ac(i); }; p.after(b); }
    return r;
  };

  // ---------------------------------------------------------------- sonuç (bölüm bitince ya da yarıda bırakılınca finish zinciri)
  // o: {ti, b: bölüm, B: bölüm bilgisi, tam, soru, dogru, ilk, parilti, yavru, yanlis: [{q, vis, a, x}]}
  function bitti(o) {
    const m = M(), t = TOPICS[o.ti], k = K.yolculuk(m, sinif(t)); m.n++; m.son = t.id;
    const once = m.y; m.y += o.yavru; o.sus = K.SUS.filter(s => once < s[2] && m.y >= s[2]);
    if (o.tam) { o.yildiz = K.bolumYildiz(o.ilk, K.DURAK); o.ilkKez = !k.b[o.b]; k.b[o.b] = Math.max(k.b[o.b] || 0, o.yildiz); m.h['o' + o.b] = 1; delete k.ara; }
    o.xp = K.yildizPuan(o.dogru, o.parilti) + (o.tam ? 10 : 0);
    if (!o.soru) { save(); Q = null; return home(); }
    Q = { ti: -1, mode: 'oyun', mac: o, n: o.soru, total: o.soru, correct: o.dogru, first: o.ilk, pts: 0, xp: o.xp, time: 0, cur: null };
    finish();
  }
  const _finish = finish;
  finish = function () { const o = Q && Q.mac, r = _finish.apply(this, arguments); if (o) sonuc(o); return r; };
  function sonuc(o) {
    const t = TOPICS[o.ti], m0 = M(), k = K.yolculuk(m0, sinif(t)), B = o.B, s = K.sirada(k), sonraki = o.tam && s >= 0 ? s : -1; save(); topbar();
    view.innerHTML = `<div class="card res">${o.tam ? `<div style="font-size:58px;line-height:1.1">${B.oyuncak[0]}</div><h2>${o.b + 1}. bölüm tamam!</h2>
        <div class="stars" aria-label="${o.yildiz} yıldız">${[0, 1, 2].map(i => `<span>${i < o.yildiz ? '⭐' : '☆'}</span>`).join('')}</div>
        <p style="margin:2px 0"><b>${B.kristal ? `${B.kristalAd} kristal ve ${B.oyuncak[1]}` : B.oyuncak[1]}</b> artık senin.</p>` : `<div style="font-size:58px;line-height:1.1">⛺</div><h2>Kamp kurdunuz</h2><p style="margin:2px 0">${t.animal} seni bekliyor. ${B.ad} bölümüne kaldığın yerden devam edersin.</p>`}
        <div class="stat"><div><b>${o.ilk}/${o.soru}</b>ilk denemede</div><div><b>${o.yavru}</b>yavru kurtuldu</div><div><b>+${o.xp}</b>⭐ puan</div></div></div>
      ${o.tam ? `<div class="card" style="text-align:center"><p style="font-size:18px;line-height:1.4;margin:0">${s < 0 && o.ilkKez ? 'Gökkuşağı Feneri yeniden yanıyor! Haritada daha zor sorularla <b>Altın Yolculuk</b> açıldı.' : B.merak}</p></div>` : ''}
      <button class="btn green" id="mcT">${sonraki >= 0 ? `${K.YER[sonraki][0]} ${sonraki + 1}. bölüm: ${K.YER[sonraki][1]} ▶` : o.tam ? '🗺️ Keşif haritası' : '▶ Kaldığın yerden devam et'}</button>
      ${o.sus.map(s => `<div class="card res"><div style="font-size:52px">${s[1]}</div><h2>${s[3]} açıldı!</h2><p>Toplam ${m0.y} yavru kurtardın. Bölüme başlarken takabilirsin.</p></div>`).join('')}
      ${S.day.rounds === GOAL ? `<div class="card res"><h2>🎯 Günlük hedef tamam!</h2><p>${streakNow()} gündür serin devam ediyor 🔥</p></div>` : ''}
      ${o.yanlis.length ? `<details class="card"><summary style="cursor:pointer;min-height:44px;font-weight:800">💡 Takıldığın ${o.yanlis.length} soru</summary><div class="list">${o.yanlis.map(y => `<div class="it"><div>${y.q}</div>${y.vis ? `<div class="vis">${y.vis}</div>` : ''}<div>Doğrusu: <b>${y.a}</b></div>${y.x ? `<div class="steps">${y.x}</div>` : ''}</div>`).join('')}</div></details>` : ''}
      <div class="row"><button class="btn ghost" id="mcH">🏠 Ana sayfa</button>${o.ilk / o.soru < .6 ? `<button class="btn blue" id="mcD">📖 Dersi aç</button>` : `<button class="btn ghost" id="mcY">🔁 Bölümü yinele</button>`}</div>`;
    window.scrollTo(0, 0); $('mcH').onclick = home; $('mcT').onclick = () => ac(o.ti, sonraki >= 0 ? sonraki : o.tam ? undefined : o.b); if ($('mcD')) $('mcD').onclick = () => lesson(o.ti, 0); if ($('mcY')) $('mcY').onclick = () => ac(o.ti, o.b);
    if (o.tam) { sndWin(); confetti([t.emoji, '⭐', '💎', B.oyuncak[0]]); }
  }

  window.macera = { ac, bitti, kayit: M, kart: y => { if (y) y.prepend(afis(oneri())); } };
  if (view.querySelector('.hello')) home();
})();
