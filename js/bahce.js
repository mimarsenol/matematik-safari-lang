'use strict';
/* Safari Bahçem v2 — çizimli hayvanat bahçesi oyunu (eski "Hayvanat Bahçem" sayfasının yerine).
   - Park: arsalar üzerinde her türün kendi yaşam alanı (savan, tropik orman, buzul, çiftlik, gölet, koru, deniz, çöl,
     böcek bahçesi, dağ, dino vadisi, gizemli ada). Hepsi SVG ile çizilir; hayvanlar içinde dolaşır.
   - Hayvanlar derslerden gelir: bir konuda ⭐ alınca o türden bir ÇİFT bahçeye gelmeyi bekler; boş arsaya yerleştirilir.
   - Yem (🥕) ve para (💰) soru çözerek kazanılır. Beslenen hayvanlar mutlu olur; mutlu evler bağış kutusunu doldurur.
   - Çoğalma: mutlu ve yeri olan bir evde iki yetişkin varsa yuva kurulur (🥚), süre dolunca yavru doğar, sonra büyür.
   - Evi büyüt: daha çok hayvan sığar. Arsa aç: park büyür. Düzenle: iki arsanın yerini değiştir.
   - 🧪 Laboratuvar: iki farklı türü birleştir (3 soruluk deney) → karma hayvan doğar, Gizemli Ada'da yaşar; 📖 Albüm.
   - Veri S.bh2 içinde (yerel kayıt + bulut). Eski S.bh bahçesi bir kez aktarılır. (en son yüklenir) */
