'use strict';
/* =========================================================
   Safari Koşusu — oyunun kendisi (macera.js, oyun açılınca yükler; çizim macera-motor.js'te, kurallar macera.js'te)
   Akış: başlangıç ekranı (hayvan ve süs seçimi) → koşu → soru kapıları → … → sonuç (macera.bitti)
   Uzaklıklar metredir; hayvan z=0'da durur, dünya ona doğru kayar.
   ========================================================= */
(function () {
  const K = window.MaceraKural, MM = window.MaceraMotor, SERIT = 2, sinif = t => GRADES[t.id] || 0;
  const AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SAVANA = '🦁🐘🦒🦓🐆🦏🐗🐃🦘🐯', COL = '🐫🐪🦎🐜🦖', ZAMAN = ['Gündüz', 'Gün batımı', 'Yıldızlı gece', 'Şafak'];
  const YEM = { elma: '🍎', havuc: '🥕', muz: '🍌', bal: '🍯', kemik: '🦴', balik: '🐟', yaprak: '🍃', peynir: '🧀', yildiz: '⭐', cicek: '🌸', findik: '🌰', karpuz: '🍉', karides: '🦐', yosun: '🌿', sinek: '🪰' };
  const dunyaAd = e => { const m = K.mod(e), k = [...e][0]; return m === 'uc' ? 'gok' : m === 'yuz' ? 'deniz' : [...SAVANA].includes(k) ? 'savana' : [...COL].includes(k) ? 'col' : 'orman'; };
  const yumusa = (a, b, h, dt) => a + (b - a) * (1 - Math.exp(-h * dt)), kis = (v, a, b) => Math.max(a, Math.min(b, v));

  const css = document.createElement('style');
  css.textContent = `
  body.mcAc{overflow:hidden}
  #mc{position:fixed;inset:0;z-index:30;overflow:hidden;background:#9fd0f5;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit;color:#2d2a32;--u:env(safe-area-inset-top);--a:env(safe-area-inset-bottom)}
  #mc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  :where(#mc) button{font:inherit;cursor:pointer;touch-action:manipulation}
  #mc button:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .mcUst{position:absolute;left:10px;right:10px;top:calc(8px + var(--u));display:flex;align-items:center;gap:8px;pointer-events:none}
  .mcUst>*{pointer-events:auto}
  .mcDg{width:48px;height:48px;flex:none;border:0;border-radius:16px;background:#fff;font-size:20px;box-shadow:0 3px 0 rgba(20,30,60,.22);display:grid;place-items:center;color:#2d2a32}
  .mcKp{background:rgba(22,26,54,.62);color:#fff;border-radius:999px;padding:5px 13px;font-weight:800;font-size:18px;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}
  #mcSk{margin-left:auto;font-size:22px;padding:3px 15px}
  .mcAlt{position:absolute;left:10px;top:calc(64px + var(--u));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none;transition:opacity .2s}
  .mcAlt .mcKp{font-size:16px;padding:3px 12px}
  .mcAlt .guc{background:#7b3ff2;position:relative;overflow:hidden}.mcAlt .guc i{position:absolute;left:0;bottom:0;height:4px;background:#ffe066;width:100%}
  #mcM{position:absolute;left:0;right:0;top:30%;text-align:center;pointer-events:none;font-weight:900;color:#fff;font-size:clamp(30px,9vw,52px);line-height:1.1;padding:0 16px;text-shadow:0 3px 0 rgba(30,20,70,.55),0 0 18px rgba(30,20,70,.45);opacity:0}
  #mcM small{display:table;margin:6px auto 0;font-size:18px;font-weight:800;line-height:1.3;background:rgba(22,26,54,.62);border-radius:16px;padding:5px 14px;text-shadow:none}
  #mcM.on{animation:mcPop 1.5s ease-out both}
  @keyframes mcPop{0%{opacity:0;transform:scale(.5)}14%{opacity:1;transform:scale(1.12)}24%{transform:scale(1)}78%{opacity:1}100%{opacity:0;transform:translateY(-26px)}}
  .mcS{position:absolute;left:10px;right:10px;top:calc(64px + var(--u));max-width:680px;margin:0 auto;background:#fff;border-radius:22px;box-shadow:0 6px 0 rgba(20,30,60,.18);padding:10px 14px;text-align:center;max-height:38vh;overflow:auto;touch-action:pan-y;user-select:text;overscroll-behavior:contain}
  .mcS .q{font-size:clamp(23px,7vw,34px);font-weight:800;line-height:1.25}.mcS .q.long{font-size:19px;line-height:1.3;font-weight:700}
  .mcS .sb{font-size:15px;color:#6d6675}.mcS .vis{margin:4px auto;max-width:100%}.mcS .vis svg{max-width:100%;max-height:22vh;height:auto}.mcS .vis img{max-height:20vh}
  .mcS .ses{border:0;background:#e9f1ff;color:#1f4fa0;border-radius:12px;min-height:40px;padding:4px 14px;font-weight:800;font-size:16px;margin-top:4px}
  .mcC{position:absolute;left:10px;right:10px;bottom:calc(12px + var(--a));max-width:680px;margin:0 auto;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}
  .mcC button{--r:#2f8dff;position:relative;border:0;border-radius:20px;min-height:84px;padding:20px 6px 8px;background:#fff;color:#2d2a32;font-weight:900;font-size:26px;line-height:1.15;box-shadow:inset 0 0 0 4px var(--r),0 5px 0 rgba(20,30,60,.25);overflow-wrap:anywhere}
  .mcC button em{position:absolute;left:0;right:0;top:0;height:18px;border-radius:20px 20px 0 0;background:var(--r);color:#fff;font-style:normal;font-size:13px;line-height:18px;font-weight:800}
  .mcC button.on{background:var(--r);color:#fff;transform:translateY(-4px)}
  .mcC button.on .frac *{border-color:#fff}
  .mcC.uz{grid-auto-flow:row;gap:7px}.mcC.uz button{min-height:54px;padding:7px 12px 7px 48px;text-align:left;font-size:17px;font-weight:800;line-height:1.25}
  .mcC.uz button em{top:0;bottom:0;right:auto;width:38px;height:auto;border-radius:20px 0 0 20px;font-size:15px;display:grid;place-items:center}.mcC.uz button.on{transform:translateX(4px)}
  .mcE{position:absolute;left:0;top:0;transform-origin:50% 50%;pointer-events:none;background:#fff;border-radius:16px;border:5px solid #2f8dff;min-width:84px;padding:0 10px;text-align:center;font-weight:900;font-size:38px;line-height:1.3;white-space:nowrap;will-change:transform;display:none}
  .mcP{position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(18,20,48,.5);overflow:auto;touch-action:pan-y}
  .mcP>div{background:#fff;border-radius:26px;padding:16px;width:min(480px,100%);text-align:center;max-height:92vh;overflow:auto;user-select:text}
  .mcP h2{margin:2px 0 6px;font-size:26px}.mcP p{margin:4px 0;font-size:17px}.mcP .steps{text-align:left;font-size:16px;background:#fff8ea;border-radius:14px;padding:9px 12px;margin:8px 0;line-height:1.4}
  .mcP .dgr{font-size:26px;font-weight:900;background:#e3f8ec;color:#17804a;border-radius:16px;padding:8px 10px;margin:6px 0;overflow-wrap:anywhere}
  .mcG{position:absolute;inset:0;pointer-events:none}.mcG>*{pointer-events:auto}
  .mcG .bas{position:absolute;left:68px;right:68px;top:calc(8px + var(--u));text-align:center;color:#fff;text-shadow:0 2px 0 rgba(30,20,70,.5),0 0 14px rgba(30,20,70,.35);pointer-events:none}
  .mcG .bas b{display:block;font-size:30px;line-height:1.05;font-weight:900}.mcG .bas span{font-size:16px;font-weight:700}
  .mcG .ad{display:flex;align-items:center;gap:8px}.mcG .ad>div{flex:1;min-width:0}
  .mcG .ok{flex:none;width:52px;height:56px;border:0;border-radius:18px;background:#f1eaff;font-size:22px;box-shadow:0 4px 0 #d5c6f5;color:#5a2bc0}
  .mcG .alt{position:absolute;left:10px;right:10px;bottom:calc(12px + var(--a));max-width:520px;margin:0 auto;background:#fff;border-radius:26px;padding:12px 14px;text-align:center;box-shadow:0 6px 0 rgba(20,30,60,.18)}
  .mcG .alt h2{margin:0;font-size:22px;line-height:1.15}.mcG .alt p{margin:2px 0;font-size:15px;color:#6d6675}
  .mcSus{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0}
  .mcSus button{border:3px solid #eadfcd;background:#fffaf2;border-radius:14px;min-height:54px;font-size:22px;line-height:1.1;padding:2px;color:#2d2a32}.mcSus button small{display:block;font-size:12px;font-weight:700;color:#6d6675}
  .mcSus button.on{border-color:#7b3ff2;background:#f1eaff}.mcSus button[aria-disabled=true]{opacity:.62}
  .mcG .git{display:block;width:100%;border:0;border-radius:20px;min-height:62px;font-size:25px;font-weight:900;color:#fff;background:linear-gradient(100deg,#7b3ff2,#e5408f);box-shadow:0 5px 0 #8f2a72}
  .mcIp{position:absolute;left:0;right:0;bottom:calc(26px + var(--a));display:flex;justify-content:center;gap:8px;pointer-events:none;flex-wrap:wrap;padding:0 10px}
  .mcIp span{background:rgba(22,26,54,.7);color:#fff;border-radius:16px;padding:7px 12px;font-weight:800;font-size:16px}.mcIp b{color:#ffe066}
  .mcKz{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 30px rgba(232,50,70,.8);opacity:0;transition:opacity .35s}
  @media (max-height:520px) and (orientation:landscape){
    .mcS .q{font-size:22px}.mcS .q.long{font-size:17px}
    .mcS{left:10px;right:auto;width:44vw;max-height:calc(100vh - 160px)}.mcC button{min-height:62px;font-size:21px}.mcC.uz{grid-auto-flow:column}.mcC.uz button{font-size:15px;min-height:62px}
    .mcG .alt{left:auto;right:10px;width:48vw;margin:0}.mcG .bas{right:52vw}.mcG .git{min-height:52px;font-size:21px}#mcM{top:22%}
  }
  @media (max-width:350px){.mcKp{font-size:15px;padding:5px 9px}#mcSk{font-size:18px}.mcG .alt h2{font-size:19px}}
  @media (prefers-reduced-motion:reduce){#mcM.on{animation-duration:1.5s;animation-name:mcSol}@keyframes mcSol{0%,85%{opacity:1}100%{opacity:0}}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- ses: hafif müzik ve efekt
  const NOTA = [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5], BASLAR = [0, -3, -7, -5];
  let ezgi = { t: 0, i: 0 };
  function ton(f, z, s, tip, g) { try { const o = AC.createOscillator(), k = AC.createGain(); o.type = tip; o.frequency.value = f; k.gain.setValueAtTime(g, z); k.gain.exponentialRampToValueAtTime(.0004, z + s); o.connect(k); k.connect(AC.destination); o.start(z); o.stop(z + s); } catch (e) {} }
  const cal = (f, s, tip, g) => { if (S.sound && AC) ton(f, AC.currentTime, s, tip || 'sine', g || .1); };
  function muzik(o) {
    if (!S.sound || o.M.muz === 0 || !AC || AC.state !== 'running' || (o.durum === 'soru' && o.sessiz)) return; const s = AC.currentTime, adim = o.durum === 'soru' ? .27 : .2 - Math.min(.05, o.etap * .008); if (ezgi.t < s) ezgi.t = s + .05;
    while (ezgi.t < s + .15) { const i = ezgi.i++, kok = 262 * Math.pow(2, BASLAR[(i >> 4) % 4] / 12), k = o.durum === 'soru' ? .35 : 1; if (i % 2 === 0 || i % 16 > 11) ton(kok * Math.pow(2, NOTA[(i * 3 + (i >> 3)) % 16] / 12) * (o.guc.dev ? 1.5 : 1), ezgi.t, .22, 'triangle', .045 * k); if (i % 4 === 0) ton(kok / 2, ezgi.t, .3, 'sine', .075 * k); ezgi.t += adim; }
  }

  const sus = () => { window.soruOku && soruOku.sus(); window.DERS && DERS.sus && DERS.sus(); };

  // ---------------------------------------------------------------- soru hazırlama
  const duz = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const Y = { F, sg, yaz: v => (Number.isInteger(v) ? sg(v) : dec(v)) };
  function soruUret(ti, d, gorulen) {
    const t = TOPICS[ti]; let yedek = null;
    for (let i = 0; i < 40; i++) {
      let q; try { q = t.gen(d); } catch (e) { continue; }
      const s = q && q.q && K.secenek(q, Math.random, Y, sinif(t) >= 6); if (!s) continue;
      const iz = duz(q.q) + '|' + (q.vis || ''), uz = duz(q.q).length, y = { q, s, ti, iz, uz }; if (!yedek || uz < yedek.uz) yedek = y;
      if (gorulen.has(iz) || (uz > 260 && i < 10)) continue;      // yolda okumaya uygun, kısa metinler öne alınır
      gorulen.add(iz); return y;
    }
    return yedek;
  }

  // =========================================================
  let o = null;                                                    // açık oyun
  async function ac(ti) {
    const kok = document.createElement('div'); kok.id = 'mc'; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-label', 'Safari Koşusu');
    kok.innerHTML = `<canvas></canvas><div class="mcKz"></div><div class="mcE"></div><div class="mcE"></div><div class="mcE"></div><div id="mcU"></div><div id="mcM" role="status" aria-live="polite"></div>`;
    const m = MM.kur(kok.querySelector('canvas')); if (!m) return false;
    document.body.appendChild(kok); document.body.classList.add('mcAc'); stopTimer();
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (e) {}
    const isaret = { oy: true }; Q = isaret;                      // öteki modüller "tur sürüyor" bilsin
    o = { kok, m, isaret, M: macera.kayit(), U: kok.querySelector('#mcU'), msg: kok.querySelector('#mcM'), E: [...kok.querySelectorAll('.mcE')], kz: kok.querySelector('.mcKz'), ag: {}, dunya: {}, parca: [], durum: 'garaj', t: 0, son: performance.now(), oran: Math.min(devicePixelRatio || 1, 2), olc: [], X: MM.birim(), h1: 0, hT: 1, kay: 0, kayH: 0, sars: 0, guc: {}, d: 0, etap: 0, odak: document.activeElement };
    m.boyut(o.oran);
    ['golge', 'kutu', 'kapi0', 'kapi1', 'kapi2', 'perde0', 'perde1', 'perde2'].forEach(a => { o.ag[a] = m.nesne(a); });
    dinle(); hazirla(ti);
    const ben = o; requestAnimationFrame(function f(s) { if (o !== ben) return; try { kare(s); } catch (e) { console.error('macera', e); return bitir(); } requestAnimationFrame(f); });
    garaj(); return true;
  }
  function kapat() {
    if (!o) return; const e = o; o = null; e.birak.forEach(f => f()); e.m.birak(); e.kok.remove(); document.body.classList.remove('mcAc'); sus(); if (Q === e.isaret) Q = null;
    if (e.odak && e.odak.isConnected) e.odak.focus({ preventScroll: true });
  }
  // Konu değişince: hayvan, dünya, yem
  function hazirla(ti) {
    const t = TOPICS[ti], m = o.m; o.ti = ti; o.t0 = t; o.mod = K.mod(t.emoji);
    m.sil(o.hg); o.hy = MM.hayvanKur(t.emoji, o.M.s); o.hg = m.ag(o.hy.ag); const sn = o.hy.ag.sinir(); o.hy.gen = Math.max(sn[1][0] - sn[0][0], sn[1][2] - sn[0][2]) * o.hy.s; o.hy.ag = null; m.sil(o.bg);
    if (o.M.s) { const b = MM.hayvanKur(t.emoji); o.bg = m.ag(b.ag); } else o.bg = null;                  // yavrular süssüzdür
    const ad = dunyaAd(t.emoji);
    if (o.dAd !== ad) { Object.values(o.dunya).forEach(m.sil); o.dAd = ad; o.dunya = { 0: m.ag(MM.dunyaKur(ad, 0)), u: m.ag(MM.ufukKur(ad)) }; o.kur = [1, 2, 3]; }
    for (const [a, n] of [['yem', o.hy.yem], ['alcak', o.mod + '_alcak'], ['yuksek', o.mod + '_yuksek'], ['dolu', o.mod + '_dolu']]) { m.sil(o.ag[a]); o.ag[a] = m.nesne(n); }
    o.zemin = o.hy.adim === 'yengec' || o.mod === 'kos' ? 0 : o.mod === 'uc' ? .75 : .5;
    o.yavruS = [];
  }

  // ---------------------------------------------------------------- başlangıç ekranı
  function garaj() {
    o.durum = 'garaj'; o.etap = 0; o.h1 = 0; o.hT = 1; const t = o.t0, G = sinif(t), L = TOPICS.map((x, i) => i).filter(i => sinif(TOPICS[i]) === G && (i === o.ti || unlocked(i))), k = L.indexOf(o.ti), y = o.M.y, r = o.M.r[t.id];
    o.U.innerHTML = `<div class="mcG"><div class="mcUst"><button class="mcDg" id="mcX" aria-label="Kapat">✖</button></div>
      <div class="bas"><b>Safari Koşusu</b><span>${MM.DUNYA[o.dAd].ad}</span></div>
      <div class="alt"><div class="ad">${L.length > 1 ? '<button class="ok" id="mcL" aria-label="Önceki hayvan">◀</button>' : ''}<div><h2>${t.animal}</h2><p><b>${t.name}</b> · ${G ? G + '. sınıf · ' : ''}${r ? `rekor ${r.toLocaleString('tr')}` : 'henüz rekor yok'}</p></div>${L.length > 1 ? '<button class="ok" id="mcR" aria-label="Sonraki hayvan">▶</button>' : ''}</div>
        <div class="mcSus" role="group" aria-label="Süs seç"><button data-s="" class="${o.M.s ? '' : 'on'}" aria-pressed="${!o.M.s}">${t.emoji}<small>Sade</small></button>${K.SUS.map(s => `<button data-s="${s[0]}" class="${o.M.s === s[0] ? 'on' : ''}" aria-pressed="${o.M.s === s[0]}" aria-disabled="${y < s[2]}" aria-label="${s[3]}${y < s[2] ? `, ${s[2]} yavruda açılır` : ''}">${s[1]}<small>${y < s[2] ? `🔒 ${s[2]}` : 'Tak'}</small></button>`).join('')}</div>
        <p id="mcB">${y ? `Şimdiye kadar <b>${y}</b> yavru kurtardın.` : 'Her doğru cevap bir yavruyu kurtarır.'}</p>
        <button class="git" id="mcGo">Haydi ${K.FIIL[o.mod]}!</button></div></div>`;
    const q = s => o.U.querySelector(s), git = d => { sndTap(); hazirla(L[(k + d + L.length) % L.length]); garaj(); };
    q('#mcX').onclick = kapat; if (q('#mcL')) { q('#mcL').onclick = () => git(-1); q('#mcR').onclick = () => git(1); }
    o.U.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const s = K.SUS.find(e => e[0] === b.dataset.s); if (s && y < s[2]) { sndTap(); q('#mcB').innerHTML = `<b>${s[3]}</b> için ${s[2] - y} yavru daha kurtar.`; return; }
      sndOk(); o.M.s = b.dataset.s || undefined; save(); hazirla(o.ti); o.sevinc = 1; garaj();
    });
    q('#mcGo').onclick = basla; q('#mcGo').focus({ preventScroll: true });
    const a = q('.alt').offsetHeight, H = o.kok.clientHeight, yat = o.kok.clientWidth > H && H < 520; o.kayH = yat ? 0 : (a + 12 - 60) / H; o.kayX = yat ? 1 : 0;
  }

  // ---------------------------------------------------------------- koşu
  function basla() {
    sndWin(); Object.assign(o, { yanH: 0, durum: 'gel', gT: 0, d: 0, l: 1, x: 0, vx: 0, y: 0, vy: 0, hava: 0, egil: 0, eT: 0, v: 0, vH: K.hiz(0, sinif(o.t0)), can: K.CAN, kombo: 0, enKombo: 0, dogru: 0, soruN: 0, meyve: 0, skor: 0, yavru: 0, yavruT: 0, seri: 0, etap: 0, L: [], iz: [], guc: {}, sevinc: 0, hatali: false, yanlis: [], gorulen: new Set(), kurtar: 0, carp: 0, hizli: 0, kayH: 0, kayX: 0, bolum: 0 });
    ek(14); o.sq = soruUret(o.ti, 1, o.gorulen);
    ust(); if (o.M.n < 3) { const k = matchMedia('(pointer:fine)').matches; o.U.insertAdjacentHTML('beforeend', `<div class="mcIp" id="mcIp"><span><b>◀ ▶</b> ${k ? 'yön tuşları: şerit' : 'kaydır: şerit değiştir'}</span><span><b>▲</b> ${o.mod === 'kos' ? 'zıpla' : 'yüksel'}</span><span><b>▼</b> ${o.mod === 'kos' ? 'eğil' : 'dal'}</span></div>`); setTimeout(() => { const e = document.getElementById('mcIp'); e && e.remove(); }, 7000); }
  }
  function ust() {
    o.U.innerHTML = `<div class="mcUst"><button class="mcDg" id="mcD" aria-label="Mola">❚❚</button><div class="mcKp" id="mcK"></div><div class="mcKp" id="mcSk">0</div></div><div class="mcAlt" id="mcA"></div>`;
    o.U.querySelector('#mcD').onclick = mola; o.yz = {}; yaz();
  }
  function koy(id, h) { if (o.yz[id] !== h) { o.yz[id] = h; const e = document.getElementById(id); if (e) e.innerHTML = h; } }
  function yaz() {
    koy('mcK', `<span aria-label="${o.can} can">${'❤️'.repeat(Math.max(0, o.can))}${'🤍'.repeat(Math.max(0, K.CAN - o.can))}</span>`); koy('mcSk', o.skor.toLocaleString('tr'));
    const g = Object.entries(o.guc).filter(e => e[1] > 0).map(([k]) => `<div class="mcKp guc" data-k="${k}">${{ dev: 'DEV MODU', mik: '🧲 Mıknatıs', iki: '×2 yem' }[k]}<i></i></div>`).join('');
    koy('mcA', `<div class="mcKp">${YEM[o.hy.yem] || '🍎'} ${o.meyve}</div>${o.yavru ? `<div class="mcKp">${o.t0.emoji} ${o.yavru} yavru</div>` : ''}${o.kombo > 1 ? `<div class="mcKp" style="background:#e5408f">Seri ×${Math.min(5, o.kombo)}</div>` : ''}${g}`);
    o.U.querySelectorAll('.guc').forEach(e => { e.querySelector('i').style.width = o.guc[e.dataset.k] / o.gucT[e.dataset.k] * 100 + '%'; });
  }
  function mesaj(h) { const e = o.msg; e.innerHTML = h; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  // Yeni koşu bölümü: nesneleri diz, sonraki sorunun yerini belirle
  function ek(bas) {
    const u = 92 + Math.min(40, o.etap * 10); o.L = o.L.filter(e => e.s > o.d - 8); K.yol(Math.random, u, o.etap).forEach(e => o.L.push({ ...e, s: e.s + o.d + bas })); o.soruS = o.d + bas + u - 26;
  }

  function sor() {
    const s = o.sq || soruUret(o.ti, 1, o.gorulen); if (!s) return bitir();
    o.durum = 'soru'; o.q = s; o.secti = false; o.soruT = 0; const ser = K.seritler(s.s.length); o.L = o.L.filter(e => e.s < o.d + 30);
    o.kapiS = o.d + 58; ser.forEach((l, k) => o.L.push({ t: 'kapi', l, k, s: o.kapiS })); if (ser.length === 2) o.L.push({ t: 'engel', tip: 'dolu', l: 1, s: o.kapiS, duvar: 1 });
    const etk = c => { const x = duz(c.h).replace(/\s*[✓✔✗✘✖❌✅\uFE0F]/gu, ''); return !x || /<(svg|img)/.test(c.h) || [...x].length > 6 ? null : /<span class="frac/.test(c.h) ? c.h : x; }, harf = s.s.some(c => !etk(c));
    const q = s.q, uzn = Math.max(...s.s.map(c => duz(c.h).length)), uz = uzn > 13; o.uz = uz;
    const kendi = /data-en=/.test(q.q), ses = !kendi && window.soruOku && soruOku.var(); o.sessiz = kendi;   // İngilizce dinleme sorusunun kendi düğmeleri var; müzik o sırada susar
    o.U.insertAdjacentHTML('beforeend', `<div class="mcS" id="mcS"><div class="q ${q.long || duz(q.q).length > 60 ? 'long' : ''}">${q.q}</div>${q.sub ? `<div class="sb">${q.sub}</div>` : ''}${q.vis ? `<div class="vis">${q.vis}</div>` : ''}${ses ? '<button class="ses" id="mcDn">🔊 Dinle</button>' : ''}</div>
      <div class="mcC ${uz ? 'uz' : ''}" id="mcC" role="group" aria-label="Cevabını seç">${s.s.map((c, k) => `<button data-k="${k}" style="--r:${MM.KAPI[ser[k]]};${!uz && uzn > 7 ? 'font-size:19px' : ''}"><em>${harf ? 'ABC'[k] : { 0: 'sol', 1: 'orta', 2: 'sağ' }[ser[k]]}</em>${c.h}</button>`).join('')}</div>`);
    const A = o.U.querySelector('#mcA'), C = o.U.querySelector('#mcC'), P = o.U.querySelector('#mcS'); A.style.opacity = 0; const ip = o.U.querySelector('#mcIp'); if (ip) ip.remove();
    C.querySelectorAll('button').forEach(b => b.onclick = () => { if (o.durum !== 'soru') return; sndTap(); o.l = ser[+b.dataset.k]; o.secti = true; o.atil = true; isaretle(); });
    if (ses) o.U.querySelector('#mcDn').onclick = () => { sus(); soruOku.oku(q); }; const oto = P.querySelector('[data-oto]'); if (oto && S.sound) { oto.removeAttribute('data-oto'); oto.click(); }
    o.E.forEach((e, k) => { const c = s.s[k]; e.style.display = 'none'; if (!c) return; e.innerHTML = harf ? 'ABC'[k] : etk(c); e.style.borderColor = MM.KAPI[ser[k]]; });
    const H = o.kok.clientHeight, ust1 = P.offsetTop + P.offsetHeight, yat = o.kok.clientWidth > H && H < 520; o.kayH = yat ? C.offsetHeight / H * .8 : (C.offsetHeight + 12 - ust1) / H * .8 + .12; o.yanH = yat ? .44 : 0; o.kayX = 0; o.atil = false;
    cal(523, .12); cal(784, .2);
  }
  function isaretle() { const s = o.q && K.seritler(o.q.s.length); o.U.querySelectorAll('#mcC button').forEach((b, k) => { const on = o.secti && s[k] === o.l; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function kapiGec() {
    const s = o.q, ser = K.seritler(s.s.length), k = ser.indexOf(o.l), dogru = !!s.s[k].ok, t = o.t0, q = s.q, st = S.stats[t.id] || (S.stats[t.id] = { c: 0, w: 0 });
    o.U.querySelector('#mcS').remove(); o.U.querySelector('#mcC').remove(); o.U.querySelector('#mcA').style.opacity = 1; o.E.forEach(e => { e.style.display = 'none'; }); sus();
    o.soruN++; o.kayH = o.yanH = 0; o.atil = false; dogru ? st.c++ : st.w++;
    if (dogru) {
      o.dogru++; o.kombo++; o.enKombo = Math.max(o.enKombo, o.kombo); o.yavru++; o.yavruT = 1; o.hatali = false; const hz = o.soruT < 6 + s.uz * .05, p = K.puan(o.kombo, hz); o.skor += p; o.sevinc = 1; o.hizli = 1.6;
      [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => cal(f * Math.pow(1.06, Math.min(6, o ? o.kombo : 0)), .16, 'sine', .12), i * 70));
      patla(o.x, 1.6, -.5, 46, ['#ffd43b', '#ff6b8b', '#5b8def', '#3bceac', '#ffffff'], 6);
      if (o.kombo % K.DEV === 0) { guc('dev', 7); mesaj(`DEV MODU!<small>Engelleri devir, hepsini topla</small>`); sndWin(); } else mesaj(`+${p}<small>${hz ? 'Şimşek gibi! ' : ''}Bir yavru daha kurtuldu</small>`);
    } else {
      o.can--; o.kombo = 0; o.hatali = true; if (o.guc.dev) o.guc.dev = 0; o.sars = AZ ? 0 : 1; o.kz.style.opacity = 1; setTimeout(() => { if (o) o.kz.style.opacity = 0; }, 260); sndBad(); patla(o.x, 1.2, -.4, 22, ['#8a8f9c', '#c3c7d1'], 4);
      S.mistakes.unshift({ t: t.name, e: t.emoji, q: q.q + (q.vis && q.vis.startsWith('<div class="fbar') ? q.vis : ''), a: answerText(q), x: q.exp }); S.mistakes = S.mistakes.slice(0, 40);
      o.yanlis.push({ q: q.q, vis: q.vis, a: answerText(q), x: q.exp });
    }
    save(); yaz(); o.durum = 'kos'; o.q = null; const e0 = o.etap; o.etap = Math.floor(o.soruN / K.ETAP); ek(24);
    o.sq = soruUret(o.ti, K.zorluk(o.soruN, o.hatali), o.gorulen); o.vH = K.hiz(o.etap, sinif(t));
    if (!dogru) return cozum(answerText(q), q);
    if (o.etap > e0) etapGec();
  }
  function etapGec() {
    o.h0 = o.h1; o.h1 = o.etap % 4; o.hT = 0; const c = o.can < K.CAN; if (c) o.can++; yaz();
    setTimeout(() => { if (o && o.durum !== 'garaj') { mesaj(`${o.etap + 1}. etap<small>${ZAMAN[o.h1]}${c ? ' · bir can kazandın' : ''}</small>`); sndWin(); } }, 1300);
  }
  // Yanlıştan sonra oyun durur: doğru cevap ve kısa çözüm okunur
  function cozum(a, q) {
    const bitti = o.can <= 0, kurtul = bitti && !o.kurtar && o.yavru >= 3;
    pencere(`<div style="font-size:44px;line-height:1.1">${o.t0.emoji}</div><h2>${bitti ? (kurtul ? 'Yavrular yardıma geldi!' : 'Yolculuk burada bitti') : 'Bu kapı yanlıştı'}</h2><p>Doğru cevap</p><div class="dgr">${a}</div>${q.exp && duz(q.exp) !== duz(a) ? `<div class="steps">${q.exp}</div>` : ''}
      ${kurtul ? '<p>Üç yavru seni ayağa kaldırdı. Bir canla devam ediyorsun!</p>' : ''}<button class="btn ${bitti && !kurtul ? '' : 'green'}" id="mcN">${bitti && !kurtul ? 'Sonucu gör' : 'Anladım, devam'}</button>`);
    o.U.querySelector('#mcN').onclick = () => {
      if (bitti && !kurtul) return bitir(); if (kurtul) { o.kurtar = 1; o.can = 1; o.yavruG = (o.yavruG || 0) + 3; }
      const e = Math.floor(o.soruN / K.ETAP); pencereKapat(); if (o.soruN % K.ETAP === 0 && e) etapGec();
    };
  }
  function pencere(h) { pencereKapat(); o.durmus = true; o.U.insertAdjacentHTML('beforeend', `<div class="mcP" id="mcP"><div>${h}</div></div>`); const b = o.U.querySelector('#mcP .btn'); b && b.focus({ preventScroll: true }); }
  function pencereKapat() { const p = o.U.querySelector('#mcP'); if (p) p.remove(); o.durmus = false; if (o.durum === 'kos') o.v = Math.min(o.v, 3); }
  function mola() {
    if (!o || o.durmus || !['kos', 'soru', 'gel'].includes(o.durum)) return; sus();
    pencere(`<h2>Mola</h2><p>${o.soruN ? `${o.dogru}/${o.soruN} doğru · ${o.skor.toLocaleString('tr')} puan` : 'Hazır olunca devam edelim.'}</p><button class="btn green" id="mcV">▶ Devam et</button><button class="btn ghost" id="mcMz">${o.M.muz === 0 ? '🎵 Müziği aç' : '🔇 Müziği kapat'}</button><button class="btn ghost" id="mcBt">${o.soruN ? 'Bitir ve puanı al' : 'Oyundan çık'}</button>`);
    o.U.querySelector('#mcV').onclick = pencereKapat; o.U.querySelector('#mcBt').onclick = bitir;
    o.U.querySelector('#mcMz').onclick = e => { o.M.muz = o.M.muz === 0 ? 1 : 0; save(); e.target.textContent = o.M.muz === 0 ? '🎵 Müziği aç' : '🔇 Müziği kapat'; };
  }
  function bitir() {
    if (!o) return; const r = { ti: o.ti, dogru: o.dogru || 0, soru: o.soruN || 0, meyve: o.meyve || 0, yavru: Math.max(0, (o.yavru || 0) - (o.yavruG || 0)), enKombo: o.enKombo || 0, skor: o.skor || 0, metre: Math.round(o.d || 0), yanlis: o.yanlis || [] };
    if (!r.soru) return kapat(); kapat(); macera.bitti(r);
  }

  function guc(k, s) { o.gucT = o.gucT || {}; o.guc[k] = o.gucT[k] = s; yaz(); }
  function patla(x, y, z, n, R1, h) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.2 - .2, g = h * (.4 + Math.random() * .6); o.parca.push({ x, y, z, vx: Math.cos(a) * g * .7, vy: b * g + 2, vz: Math.sin(a) * g * .5, g: o.mod === 'yuz' ? 2 : 9, b: .1 + Math.random() * .13, r: MM.rgb(R1[i % R1.length]), a: 1, o: .8 + Math.random() * .5 }); } }

  // ---------------------------------------------------------------- hareket komutları
  function komut(k) {
    if (!o || o.durmus) return; if (o.durum !== 'kos' && o.durum !== 'soru') return;
    const s = o.durum === 'soru';
    if (k === 'sol' || k === 'sag') { const l = kis(o.l + (k === 'sol' ? -1 : 1), 0, 2); if (l === o.l && !s) return; o.l = l; cal(k === 'sol' ? 392 : 440, .06, 'sine', .05); if (s) { o.secti = K.seritler(o.q.s.length).includes(l); isaretle(); } }
    else if (k === 'ust') { if (s) { if (K.seritler(o.q.s.length).includes(o.l)) { o.secti = o.atil = true; isaretle(); } } else if (o.y <= .01) { o.vy = 8.6; o.eT = 0; cal(520, .14, 'sine', .07); setTimeout(() => cal(780, .1, 'sine', .05), 60); } }
    else if (k === 'alt' && !s) { o.eT = .75; if (o.y > 0) o.vy = -12; cal(300, .1, 'sine', .06); }
  }
  function dinle() {
    const k = o.kok, B = []; o.birak = B; const ekle = (h, t, f, a) => { h.addEventListener(t, f, a); B.push(() => h.removeEventListener(t, f, a)); };
    // Alttaki sayfanın dokunma hareketleri (dersler arası kaydırma) çalışmasın
    ['touchstart', 'touchmove', 'touchend'].forEach(t => ekle(k, t, e => e.stopPropagation(), { passive: true }));
    let p = null;
    ekle(k, 'pointerdown', e => { p = e.target.closest('button,.mcS,.mcP,.alt') ? null : { x: e.clientX, y: e.clientY, x0: e.clientX, t: performance.now(), n: 0 }; });
    ekle(k, 'pointermove', e => { if (!p) return; const x = e.clientX - p.x, y = e.clientY - p.y; if (Math.max(Math.abs(x), Math.abs(y)) < 26) return; komut(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'sol' : 'sag') : y < 0 ? 'ust' : 'alt'); p.n++; p.x = e.clientX; p.y = e.clientY; if (Math.abs(y) > Math.abs(x)) p = null; });
    ekle(k, 'pointerup', e => { if (p && !p.n && performance.now() - p.t < 350) { const w = k.clientWidth, x = p.x0 / w; komut(x < .36 ? 'sol' : x > .64 ? 'sag' : 'ust'); } p = null; }); ekle(k, 'pointercancel', () => { p = null; });
    ekle(document, 'keydown', e => {
      if (!o || !$('modal').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return; const t = { ArrowLeft: 'sol', a: 'sol', A: 'sol', ArrowRight: 'sag', d: 'sag', D: 'sag', ArrowUp: 'ust', w: 'ust', W: 'ust', ' ': 'ust', ArrowDown: 'alt', s: 'alt', S: 'alt' }[e.key];
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return o.durum === 'garaj' ? kapat() : o.U.querySelector('#mcV') ? pencereKapat() : mola(); }
      if (o.durum === 'garaj' && !o.durmus && (t === 'sol' || t === 'sag')) { const b = document.getElementById(t === 'sol' ? 'mcL' : 'mcR'); b && b.click(); return e.preventDefault(); }
      if (o.durum === 'soru' && !o.durmus && /^[1-3]$/.test(e.key)) { const b = o.U.querySelectorAll('#mcC button')[+e.key - 1]; b && b.click(); return e.preventDefault(); }
      if (t && !o.durmus && !(e.key === ' ' && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) komut(t); }
    }, true);
    ekle(document, 'visibilitychange', () => { if (document.hidden) mola(); }); ekle(window, 'resize', () => { o.m.boyut(o.oran); });
    ekle(k.querySelector('canvas'), 'webglcontextlost', e => { e.preventDefault(); if (o) bitir(); });
  }

  // =========================================================
  //                      KARE
  // =========================================================
  function kare(simdi) {
    const ham = (simdi - o.son) / 1000; o.son = simdi; const dt = Math.min(.05, Math.max(.001, ham));
    if (o.kur && o.kur.length) { const k = o.kur.shift(); o.dunya[k] = o.m.ag(MM.dunyaKur(o.dAd, k)); }                 // dünya çeşitleri kare kare hazırlanır
    else if (ham < .2) { o.olc.push(ham); if (o.olc.length >= 50) { const a = o.olc.sort((x, y) => x - y)[25]; o.olc = []; if (a > .024 && o.oran > .7) { o.oran = Math.max(.7, o.oran * .8); o.m.boyut(o.oran); } } }   // zorlanan cihazda çözünürlük düşer
    if (!o.durmus) { o.t += dt; ilerle(dt); muzik(o); } if (o) ciz(dt);
  }

  function ilerle(dt) {
    o.sevinc = Math.max(0, (o.sevinc || 0) - dt / 1.1); o.sars = Math.max(0, o.sars - dt * 2.4); o.hT = Math.min(1, o.hT + dt / 2.5);
    ortam(dt); for (const p of o.parca) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + (p.s ? o.v || 0 : 0)) * dt; p.o -= dt; p.a = kis(p.o * 2, 0, p.A || 1); } o.parca = o.parca.filter(p => p.o > 0 && p.z < 7).slice(-240);
    if (o.durum === 'garaj') { o.faz = (o.faz || 0) + dt * 5; o.v = 0; return; }
    if (o.durum === 'gel') { o.gT += dt / 1.5; if (o.gT >= 1) { o.durum = 'kos'; mesaj('Başla!'); } }
    // hız
    let h = o.durum === 'gel' ? o.vH * kis(o.gT * 1.4 - .3, 0, 1) : o.vH; if (AZ) h *= .8;
    if (o.guc.dev > 0) h *= 1.28; if (o.hizli > 0) { o.hizli -= dt; h *= 1.2; } if (o.carp > 0) { o.carp -= dt; h *= .45; }
    if (o.durum === 'soru') { o.soruT += dt; const k = o.kapiS - o.d; h = o.atil ? 24 : o.secti ? 9 : k > 30 ? 9 : k > 9.5 ? 4.6 : 0; if (!h && !o.bekle) { o.bekle = 1; mesaj('<small>Kapını seç, acele yok</small>'); } } else o.bekle = 0;
    o.v = yumusa(o.v, h, h < o.v ? 5 : 3, dt); if (h === 0 && o.v < .15) o.v = 0; o.d += o.v * dt; o.faz += dt * (4 + o.v * (o.mod === 'kos' ? 1.05 : .8));
    // şerit, zıplama, eğilme
    const hx = (o.l - 1) * SERIT, x0 = o.x; o.x = yumusa(o.x, hx, 13, dt); o.vx = yumusa(o.vx, (o.x - x0) / dt, 14, dt);
    if (o.y > 0 || o.vy > 0) { o.vy -= (o.mod === 'kos' ? 22 : 19) * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.vy = 0; if (o.mod === 'kos') toz(5); } }
    o.eT = Math.max(0, o.eT - dt); o.egil = yumusa(o.egil, o.eT > 0 && o.y < .3 ? 1 : 0, 16, dt); o.hava = yumusa(o.hava, o.y > .12 ? 1 : 0, 12, dt);
    o.iz.unshift([o.t, o.x, o.y]); if (o.iz.length > 200) o.iz.length = 200; o.yavruT = Math.max(0, o.yavruT - dt * 1.6);
    if (o.mod === 'kos' && o.v > 6 && o.y === 0 && Math.random() < dt * 16) toz(1); if (o.guc.dev > 0 && Math.random() < dt * 40) o.parca.push({ x: o.x + (Math.random() - .5) * 1.6, y: Math.random() * 2.4, z: .6, vx: 0, vy: .8, vz: 5, g: 0, b: .13, r: MM.rgb(['#ffd43b', '#ff6b8b', '#8b6bff', '#3bceac'][Math.floor(Math.random() * 4)]), a: 1, o: .6 });
    for (const k in o.guc) if (o.guc[k] > 0) { o.guc[k] = Math.max(0, o.guc[k] - dt); }
    // çarpışma ve toplama
    const cek = o.guc.mik > 0 || o.guc.dev > 0, yh = o.y;
    for (const e of o.L) {
      if (e.bit) continue; const z = o.d - e.s, ex = (e.l - 1) * SERIT + (e.dx || 0);
      if (e.t === 'meyve') {
        if (cek && z > -11 && z < 1) { e.c = Math.min(1, (e.c || 0) + dt * 3.4); e.dx = (o.x - (e.l - 1) * SERIT) * e.c; e.dy = (yh - e.y) * e.c; }
        if (z > -.7 && z < .9 && Math.abs(ex - o.x) < 1 && Math.abs((e.y + (e.dy || 0)) - yh) < 1.15) { e.bit = 1; const n = o.guc.iki > 0 ? 2 : 1; o.meyve += n; o.skor += 10 * n; o.seri = o.t - (o.sonM || -9) < .5 ? Math.min(12, o.seri + 1) : 0; o.sonM = o.t; cal(620 * Math.pow(1.045, o.seri), .08, 'sine', .07); patla(o.x, .9 + yh, -.4, 4, ['#fff3a8', '#ffffff'], 2.5); }
      } else if (e.t === 'kutu') {
        if (z > -.8 && z < .8 && Math.abs(ex - o.x) < 1.1 && yh < 1.4) { e.bit = 1; surpriz(); }
      } else if (e.t === 'engel' && !e.duvar) {
        if (z > -.55 && z < .5 && Math.abs(ex - o.x) < 1.15) {
          if (o.guc.dev > 0) { e.bit = 1; o.skor += 25; patla(ex, 1, -.8, 20, ['#ffd43b', '#ffffff', '#c98a4b'], 7); cal(150, .16, 'triangle', .14); o.sars = AZ ? 0 : .35; }
          else if (!(e.tip === 'alcak' && yh > .55) && !(e.tip === 'yuksek' && o.egil > .35)) { e.bit = 1; e.vur = 1; const k = Math.min(5, o.meyve); o.meyve -= k; o.carp = .7; o.sars = AZ ? 0 : .7; sndBad(); patla(o.x, 1.2, -.3, 8 + k * 2, ['#ff6b6b', '#ffd43b', '#ffffff'], 5); mesaj(`<small>${k ? `Hop! ${k} yem düştü` : 'Hop! Dikkat'}</small>`); }
        }
      }
    }
    if (o.durum === 'kos' && o.d >= o.soruS) sor(); else if (o.durum === 'soru' && o.d >= o.kapiS - .3 && o.secti) kapiGec();
    if (o && !(Math.floor(o.t * 10) === o.yT)) { o.yT = Math.floor(o.t * 10); yaz(); }
  }
  const toz = n => { for (let i = 0; i < n; i++) o.parca.push({ s: 1, x: o.x + (Math.random() - .5) * .8, y: .1, z: .5, vx: (Math.random() - .5) * 1.2, vy: .9 + Math.random(), vz: 0, g: 2.4, b: .17 + Math.random() * .2, r: MM.rgb(MM.DUNYA[o.dAd].kenar || '#ffffff'), a: .5, A: .45, o: .45 }); };
  function surpriz() {
    const r = Math.random(); patla(o.x, 1, -.5, 34, ['#a78bfa', '#ffd43b', '#ffffff'], 6); sndWin();
    if (r < .35) { guc('mik', 9); mesaj('🧲 Mıknatıs<small>Yemler sana geliyor</small>'); } else if (r < .65) { guc('iki', 10); mesaj('×2<small>Her yem iki sayılır</small>'); } else if (r < .85) { o.meyve += 20; o.skor += 200; mesaj('+20<small>Yem sepeti!</small>'); } else { guc('dev', 7); mesaj('DEV MODU!<small>Engelleri devir geç</small>'); }
  }
  // Havada süzülenler: polen/ateş böceği, kabarcık, ışıltı
  function ortam(dt) {
    if (AZ || Math.random() > dt * 13) return; const g = o.h1 === 2, x = (Math.random() - .5) * 15, z = -4 - Math.random() * 24;
    if (o.mod === 'yuz') o.parca.push({ s: 1, x, y: Math.random() * 1.5, z, vx: 0, vy: 1.1 + Math.random(), vz: 0, g: 0, b: .08 + Math.random() * .16, r: [226, 248, 255], a: .6, A: .6, o: 3.5 });
    else o.parca.push({ s: 1, x, y: .5 + Math.random() * 4.5, z, vx: .5, vy: g ? .25 : -.3, vz: 0, g: 0, b: g ? .15 : .09, r: MM.rgb(g ? '#eaff8a' : o.mod === 'uc' ? '#ffffff' : ['#fff6c8', '#ffd0e0', '#ffffff'][Math.floor(Math.random() * 3)]), a: .8, A: .8, o: 3 });
  }

  // ---------------------------------------------------------------- çizim
  function ciz(dt) {
    const m = o.m, X = o.X, en = m.en || .5, G = o.durum === 'garaj', dar = kis(1 - en, 0, .55), hy = o.hy;
    const f = Math.min(1.22, 2 * Math.atan(kis(.3 / en, .42, .7))) + (o.guc.dev > 0 && !AZ ? .06 : 0), gi = G ? 0 : o.durum === 'gel' ? (t => t * t * (3 - 2 * t))(kis(o.gT, 0, 1)) : 1;
    const boy = Math.max(1, hy.boy / 1.5), hd = { ex: (o.x || 0) * .74, ey: 4.15, ez: 7.9, tx: (o.x || 0) * .8, ty: 1.0, tz: -7, fov: f }, gz = (en < .8 ? 5.4 : 5.0) * Math.max(1 + (boy - 1) * .55, en < .8 ? kis(hy.gen / 2, 1, 1.5) : 1), gr = { ex: o.kayX ? 1.15 : 0, ey: 1.9 * boy, ez: gz, tx: o.kayX ? 1.15 : 0, ty: .85 * boy + o.zemin * .6, tz: 0, fov: Math.min(.95, 2 * Math.atan(kis(.26 / en, .36, .52))) };
    const k = {}; for (const a in hd) k[a] = gr[a] + (hd[a] - gr[a]) * gi;
    if (o.sars > 0) { k.ex += Math.sin(o.t * 71) * .13 * o.sars; k.ey += Math.sin(o.t * 93) * .11 * o.sars; } o.kay = o.kay === undefined ? 0 : yumusa(o.kay, o.kayH || 0, 6, dt); k.kay = o.kay; k.yan = o.yan = yumusa(o.yan || 0, o.yanH || 0, 6, dt); k.yat = AZ ? 0 : -(o.vx || 0) * .004;
    if (!o.fv) o.fv = k.fov; o.fv = yumusa(o.fv, k.fov, 5, dt); k.fov = G ? k.fov : o.fv;
    const h = MM.hava(o.mod, o.h0 || 0, o.h1, o.hT), d = o.d || 0; if (G) o.h0 = 0;
    m.basla(k, h, { t: o.t, kivrim: AZ || G ? 0 : Math.sin(d * .006) * .0011 * gi, su: o.mod === 'yuz', yol: d, sisSon: o.mod === 'yuz' ? 74 : 102 });
    // hayvan
    const P = MM.yer, dev = 1 + (o.guc.dev > 0 ? Math.min(1, o.guc.dev * 2) * .75 : 0); o.dv = yumusa(o.dv || 1, dev, 7, dt); const s = hy.s * o.dv, dur = G ? 1 : o.v < 1.5 ? 1 - o.v / 1.5 : 0, don = AZ ? 0 : o.sevinc > 0 && !G ? (1 - o.sevinc) * 6.283 * (o.kombo % 2 ? 1 : -1) : 0;
    const p = MM.poz(hy, o.faz || 0, { hava: o.hava || 0, egil: o.egil || 0, sevinc: o.sevinc || 0, dur }), ziplam = G && o.sevinc > 0 ? Math.abs(Math.sin(o.sevinc * 9)) * .5 : o.sevinc > 0 && !G ? Math.sin(Math.PI * (1 - o.sevinc)) * .9 : 0;
    const bekler = o.durum === 'soru' && o.v < .3, ryG = G ? Math.PI + .42 + Math.sin(o.t * .6) * .4 : (1 - gi) * Math.PI; o.don = yumusa(o.don || 0, bekler ? Math.PI * .82 : 0, 6, dt);
    const by = (o.y || 0) + o.zemin * (1 - (o.egil || 0) * .75) + (ziplam || 0), carpK = o.carp > 0 && Math.floor(o.t * 14) % 2;
    P(X, o.x || 0, by + p.y * s + hy.y0 * o.dv, hy.z0 * o.dv, p.rx * .8, ryG + don + o.don - (o.vx || 0) * .045, p.rz - (o.vx || 0) * (o.mod === 'kos' ? .03 : .06), s, s * p.sy, s); m.ciz(o.hg, X, { kemik: p.kemik, parlak: .45 + (o.guc.dev > 0 ? .5 : 0), beyaz: carpK ? .45 : 0 });
    // yavrular: önde koşanın izini sürer
    const Y1 = G ? 0 : Math.min(4, o.yavru - (o.yavruG || 0)), GL = [[o.x || 0, .42 * o.dv + hy.uz * .16, hy.uz * .36 * o.dv, by, 0]];
    for (let i = 0; i < Y1; i++) { const g = o.iz.find(e => o.t - e[0] > .13 * (i + 1)) || [0, o.x, 0], c = (i === Y1 - 1 && o.yavruT ? 1 - o.yavruT : 1) * .4, z = 1.15 + i * .62 + (o.dv - 1) * 1.1, x = g[1] + (i % 2 ? .62 : -.62), yy = g[2] * .8 + o.zemin * .7, q = MM.poz(hy, (o.faz || 0) * 1.35 + i * 1.7, { hava: g[2] > .1 ? 1 : 0, egil: 0, sevinc: o.sevinc || 0, dur }); P(X, x, yy + q.y * hy.s * c + hy.y0 * c, z, q.rx, o.don, q.rz, hy.s * c, hy.s * c * q.sy, hy.s * c); m.ciz(o.bg || o.hg, X, { kemik: q.kemik, parlak: .4 }); GL.push([x, .3, .4, yy, z]); }
    // yoldaki nesneler
    const PR = [], salin = Math.sin(o.t * 3) * .07; if (!G) for (const e of o.L) {
      const z = d - e.s; if (z < -105 || z > 7 || (e.bit && !e.vur)) continue; const x = (e.l - 1) * SERIT;
      if (e.t === 'meyve') { P(X, x + (e.dx || 0), .85 + e.y + (e.dy || 0) + salin, z, 0, o.t * 2.6 + e.s, 0, 1.15); m.ciz(o.ag.yem, X, { parlak: .7 }); if (z > -45) GL.push([x + (e.dx || 0), .26, .26, .4, z]); }
      else if (e.t === 'kutu') { P(X, x, .25 + Math.abs(salin) * 3, z, 0, o.t * 1.4, 0, 1.1); m.ciz(o.ag.kutu, X, { parlak: .8 }); GL.push([x, .6, .6, 0, z]); }
      else if (e.t === 'engel') { const v = e.vur ? kis((z + .5) * .6, 0, 1.3) : 0; P(X, x, (e.tip === 'dolu' && o.mod !== 'kos' && !e.duvar ? Math.abs(salin) : 0), z, -v, 0, 0, .98); m.ciz(o.ag[e.tip], X); if (z > -60) GL.push([x, .95, .5, 0, z]); }
      else if (e.t === 'kapi') { const u = kis(1 + (z + 58) * .06, .4, 1); P(X, x, 0, z, 0, 0, 0, u * .98); m.ciz(o.ag['kapi' + e.l], X, { parlak: .5, sis: .5 }); PR.push([e, x, z, u]); }
    }
    // dünya
    const n0 = Math.floor((d - (G ? 12 : 10)) / MM.BOY), SIRA = [0, 2, 1, 3, 2, 0, 3, 1]; for (let n = n0; n < n0 + 4; n++) { const g = o.dunya[SIRA[((n % 8) + 8) % 8]] || o.dunya[0]; P(X, 0, 0, d - n * MM.BOY, 0, 0, 0); m.ciz(g, X, { parlak: 0 }); }
    P(X, (o.x || 0) * .6, o.mod === 'uc' ? -14 : -13, 0, 0, 0, 0); m.ciz(o.dunya.u, X, { parlak: 0, sis: .62, duzK: 1 }); m.gok();
    // yarı saydamlar
    golgeler(GL); for (const [e, x, z, u] of PR) { P(X, x, 0, z, 0, 0, 0, u * .98); m.ciz(o.ag['perde' + e.l], X, { saydam: o.secti && o.l === e.l ? .62 : .34, parlak: 0, sis: .4, beyaz: .25 + Math.sin(o.t * 4) * .08 }); }
    m.parcalar(o.parca);
    // kapı etiketleri
    if (o.durum === 'soru') { const W = o.kok.clientWidth, S1 = o.U.querySelector('#mcS'), alt = S1 ? S1.offsetTop + S1.offsetHeight + 4 : 0; PR.forEach(([e, x, z]) => { const b = o.E[e.k], q = m.ekran(x, 1.35, z); if (!q || z > -1.2) { b.style.display = 'none'; return; } b.style.display = 'block'; const w = b.offsetWidth || 90, c = Math.min(1.25, q[2] * 1.5 / w); b.style.opacity = q[1] < alt && W < 700 ? 0 : 1; b.style.transform = `translate(${q[0] - w / 2}px,${q[1] - b.offsetHeight / 2}px) scale(${c})`; }); }
  }
  function golgeler(L) { const X = o.X; L.forEach(([x, a, b, y, z]) => { const k = kis(1 - y * .22, .35, 1); MM.yer(X, x, .035, z, 0, 0, 0, a * 1.5 * k, 1, b * 1.5 * k); o.m.ciz(o.ag.golge, X, { golge: 1, saydam: .42 * k }); }); }

  window.MaceraOyun = { ac, kapat, get o() { return o; }, komut, basla, mola };   // o: yalnızca denemeler için
})();
