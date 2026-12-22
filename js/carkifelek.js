'use strict';
/* =========================================================
   Günlük Çarkıfelek
   - Her gün bir kez çevrilir. O gün çevrilmediyse, kişi ana haritada ve boştayken pencere kendiliğinden bir kez açılır.
     Kapatırsa ana sayfadaki "🎡 Günün çarkı" düğmesiyle gün içinde yeniden açabilir.
   - Çark puan (⭐) gösterir; puanı almak için öğrendiği konulardan (yıldız aldığı konular; yoksa sınıfına kadar açık
     ilk konular) bir soru gelir. Doğru → puan eklenir. Yanlış → doğru cevap gösterilir, bir hak daha (yeni soru) verilir.
   - Kazanılan ödül çevrilince kaydedilir (sayfayı yenileyip yeniden çevirmek olmaz); soru çözülmeden kapatılırsa
     ödül gün sonuna kadar bekler.
   - Yepyeni kullanıcıda (henüz hiç puanı yok) kendiliğinden açılmaz; ilk turdan sonra başlar.
   - Yalnızca Türkçe sayfada.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const DILIM = [
    { p: 10, r: '#ff9f43' }, { p: 50, r: '#ee5253' }, { p: 20, r: '#10ac84' }, { p: 30, r: '#2e86de' },
    { p: 10, r: '#f368e0' }, { p: 100, r: '#8854d0' }, { p: 20, r: '#feca57' }, { p: 40, r: '#01a3a4' }
  ];
  // Ağırlıklar: küçük ödüller sık, 100 nadir
  const AGIRLIK = { 10: 5, 20: 4, 30: 3, 40: 2, 50: 2, 100: 1 };
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const st = () => { S.cark = S.cark || {}; const c = S.cark; if (c.gun !== bugun()) { c.gun = bugun(); c.acildi = 0; c.cevrildi = 0; c.odul = 0; c.bitti = 0; c.hak = 2; c.kazandi = 0; } return c; };
  const gradeOf = t => GRADES[t.id] || parseInt(String((REGIONS[t.region] || {}).grade || '1'), 10) || 1;

  // ------------------------------------------------ soru seçimi (öğrenilen konulardan)
  function konular() {
    const ogrenilen = TOPICS.filter(t => (S.stars[t.id] || 0) >= 1);
    if (ogrenilen.length) return ogrenilen;
    const sinif = Math.max(1, +S.acikSinif || 0, +S.grade || 0);
    return TOPICS.filter(t => gradeOf(t) <= sinif).slice(0, 4);
  }
  function soru() {
    const L = shuffle(konular().slice());
    for (const t of L) {
      for (let i = 0; i < 10; i++) {
        let q; try { q = t.gen((S.stars[t.id] || 0) >= 2 && chance(.5) ? 2 : 1); } catch (e) { continue; }
        if (!q || q.simp || q.frac || q.multi) continue;
        if (q.choices && q.choices.length >= 2 && q.choices.some(c => c.ok)) return { t, q, opts: shuffle(q.choices.map(c => ({ h: c.h, ok: c.ok }))) };
        if (Number.isInteger(q.ans) && !q.at) return { t, q, opts: yanlislar(q.ans) };
      }
    }
    return null;
  }
  function yanlislar(a) {
    const set = new Set([a]), adim = Math.max(1, Math.round(Math.abs(a) * .15)); let g = 0;
    while (set.size < 4 && g++ < 80) { const v = a + (chance(.5) ? -1 : 1) * R(1, 3) * adim; if (v >= 0 || a < 0) set.add(v); }
    return shuffle([...set].map(v => ({ h: sg(v), ok: v === a })));
  }

  // ------------------------------------------------ çark çizimi
  function carkSVG() {
    const n = DILIM.length, a = 360 / n, rad = d => (d - 90) * Math.PI / 180, P = (d, r) => `${(100 + r * Math.cos(rad(d))).toFixed(2)},${(100 + r * Math.sin(rad(d))).toFixed(2)}`;
    let s = '';
    DILIM.forEach((x, i) => {
      const b = i * a - a / 2, e = b + a;
      s += `<path d="M100,100 L${P(b, 92)} A92,92 0 0,1 ${P(e, 92)} Z" fill="${x.r}" stroke="#fff" stroke-width="2"/>`;
      s += `<text x="100" y="34" transform="rotate(${i * a} 100 100)" text-anchor="middle" font-size="${x.p >= 100 ? 17 : 19}" font-weight="900" fill="#fff" style="paint-order:stroke" stroke="rgba(0,0,0,.25)" stroke-width="2">${x.p}</text>`;
      s += `<text x="100" y="52" transform="rotate(${i * a} 100 100)" text-anchor="middle" font-size="12">⭐</text>`;
    });
    for (let i = 0; i < n; i++) s += `<circle cx="${P(i * a - a / 2, 92).split(',')[0]}" cy="${P(i * a - a / 2, 92).split(',')[1]}" r="3.5" fill="#fff"/>`;
    return `<div class="ckWrap"><div class="ckOk">▼</div><svg id="ckSvg" viewBox="0 0 200 200" class="ckSvg"><circle cx="100" cy="100" r="97" fill="#3d2c5c"/>${s}<circle cx="100" cy="100" r="17" fill="#fff" stroke="#3d2c5c" stroke-width="4"/><text x="100" y="106" text-anchor="middle" font-size="17">🦁</text></svg></div>`;
  }
  function secDilim() {
    let top = 0; DILIM.forEach(x => top += AGIRLIK[x.p]);
    let r = Math.random() * top;
    for (let i = 0; i < DILIM.length; i++) { r -= AGIRLIK[DILIM[i].p]; if (r < 0) return i; }
    return 0;
  }

  // ------------------------------------------------ pencereler
  function ac() {
    const c = st();
    if (c.bitti) return bildir(c.kazandi ? `Bugünkü ödülünü aldın: ⭐ ${c.kazandi}. Yarın çark yeniden dönecek!` : 'Bugünkü çark hakkını kullandın. Yarın yeniden çevirebilirsin!', { emoji: '🎡', baslik: 'Günün çarkı' });
    if (c.cevrildi && c.odul) return soruEkrani();
    c.acildi = 1; save();
    openModal(`<div class="head"><h2>🎡 Günün Çarkı</h2><p class="muted">Çarkı çevir, çıkan puanı bir soru çözerek kazan!</p></div>
      ${carkSVG()}
      <button class="btn" id="ckCevir">🎯 Çevir!</button>
      <button class="btn ghost" id="ckSonra">Sonra</button>`);
    $('ckSonra').onclick = () => { closeModal(); dugme(); };
    $('ckCevir').onclick = () => {
      const b = $('ckCevir'); b.disabled = true; $('ckSonra').style.visibility = 'hidden';
      const i = secDilim(), a = 360 / DILIM.length, oyna = (Math.random() - .5) * a * .6;
      const son = 360 * 6 - i * a + oyna;
      c.cevrildi = 1; c.odul = DILIM[i].p; save();
      const svg = $('ckSvg'); sndTap && sndTap();
      svg.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.15,1)';
      void svg.getBoundingClientRect(); svg.style.transform = `rotate(${son}deg)`;   // rAF arka planda çalışmayabilir; reflow sonrası doğrudan ver
      let tik = 0; const ses = setInterval(() => { if (++tik > 22) return clearInterval(ses); if (tik % 2) sndTap && sndTap(); }, 150);
      setTimeout(() => {
        if (!b.isConnected) return;             // dönerken kapatılıp başka pencere açıldı; ödül düğmede bekliyor
        sndWin && sndWin(); confetti && confetti(['⭐', '🎉', '🎡']);
        b.outerHTML = `<div class="ckSonuc">⭐ ${c.odul} puan çıktı!</div><p class="muted" style="text-align:center;margin:4px 0">Puanı almak için bir soru çöz.</p><button class="btn green" id="ckSoru">✏️ Soruya geç</button>`;
        $('ckSonra').remove();
        $('ckSoru').onclick = soruEkrani;
      }, 4400);
    };
  }

  function soruEkrani() {
    const c = st(), it = soru();
    if (!it) { // soru üretilemezse ödülü doğrudan ver
      return kazan(c);
    }
    const { q, t, opts } = it;
    openModal(`<div class="head"><div class="ckOdul">⭐ ${c.odul}</div><h2>${t.emoji} ${esc(t.name)}</h2>${c.hak < 2 ? '<p class="muted">Son hakkın! 💪</p>' : ''}</div>
      <div class="ckQ">${q.q}</div>${q.vis ? `<div class="vis">${q.vis}</div>` : ''}
      <div class="ckCev">${opts.map((o, k) => `<button data-k="${k}">${o.h}</button>`).join('')}</div>
      <div id="ckNot"></div>`);
    let bitti = false;
    $('sheet').querySelectorAll('.ckCev button').forEach(btn => btn.onclick = () => {
      if (bitti) return; bitti = true;
      const o = opts[+btn.dataset.k];
      $('sheet').querySelectorAll('.ckCev button').forEach((b, j) => { b.disabled = true; if (opts[j].ok) b.classList.add('ok'); });
      if (o.ok) { sndOk && sndOk(); setTimeout(() => kazan(c), 700); return; }
      btn.classList.add('no'); sndBad && sndBad();
      c.hak = (c.hak || 2) - 1; save();
      const aciklama = q.exp ? `<div class="ex" style="margin-top:8px">${q.exp}</div>` : '';
      if (c.hak > 0) $('ckNot').innerHTML = `${aciklama}<p style="text-align:center;font-weight:800;margin:8px 0">Olsun! Bir hakkın daha var 🙂</p><button class="btn" id="ckTekrar">🔁 Yeni soru</button>`;
      else { c.bitti = 1; c.odul = 0; save(); $('ckNot').innerHTML = `${aciklama}<p style="text-align:center;font-weight:800;margin:8px 0">Bu sefer olmadı. Yarın çark seni bekliyor! 🦁</p><button class="btn ghost" id="ckKapat">Kapat</button>`; }
      const tk = $('ckTekrar'); if (tk) tk.onclick = soruEkrani;
      const kp = $('ckKapat'); if (kp) kp.onclick = () => { closeModal(); yenile(); };
    });
  }

  function kazan(eski) {
    const p = eski.odul || 0, c = st();       // soru açıkken bulut kaydı yüklenmiş olabilir: güncel kaydı işaretle
    if (c.bitti) { closeModal(); yenile(); return; }
    S.xp = (S.xp || 0) + p; c.cevrildi = 1; c.kazandi = p; c.odul = 0; c.bitti = 1;
    S.hist = S.hist || {}; const h = S.hist[today()] || (S.hist[today()] = { x: 0, q: 0, c: 0 }); h.x += p;   // Gelişimim: günün puanı
    save(); topbar();                         // üstteki ⭐ sayacı pencere kapanmadan yenilensin
    sndWin && sndWin(); confetti && confetti(['⭐', '🌟', '🎉', '🦁']);
    openModal(`<div class="head"><div class="big">🎉</div><h2>Tebrikler!</h2><p><b>⭐ ${p} puan</b> kazandın.</p><p class="muted">Yarın çark yeniden dönecek.</p></div>
      <button class="btn" id="ckTamam">Harika!</button>`);
    $('ckTamam').onclick = () => { closeModal(); yenile(); };
  }
  function yenile() { if (view.querySelector('.hello') && !(typeof Q !== 'undefined' && Q)) home(); else topbar(); }

  // ------------------------------------------------ ana sayfa düğmesi + kendiliğinden açılma
  function dugme() {
    const c = st(), h = view.querySelector('.hello'); if (!h) return;
    const eski = view.querySelector('.ckBtn'); if (eski) eski.remove();
    if (c.bitti || !S.welcomed) return;
    const b = document.createElement('button'); b.className = 'ckBtn';
    b.innerHTML = c.cevrildi && c.odul ? `🎁 <b>⭐ ${c.odul}</b> ödülün seni bekliyor` : '🎡 <b>Günün çarkı</b> · çevir, puan kazan';
    b.onclick = () => { sndTap && sndTap(); ac(); };
    const ser = view.querySelector('.svSerit'); (ser || h).after(b);
  }
  function mesgul() {
    return !$('modal').classList.contains('hidden') || (typeof Q !== 'undefined' && Q) || !view.querySelector('.hello');
  }
  let bekle = null;
  function otomatik() {
    const c = st();
    if (c.acildi || c.cevrildi || !S.welcomed) return;
    if (!(S.xp > 0 || Object.keys(S.stars || {}).length)) return;
    clearInterval(bekle); let n = 0;
    bekle = setInterval(() => {
      if (++n > 40 || st().acildi) return clearInterval(bekle);
      if (document.visibilityState !== 'visible' || mesgul()) return;
      clearInterval(bekle); ac();
    }, 1500);
  }

  // Pencere dışına dokunarak kapatınca da ana sayfa (puan, seviye, çark düğmesi) yenilensin
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && $('sheet').querySelector('.ckWrap,.ckCev,#ckTamam')) yenile(); });

  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { dugme(); setTimeout(otomatik, 2500); } catch (e) { console.warn('cark', e); } return r; };
  window.carkifelek = ac;
  // Uygulama ilk ana sayfayı bu modül yüklenmeden çiziyor: açılışta bir kez kendimiz bağlanalım
  if (view.querySelector('.hello')) { try { dugme(); setTimeout(otomatik, 2500); } catch (e) { console.warn('cark', e); } }

  const css = document.createElement('style');
  css.textContent = `
  .ckWrap{position:relative;width:min(280px,78vw);margin:4px auto 8px}
  .ckSvg{width:100%;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.18))}
  .ckOk{position:absolute;left:50%;top:-14px;transform:translateX(-50%);font-size:30px;color:#3d2c5c;z-index:2;line-height:1;text-shadow:0 2px 0 #fff}
  .ckSonuc{text-align:center;font-size:26px;font-weight:900;color:#8854d0;margin:6px 0;animation:pop .4s}
  .ckOdul{display:inline-block;background:#fff4d6;border:2px solid #feca57;border-radius:999px;padding:2px 12px;font-weight:900;font-size:18px}
  .ckQ{font-size:21px;font-weight:800;text-align:center;margin:8px 0;line-height:1.35}
  .ckCev{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
  .ckCev button{background:#fff;border:3px solid var(--line);border-radius:16px;padding:12px 6px;font:inherit;font-size:20px;font-weight:800;cursor:pointer}
  .ckCev button.ok{border-color:var(--ok);background:var(--okbg)}.ckCev button.no{border-color:var(--bad);background:var(--badbg)}
  .ckBtn{display:block;width:100%;margin:8px 0;padding:12px 14px;border:0;border-radius:18px;font:inherit;font-size:16px;cursor:pointer;color:#fff;
    background:linear-gradient(90deg,#8854d0,#ee5253,#ff9f43);box-shadow:0 4px 0 rgba(0,0,0,.15);text-align:left}
  .ckBtn:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.15)}`;
  document.head.appendChild(css);
})();
