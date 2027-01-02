'use strict';
/* =========================================================
   Sürpriz etkileşimler
   - Hayvanlara dokununca kendi sesini çıkarır (🐥 "Cik cik!", 🐶 "Hav hav!"…), zıplar, kalp saçar.
   - Arka arkaya 5 kez dokununca gıdıklanır 😂
   - Doğru cevaplarda arada bir hayvan sesiyle sevinir; turda bir kez "🎁 Sürpriz hediye" çıkabilir.
   - Haritada ara sıra uçan bir uğur böceği/kelebek geçer; yakalayana küçük bonus (günde en fazla 3).
   (en son yüklenir)
   ========================================================= */
(function () {
  const SND = {
    '🐆': T('Grrr!'), '🐊': T('Hap hup!'), '🐘': T('Pırööö!'), '🐙': T('Blup blup!'), '🐜': T('Çıt çıt!'), '🐝': T('Vızzz!'),
    '🐢': T('Yavaş yavaş…'), '🐥': T('Cik cik!'), '🐧': T('Vak vak!'), '🐨': T('Hıımm… uykum var'), '🐫': T('Mırrr!'),
    '🐬': T('İi-i-i!'), '🐰': T('Pıt pıt!'), '🐱': T('Miyav!'), '🐳': T('Uuuum!'), '🐵': T('U u a a!'), '🐶': T('Hav hav!'),
    '🐸': T('Vırak vırak!'), '🐹': T('Çiik çiik!'), '🐺': T('Auuuu!'), '🐻': T('Hırrr!'), '🐼': T('Ham ham!'), '🐿': T('Çit çit!'),
    '🦁': T('Kükreee!'), '🦅': T('Kiyaaa!'), '🦉': T('Hu huu!'), '🦊': T('Hıh hıh!'), '🦎': T('Tıss!'), '🦒': T('Hımm?'),
    '🦔': T('Fıs fıs!'), '🦖': T('Roaarr!'), '🦘': T('Hop hop!'), '🦜': T('Merhaba!'), '🦩': T('Gak gak!'), '🦭': T('Ark ark!'),
    '🏆': T('Yaşasın!'), '🎲': T('Tıkır tıkır!')
  };
  const SMALL = '🐥🐹🐿🐜🐝🐰🦜🐱🐬🐧🦔', BIG = '🐘🦁🐻🦖🐳🐊🐆🐺🐫🦭';
  const keyOf = s => { s = (s || '').trim(); return Object.keys(SND).find(k => s.startsWith(k)); };
  const pickR = a => a[Math.floor(Math.random() * a.length)];

  // ---------- stil ----------
  const css = document.createElement('style');
  css.textContent = `
  .mascot .ani,.hello .big,.zoo .z .e,.res>div:first-child{cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}
  .pop-say{position:fixed;z-index:40;transform:translate(-50%,-100%);background:#fff;border:3px solid #ff8a3d;border-radius:18px;padding:6px 14px;
    font-weight:800;font-size:20px;color:#7a3500;white-space:nowrap;box-shadow:0 4px 0 rgba(0,0,0,.12);pointer-events:none;animation:popSay 1.3s ease forwards}
  .pop-say::after{content:"";position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top-color:#ff8a3d;border-bottom:0}
  @keyframes popSay{0%{opacity:0;transform:translate(-50%,-80%) scale(.6)}15%{opacity:1;transform:translate(-50%,-100%) scale(1.08)}25%{transform:translate(-50%,-100%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-130%)}}
  .heart{position:fixed;z-index:39;pointer-events:none;font-size:24px;animation:heartUp 1.1s ease-out forwards}
  @keyframes heartUp{0%{opacity:1;transform:translate(0,0) scale(.6)}100%{opacity:0;transform:translate(var(--dx),-110px) scale(1.2)}}
  .boing{animation:boing .5s ease}
  @keyframes boing{0%{transform:scale(1)}25%{transform:scale(1.25,.8) translateY(4px)}50%{transform:scale(.9,1.15) translateY(-14px)}75%{transform:scale(1.05,.95)}100%{transform:scale(1)}}
  .tickle{animation:tickle .9s ease}
  @keyframes tickle{0%,100%{transform:rotate(0)}10%,30%,50%,70%{transform:rotate(-18deg) scale(1.1)}20%,40%,60%,80%{transform:rotate(18deg) scale(1.1)}}
  .bug{position:fixed;left:-32px;top:-32px;width:64px;height:64px;z-index:35;pointer-events:none;user-select:none;-webkit-tap-highlight-color:transparent;will-change:transform}
  .bug svg{display:block;width:100%;height:100%;overflow:visible}
  .bug .dk{pointer-events:all;cursor:pointer}
  .gift{position:fixed;left:50%;top:45%;z-index:45;transform:translate(-50%,-50%);background:#fff;border:4px solid #ffb703;border-radius:22px;padding:14px 22px;text-align:center;
    font-weight:800;font-size:22px;box-shadow:0 8px 0 rgba(0,0,0,.15);animation:giftIn 2.4s ease forwards;pointer-events:none}
  .gift big{display:block;font-size:56px;line-height:1.1}
  @keyframes giftIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-20deg)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.1) rotate(5deg)}25%{transform:translate(-50%,-50%) scale(1) rotate(0)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%)}}`;
  document.head.appendChild(css);

  // ---------- ses ----------
  let trVoice = null;
  function pickVoice() { try { const v = speechSynthesis.getVoices(); trVoice = v.find(x => x.lang.toLowerCase().startsWith(LANG)) || null; } catch (e) {} }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickVoice); }
  function voice(k, text) {
    if (!S.sound) return;
    beep(SMALL.includes(k) ? [[1900, .05], [2400, .07]] : BIG.includes(k) ? [[140, .18, 'sawtooth'], [110, .22, 'sawtooth']] : [[620, .06, 'triangle'], [820, .08, 'triangle']]);
    if (window.TTS && TTS.ready) { if (!TTS.playing()) TTS.play(text.replace(/…/g, ''), { pitch: SMALL.includes(k) ? 45 : BIG.includes(k) ? -30 : 15, rate: 5 }).catch(() => {}); return; }
    if (!('speechSynthesis' in window) || speechSynthesis.speaking || !trVoice) return; // sesli anlatımı bölme
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/[…?!]/g, ' ').trim());
      u.voice = trVoice; u.lang = trVoice.lang; u.rate = 1.1; u.volume = 1;
      u.pitch = SMALL.includes(k) ? 2 : BIG.includes(k) ? .3 : 1.3;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  // ---------- görsel efektler ----------
  function bubble(el, text) {
    const r = el.getBoundingClientRect(), b = document.createElement('div');
    b.className = 'pop-say'; b.textContent = text;
    b.style.left = Math.min(window.innerWidth - 70, Math.max(70, r.left + r.width / 2)) + 'px';
    b.style.top = Math.max(50, r.top - 4) + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 1300);
  }
  function hearts(el, list) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const h = document.createElement('span'); h.className = 'heart'; h.textContent = pickR(list || ['❤️', '💛', '💖', '✨']);
      h.style.left = (r.left + r.width / 2 - 12 + (Math.random() * 40 - 20)) + 'px'; h.style.top = (r.top + r.height / 3) + 'px';
      h.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); h.style.animationDelay = (i * .07) + 's';
      document.body.appendChild(h); setTimeout(() => h.remove(), 1400);
    }
  }
  function anim(el, cls) { el.classList.remove('boing', 'tickle', 'hop'); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 950); }

  // ---------- hayvana dokun ----------
  let lastEl = null, taps = 0, tapT = 0;
  document.addEventListener('click', e => {
    const el = e.target.closest('.mascot .ani, .hello .big, .zoo .z .e, .res > div:first-child');
    if (!el || !view.contains(el)) return;
    const k = keyOf(el.textContent); if (!k) return;
    const now = Date.now();
    taps = (el === lastEl && now - tapT < 1800) ? taps + 1 : 1; lastEl = el; tapT = now;
    const locked = el.closest('.z.no');
    if (taps >= 5) {
      taps = 0; anim(el, 'tickle'); bubble(el, T('Hihihi! Gıdıklanıyorum! 😂'));
      hearts(el, ['😂', '🤣', '✨', k]); if (S.sound) beep([[880, .06], [990, .06], [880, .06], [1175, .12]]);
      return;
    }
    anim(el, 'boing');
    if (locked) { bubble(el, T('Beni kurtar! 🙏')); if (S.sound) beep([[400, .1, 'triangle']]); return; }
    const t = SND[k]; bubble(el, t); hearts(el); voice(k, t);
  });

  // ---------- doğru cevapta sevinç + sürpriz hediye ----------
  let giftRound = null;
  const _outcome = outcome;
  outcome = function (ok, paint) {
    const round = Q, wasDone = Q && Q.cur && Q.cur.done;
    _outcome(ok, paint);
    if (!ok || !round || wasDone || !round.cur || !round.cur.done) return;
    const a = $('ani'), k = a && keyOf(a.textContent);
    if (a && k && round.mode !== 'speed' && Math.random() < .35) setTimeout(() => bubble(a, SND[k]), 150);
    if (round.mode !== 'speed' && giftRound !== round && round.n >= 2 && Math.random() < .12) {
      giftRound = round; round.xp += 5;
      const g = document.createElement('div'); g.className = 'gift';
      g.innerHTML = T`<big>🎁</big>Sürpriz hediye!<br><span style="color:var(--ok)">+5 ⭐</span>`;
      document.body.appendChild(g); setTimeout(() => g.remove(), 2400);
      if (S.sound) setTimeout(() => beep([[784, .08], [988, .08], [1175, .08], [1568, .2]]), 250);
      confetti(['🎁', '⭐', '🎉', '💝']);
    }
  };

  // ---------- ana ekrandan geçen böcek: üstten çizim, gittiği yöne döner; kelebek çırpınıp konar, uğur böceği dura dura yürür, arı havada asılı kalır
  const weekId = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  const cift = h => `<g class="kn">${h}</g><g class="kn" data-y="-1">${h}</g>`;   // sağ kanat ve aynadaki eşi
  const BOCEK = {
    kelebek: { e: '🦋', hiz: 88, don: 3.2, sapma: 1.5, dur: [1800, 3400], golge: '5px 15px 3px', boy: 1,
      c: cift('<path d="M1-4C7-22 25-27 28-18 30-9 17-1 1 0Z" fill="#f58a1f" stroke="#3b2416" stroke-width="2.2" stroke-linejoin="round"/><path d="M1 0C15 0 22 8 18 16 13 23 4 16 1 5Z" fill="#ffb347" stroke="#3b2416" stroke-width="2" stroke-linejoin="round"/><path d="M4-4 23-19M4-3 25-11M4 2 15 13" stroke="#3b2416" stroke-width="1" fill="none"/><circle cx="25" cy="-19" r="1.5" fill="#fff"/><circle cx="26.5" cy="-14" r="1.2" fill="#fff"/>')
        + '<path d="M-1-11Q-3-18-7-20M1-11Q3-18 7-20" stroke="#3b2416" stroke-width="1" fill="none" stroke-linecap="round"/><ellipse rx="2.1" ry="9.5" cy="1" fill="#3b2416"/><circle cy="-10" r="2.5" fill="#3b2416"/>' },
    ugur: { e: '🐞', hiz: 34, don: 2.2, sapma: .7, dur: [700, 2200], golge: '0 2px 1px', boy: .58,
      c: [-9, 0, 9].map((y, i) => `<path class="by" data-i="${i}" d="M8 ${y}L16 ${y - 3 + i * 3}L20 ${y - 5 + i * 6}"/><path class="by" data-i="${i + 1}" data-y="-1" d="M-8 ${y}L-16 ${y - 3 + i * 3}L-20 ${y - 5 + i * 6}"/>`).join('').replace(/<path /g, '<path fill="none" stroke="#241c1c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ')
        + '<path d="M-3-19Q-6-25-10-26M3-19Q6-25 10-26" stroke="#241c1c" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cy="-14" r="8" fill="#241c1c"/><circle cx="-4.5" cy="-17" r="2" fill="#fff"/><circle cx="4.5" cy="-17" r="2" fill="#fff"/><ellipse rx="14" ry="16" cy="2" fill="#dd2c22"/><path d="M0-13V18" stroke="#241c1c" stroke-width="1.8"/><g fill="#241c1c"><circle cx="-7" cy="-5" r="3"/><circle cx="7" cy="-5" r="3"/><circle cx="-7.500" cy="6" r="2.800"/><circle cx="7.500" cy="6" r="2.800"/><circle cy="-10" r="2.600"/></g><ellipse cx="-5" cy="-7" rx="5" ry="3" fill="#fff" opacity=".28" transform="rotate(-35-5-7)"/>' },
    ari: { e: '🐝', hiz: 135, don: 5, sapma: 2.6, dur: [500, 1300], golge: '4px 13px 3px', boy: .62,
      c: '<ellipse rx="8" ry="13" cy="7" fill="#f6b81c"/><path d="M-7.300 3H7.300M-7.800 8.500H7.800M-6 14H6" stroke="#33241a" stroke-width="3"/><circle cy="-6" r="7.500" fill="#d9951a"/><circle cy="-15" r="5" fill="#33241a"/><path d="M-2-19-5-25M2-19 5-25" stroke="#33241a" stroke-width="1.400" stroke-linecap="round"/>'
        + cift('<ellipse cx="14" cy="-5" rx="13" ry="5" transform="rotate(-18 4-5)" fill="#dff1ff" opacity=".72" stroke="#9fc0d8" stroke-width=".8"/><ellipse cx="11" cy="3" rx="9" ry="3.600" transform="rotate(14 3 2)" fill="#dff1ff" opacity=".62" stroke="#9fc0d8" stroke-width=".7"/>') }
  };
  const aci = a => Math.atan2(Math.sin(a), Math.cos(a));
  // Bir kare: hedefe doğru yumuşak döner, rüzgârda hafif sapar; durakta bekler. Saf hesap, çizmez.
  function bocekAdim(o, T, dt, W, H) {
    o.t += dt;
    if (o.bekle > 0) { o.bekle -= dt * 1000; o.v += (0 - o.v) * Math.min(1, dt * 7); }
    else {
      const h = o.yol[0], u = Math.hypot(h[0] - o.x, h[1] - o.y);
      if (u < 26 + T.hiz * .12) { o.yol.shift(); if (!o.yol.length) return false; if (h[2]) o.bekle = h[2]; }
      else {
        o.sap += ((Math.random() - .5) * 2 * T.sapma - o.sap * 1.6) * Math.min(1, dt * 3);
        const f = aci(Math.atan2(h[1] - o.y, h[0] - o.x) + o.sap * Math.min(1, u / 160) - o.a); o.a += Math.max(-T.don * dt, Math.min(T.don * dt, f * dt * 4));
        o.v += (T.hiz * (1 - .55 * Math.min(1, Math.abs(f) / 1.6)) - o.v) * Math.min(1, dt * 3);
      }
    }
    o.x += Math.cos(o.a) * o.v * dt; o.y += Math.sin(o.a) * o.v * dt; o.gez += o.v * dt;
    return o.t < 150 && o.x > -90 && o.x < W + 90 && o.y > -90 && o.y < H + 90;
  }
  function bocekYolu(T, W, H) {   // kenardan girer, bir iki yerde durur, karşıdan çıkar
    const sol = Math.random() < .5, y = () => 90 + Math.random() * Math.max(80, H - 250), n = W > 700 ? 3 : 2, L = [];
    for (let i = 1; i <= n; i++) { const k = (i - .5 + (Math.random() - .5) * .5) / n; L.push([W * (sol ? k : 1 - k), y(), T.dur[0] + Math.random() * (T.dur[1] - T.dur[0])]); }
    L.push([sol ? W + 70 : -70, y()]); const y0 = y();
    return { x: sol ? -45 : W + 45, y: y0, a: sol ? 0 : Math.PI, v: T.hiz, t: 0, gez: 0, sap: 0, bekle: 0, yol: L };
  }
  let bugTimer = null;
  function bocekGel(ad) {
    const T2 = BOCEK[ad], b = document.createElement('div'); b.className = 'bug'; b.dataset.ad = ad; b.style.filter = `drop-shadow(${T2.golge} rgba(40,30,20,.24))`;
    b.innerHTML = `<svg viewBox="-32 -32 64 64" aria-hidden="true"><g class="gv">${T2.c}</g><circle class="dk" r="22" fill="none"/></svg>`;
    const o = bocekYolu(T2, innerWidth, innerHeight), gv = b.querySelector('.gv'), K = [...b.querySelectorAll('.kn')], B = [...b.querySelectorAll('.by')]; let son = 0, tut = false, faz = 0;
    const kare = z => {
      if (!b.isConnected) return; const dt = son ? Math.min(.1, (z - son) / 1000) : .016; son = z;
      if (!tut) { if (!bocekAdim(o, T2, dt, innerWidth, innerHeight) || Q || !view.querySelector('.hello')) return b.remove(); }
      const konuk = Math.max(0, 1 - o.v / (T2.hiz * .5)); let s = 1, yy = 0;
      if (ad === 'kelebek') { faz += dt * (30 - 26.5 * konuk); s = .58 + .42 * Math.cos(faz); yy = Math.sin(faz) * 3.5 * (1 - konuk); }   // uçarken hızlı çırpar, konunca kanadını ağır ağır açıp kapatır
      else if (ad === 'ari') { faz += dt * 95; s = .72 + .28 * Math.cos(faz); yy = Math.sin(o.t * 5) * 2.5; }
      else B.forEach(e => { const k = Math.sin(o.gez * .42 + (+e.dataset.i % 2) * Math.PI) * 11; e.setAttribute('transform', `rotate(${(k * (e.dataset.y ? -1 : 1)).toFixed(1)} ${e.dataset.y ? -8 : 8} 0)`); });
      K.forEach(e => e.setAttribute('transform', `scale(${((e.dataset.y ? -1 : 1) * s).toFixed(3)} 1)`));
      gv.setAttribute('transform', `rotate(${(o.a * 57.2958 + 90).toFixed(1)}) scale(${T2.boy})`);
      b.style.transform = `translate(${o.x.toFixed(1)}px,${(o.y + yy).toFixed(1)}px)`; requestAnimationFrame(kare);
    };
    b.onclick = ev => {
      ev.stopPropagation(); if (tut) return; tut = true;
      const d = today(); if (!S.bugs || S.bugs.d !== d) S.bugs = { d, n: 0 };
      let msg = T('Yakaladın! 🎉');
      if (S.bugs.n < 3) {
        S.bugs.n++; S.xp += 2;
        const w = weekId(); if (!S.wk || S.wk.id !== w) S.wk = { id: w, xp: 0 }; S.wk.xp += 2;
        save(); topbar(); msg = T('Yakaladın! +2 ⭐');
      }
      bubble(b, msg); hearts(b, ['✨', '⭐', T2.e]);
      if (S.sound) beep([[1047, .06], [1319, .06], [1568, .12]]);
      setTimeout(() => b.remove(), 600);
    };
    document.body.appendChild(b); requestAnimationFrame(kare); return b;
  }
  function scheduleBug() {
    clearTimeout(bugTimer);
    bugTimer = setTimeout(() => {
      const az = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (!az && !document.hidden && !Q && view.querySelector('.hello') && !document.querySelector('.bug') && $('modal').classList.contains('hidden')) bocekGel(pickR(['kelebek', 'ugur', 'kelebek', 'ugur', 'ari']));
      scheduleBug();
    }, 25000 + Math.random() * 35000);
  }
  window.__bocek = { gel: bocekGel, adim: bocekAdim, yol: bocekYolu, tur: BOCEK };   // denemeler için
  scheduleBug();
})();
