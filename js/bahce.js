'use strict';
/* Safari Bahçem — kendi hayvanat bahçeni kur (eski "Hayvanat Bahçem" sayfasının yerine).
   - Kareli arazi: çit alanı, yol, ağaç, çiçek, bank, çeşme, dondurmacı… yerleştirilir, taşınır, satılır.
   - Hayvanlar derslerden gelir: bir konuda en az 1 ⭐ alınca o konunun hayvanı bahçeye konabilir (her çit alanına bir hayvan).
   - Para (💰): soru çözdükçe kazanılır (her tur sonunda) + mutlu hayvanlar zamanla para üretir (üstündeki 💰'e dokun, topla).
   - Besleme: hayvan acıkınca (🍖) kendi konusundan kısa bir soruyu doğru cevaplayarak beslenir. Aç hayvan para üretmez.
   - Ziyaretçiler bahçede dolaşır; dokununca arada bahşiş bırakır. Süsler bahçe güzelliğini ve geliri artırır.
   - Veri S.bh içinde: yerel kayıt ve bulut hesabıyla kendiliğinden senkronlanır. (en son yüklenir) */
(function () {
  const COLS = 6, START_ROWS = 6, MAX_ROWS = 14;
  const HUNGRY_AFTER = 6 * 3600e3;          // 6 saat sonra acıkır
  const EARN_EVERY = 4 * 60e3;              // mutlu hayvan 4 dakikada 1 💰
  const CAP = 15;                           // bir hayvanda birikebilecek en çok para
  const SHOP = [
    { id: 'hab', e: '🟫', name: T('Çit alanı'), cost: 20, note: T('Hayvanlar buraya konur') },
    { id: 'path', e: '🟨', name: T('Yol'), cost: 1, note: T('Ziyaretçiler yürür') },
    { id: 'flower', e: '🌷', name: T('Çiçek'), cost: 3, deco: 1 },
    { id: 'bush', e: '🌿', name: T('Çalı'), cost: 4, deco: 1 },
    { id: 'tree', e: '🌳', name: T('Ağaç'), cost: 6, deco: 1 },
    { id: 'palm', e: '🌴', name: T('Palmiye'), cost: 8, deco: 1 },
    { id: 'bench', e: '🪑', name: T('Bank'), cost: 8, deco: 1 },
    { id: 'rock', e: '🪨', name: T('Kaya'), cost: 5, deco: 1 },
    { id: 'pond', e: '💧', name: T('Gölet'), cost: 15, deco: 2 },
    { id: 'ice', e: '🍦', name: T('Dondurmacı'), cost: 25, deco: 3, note: T('Ziyaretçiler daha çok bahşiş bırakır') },
    { id: 'fountain', e: '⛲', name: T('Çeşme'), cost: 30, deco: 3 },
    { id: 'balloon', e: '🎈', name: T('Balon standı'), cost: 20, deco: 2 },
  ];
  const ITEM = Object.fromEntries(SHOP.map(x => [x.id, x]));
  const VISITORS = ['🧒', '👧', '👦', '👩', '👨', '👵', '👴', '🧑‍🦱', '👩‍🦰', '🧔'];

  const B = () => {
    if (!S.bh || typeof S.bh !== 'object') {
      // Başlangıç bahçesi: ortada bir yol, iki çit alanı ve 40 💰
      const t = {}; for (let x = 0; x < COLS; x++) t[x + ',2'] = { t: 'path' };
      t['1,1'] = { t: 'hab' }; t['4,1'] = { t: 'hab' }; t['0,0'] = { t: 'tree' }; t['5,4'] = { t: 'flower' };
      S.bh = { coins: 40, rows: START_ROWS, tiles: t, earned: 0, hello: 0 };
    }
    const b = S.bh; b.tiles = b.tiles || {}; b.rows = Math.max(START_ROWS, Math.min(MAX_ROWS, b.rows || START_ROWS)); b.coins = Math.max(0, Math.floor(b.coins || 0));
    return b;
  };
  const now = () => Date.now();
  const earnedAnimals = () => TOPICS.filter(t => (S.stars[t.id] || 0) >= 1);
  const placedIds = () => new Set(Object.values(B().tiles).filter(x => x.a).map(x => x.a));
  const topicOf = id => TOPICS.find(t => t.id === id);
  const decoCount = () => Object.values(B().tiles).reduce((n, x) => n + ((ITEM[x.t] && ITEM[x.t].deco) || 0), 0);
  const bonus = () => Math.min(.5, decoCount() * .05);           // süs başına %5, en çok %50
  const hungry = c => !c.f || now() - c.f > HUNGRY_AFTER;
  // Birikmiş para: yalnızca tok olunan süre boyunca birikir
  function ready(c) {
    if (!c.a) return 0;
    const from = c.c || c.f || now(), until = Math.min(now(), (c.f || 0) + HUNGRY_AFTER);
    if (until <= from) return 0;
    return Math.min(CAP, Math.floor((until - from) / EARN_EVERY * (1 + bonus())));
  }
  const happyCount = () => Object.values(B().tiles).filter(c => c.a && !hungry(c)).length;

  // ---------------------------------------------------------------- stiller
  const css = document.createElement('style');
  css.textContent = `
  .bh-top{display:flex;align-items:center;gap:8px;justify-content:space-between;margin:4px 0 8px}
  .bh-coin{background:#fff3c4;border-radius:16px;padding:6px 12px;font-weight:800;font-size:20px;box-shadow:0 3px 0 #f0d98a}
  .bh-info{font-size:13px;color:var(--muted);text-align:right;line-height:1.2}
  .bh-say{background:#fff;border-radius:16px;padding:8px 12px;font-size:15px;box-shadow:0 3px 0 var(--line);margin:0 0 8px;min-height:22px}
  .bh-wrap{position:relative;margin:0 auto;border-radius:18px;overflow:hidden;box-shadow:0 6px 0 rgba(0,0,0,.12);border:4px solid #7cb860}
  .bh-grid{display:grid;background:#8fd16a}
  .bh-t{position:relative;display:flex;align-items:center;justify-content:center;font-size:calc(var(--ts) * .62);line-height:1;user-select:none;cursor:pointer}
  .bh-t:nth-child(odd){background:rgba(255,255,255,.06)}
  .bh-t.path{background:#f1dca0;box-shadow:inset 0 0 0 1px rgba(160,120,40,.12)}
  .bh-t.hab{background:#c9e9a8;box-shadow:inset 0 0 0 4px #a8763e,inset 0 0 0 6px #d9b27a}
  .bh-t.sel{outline:4px solid var(--pri);outline-offset:-4px;z-index:2}
  .bh-t.can{box-shadow:inset 0 0 0 3px rgba(255,255,255,.75)}
  .bh-t .an{font-size:calc(var(--ts) * .66);animation:bhb 2.6s ease-in-out infinite}
  .bh-t .bub{position:absolute;top:-2px;right:-2px;font-size:calc(var(--ts) * .34);background:#fff;border-radius:50%;width:calc(var(--ts) * .46);height:calc(var(--ts) * .46);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(0,0,0,.15);animation:bhp 1.2s ease-in-out infinite;z-index:3}
  .bh-t.hungry .an{filter:saturate(.5);animation:none}
  .bh-vis{position:absolute;font-size:22px;transition:left 2.4s linear,top 2.4s linear;pointer-events:auto;cursor:pointer;z-index:4;filter:drop-shadow(0 2px 0 rgba(0,0,0,.15))}
  .bh-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
  .bh-tools button{background:#fff;border-radius:16px;padding:8px 4px;font-weight:800;font-size:13px;box-shadow:0 4px 0 var(--line);display:flex;flex-direction:column;align-items:center;gap:2px}
  .bh-tools button b{font-size:24px;font-weight:400}
  .bh-tools button.on{background:var(--pri);color:#fff;box-shadow:0 4px 0 var(--pri2)}
  .bh-shop{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
  .bh-shop button{background:#fff;border:2px solid var(--line);border-radius:16px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;font-weight:700;font-size:13px;gap:2px}
  .bh-shop button b{font-size:30px;font-weight:400;line-height:1.1}
  .bh-shop button i{font-style:normal;color:#9a6b00;font-weight:800}
  .bh-shop button[disabled]{opacity:.45}
  .bh-ans{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
  .bh-ans button{background:#fff;border:3px solid var(--line);border-radius:16px;padding:12px 4px;font-size:22px;font-weight:800}
  .bh-ans button.ok{border-color:var(--ok);background:var(--okbg)}.bh-ans button.no{border-color:var(--bad);background:var(--badbg)}
  @keyframes bhb{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  @keyframes bhp{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- tur sonunda para
  const _finish = finish;
  finish = function () {
    const q = Q; const gain = q ? Math.max(1, Math.round((q.correct || 0) * 2)) : 0;
    const r = _finish.apply(this, arguments);
    if (q && gain) { const b = B(); b.coins += gain; b.earned = (b.earned || 0) + gain; save(); setTimeout(() => floatText(T`+${gain} 💰 bahçen için`), 900); }
    return r;
  };

  // ---------------------------------------------------------------- bahçe ekranı
  let tool = null, sel = null, visT = 0;
  const say = t => { const e = $('bhSay'); if (e) e.innerHTML = t; };
  function tileSize() { const w = Math.min(view.clientWidth || 360, 560) - 8; return Math.max(40, Math.min(78, Math.floor(w / COLS))); }

  function bahce() {
    stopTimer(); Q = null; closeModal();
    const b = B(), ts = tileSize();
    const firstTime = !b.hello; if (firstTime) { b.hello = 1; save(); }
    const placed = placedIds(), waiting = earnedAnimals().filter(t => !placed.has(t.id));
    view.innerHTML = T`<div class="bh-top"><div class="bh-coin" id="bhCoin">💰 ${b.coins}</div>
      <div class="bh-info">🐾 ${placed.size} hayvan · 😊 ${happyCount()} mutlu<br>🌸 Güzellik +%${Math.round(bonus() * 100)}</div></div>
      <div class="bh-say" id="bhSay"></div>
      <div class="bh-wrap" id="bhWrap" style="width:${ts * COLS + 8}px;--ts:${ts}px"><div class="bh-grid" id="bhGrid" style="grid-template-columns:repeat(${COLS},${ts}px);grid-auto-rows:${ts}px"></div></div>
      <div class="bh-tools">
        <button data-tool="shop"><b>🏪</b>Mağaza</button>
        <button data-tool="animal"><b>🐾</b>Hayvan koy${waiting.length ? ` (${waiting.length})` : ''}</button>
        <button data-tool="move"><b>✋</b>Taşı</button>
        <button data-tool="sell"><b>🏷️</b>Sat</button>
      </div>
      <button class="btn ghost" id="bhGrow">🧱 Arazi genişlet (${growCost()} 💰)</button>`;
    drawGrid();
    view.querySelectorAll('[data-tool]').forEach(btn => btn.onclick = () => { sndTap && sndTap(); pickTool(btn.dataset.tool); });
    $('bhGrow').onclick = grow;
    if (b.rows >= MAX_ROWS) $('bhGrow').style.display = 'none';
    tool = null; sel = null; paintTools();
    say(firstTime ? T`Hoş geldin! Burası senin <b>safari bahçen</b> 🦁 Soru çözdükçe 💰 kazanırsın. Derslerde yıldız aldığın hayvanları <b>çit alanlarına</b> koy, onları besle, ziyaretçiler gelsin!`
      : waiting.length ? T`🐾 Bahçene gelmeyi bekleyen <b>${waiting.length}</b> hayvan var. "Hayvan koy"a dokun!`
      : !placed.size ? T`Henüz hayvanın yok. Bir konuda ⭐ kazan, o konunun hayvanı bahçene gelsin!`
      : T`Hayvanlarının üstündeki 💰'lere dokunarak para topla. 🍖 görürsen o hayvan acıkmıştır!`);
    startVisitors();
    window.scrollTo(0, 0);
  }

  function drawGrid() {
    const b = B(), g = $('bhGrid'); if (!g) return;
    let h = '';
    for (let y = 0; y < b.rows; y++) for (let x = 0; x < COLS; x++) {
      const k = x + ',' + y, c = b.tiles[k];
      let cls = 'bh-t', inner = '';
      if (c) {
        cls += ' ' + c.t;
        if (c.t === 'hab') {
          if (c.a) {
            const t = topicOf(c.a), hu = hungry(c), r = ready(c);
            if (hu) cls += ' hungry';
            inner = `<span class="an">${t ? t.emoji : '🐾'}</span>${hu ? '<span class="bub">🍖</span>' : r >= 3 ? '<span class="bub">💰</span>' : ''}`;
          }
        } else if (c.t !== 'path') inner = ITEM[c.t] ? ITEM[c.t].e : '';
      }
      if (sel === k) cls += ' sel';
      if (canTarget(k)) cls += ' can';
      h += `<div class="${cls}" data-k="${k}">${inner}</div>`;
    }
    g.innerHTML = h;
    g.querySelectorAll('.bh-t').forEach(el => el.onclick = () => tap(el.dataset.k));
    const coin = $('bhCoin'); if (coin) coin.textContent = '💰 ' + b.coins;
  }
  function canTarget(k) {
    const c = B().tiles[k];
    if (!tool) return false;
    if (tool.buy) return !c;
    if (tool.place) return c && c.t === 'hab' && !c.a;
    if (tool.id === 'move') return sel ? !c : !!c;
    if (tool.id === 'sell') return !!c;
    return false;
  }
  function paintTools() {
    view.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', !!tool && (tool.id === b.dataset.tool || (b.dataset.tool === 'shop' && tool.buy) || (b.dataset.tool === 'animal' && tool.place))));
  }
  function setTool(t, msg) { tool = t; sel = null; paintTools(); drawGrid(); if (msg) say(msg); }

  function pickTool(id) {
    if (tool && (tool.id === id || (id === 'shop' && tool.buy) || (id === 'animal' && tool.place))) { setTool(null, T('Bahçende dolaş, hayvanlarına dokun 🐾')); return; }
    if (id === 'shop') return shop();
    if (id === 'animal') return animalPicker();
    if (id === 'move') return setTool({ id: 'move' }, T('✋ Taşımak istediğin şeye dokun, sonra boş bir yere dokun.'));
    if (id === 'sell') return setTool({ id: 'sell' }, T('🏷️ Satmak istediğin şeye dokun (parasının yarısı geri gelir).'));
  }

  function shop() {
    const b = B();
    openModal(T`<div class="head"><div class="big">🏪</div><h2>Mağaza</h2><p class="muted">Paran: <b>💰 ${b.coins}</b> · Soru çözdükçe para kazanırsın</p></div>
      <div class="bh-shop">${SHOP.map(x => `<button data-buy="${x.id}" ${b.coins < x.cost ? 'disabled' : ''}><b>${x.e}</b>${x.name}<i>💰 ${x.cost}</i></button>`).join('')}</div>
      <p class="muted" style="font-size:13px;margin:4px 0">🌸 Süsler bahçenin güzelliğini artırır: hayvanlar daha çok para üretir.</p>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    document.querySelectorAll('[data-buy]').forEach(btn => btn.onclick = () => {
      const it = ITEM[btn.dataset.buy]; closeModal();
      setTool({ id: 'buy', buy: it.id }, T`${it.e} <b>${it.name}</b> nereye konsun? Boş bir yere dokun. (💰 ${it.cost}) ${it.note ? '· ' + it.note : ''}`);
    });
  }

  function animalPicker() {
    const placed = placedIds(), list = earnedAnimals().filter(t => !placed.has(t.id));
    const freeHab = Object.values(B().tiles).some(c => c.t === 'hab' && !c.a);
    if (!earnedAnimals().length) { bildir(T('Henüz hiç hayvanın yok. Bir konuda en az 1 ⭐ kazanınca o konunun hayvanı bahçene gelebilir!'), { emoji: '🐾', baslik: T('Hayvan yok') }); return; }
    if (!list.length) { bildir(T('Kazandığın bütün hayvanlar bahçende! Yeni hayvan için başka konularda ⭐ kazan.'), { emoji: '🎉', baslik: T('Hepsi bahçede') }); return; }
    openModal(T`<div class="head"><div class="big">🐾</div><h2>Hangi hayvanı koyalım?</h2>
      <p class="muted">${freeHab ? T('Sonra boş bir çit alanına dokun.') : T('Önce mağazadan bir 🟫 çit alanı al!')}</p></div>
      <div class="bh-shop">${list.map(t => `<button data-an="${t.id}" ${freeHab ? '' : 'disabled'}><b>${t.emoji}</b>${esc((t.animal || '').split(' ')[0])}<i style="color:var(--muted);font-weight:600">${esc(t.name)}</i></button>`).join('')}</div>
      ${freeHab ? '' : T`<button class="btn" id="bhGoShop">🏪 Mağazaya git</button>`}
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    if ($('bhGoShop')) $('bhGoShop').onclick = () => { closeModal(); shop(); };
    document.querySelectorAll('[data-an]').forEach(btn => btn.onclick = () => {
      const t = topicOf(btn.dataset.an); closeModal();
      setTool({ id: 'place', place: t.id }, T`${t.emoji} <b>${esc(t.animal)}</b> hangi çit alanına gitsin? Boş bir 🟫 alana dokun.`);
    });
  }

  function tap(k) {
    const b = B(), c = b.tiles[k];
    if (tool && tool.buy) {
      const it = ITEM[tool.buy];
      if (c) { say(T('Orası dolu. Boş bir yere dokun.')); return; }
      if (b.coins < it.cost) { setTool(null, T`Paran yetmiyor 💰 ${b.coins}/${it.cost}. Soru çözerek para kazan!`); return; }
      b.coins -= it.cost; b.tiles[k] = { t: it.id }; save(); sndOk && sndOk(); drawGrid();
      say(b.coins >= it.cost ? T`${it.e} Yerleşti! Bir tane daha koymak için başka bir yere dokun, bitince aracı kapat.` : T`${it.e} Yerleşti!`);
      if (b.coins < it.cost) { tool = null; paintTools(); drawGrid(); }
      refreshInfo(); return;
    }
    if (tool && tool.place) {
      if (!c || c.t !== 'hab' || c.a) { say(T('Hayvan yalnızca boş bir 🟫 çit alanına konabilir.')); return; }
      const t = topicOf(tool.place);
      c.a = t.id; c.f = now(); c.c = now(); save(); sndWin && sndWin(); confetti && confetti([t.emoji, '🎉', '⭐']);
      setTool(null, T`${t.emoji} ${esc(t.animal)} yeni evine yerleşti! Karnı tok, mutlu 😊`); refreshInfo(); return;
    }
    if (tool && tool.id === 'move') {
      if (!sel) { if (!c) return; sel = k; drawGrid(); say(T('Şimdi boş bir yere dokun.')); return; }
      if (k === sel) { sel = null; drawGrid(); return; }
      if (c) { sel = k; drawGrid(); return; }
      b.tiles[k] = b.tiles[sel]; delete b.tiles[sel]; sel = null; save(); sndTap && sndTap(); drawGrid(); say(T('Taşındı ✋')); return;
    }
    if (tool && tool.id === 'sell') {
      if (!c) return;
      const it = ITEM[c.t], back = Math.floor((it ? it.cost : 0) / 2);
      const what = c.a ? T`${topicOf(c.a).emoji} hayvanlı çit alanı (hayvan listene geri döner)` : it ? `${it.e} ${it.name}` : '';
      onayla(T`${what} satılsın mı? 💰 ${back} geri alırsın.`, { emoji: '🏷️', baslik: T('Satılsın mı?'), evet: T('Sat') }).then(ok => {
        if (!ok) return;
        if (c.a) { const r = ready(c); b.coins += r; }
        delete b.tiles[k]; b.coins += back; save(); bahce(); pickTool('sell');
      });
      return;
    }
    // araç yok: hayvanla ilgilen
    if (c && c.t === 'hab') {
      if (!c.a) { animalPicker(); return; }
      if (hungry(c)) { feed(k); return; }
      const r = ready(c);
      if (r > 0) { c.c = now(); b.coins += r; save(); sndOk && sndOk(); floatText('+' + r + ' 💰'); drawGrid(); refreshInfo(); say(T`${topicOf(c.a).emoji} ${r} 💰 topladın!`); return; }
      const t = topicOf(c.a), left = Math.max(0, Math.ceil((HUNGRY_AFTER - (now() - c.f)) / 3600e3));
      say(T`${t.emoji} <b>${esc(t.animal)}</b> çok mutlu 😊 Yaklaşık ${left} saat sonra acıkacak. Para birikince üstünde 💰 çıkar.`);
      return;
    }
    if (c && ITEM[c.t] && c.t !== 'path') say(T`${ITEM[c.t].e} ${ITEM[c.t].name}. Taşımak ya da satmak için alttaki araçları kullan.`);
  }

  // Besleme: hayvanın kendi konusundan kısa bir soru (şıklı)
  function feed(k) {
    const c = B().tiles[k], t = topicOf(c.a);
    let q = null;
    for (let i = 0; i < 12 && !q; i++) { try { const x = t.gen(1); if (x && (x.choices || Number.isFinite(x.ans))) q = x; } catch (e) {} }
    if (!q) { c.f = now(); c.c = now(); save(); drawGrid(); return; }
    let opts;
    if (q.choices) opts = q.choices.map(ch => ({ h: ch.h, ok: ch.ok }));
    else {
      const a = q.ans, set = new Set([a]); const step = Math.max(1, Math.round(Math.abs(a) * .2));
      while (set.size < 3) { const d = (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)) * step; const v = Number.isInteger(a) ? a + d : Math.round((a + d / 10) * 100) / 100; if (v >= 0) set.add(v); }
      opts = [...set].map(v => ({ h: Number.isInteger(v) ? String(v) : dec(v), ok: v === a }));
    }
    shuffle(opts);
    openModal(T`<div class="head"><div class="big">${t.emoji}🍖</div><h2>${esc((t.animal || '').split(' ')[0])} acıktı!</h2>
      <p class="muted">Doğru cevabı bul, karnını doyur:</p><div class="qtext" style="font-size:26px;font-weight:800;margin:6px 0">${q.q}</div>${q.vis ? `<div class="vis">${q.vis}</div>` : ''}</div>
      <div class="bh-ans">${opts.map((o, i) => `<button data-i="${i}">${o.h}</button>`).join('')}</div>
      <button class="btn ghost" onclick="closeModal()" style="margin-top:10px">Sonra</button>`);
    document.querySelectorAll('.bh-ans button').forEach(btn => btn.onclick = () => {
      const o = opts[+btn.dataset.i];
      if (o.ok) {
        btn.classList.add('ok'); sndOk && sndOk(); c.f = now(); c.c = now(); B().coins += 2; save();
        setTimeout(() => { closeModal(); drawGrid(); refreshInfo(); say(T`${t.emoji} Afiyet olsun! Karnı doydu, yine para üretiyor. (+2 💰)`); confetti && confetti([t.emoji, '🍖', '💚']); }, 600);
      } else { btn.classList.add('no'); btn.disabled = true; sndBad && sndBad(); }
    });
  }

  function growCost() { return 40 + (B().rows - START_ROWS) * 20; }
  function grow() {
    const b = B(), cost = growCost();
    if (b.rows >= MAX_ROWS) return;
    if (b.coins < cost) { bildir(T`Arazi genişletmek için 💰 ${cost} gerekiyor, sende 💰 ${b.coins} var. Soru çözerek para kazan!`, { emoji: '🧱', baslik: T('Para yetmiyor') }); return; }
    onayla(T`Bahçene yeni bir sıra arazi eklensin mi? (💰 ${cost})`, { emoji: '🧱', baslik: T('Arazi genişlet'), evet: T('Genişlet') }).then(ok => {
      if (!ok) return; b.coins -= cost; b.rows++; save(); bahce(); say(T('🧱 Bahçen büyüdü!'));
    });
  }
  function refreshInfo() {
    const b = B(), coin = $('bhCoin'); if (coin) coin.textContent = '💰 ' + b.coins;
    const info = view.querySelector('.bh-info'); if (info) info.innerHTML = T`🐾 ${placedIds().size} hayvan · 😊 ${happyCount()} mutlu<br>🌸 Güzellik +%${Math.round(bonus() * 100)}`;
  }

  // ---------------------------------------------------------------- ziyaretçiler
  function startVisitors() {
    clearInterval(visT);
    const wrap = $('bhWrap'); if (!wrap) return;
    const b = B(), ts = tileSize();
    const paths = Object.keys(b.tiles).filter(k => b.tiles[k].t === 'path');
    const n = Math.min(8, happyCount() * 2 + (decoCount() ? 1 : 0));
    if (!paths.length || !n) return;
    const pos = k => { const [x, y] = k.split(',').map(Number); return [x * ts + ts * .2 + Math.random() * ts * .3, y * ts + ts * .15 + Math.random() * ts * .3]; };
    const ice = Object.values(b.tiles).some(c => c.t === 'ice');
    const vs = [];
    for (let i = 0; i < n; i++) {
      const v = document.createElement('span'); v.className = 'bh-vis'; v.textContent = VISITORS[Math.floor(Math.random() * VISITORS.length)];
      const [l, t] = pos(paths[Math.floor(Math.random() * paths.length)]); v.style.left = l + 'px'; v.style.top = t + 'px';
      v.onclick = e => {
        e.stopPropagation();
        if (v.dataset.tip) return;
        v.dataset.tip = 1;
        if (Math.random() < (ice ? .7 : .45)) { B().coins += 1; save(); refreshInfo(); floatText('+1 💰'); sndOk && sndOk(); v.textContent = '😄'; }
        else v.textContent = '👋';
        setTimeout(() => v.remove(), 900);
      };
      wrap.appendChild(v); vs.push(v);
    }
    visT = setInterval(() => {
      if (!document.body.contains(wrap)) { clearInterval(visT); return; }
      vs.forEach(v => { if (!v.isConnected) return; const [l, t] = pos(paths[Math.floor(Math.random() * paths.length)]); v.style.left = l + 'px'; v.style.top = t + 'px'; });
    }, 2600);
    setTimeout(() => vs.forEach(v => { const [l, t] = pos(paths[Math.floor(Math.random() * paths.length)]); v.style.left = l + 'px'; v.style.top = t + 'px'; }), 60);
  }
  // Ekranda kalırken para baloncukları görünsün
  setInterval(() => { if ($('bhGrid') && !tool && document.visibilityState === 'visible') { drawGrid(); refreshInfo(); } }, 30000);

  // ---------------------------------------------------------------- eski "Hayvanat Bahçem"in yerine
  zoo = bahce;
  window.bahce = bahce;
  const navBtn = document.querySelector('#nav [data-n="zoo"]');
  if (navBtn) { navBtn.innerHTML = `<b>🦁</b>${T('Bahçem')}`; navBtn.onclick = () => { sndTap && sndTap(); bahce(); document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === navBtn)); }; }
  // Haritada yeni hayvan kazanılınca bahçeye çağır
  const _home = home;
  home = function () {
    _home.apply(this, arguments);
    const placed = placedIds(), waiting = earnedAnimals().filter(t => !placed.has(t.id)).length;
    const hello = view.querySelector('.hello');
    if (hello && !$('bhBan') && (waiting || placed.size)) {
      const hungryN = Object.values(B().tiles).filter(c => c.a && hungry(c)).length;
      hello.insertAdjacentHTML('afterend', T`<button class="ctban" id="bhBan" style="background:linear-gradient(90deg,#e7f8d9,#fff7d6)"><div class="e">🦁</div><div style="flex:1"><b>Safari Bahçem · 💰 ${B().coins}</b><small>${waiting ? T`${waiting} hayvan bahçene gelmeyi bekliyor!` : hungryN ? T`${hungryN} hayvanın acıktı 🍖` : T('Hayvanların mutlu, para birikti mi bak!')}</small></div><span style="font-size:22px">▶</span></button>`);
      $('bhBan').onclick = () => { sndTap && sndTap(); bahce(); };
    }
  };
  if (view.querySelector('.region')) home();
})();