(function () {
  const H = 3600e3, NOW = () => Date.now();
  const HAPPY_HOURS = 12;          // tok/mutlu 100 → 12 saatte 0
  const NEST_MS = 2 * H, GROW_MS = 12 * H;
  const CAP = [0, 2, 4, 6];        // ev seviyesi → kaç hayvan sığar
  const UP_COST = [0, 40, 90];     // seviye 1→2, 2→3
  const PLOT_COST = n => 30 + n * 25;
  const START_PLOTS = 4, MAX_PLOTS = 16;

  // ---------------------------------------------------------------- türler ve yaşam alanları
  const BIOME_OF = {
    '🦁': 'savan', '🐘': 'savan', '🦒': 'savan', '🐆': 'savan',
    '🐵': 'tropik', '🦜': 'tropik', '🐊': 'tropik', '🦎': 'tropik', '🐼': 'tropik', '🐨': 'tropik',
    '🐧': 'buzul', '🦭': 'buzul',
    '🐰': 'ciftlik', '🐥': 'ciftlik', '🐶': 'ciftlik', '🐱': 'ciftlik', '🐹': 'ciftlik', '🐓': 'ciftlik',
    '🐸': 'golet', '🦩': 'golet', '🐢': 'golet',
    '🦉': 'koru', '🦊': 'koru', '🐻': 'koru', '🐿️': 'koru', '🐺': 'koru', '🦔': 'koru',
    '🐬': 'deniz', '🐳': 'deniz', '🐙': 'deniz',
    '🐫': 'col', '🦘': 'col',
    '🐝': 'bocek', '🐜': 'bocek', '🐞': 'bocek', '🐛': 'bocek', '🦋': 'bocek',
    '🦅': 'dag', '🦖': 'dino'
  };
  const BIOME_NAME = { savan: T('Savan'), tropik: T('Tropik orman'), buzul: T('Buzul'), ciftlik: T('Çiftlik'), golet: T('Gölet'), koru: T('Koru'), deniz: T('Deniz havuzu'), col: T('Çöl'), bocek: T('Böcek bahçesi'), dag: T('Dağ'), dino: T('Dino vadisi'), gizem: T('Gizemli Ada') };
  const FOOD_EMOJI = { savan: '🍖', tropik: '🍌', buzul: '🐟', ciftlik: '🥕', golet: '🪰', koru: '🫐', deniz: '🐟', col: '🌵', bocek: '🌸', dag: '🍖', dino: '🥩', gizem: '✨' };
  const topicOf = id => TOPICS.find(t => t.id === id);
  const nameOf = id => { if (id && id.startsWith('hyb:')) { const h = lab()[id]; return h ? h.name : '?'; } const t = topicOf(id); return t ? (t.animal || '').split(' ')[0] : '?'; };
  const emojiOf = id => { if (id && id.startsWith('hyb:')) { const h = lab()[id]; return h ? h.e : '❓'; } const t = topicOf(id); return t ? t.emoji : '🐾'; };
  const biomeOf = id => id && id.startsWith('hyb:') ? 'gizem' : (BIOME_OF[emojiOf(id)] || 'ciftlik');

  // ---------------------------------------------------------------- SVG çizimler
  const fence = (c1, c2) => {   // ahşap çit (oval çevre)
    let s = `<ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="${c1}" stroke-width="5"/><ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="2 9"/>`;
    for (let i = 0; i < 16; i++) { const a = Math.PI * 2 * i / 16, x = 100 + Math.cos(a) * 92, y = 88 + Math.sin(a) * 44; if (y < 70) continue; s += `<rect x="${x - 2.5}" y="${y - 9}" width="5" height="12" rx="2" fill="${c1}"/>`; }
    return s;
  };
  const tree = (x, y, s, c = '#3f9e3f', t = '#8a5a2b') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-2" width="6" height="16" rx="2" fill="${t}"/><circle cx="0" cy="-10" r="13" fill="${c}"/><circle cx="-8" cy="-4" r="9" fill="${c}"/><circle cx="8" cy="-4" r="9" fill="${c}"/><circle cx="-3" cy="-14" r="6" fill="#ffffff" opacity=".18"/></g>`;
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="6" width="5" height="9" fill="#7a4a22"/><path d="M0-22L13 0H-13Z" fill="#2f7d4a"/><path d="M0-14L15 8H-15Z" fill="#348a52"/><path d="M0-30L10-12H-10Z" fill="#2a7043"/></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 16C2 6 1-6-2-16" stroke="#9a6b3a" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#2e9e55"><path d="M-2-16C-14-22-24-16-28-8C-18-14-10-13-2-16Z"/><path d="M-2-16C10-24 22-20 26-12C16-16 8-15-2-16Z"/><path d="M-2-16C-6-28 2-34 10-34C2-28 0-22-2-16Z"/><path d="M-2-16C-16-14-20-4-18 4C-14-6-8-12-2-16Z"/></g></g>`;
  const rock = (x, y, s, c = '#9aa3ad') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 6C-18-4-8-12 2-12C12-12 18-4 16 6Z" fill="${c}"/><path d="M-10-4C-6-9 2-10 6-8" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="-.6" y="0" width="1.2" height="6" fill="#3f8f3f"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 2.6}" cy="${Math.sin(a * Math.PI / 180) * 2.6}" r="2" fill="${c}"/>`).join('')}<circle r="1.4" fill="#ffd54a"/></g>`;
  const SCENE = {
    savan: () => `<defs><linearGradient id="gsv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d77b"/><stop offset="1" stop-color="#e2b04f"/></linearGradient></defs>
      <ellipse cx="100" cy="88" rx="92" ry="44" fill="url(#gsv)"/><path d="M22 92Q60 70 100 84T180 80" stroke="#d39b3b" stroke-width="10" fill="none" opacity=".35"/>
      <g transform="translate(150 60)"><rect x="-3" y="0" width="6" height="22" rx="2" fill="#7a5230"/><path d="M-26-2Q0-16 26-2Q0 4-26-2Z" fill="#7aa83a"/><path d="M-18-8Q0-18 18-8Q0-4-18-8Z" fill="#8fbf45"/></g>
      ${rock(48, 70, 1.3, '#c49a6c')}<ellipse cx="62" cy="108" rx="16" ry="5" fill="#6fb6e0"/>${fence('#a0703c', '#6b4421')}`,
    tropik: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#56b35a"/><ellipse cx="100" cy="92" rx="70" ry="28" fill="#67c46a"/>
      ${palm(36, 70, 1.1)}${palm(162, 66, 1.2)}${tree(124, 62, .9, '#2f9b4f')}<path d="M60 40Q64 60 58 74" stroke="#3a7d2e" stroke-width="2" fill="none"/><circle cx="58" cy="76" r="3" fill="#ff6b8a"/>
      <ellipse cx="96" cy="110" rx="20" ry="6" fill="#4aa6d9"/>${fence('#7d5a2e', '#4f3518')}`,
    buzul: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#eaf6ff"/><ellipse cx="88" cy="100" rx="34" ry="12" fill="#5fb3e8"/><ellipse cx="80" cy="97" rx="10" ry="3" fill="#bfe6ff"/>
      <g transform="translate(148 74)"><path d="M-22 10A22 22 0 0 1 22 10Z" fill="#fff" stroke="#bcd9ee" stroke-width="2"/><path d="M-8 10A8 9 0 0 1 8 10Z" fill="#7fb4d6"/><path d="M-20 2H20M-15-6H15" stroke="#cfe5f5" stroke-width="1.5"/></g>
      <path d="M30 76L40 60L48 76Z" fill="#fff" stroke="#cfe5f5"/><path d="M42 78L50 66L58 78Z" fill="#f4fbff" stroke="#cfe5f5"/>${fence('#9fb8c9', '#6d8597')}`,
    ciftlik: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#8fd16a"/><ellipse cx="100" cy="92" rx="72" ry="28" fill="#9ddb76"/>
      <g transform="translate(150 66)"><rect x="-18" y="-6" width="36" height="24" fill="#e0533d"/><path d="M-22-6L0-22L22-6Z" fill="#b8362a"/><rect x="-6" y="4" width="12" height="14" fill="#fff3e0"/><path d="M-6 4L6 18M6 4L-6 18" stroke="#e0533d" stroke-width="1.5"/></g>
      ${tree(40, 66, .9)}${flower(70, 104, '#ff7aa2')}${flower(80, 110, '#ffd54a')}${flower(120, 108, '#b48cff')}<g transform="translate(100 104)"><rect x="-10" y="-2" width="20" height="5" rx="2" fill="#c98b4b"/><path d="M-6-2Q-4-8-2-2M2-2Q4-9 6-2" stroke="#ff8c2a" stroke-width="3" stroke-linecap="round"/></g>${fence('#c08a4a', '#7a5226')}`,
    golet: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#7fca67"/><ellipse cx="100" cy="92" rx="62" ry="26" fill="#55aee0"/><ellipse cx="88" cy="86" rx="20" ry="6" fill="#89cdf2" opacity=".7"/>
      ${[[70, 98], [118, 102], [132, 88]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0L9 -4A9 5 0 1 1 9 4Z" fill="#3fa34d"/></g>`).join('')}<circle cx="132" cy="85" r="2.6" fill="#ff8fbf"/>
      ${[30, 36, 166, 172].map(x => `<path d="M${x} 92Q${x - 2} 74 ${x + 1} 62" stroke="#4f8a2b" stroke-width="2" fill="none"/><ellipse cx="${x + 1}" cy="62" rx="2" ry="5" fill="#8a5a2b"/>`).join('')}${fence('#8a6a3a', '#5a4220')}`,
    koru: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#6db35c"/><ellipse cx="100" cy="94" rx="70" ry="26" fill="#7cc06a"/>
      ${pine(34, 68, 1)}${pine(54, 60, .8)}${pine(164, 66, 1.1)}<g transform="translate(140 98)"><rect x="-16" y="-4" width="32" height="9" rx="4" fill="#8a5a2b"/><circle cx="16" cy=".5" r="4.5" fill="#c69060"/><circle cx="16" cy=".5" r="2" fill="#8a5a2b"/></g>
      <g transform="translate(100 66)"><path d="M-14 12V-2L0-12L14-2V12Z" fill="#b37a43"/><circle cy="2" r="5" fill="#4a2f17"/></g>${flower(74, 108, '#ffd54a')}${fence('#7a5230', '#4a3018')}`,
    deniz: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#f1dca0"/><ellipse cx="100" cy="90" rx="80" ry="36" fill="#2b8fd6"/><ellipse cx="100" cy="94" rx="62" ry="24" fill="#3aa6e8"/>
      ${[[60, 84], [130, 96], [104, 78], [148, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff" opacity=".7"/>`).join('')}<path d="M56 104Q60 94 64 104M60 104V96" stroke="#ff7a8a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M140 106q4-10 8 0" stroke="#ffb04a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M40 86Q70 80 100 86T160 86" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>${fence('#d8d8e0', '#9a9aa8')}`,
    col: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#f3c977"/><path d="M14 92Q50 74 90 88T186 84" fill="#e8b35d" opacity=".8"/>
      <g transform="translate(46 72)"><rect x="-4" y="-18" width="8" height="30" rx="4" fill="#4fa64f"/><rect x="-12" y="-8" width="6" height="12" rx="3" fill="#4fa64f"/><rect x="6" y="-12" width="6" height="12" rx="3" fill="#4fa64f"/></g>
      <g transform="translate(152 70)"><rect x="-3" y="-14" width="6" height="24" rx="3" fill="#5bb35b"/><rect x="3" y="-6" width="5" height="9" rx="2.5" fill="#5bb35b"/></g>${rock(120, 104, 1, '#c98d5a')}<circle cx="170" cy="40" r="0" />${fence('#b07a3a', '#7a4f20')}`,
    bocek: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#94d66c"/><ellipse cx="100" cy="92" rx="72" ry="28" fill="#a8e07c"/>
      ${[[40, 82, '#ff7aa2'], [52, 96, '#ffd54a'], [70, 108, '#b48cff'], [150, 84, '#ff9a3c'], [162, 98, '#ff7aa2'], [134, 108, '#6ec6ff'], [112, 112, '#ffd54a'], [86, 76, '#ff7aa2']].map(([x, y, c]) => flower(x, y, c)).join('')}
      <g transform="translate(148 62)"><rect x="-14" y="-4" width="28" height="18" rx="3" fill="#f2c14e"/><path d="M-14 2H14M-14 8H14" stroke="#c99a2a" stroke-width="1.5"/><path d="M-18-4L0-14L18-4Z" fill="#c99a2a"/></g>${fence('#9a7a3a', '#6a5220')}`,
    dag: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#a7c97f"/><path d="M30 98L72 42L114 98Z" fill="#8a94a6"/><path d="M60 58L72 42L84 58L76 54L70 60Z" fill="#fff"/><path d="M92 100L132 50L172 100Z" fill="#9aa4b6"/><path d="M122 62L132 50L142 62L136 58L130 64Z" fill="#fff"/>
      ${rock(70, 106, 1)}${pine(160, 92, .7)}${fence('#7a6a5a', '#4a3e32')}`,
    dino: () => `<ellipse cx="100" cy="88" rx="92" ry="44" fill="#8fbf5a"/><path d="M118 92L142 50H156L180 92Z" fill="#7a5a4a"/><path d="M142 50Q149 44 156 50L152 60Q149 56 146 60Z" fill="#ff6a3a"/><circle cx="150" cy="40" r="5" fill="#bbb" opacity=".6"/><circle cx="156" cy="30" r="7" fill="#ccc" opacity=".5"/>
      ${palm(40, 72, 1)}<g transform="translate(76 106)"><ellipse rx="12" ry="8" fill="#f5f0e0"/><ellipse rx="12" ry="8" fill="none" stroke="#d8cfb0"/><path d="M-8-2l3 3 3-4 3 4 3-3" stroke="#c9b98a" fill="none"/></g>${fence('#6a4a2a', '#3a2a18')}`,
    gizem: () => `<defs><radialGradient id="ggz"><stop offset="0" stop-color="#d9c2ff"/><stop offset="1" stop-color="#8f6fe0"/></radialGradient></defs><ellipse cx="100" cy="88" rx="92" ry="44" fill="url(#ggz)"/>
      ${[[44, 76], [156, 72], [130, 106]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0-14L6 0L0 8L-6 0Z" fill="#7fe8ff" stroke="#fff" stroke-width="1"/><path d="M0-14L3 0L0 8Z" fill="#fff" opacity=".4"/></g>`).join('')}
      ${[[70, 62], [120, 58], [96, 112], [160, 96], [40, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}<ellipse cx="100" cy="96" rx="18" ry="5" fill="#fff" opacity=".35"/>${fence('#6a4ab0', '#3a2a70')}`
  };
  const scene = b => `<svg viewBox="0 0 200 140" class="bz-svg" aria-hidden="true">${(SCENE[b] || SCENE.ciftlik)()}</svg>`;
  const lockedScene = () => `<svg viewBox="0 0 200 140" class="bz-svg" aria-hidden="true"><ellipse cx="100" cy="88" rx="92" ry="44" fill="#b9d99c"/><ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="#9fbf82" stroke-width="3" stroke-dasharray="6 6"/>${tree(46, 80, .8, '#7fb36a')}${rock(150, 96, .9, '#a9b19a')}</svg>`;
  const emptyScene = () => `<svg viewBox="0 0 200 140" class="bz-svg" aria-hidden="true"><ellipse cx="100" cy="88" rx="92" ry="44" fill="#c8e6a8"/><ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="#a0703c" stroke-width="4" stroke-dasharray="3 7"/><text x="100" y="96" text-anchor="middle" font-size="26">➕</text></svg>`;

  // ---------------------------------------------------------------- veri
  function D() {
    if (!S.bh2 || typeof S.bh2 !== 'object') {
      const old = S.bh || {};
      const d = { coins: Math.max(40, old.coins || 0), food: 10, plots: [], open: START_PLOTS, lab: {}, hello: 0, given: {} };
      // eski bahçedeki hayvanlar → çift olarak arsalara
      Object.values(old.tiles || {}).filter(c => c && c.a).forEach(c => { if (d.plots.length < START_PLOTS + 4) d.plots.push(newPlot(c.a)); d.given[c.a] = 1; });
      d.open = Math.max(START_PLOTS, d.plots.length);
      S.bh2 = d;
    }
    const d = S.bh2; d.plots = d.plots || []; d.lab = d.lab || {}; d.given = d.given || {};
    d.coins = Math.max(0, Math.floor(d.coins || 0)); d.food = Math.max(0, Math.floor(d.food || 0));
    d.open = Math.max(START_PLOTS, Math.min(MAX_PLOTS, d.open || START_PLOTS));
    return d;
  }
  function newPlot(sp) { const t = NOW(); return { sp, lvl: 1, an: [{ b: t - GROW_MS }, { b: t - GROW_MS }], fed: t, box: t, nest: null }; }
  const lab = () => D().lab;
  const happy = p => Math.max(0, Math.min(100, Math.round(100 - (NOW() - (p.fed || 0)) / H / HAPPY_HOURS * 100)));
  const adults = p => p.an.filter(a => NOW() - a.b >= GROW_MS);
  const cap = p => CAP[p.lvl] || 2;
  function tick(p) {   // yuva ve yavrular
    if (p.nest && NOW() - p.nest >= NEST_MS) { if (p.an.length < cap(p)) p.an.push({ b: NOW() }); p.nest = null; p.newBaby = 1; }
    if (!p.nest && adults(p).length >= 2 && p.an.length < cap(p) && happy(p) >= 60) p.nest = NOW();
  }
  function boxCoins(p) {   // bağış kutusu: hayvan sayısı × mutluluk; en çok 30
    const hrs = Math.max(0, (NOW() - (p.box || NOW())) / H);
    const rate = p.an.length * 2.5 * (.3 + .7 * happy(p) / 100);
    return Math.min(30, Math.floor(hrs * rate));
  }
  const waiting = () => { const d = D(), have = new Set(d.plots.map(p => p.sp)); return TOPICS.filter(t => (S.stars[t.id] || 0) >= 1 && !have.has(t.id)); };
  const totalAnimals = () => D().plots.reduce((n, p) => n + p.an.length, 0);

  // ---------------------------------------------------------------- stiller
  const css = document.createElement('style');
  css.textContent = `
  .bz-top{display:flex;gap:6px;align-items:center;margin:2px 0 8px;flex-wrap:wrap}
  .bz-pill{background:#fff;border-radius:999px;padding:5px 12px;font-weight:800;font-size:17px;box-shadow:0 3px 0 var(--line);display:flex;align-items:center;gap:4px}
  .bz-pill.c{background:#fff4cc;box-shadow:0 3px 0 #f0d98a}.bz-pill.f{background:#ffe7d6;box-shadow:0 3px 0 #f6c3a0}
  .bz-park{position:relative;border-radius:26px;padding:12px 10px 16px;background:linear-gradient(180deg,#bfe8ff 0,#d9f4ff 70px,#9fdc78 71px,#8fd16a 100%);box-shadow:0 6px 0 rgba(0,0,0,.1);overflow:hidden}
  .bz-park::before{content:"";position:absolute;left:0;right:0;top:40px;height:40px;background:radial-gradient(60px 26px at 15% 100%,#7cc760 98%,transparent),radial-gradient(80px 34px at 55% 100%,#86cf66 98%,transparent),radial-gradient(70px 28px at 90% 100%,#7cc760 98%,transparent)}
  .bz-sun{position:absolute;right:18px;top:8px;width:34px;height:34px;border-radius:50%;background:#ffd84a;box-shadow:0 0 0 8px rgba(255,216,74,.25)}
  .bz-cloud{position:absolute;top:14px;height:16px;width:54px;background:#fff;border-radius:20px;opacity:.9;animation:bzc 40s linear infinite}
  .bz-cloud::before{content:"";position:absolute;left:12px;top:-9px;width:26px;height:22px;border-radius:50%;background:#fff}
  .bz-title{position:relative;text-align:center;font-weight:900;font-size:19px;color:#2f6b1f;margin:22px 0 6px;text-shadow:0 2px 0 #fff}
  .bz-grid{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .bz-plot{position:relative;background:rgba(255,255,255,.35);border-radius:20px;padding:4px 4px 6px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.06);cursor:pointer;transition:transform .15s}
  .bz-plot:active{transform:scale(.97)}
  .bz-plot.pick{outline:4px solid var(--pri);outline-offset:-2px}
  .bz-svg{display:block;width:100%;height:auto}
  .bz-an{position:absolute;font-size:clamp(20px,7vw,30px);line-height:1;filter:drop-shadow(0 3px 0 rgba(0,0,0,.18));transition:left 3s ease-in-out,top 3s ease-in-out;pointer-events:none}
  .bz-an.baby{font-size:clamp(13px,4.5vw,18px)}
  .bz-an.hop{animation:bzh .6s}
  .bz-egg{position:absolute;font-size:18px;animation:bzw 1.6s ease-in-out infinite;pointer-events:none}
  .bz-tag{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 6px;font-size:12.5px;font-weight:800;color:#2d4a1f}
  .bz-bar{height:6px;border-radius:6px;background:#e6efe0;margin:3px 6px 0;overflow:hidden}.bz-bar>i{display:block;height:100%;border-radius:6px}
  .bz-bub{position:absolute;top:2px;right:4px;background:#fff;border-radius:999px;padding:2px 7px;font-size:13px;font-weight:800;box-shadow:0 2px 0 rgba(0,0,0,.15);animation:bzp 1.3s ease-in-out infinite}
  .bz-lock{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;color:#4a6b38;font-size:13px;text-align:center}
  .bz-lock b{font-size:24px}
  .bz-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
  .bz-acts button{background:#fff;border-radius:18px;padding:8px 4px;font-weight:800;font-size:13px;box-shadow:0 4px 0 var(--line);display:flex;flex-direction:column;align-items:center;gap:2px}
  .bz-acts button b{font-size:26px;font-weight:400}
  .bz-acts button.on{background:var(--pri);color:#fff;box-shadow:0 4px 0 var(--pri2)}
  .bz-say{background:#fff;border-radius:16px;padding:8px 12px;font-size:15px;box-shadow:0 3px 0 var(--line);margin:0 0 8px}
  .bz-big{position:relative;border-radius:20px;overflow:hidden;background:#e9f6ff;margin:6px 0}
  .bz-big .bz-an{font-size:42px}.bz-big .bz-an.baby{font-size:24px}.bz-big .bz-egg{font-size:28px}
  .bz-list{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
  .bz-list span{background:#f6f2ea;border-radius:12px;padding:4px 8px;font-size:14px;font-weight:700}
  .bz-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}
  .bz-pick button{background:#fff;border:3px solid var(--line);border-radius:16px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;font-weight:700;font-size:13px}
  .bz-pick button b{font-size:32px;font-weight:400;line-height:1.1}
  .bz-pick button.on{border-color:var(--pri);background:#fff4e8}
  .bz-pick button[disabled]{opacity:.4}
  .bz-hyb{position:relative;display:inline-block;width:1.3em;height:1.1em}
  .bz-hyb i{position:absolute;font-style:normal}.bz-hyb i:first-child{left:0;top:0}.bz-hyb i:nth-child(2){right:-.1em;bottom:-.05em;font-size:.62em;transform:rotate(-12deg)}.bz-hyb i:nth-child(3){left:-.15em;top:-.25em;font-size:.45em}
  .bz-q{font-size:26px;font-weight:800;text-align:center;margin:8px 0}
  .bz-ans{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .bz-ans button{background:#fff;border:3px solid var(--line);border-radius:16px;padding:12px 4px;font-size:22px;font-weight:800}
  .bz-ans button.ok{border-color:var(--ok);background:var(--okbg)}.bz-ans button.no{border-color:var(--bad);background:var(--badbg)}
  @keyframes bzh{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}}
  @keyframes bzw{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
  @keyframes bzp{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
  @keyframes bzc{from{left:-70px}to{left:110%}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- tur sonunda yem + para
  const _finish = finish;
  finish = function () {
    const q = Q; const c = q ? (q.correct || 0) : 0;
    const r = _finish.apply(this, arguments);
    if (q && c) { const d = D(); const coins = c * 2, food = Math.max(1, Math.round(c / 2)); d.coins += coins; d.food += food; save(); setTimeout(() => floatText(T`+${coins} 💰 +${food} 🥕 bahçen için`), 900); }
    return r;
  };

  // ---------------------------------------------------------------- park ekranı
  let mode = null, pickA = null, roam = 0;
  const say = t => { const e = $('bzSay'); if (e) e.innerHTML = t; };
  function animalsHTML(p, big) {
    const e = emojiOf(p.sp), list = p.an.slice(0, 8);
    let h = list.map((a, i) => { const baby = NOW() - a.b < GROW_MS; return `<span class="bz-an${baby ? ' baby' : ''}" data-i="${i}" style="left:${20 + (i * 37) % 60}%;top:${42 + (i * 23) % 28}%">${p.sp.startsWith('hyb:') ? hybHTML(p.sp) : e}</span>`; }).join('');
    if (p.nest) h += `<span class="bz-egg" style="left:72%;top:58%">🥚</span>`;
    return h;
  }
  function hybHTML(id) { const h = lab()[id]; if (!h) return '❓'; return `<span class="bz-hyb"><i>${h.a}</i><i>${h.b}</i><i>✨</i></span>`; }
  function plotHTML(p, i) {
    tick(p);
    const hp = happy(p), bio = biomeOf(p.sp), coins = boxCoins(p);
    const bub = hp < 35 ? `<span class="bz-bub">${FOOD_EMOJI[bio]} aç!</span>` : coins >= 5 ? `<span class="bz-bub">💰 ${coins}</span>` : p.newBaby ? `<span class="bz-bub">🍼 yavru!</span>` : '';
    return `<div class="bz-plot${mode === 'move' && pickA === i ? ' pick' : ''}" data-p="${i}"><div style="position:relative">${scene(bio)}${animalsHTML(p)}${bub}</div>
      <div class="bz-tag"><span>${p.sp.startsWith('hyb:') ? '✨ ' : ''}${esc(nameOf(p.sp))} · ${p.an.length}/${cap(p)}</span><span>${'🏠'.repeat(p.lvl)}</span></div>
      <div class="bz-bar"><i style="width:${hp}%;background:${hp > 60 ? '#4cc36b' : hp > 30 ? '#ffc93c' : '#ff6b6b'}"></i></div></div>`;
  }
  function bahce() {
    stopTimer(); Q = null; closeModal(); clearInterval(roam);
    const d = D(), first = !d.hello; if (first) { d.hello = 1; save(); }
    const w = waiting();
    let plots = '';
    for (let i = 0; i < d.open; i++) {
      const p = d.plots[i];
      plots += p ? plotHTML(p, i) : `<div class="bz-plot" data-empty="${i}"><div style="position:relative">${emptyScene()}</div><div class="bz-tag"><span>${T('Boş arsa')}</span><span>${w.length ? '🐾' : ''}</span></div></div>`;
    }
    if (d.open < MAX_PLOTS) plots += `<div class="bz-plot" data-buy="1"><div style="position:relative">${lockedScene()}<div class="bz-lock"><b>🔒</b>${T('Yeni arsa')}<br>💰 ${PLOT_COST(d.open - START_PLOTS)}</div></div></div>`;
    view.innerHTML = T`<div class="bz-top"><span class="bz-pill c">💰 ${d.coins}</span><span class="bz-pill f">🥕 ${d.food}</span><span class="bz-pill">🐾 ${totalAnimals()}</span>${Object.keys(d.lab).length ? `<span class="bz-pill">🧪 ${Object.keys(d.lab).length}</span>` : ''}</div>
      <div class="bz-say" id="bzSay"></div>
      <div class="bz-park"><div class="bz-sun"></div><div class="bz-cloud" style="animation-delay:-8s"></div><div class="bz-cloud" style="animation-delay:-26s;top:30px;transform:scale(.7)"></div>
        <div class="bz-title">🦁 ${esc(S.name || '')} Safari Bahçesi</div><div class="bz-grid" id="bzGrid">${plots}</div></div>
      <div class="bz-acts"><button data-act="lab"><b>🧪</b>Laboratuvar</button><button data-act="album"><b>📖</b>Albüm</button><button data-act="move" class="${mode === 'move' ? 'on' : ''}"><b>✋</b>Düzenle</button></div>`;
    view.querySelectorAll('[data-p]').forEach(el => el.onclick = () => tapPlot(+el.dataset.p));
    view.querySelectorAll('[data-empty]').forEach(el => el.onclick = () => mode === 'move' && pickA != null ? movePlot(pickA, +el.dataset.empty) : adopt(+el.dataset.empty));
    const buy = view.querySelector('[data-buy]'); if (buy) buy.onclick = buyPlot;
    view.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { sndTap && sndTap(); ({ lab: labUI, album, move: toggleMove })[b.dataset.act](); });
    d.plots.forEach(p => { delete p.newBaby; }); save();
    say(mode === 'move' ? T('✋ Yerini değiştirmek istediğin evi seç, sonra gideceği arsaya dokun.')
      : first ? T`Hoş geldin! Burası senin <b>safari bahçen</b>. Derslerde ⭐ kazandıkça yeni hayvanlar gelir. Soru çözerek <b>💰 para</b> ve <b>🥕 yem</b> kazan, hayvanlarını besle, mutlu olunca <b>yavrulasınlar</b>!`
      : w.length ? T`🐾 <b>${w.length}</b> yeni hayvan bahçene gelmeyi bekliyor! Boş bir arsaya (➕) dokun.`
      : T`Bir eve dokun: besle, bağış kutusunu topla, evi büyüt. 🧪 Laboratuvarda karma hayvan yap!`);
    roam = setInterval(wander, 3200); setTimeout(wander, 80);
    document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x.dataset.n === 'zoo'));
    window.scrollTo(0, 0);
  }
  function wander() {
    if (!$('bzGrid') && !document.querySelector('.bz-big')) { clearInterval(roam); return; }
    document.querySelectorAll('.bz-an').forEach(a => { if (Math.random() < .55) { a.style.left = (12 + Math.random() * 66) + '%'; a.style.top = (38 + Math.random() * 34) + '%'; if (Math.random() < .3) { a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop'); } } });
  }
  const refresh = () => { if ($('bzGrid')) bahce(); };

  // ---------------------------------------------------------------- yeni hayvan yerleştir
  function adopt(i) {
    const w = waiting();
    if (!w.length) { bildir(T('Şu an bekleyen hayvan yok. Haritadaki bir konuda ⭐ kazanınca o konunun hayvanları (bir çift) bahçene gelir!'), { emoji: '🐾', baslik: T('Yeni hayvan yok') }); return; }
    openModal(T`<div class="head"><div class="big">🐾</div><h2>Bu arsaya kim gelsin?</h2><p class="muted">Her türden bir çift gelir; mutlu olunca yavrularlar.</p></div>
      <div class="bz-pick">${w.map(t => `<button data-sp="${t.id}"><b>${t.emoji}</b>${esc(nameOf(t.id))}<small style="color:var(--muted)">${BIOME_NAME[biomeOf(t.id)]}</small></button>`).join('')}</div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
      const d = D(); d.plots[i] = newPlot(b.dataset.sp); d.given[b.dataset.sp] = 1; save(); closeModal();
      sndWin && sndWin(); confetti && confetti([emojiOf(b.dataset.sp), '🎉', '🏡']); bahce();
      say(T`${emojiOf(b.dataset.sp)}${emojiOf(b.dataset.sp)} <b>${esc(nameOf(b.dataset.sp))}</b> çifti yeni evine yerleşti! Karınları tok, mutlular.`);
    });
  }
  function buyPlot() {
    const d = D(), cost = PLOT_COST(d.open - START_PLOTS);
    if (d.coins < cost) { bildir(T`Yeni arsa için 💰 ${cost} gerekiyor, sende 💰 ${d.coins} var. Soru çözerek para kazan ya da evlerdeki bağış kutularını topla!`, { emoji: '🔒', baslik: T('Para yetmiyor') }); return; }
    onayla(T`Parkına yeni bir arsa eklensin mi? (💰 ${cost})`, { emoji: '🏞️', baslik: T('Yeni arsa'), evet: T('Arsayı aç') }).then(ok => { if (!ok) return; d.coins -= cost; d.open++; save(); sndWin && sndWin(); bahce(); say(T('🏞️ Parkın büyüdü! Yeni arsaya bir hayvan yerleştir.')); });
  }
  function toggleMove() { mode = mode === 'move' ? null : 'move'; pickA = null; bahce(); }
  function movePlot(a, b) {
    const d = D(); const t = d.plots[a]; d.plots[a] = d.plots[b]; d.plots[b] = t;
    if (!d.plots[a]) delete d.plots[a];
    d.plots.length = Math.max(...Object.keys(d.plots).map(Number), -1) + 1; for (let k = 0; k < d.plots.length; k++) if (!d.plots[k]) d.plots[k] = null;
    pickA = null; save(); sndTap && sndTap(); bahce();
  }

  // ---------------------------------------------------------------- ev ayrıntısı
  function tapPlot(i) {
    const d = D(), p = d.plots[i];
    if (mode === 'move') { if (pickA == null) { pickA = i; bahce(); } else if (pickA === i) { pickA = null; bahce(); } else movePlot(pickA, i); return; }
    if (!p) return;
    tick(p); save();
    const hp = happy(p), bio = biomeOf(p.sp), coins = boxCoins(p), need = Math.max(1, p.an.length), lvl = p.lvl;
    const babies = p.an.filter(a => NOW() - a.b < GROW_MS).length, nestLeft = p.nest ? Math.max(0, Math.ceil((NEST_MS - (NOW() - p.nest)) / 60e3)) : 0;
    const why = p.nest ? T`🥚 Yuvada bir yumurta var! ~${nestLeft} dakika sonra yavru doğacak.`
      : p.an.length >= cap(p) ? T`🏠 Ev dolu. Yavru için evi büyüt.`
      : adults(p).length < 2 ? T`🍼 Yavrular büyüyünce çoğalabilirler.`
      : hp < 60 ? T`💛 Çoğalmaları için mutlu olmalılar: besle!` : T`💞 Çok mutlular, yakında yuva kuracaklar.`;
    openModal(T`<div class="bz-big">${scene(bio)}${animalsHTML(p, 1)}</div>
      <h2 style="margin:4px 0;text-align:center">${p.sp.startsWith('hyb:') ? '✨ ' : ''}${esc(nameOf(p.sp))} ailesi</h2>
      <p class="muted" style="text-align:center;margin:2px 0">${BIOME_NAME[bio]} · ${'🏠'.repeat(lvl)} Seviye ${lvl} · ${p.an.length}/${cap(p)} hayvan${babies ? T` · ${babies} yavru` : ''}</p>
      <div class="bz-bar" style="height:10px"><i style="width:${hp}%;background:${hp > 60 ? '#4cc36b' : hp > 30 ? '#ffc93c' : '#ff6b6b'}"></i></div>
      <p style="text-align:center;margin:6px 0 2px;font-size:15px">😊 Mutluluk %${hp} · ${why}</p>
      <div class="row" style="margin-top:8px"><button class="btn green" id="bzFeed" ${hp >= 95 ? 'disabled' : ''}>${FOOD_EMOJI[bio]} Besle ·${need}🥕</button>
      <button class="btn" id="bzBox" ${coins < 1 ? 'disabled' : ''}>💰 Topla ·${coins}</button></div>
      ${lvl < 3 ? T`<button class="btn blue" id="bzUp">⬆️ Evi büyüt → ${CAP[lvl + 1]} hayvan (💰 ${UP_COST[lvl]})</button>` : ''}
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    setTimeout(wander, 60); clearInterval(roam); roam = setInterval(wander, 3200);
    $('bzFeed').onclick = () => {
      if (d.food < need) { closeModal(); bildir(T`Yeterli yemin yok (🥕 ${d.food}/${need}). Soru çöz, her turda yem kazanırsın!`, { emoji: '🥕', baslik: T('Yem bitti') }).then(bahce); return; }
      d.food -= need; p.fed = NOW(); tick(p); save(); sndOk && sndOk(); confetti && confetti([FOOD_EMOJI[bio], '💚', emojiOf(p.sp).length < 4 ? emojiOf(p.sp) : '✨']); tapPlot(i);
    };
    $('bzBox').onclick = () => { const c = boxCoins(p); d.coins += c; p.box = NOW(); save(); sndOk && sndOk(); floatText('+' + c + ' 💰'); tapPlot(i); };
    if ($('bzUp')) $('bzUp').onclick = () => {
      const cost = UP_COST[lvl];
      if (d.coins < cost) { closeModal(); bildir(T`Evi büyütmek için 💰 ${cost} gerekiyor, sende 💰 ${d.coins} var.`, { emoji: '🏠', baslik: T('Para yetmiyor') }).then(bahce); return; }
      d.coins -= cost; p.lvl++; tick(p); save(); sndWin && sndWin(); confetti && confetti(['🏠', '⭐', '🎉']); tapPlot(i);
    };
    const m = $('modal'); const onClose = () => { if (m.classList.contains('hidden')) { refresh(); obs.disconnect(); } };
    const obs = new MutationObserver(onClose); obs.observe(m, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------------------------------------------------------------- 🧪 laboratuvar (karma hayvan)
  const VW = /[aeıioöuü]/;
  const half = (s, first) => { s = s.toLocaleLowerCase('tr'); if (first) { const i = s.search(VW); return i < 0 ? s.slice(0, 3) : s.slice(0, Math.min(s.length, i + 2)); } let j = -1; for (let k = s.length - 1; k >= 0; k--) if (VW.test(s[k])) { j = k; break; } if (j < 0) return s.slice(-3); while (j > 0 && VW.test(s[j - 1])) j--; return s.slice(Math.max(0, j - 1)); };
  const hybName = (a, b) => { const n = half(nameOf(a), true) + half(nameOf(b), false); return n.charAt(0).toLocaleUpperCase('tr') + n.slice(1); };
  function labUI() {
    const d = D(), owned = d.plots.filter(p => p && !p.sp.startsWith('hyb:')).map(p => p.sp);
    if (owned.length < 2) { bildir(T('Laboratuvar için bahçende en az 2 farklı tür olmalı. Yeni konularda ⭐ kazan!'), { emoji: '🧪', baslik: T('Laboratuvar') }); return; }
    let sel = [];
    const draw = () => {
      openModal(T`<div class="head"><div class="big">🧪</div><h2>Karma Hayvan Laboratuvarı</h2><p class="muted">İki farklı tür seç. 3 soruluk deneyi başarırsan yeni, hayali bir hayvan doğar!</p></div>
        <div class="bz-pick">${owned.map(id => `<button data-l="${id}" class="${sel.includes(id) ? 'on' : ''}"><b>${emojiOf(id)}</b>${esc(nameOf(id))}</button>`).join('')}</div>
        ${sel.length === 2 ? (() => { const key = 'hyb:' + [...sel].sort().join('+'); const known = d.lab[key]; return T`<div class="bz-say" style="text-align:center;font-size:17px">${emojiOf(sel[0])} + ${emojiOf(sel[1])} = <b>${known ? esc(known.name) + ' (zaten var)' : '❓ ' + esc(hybName(sel[0], sel[1]))}</b></div>
          ${known ? '' : T`<button class="btn green" id="bzGo">⚗️ Deneyi başlat (💰 15)</button>`}`; })() : ''}
        <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
      document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const id = b.dataset.l; sel = sel.includes(id) ? sel.filter(x => x !== id) : sel.concat(id).slice(-2); draw(); });
      if ($('bzGo')) $('bzGo').onclick = () => {
        if (d.coins < 15) { closeModal(); bildir(T('Deney için 💰 15 gerekiyor.'), { emoji: '🧪', baslik: T('Para yetmiyor') }); return; }
        d.coins -= 15; save(); experiment(sel[0], sel[1]);
      };
    };
    draw();
  }
  function quizFrom(id) {
    const t = topicOf(id); let q = null;
    for (let i = 0; i < 12 && !q; i++) { try { const x = t.gen(1); if (x && (x.choices || Number.isFinite(x.ans))) q = x; } catch (e) {} }
    if (!q) return null;
    let opts;
    if (q.choices) opts = q.choices.map(ch => ({ h: ch.h, ok: ch.ok }));
    else { const a = q.ans, set = new Set([a]), step = Math.max(1, Math.round(Math.abs(a) * .2)); let guard = 0; while (set.size < 3 && guard++ < 50) { const dd = (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)) * step; const v = Number.isInteger(a) ? a + dd : Math.round((a + dd / 10) * 100) / 100; if (v >= 0) set.add(v); } opts = [...set].map(v => ({ h: Number.isInteger(v) ? String(v) : dec(v), ok: v === a })); }
    shuffle(opts); return { q, opts };
  }
  function experiment(a, b) {
    let step = 0, okN = 0;
    const next = () => {
      if (step === 3) return done();
      const it = quizFrom(step % 2 ? b : a); if (!it) { step++; okN++; return next(); }
      openModal(T`<div class="head"><div class="big">⚗️</div><h2>Deney ${step + 1}/3</h2><p class="muted">${emojiOf(a)} + ${emojiOf(b)} · Doğru cevabı seç!</p></div>
        <div class="bz-q">${it.q.q}</div>${it.q.vis ? `<div class="vis">${it.q.vis}</div>` : ''}
        <div class="bz-ans">${it.opts.map((o, k) => `<button data-k="${k}">${o.h}</button>`).join('')}</div>`);
      let tried = false;
      document.querySelectorAll('.bz-ans button').forEach(btn => btn.onclick = () => {
        const o = it.opts[+btn.dataset.k];
        if (o.ok) { btn.classList.add('ok'); sndOk && sndOk(); if (!tried) okN++; step++; setTimeout(next, 600); }
        else { btn.classList.add('no'); btn.disabled = true; tried = true; sndBad && sndBad(); }
      });
    };
    const done = () => {
      const d = D();
      if (okN < 2) { bildir(T`Deney bu sefer tutmadı (${okN}/3 ilk denemede doğru). Tekrar dene, en az 2 doğru gerekiyor!`, { emoji: '💥', baslik: T('Pof!') }).then(bahce); return; }
      const key = 'hyb:' + [a, b].sort().join('+'), name = hybName(a, b);
      d.lab[key] = { a: emojiOf(a), b: emojiOf(b), name, at: Date.now() };
      // Gizemli Ada'ya yerleştir: boş arsa varsa oraya, yoksa yeni arsa (ücretsiz) açılır
      let i = -1; for (let k = 0; k < d.open; k++) if (!d.plots[k]) { i = k; break; }
      if (i < 0 && d.open < MAX_PLOTS) { i = d.open; d.open++; }
      if (i >= 0) d.plots[i] = newPlot(key);
      save(); sndWin && sndWin(); confetti && confetti(['✨', '🧪', emojiOf(a), emojiOf(b), '🎉']);
      openModal(T`<div class="head"><div class="big" style="font-size:80px">${hybHTML(key)}</div><h2>Yeni tür: ${esc(name)}!</h2>
        <p>${emojiOf(a)} ${esc(nameOf(a))} + ${emojiOf(b)} ${esc(nameOf(b))} karışımı. ${i >= 0 ? T('Bir çifti Gizemli Ada\'ya yerleşti 🔮') : T('Albümüne eklendi (parkta boş yer yok).')}</p></div>
        <button class="btn" id="bzSee">🦁 Bahçeye git</button>`);
      $('bzSee').onclick = () => { closeModal(); bahce(); };
    };
    next();
  }
  function album() {
    const d = D(), keys = Object.keys(d.lab), owned = new Set(d.plots.filter(Boolean).map(p => p.sp));
    const species = TOPICS.map(t => `<span title="${esc(t.animal)}" style="${owned.has(t.id) ? '' : 'filter:grayscale(1);opacity:.35'}">${t.emoji}</span>`).join('');
    openModal(T`<div class="head"><div class="big">📖</div><h2>Hayvan Albümü</h2><p class="muted">${owned.size - keys.filter(k => owned.has(k)).length}/${TOPICS.length} tür · ${keys.length} karma hayvan</p></div>
      <b>🐾 Türler</b><div class="bz-list" style="font-size:26px">${species}</div>
      <b>✨ Karma hayvanlar</b><div class="bz-list">${keys.length ? keys.map(k => `<span style="font-size:15px">${hybHTML(k)} ${esc(d.lab[k].name)}</span>`).join('') : `<span>${T('Henüz yok — 🧪 laboratuvarda dene!')}</span>`}</div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
  }

  // ---------------------------------------------------------------- bağlantılar
  zoo = bahce; window.bahce = bahce;
  const navBtn = document.querySelector('#nav [data-n="zoo"]');
  if (navBtn) { navBtn.innerHTML = `<b>🦁</b>${T('Bahçem')}`; navBtn.onclick = () => { sndTap && sndTap(); mode = null; bahce(); document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === navBtn)); }; }
  const _home = home;
  home = function () {
    _home.apply(this, arguments); clearInterval(roam);
    const d = D(), w = waiting().length, hello = view.querySelector('.hello');
    if (hello && !$('bzBan') && (w || d.plots.some(Boolean))) {
      d.plots.forEach(p => p && tick(p));
      const hungryN = d.plots.filter(p => p && happy(p) < 35).length, babyN = d.plots.filter(p => p && p.newBaby).length;
      hello.insertAdjacentHTML('afterend', T`<button class="ctban" id="bzBan" style="background:linear-gradient(90deg,#e7f8d9,#fff7d6);border-color:#bfe3a0"><div class="e">🦁</div><div style="flex:1"><b>Safari Bahçem · 💰 ${d.coins} · 🥕 ${d.food}</b><small>${w ? T`${w} yeni hayvan bahçene gelmeyi bekliyor!` : babyN ? T`🍼 Yeni yavrular doğdu!` : hungryN ? T`${hungryN} evde hayvanlar acıktı 🍖` : T('Hayvanların mutlu. Bağış kutularına bak!')}</small></div><span style="font-size:22px">▶</span></button>`);
      $('bzBan').onclick = () => { sndTap && sndTap(); bahce(); };
    }
  };
  if (view.querySelector('.region')) home();
})();
