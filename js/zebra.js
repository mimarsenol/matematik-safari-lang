'use strict';
/* İlk imza görevi: "Zebralara yem hazırla" (3–5. sınıf, Zebra Çizgi ile çarpma; daha küçükler için de erişilebilir).
   Akış (süresiz, 3–5 anlamlı etkileşim):
     1) model  : 4 zebranın her birine 3 havuç koy (dokun ya da klavye: ↑↓ ile sıra seç, Enter/boşluk koy, Backspace geri al)
     2) soru1  : model görünürken "4 × 3 = ?"  → yanlışsa aynı yanılgıyı açıklayan görsel ipucu (ör. 4 + 3 seçildiyse sıraları tek tek say)
     3) tekrar : aynı beceri yeni sayılarla, model görünür (yardımlı)
     4) yalin  : model olmadan yeni soru (yardımsız)
     5) sonuc  : çalışılan beceri, yardımsız sonucun, sıradaki görev; zebralar havuçları yer (sahne değişir)
   Durum S.zebra'da tutulur: yenileyince kalınan adımdan devam edilir (adres: #zebra). Ödül yalnızca ilk tamamlamada bir kez verilir.
   Olgular çarpım modeline işlenir: model/ipucu destekli doğrular "yardımlı", son soru "yardımsız" (carpim.js). */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .zb{max-width:520px;margin:0 auto}
  .zbTop{display:flex;align-items:center;gap:10px;margin:2px 0 8px}
  .zbTop .zbSteps{flex:1;display:flex;gap:6px;justify-content:center}
  .zbTop .zbSteps i{width:34px;height:10px;border-radius:6px;background:#e8dfcf}.zbTop .zbSteps i.on{background:#ff9f43}.zbTop .zbSteps i.ok{background:#4cc36b}
  .zbSay{display:flex;gap:10px;align-items:center;background:#fff;border-radius:18px;padding:10px 12px;box-shadow:0 3px 0 var(--line);font-size:17px;line-height:1.35;margin-bottom:10px}
  .zbSay .zbAni{font-size:42px;line-height:1}
  .zbScene{background:linear-gradient(180deg,#bfe8ff 0,#e9f7ff 22%,#f6d77b 22%,#e8bd5c 100%);border-radius:24px;padding:12px 10px;box-shadow:0 5px 0 rgba(0,0,0,.1);position:relative}
  .zbScene .zbDeco{position:absolute;top:4px;right:12px;font-size:26px;opacity:.9}
  .zbRow{display:flex;align-items:center;gap:8px;width:100%;background:rgba(255,255,255,.55);border:3px solid transparent;border-radius:18px;padding:6px 8px;margin:6px 0;cursor:pointer;font:inherit;min-height:60px}
  .zbRow:focus-visible,.zbRow.sel{border-color:#ff8a3d;outline:none}
  .zbRow .zz{font-size:38px;line-height:1;transition:transform .3s}
  .zbRow .sl{display:flex;gap:6px;flex:1}
  .zbRow .sl span{width:44px;height:44px;border-radius:14px;border:3px dashed #c8a35a;display:flex;align-items:center;justify-content:center;font-size:28px;background:rgba(255,255,255,.4)}
  .zbRow .sl span.f{border-style:solid;border-color:#ff9f43;background:#fff4e0;animation:zbPop .25s ease-out}
  .zbRow .cnt{min-width:58px;text-align:right;font-weight:900;font-size:18px;color:#5a3a1a}
  .zbRow.hl{border-color:#4cc36b;background:#eaffef}
  .zbRow.dolu .zz{transform:rotate(-8deg)}
  .zbRow.yedi .sl span{opacity:.15}.zbRow.yedi .zz{animation:zbEat .5s ease-in-out 3}
  @keyframes zbPop{from{transform:scale(.3)}to{transform:scale(1)}}
  @keyframes zbEat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px) rotate(6deg)}}
  .zbBar{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}
  .zbBar .zbN{font-weight:900;font-size:18px}
  .zbQ{text-align:center;font-size:clamp(30px,9vw,42px);font-weight:900;margin:12px 0 6px}
  .zbQs{text-align:center;font-size:18px;margin:0 0 6px}
  .zbCh{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:8px 0}
  .zbCh button{min-height:64px;font-size:30px;font-weight:900;border-radius:18px;background:#fff;border:3px solid var(--line);cursor:pointer;font-family:inherit;position:relative}
  .zbCh button small{position:absolute;top:4px;left:8px;font-size:12px;color:var(--muted);font-weight:700}
  .zbCh button.ok{border-color:var(--ok);background:var(--okbg)}.zbCh button.no{border-color:var(--bad);background:var(--badbg)}
  .zbCh button:focus-visible{outline:4px solid #ff8a3d}
  .zbFb{border-radius:16px;padding:10px 12px;font-size:17px;line-height:1.4;margin:8px 0}
  .zbFb.bad{background:#fff1ec;border:2px solid #ffb59a}.zbFb.ok{background:var(--okbg);border:2px solid #9be0b0}
  .zbSum{display:inline-block;background:#fff;border-radius:10px;padding:0 6px;margin:0 2px;font-weight:900}
  .zbRow .badge{min-width:40px;text-align:center;font-weight:900;font-size:18px;color:#1f7a3a;opacity:0;transition:opacity .3s}.zbRow.hl .badge{opacity:1}
  .zbRes{text-align:center}.zbRes h2{margin:6px 0}
  .zbRes .zbSkill{background:#fff;border-radius:16px;padding:10px 12px;margin:8px 0;text-align:left;font-size:16px;box-shadow:0 3px 0 var(--line)}
  `;
  document.head.appendChild(css);

  const O = () => window.Ogrenme;
  const ADIM = ['model', 'soru1', 'tekrar', 'yalin', 'sonuc'];
  const olc = (e, v) => window.olc && window.olc(e, v);
  function Z() {
    if (!S.zebra || typeof S.zebra !== 'object' || !S.zebra.plan) S.zebra = { adim: 'model', plan: O().zebraPlani(), yem: [0, 0, 0, 0], sonuc: {}, ipucu: 0 };
    return S.zebra;
  }
  let sel = 0, t0 = 0, etk = false;

  // ---------------------------------------------------------------- ekran iskeleti
  function iskelet(say, govde) {
    const z = Z(), ai = ADIM.indexOf(z.adim);
    view.innerHTML = `<div class="zb"><div class="zbTop"><button class="chip" id="zbX" aria-label="${T('Görevden çık')}" style="font-size:20px">✖</button>
      <div class="zbSteps" aria-label="${T`Adım ${Math.min(ai + 1, 4)} / 4`}">${[0, 1, 2, 3].map(i => `<i class="${i < ai ? 'ok' : i === ai ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="zbSay"><div class="zbAni" aria-hidden="true">🦓</div><div id="zbSay" aria-live="polite">${say}</div></div>${govde}</div>`;
    $('zbX').onclick = () => { sndTap && sndTap(); home(); };
    window.scrollTo(0, 0);
  }
  const satir = (i, n, max, cls = '') => `<button class="zbRow ${cls}" data-r="${i}" aria-label="${T`${i + 1}. zebra, ${n} havuç`}">
    <span class="zz" aria-hidden="true">🦓</span><span class="sl">${Array.from({ length: max }, (_, k) => `<span class="${k < n ? 'f' : ''}">${k < n ? '🥕' : ''}</span>`).join('')}</span><span class="badge"></span></button>`;
  const sahne = icerik => `<div class="zbScene"><span class="zbDeco" aria-hidden="true">🌳</span>${icerik}</div>`;

  // ---------------------------------------------------------------- 1) model: havuçları yerleştir
  function model() {
    const z = Z(), [R, C] = z.plan.model, top = z.yem.reduce((a, b) => a + b, 0);
    iskelet(T`<b>Zebra Çizgi:</b> Arkadaşlarım acıktı! <b>${R} zebranın her birine ${C} havuç</b> koyar mısın? Bir zebraya dokun, bir havuç koy.`,
      sahne(z.yem.map((n, i) => satir(i, n, C, n >= C ? 'dolu' : '')).join('')) +
      `<div class="zbBar"><span class="zbN" aria-live="polite">🥕 ${top} / ${R * C}</span><button class="btn ghost" id="zbGeri" style="width:auto;margin:0;padding:8px 14px">↩️ ${T('Geri al')}</button></div>
       <p class="muted" style="font-size:14px;margin:0">${T('Klavye: ↑ ↓ ile zebra seç, Enter ya da boşluk ile havuç koy, ⌫ ile geri al.')}</p>`);
    view.querySelectorAll('.zbRow').forEach(b => b.onclick = () => { sel = +b.dataset.r; koy(sel); });
    $('zbGeri').onclick = () => geri(sel);
    const r = view.querySelector(`.zbRow[data-r="${sel}"]`) || view.querySelector('.zbRow'); r && r.focus({ preventScroll: true });
  }
  function ilkEtkilesim() {
    if (etk) return; etk = true;
    const z = Z(); if (!z.etk) { z.etk = 1; olc('ilk_etkilesim', performance.now()); }
  }
  function koy(i) {
    const z = Z(), C = z.plan.model[1];
    ilkEtkilesim();
    if (z.yem[i] >= C) { $('zbSay').innerHTML = T`<b>Bu zebra doydu!</b> Her zebraya ${C} havuç yeter. Başka bir zebra seç.`; sndBad && sndBad(); return; }
    z.yem[i]++; sndTap && sndTap(); save();
    if (z.yem.every(n => n === C)) { z.adim = 'soru1'; save(); sndOk && sndOk(); return setTimeout(soru1, 450); }
    if (z.yem[i] === C) { sel = z.yem.findIndex(n => n < C); }
    model();
  }
  function geri(i) {
    const z = Z(); if (!z.yem[i]) { const j = z.yem.map((n, k) => n ? k : -1).filter(k => k >= 0).pop(); if (j == null) return; i = j; }
    z.yem[i]--; save(); sel = i; model();
  }

  // ---------------------------------------------------------------- soru ekranları (2, 3, 4)
  function soru({ a, b, modelVar, metin, onCevap }) {
    const sec = O().secenekler(a, b);
    iskelet(metin,
      (modelVar ? sahne(Array.from({ length: a }, (_, i) => satir(i, b, b, 'dolu')).join('')) : '') +
      `<div class="zbQ" aria-label="${a} çarpı ${b} kaç eder?">${a} × ${b} = ?</div>
       <div class="zbCh" role="group" aria-label="${T('Cevap seçenekleri')}">${sec.map((v, k) => `<button data-v="${v}"><small>${k + 1}</small>${v}</button>`).join('')}</div><div id="zbFb" aria-live="polite"></div>`);
    let bitti = false;
    const sec2 = v => {
      if (bitti) return; ilkEtkilesim();
      const btn = view.querySelector(`.zbCh button[data-v="${v}"]`), ok = v === a * b;
      bitti = true; btn.classList.add(ok ? 'ok' : 'no'); btn.insertAdjacentText('beforeend', ok ? ' ✓' : ' ✗');
      ok ? (sndOk && sndOk()) : (sndBad && sndBad());
      onCevap(ok, v);
    };
    view.querySelectorAll('.zbCh button').forEach(b2 => b2.onclick = () => sec2(+b2.dataset.v));
    const f = view.querySelector('.zbCh button'); f && f.focus({ preventScroll: true });
  }
  // Yanlıştan sonra aynı yanılgıyı açıklayan görsel ipucu: sıralar tek tek yanar, ara toplamlar yazılır
  function ipucu(a, b, cevap, devam) {
    const z = Z(); z.ipucu = (z.ipucu || 0) + 1; save(); olc('ipucu', z.ipucu);
    const tur = O().yanilgi(a, b, cevap);
    const acik = tur === 'topladi'
      ? T`<b>${a} + ${b} = ${a + b}</b> olmaz: ${a} zebranın <b>her birinde ${b}</b> havuç var. Sırayla sayalım:`
      : T`Neredeyse! Her sırada ${b} havuç var. Sırayla sayalım:`;
    iskelet(T`<b>Zebra Çizgi:</b> Hadi birlikte bakalım 👀`,
      sahne(Array.from({ length: a }, (_, i) => satir(i, b, b, 'dolu')).join('')) +
      `<div class="zbFb bad" role="status">${acik} <span id="zbSay2"></span></div>
       <button class="btn green" id="zbOk" disabled>${T('Anladım ▶')}</button>`);
    const rows = [...view.querySelectorAll('.zbRow')];
    let i = 0;
    const adim = () => {
      if (i < rows.length) { rows[i].classList.add('hl'); rows[i].querySelector('.badge').textContent = (i + 1) * b; sndTap && sndTap(); i++; return setTimeout(adim, 650); }
      $('zbSay2').innerHTML = `${Array(a).fill(b).join(' + ')} = <b>${a * b}</b> → <span class="zbSum">${a} × ${b} = ${a * b}</span>`;
      const ok = $('zbOk'); ok.disabled = false; ok.focus(); ok.onclick = devam;
    };
    setTimeout(adim, 400);
  }
  function soru1() {
    const z = Z(), [a, b] = z.plan.model; z.adim = 'soru1'; save();
    soru({ a, b, modelVar: true, metin: T`<b>Süper!</b> ${a} zebra, her birinde ${b} havuç. <b>Toplam kaç havuç</b> koydun?`,
      onCevap: (ok, v) => {
        window.carpimKaydet && window.carpimKaydet(a, b, ok, true);
        z.sonuc.soru1 = ok; z.adim = 'tekrar'; save();
        if (ok) { $('zbFb').innerHTML = `<div class="zbFb ok">✅ ${T`Doğru! ${Array(a).fill(b).join(' + ')} = ${a * b}, yani <b>${a} × ${b} = ${a * b}</b>.`}</div>`; setTimeout(tekrar, 1500); }
        else setTimeout(() => ipucu(a, b, v, tekrar), 700);
      } });
  }
  function tekrar() {
    const z = Z(), [a, b] = z.plan.tekrar; z.adim = 'tekrar'; save();
    soru({ a, b, modelVar: true, metin: T`<b>Şimdi yeni zebralar!</b> ${a} zebra, her birinde ${b} havuç. Toplam kaç havuç?`,
      onCevap: (ok, v) => {
        window.carpimKaydet && window.carpimKaydet(a, b, ok, true);
        z.sonuc.tekrar = ok; z.adim = 'yalin'; save();
        if (ok) { $('zbFb').innerHTML = `<div class="zbFb ok">✅ ${T`Harika! ${a} × ${b} = ${a * b}`}</div>`; setTimeout(yalin, 1300); }
        else setTimeout(() => ipucu(a, b, v, yalin), 700);
      } });
  }
  function yalin() {
    const z = Z(), [a, b] = z.plan.yalin; z.adim = 'yalin'; save();
    soru({ a, b, modelVar: false, metin: T`<b>Son soru, bu kez resim yok!</b> 🦓 ${a} zebranın her birine ${b} havuç vereceğiz. Kaç havuç gerekir?`,
      onCevap: (ok, v) => {
        window.carpimKaydet && window.carpimKaydet(a, b, ok, false);   // yardımsız
        z.sonuc.yalin = ok; z.adim = 'sonuc'; save();
        olc(ok ? 'yardimsiz_dogru' : 'yardimsiz_yanlis');
        $('zbFb').innerHTML = ok ? `<div class="zbFb ok">✅ ${T`Yardımsız yaptın! ${a} × ${b} = ${a * b}`}</div>`
          : `<div class="zbFb bad">${T`Doğrusu: ${Array(a).fill(b).join(' + ')} = <b>${a * b}</b>. Yarın tekrar deneyeceğiz 🌱`}</div>`;
        setTimeout(sonuc, ok ? 1300 : 2600);
      } });
  }

  // ---------------------------------------------------------------- 5) sonuç
  function sonuc() {
    const z = Z(), [a, b] = z.plan.model, ilk = !z.done;
    z.adim = 'sonuc';
    if (ilk) { z.done = new Date().toISOString().slice(0, 10); olc('gorev_tamam', z.ipucu || 0); }
    if (!z.odul) { z.odul = 1; S.xp = (S.xp || 0) + 30; setTimeout(() => floatText && floatText('+30 ⭐'), 600); }   // ödül yalnızca bir kez
    S.son = { k: 'ct', t: b };
    save();
    const yard = z.sonuc.yalin;
    iskelet(T`<b>Zebra Çizgi:</b> Teşekkürler! Bütün zebralar doydu 😋`,
      sahne(Array.from({ length: a }, (_, i) => satir(i, b, b, 'yedi')).join('')) +
      `<div class="zbRes"><h2>🎉 ${T('Görev tamam!')}</h2>
       <div class="zbSkill"><b>📚 ${T('Çalıştığın beceri')}</b><br>${T`Eşit grupları çarpmayla saymak: ${a} sıra × ${b} = ${Array(a).fill(b).join(' + ')} = <b>${a * b}</b>`}</div>
       <div class="zbSkill">${yard ? T`✅ <b>Yardımsız yaptın:</b> resim olmadan yeni soruyu çözdün.` : T`🔁 <b>Tekrar öneriliyor:</b> son soruda yardım gerekti. Yarın Bugünkü Tekrar'da birlikte deneyeceğiz.`}</div>
       <button class="btn green" id="zbNext">▶ ${T`Sıradaki görev: ×${b} tablosu`}</button>
       <button class="btn ghost" id="zbHome">🗺️ ${T('Haritaya dön')}</button></div>`);
    if (ilk) { sndWin && sndWin(); confetti && confetti(['🦓', '🥕', '⭐', '🎉']); }
    $('zbNext').onclick = () => { sndTap && sndTap(); window.carpimBasla ? window.carpimBasla(b) : home(); };
    $('zbHome').onclick = () => { sndTap && sndTap(); home(); };
    const n = $('zbNext'); n && n.focus({ preventScroll: true });
    // Hesap çağrısı ilk görevden sonra (engellemez)
    if (ilk && !localStorage.getItem('matSafari_auth')) setTimeout(() => {
      const r = view.querySelector('.zbRes'); if (!r || $('zbAcc')) return;
      r.insertAdjacentHTML('beforeend', T`<div class="card" style="display:flex;gap:10px;align-items:center;text-align:left;margin-top:10px"><div style="font-size:30px">☁️</div><div style="flex:1;font-size:15px"><b>İlerlemen bu cihazda kayıtlı.</b><br><span class="muted">Başka cihazda da devam etmek istersen ücretsiz hesap açabilirsin (isteğe bağlı).</span></div><button class="btn" id="zbAcc" style="width:auto;margin:0;font-size:15px;padding:8px 12px">Hesap aç</button></div>`);
      $('zbAcc').onclick = () => { const b2 = $('btnAcc'); b2 && b2.click(); };
    }, 1800);
  }

  // ---------------------------------------------------------------- klavye
  document.addEventListener('keydown', e => {
    if (!view.querySelector('.zb') || !$('modal').classList.contains('hidden')) return;
    const z = Z();
    if (z.adim === 'model' && view.querySelector('.zbRow')) {
      const C = z.plan.model[1], R = z.plan.model[0];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : R - 1)) % R; const r = view.querySelector(`.zbRow[data-r="${sel}"]`); r && r.focus(); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); geri(sel); }
      else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('zbRow')) { e.preventDefault(); sel = +document.activeElement.dataset.r; koy(sel); }
      return;
    }
    if (/^[1-4]$/.test(e.key)) { const b = view.querySelectorAll('.zbCh button')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
  });

  // ---------------------------------------------------------------- giriş
  function zebraGorev(yeniden) {
    stopTimer && stopTimer(); Q = null; closeModal && closeModal();
    // yeniden: bitmiş görevi yeni sayılarla baştan oynat (ilk tamamlama tarihi ve verilmiş ödül korunur)
    if (yeniden) { const o = S.zebra || {}; S.zebra = { adim: 'model', plan: O().zebraPlani(), yem: [0, 0, 0, 0], sonuc: {}, ipucu: 0, done: o.done, odul: o.odul, basladi: o.basladi, etk: o.etk }; }
    const z = Z();
    if (!z.basladi) { z.basladi = 1; olc('ilk_gorev_basla'); }
    S.son = z.done && z.adim === 'sonuc' ? S.son : { k: 'zebra' };
    save(); etk = !!z.etk; t0 = performance.now(); sel = Math.max(0, z.yem.findIndex(n => n < z.plan.model[1]));
    ({ model, soru1, tekrar, yalin, sonuc })[z.adim] ? ({ model, soru1, tekrar, yalin, sonuc })[z.adim]() : model();
  }
  window.zebraGorev = zebraGorev;
})();
