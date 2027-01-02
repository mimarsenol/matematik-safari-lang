'use strict';
/* Safari Bahçem v2 — çizimli hayvanat bahçesi oyunu (eski "Hayvanat Bahçem" sayfasının yerine).
   - Park: arsalar üzerinde her türün kendi yaşam alanı (savan, tropik orman, buzul, çiftlik, gölet, koru, deniz, çöl,
     böcek bahçesi, dağ, dino vadisi, gizemli ada). Hepsi SVG ile çizilir; hayvanlar içinde dolaşır.
   - Hayvanlar derslerden gelir: bir konuda ⭐ alınca o türden bir ÇİFT bahçeye gelmeyi bekler; boş arsaya yerleştirilir.
   - Yem (🥕) ve para (💰) soru çözerek kazanılır. Beslenen hayvanlar mutlu olur; mutlu evler bağış kutusunu doldurur.
   - Çoğalma: mutlu ve yeri olan bir evde iki yetişkin varsa yumurtlayanlar yuvaya yumurta (🥚) bırakır, memelilerde anne
     yavru bekler (💕); süre dolunca yavru doğar/yumurtadan çıkar, sonra büyür.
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
    '🦅': 'dag', '🦖': 'dino',
    '🐑': 'ciftlik', '🐮': 'ciftlik', '🐴': 'ciftlik', '🐐': 'ciftlik', '🐭': 'ciftlik', '🦙': 'dag', '🐌': 'koru', '🦝': 'koru', '🦦': 'golet', '🦡': 'koru', '🦚': 'tropik', '🦀': 'deniz',
    '🦢': 'golet', '🦌': 'koru', '🦃': 'ciftlik', '🐋': 'deniz', '🦏': 'savan', '🐗': 'koru', '🦈': 'deniz', '🦞': 'deniz', '🐃': 'ciftlik', '🐠': 'deniz', '🦇': 'koru', '🦑': 'deniz', '🐡': 'deniz', '🦍': 'tropik', '🐪': 'col'
  };
  const BIOME_NAME = { savan: T('Savan'), tropik: T('Tropik orman'), buzul: T('Buzul'), ciftlik: T('Çiftlik'), golet: T('Gölet'), koru: T('Koru'), deniz: T('Deniz havuzu'), col: T('Çöl'), bocek: T('Böcek bahçesi'), dag: T('Dağ'), dino: T('Dino vadisi'), gizem: T('Gizemli Ada') };
  const FOOD_EMOJI = { savan: '🍖', tropik: '🍌', buzul: '🐟', ciftlik: '🥕', golet: '🪰', koru: '🫐', deniz: '🐟', col: '🌵', bocek: '🌸', dag: '🍖', dino: '🥩', gizem: '✨' };
  // Türün gerçekte yediği (yaşam alanı yemi her türe uymaz: fil et yemez, timsah muz yemez…)
  const FOOD_OF = { '🦁': '🍖', '🐆': '🍖', '🐘': '🌿', '🦒': '🌿', '🐵': '🍌', '🦜': '🌰', '🐊': '🐟', '🦎': '🦗', '🐼': '🎋', '🐨': '🌿',
    '🐧': '🐟', '🦭': '🐟', '🐰': '🥕', '🐥': '🌾', '🐶': '🦴', '🐱': '🐟', '🐹': '🌻', '🐓': '🌾', '🐸': '🪰', '🦩': '🦐', '🐢': '🥬',
    '🦉': '🍖', '🦊': '🍖', '🐻': '🫐', '🐿️': '🌰', '🐺': '🍖', '🦔': '🦗', '🐬': '🐟', '🐳': '🦐', '🐙': '🦀', '🐫': '🌵', '🦘': '🌾',
    '🐝': '🌸', '🐜': '🍯', '🐞': '🌿', '🐛': '🍃', '🦋': '🌸', '🦅': '🍖', '🦖': '🥩',
    '🐑': '🌾', '🐮': '🌾', '🐴': '🥕', '🐐': '🌿', '🐭': '🧀', '🦙': '🌿', '🐌': '🥬', '🦝': '🫐', '🦦': '🐟', '🦡': '🍯', '🦚': '🌾', '🦀': '🦐',
    '🦢': '🌾', '🦌': '🌿', '🦃': '🌽', '🐋': '🦐', '🦏': '🌿', '🐗': '🌰', '🦈': '🐟', '🦞': '🐟', '🐃': '🌾', '🐠': '🦐', '🦇': '🍌', '🦑': '🦐', '🐡': '🦐', '🦍': '🍌', '🐪': '🌵' };
  const foodOf = id => (id && id.startsWith('hyb:')) ? '✨' : (FOOD_OF[emojiOf(id)] || FOOD_EMOJI[biomeOf(id)] || '🌿');
  const topicOf = id => TOPICS.find(t => t.id === id);
  const nameOf = id => { if (id && id.startsWith('hyb:')) { const h = lab()[id]; return h ? h.name : '?'; } const t = topicOf(id); return t ? (t.animal || '').split(' ')[0] : '?'; };
  const emojiOf = id => { if (id && id.startsWith('hyb:')) { const h = lab()[id]; return h ? h.e : '❓'; } const t = topicOf(id); return t ? t.emoji : '🐾'; };
  // Üreme biçimi: yumurtlayanlar (kuşlar, sürüngenler, kurbağa, ahtapot, böcekler) yuvada yumurta bırakır;
  // memeliler (köpek, aslan, yunus, kanguru…) yumurtlamaz — anne yavruyu karnında taşır, yavru canlı doğar.
  const EGG_LAYERS = new Set(['🦜', '🐧', '🐥', '🐓', '🦩', '🦉', '🦅', '🐊', '🦎', '🐢', '🦖', '🐸', '🐙', '🐝', '🐜', '🐞', '🐛', '🦋']);
  const laysEggs = id => { if (id && id.startsWith('hyb:')) { const h = lab()[id]; return !!h && EGG_LAYERS.has(h.a); } return EGG_LAYERS.has(emojiOf(id)); };
  const nestIcon = id => laysEggs(id) ? '🥚' : '💕';   // memelide yumurta yok: "anne yavru bekliyor" kalbi
  const biomeOf = id => id && id.startsWith('hyb:') ? 'gizem' : (BIOME_OF[emojiOf(id)] || 'ciftlik');

  // ---------------------------------------------------------------- SVG çizimler
  const fence = (c1, c2) => {   // ahşap çit (oval çevre)
    let s = `<ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="${c1}" stroke-width="5"/><ellipse cx="100" cy="88" rx="92" ry="44" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="2 9"/>`;
    for (let i = 0; i < 16; i++) { const a = Math.PI * 2 * i / 16, x = 100 + Math.cos(a) * 92, y = 88 + Math.sin(a) * 44; if (y < 70) continue; s += `<rect x="${x - 2.5}" y="${y - 9}" width="5" height="12" rx="2" fill="${c1}"/>`; }
    return s;
  };
  const tree = (x, y, s) => oimg('agac', x, y + 14 * s, 46 * s, 1);
  const pine = (x, y, s) => oimg('cam', x, y + 15 * s, 34 * s, 1);
  const palm = (x, y, s) => oimg('palmiye', x, y + 16 * s, 50 * s, 1);
  const rock = (x, y, s) => oimg('kaya', x, y + 6 * s, 34 * s);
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
    // Bozuk/eksik kayıtlar bahçeyi açılmaz hale getirmesin: boş arsa ve hayvan listesi düzeltilir
    if (!Array.isArray(d.plots)) d.plots = [];
    d.plots = d.plots.filter(p => p && typeof p === 'object' && p.sp);
    d.plots.forEach(p => { if (!Array.isArray(p.an)) p.an = []; p.an = p.an.filter(a => a && typeof a === 'object'); if (!p.an.length) p.an = [{ b: 0 }, { b: 0 }]; p.lvl = Math.max(1, Math.min(3, +p.lvl || 1)); });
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
  .bz-svg{display:block;width:100%;height:auto}
  .bz-an{position:absolute;font-size:clamp(20px,7vw,30px);line-height:1;filter:drop-shadow(0 3px 0 rgba(0,0,0,.18));transition:left var(--sure,3s) cubic-bezier(.3,.08,.7,.92),top var(--sure,3s) cubic-bezier(.3,.08,.7,.92);pointer-events:none;--yon:-1}
  .bz-an.rf{--yon:1}   /* görsel sağa bakar; öne eğilme yönü */
  .bz-an.baby{font-size:clamp(13px,4.5vw,18px)}
  .bz-an.hop{animation:bzh .6s}
  .bz-egg{position:absolute;font-size:18px;animation:bzw 1.6s ease-in-out infinite;pointer-events:none}
  .bz-bar{height:6px;border-radius:6px;background:#e6efe0;margin:3px 6px 0;overflow:hidden}.bz-bar>i{display:block;height:100%;border-radius:6px}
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
  .iz-box{position:relative;margin:0 -4px;isolation:isolate;z-index:0}
  .iz-wrap{overflow:auto;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;height:min(62vh,600px);border-radius:24px;background:radial-gradient(120% 80% at 50% 40%,#bfe9ff 0,#d8f3ff 55%,#a9dcf5 100%);box-shadow:0 6px 0 rgba(0,0,0,.1),inset 0 0 0 3px rgba(255,255,255,.6);-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  .iz-wrap.drag{cursor:grabbing}
  .iz-map{position:relative;margin:0 auto}
  .iz-map>svg{position:absolute;left:0;top:0;display:block}
  .iz-front{pointer-events:none}
  .iz-layer{position:absolute;inset:0;pointer-events:none}
  .bz-an.iz{position:absolute;font-size:var(--az);transform:translate(-50%,-86%);translate:0 calc(-1 * var(--ch,0px));transition:left var(--sure,2.8s) cubic-bezier(.3,.08,.7,.92),top var(--sure,2.8s) cubic-bezier(.3,.08,.7,.92),translate 1.6s ease-in-out;filter:drop-shadow(0 3px 0 rgba(0,0,0,.2))}
  .bz-an.iz.baby{font-size:calc(var(--az)*.62)}
  .bz-art{width:1.4em;height:1.05em;display:inline-block;vertical-align:bottom;overflow:visible}
  .bz-hyb .bz-art{width:1.25em}
  .iz-v i,.iz-fish i{display:inline-block;font-style:normal;transition:transform .3s}
  .bz-egg.iz{position:absolute;font-size:calc(var(--az)*.6);transform:translate(-50%,-90%)}
  .iz-v{position:absolute;font-size:var(--vz);transform:translate(-50%,-90%);transition:left 3s linear,top 3s linear;filter:drop-shadow(0 2px 0 rgba(0,0,0,.2))}
  .iz-badge{position:absolute;transform:translate(-50%,-100%);background:#fff;color:#2d4a1f;border-radius:999px;min-width:30px;text-align:center;padding:2px 9px;font-weight:900;font-size:15px;box-shadow:0 3px 0 rgba(0,0,0,.18);z-index:9000;white-space:nowrap}
  .iz-badge::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fff}
  .iz-badge.alert{background:#fff3c4;animation:bzp 1.3s ease-in-out infinite}
  .iz-badge.alert::after{border-top-color:#fff3c4}
  .iz-sign{position:absolute;transform:translate(-50%,0);background:#fff8e6;border:2px solid #b7814a;border-radius:10px;padding:1px 8px 3px;font-size:12px;font-weight:800;white-space:nowrap;color:#5a3a1a;z-index:9000;text-align:center;line-height:1.3}
  .iz-hp{display:block;height:5px;border-radius:5px;background:#eadfca;overflow:hidden;margin-top:1px}.iz-hp b{display:block;height:100%}
  .iz-gate{position:absolute;transform:translate(-50%,0);background:linear-gradient(#ff9a3c,#f07a1a);color:#fff;font-weight:900;font-size:14px;padding:5px 14px;border-radius:12px;border:3px solid #fff;box-shadow:0 4px 0 #b85a10;white-space:nowrap;z-index:9001}
  .iz-zoom{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px;z-index:5}
  .iz-zoom button{width:40px;height:40px;border-radius:50%;background:#fff;font-size:22px;font-weight:900;box-shadow:0 3px 0 rgba(0,0,0,.18);color:#2d4a1f}
  .iz-heart{position:absolute;transform:translate(-50%,0);font-size:16px;animation:izh 1.6s ease-out forwards;z-index:9500}
  @keyframes izh{from{opacity:1;margin-top:0}to{opacity:0;margin-top:-34px}}
  .bz-an i{display:inline-block;font-style:normal}
  .bz-img{width:1.6em;height:1.6em;object-fit:contain;display:inline-block;vertical-align:bottom;-webkit-user-drag:none}
  .bz-hyb .bz-img{width:1.1em;height:1.1em}
  .bz-an:not(.sv)>i{transition:transform .24s ease-in-out}
  .bz-an .ax{display:inline-block;font-style:normal;transform-origin:50% 100%;animation:bzIdle 3.4s ease-in-out infinite}
  .bz-art .fr{display:none}.bz-an.face .bz-art .fr{display:inline}.bz-an.face .bz-art .sd{display:none}
  .bz-art g{transform-box:fill-box}
  .bz-art .lga rect,.bz-art .lgb rect{transform-box:fill-box;transform-origin:50% 8%}
  .bz-art .tl{transform-origin:100% 100%;animation:bzTail 1.4s ease-in-out infinite}
  .bz-art .ey{transform-origin:50% 50%;animation:bzBlink 4.6s infinite}
  .bz-art .bd{transform-origin:50% 100%;animation:bzBreath 2.6s ease-in-out infinite}
  .bz-art .hd{transform-origin:30% 80%}
  .walk .bz-art .lga rect:nth-child(1),.walk .bz-art .lgb rect:nth-child(2),.climbing .bz-art .lga rect:nth-child(1),.climbing .bz-art .lgb rect:nth-child(2){animation:bzLeg .42s ease-in-out infinite alternate}
  .walk .bz-art .lga rect:nth-child(2),.walk .bz-art .lgb rect:nth-child(1),.climbing .bz-art .lga rect:nth-child(2),.climbing .bz-art .lgb rect:nth-child(1){animation:bzLeg .42s ease-in-out infinite alternate-reverse}
  .walk.sv .ax{animation:bzBob .21s ease-in-out infinite alternate}
  /* yürüyüş hayvanına göre: kedi köpek tırıs gider, fil ağır basar, tavşan zıplar, kuş paytak yürür, kaplumbağa sürünür */
  .walk:not(.sv) .ax{animation:bzTiris .44s ease-in-out infinite}
  .walk.y-agir .ax{animation:bzAgir 1.1s ease-in-out infinite}
  .walk.y-zip .ax{animation:bzZipla .5s linear infinite}
  .walk.y-kus .ax{animation:bzPaytak .56s ease-in-out infinite}
  .walk.y-yer .ax{animation:bzSurun .9s ease-in-out infinite}
  .eat.sv .sd .hd{animation:bzNibble .45s ease-in-out infinite alternate}
  .eat:not(.sv) .ax{animation:bzPeck 2.8s ease-in-out}
  .eat.y-kus .ax{animation:bzGaga .7s ease-in-out infinite}
  .face .ax{animation:bzBob .9s ease-in-out 2 alternate}
  .look .ax{animation:bzLook 2.3s ease-in-out}
  .play .ax{animation:bzJump .62s linear 2}
  .sleep .ax{transform:translateY(8%) scaleY(.86);animation:bzSnore 3s ease-in-out infinite}
  .sleep .bz-art .ey{animation:none;transform:scaleY(.12)}
  .sleep .bz-art .tl{animation:none}
  .sleep .bz-art .lga,.sleep .bz-art .lgb{transform-origin:50% 0;transform:scaleY(.35)}
  .climbing .ax{animation:bzClimb .3s ease-in-out infinite alternate}
  .swing .ax{transform-origin:50% 0;animation:bzSwing 1.3s ease-in-out 2 alternate}
  .flap .ax,.fly .ax{animation:bzFlap .15s ease-in-out infinite alternate}
  .fly>i{animation:bzSuz 1.5s ease-in-out infinite}
  .bz-an.swim .ax{clip-path:inset(0 0 40% 0);transform:translateY(34%);animation:bzSwimA 1.4s ease-in-out infinite alternate}
  .bz-an.swim.swimming .ax{animation:bzSwimA .7s ease-in-out infinite alternate}
  .bz-an.swim.dive .ax{clip-path:none;animation:bzDive 1.4s ease-in-out}
  .bz-an.swim::before{content:"";position:absolute;left:-8%;right:-8%;bottom:6%;height:26%;border:2px solid rgba(255,255,255,.8);border-radius:50%;animation:bzRip 1.8s ease-out infinite}
  .iz-fish{position:absolute;font-size:calc(var(--az)*.42);transform:translate(-50%,-50%);transition:left 3s ease-in-out,top 3s ease-in-out;opacity:.85;pointer-events:none}
  .iz-fish i{animation:bzFish .8s ease-in-out infinite alternate}
  .bz-an .fx{position:absolute;font-style:normal;font-weight:400;pointer-events:none}
  .bz-an .fx.food{font-size:.42em;left:50%;bottom:-4%;transform:translateX(-50%)}
  .bz-an .fx.zz{font-size:.5em;right:-18%;top:-28%;animation:bzZz 2.2s ease-in-out infinite}
  @keyframes bzTail{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(14deg)}}
  @keyframes bzBlink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
  @keyframes bzBreath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.035)}}
  @keyframes bzLeg{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
  @keyframes bzBob{from{transform:translateY(0)}to{transform:translateY(-6%)}}
  @keyframes bzTiris{0%,50%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-3.5%) rotate(1.3deg)}75%{transform:translateY(-3.5%) rotate(-1.3deg)}}
  @keyframes bzAgir{0%,50%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-1.6%) rotate(.9deg)}75%{transform:translateY(-1.6%) rotate(-.9deg)}}
  @keyframes bzZipla{0%{transform:translateY(0) rotate(calc(var(--yon)*-3deg))}20%{transform:translateY(-15%) rotate(calc(var(--yon)*-8deg))}40%{transform:translateY(-22%) rotate(0)}60%{transform:translateY(-15%) rotate(calc(var(--yon)*7deg))}80%,90%{transform:translateY(0) rotate(calc(var(--yon)*2deg)) scaleY(.96)}100%{transform:translateY(0) rotate(calc(var(--yon)*-3deg))}}
  @keyframes bzPaytak{0%,50%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-2%) rotate(3.2deg)}75%{transform:translateY(-2%) rotate(-3.2deg)}}
  @keyframes bzSurun{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.022)}}
  @keyframes bzSuz{0%,100%{margin-top:0}50%{margin-top:-.22em}}
  @keyframes bzNibble{from{transform:rotate(8deg)}to{transform:rotate(24deg) translateY(10%)}}
  @keyframes bzPeck{0%,100%{transform:rotate(0)}18%,34%,50%,66%,82%{transform:rotate(calc(var(--yon)*8deg))}26%,42%,58%,74%{transform:rotate(calc(var(--yon)*6.4deg))}}   /* başını eğip otlar, çiğner, doğrulur */
  @keyframes bzGaga{0%,45%,100%{transform:rotate(0)}65%,75%{transform:rotate(calc(var(--yon)*15deg))}}
  @keyframes bzLook{0%,100%{transform:rotate(0)}22%,78%{transform:rotate(calc(var(--yon)*-2.6deg)) translateY(-1%)}}
  @keyframes bzJump{0%,100%{transform:none}14%{transform:scaleY(.95)}34%{transform:translateY(-13%)}50%{transform:translateY(-17%)}66%{transform:translateY(-13%)}86%{transform:scaleY(.96)}}
  @keyframes bzZz{0%,100%{transform:translateY(0);opacity:.6}50%{transform:translateY(-30%);opacity:1}}
  @keyframes bzClimb{from{transform:rotate(-3deg) translateY(1%)}to{transform:rotate(3deg) translateY(-2%)}}
  @keyframes bzSwing{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
  @keyframes bzFlap{from{transform:scaleY(1)}to{transform:scaleY(.9) translateY(-3%)}}
  @keyframes bzSwimA{from{transform:translateY(34%) rotate(-1.6deg)}to{transform:translateY(31.5%) rotate(1.6deg)}}
  @keyframes bzDive{0%{transform:translateY(34%)}40%{transform:translateY(-75%) rotate(-28deg)}70%{transform:translateY(-35%) rotate(28deg)}100%{transform:translateY(34%)}}
  @keyframes bzRip{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.35);opacity:0}}
  @keyframes bzFish{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-3px) rotate(6deg)}}
  .bz-rec{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;margin:8px 0}
  .bz-rc{display:flex;align-items:center;gap:10px;background:#fff;border:3px solid var(--line);border-radius:16px;padding:6px 10px}
  .bz-rc.made{border-color:var(--ok);background:var(--okbg)}
  .bz-rc-img{font-size:40px;width:66px;height:66px;flex:none;display:flex;align-items:center;justify-content:center}
  .bz-rc-img .bz-img{width:66px;height:66px}
  .bz-rc.lock .bz-rc-img .bz-img{filter:brightness(0);opacity:.22}
  .bz-rc-t{flex:1;display:flex;flex-direction:column;font-size:13px;line-height:1.35;min-width:0}
  .bz-rc-t b{font-size:16px}
  .bz-rc-t .bz-img{width:22px;height:22px;vertical-align:middle}
  .bz-rc .btn{width:auto;flex:none;padding:8px 10px;margin:0;font-size:15px}
  .bz-rc em{font-style:normal;font-size:24px;flex:none}
  .bz-born .bz-img{width:150px;height:150px}
  .bz-alb{display:inline-flex;flex-direction:column;align-items:center;background:transparent!important;padding:0!important}
  .bz-alb .bz-img{width:1.3em;height:1.3em}
  .bz-alb.lock{filter:grayscale(1) brightness(.6);opacity:.35}
  .bz-alb.h .bz-img{width:64px;height:64px}
  .bz-alb small{font-size:12px;font-weight:800}
  .bz-top .bz-fs{margin-left:auto;font-size:20px;min-width:44px;justify-content:center;cursor:pointer}
  body.bz-full{overflow:hidden}
  body.bz-full #nav{display:none}
  body.bz-full .iz-box{position:fixed;inset:0;z-index:30;margin:0;background:#a9dcf5}
  body.bz-full .iz-wrap{height:100%;height:100dvh;border-radius:0;box-shadow:none;scrollbar-width:none}
  body.bz-full .iz-wrap::-webkit-scrollbar{display:none}
  body.bz-full .bz-top{position:fixed;top:calc(8px + env(safe-area-inset-top));left:8px;right:8px;z-index:31;margin:0;pointer-events:none}
  body.bz-full .bz-top>*{pointer-events:auto}
  body.bz-full .bz-say{display:none}
  body.bz-full .bz-acts{position:fixed;left:8px;right:62px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:31;margin:0}
  body.bz-full .bz-acts button{padding:5px 4px;font-size:12px;box-shadow:0 3px 0 rgba(0,0,0,.18)}
  body.bz-full .bz-acts button b{font-size:22px}
  body.bz-full .iz-zoom{position:fixed;bottom:calc(10px + env(safe-area-inset-bottom));right:10px;z-index:31}
  @keyframes bzIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.004,1.014)}}
  @keyframes bzSnore{0%,100%{transform:translateY(8%) scale(1,.86)}50%{transform:translateY(8%) scale(1.04,.82)}}
  .iz-v img{height:2.5em;width:auto;display:block}
  .iz-v em{display:inline-block;font-style:normal;transform-origin:50% 100%}
  .iz-v.go em{animation:bzStep .38s ease-in-out infinite alternate}
  @keyframes bzStep{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-3.5%) rotate(1.5deg)}}
  .iz-back .sw,.iz-front .sw{transform-box:fill-box;transform-origin:50% 100%;animation:bzSway 3.6s ease-in-out infinite}
  @keyframes bzSway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
  @keyframes bzh{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}}
  @keyframes bzw{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
  @keyframes bzp{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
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
    let h = list.map((a, i) => animalSpan(p, NOW() - a.b < GROW_MS ? 'baby' : '', `left:${20 + (i * 37) % 60}%;top:${42 + (i * 23) % 28}%`)).join('');
    if (p.nest) h += `<span class="bz-egg" style="left:72%;top:58%">${nestIcon(p.sp)}</span>`;
    return h;
  }
  // ---------------------------------------------------------------- tüm vücutlu hayvan çizimleri
  // Kafa emojisi olanlar: tam vücutlu emoji varsa o, yoksa kendi SVG çizimimiz (sağa bakar)
  const FULL_EMOJI = { '🐵': '🐒', '🐰': '🐇', '🐶': '🐕', '🐱': '🐈' };
  // ---------------------------------------------------------------- hayvan görselleri: img/hayvan/<ad>.webp (Gemini ile çizilir, sağa bakar); yoksa emoji
  const SLUG = { '🐰': 'tavsan', '🐵': 'maymun', '🐧': 'penguen', '🦉': 'baykus', '🦁': 'aslan', '🐢': 'kaplumbaga', '🦊': 'tilki', '🐘': 'fil', '🐬': 'yunus', '🐻': 'ayi', '🦒': 'zurafa', '🐨': 'koala', '🐱': 'kedi', '🦅': 'kartal', '🦎': 'bukalemun', '🐿️': 'sincap', '🐥': 'civciv', '🐸': 'kurbaga', '🐶': 'kopek', '🐊': 'timsah', '🦜': 'papagan', '🐙': 'ahtapot', '🐼': 'panda', '🐝': 'ari', '🦩': 'flamingo', '🐳': 'balina', '🦘': 'kanguru', '🦖': 'dino', '🦔': 'kirpi', '🐹': 'hamster', '🐺': 'kurt', '🐆': 'leopar', '🐜': 'karinca', '🐫': 'deve', '🦭': 'fok', '🐞': 'ugurbocegi', '🐓': 'horoz', '🐛': 'tirtil', '🦋': 'kelebek' };
  const IMGS = new Set(['ahtapot', 'ari', 'aslan', 'ayi', 'balina', 'baykus', 'bukalemun', 'civciv', 'deve', 'dino', 'fil', 'flamingo', 'fok', 'hamster', 'horoz', 'kanguru', 'kaplumbaga', 'karinca', 'karma-aslan-fil', 'karma-baykus-aslan', 'karma-civciv-kopek', 'karma-kedi-kurbaga', 'karma-kopek-penguen', 'karma-maymun-tavsan', 'karma-panda-kaplumbaga', 'karma-penguen-zurafa', 'karma-tavsan-balina', 'karma-tilki-kelebek', 'kartal', 'kedi', 'kelebek', 'kirpi', 'koala', 'kopek', 'kurbaga', 'kurt', 'leopar', 'maymun', 'panda', 'papagan', 'penguen', 'sincap', 'tavsan', 'tilki', 'timsah', 'tirtil', 'ugurbocegi', 'yunus', 'zurafa']);   // img/hayvan/ klasörüne eklenen görsellerin adları (eklendikçe buraya yazılır)
  // Görseller kod sürümünden bağımsız, sabit bir commit'ten gelir: kod her yayınlandığında yeniden indirilmez, tarayıcı önbelleğinde kalır.
  // Yeni görsel eklenince ASSET_V, görsellerin gönderildiği lang-repo commit'i ile güncellenir (bkz. tools/gorsel-hazirla.py).
  const ASSET_V = '768b2bce4f821d1e47ec8c8df42c1124bb60c4d7';
  const ASSET_BASE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/' : 'https://cdn.jsdelivr.net/gh/mimarsenol/matematik-safari-lang@' + ASSET_V + '/';
  const IMG_BASE = ASSET_BASE + 'img/hayvan/';
  // Bahçe objeleri (Gemini çizimi): img/obje/<ad>.webp — alt ortası verilen noktaya oturur
  const OBJ_BASE = IMG_BASE.replace(/hayvan\/$/, 'obje/');
  const OR = { agac: 1.041, ahir: 1.067, akasya: .781, cali: .875, cam: 1.326, cicek: .852, cit: .471, dag: .988, iglo: 1.016, kaktus: 1.058, kaya: .906, kovan: 1.208, kristal: 1.062, kulube: 1, palmiye: 1.016, saz: 1.053, yanardag: 1.128 };
  const oimg = (n, x, y, w, sway) => { const h = w * (OR[n] || 1), im = `<image href="${OBJ_BASE}${n}.webp" x="${f1(x - w / 2)}" y="${f1(y - h)}" width="${f1(w)}" height="${f1(h)}"/>`; return sway ? `<g class="sw" style="animation-delay:-${(Math.random() * 4).toFixed(1)}s">${im}</g>` : im; };
  const PEOPLE_IMG = ['kisi-oglan', 'kisi-kiz', 'kisi-anne', 'kisi-baba', 'kisi-dede', 'kisi-balon'];
  const imgTag = n => `<img class="bz-img" src="${IMG_BASE}${n}.webp" alt="" draggable="false" decoding="async" data-f="r">`;
  function bodyOf(e) { const n = SLUG[e]; return n && IMGS.has(n) ? imgTag(n) : (FULL_EMOJI[e] || e); }
  function art(id) {
    if (id && id.startsWith('hyb:')) {   // karma: "a'nın kafası + b'nin gövdesi" görseli varsa o
      const h = lab()[id]; if (!h) return hybHTML(id);
      const x = SLUG[h.ai ? emojiOf(h.ai) : h.a], y = SLUG[h.bi ? emojiOf(h.bi) : h.b];
      const n = IMGS.has('karma-' + x + '-' + y) ? 'karma-' + x + '-' + y : IMGS.has('karma-' + y + '-' + x) ? 'karma-' + y + '-' + x : '';
      return n ? imgTag(n) : hybHTML(id);
    }
    return bodyOf(emojiOf(id));
  }
  // Hayvan öğesi: <span.bz-an> (konum, yükseklik) > <i> (yön) > <em.ax> (hareket) > görsel
  const YUR = {}; for (const [k, L] of Object.entries({ 'y-agir': '🐘 🐻 🦒 🐼 🐫 🦖 🐨', 'y-zip': '🐰 🐸 🦘 🐿️', 'y-kus': '🐧 🐥 🐓 🦩 🦉 🦅 🦜', 'y-yer': '🐢 🐊 🦎 🦔 🐜 🐞 🐛 🐝 🦋 🦭 🐙 🐬 🐳' })) for (const e of L.split(' ')) YUR[e] = k;
  const HIZ = { 'y-agir': .75, 'y-zip': 1.5, 'y-kus': .7, 'y-yer': .45 };   // saniyede kendi boyunun kaç katı yol alır
  function animalSpan(p, cls, style) {
    const h = art(p.sp), rf = h.indexOf('data-f="r"') > -1 && h.indexOf('bz-hyb') < 0;
    return `<span class="bz-an ${cls}${rf ? ' rf' : ''} ${YUR[emojiOf(p.sp)] || ''}" data-food="${foodOf(p.sp)}" style="${style}"><i><em class="ax">${h}</em></i></span>`;
  }

  // ---------------------------------------------------------------- yaşam alanındaki yerler (ağaç, kaya, su) — arsa içi ızgara koordinatı + yükseklik(px)
  const SPOTS = {
    tropik: { trees: [[.6, .7, 44], [3.4, .6, 46], [1.9, .5, 28]], water: [[2.7, 3, .45]] },
    koru: { trees: [[.5, .5, 30], [3.5, .6, 34], [1.6, .3, 25]] },
    savan: { trees: [[3, .9, 26]], rocks: [[.9, .9, 12]], water: [[1.1, 3, .45]] },
    ciftlik: { trees: [[.7, .7, 24]] },
    col: { trees: [[3.5, .4, 28]], rocks: [[2.8, 3.2, 10]] },
    dag: { rocks: [[1.25, .9, 52], [3, .7, 40], [.9, 3, 11]] },
    dino: { trees: [[.6, .8, 38]] },
    golet: { water: [[2, 2, 1.15]], rocks: [[3.4, .5, 10]] },
    deniz: { water: [[2, 2, 1.25]], rocks: [[3.3, 3.3, 9]] },
    buzul: { water: [[1.6, 2.4, .9]], rocks: [[.55, .65, 13], [1.1, .5, 10]] },
    bocek: { trees: [[3.15, .75, 16]], rocks: [[.6, .8, 5], [1, 1.4, 5], [1.4, 3.2, 5], [3.4, 3.1, 5]] },
    gizem: { rocks: [[.8, .8, 24], [3.2, 1, 19]], water: [[2, 2, .8]] }
  };
  const CLIMB = new Set(['🐵', '🐨', '🐼', '🐿️', '🦎', '🐱', '🐆', '🐻', '🦁', '🦊']);
  const FLY = new Set(['🦉', '🦅', '🦜', '🐝', '🦋', '🐞']);
  const SWIM = new Set(['🐬', '🐳', '🐙']);
  const WET = new Set(['🐸', '🐢', '🐊', '🦩', '🐧', '🦭']);
  const spotPt = (i, sp) => { const [gx, gy] = lay.at(i); return lay.P(gx + sp[0], gy + sp[1]); };
  const waterPt = (i, w) => { const [gx, gy] = lay.at(i), an = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * w[2] * .72; return lay.P(gx + w[0] + Math.cos(an) * rr, gy + w[1] + Math.sin(an) * rr); };
  const spOf = a => { const p = D().plots[+a.dataset.p]; return p ? { p, e: emojiOf(p.sp), s: SPOTS[biomeOf(p.sp)] || {} } : null; };
  function initAnimal(a) {   // yüzücüler suda başlar
    const o = spOf(a); if (!o || !SWIM.has(o.e) || !o.s.water) return;
    const [x, y] = waterPt(+a.dataset.p, o.s.water[0]); a.style.left = f1(x) + 'px'; a.style.top = f1(y) + 'px'; a.style.zIndex = Math.round(y); a.classList.add('swim');
  }

  // ---------------------------------------------------------------- davranışlar: yürü, dön, ye, bak, oyna, uyu, tırman, uç, yüz
  const ACTS = ['walk', 'eat', 'sleep', 'face', 'play', 'look', 'swing', 'flap', 'fly', 'climbing', 'dive', 'swimming'];
  function setFlip(a, f) { a.dataset.flip = f ? '1' : ''; a.firstChild.style.transform = f ? 'scaleX(-1)' : ''; }
  function turn(a, f, then) {   // çizimli hayvan önce öne döner (3B dönüş hissi), emoji yavaşça döner
    if (a.classList.contains('sv')) { a.classList.add('face'); setTimeout(() => { setFlip(a, f); setTimeout(() => { a.classList.remove('face'); then && then(); }, 170); }, 260); }
    else { setFlip(a, f); setTimeout(() => then && then(), 260); }
  }
  const hold = (a, ms, cls, after) => { a._t = setTimeout(() => { a._t = null; if (cls) a.classList.remove(cls); a.querySelectorAll('.fx.food').forEach(e => e.remove()); after && after(); }, ms); };
  function moveTo(a, x, y, unit, cls, after) {
    const ox = parseFloat(a.style.left) || 0, f = a.classList.contains('rf') ? x < ox : x > ox;
    // süre yola göre: yakına çabuk, uzağa uzun sürede gider; zıplayan tam sıçrayışla durur
    const ku = a.parentElement, kx = unit === '%' ? ku.clientWidth / 100 : 1, ky = unit === '%' ? ku.clientHeight / 100 : 1, yol = Math.hypot((x - ox) * kx, (y - (parseFloat(a.style.top) || 0)) * ky);
    const yr = Object.keys(HIZ).find(k => a.classList.contains(k)), hiz = (cls === 'fly' ? 2.2 : cls === 'swimming' ? .8 : cls === 'climbing' ? .7 : HIZ[yr] || 1.15) * (parseFloat(getComputedStyle(a).fontSize) || 30);
    let ms = Math.max(600, Math.min(7000, yol / hiz * 1000)); if (cls === 'walk' && yr === 'y-zip') ms = Math.max(1, Math.round(ms / 500)) * 500;
    a.style.setProperty('--sure', ms / 1000 + 's');
    const go = () => { a.classList.add(cls); a.style.left = f1(x) + unit; a.style.top = f1(y) + unit; if (unit === 'px') a.style.zIndex = Math.round(y) + (a.dataset.up ? 80 : 0); hold(a, ms, cls, after); };
    a._t = 1;
    if (Math.abs(x - ox) > 3 && f !== (a.dataset.flip === '1')) turn(a, f, go); else go();
  }
  function lift(a, h, cls, after) { a._t = 1; a.classList.add(cls); a.style.setProperty('--ch', f1(h) + 'px'); a.dataset.up = h > 0 ? '1' : ''; hold(a, 1700, cls, after); }
  function smart(a) {   // yaşam alanına özgü hareketler (yalnızca parkta)
    const o = spOf(a); if (!o) return false;
    const i = +a.dataset.p, z = lay.z, fly = FLY.has(o.e), perches = [...(o.s.trees || []), ...(o.s.rocks || [])];
    if (a.dataset.up) {                                            // ağaçta / kayada
      if (Math.random() < .45) { const c = fly ? 'flap' : 'swing'; a.classList.add(c); hold(a, 2600, c); return true; }
      if (!fly && Math.random() < .5 && perches.length > 1) {      // daldan dala / kayadan kayaya
        const s = perches[Math.floor(Math.random() * perches.length)], [x, y] = spotPt(i, s); a.style.setProperty('--ch', f1(s[2] * z) + 'px'); moveTo(a, x, y, 'px', 'climbing'); return true;
      }
      lift(a, 0, fly ? 'flap' : 'climbing'); return true;           // aşağı in
    }
    if (SWIM.has(o.e) && o.s.water) {                              // yalnızca suda yaşar
      a.classList.add('swim');
      if (Math.random() < .3) { a._t = 1; a.classList.add('dive'); hold(a, 1500, 'dive'); return true; }
      const [x, y] = waterPt(i, o.s.water[0]); moveTo(a, x, y, 'px', 'swimming'); return true;
    }
    if (WET.has(o.e) && o.s.water && Math.random() < .45) {        // suya girer / yüzer
      const [x, y] = waterPt(i, o.s.water[0]);
      moveTo(a, x, y, 'px', a.classList.contains('swim') ? 'swimming' : 'walk', () => a.classList.add('swim')); return true;
    }
    if (perches.length && (CLIMB.has(o.e) || fly) && Math.random() < .38) {   // ağaca tırman / konmaya uç
      const s = perches[Math.floor(Math.random() * perches.length)], [x, y] = spotPt(i, s), h = s[2] * z;
      a.classList.remove('swim');
      if (fly) { a.style.setProperty('--ch', f1(h) + 'px'); a.dataset.up = '1'; moveTo(a, x, y, 'px', 'fly'); }
      else moveTo(a, x, y, 'px', 'walk', () => { a.style.zIndex = Math.round(y) + 80; lift(a, h, 'climbing'); });
      return true;
    }
    return false;
  }
  function behave(a, target, unit) {
    if (a._t) return;
    a.classList.remove(...ACTS); a.querySelectorAll('.fx').forEach(e => e.remove());
    if (unit === 'px' && a.dataset.p && smart(a)) return;
    const sv = a.classList.contains('sv'), r = Math.random();
    if (r < .46) {                                                  // yürü (gerekirse önce dön)
      const [x, y] = target(); a.classList.remove('swim');
      if (FLY.has((spOf(a) || {}).e) && Math.random() < .5) { moveTo(a, x, y, unit, 'fly'); return; }
      moveTo(a, x, y, unit, 'walk'); return;
    }
    if (r < .62) { a.classList.add('eat'); a.insertAdjacentHTML('beforeend', `<b class="fx food">${a.dataset.food || '🌿'}</b>`); hold(a, 2800, 'eat'); return; }
    if (r < .74) { const c = sv ? 'face' : 'look'; a.classList.add(c); hold(a, 2300, c); return; }   // sana bakar
    if (r < .84) { a.classList.add('play'); hold(a, 1400, 'play'); return; }                         // zıplar
    if (r < .93) { a.classList.add('sleep'); a.insertAdjacentHTML('beforeend', '<b class="fx zz">💤</b>'); return; }   // bir sonraki harekete kadar uyur
    a._t = 1; turn(a, a.dataset.flip !== '1', () => { a._t = null; });                             // olduğu yerde döner
  }
  function hybHTML(id) { const h = lab()[id]; if (!h) return '❓'; return `<span class="bz-hyb"><i>${bodyOf(h.a)}</i><i>${h.b}</i><i>✨</i></span>`; }
  // ---------------------------------------------------------------- izometrik (perspektif) park
  const GROUND = { savan: ['#ecc76f', '#e3b85c'], tropik: ['#62b863', '#58ad59'], buzul: ['#f0f8ff', '#e0eefa'], ciftlik: ['#9fd873', '#93cd67'], golet: ['#88cf6e', '#7ec464'], koru: ['#72b761', '#68ac57'], deniz: ['#f1dca0', '#e9d292'], col: ['#f2c878', '#e9bc68'], bocek: ['#afe183', '#a4d878'], dag: ['#bccb96', '#b0bf8a'], dino: ['#97c362', '#8cb857'], gizem: ['#bfa8f4', '#b19aec'] };
  const FENCE_C = { buzul: ['#c9dcea', '#8eaabe'], dag: ['#a9a095', '#716960'], gizem: ['#9a7ade', '#5c40a6'], deniz: ['#eeeef4', '#a9a9ba'] };
  const PS = 4, STEP = 5;
  let lay = null, zoomK = window.innerWidth < 560 ? .8 : 1, lastScroll = null, zoomFocus = null;
  let fullMin = 0, recenter = false;   // tam ekranda harita ekranı en az tamamen kaplasın (boşluk kalmasın, kaydırılabilsin)
  const Z_MIN = .5, Z_MAX = 1.8, zClamp = k => { const lo = document.body.classList.contains('bz-full') ? Math.max(Z_MIN, fullMin) : Z_MIN; return Math.max(lo, Math.min(Math.max(Z_MAX, lo), k)); };
  // Yakınlaştırmayı uygula: (mx,my) harita koordinatındaki nokta, kutuda (cx,cy) konumunda kalsın
  function zoomTo(k, mx, my, cx, cy) {
    k = zClamp(k); if (Math.abs(k - zoomK) < .01 || !lay) return false;
    zoomFocus = [mx / lay.W, my / lay.H, cx, cy]; zoomK = k; bahce(); return true;
  }
  // Elle kaydırma ve yakınlaştırma: tek parmak / fare ile sürükle, iki parmakla sıkıştır, tekerlekle yakınlaştır
  function panZoom(wrap, grid) {
    const pts = new Map(); let drag = null, pinch = null, moved = false, inert = 0, wheel = null;
    const rect = () => wrap.getBoundingClientRect();
    const rel = e => { const r = rect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const preview = (s, ox, oy, tx = 0, ty = 0) => { grid.style.transformOrigin = `${ox}px ${oy}px`; grid.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };
    const pinchInfo = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    wrap.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelAnimationFrame(inert);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = false; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop, vx: 0, vy: 0, t: e.timeStamp, lx: e.clientX, ly: e.clientY }; }
      else if (pts.size === 2) {
        const p = pinchInfo(), r = rect();
        pinch = { d0: p.d, x0: p.x, y0: p.y, ox: wrap.scrollLeft + p.x - r.left, oy: wrap.scrollTop + p.y - r.top, s: 1, tx: 0, ty: 0 };
        drag = null; moved = true; wrap.classList.add('drag');
        [...pts.keys()].forEach(id => { try { wrap.setPointerCapture(id); } catch (_) { } });
      }
    });
    wrap.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const p = pinchInfo();
        pinch.s = zClamp(zoomK * p.d / pinch.d0) / zoomK; pinch.tx = p.x - pinch.x0; pinch.ty = p.y - pinch.y0;
        preview(pinch.s, pinch.ox, pinch.oy, pinch.tx, pinch.ty); return;
      }
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 5 : 9)) return;   // küçük kıpırtı = dokunma
      if (!moved) { moved = true; wrap.classList.add('drag'); try { wrap.setPointerCapture(e.pointerId); } catch (_) { } }
      wrap.scrollLeft = drag.sl - dx; wrap.scrollTop = drag.st - dy;
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.vx = .8 * (drag.lx - e.clientX) / dt + .2 * drag.vx; drag.vy = .8 * (drag.ly - e.clientY) / dt + .2 * drag.vy;
      drag.t = e.timeStamp; drag.lx = e.clientX; drag.ly = e.clientY;
    });
    const end = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pinch) {   // bir parmak kalkınca yakınlaştırmayı kalıcı yap
        const p = pinch; pinch = null; drag = null; pts.clear(); wrap.classList.remove('drag');
        const r = rect(), cx = p.x0 + p.tx - r.left, cy = p.y0 + p.ty - r.top;
        if (!zoomTo(zoomK * p.s, p.ox, p.oy, cx, cy)) { grid.style.transform = ''; wrap.scrollLeft -= p.tx; wrap.scrollTop -= p.ty; }
        return;
      }
      if (!drag || drag.id !== e.pointerId) return;
      wrap.classList.remove('drag');
      const d = drag; drag = null;
      if (moved && e.type === 'pointerup' && e.timeStamp - d.t < 80) {   // bırakınca hafifçe kaymaya devam etsin
        let vx = d.vx * 16, vy = d.vy * 16;
        const step = () => { vx *= .93; vy *= .93; if (Math.abs(vx) < .4 && Math.abs(vy) < .4) return; wrap.scrollLeft += vx; wrap.scrollTop += vy; inert = requestAnimationFrame(step); };
        inert = requestAnimationFrame(step);
      }
    };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    // sürüklemeden sonra gelen tıklama (arsa açma vb.) yok sayılır
    wrap.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const [cx, cy] = rel(e);
      if (!wheel) wheel = { s: 1, ox: wrap.scrollLeft + cx, oy: wrap.scrollTop + cy, cx, cy };
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
      wheel.s = zClamp(zoomK * wheel.s * Math.exp(-dy * .0018)) / zoomK;
      preview(wheel.s, wheel.ox, wheel.oy);
      clearTimeout(wheel.t);
      wheel.t = setTimeout(() => { const w = wheel; wheel = null; if (!zoomTo(zoomK * w.s, w.ox, w.oy, w.cx, w.cy)) grid.style.transform = ''; }, 220);
    }, { passive: false });
  }
  function layout(n) {
    const k = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / k);
    const cols = k * STEP + 1, rws = rows * STEP + 1;
    const tw = Math.round(64 * zoomK), th = tw / 2, pad = tw * 1.3, top = tw * 1.7;
    const ox = (rws + 1) * tw / 2 + pad, oy = top + th;
    const W = Math.round((cols + rws + 2) * tw / 2 + pad * 2), H = Math.round((cols + rws + 2) * th / 2 + top + pad + th);
    const P = (gx, gy) => [ox + (gx - gy) * tw / 2, oy + (gx + gy) * th / 2];
    const at = i => [1 + (i % k) * STEP, 1 + Math.floor(i / k) * STEP];
    return { k, rows, cols, rws, tw, th, W, H, P, at, z: tw / 64 };
  }
  const f1 = v => Math.round(v * 10) / 10;
  const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${fill}" ${extra}/>`;
  const up = (p, h) => [p[0], p[1] - h];
  const tile = (L, x, y, w = 1, h = 1) => [L.P(x, y), L.P(x + w, y), L.P(x + w, y + h), L.P(x, y + h)];
  const isPath = (x, y) => lay && x >= 0 && y >= 0 && x < lay.cols && y < lay.rws && (x % STEP === 0 || y % STEP === 0);
  function isoBox(L, gx, gy, w, d, h, c) {
    const n = L.P(gx, gy), e = L.P(gx + w, gy), s = L.P(gx + w, gy + d), wv = L.P(gx, gy + d); h *= L.z;
    return poly([wv, s, up(s, h), up(wv, h)], c[1]) + poly([s, e, up(e, h), up(s, h)], c[2]) + poly([up(n, h), up(e, h), up(s, h), up(wv, h)], c[0]);
  }
  function isoRoof(L, gx, gy, w, d, h, rh, c) {
    h *= L.z; rh *= L.z; const o = .12;
    const e = up(L.P(gx + w + o, gy - o), h), s = up(L.P(gx + w + o, gy + d + o), h), wv = up(L.P(gx - o, gy + d + o), h), n = up(L.P(gx - o, gy - o), h);
    const c0 = L.P(gx + w / 2, gy + d / 2), apex = [c0[0], c0[1] - h - rh];
    return poly([n, e, apex], c[1]) + poly([n, wv, apex], c[0]) + poly([wv, s, apex], c[0]) + poly([s, e, apex], c[1]);
  }
  const spr = (L, gx, gy, fn, s, off) => { const [x, y] = L.P(gx, gy); return fn(x, y - off * s * L.z, s * L.z); };
  const ell = (L, gx, gy, r, fill, ex = '') => { const [x, y] = L.P(gx, gy); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * L.tw / 1.414)}" ry="${f1(r * L.th / 1.414)}" fill="${fill}" ${ex}/>`; };
  const shadow = (L, gx, gy, r) => ell(L, gx, gy, r, 'rgba(0,0,0,.14)');
  const acacia = (x, y, s) => oimg('akasya', x, y, 76 * s, 1);
  const cactus = (x, y, s) => oimg('kaktus', x, y, 30 * s);
  const reed = (x, y, s) => oimg('saz', x, y, 26 * s, 1);
  const crystal = (x, y, s) => oimg('kristal', x, y, 30 * s);
  const mountain = (x, y, s) => oimg('dag', x, y, 88 * s);
  const volcano = (x, y, s) => oimg('yanardag', x, y, 84 * s);
  const bush = (x, y, s) => oimg('cali', x, y, 30 * s, 1);
  const igloo = (x, y, s) => oimg('iglo', x, y, 54 * s);

  function props(L, b, ox, oy) {
    const S = (u, v, fn, s, off) => shadow(L, ox + u, oy + v, .35 * s) + spr(L, ox + u, oy + v, fn, s, off);
    const E = (u, v, r, f, ex) => ell(L, ox + u, oy + v, r, f, ex);
    const B = (u, v, w, d, h, c) => isoBox(L, ox + u, oy + v, w, d, h, c);
    const Rf = (u, v, w, d, h, rh, c) => isoRoof(L, ox + u, oy + v, w, d, h, rh, c);
    const Fl = (u, v) => { const [x, y] = L.P(ox + u, oy + v); return oimg('cicek', x, y + 2 * L.z, 24 * L.z, 1); };
    const pond = (u, v, r, c1 = '#4aa6d9', c2 = '#8fd2f5') => E(u, v, r + .12, '#c9a46a') + E(u, v, r, c1) + E(u - r * .25, v - r * .25, r * .35, c2, 'opacity=".7"');
    switch (b) {
      case 'savan': return pond(1.1, 3, .55) + S(.9, .9, (x, y, s) => rock(x, y, s, '#c49a6c'), 1.3, 6) + S(3, .9, acacia, 1.1, 0) + S(3.4, 2.8, (x, y, s) => bush(x, y, s, '#9fae3a'), .9, 0);
      case 'tropik': return pond(2.7, 3, .55) + S(.6, .7, palm, 1.25, 16) + S(3.4, .6, palm, 1.35, 16) + S(.6, 3.2, (x, y, s) => bush(x, y, s, '#2f9b4f'), 1.2, 0) + S(1.9, .5, (x, y, s) => tree(x, y, s, '#2f9b4f'), .9, 14);
      case 'buzul': return E(1.6, 2.4, 1.05, '#5fb3e8') + E(1.35, 2.2, .4, '#bfe6ff', 'opacity=".8"') + S(3.1, 1, igloo, 1.1, 0) + B(.3, .4, .5, .5, 12, ['#ffffff', '#d6ebf8', '#c3def2']) + B(.9, .3, .4, .4, 9, ['#ffffff', '#d6ebf8', '#c3def2']);
      case 'ciftlik': return (() => { const [x, y] = L.P(ox + 3.7, oy + 1.5); return oimg('ahir', x, y + 6 * L.z, 1.45 * L.tw); })() + S(.7, .7, tree, 1, 14) + B(.5, 2.9, .9, .35, 6, ['#c98b4b', '#a8743c', '#8a5f30']) + Fl(2.2, 3.4, '#ff7aa2') + Fl(2.6, 3.6, '#ffd54a') + Fl(3.5, 3.2, '#b48cff');
      case 'golet': return pond(2, 2, 1.3, '#55aee0') + E(1.6, 2.3, .18, '#3fa34d') + E(2.4, 1.5, .16, '#3fa34d') + E(2.6, 2.5, .14, '#3fa34d') + S(.4, 1.1, reed, 1, 0) + S(.5, 1.7, reed, .9, 0) + S(3.6, 3.3, reed, 1, 0) + S(3.4, .5, (x, y, s) => bush(x, y, s), .9, 0);
      case 'koru': return S(.5, .5, pine, 1.05, 15) + S(1.6, .3, pine, .85, 15) + S(3.5, .6, pine, 1.15, 15) + S(.4, 2, pine, .8, 15) + (() => { const [x, y] = L.P(ox + 3.6, oy + 3.7); return oimg('kulube', x, y + 4 * L.z, 1.15 * L.tw); })() + S(1.6, 3.4, (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><rect x="-14" y="-8" width="28" height="8" rx="4" fill="#8a5a2b"/><circle cx="14" cy="-4" r="4" fill="#c69060"/></g>`, 1, 0);
      case 'deniz': return poly(tile(L, ox + .35, oy + .35, 3.3, 3.3), '#2b8fd6') + poly(tile(L, ox + .7, oy + .7, 2.6, 2.6), '#3aa6e8') + E(1.5, 1.6, .2, '#fff', 'opacity=".5"') + E(2.7, 2.4, .15, '#fff', 'opacity=".5"') + S(3.3, 3.3, (x, y, s) => rock(x, y, s, '#9aa3ad'), 1, 6);
      case 'col': return E(1.4, 2.6, 1, '#f7d58f') + S(.8, .9, cactus, 1.1, 0) + S(3.3, 1.2, cactus, .8, 0) + S(2.8, 3.2, (x, y, s) => rock(x, y, s, '#c98d5a'), 1.1, 6) + S(3.5, .4, palm, .9, 16);
      case 'bocek': return (() => { const [x, y] = L.P(ox + 3.5, oy + 1.1); return oimg('kovan', x, y + 4 * L.z, .75 * L.tw); })() + [[.6, .8, '#ff7aa2'], [1, 1.4, '#ffd54a'], [.5, 2.4, '#b48cff'], [1.4, 3.2, '#ff9a3c'], [2.3, 3.5, '#ff7aa2'], [3.4, 3.1, '#6ec6ff'], [3.6, 2.2, '#ffd54a'], [2, .6, '#ff7aa2'], [1.8, 2.2, '#ff9a3c']].map(([u, v, c]) => Fl(u, v, c)).join('') + S(.5, 3.5, (x, y, s) => bush(x, y, s, '#ff9ec4'), .8, 0);
      case 'dag': return S(1.2, .9, mountain, 1.1, 0) + S(3, .7, mountain, .85, 0) + S(.9, 3, (x, y, s) => rock(x, y, s), 1.1, 6) + S(3.3, 3, pine, .8, 15);
      case 'dino': return S(3, .9, volcano, 1.05, 0) + S(.6, .8, palm, 1.2, 16) + S(1, 3.1, (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><ellipse cy="-2" rx="14" ry="5" fill="#a07a4a"/><ellipse cx="-4" cy="-8" rx="5" ry="7" fill="#f5f0e0"/><ellipse cx="5" cy="-8" rx="5" ry="7" fill="#efe6c8"/></g>`, 1, 0) + S(3.5, 3.4, (x, y, s) => bush(x, y, s, '#3f8f3f'), 1, 0);
      case 'gizem': return E(2, 2, 1.2, 'rgba(255,255,255,.25)') + S(.8, .8, crystal, 1.1, 0) + S(3.2, 1, crystal, .9, 0) + S(2.9, 3.3, crystal, .8, 0) + S(.7, 3, crystal, .7, 0);
    }
    return '';
  }
  function groundTiles(L, ox, oy, c) { let s = ''; for (let y = 0; y < PS; y++) for (let x = 0; x < PS; x++) s += poly(tile(L, ox + x, oy + y), c[(x + y) % 2]); return s; }
  const FENCE_TINT = { buzul: 'saturate(.25) brightness(1.45)', gizem: 'hue-rotate(230deg) saturate(1.3)', dag: 'grayscale(.8) brightness(1.1)', deniz: 'saturate(.2) brightness(1.5)' };
  function fenceSvg(L, ox, oy, b, side, dashed) {
    const [c1, c2] = FENCE_C[b] || ['#c08a50', '#7a5226'], z = L.z, h = 15 * z;
    const edges = side === 'back' ? [[[0, 0], [PS, 0]], [[0, 0], [0, PS]]] : [[[PS, 0], [PS, PS]], [[0, PS], [PS, PS]]];
    let s = '';
    edges.forEach(([a, e2]) => {
      const A = L.P(ox + a[0], oy + a[1]), Bp = L.P(ox + e2[0], oy + e2[1]);
      if (dashed) { s += `<line x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(Bp[0])}" y2="${f1(Bp[1])}" stroke="#fff" stroke-width="${f1(2.5 * z)}" stroke-dasharray="${f1(7 * z)} ${f1(7 * z)}" opacity=".85"/>`; return; }
      const Lp = A[0] < Bp[0] ? A : Bp, Rp = A[0] < Bp[0] ? Bp : A, W = Rp[0] - Lp[0], k = (Rp[1] - Lp[1]) / W, n = 3, pw = W / n, ph = pw * OR.cit;
      const tint = FENCE_TINT[b] ? ` style="filter:${FENCE_TINT[b]}"` : '';
      s += `<g transform="matrix(1 ${k} 0 1 ${f1(Lp[0])} ${f1(Lp[1])})"${tint}>`;
      for (let t = 0; t < n; t++) s += `<image href="${OBJ_BASE}cit.webp" x="${f1(t * pw - .5)}" y="${f1(-ph * .92)}" width="${f1(pw + 1)}" height="${f1(ph)}" preserveAspectRatio="none"/>`;
      s += '</g>';
    });
    return s;
  }
  const hpColor = hp => hp > 60 ? '#4cc36b' : hp > 30 ? '#ffc93c' : '#ff6b6b';
  function animalPos(i) { const [gx, gy] = lay.at(i); return lay.P(gx + .7 + Math.random() * 2.6, gy + .7 + Math.random() * 2.6); }

  // ---------------------------------------------------------------- tam ekran: harita tüm ekranı kaplar; destekleyen cihazlarda tarayıcı çubukları da gizlenir
  const isFull = () => document.body.classList.contains('bz-full');
  function setFull(on, quiet) {
    document.body.classList.toggle('bz-full', on);
    try {
      const de = document.documentElement;
      if (on && !document.fullscreenElement && de.requestFullscreen) de.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (e) {}
    recenter = true;
    if (!quiet && $('bzGrid')) setTimeout(bahce, 120);   // yeni boyuta göre yeniden yerleştir
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && isFull()) setFull(false); });
  let rzT = 0;   // tam ekrana geçince/telefon dönünce ekran boyutu değişir: haritayı yeniden yerleştir
  window.addEventListener('resize', () => { if (!isFull() || !$('bzGrid') || !$('modal').classList.contains('hidden')) return; clearTimeout(rzT); rzT = setTimeout(() => { recenter = true; bahce(); }, 220); });
  function bahce() {
    stopTimer(); Q = null; closeModal(); clearInterval(roam);
    const oldWrap = $('bzWrap'); if (recenter) { lastScroll = null; recenter = false; } else if (oldWrap && oldWrap.scrollWidth) lastScroll = [(oldWrap.scrollLeft + oldWrap.clientWidth / 2) / oldWrap.scrollWidth, oldWrap.scrollTop / oldWrap.scrollHeight];
    const d = D(), first = !d.hello; if (first) { d.hello = 1; save(); }
    const w = waiting();
    const n = d.open + (d.open < MAX_PLOTS ? 1 : 0); let L = lay = layout(n);
    if (isFull()) { fullMin = zoomK * Math.max(window.innerWidth / L.W, window.innerHeight / L.H) * 1.01; if (zoomK < fullMin) { zoomK = fullMin; L = lay = layout(n); } }
    const z = L.z;
    let back = '', front = '', mid = '', top = '';
    // ada (zemin) ve kenar yüzleri
    const m0 = L.P(-1, -1), m1 = L.P(L.cols + 1, -1), m2 = L.P(L.cols + 1, L.rws + 1), m3 = L.P(-1, L.rws + 1), dep = 22 * z;
    back += poly([m3, m2, up(m2, -dep), up(m3, -dep)], '#9b6b3a') + poly([m2, m1, up(m1, -dep), up(m2, -dep)], '#7d5530') + poly([m0, m1, m2, m3], '#8fd16a');
    back += poly([up(m3, -dep * .35), up(m2, -dep * .35), up(m2, -dep * .5), up(m3, -dep * .5)], '#6fae4c') + poly([up(m2, -dep * .35), up(m1, -dep * .35), up(m1, -dep * .5), up(m2, -dep * .5)], '#5f9a40');
    for (let y = 0; y < L.rws; y++) for (let x = 0; x < L.cols; x++) if (isPath(x, y)) back += poly(tile(L, x, y), (x + y) % 2 ? '#e8ca97' : '#e0c08a');
    // arka kenar ağaçları
    const trees = [];
    for (let g = -1; g <= L.cols; g += 1.6) trees.push([g, -.7, Math.random() < .5 ? 'p' : 't']);
    for (let g = .6; g <= L.rws; g += 1.6) trees.push([-.7, g, Math.random() < .5 ? 'p' : 't']);
    trees.forEach(([x, y, t]) => back += shadow(L, x, y, .35) + (t === 'p' ? spr(L, x, y, pine, 1.1, 15) : spr(L, x, y, (a, b2, s) => tree(a, b2, s, Math.random() < .5 ? '#45a845' : '#3a9a48'), 1.15, 14)));
    // arsalar
    for (let s = 0; s < L.k * L.rows; s++) {
      const [ox, oy] = L.at(s), cen = L.P(ox + 2, oy + 2), nTop = L.P(ox, oy), sCor = L.P(ox + PS * .42, oy + PS);
      const hit = (attr, hl) => front += poly(tile(L, ox, oy, PS, PS), hl ? 'rgba(255,138,61,.18)' : 'rgba(255,255,255,0)', `${attr} style="pointer-events:all;cursor:pointer" ${hl ? `stroke="#ff8a3d" stroke-width="${f1(4 * z)}"` : ''}`);
      const badge = (html, cls = '') => top += `<div class="iz-badge ${cls}" style="left:${f1(cen[0])}px;top:${f1(nTop[1] - 4 * z)}px">${html}</div>`;
      const sign = html => top += `<div class="iz-sign" style="left:${f1(sCor[0])}px;top:${f1(sCor[1] - 2 * z)}px">${html}</div>`;
      if (s < d.open) {
        const p = d.plots[s];
        if (p) {
          tick(p);
          const b = biomeOf(p.sp), hp = happy(p), coins = boxCoins(p), em = art(p.sp);
          back += groundTiles(L, ox, oy, GROUND[b] || GROUND.ciftlik) + fenceSvg(L, ox, oy, b, 'back') + props(L, b, ox, oy);
          front += fenceSvg(L, ox, oy, b, 'front');
          p.an.slice(0, 8).forEach(a => { const [x, y] = animalPos(s); mid += animalSpan(p, 'iz' + (NOW() - a.b < GROW_MS ? ' baby' : ''), `left:${f1(x)}px;top:${f1(y)}px;z-index:${Math.round(y)}`).replace('<span ', `<span data-p="${s}" `); });
          ((SPOTS[b] || {}).water || []).slice(0, 1).forEach(wt => { if (b === 'golet' || b === 'deniz' || b === 'buzul') for (let k = 0; k < (b === 'deniz' ? 3 : 2); k++) { const [x, y] = waterPt(s, wt); mid += `<span class="iz-fish" data-p="${s}" style="left:${f1(x)}px;top:${f1(y)}px;z-index:${Math.round(y)}"><i>${['🐟', '🐠', '🐡'][k % 3]}</i></span>`; } });
          if (p.nest) { const [x, y] = L.P(ox + 3.2, oy + 2.6); mid += `<span class="bz-egg iz" style="left:${f1(x)}px;top:${f1(y)}px;z-index:${Math.round(y)}">${nestIcon(p.sp)}</span>`; }
          const bub = hp < 35 ? `${foodOf(p.sp)} aç!` : coins >= 5 ? `💰 ${coins}` : p.newBaby ? (laysEggs(p.sp) ? '🐣 yavru!' : '🍼 yavru!') : p.nest ? nestIcon(p.sp) : '';
          badge(bub ? bub : p.an.length, bub ? 'alert' : '');
          sign(`${p.sp.startsWith('hyb:') ? '✨' : ''}${esc(nameOf(p.sp))} ${'⭐'.repeat(p.lvl)}<i class="iz-hp"><b style="width:${hp}%;background:${hpColor(hp)}"></b></i>`);
          hit(`data-p="${s}"`, mode === 'move' && pickA === s);
        } else {
          back += groundTiles(L, ox, oy, ['#cdebb0', '#c3e3a4']) + fenceSvg(L, ox, oy, '', 'back', 1);
          front += fenceSvg(L, ox, oy, '', 'front', 1);
          badge(w.length ? '➕ 🐾' : '➕', w.length ? 'alert' : '');
          sign(T('Boş arsa'));
          hit(`data-empty="${s}"`, mode === 'move' && pickA != null);
        }
      } else if (s === d.open && d.open < MAX_PLOTS) {
        back += groundTiles(L, ox, oy, ['#86c962', '#7dbf59']) + spr(L, ox + 1, oy + 1, (a, b2, sc) => bush(a, b2, sc, '#5aa64a'), 1, 0) + spr(L, ox + 3, oy + 2.6, (a, b2, sc) => rock(a, b2, sc, '#a9b19a'), 1, 6) + shadow(L, ox + 2.4, oy + 1, .3) + spr(L, ox + 2.4, oy + 1, tree, .9, 14);
        badge('🔒');
        sign(T`Yeni arsa · 💰 ${PLOT_COST(d.open - START_PLOTS)}`);
        hit('data-buy="1"');
      } else {
        back += spr(L, ox + 1.2, oy + 1.4, tree, 1, 14) + spr(L, ox + 2.8, oy + 2.4, pine, 1, 15) + spr(L, ox + 1.6, oy + 3.2, (a, b2, sc) => bush(a, b2, sc), 1, 0);
      }
    }
    // ön kenar çalıları
    for (let g = 0; g <= L.rws; g += 1.3) front += spr(L, L.cols + .45, g, (a, b2, s) => bush(a, b2, s, '#3f9a3f'), .9, 0);
    for (let g = 0; g <= L.cols; g += 1.3) front += spr(L, g, L.rws + .45, (a, b2, s) => bush(a, b2, s, '#3f9a3f'), .9, 0);
    // giriş kapısı (alt köşe)
    const gate = L.P(L.cols, L.rws);
    top += `<div class="iz-gate" style="left:${f1(gate[0])}px;top:${f1(gate[1] - 6 * z)}px">🦁 ${esc(S.name || '')} ${T('Safari Bahçesi')}</div>`;
    // ziyaretçiler (yollarda yürür)
    const PEOPLE = ['🧒', '👧', '👦', '👩', '👨', '👵', '🧑', '👶'];
    const nv = Math.min(8, 1 + Math.ceil(totalAnimals() / 3));
    for (let i = 0; i < nv; i++) {
      let x, y, g = 0; do { x = Math.floor(Math.random() * L.cols); y = Math.floor(Math.random() * L.rws); } while (!isPath(x, y) && g++ < 200);
      const [px, py] = L.P(x + .5, y + .5);
      top += `<span class="iz-v" data-x="${x}" data-y="${y}" style="left:${f1(px)}px;top:${f1(py)}px;z-index:${Math.round(py)}"><i><em><img class="bz-img" src="${OBJ_BASE}${PEOPLE_IMG[i % PEOPLE_IMG.length]}.webp" alt="" draggable="false" decoding="async"></em></i></span>`;
    }
    view.innerHTML = T`<div class="bz-top"><span class="bz-pill c">💰 ${d.coins}</span><span class="bz-pill f">🥕 ${d.food}</span><span class="bz-pill">🐾 ${totalAnimals()}</span>${Object.keys(d.lab).length ? `<span class="bz-pill">🧪 ${Object.keys(d.lab).length}</span>` : ''}<button class="bz-pill bz-fs" id="bzFs" aria-label="${isFull() ? T('Tam ekrandan çık') : T('Tam ekran')}">${isFull() ? '✕' : '⛶'}</button></div>
      <div class="bz-say" id="bzSay"></div>
      <div class="iz-box"><div class="iz-wrap" id="bzWrap"><div class="iz-map" id="bzGrid" style="width:${L.W}px;height:${L.H}px;--az:${Math.round(30 * z)}px;--vz:${Math.round(21 * z)}px">
        <svg width="${L.W}" height="${L.H}" class="iz-back">${back}</svg>
        <div class="iz-layer">${mid}</div>
        <svg width="${L.W}" height="${L.H}" class="iz-front">${front}</svg>
        <div class="iz-layer">${top}</div>
      </div></div>
      <div class="iz-zoom"><button data-z="1" aria-label="Yakınlaştır">＋</button><button data-z="-1" aria-label="Uzaklaştır">－</button></div></div>
      <div class="bz-acts"><button data-act="lab"><b>🧪</b>Laboratuvar</button><button data-act="album"><b>📖</b>Albüm</button><button data-act="move" class="${mode === 'move' ? 'on' : ''}"><b>✋</b>Düzenle</button></div>`;
    view.querySelectorAll('[data-p]').forEach(el => { if (el.tagName.toLowerCase() === 'polygon') el.onclick = () => tapPlot(+el.getAttribute('data-p')); });
    view.querySelectorAll('[data-empty]').forEach(el => el.onclick = () => { const i = +el.getAttribute('data-empty'); mode === 'move' && pickA != null ? movePlot(pickA, i) : adopt(i); });
    const buy = view.querySelector('[data-buy]'); if (buy) buy.onclick = buyPlot;
    view.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { sndTap && sndTap(); ({ lab: labUI, album, move: toggleMove })[b.dataset.act](); });
    $('bzFs').onclick = () => { sndTap && sndTap(); setFull(!isFull()); };
    const wrap = $('bzWrap');
    view.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const cx = wrap.clientWidth / 2, cy = wrap.clientHeight / 2; if (zoomTo(zoomK * (b.dataset.z > 0 ? 1.2 : 1 / 1.2), wrap.scrollLeft + cx, wrap.scrollTop + cy, cx, cy)) sndTap && sndTap(); });
    d.plots.forEach(p => { if (p) delete p.newBaby; }); save();
    panZoom(wrap, $('bzGrid'));
    if (zoomFocus) { const [fx, fy, cx, cy] = zoomFocus; zoomFocus = null; wrap.scrollLeft = fx * L.W - cx; wrap.scrollTop = fy * L.H - cy; }
    else if (lastScroll) { wrap.scrollLeft = lastScroll[0] * wrap.scrollWidth - wrap.clientWidth / 2; wrap.scrollTop = lastScroll[1] * wrap.scrollHeight; }
    else { wrap.scrollLeft = (L.W - wrap.clientWidth) / 2; wrap.scrollTop = Math.max(0, L.P(0, 0)[1] - L.tw * 1.2); }
    say(mode === 'move' ? T('✋ Yerini değiştirmek istediğin evi seç, sonra gideceği arsaya dokun.')
      : first ? T`Hoş geldin! Burası senin <b>safari bahçen</b>. Derslerde ⭐ kazandıkça yeni hayvanlar gelir. Soru çözerek <b>💰 para</b> ve <b>🥕 yem</b> kazan, hayvanlarını besle, mutlu olunca <b>yavrulasınlar</b>! Haritayı parmağınla kaydırabilirsin.`
      : w.length ? T`🐾 <b>${w.length}</b> yeni hayvan bahçene gelmeyi bekliyor! Boş bir arsaya (➕) dokun.`
      : T`Bir eve dokun: besle, bağış kutusunu topla, evi büyüt. 🧪 Laboratuvarda karma hayvan yap!`);
    document.querySelectorAll('#bzGrid .bz-an').forEach(initAnimal);
    cur = null; curUntil = 0; roam = setInterval(wander, 600); setTimeout(wander, 80);
    document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x.dataset.n === 'zoo'));
  }
  function stepVisitor(v) {
    let x = +v.dataset.x, y = +v.dataset.y; const px = +(v.dataset.px ?? -1), py = +(v.dataset.py ?? -1);
    let nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => isPath(a, b));
    const fwd = nb.filter(([a, b]) => a !== px || b !== py); if (fwd.length) nb = fwd;
    if (!nb.length) return;
    const [nx, ny] = nb[Math.floor(Math.random() * nb.length)];
    const [ax] = lay.P(x + .5, y + .5), [bx, by] = lay.P(nx + .5, ny + .5);
    v.dataset.px = x; v.dataset.py = y; v.dataset.x = nx; v.dataset.y = ny;
    v.style.left = f1(bx) + 'px'; v.style.top = f1(by) + 'px'; v.style.zIndex = Math.round(by);
    v.firstChild.style.transform = bx < ax ? 'scaleX(-1)' : '';
  }
  // Sırayla hareket: aynı anda yalnızca bir hayvan ya da ziyaretçi hareket eder; o durunca sıradaki başlar.
  let cur = null, curUntil = 0, beat = 0;
  const busy = () => (cur && cur._t) || Date.now() < curUntil;
  function wander() {
    if (!$('bzGrid') && !document.querySelector('.bz-big')) { clearInterval(roam); return; }
    if (document.hidden) return;                           // sekme arka plandayken boşuna çalışmasın
    beat++;
    if (!busy()) {
      cur = null;
      const big = [...document.querySelectorAll('.bz-big .bz-an')];
      if (big.length) { const a = big[Math.floor(Math.random() * big.length)]; behave(a, () => [12 + Math.random() * 66, 38 + Math.random() * 34], '%'); cur = a; curUntil = Date.now() + 400; }
      else if ($('bzGrid') && lay) {
        const an = [...document.querySelectorAll('#bzGrid .bz-an')].filter(a => !a._t), vs = [...document.querySelectorAll('#bzGrid .iz-v')], fs = [...document.querySelectorAll('#bzGrid .iz-fish')];
        const all = an.map(a => ['a', a]).concat(vs.map(v => ['v', v]), fs.map(f => ['f', f]));
        if (all.length) {
          const [k, e] = all[Math.floor(Math.random() * all.length)];
          if (k === 'a') { behave(e, () => animalPos(+e.dataset.p), 'px'); cur = e; curUntil = Date.now() + 500; }
          else if (k === 'v') {                              // ziyaretçi birkaç adım yürür, sonra durur
            const n = 1 + Math.floor(Math.random() * 3); e.classList.add('go');
            for (let s = 0; s < n; s++) setTimeout(() => { if (e.isConnected) stepVisitor(e); }, s * 3000);
            curUntil = Date.now() + n * 3000 + 150; setTimeout(() => e.classList.remove('go'), n * 3000);
          } else {
            const p = D().plots[+e.dataset.p], wt = p && ((SPOTS[biomeOf(p.sp)] || {}).water || [])[0];
            if (wt) { const [x, y] = waterPt(+e.dataset.p, wt); e.firstChild.style.transform = x > parseFloat(e.style.left) ? 'scaleX(-1)' : ''; e.style.left = f1(x) + 'px'; e.style.top = f1(y) + 'px'; curUntil = Date.now() + 3000; }
          }
        }
      }
    }
    if (!$('bzGrid') || !lay || beat % 5) return;
    // mutlu evlerden kalp uçar (hareket değil, küçük bir süs)
    const d = D(), happyPlots = d.plots.map((p, i) => p && happy(p) > 60 ? i : -1).filter(i => i >= 0 && i < d.open);
    if (happyPlots.length && Math.random() < .6) {
      const i = happyPlots[Math.floor(Math.random() * happyPlots.length)], [x, y] = animalPos(i), h = document.createElement('span');
      h.className = 'iz-heart'; h.textContent = Math.random() < .8 ? '❤️' : '🎵'; h.style.left = f1(x) + 'px'; h.style.top = f1(y - 30 * lay.z) + 'px';
      const layer = document.querySelector('#bzGrid .iz-layer:last-child'); if (layer) { layer.appendChild(h); setTimeout(() => h.remove(), 1700); }
    }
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
    const egg = laysEggs(p.sp);
    const why = p.nest ? (egg ? T`🥚 Yuvada bir yumurta var! ~${nestLeft} dakika sonra yumurtadan yavru çıkacak.` : T`💕 Anne yavrusunu karnında taşıyor! ~${nestLeft} dakika sonra yavru doğacak.`)
      : p.an.length >= cap(p) ? T`🏠 Ev dolu. Yavru için evi büyüt.`
      : adults(p).length < 2 ? T`🐾 Yavrular büyüyünce çoğalabilirler.`
      : hp < 60 ? T`💛 Çoğalmaları için mutlu olmalılar: besle!` : (egg ? T`💞 Çok mutlular, yakında yuva kurup yumurtlayacaklar.` : T`💞 Çok mutlular, yakında yavruları olacak.`);
    openModal(T`<div class="bz-big">${scene(bio)}${animalsHTML(p, 1)}</div>
      <h2 style="margin:4px 0;text-align:center">${p.sp.startsWith('hyb:') ? '✨ ' : ''}${esc(nameOf(p.sp))} ailesi</h2>
      <p class="muted" style="text-align:center;margin:2px 0">${BIOME_NAME[bio]} · ${'🏠'.repeat(lvl)} Seviye ${lvl} · ${p.an.length}/${cap(p)} hayvan${babies ? T` · ${babies} yavru` : ''}</p>
      <div class="bz-bar" style="height:10px"><i style="width:${hp}%;background:${hp > 60 ? '#4cc36b' : hp > 30 ? '#ffc93c' : '#ff6b6b'}"></i></div>
      <p style="text-align:center;margin:6px 0 2px;font-size:15px">😊 Mutluluk %${hp} · ${why}</p>
      <div class="row" style="margin-top:8px"><button class="btn green" id="bzFeed" ${hp >= 95 ? 'disabled' : ''}>${foodOf(p.sp)} Besle ·${need}🥕</button>
      <button class="btn" id="bzBox" ${coins < 1 ? 'disabled' : ''}>💰 Topla ·${coins}</button></div>
      ${lvl < 3 ? T`<button class="btn blue" id="bzUp">⬆️ Evi büyüt → ${CAP[lvl + 1]} hayvan (💰 ${UP_COST[lvl]})</button>` : ''}
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    cur = null; curUntil = 0; setTimeout(wander, 60); clearInterval(roam); roam = setInterval(wander, 600);
    $('bzFeed').onclick = () => {
      if (d.food < need) { closeModal(); bildir(T`Yeterli yemin yok (🥕 ${d.food}/${need}). Soru çöz, her turda yem kazanırsın!`, { emoji: '🥕', baslik: T('Yem bitti') }).then(bahce); return; }
      d.food -= need; p.fed = NOW(); tick(p); save(); sndOk && sndOk(); confetti && confetti([foodOf(p.sp), '💚', emojiOf(p.sp).length < 4 ? emojiOf(p.sp) : '✨']); tapPlot(i);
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
  // Tarif kitabı: çizimi hazır karışımlar (kafa, gövde). İki hayvan da bahçedeyse deney yapılabilir.
  const RECIPES = [['maymun', 'tavsan'], ['aslan', 'fil'], ['penguen', 'zurafa'], ['kedi', 'kurbaga'], ['panda', 'kaplumbaga'], ['tilki', 'kelebek'], ['civciv', 'kopek'], ['baykus', 'aslan'], ['tavsan', 'balina'], ['kopek', 'penguen']];
  const idOfSlug = n => { const e = Object.keys(SLUG).find(k => SLUG[k] === n), t = e && TOPICS.find(x => x.emoji === e); return t ? t.id : null; };
  function labUI() {
    const d = D(), owned = new Set(d.plots.filter(p => p && !p.sp.startsWith('hyb:')).map(p => p.sp));
    const rows = RECIPES.map(([h, g]) => { const a = idOfSlug(h), b = idOfSlug(g); if (!a || !b) return null; const key = 'hyb:' + [a, b].sort().join('+'); return { a, b, key, made: !!d.lab[key], can: owned.has(a) && owned.has(b), img: 'karma-' + h + '-' + g }; }).filter(Boolean);
    rows.sort((x, y) => (y.can && !y.made) - (x.can && !x.made) || x.made - y.made);
    openModal(`<div class="head"><div class="big">🧪</div><h2>${T('Karma Hayvan Laboratuvarı')}</h2><p class="muted">${T('İki hayvan da bahçendeyse onları birleştirebilirsin. 3 soruluk deneyi başar, yeni bir hayvan doğsun!')}</p></div>
      <div class="bz-rec">${rows.map((r, i) => `<div class="bz-rc${r.made ? ' made' : ''}${r.can || r.made ? '' : ' lock'}">
        <div class="bz-rc-img">${IMGS.has(r.img) ? imgTag(r.img) : '❓'}</div>
        <div class="bz-rc-t"><b>${r.made ? esc(d.lab[r.key].name) : r.can ? esc(hybName(r.a, r.b)) : '???'}</b>
          <span>${bodyOf(emojiOf(r.a))} ${esc(nameOf(r.a))} ${T('kafası')}</span><span>${bodyOf(emojiOf(r.b))} ${esc(nameOf(r.b))} ${T('gövdesi')}</span></div>
        ${r.made ? '<em>✔</em>' : r.can ? `<button class="btn green" data-go="${i}">⚗️ 💰15</button>` : '<em>🔒</em>'}</div>`).join('')}</div>
      <button class="btn ghost" onclick="closeModal()">${T('Kapat')}</button>`);
    document.querySelectorAll('[data-go]').forEach(btn => btn.onclick = () => {
      const r = rows[+btn.dataset.go];
      if (d.coins < 15) { closeModal(); bildir(T('Deney için 💰 15 gerekiyor. Soru çözerek para kazan!'), { emoji: '🧪', baslik: T('Para yetmiyor') }); return; }
      d.coins -= 15; save(); experiment(r.a, r.b);
    });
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
      d.lab[key] = { a: emojiOf(a), b: emojiOf(b), ai: a, bi: b, name, at: Date.now() };
      // Gizemli Ada'ya yerleştir: boş arsa varsa oraya, yoksa yeni arsa (ücretsiz) açılır
      let i = -1; for (let k = 0; k < d.open; k++) if (!d.plots[k]) { i = k; break; }
      if (i < 0 && d.open < MAX_PLOTS) { i = d.open; d.open++; }
      if (i >= 0) d.plots[i] = newPlot(key);
      save(); sndWin && sndWin(); confetti && confetti(['✨', '🧪', emojiOf(a), emojiOf(b), '🎉']);
      openModal(T`<div class="head"><div class="big bz-born">${art(key)}</div><h2>Yeni tür: ${esc(name)}!</h2>
        <p>${emojiOf(a)} ${esc(nameOf(a))} + ${emojiOf(b)} ${esc(nameOf(b))} karışımı. ${i >= 0 ? T('Bir çifti Gizemli Ada\'ya yerleşti 🔮') : T('Albümüne eklendi (parkta boş yer yok).')}</p></div>
        <button class="btn" id="bzSee">🦁 Bahçeye git</button>`);
      $('bzSee').onclick = () => { closeModal(); bahce(); };
    };
    next();
  }
  function album() {
    const d = D(), keys = Object.keys(d.lab), owned = new Set(d.plots.filter(Boolean).map(p => p.sp));
    const species = TOPICS.map(t => `<span class="bz-alb${owned.has(t.id) ? '' : ' lock'}" title="${esc(t.animal)}">${bodyOf(t.emoji)}</span>`).join('');
    openModal(T`<div class="head"><div class="big">📖</div><h2>Hayvan Albümü</h2><p class="muted">${owned.size - keys.filter(k => owned.has(k)).length}/${TOPICS.length} tür · ${keys.length} karma hayvan</p></div>
      <b>🐾 Türler</b><div class="bz-list" style="font-size:30px">${species}</div>
      <b>✨ Karma hayvanlar</b><div class="bz-list">${keys.length ? keys.map(k => `<span class="bz-alb h">${art(k)}<small>${esc(d.lab[k].name)}</small></span>`).join('') : `<span>${T('Henüz yok — 🧪 laboratuvarda dene!')}</span>`}</div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
  }

  // ---------------------------------------------------------------- bağlantılar
  zoo = bahce; window.bahce = bahce;
  const navBtn = document.querySelector('#nav [data-n="zoo"]');
  if (navBtn) { navBtn.innerHTML = `<b>🦁</b>${T('Bahçem')}`; navBtn.onclick = () => { sndTap && sndTap(); mode = null; bahce(); document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === navBtn)); }; }
  const _home = home;
  home = function () {
    if (isFull()) setFull(false, true);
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
