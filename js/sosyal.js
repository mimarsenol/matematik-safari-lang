'use strict';
/* =========================================================
   Bildirim merkezi (🔔) + Düello daveti + Safari Olimpiyatları
   - Üst çubukta zil ve okunmamış sayısı. Panelde: Safari Olimpiyatları kartı, düello davetleri/sonuçları,
     karşılıklı emoji yazışmaları (kişi kişi, sabit emojilerle karşılık verilir) ve uygulama yenilikleri.
   - Kalıcı yerel kayıt: S.bil = { list: [...], gor: son açılış, yen: {okunan yenilik id: 1} }
   - Sunucu: /api/sosyal (düello + olimpiyat), /api/tepki (emoji; lider.js de kullanır). Serbest yazı yoktur.
   - Düello: eşzamansız. Davet eden konu seçer, 10 soruyu çözer (tohumlu = iki taraf aynı soruları alır); davetli aynı soruları çözer.
   - Olimpiyat: her Cumartesi 20.00 (TSİ). Davetiye herkese o gün 00.00'dan itibaren; kabul edenler 19.50'de lobide bekler,
     20.00'de aynı anda başlar: sınıf grubuna göre aynı 20 soru, 8 dakika. Sonuç sıralaması grup grup.
   - Yalnızca Türkçe. (lider.js'ten sonra, yol.js'ten önce yüklenir)
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;

  // ------------------------------------------------ ortak
  const auth = () => { try { return JSON.parse(localStorage.getItem('matSafari_auth') || 'null'); } catch (e) { return null; } };
  const B = () => { S.bil = S.bil || {}; const b = S.bil; b.list = b.list || []; b.yen = b.yen || {}; b.gor = b.gor || 0; return b; };
  const EMOJIS = ['👏', '🔥', '⭐', '😄', '💪', '🏆', '😮', '❤️'];
  const api = async (url, body) => {
    const A = auth(); const h = { 'content-type': 'application/json' }; if (A) h.authorization = 'Bearer ' + A.token;
    const r = await fetch(url, body ? { method: 'POST', headers: h, body: JSON.stringify(body) } : { headers: h });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Şu an yapılamadı.'); return j;
  };
  const sure = ms => { const s = Math.round(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s} sn`; };
  const zaman = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'az önce' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`; };
  const topicOf = id => TOPICS.find(t => t.id === id);
  const sinif = () => +S.grade || 3;
  const grupOf = g => Math.min(4, Math.max(1, Math.ceil((+g || 1) / 2)));
  const GRUP_AD = { 1: '1-2. sınıf', 2: '3-4. sınıf', 3: '5-6. sınıf', 4: '7-8. sınıf' };
  // Takma adın hayvanı (lib/takma.js A2) → koşucu emojisi
  const HAYVAN = { Aslan: '🦁', Panda: '🐼', Tilki: '🦊', Penguen: '🐧', 'Baykuş': '🦉', Yunus: '🐬', Kaplan: '🐯', 'Zürafa': '🦒', Koala: '🐨', Sincap: '🐿️', Fil: '🐘', Kanguru: '🦘' };
  const emo = u => HAYVAN[String(u || '').split(' ')[1]] || '🐾';
  // Başlangıç çizgisi: herkes (en fazla 40) + kalanlar "+N"
  function baslangic(r) {
    const k = (r && r.k) || [], fazla = Math.max(0, ((r && r.sayi) || k.length) - k.length);
    if (!k.length) return '';
    const sira = [...k.filter(x => x.me), ...k.filter(x => !x.me)];
    return `<div class="mrt"><h4>🏁 Başlangıç çizgisi · ${(r.sayi || k.length)} koşucu</h4><div class="mrtGrid">${sira.map(x => `<span class="mrtK ${x.me ? 'me' : ''}" title="${esc(x.u)}">${emo(x.u)}${x.me ? '<small>Sen</small>' : ''}</span>`).join('')}${fazla ? `<span class="mrtK fazla">+${fazla}</span>` : ''}</div></div>`;
  }
  // Maraton pisti: en öndekiler + sen (en fazla `max` kulvar), kalanlar "+N"
  function pist(r, benP, max = 10) {
    const k = ((r && r.k) || []).map(x => ({ ...x })), me = k.find(x => x.me);
    if (me && benP != null) me.p = Math.max(me.p, benP);
    if (!me && benP != null) k.push({ u: 'Sen', p: benP, me: true });
    const digr = k.filter(x => !x.me).sort((a, b) => b.p - a.p).slice(0, max - (k.some(x => x.me) ? 1 : 0));
    const kul = [...digr, ...k.filter(x => x.me)].sort((a, b) => b.p - a.p || (b.me ? 1 : -1));
    const toplam = Math.max((r && r.sayi) || 0, k.length), fazla = toplam - kul.length;
    if (!kul.length) return '';
    return `<div class="mrt"><h4>🏃 Safari Maratonu</h4><div class="mrtP"><span class="bit">🏆</span>${ETAP.map((e, i) => `<i class="eb" style="left:${4 + e / SORU * 92}%"><b>${['🚩', '⛳'][i]}</b></i>`).join('')}${kul.map(x => `<div class="mrtS ${x.me ? 'me' : ''}"><span class="n">${x.me ? '' : esc(x.u)}</span><span class="e" style="left:${4 + Math.min(x.p, SORU) / SORU * 92}%">${x.me && x.u === 'Sen' ? '🐾' : emo(x.u)}</span></div>`).join('')}</div>
      ${fazla > 0 ? `<div class="mrtF">+${fazla} koşucu daha yarışıyor</div>` : ''}</div>`;
  }
  // Olimpiyat sonuç ekranı: kürsü (2-1-3)
  function kursu(top) {
    const p = [top[1], top[0], top[2]], h = [86, 118, 64], m = ['🥈', '🥇', '🥉'];
    return `<div class="kursu">${p.map((x, i) => x ? `<div class="kS ${x.me ? 'me' : ''}"><div class="kE">${emo(x.u)}</div><div class="kA">${esc(x.u)}${x.me ? ' (Sen)' : ''}</div><div class="kB" style="height:${h[i]}px">${m[i]}<small>${x.d}/${SORU} · ${sure(x.ms)}</small></div></div>` : '<div class="kS"></div>').join('')}</div>`;
  }
  const ETAP = [7, 14];   // 3 etap: 1-7 kolay, 8-14 orta, 15-20 zor
  let mr = null, mrAt = 0, mrG = 0;
  async function maratonYukle(g, force) {
    if (!force && mrG === g && Date.now() - mrAt < 10e3) return mr;
    mrAt = Date.now(); mrG = g;
    mr = await api('/api/sosyal?o=maraton&g=' + g).catch(() => mr);
    return mr;
  }

  // ------------------------------------------------ Safari Olimpiyatları takvimi (lib/olimpiyat.js ile aynı)
  const SORU = 20, SURE = 8 * 60e3, GEC_BASLA = 5 * 60e3, TESLIM = 15 * 60e3, LOBI = 10 * 60e3, HAFTA = 7 * 864e5;
  function olimpiyat(now = Date.now()) {
    const REF = Date.UTC(2026, 0, 3, 17), k = Math.floor((now - 864e5 - REF) / HAFTA) + 1, bas = REF + k * HAFTA;
    const durum = now < bas - LOBI ? 'davet' : now < bas ? 'lobi' : now < bas + TESLIM ? 'yarisma' : 'sonuc';
    return { oid: new Date(bas).toISOString().slice(0, 10), bas, durum, davetGunu: now >= bas - 20 * 36e5 };
  }
  const geriSay = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), g = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return g ? `${g} gün ${h} saat` : h ? `${h} saat ${m} dk` : `${m}:${String(s % 60).padStart(2, '0')}`; };

  // ------------------------------------------------ yenilikler (uygulama duyuruları)
  const YENILIK = (window.DERS && DERS.yenilik || []).concat([
    { id: 'olimpiyat', t: Date.UTC(2026, 11, 6, 18), e: '🏅', b: 'Safari Olimpiyatları başlıyor!', m: 'Her Cumartesi saat 20.00\'de herkes aynı anda yarışıyor. Davetiyeni kabul et, hazır bekle!', git: () => olyEkran() },
    { id: 'duello', t: Date.UTC(2026, 11, 6, 17, 59), e: '⚔️', b: 'Düelloya davet et', m: 'Kupa sıralamasındaki bir arkadaşını seçtiğin konuda 10 soruluk düelloya çağır.', git: () => $('btnLb') && $('btnLb').click() },
    { id: 'emoji-bildirim', t: Date.UTC(2026, 11, 6, 17, 58), e: '🔔', b: 'Bildirimler burada', m: 'Gelen emojiler, düello davetleri ve yenilikler artık bu zilde. Emojilere buradan karşılık verebilirsin.' },
    { id: 'harita-duzen', t: Date.UTC(2026, 11, 6, 17), e: '🗺️', b: 'Harita daha derli toplu', m: 'Bölgeler artık yan yana diziliyor; geniş ekranda her şey bir bakışta.' },
    { id: 'kesif-koyu', t: Date.UTC(2026, 11, 6, 16), e: '🏡', b: 'Keşif Köyü açıldı: 12 yeni konu', m: '1-4. sınıf için örüntü, para, cisimler, kütle, sıvı ölçme, grafik, büyük sayılar, açılar ve daha fazlası.', git: () => { S.grade = S.grade && S.grade <= 4 ? S.grade : 3; save(); closeModal(); home(); } },
    { id: 'kalem', t: Date.UTC(2026, 11, 5, 12), e: '✏️', b: 'Tahtada kalem kalınlığı', m: '"Tahtada çöz" ekranında artık ince, orta ve kalın kalem seçebilirsin.' },
  ].filter(y => !window.DERS || ['duello', 'emoji-bildirim', 'kalem'].includes(y.id)));

  // ------------------------------------------------ bildirim kayıtları
  function ekle(n) {
    const b = B(); n.t = n.t || Date.now();
    b.list.unshift(n); b.list = b.list.slice(0, 60); save(); rozet();
  }
  window.bildirimEkle = ekle;   // lider.js gelen/giden emojileri buraya yazar
  let SV = { duello: [], olimpiyat: null, aktif: false }, svAt = 0;
  async function yukle(force) {
    const A = auth(); if (!A) return;
    if (!force && Date.now() - svAt < 60e3) return; svAt = Date.now();
    try {
      const j = await api('/api/sosyal'); SV = j;
      // Yeni düello olayları (davet / sonuç) için bir kez bildirim kaydı
      const b = B(), seen = b.dg = b.dg || {};
      (j.duello || []).forEach(d => { const key = d.id + (d.cevap ? 'c' : 'd'); if (seen[key]) return; seen[key] = 1;
        if (d.ben === 'davetli' && !d.cevap) ekle({ k: 'duello', id: d.id, u: d.rakip, t: d.t });
        if (d.ben === 'davet' && d.cevap) ekle({ k: 'duelloSonuc', id: d.id, u: d.rakip }); });
      const ks = Object.keys(seen); if (ks.length > 200) ks.slice(0, ks.length - 200).forEach(k => delete seen[k]);
      save(); rozet();
    } catch (e) {}
  }
  function okunmamis() {
    const b = B(); let n = b.list.filter(x => x.t > b.gor).length;
    n += YENILIK.filter(y => !b.yen[y.id] && y.t > (b.ilk || 0)).length;
    const O = olimpiyat(); if (O.davetGunu && O.durum !== 'sonuc' && !(SV.olimpiyat && SV.olimpiyat.katildi) && !(b.olyGor === O.oid)) n++;
    return n;
  }

  // ------------------------------------------------ zil
  const css = document.createElement('style');
  css.textContent = `#btnBil{position:relative}#btnBil i{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ff4d4d;color:#fff;font:800 12px/20px inherit;font-style:normal;box-sizing:border-box;text-align:center;border:2px solid #fff}
  .bilP h2{margin:0 0 6px}.bilS{font-weight:900;margin:12px 0 6px;font-size:15px;color:var(--muted)}
  .bilK{display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid var(--line);border-radius:16px;padding:10px;margin:6px 0;text-align:left}
  .bilK.yeni{border-color:#ff8a3d;background:#fff7ef}.bilK>b{font-size:30px;line-height:1.1;flex:none}.bilK .ic{flex:1;min-width:0;font-size:15px}
  .bilK small{color:var(--muted);display:block}.bilK .bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  .bilK .bt button{font:inherit;font-weight:800;font-size:14px;border-radius:12px;border:0;padding:7px 12px;background:var(--pri);color:#fff;cursor:pointer}
  .bilK .bt button.g{background:#eee;color:#333}
  .olyK .bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.olyK .bt button{font:inherit;font-weight:800;font-size:15px;border-radius:12px;border:0;padding:8px 14px;background:#e67e22;color:#fff;cursor:pointer}
  .emoTh{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.emoTh span{padding:2px 8px;border-radius:12px;font-size:20px;background:#f1f1f1}.emoTh span.ben{background:#dff0ff}
  .emoRow{display:flex;gap:4px;flex-wrap:wrap}.emoRow button{font-size:22px;width:40px;height:40px;border-radius:12px;border:2px solid var(--line);background:#fff;cursor:pointer;padding:0}
  .olyK{background:linear-gradient(135deg,#fff3c4,#ffd6a5);border:3px solid #f5b13d;border-radius:20px;padding:12px;margin:6px 0;text-align:left}
  .olyK h3{margin:0;font-size:19px}.olyK p{margin:4px 0;font-size:15px}
  .olyBan{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 10px;padding:10px 12px;border-radius:18px;border:3px solid #f5b13d;background:linear-gradient(135deg,#fff3c4,#ffd6a5);font:inherit;text-align:left;cursor:pointer;color:#3a2e1f}
  .olyBan b{font-size:34px}.olyBan span{flex:1;font-size:15px}.olyBan strong{display:block;font-size:17px}
  .sq{max-width:640px;margin:0 auto}.sq .ust{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin:4px 0 8px}
  .sq .bar{height:10px;border-radius:6px;background:#eee;overflow:hidden;margin-bottom:8px}.sq .bar i{display:block;height:100%;background:var(--pri);transition:width .3s}
  .sq .ch2{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:10px}
  .sq .ch2 button{font:inherit;font-weight:800;font-size:19px;min-height:54px;border-radius:16px;border:3px solid var(--line);background:#fff;cursor:pointer;padding:6px}
  .sq input{font:inherit;font-size:28px;text-align:center;width:100%;box-sizing:border-box;padding:10px;border-radius:16px;border:3px solid var(--line);margin-top:10px}
  .sq .fb{min-height:30px;text-align:center;font-weight:800;font-size:18px;margin-top:8px}
  .lbDuel{flex:none;width:44px;height:44px;border-radius:50%;background:#ffe1e1;font-size:22px;box-shadow:0 3px 0 #f3b3b3;cursor:pointer;border:0;margin-left:4px}
  .olySira{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:#fff;border:2px solid var(--line);margin:4px 0;font-weight:800}
  .olySira.me{border-color:var(--pri);background:#fff4e8}
  .mrt{background:#2f7d3a;border-radius:20px;padding:10px;margin:8px 0;color:#fff}
  .mrt h4{margin:2px 0 8px;font-size:17px;text-align:center}
  .mrtGrid{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px;border-left:8px dashed #fff;background:#3f9a4b;border-radius:12px}
  .mrtK{position:relative;font-size:30px;line-height:1;width:44px;height:44px;display:grid;place-items:center;background:#ffffff26;border-radius:50%}
  .mrtK.me{background:#ffd34d;box-shadow:0 0 0 3px #fff;animation:mrtZ 1s infinite alternate}
  .mrtK small{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:900;background:#e8475a;color:#fff;border-radius:8px;padding:0 5px}
  .mrtK.fazla{font-size:15px;font-weight:900;width:auto;padding:0 10px;border-radius:22px;background:#ffffff40}
  @keyframes mrtZ{to{transform:translateY(-4px)}}
  .mrtP{position:relative;background:#c4673f;border-radius:12px;padding:4px 34px 4px 8px;overflow:hidden}
  .mrtP:after{content:'';position:absolute;right:22px;top:0;bottom:0;width:10px;background:repeating-conic-gradient(#fff 0 25%,#222 0 50%) 0 0/10px 10px}
  .mrtP .bit{position:absolute;right:2px;top:50%;transform:translateY(-50%);font-size:20px}
  .mrtS{position:relative;height:34px;border-bottom:2px dashed #ffffff80}
  .mrtS:last-of-type{border-bottom:0}
  .mrtS .e{position:absolute;top:2px;font-size:26px;line-height:1;transition:left .8s ease;transform:translateX(-50%)}
  .mrtS.me{background:#ffffff30;border-radius:8px}
  .mrtS.me .e:after{content:'Sen';position:absolute;left:100%;top:6px;font-size:11px;font-weight:900;background:#e8475a;border-radius:8px;padding:0 5px;margin-left:2px}
  .mrtS .n{position:absolute;left:4px;top:9px;font-size:11px;font-weight:800;opacity:.75;white-space:nowrap;pointer-events:none}
  .mrtP .eb{position:absolute;top:0;bottom:0;width:0;border-left:3px dotted #ffe066;z-index:0}
  .mrtP .eb b{position:absolute;top:-2px;left:-2px;font-size:14px}
  #sqM .mrtP .eb b{font-size:12px}
  .etapM{text-align:center;padding:18px 6px;animation:etapZ .4s ease}.etapM h2{margin:4px 0}.etapM #sqEt{font-size:40px;font-weight:900}
  @keyframes etapZ{from{transform:scale(.6);opacity:0}}
  .mrtF{text-align:center;font-weight:900;margin-top:6px;font-size:14px}
  #sqM .mrt{padding:6px;margin:0 0 8px}#sqM .mrtS{height:26px}#sqM .mrtS .e{font-size:20px}#sqM .mrtS .n{display:none}
  .kursu{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:6px;margin:10px 0 4px;text-align:center}
  .kursu .kE{font-size:44px;line-height:1.1}.kursu .kS:nth-child(2) .kE{font-size:56px}
  .kursu .kA{font-weight:800;font-size:13px;min-height:32px}
  .kursu .kB{border-radius:12px 12px 0 0;font-size:30px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
  .kursu .kB small{font-size:13px}
  .kursu .kS:nth-child(1) .kB{background:#9aa7b8}.kursu .kS:nth-child(2) .kB{background:#f5b13d}.kursu .kS:nth-child(3) .kB{background:#c98a5a}
  .kursu .me .kA{color:var(--pri)}`;
  document.head.appendChild(css);
  const zil = document.createElement('button');
  zil.className = 'chip'; zil.id = 'btnBil'; zil.setAttribute('aria-label', 'Bildirimler'); zil.innerHTML = '🔔<i hidden></i>';
  const sag = document.querySelectorAll('#top .chips'); (sag[sag.length - 1] || $('top')).prepend(zil);
  zil.onclick = () => { sndTap && sndTap(); panel(); };
  function rozet() { const n = okunmamis(), i = zil.querySelector('i'); i.hidden = !n; i.textContent = n > 9 ? '9+' : n; }

  // ------------------------------------------------ panel
  async function panel() {
    const b = B(); if (!b.ilk) { b.ilk = Date.now() - 14 * 864e5; }   // ilk açılışta yalnızca son 2 haftanın yenilikleri "yeni" sayılır
    ciz();
    await yukle(true); ciz();
    // açıldıktan sonra hepsi okundu
    b.gor = Date.now(); YENILIK.forEach(y => b.yen[y.id] = 1); const O = olimpiyat(); if (O.davetGunu) b.olyGor = O.oid; save(); rozet();
  }
  function ciz() {
    const b = B(), A = auth(), gor = b.gor;
    let h = `<div class="bilP"><h2>🔔 Bildirimler</h2>`;
    h += olyKart();
    // düellolar
    const ds = (SV.duello || []);
    if (ds.length) {
      h += `<div class="bilS">⚔️ Düellolar</div>` + ds.slice(0, 8).map(d => {
        const t = topicOf(d.konu), dk = (/^(ing|fen|tur|alm)\d/.exec(d.konu) || [])[1], kad = t ? `${t.emoji} ${esc(t.name)}` : dk === 'ing' ? '🇬🇧 İngilizce dersi' : dk === 'fen' ? '🔬 Fen dersi' : dk === 'tur' ? '📚 Türkçe dersi' : dk === 'alm' ? '🐺 Almanca dersi' : '🔢 Matematik dersi';
        if (!d.cevap && d.ben === 'davetli') return `<div class="bilK yeni"><b>⚔️</b><div class="ic"><b>${esc(d.rakip)}</b> seni düelloya çağırdı!<small>${kad} · ${d.n} soru · ${zaman(d.t)}</small><div class="bt">${t ? `<button data-oyna="${d.id}">⚔️ Oyna</button>` : `<button data-ders="${dk ? '/safarix/' + { ing: 'ingilizce', fen: 'fen', tur: 'turkce', alm: 'almanca' }[dk] + '/' : '/?ders=mat'}">${{ ing: 'İngilizceye', fen: 'Fene', tur: 'Türkçeye', alm: 'Almancaya' }[dk] || 'Matematiğe'} geç ve oyna</button>`}</div></div></div>`;
        if (!d.cevap) return `<div class="bilK"><b>⏳</b><div class="ic"><b>${esc(d.rakip)}</b> düellonu henüz oynamadı.<small>${kad} · senin puanın ${d.benim.d}/${d.n}</small></div></div>`;
        const s = sonucMetni(d);
        return `<div class="bilK ${d.yeni ? 'yeni' : ''}"><b>${s.e}</b><div class="ic"><b>${s.b}</b> · ${esc(d.rakip)}<small>${kad} · sen ${d.benim.d}/${d.n} (${sure(d.benim.ms)}) – o ${d.onun.d}/${d.n} (${sure(d.onun.ms)})</small>
          <div class="bt"><button class="g" data-rovans="${esc(d.rakipId)}" data-ad="${esc(d.rakip)}">🔁 Rövanş</button></div></div></div>`;
      }).join('');
    }
    // emoji yazışmaları (kişi kişi)
    const kisiler = {}; b.list.filter(x => x.k === 'emoji' || x.k === 'emojiGit').forEach(x => { const k = kisiler[x.u] = kisiler[x.u] || { u: x.u, id: null, list: [], son: 0, yeni: false };
      k.list.push(x); if (x.k === 'emoji' && !k.id) k.id = x.id; if (x.k === 'emojiGit' && !k.id) k.id = x.to; k.son = Math.max(k.son, x.t); if (x.k === 'emoji' && x.t > gor) k.yeni = true; });
    const ks = Object.values(kisiler).sort((a, c) => c.son - a.son).slice(0, 8);
    if (ks.length) h += `<div class="bilS">💌 Emojileşmeler</div>` + ks.map((k, i) => `<div class="bilK ${k.yeni ? 'yeni' : ''}"><b>💌</b><div class="ic"><b>${esc(k.u)}</b><small>${zaman(k.son)}</small>
      <div class="emoTh">${k.list.slice(0, 12).reverse().map(x => `<span class="${x.k === 'emojiGit' ? 'ben' : ''}" title="${x.k === 'emojiGit' ? 'sen' : esc(k.u)}">${x.e}</span>`).join('')}</div><small>Gri: gelen · Mavi: senin gönderdiğin</small>
      ${k.id && A ? `<div class="emoRow" data-to="${esc(k.id)}" data-ad="${esc(k.u)}">${EMOJIS.map(e => `<button data-e="${e}" aria-label="${e} gönder">${e}</button>`).join('')}</div>` : ''}</div></div>`).join('');
    // diğer kayıtlar ve yenilikler
    h += `<div class="bilS">✨ Yenilikler</div>` + YENILIK.map(y => `<div class="bilK ${!b.yen[y.id] && y.t > (b.ilk || 0) ? 'yeni' : ''}"><b>${y.e}</b><div class="ic"><b>${esc(y.b)}</b><small>${esc(y.m)}</small>${y.git ? `<div class="bt"><button data-yen="${y.id}">Göz at</button></div>` : ''}</div></div>`).join('');
    if (!A) h += `<div class="bilK"><b>👤</b><div class="ic">Emoji, düello ve olimpiyat bildirimleri için <b>hesap aç</b> ya da giriş yap.<div class="bt"><button id="bilAcc">Hesap</button></div></div></div>`;
    h += `<button class="btn ghost" onclick="closeModal()">Kapat</button></div>`;
    openModal(h);
    const sh = $('sheet');
    sh.querySelectorAll('[data-oyna]').forEach(x => x.onclick = () => duelloOyna(+x.dataset.oyna));
    sh.querySelectorAll('[data-ders]').forEach(x => x.onclick = () => { location.href = x.dataset.ders; });
    sh.querySelectorAll('[data-rovans]').forEach(x => x.onclick = () => duelloKur(x.dataset.rovans, x.dataset.ad));
    sh.querySelectorAll('[data-yen]').forEach(x => x.onclick = () => { const y = YENILIK.find(z => z.id === x.dataset.yen); closeModal(); y && y.git && y.git(); });
    sh.querySelectorAll('.emoRow button').forEach(x => x.onclick = () => emojiYolla(x.closest('.emoRow').dataset.to, x.closest('.emoRow').dataset.ad, x.dataset.e, x));
    olyKartBagla(sh);
    if ($('bilAcc')) $('bilAcc').onclick = () => { closeModal(); $('btnAcc') && $('btnAcc').click(); };
  }
  const sonucMetni = d => d.benim.d > d.onun.d || (d.benim.d === d.onun.d && d.benim.ms < d.onun.ms) ? { e: '🏆', b: 'Kazandın!' }
    : d.benim.d === d.onun.d && d.benim.ms === d.onun.ms ? { e: '🤝', b: 'Berabere' } : { e: '💪', b: 'Bu sefer o kazandı' };
  async function emojiYolla(to, ad, e, el) {
    el.closest('.emoRow').querySelectorAll('button').forEach(x => x.disabled = true);
    try { await api('/api/tepki', { to, emoji: e }); sndOk && sndOk(); ekle({ k: 'emojiGit', u: ad, to, e }); floatText(`${e} gönderildi!`); ciz(); }
    catch (err) { el.closest('.emoRow').querySelectorAll('button').forEach(x => x.disabled = false); bildir(err.message, { emoji: '💌', baslik: 'Emoji' }); }
  }

  // ------------------------------------------------ tohumlu soru üretimi (iki taraf aynı soruları alır)
  function tohumlu(seed, fn) {
    window.TOHUMLU = true;   // iki tarafa aynı sorular: soru üreticileri kişiye özel seçim yapmaz
    let a = seed >>> 0; const old = Math.random;
    Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = old; window.TOHUMLU = false; }
  }
  const soruUret = (t, d) => { for (let i = 0; i < 20; i++) { try { const q = t.gen(d); if (q && q.q && (q.choices || Number.isFinite(q.ans))) return q; } catch (e) {} } return null; };

  // ------------------------------------------------ yarışma ekranı (düello ve olimpiyat ortak)
  let oyun = null;
  function yarisma(o) {   // o: { baslik, sorular, sureMs?, bitis? (mutlak zaman), onBitti({d, ms}) }
    stopTimer && stopTimer(); Q = null; closeModal();
    const g = oyun = { i: 0, d: 0, t0: Date.now(), bitti: false, o };
    const son = o.bitis || (o.sureMs ? g.t0 + o.sureMs : 0);
    view.innerHTML = `<div class="sq card"><div class="ust"><span>${o.baslik}</span><span id="sqT"></span></div><div class="bar"><i id="sqB" style="width:0"></i></div>${o.ust ? '<div id="sqM"></div>' : ''}<div id="sqQ"></div>
      <button class="btn ghost" id="sqX" style="margin-top:14px">✖ Çık</button></div>`;
    $('sqX').onclick = () => {
      openModal(`<div class="head"><div class="big">🤔</div><h2>Çıkmak istiyor musun?</h2><p class="muted">Çıkarsan şimdiye kadarki doğruların sayılır ve sonuç gönderilir.</p></div>
        <button class="btn" id="sqXe">Evet, bitir</button><button class="btn ghost" onclick="closeModal()">Devam et</button>`);
      $('sqXe').onclick = () => { closeModal(); bitir(); };
    };
    const tik = setInterval(() => { if (g !== oyun || g.bitti) return clearInterval(tik); const el = $('sqT'); if (!el) return clearInterval(tik);
      el.textContent = son ? `⏱️ ${geriSay(son - Date.now())}` : `⏱️ ${sure(Date.now() - g.t0)}`; if (son && Date.now() >= son) bitir(); }, 250);
    function goster() {
      if (g !== oyun || g.bitti) return;
      if (g.i >= o.sorular.length) return bitir();
      const et = o.etaplar || [], ei = et.indexOf(g.i);
      if (ei >= 0 && g.mola !== g.i) { g.mola = g.i; sndWin && sndWin();
        const kalan = et.length - ei, ad = ['1.', '2.', '3.', '4.'][ei];
        $('sqQ').innerHTML = `<div class="etapM"><div style="font-size:52px">${['🚩', '⛳', '🏁'][ei] || '🚩'}</div><h2>${ad} etap bitti!</h2><p><b>${g.d}</b> doğru · ${kalan === 1 ? 'Son etap: en zor sorular geliyor 💪' : 'Sıradaki etap biraz daha zor!'}</p><div class="muted" id="sqEt">3</div></div>`;
        o.etapBitti && o.etapBitti(ei + 1, g);
        let n = 3; const t = setInterval(() => { n--; const el = $('sqEt'); if (!el || g !== oyun || g.bitti) return clearInterval(t); if (n <= 0) { clearInterval(t); goster(); } else el.textContent = n; }, 1000);
        return; }
      const q = o.sorular[g.i]; $('sqB').style.width = (g.i / o.sorular.length * 100) + '%';
      $('sqQ').innerHTML = `<div class="muted" style="font-weight:800">${o.etaplar ? `${(o.etaplar.filter(x => x <= g.i).length) + 1}. etap · ` : ''}Soru ${g.i + 1} / ${o.sorular.length}</div><div class="qtext ${q.long ? 'long' : ''}">${q.q}</div>${q.sub ? `<div class="muted">${q.sub}</div>` : ''}${q.vis ? `<div class="vis">${q.vis}</div>` : ''}
        ${q.choices ? `<div class="ch2">${(q.fixed ? q.choices : q.choices).map((c, k) => `<button data-k="${k}">${c.h}</button>`).join('')}</div>`
          : `<input id="sqIn" inputmode="${q.frac ? 'text' : 'decimal'}" autocomplete="off" placeholder="?"><button class="btn" id="sqOk" style="margin-top:8px">Tamam ✓</button>`}<div class="fb" id="sqF"></div>`;
      const cevap = ok => { if (g.bitti) return; if (ok) { g.d++; sndOk && sndOk(); o.onDogru && o.onDogru(g.d); } else sndBad && sndBad();
        $('sqF').innerHTML = ok ? '✅ Doğru!' : `❌ Doğrusu: ${answerText(q)}`; $('sqQ').querySelectorAll('button,input').forEach(x => x.disabled = true);
        g.i++; setTimeout(goster, ok ? 450 : 1300); };
      if (q.choices) $('sqQ').querySelectorAll('[data-k]').forEach(x => x.onclick = () => cevap(!!q.choices[+x.dataset.k].ok));
      else { const inp = $('sqIn'); inp.focus(); const ok = () => { const r = judge(q, inp.value); if (r === 'invalid') { $('sqF').textContent = 'Bir sayı yaz 🙂'; return; } if (r === 'almost') { $('sqF').textContent = 'Sadeleştirerek yaz!'; return; } cevap(r === true); };
        $('sqOk').onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); }; }
    }
    function bitir() { if (g.bitti || g !== oyun) return; g.bitti = true; clearInterval(tik); closeModal(); o.onBitti({ d: g.d, ms: Math.max(Date.now() - g.t0, g.d * 1200 + 1) }); }
    o.ust && o.ust(g);
    goster();
  }

  // ------------------------------------------------ DÜELLO
  const DN = 10;
  // Sıralamadaki her oyuncunun yanına ⚔️ (emoji düğmesi olanlara: giriş yapılmış ve tepkiler açık)
  new MutationObserver(() => {
    const l = $('lbList'); if (!l) return;
    l.querySelectorAll('.lbEmo:not([data-d])').forEach(e => { e.dataset.d = 1; const x = document.createElement('button'); x.className = 'lbDuel'; x.textContent = '⚔️';
      x.setAttribute('aria-label', `${e.dataset.ad} düelloya davet et`); x.onclick = () => { sndTap && sndTap(); duelloKur(e.dataset.to, e.dataset.ad); }; e.after(x); });
  }).observe(view, { childList: true, subtree: true });

  function duelloKur(to, ad, g) {
    g = g || sinif();
    const list = TOPICS.filter(t => (GRADES[t.id] || 0) === g);
    openModal(`<div class="head"><div class="big">⚔️</div><h2>${esc(ad)} ile düello</h2><p class="muted">Bir konu seç. Önce sen ${DN} soruyu çöz; ${esc(ad)} aynı soruları çözünce kazananı bildirimlerde görürsünüz.</p></div>
      <div class="sinifSec" id="dgS">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}" class="${n === g ? 'on' : ''}" style="min-height:44px;font-size:18px">${n}<small>sınıf</small></button>`).join('')}</div>
      <div class="kcList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;max-height:42vh;overflow:auto">${list.map(t => `<button class="btn ghost" data-t="${t.id}" style="margin:0;font-size:15px;text-align:left">${t.emoji} ${esc(t.name)}</button>`).join('')}</div>
      <button class="btn ghost" onclick="closeModal()">Vazgeç</button>`);
    $('sheet').querySelectorAll('#dgS [data-g]').forEach(x => x.onclick = () => duelloKur(to, ad, +x.dataset.g));
    $('sheet').querySelectorAll('[data-t]').forEach(x => x.onclick = () => {
      const t = topicOf(x.dataset.t), tohum = Math.floor(Math.random() * 2 ** 31);
      const sorular = tohumlu(tohum, () => Array.from({ length: DN }, () => soruUret(t, 2))).filter(Boolean);
      yarisma({ baslik: `⚔️ ${esc(ad)} ile düello`, sorular, onBitti: async r => {
        try { await api('/api/sosyal', { k: 'duello', to, konu: t.id, tohum, n: sorular.length, d: r.d, ms: r.ms }); svAt = 0;
          openModal(`<div class="head"><div class="big">📨</div><h2>Davet gönderildi!</h2><p>Sen <b>${r.d}/${sorular.length}</b> doğru yaptın (${sure(r.ms)}).</p><p class="muted">${esc(ad)} aynı soruları çözünce sonucu 🔔 bildirimlerde göreceksin.</p></div><button class="btn" onclick="closeModal();home()">Haritaya dön</button>`);
        } catch (e) { openModal(`<div class="head"><div class="big">😕</div><h2>Davet gönderilemedi</h2><p>${esc(e.message)}</p></div><button class="btn" onclick="closeModal();home()">Tamam</button>`); }
      } });
    });
  }
  async function duelloOyna(id) {
    const d = (SV.duello || []).find(x => x.id === id), t = d && topicOf(d.konu);
    if (!d || !t) return bildir('Bu düelloyu açamadım. Uygulamanı güncelleyip tekrar dene.', { emoji: '⚔️', baslik: 'Düello' });
    const sorular = tohumlu(d.tohum, () => Array.from({ length: d.n }, () => soruUret(t, 2))).filter(Boolean);
    yarisma({ baslik: `⚔️ ${esc(d.rakip)} ile düello`, sorular, onBitti: async r => {
      try { const j = await api('/api/sosyal', { k: 'duello_cevap', id, d: r.d, ms: r.ms }); svAt = 0; const x = j.duello, s = sonucMetni(x);
        if (s.e === '🏆') sndWin && sndWin();
        openModal(`<div class="head"><div class="big">${s.e}</div><h2>${s.b}</h2><p>Sen <b>${x.benim.d}/${x.n}</b> (${sure(x.benim.ms)}) · ${esc(x.rakip)} <b>${x.onun.d}/${x.n}</b> (${sure(x.onun.ms)})</p></div>
          <button class="btn" id="dRv">🔁 Rövanş iste</button><button class="btn ghost" onclick="closeModal();home()">Haritaya dön</button>`);
        $('dRv').onclick = () => duelloKur(x.rakipId, x.rakip);
      } catch (e) { openModal(`<div class="head"><div class="big">😕</div><h2>Sonuç gönderilemedi</h2><p>${esc(e.message)}</p></div><button class="btn" onclick="closeModal();home()">Tamam</button>`); }
    } });
  }

  // ------------------------------------------------ SAFARI OLİMPİYATLARI
  function olyKart() {
    const O = olimpiyat(), so = SV.olimpiyat && SV.olimpiyat.oid === O.oid ? SV.olimpiyat : null, A = auth();
    // Olimpiyat ortak ve matematik sorularıyla yapılır: başka dersten matematiğe geçilir
    if (window.DERS) return `<div class="olyK"><h3>🏅 Safari Olimpiyatları</h3><p>Her Cumartesi saat 20.00'de, matematik dersinde. ${O.durum === 'yarisma' ? 'Şu an sürüyor!' : 'Başlamasına ' + geriSay(O.bas - Date.now()) + '.'}</p><div class="bt"><button data-oly="ekran">🔢 Matematiğe geç</button></div></div>`;
    const kat = so && so.katildi, sayi = so ? so.sayi : null;
    let ic = '';
    if (O.durum === 'davet') ic = `<p>🗓️ <b>Cumartesi saat 20.00</b> · başlamasına ${geriSay(O.bas - Date.now())}</p>
      ${kat ? `<p>✅ Davetiyeni kabul ettin. 19.50'de lobiye gel, hazır bekle!</p>` : `<p>Herkes aynı anda, 3 etap, ${SORU} soru, ${SURE / 6e4} dakika. Sınıf grubuna göre yarışırsın.</p>`}
      <div class="bt">${!A ? `<button data-oly="hesap">👤 Katılmak için hesap aç</button>` : kat ? `<button data-oly="ekran">🏅 Olimpiyat sayfası</button>` : `<button data-oly="katil">✅ Davetiyeyi kabul et</button>`}</div>`;
    else if (O.durum === 'lobi') ic = `<p>⏳ Lobi açık! Başlamasına <b>${geriSay(O.bas - Date.now())}</b>${sayi ? ` · ${sayi} kişi hazır` : ''}</p><div class="bt"><button data-oly="${kat ? 'ekran' : A ? 'katil' : 'hesap'}">${kat ? '🏁 Lobiye gir' : A ? '✅ Katıl ve lobiye gir' : '👤 Hesap aç'}</button></div>`;
    else if (O.durum === 'yarisma') ic = `<p>🏁 Olimpiyat şu an sürüyor!</p><div class="bt"><button data-oly="ekran">${kat && !(so && so.bitti) ? '▶ Hemen başla' : '📊 Canlı sıralama'}</button></div>`;
    else ic = `<p>🏆 Bu haftanın sonuçları açıklandı. Sonraki olimpiyat Cumartesi 20.00'de.</p><div class="bt"><button data-oly="ekran">📊 Sonuçlar</button></div>`;
    return `<div class="olyK"><h3>🏅 Safari Olimpiyatları</h3>${ic}</div>`;
  }
  function olyKartBagla(root) {
    root.querySelectorAll('[data-oly]').forEach(x => x.onclick = async () => {
      const k = x.dataset.oly;
      if (k === 'hesap') { closeModal(); return $('btnAcc') && $('btnAcc').click(); }
      if (k === 'katil') { x.disabled = true; try { await api('/api/sosyal', { k: 'oly_katil', g: sinif() }); sndOk && sndOk(); svAt = 0; await yukle(true); floatText('🏅 Davetiye kabul edildi!'); }
        catch (e) { x.disabled = false; return bildir(e.message, { emoji: '🏅', baslik: 'Safari Olimpiyatları' }); } }
      closeModal(); olyEkran();
    });
  }
  let olyTik = 0;
  async function olyEkran() {
    if (window.DERS) { location.href = '/?ders=mat'; return; }
    stopTimer && stopTimer(); Q = null; closeModal(); clearInterval(olyTik);
    const A = auth(); await yukle(true);
    const ciz2 = async () => {
      const O = olimpiyat(), so = SV.olimpiyat && SV.olimpiyat.oid === O.oid ? SV.olimpiyat : {}, g = so.grup || grupOf(sinif());
      if (!view.querySelector('#olyV')) { clearInterval(olyTik); return; }
      let h = `<div class="olyK" style="text-align:center"><div style="font-size:56px">🏅</div><h3 style="font-size:24px">Safari Olimpiyatları</h3><p>Her Cumartesi 20.00 · 3 etap · ${SORU} soru · ${SURE / 6e4} dakika · ${GRUP_AD[g]} grubu</p></div>`;
      if (O.durum === 'davet' || O.durum === 'lobi') {
        h += `<div class="card" style="text-align:center"><div class="muted">Başlamasına</div><div style="font-size:44px;font-weight:900">${geriSay(O.bas - Date.now())}</div>
          ${so.sayi ? `<p>👥 ${so.sayi} kişi davetiyeyi kabul etti</p>` : ''}
          ${await maratonYukle(g).then(baslangic).catch(() => '')}
          ${!A ? `<button class="btn" data-oly="hesap">👤 Katılmak için hesap aç</button>` : so.katildi ? `<p>✅ Hazırsın! ${O.durum === 'lobi' ? 'Bu ekranda bekle, 20.00\'de kendiliğinden başlayacak.' : '19.50\'de lobi açılır. Bu ekranı açık tutarsan olimpiyat kendiliğinden başlar.'}</p>` : `<button class="btn" data-oly="katil">✅ Davetiyeyi kabul et</button>`}</div>`;
      } else if (O.durum === 'yarisma' && so.katildi && !so.bitti && B().olyBitti !== O.oid && Date.now() < O.bas + GEC_BASLA) {
        clearInterval(olyTik); return olyBasla(O, g);
      } else {
        const [r, m] = await Promise.all([api('/api/sosyal?o=sonuc&g=' + g).catch(() => null), O.durum === 'yarisma' ? maratonYukle(g) : null]);
        if (O.durum === 'yarisma') h += pist(m, null, 12);
        h += `<div class="card"><h3 style="margin:0 0 6px;text-align:center">${O.durum === 'yarisma' ? '📊 Canlı sıralama' : '🏆 Olimpiyat Sonuç Ekranı'} · ${GRUP_AD[g]}</h3>
          ${r && r.top.length ? kursu(r.top) : ''}${r && r.sayi ? `<p class="muted" style="text-align:center">👥 ${r.sayi} yarışmacı</p>` : ''}
          ${O.durum === 'yarisma' && so.katildi && !so.bitti && B().olyBitti !== O.oid ? `<p class="muted">Başlama süresi (20.05) geçti. Gelecek Cumartesi görüşürüz!</p>` : ''}
          ${O.durum === 'yarisma' && !so.katildi ? `<p class="muted">Bu hafta katılmadın. Gelecek Cumartesi için davetiyeni kabul etmeyi unutma!</p>` : ''}
          ${r && r.ben ? `<p><b>Senin sıran: #${r.ben.sira}</b> · ${r.ben.d}/${SORU} doğru · ${sure(r.ben.ms)}</p>` : ''}
          ${r && r.top.length ? r.top.map((x, i) => `<div class="olySira ${x.me ? 'me' : ''}"><span style="width:38px;text-align:center;font-size:${i < 3 ? 26 : 16}px">${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}</span><span style="font-size:24px">${emo(x.u)}</span><span style="flex:1">${esc(x.u)}</span><span>${x.d}/${SORU}</span><span class="muted">${sure(x.ms)}</span></div>`).join('') : '<p class="muted">Henüz sonuç yok.</p>'}
          <div class="sinifSec" style="grid-template-columns:repeat(4,1fr)">${[1, 2, 3, 4].map(n => `<button data-gg="${n}" class="${n === g ? 'on' : ''}" style="font-size:15px;min-height:44px">${GRUP_AD[n]}</button>`).join('')}</div></div>`;
      }
      const v = $('olyV'); if (!v) return; v.innerHTML = h;
      olyKartBagla(v);
      v.querySelectorAll('[data-gg]').forEach(x => x.onclick = async () => { so.grup = +x.dataset.gg; mrAt = 0; SV.olimpiyat = { ...(SV.olimpiyat || {}), oid: O.oid, grup: +x.dataset.gg }; await ciz2(); });
    };
    view.innerHTML = `<div id="olyV"></div><button class="btn ghost" onclick="home()">🗺️ Haritaya dön</button>`;
    window.scrollTo(0, 0);
    await ciz2();
    let n = 0;
    olyTik = setInterval(async () => { if (!$('olyV')) return clearInterval(olyTik); n++;
      const O = olimpiyat(); if (O.durum === 'lobi' && n % 10 === 0) await yukle(true);   // lobide 10 sn'de bir katılımcı sayısı
      if (O.durum === 'yarisma' && n % 15 === 0) await yukle(true);
      const sayac = O.durum === 'davet' || O.durum === 'lobi'; if (sayac || n % 15 === 0 || (O.durum === 'yarisma' && O.bas + 1500 > Date.now())) await ciz2(); }, 1000);
  }
  function olyBasla(O, g) {
    const seed = [...(O.oid + ':' + g)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const lo = g * 2 - 1, hi = g * 2, pool = TOPICS.filter(t => (GRADES[t.id] || 0) >= lo && (GRADES[t.id] || 0) <= hi && t.id !== 'zebra');
    const sorular = tohumlu(seed, () => Array.from({ length: SORU }, (_, i) => { const t = pool[Math.floor(Math.random() * pool.length)]; return soruUret(t, i < ETAP[0] ? 1 : i < ETAP[1] ? 2 : 3); })).filter(Boolean);
    const bitis = Math.min(Date.now() + SURE, O.bas + GEC_BASLA + SURE);
    let gon = 0, bekle = 0, sonP = 0, mtik = 0;
    const ciz = () => { const el = $('sqM'); if (el && oyun) el.innerHTML = pist(mr, oyun.d, 8); };
    const ilerle = () => { bekle = 0; if (sonP <= gon) return; gon = sonP; api('/api/sosyal', { k: 'oly_ilerle', p: gon }).catch(() => {}); };
    yarisma({ baslik: '🏅 Safari Olimpiyatları', sorular, bitis, etaplar: sorular.length === SORU ? ETAP : null,
      etapBitti: () => { clearTimeout(bekle); ilerle(); maratonYukle(g, true).then(ciz); },
      ust: g0 => { maratonYukle(g, true).then(ciz); mtik = setInterval(() => { if (oyun !== g0 || g0.bitti) return clearInterval(mtik); maratonYukle(g).then(ciz); }, 10e3); },
      onDogru: d => { sonP = d; ciz(); if (!bekle) bekle = setTimeout(ilerle, 5e3); },
      onBitti: async r => {
      clearInterval(mtik); clearTimeout(bekle);
      let sira = null, err = null;
      B().olyBitti = O.oid; save();   // aynı olimpiyat bir daha başlatılmasın
      try { const j = await api('/api/sosyal', { k: 'oly_sonuc', d: r.d, ms: Math.min(r.ms, SURE) }); sira = j.sira; } catch (e) { err = e.message; }
      svAt = 0; await yukle(true); sndWin && sndWin();
      openModal(`<div class="head"><div class="big">🏅</div><h2>Tebrikler, bitirdin!</h2><p><b>${r.d}/${sorular.length}</b> doğru · ${sure(r.ms)}</p>${sira ? `<p>Şu anki sıran: <b>#${sira}</b></p>` : ''}${err ? `<p class="muted">${esc(err)}</p>` : ''}<p class="muted">Herkes bitirince sıralama kesinleşir.</p></div>
        <button class="btn" id="olyS">🏆 Sonuç ekranı</button><button class="btn ghost" onclick="closeModal();home()">Haritaya dön</button>`);
      $('olyS').onclick = () => { closeModal(); olyEkran(); };
    } });
  }

  // ------------------------------------------------ ana sayfa: Cumartesi davetiye bandı
  const _home = home;
  home = function () {
    const r = _home.apply(this, arguments);
    try {
      const O = olimpiyat(), so = SV.olimpiyat && SV.olimpiyat.oid === O.oid ? SV.olimpiyat : {};
      if (O.davetGunu && O.durum !== 'sonuc' && !view.querySelector('.olyBan') && view.querySelector('.hello')) {
        const t = O.durum === 'yarisma' ? '🏁 Olimpiyat şu an sürüyor!' : so.katildi ? `✅ Hazırsın! Başlamasına ${geriSay(O.bas - Date.now())}` : `Bu akşam 20.00 · davetiyeni kabul et`;
        const ban = document.createElement('button'); ban.className = 'olyBan';
        ban.innerHTML = `<b>🏅</b><span><strong>Safari Olimpiyatları</strong>${t}</span><i style="font-style:normal;font-size:24px">▶</i>`;
        ban.onclick = () => { sndTap && sndTap(); olyEkran(); };
        const ref = view.querySelector('.goNext') || view.querySelector('.hello'); ref.after(ban);
      }
    } catch (e) {}
    rozet();
    return r;
  };

  // ------------------------------------------------ zamanlama
  setTimeout(() => { yukle(); rozet(); }, 4000);
  setInterval(() => { if (document.visibilityState === 'visible') yukle(); }, 180e3);
  setInterval(rozet, 60e3);
  // Olimpiyat başladığında katılan kişi başka ekrandaysa (soru çözmüyorsa) haber ver
  let haber = '';
  setInterval(() => {
    const O = olimpiyat(), so = SV.olimpiyat && SV.olimpiyat.oid === O.oid ? SV.olimpiyat : null;
    if (!so || !so.katildi || so.bitti || B().olyBitti === O.oid || O.durum !== 'yarisma' || Date.now() > O.bas + GEC_BASLA || haber === O.oid) return;
    if ($('olyV') || (oyun && !oyun.bitti) || (typeof Q !== 'undefined' && Q)) return;
    haber = O.oid; sndWin && sndWin();
    openModal(`<div class="head"><div class="big">🏁</div><h2>Safari Olimpiyatları başladı!</h2><p>20.05'e kadar başlayabilirsin. Hazırsan hadi!</p></div>
      <button class="btn" id="olyGo">▶ Başla</button><button class="btn ghost" onclick="closeModal()">Daha sonra</button>`);
    $('olyGo').onclick = () => { closeModal(); olyEkran(); };
  }, 3000);
  window.olimpiyatEkrani = olyEkran; window.bildirimPaneli = panel;
  if (view.querySelector('.hello')) home();
})();
