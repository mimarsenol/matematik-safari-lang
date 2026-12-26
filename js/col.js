'use strict';
/* =========================================================
   Çöl Safarisi — her sınıf için kolaydan zora durum ölçümü (yol.js'ten önce yüklenir; yalnızca Türkçe sayfada)
   - 15 soru: 5 kolay (Kum Tepeleri) → 5 orta (Kayalık Vadi) → 5 zor (Vaha Yolu). Konular seçilen sınıfın konularına sırayla dağıtılır.
   - Ölçüm olduğu için tek deneme vardır, ipucu yoktur; "Bilmiyorum" seçilebilir. Çözümler yolculuk bitince gösterilir.
   - Her doğru cevap hayvana sırayla su ya da yemek kazandırır. Az kazanırsa hayvan susuz ve aç kalır, yolda zorlanır
     (zarar görmez; gölgede dinlenir ve birlikte çalışmaya çağırır).
   - Kayıt: S.col[sınıf] = { a: yarım yolculuk | null, g: [son 10 sonuç] }. Yarım yolculuk aynı sorudan sürer.
   - Bitince: 1 tur (günlük hedef, seri, çalışma kilidi), doğru başına 5 puan, konu istatistiği ve hata defteri.
     Öğrenilmiş bir konudaki yanlış, güçlendirme listesine (S.weak) girer; hiç çalışılmamış konu girmez.
     Konu yıldızlarını değiştirmez.
   ========================================================= */

// ---------------------------------------------------------------- saf kurallar (tests/col.test.js)
(function (kok) {
  const SEVIYE = 3, SORU = 5, TOPLAM = SEVIYE * SORU;
  const SU = Math.ceil(TOPLAM / 2), YEMEK = TOPLAM - SU;
  // Konuları (karıştırılmış verilir) sırayla dağıt: en az 5 konu varsa aynı seviyede konu tekrarlanmaz
  function plan(idler) {
    if (!idler.length) return [];
    return Array.from({ length: TOPLAM }, (_, k) => ({ id: idler[k % idler.length], d: Math.floor(k / SORU) + 1 }));
  }
  const odul = k => (k % 2 ? 'yemek' : 'su');
  // r: her soru için 'd' doğru, 'y' yanlış, 'b' bilmiyorum
  function erzak(r) { const o = { su: 0, yemek: 0 }; r.forEach((x, k) => { if (x === 'd') o[odul(k)]++; }); return o; }
  // Yolda yumuşatılmış oran (ilk yanlışta hemen çökmesin), sonunda gerçek oran
  function hal(r) {
    const c = r.filter(x => x === 'd').length, n = r.length;
    const o = n >= TOPLAM ? c / n : (c + 1.5) / (n + 2);
    return o >= .8 ? 'neseli' : o >= .6 ? 'iyi' : o >= .4 ? 'susuz' : 'zor';
  }
  // Hayvan neyin eksikliğini çekiyor: 'su', 'yemek' ya da yakınsa 'ikisi'
  function eksik(r) {
    const e = erzak(r), s = e.su / Math.max(1, Math.ceil(r.length / 2)), y = e.yemek / Math.max(1, Math.floor(r.length / 2));
    return r.length < 2 ? 'su' : Math.abs(s - y) < .3 ? 'ikisi' : s < y ? 'su' : 'yemek';
  }
  const seviyeHal = c => (c >= 4 ? 'saglam' : c >= 2 ? 'gelisiyor' : 'calis');
  function sonuc(sorular, r) {
    const lv = [0, 0, 0], konu = {};
    sorular.forEach((s, k) => {
      const ok = r[k] === 'd', x = konu[s.id] || (konu[s.id] = { c: 0, n: 0, d: 0 });   // d: yapılamayan en kolay seviye
      x.n++; if (ok) { x.c++; lv[s.d - 1]++; } else if (!x.d || s.d < x.d) x.d = s.d;
    });
    const c = lv[0] + lv[1] + lv[2];
    // Öneri: en düşük başarı, eşitlikte temel seviyede takılan
    const oneri = Object.keys(konu).filter(id => konu[id].c < konu[id].n)
      .sort((a, b) => konu[a].c / konu[a].n - konu[b].c / konu[b].n || konu[a].d - konu[b].d);
    return { c, n: sorular.length, lv, konu, oneri, hal: hal(r), erzak: erzak(r) };
  }
  kok.ColKural = { SEVIYE, SORU, TOPLAM, SU, YEMEK, plan, odul, erzak, hal, eksik, seviyeHal, sonuc };
})(typeof window !== 'undefined' ? window : self);

(function () {
  if (typeof window === 'undefined' || typeof TOPICS === 'undefined') return;
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const C = window.ColKural, N = C.TOPLAM;

  const HAYVAN = [null,
    { e: '🐪', ad: 'Deve Hörgüç' }, { e: '🐢', ad: 'Kaplumbağa Tosbik' }, { e: '🐘', ad: 'Fil Gümgüm' }, { e: '🦓', ad: 'Zebra Benek' },
    { e: '🐫', ad: 'Deve Kumsal' }, { e: '🦌', ad: 'Ceylan Rüzgâr' }, { e: '🦒', ad: 'Zürafa Ufuk' }, { e: '🐆', ad: 'Çita Şimşek' }];
  const BOLUM = [{ ad: 'Kum Tepeleri', z: 'Kolay' }, { ad: 'Kayalık Vadi', z: 'Orta' }, { ad: 'Vaha Yolu', z: 'Zor' }];
  const HAL = {
    neseli: { e: '😊', y: 'Keyfi yerinde, enerjik yürüyor' },
    iyi: { e: '🙂', y: 'İyi, yola devam ediyor' },
    susuz: { e: '🥵', y: { su: 'Susadı, yavaşladı', yemek: 'Acıktı, yavaşladı', ikisi: 'Susadı ve acıktı, yavaşladı' } },
    zor: { e: '😰', y: { su: 'Susuz kaldı, yürümekte zorlanıyor', yemek: 'Aç kaldı, yürümekte zorlanıyor', ikisi: 'Susuz ve aç, yürümekte zorlanıyor' } }
  };
  const halYazi = r => { const y = HAL[C.hal(r)].y; return typeof y === 'string' ? y : y[C.eksik(r)]; };
  const EKSIK = { su: 'susuz', yemek: 'aç', ikisi: 'susuz ve aç' };
  const SON = {
    neseli: { b: 'Vahaya ulaştınız!', m: a => `${a} suya ve yemeğe doydu, vahada keyif yapıyor.` },
    iyi: { b: 'Vahaya ulaştınız!', m: a => `${a} biraz yoruldu ama erzakı yetti.` },
    susuz: { b: 'Vahaya zor ulaştınız', m: (a, x) => `Erzak yetmedi. ${a} yolun sonunu ${x} yürüdü.` },
    zor: { b: 'Çöl bu kez çok zorladı', m: (a, x) => `${a} ${x} kaldı, yürüyemeyip bir kayanın gölgesinde dinleniyor. Onu vahaya götürmek için birlikte çalışıp yeniden deneyelim.` }
  };
  const LV_HAL = { saglam: ['✅', 'sağlam'], gelisiyor: ['🌱', 'gelişiyor'], calis: ['📖', 'çalışmalı'] };

  const gradeOf = t => GRADES[t.id] || parseInt(String((REGIONS[t.region] || {}).grade || '1'), 10) || 1;
  const tiOf = id => TOPICS.findIndex(t => t.id === id);
  const duz = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const kayit = G => { if (!S.col || typeof S.col !== 'object') S.col = {}; const k = S.col[G] || (S.col[G] = { a: null, g: [] }); if (!Array.isArray(k.g)) k.g = []; return k; };
  // Yarım yolculuk yalnız bütün konuları hâlâ varsa sürdürülebilir
  const yarim = G => { const a = kayit(G).a; return a && Array.isArray(a.s) && a.s.length === N && Array.isArray(a.r) && a.s.every(s => s.q && tiOf(s.id) >= 0) ? a : null; };
  const kaydetDogrula = () => { try { const s = JSON.stringify(S); localStorage.setItem(KEY, s); return localStorage.getItem(KEY) === s; } catch (e) { return false; } };

  const css = document.createElement('style');
  css.textContent = `
  .colBan{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0;padding:12px 14px;border:3px solid #e8b25e;border-radius:22px;cursor:pointer;font:inherit;text-align:left;color:#5b3508;
    background:linear-gradient(180deg,#ffe9b8,#f9c977);box-shadow:0 5px 0 #d99a3c}
  .colBan:active{transform:translateY(3px);box-shadow:0 2px 0 #d99a3c}
  .colBan .e{font-size:42px;line-height:1;transform:scaleX(-1)}.colBan b{display:block;font-size:20px;line-height:1.2}.colBan span{font-size:15px;line-height:1.3}
  .colBan .ok{margin-left:auto;font-size:24px}
  .colS{position:relative;overflow:hidden;height:112px;border-radius:20px;margin:4px 0 8px;background:linear-gradient(180deg,#bfe7ff 0 34%,#ffe7b0 62%)}
  .colS::before,.colS::after{content:"";position:absolute;border-radius:50%}
  .colS::before{left:-12%;bottom:-74px;width:78%;height:128px;background:#f2c272}
  .colS::after{right:-14%;bottom:-84px;width:84%;height:136px;background:#eab25c}
  .colS.b1{background:linear-gradient(180deg,#ffdca8 0 34%,#ffc98a 62%)}.colS.b1::before{background:#d99a5b}.colS.b1::after{background:#c98849}
  .colS.b2{background:linear-gradient(180deg,#ffb98a 0 34%,#ffd9a0 62%)}.colS.b2::before{background:#e0a052}.colS.b2::after{background:#d18e3f}
  .colS .gunes{position:absolute;right:12%;top:8px;width:30px;height:30px;border-radius:50%;background:#ffcf3d;box-shadow:0 0 0 7px rgba(255,207,61,.35)}
  .colS .vaha{position:absolute;right:8px;bottom:20px;font-size:38px;line-height:1;z-index:1}
  .colS .yol{position:absolute;left:10px;right:10px;bottom:8px;height:6px;border-radius:9px;background:rgba(91,53,8,.22);z-index:2}
  .colS .yol i{display:block;height:100%;border-radius:9px;background:#5b3508}
  .colS .hay{position:absolute;bottom:17px;font-size:50px;line-height:1;z-index:3;transition:left .8s ease}
  .colS .hay>i{display:inline-block;font-style:normal;transform:scaleX(-1)}
  .colS .hay .yuz{position:absolute;left:78%;top:-12px;font-size:24px}
  .colS.susuz .hay>i{filter:saturate(.6) brightness(.95);transform:scaleX(-1) rotate(-5deg)}
  .colS.zor .hay>i{filter:saturate(.3) brightness(.88);transform:scaleX(-1) rotate(-11deg) translateY(4px)}
  .colS.neseli .hay>i{animation:colZip 1.1s ease-in-out infinite}
  @keyframes colZip{0%,100%{transform:scaleX(-1) translateY(0)}50%{transform:scaleX(-1) translateY(-6px)}}
  .colS.son{height:170px}.colS.son .hay{font-size:78px}.colS.son .hay .yuz{font-size:34px}.colS.son .vaha{font-size:62px}
  .colE{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}
  .colE div{background:#fff;border-radius:14px;padding:6px 10px;font-weight:800;font-size:15px;text-align:left}
  .colE .ck{display:block;height:10px;border-radius:9px;background:#ece7de;margin-top:4px;overflow:hidden}
  .colE .ck i{display:block;height:100%;border-radius:9px;transition:width .6s ease}
  .colE .su i{background:#2f8fe0}.colE .ye i{background:#3aa655}
  .colH{font-size:15px;font-weight:700;margin:0 0 6px;text-align:center;color:#6b4510}
  #colX{min-width:44px;min-height:44px}
  .colA{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px}
  .colA button{min-height:46px;border-radius:14px;border:2px solid var(--line);background:#fff;font:inherit;font-size:16px;font-weight:800;padding:6px 14px;cursor:pointer}
  .colG{display:grid;grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:6px;margin:8px 0}
  .colG button{min-height:52px;border-radius:14px;border:3px solid var(--line);background:#fff;font:inherit;font-size:20px;font-weight:900;cursor:pointer}
  .colG button.on{border-color:#d98a1f;background:#fff0d2}
  .colL{display:grid;gap:6px;text-align:left}
  .colL>div{display:flex;align-items:center;gap:8px;background:#fff8ea;border-radius:12px;padding:8px 10px;font-size:16px}
  .colL b:last-child{margin-left:auto;white-space:nowrap}
  .colBan:focus-visible,.colA button:focus-visible,.colG button:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){.colS .hay,.colE .ck i{transition:none}.colS.neseli .hay>i{animation:none}}
  @media (orientation:landscape) and (max-height:560px){.colS{height:84px}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- soru hazırlama
  const temiz = q => { const o = {}; ['q', 'sub', 'vis', 'ans', 'at', 'simp', 'choices', 'long', 'exp'].forEach(k => { if (q[k] !== undefined) o[k] = q[k]; }); return JSON.parse(JSON.stringify(o)); };
  function uret(G, id, d, gorulen) {
    const t = TOPICS[tiOf(id)]; let yedek = null;
    for (let i = 0; i < 40; i++) {
      let q; try { q = t.gen(d); } catch (e) { continue; }
      if (!q || !q.q || !(q.choices ? q.choices.filter(c => c.ok).length === 1 : Number.isFinite(q.ans) || q.simp)) continue;
      if (G < 6 && !q.choices && q.ans < 0) continue;                  // negatif sayılar 6. sınıfta başlar
      const iz = duz(q.q) + '|' + (q.vis || '');
      yedek = yedek || q;
      if (gorulen.has(iz)) continue;
      gorulen.add(iz);
      if (q.choices && !q.fixed) shuffle(q.choices);
      return temiz(q);
    }
    return yedek && temiz(yedek);
  }
  function yeni(G) {
    const idler = shuffle(TOPICS.filter(t => gradeOf(t) === G).map(t => t.id)), gorulen = new Set();
    const s = C.plan(idler).map(x => ({ ...x, q: uret(G, x.id, x.d, gorulen) }));
    return s.length === N && s.every(x => x.q) ? { d: today(), s, r: [] } : null;
  }

  // ---------------------------------------------------------------- sahne
  function sahne(G, r, son) {
    const h = C.hal(r), hy = HAYVAN[G], p = r.length / N, b = Math.min(2, Math.floor(r.length / C.SORU));
    // Çok zorlandıysa vahaya varamaz: yolun ortasında kalır
    const x = son && h === 'zor' ? 30 : 3 + p * (son ? 50 : 66);
    return `<div class="colS b${b} ${h} ${son ? 'son' : ''}" role="img" aria-label="${hy.ad}: ${halYazi(r)}. Yolun ${r.length}/${N} bölümü geçildi.">
      <div class="gunes"></div><div class="vaha" aria-hidden="true">🌴</div>
      <div class="hay" style="left:${x}%" aria-hidden="true"><i>${hy.e}</i><span class="yuz">${HAL[h].e}</span></div>
      <div class="yol"><i style="width:${p * 100}%"></i></div></div>`;
  }
  function cubuk(r) {
    const e = C.erzak(r);
    return `<div class="colE"><div class="su">💧 Su ${e.su}/${C.SU}<span class="ck"><i style="width:${e.su / C.SU * 100}%"></i></span></div>
      <div class="ye">🌿 Yemek ${e.yemek}/${C.YEMEK}<span class="ck"><i style="width:${e.yemek / C.YEMEK * 100}%"></i></span></div></div>`;
  }

  // ---------------------------------------------------------------- giriş ekranı
  let sG = 0;
  function giris(G) {
    stopTimer(); Q = null; closeModal(); sus();
    sG = G || sG || +S.grade || 0;
    const k = sG ? kayit(sG) : null, a = sG ? yarim(sG) : null, sonu = k && k.g[0], hy = sG ? HAYVAN[sG] : null;
    view.innerHTML = `<div class="colv"><div class="card" style="text-align:center">
      <h2 style="margin:0 0 6px">🏜️ Çöl Safarisi</h2>
      ${sG ? sahne(sG, a ? a.r : []) : ''}
      <p style="margin:6px 0">${hy ? `<b>${hy.ad}</b> çölü geçip vahaya ulaşmak istiyor. Bildiğin her soru ona <b>su</b> ya da <b>yemek</b> kazandırır.` : 'Çölü geçecek hayvanını görmek için sınıfını seç.'}</p>
      <p class="muted" style="margin:0 0 6px;font-size:15px">${N} soru · kolaydan zora · her soruda tek hakkın var, ipucu yok. Bilmediğini geçebilirsin; amaç neyi bildiğini görmek.</p>
      <div class="colG" role="group" aria-label="Sınıf seç">${(window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8]).map(n => `<button data-g="${n}" class="${n === sG ? 'on' : ''}" aria-pressed="${n === sG}" aria-label="${n}. sınıf">${n}</button>`).join('')}</div>
      ${sonu ? `<p style="margin:4px 0;font-size:15px">Son yolculuk: <b>${sonu.c}/${N}</b> doğru</p>` : ''}
      ${sG ? `<button class="btn" id="colGo">${a && a.r.length ? `▶ ${a.r.length + 1}. sorudan devam et` : '▶ Yolculuğa başla'}</button>` : ''}
      ${a && a.r.length ? '<button class="btn ghost" id="colBas">Baştan başla</button>' : ''}</div>
      <button class="btn ghost" id="colH">🗺️ Haritaya dön</button></div>`;
    view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sndTap(); giris(+b.dataset.g); const y = view.querySelector('.colG .on'); y && y.focus({ preventScroll: true }); });
    const basla = sifirdan => {
      sndTap(); const K = kayit(sG);
      if (sifirdan || !yarim(sG)) K.a = yeni(sG);
      if (!K.a) return window.bildir && window.bildir('Sorular hazırlanamadı. Lütfen yeniden dene.', { emoji: '🏜️' });
      save(); soru(sG);
    };
    if ($('colGo')) $('colGo').onclick = () => basla(false);
    if ($('colBas')) $('colBas').onclick = () => basla(true);
    $('colH').onclick = home;
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- sesli okuma (cevabı ele vermemek için resimler okunmaz)
  let sesTr = null;
  const sesBul = () => { try { sesTr = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('tr')) || null; } catch (e) {} };
  if ('speechSynthesis' in window) { sesBul(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', sesBul); }
  const sesVar = () => window.DERS && DERS.oku ? true : !!((window.TTS && TTS.ready) || sesTr);
  function sus() { try { window.TTS && TTS.stop(); 'speechSynthesis' in window && speechSynthesis.cancel(); } catch (e) {} }
  function oku(q) {
    sus();
    if (window.DERS && DERS.oku) return DERS.oku(q);
    const el = document.createElement('div'); el.innerHTML = `${q.q}. ${q.sub || ''}`;
    el.querySelectorAll('.grp,svg,.fbar').forEach(x => x.remove());
    el.innerHTML = el.innerHTML.replace(/\p{Extended_Pictographic}️?/gu, ' ');
    const m = window.__speakText ? window.__speakText(el) : el.textContent;
    const cihaz = () => { if (!sesTr) return; const u = new SpeechSynthesisUtterance(m); u.voice = sesTr; u.lang = 'tr-TR'; u.rate = .9; speechSynthesis.speak(u); };
    if (window.TTS && TTS.ready) TTS.play(m).catch(cihaz); else cihaz();
  }

  window.soruOku = { var: sesVar, oku, sus };   // Safari Koşusu da aynı sesi kullanır

  // ---------------------------------------------------------------- soru ekranı
  let E = null;   // açık soru: { G, q, input, bitti }
  function soru(G) {
    const a = yarim(G); if (!a) return giris(G);
    if (a.r.length >= N) return bitir(G);
    Q = null; sus();
    const n = a.r.length, s = a.s[n], q = s.q, b = BOLUM[s.d - 1], t = TOPICS[tiOf(s.id)];
    E = { G, q, input: '', bitti: false };
    const cevap = q.choices
      ? `<div class="choices">${q.choices.map((c, k) => `<button class="choice" data-k="${k}">${c.h}</button>`).join('')}</div>`
      : `<div class="ansbox empty" id="colAb" aria-live="polite">?</div><div class="pad" id="colPad">${['7', '8', '9', '⌫', '4', '5', '6', '/', '1', '2', '3', DECSEP, '−', '0', 'OK'].map(k =>
        `<button data-k="${k}" class="${k === 'OK' ? 'go' : k === '⌫' ? 'del' : '/,.−'.includes(k) ? 'op' : ''}"${k === '⌫' ? ' aria-label="Sil"' : ''}>${k === 'OK' ? 'Cevapla ✔' : k}</button>`).join('')}</div>`;
    view.innerHTML = `<div class="colv"><div class="qtop"><button class="chip" id="colX" style="font-size:20px" aria-label="Çık">✖</button>
        <div class="bar"><i style="width:${n / N * 100}%"></i></div><div class="chip">${n + 1}/${N}</div></div>
      <div id="colSah">${sahne(G, a.r)}${cubuk(a.r)}</div>
      <p class="colH" id="colSay" aria-live="polite">${b.ad} · ${b.z} · ${C.odul(n) === 'su' ? '💧 su' : '🌿 yemek'} için</p>
      <div class="qcard" id="colQ"><div class="muted" style="font-size:14px">${t.emoji} ${t.name}</div><div class="qtext ${q.long ? 'long' : ''}">${q.q}</div>
        ${q.sub ? `<div class="muted" style="font-size:15px">${q.sub}</div>` : ''}${q.vis ? `<div class="vis">${q.vis}</div>` : ''}${cevap}
        <div class="colA" id="colA">${sesVar() ? '<button id="colDin">🔊 Dinle</button>' : ''}<button id="colB">🤷 Bilmiyorum</button></div>
        <div id="colF" aria-live="polite"></div></div></div>`;
    $('colX').onclick = cikis;
    $('colB').onclick = () => cevapla('b');
    if ($('colDin')) $('colDin').onclick = () => oku(q);
    if (q.choices) view.querySelectorAll('.choice').forEach(x => x.onclick = () => { if (!E || E.bitti) return; const ok = !!q.choices[+x.dataset.k].ok; x.classList.add(ok ? 'ok' : 'bad'); cevapla(ok ? 'd' : 'y'); });
    else view.querySelectorAll('#colPad button').forEach(x => x.onclick = () => tus(x.dataset.k));
    window.scrollTo(0, 0);
  }
  function tus(k) {
    if (!E || E.bitti || E.q.choices) return; sndTap();
    if (k === 'OK') {
      const r = judge(E.q, E.input);
      if (r === 'invalid') { $('colSay').textContent = 'Önce bir cevap yaz 🙂'; return; }
      if (r === 'almost') { $('colSay').textContent = 'Değer doğru, bir de en sade hâlini yaz.'; return; }
      $('colAb').className = 'ansbox ' + (r === true ? 'ok' : 'bad');
      return cevapla(r === true ? 'd' : 'y');
    }
    if (k === '⌫') E.input = E.input.slice(0, -1);
    else if (k === '−') E.input = E.input.startsWith('-') ? E.input.slice(1) : '-' + E.input;
    else if (E.input.length < 10) { if ('/,.'.includes(k) && /[/,.]/.test(E.input)) return; E.input += k; }
    const ab = $('colAb'); ab.className = 'ansbox' + (E.input ? '' : ' empty'); ab.innerHTML = E.input ? showInput(E.input) : '?';
  }
  function cevapla(r) {
    if (!E || E.bitti) return; E.bitti = true; sus();
    const G = E.G, a = kayit(G).a, n = a.r.length, od = C.odul(n), hy = HAYVAN[G], ad = hy.ad;
    a.r.push(r); if (r === 'd') a.s[n].q = { q: '✓' };   // doğru bilinenin metni artık gerekmez: kayıt küçük kalsın
    save();
    const h = C.hal(a.r), su = od === 'su';
    $('colSah').innerHTML = sahne(G, a.r) + cubuk(a.r);
    view.querySelectorAll('.choice').forEach(b => b.disabled = true);
    if ($('colPad')) $('colPad').style.display = 'none';
    $('colA').style.display = 'none';
    if (r === 'd') { sndOk(); floatText(su ? '+1 💧' : '+1 🌿'); } else sndBad();
    $('colSay').textContent = `${HAL[h].e} ${halYazi(a.r)}`;
    $('colF').innerHTML = `<div class="fb ${r === 'd' ? 'ok' : 'hint'}"><b class="t">${r === 'd' ? (su ? '💧 Su buldunuz!' : '🌿 Yemek buldunuz!') : (su ? 'Bu kuyu kuruymuş' : 'Burada yiyecek yokmuş')}</b>${r === 'd'
      ? (su ? `${ad} kana kana su içti.` : `${ad} karnını doyurdu.`)
      : `${ad} ${su ? 'susuz' : 'aç'} yürümeye devam ediyor. ${r === 'b' ? 'Bilmediğini söylemen de yol gösterir.' : 'Çözümü yolculuğun sonunda birlikte göreceğiz.'}`}</div>
      <button class="btn ${r === 'd' ? 'green' : ''}" id="colN">${a.r.length >= N ? 'Yolculuğu bitir 🌴' : a.r.length % C.SORU === 0 ? `Sıradaki bölüm: ${BOLUM[a.r.length / C.SORU].ad} ▶` : 'Devam ▶'}</button>`;
    $('colN').onclick = () => soru(G);
    $('colN').focus({ preventScroll: true });
    setTimeout(() => { const x = $('colN'); x && x.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  }
  function cikis() {
    const G = E && E.G, a = G && yarim(G), k = a ? a.r.length : 0; sus();
    if (!k) return giris(G);
    if (k >= N) return bitir(G);
    const pencere = hata => {
      openModal(`<div class="head"><div class="big">${hata ? '⚠️' : '🏕️'}</div><h2>${hata ? 'Kaydedilemedi' : 'Mola verelim mi?'}</h2>
        <p>${hata ? 'Bu cihaz şu an kayıt yapamadı. Yolculukta kalabilir ya da yeniden deneyebilirsin.' : `${k} soru tamamlandı. Sonra ${k + 1}. sorudan devam edebilirsin.`}</p></div>
        <div class="row"><button class="btn ghost" id="colD">Devam et</button><button class="btn" id="colK">${hata ? 'Yeniden dene' : 'Kaydet ve çık'}</button></div>`);
      $('colD').onclick = closeModal;
      $('colK').onclick = () => { if (kaydetDogrula()) { closeModal(); E = null; home(); } else pencere(true); };
    };
    pencere(false);
  }

  // ---------------------------------------------------------------- bitiş
  function bitir(G) {
    const K = kayit(G), a = yarim(G); if (!a || a.r.length < N) return giris(G);
    E = null; sus();
    const o = C.sonuc(a.s, a.r), once = K.g[0] || null, xp = o.c * 5;
    K.a = null;                                                     // önce kapat: ikinci kez ödül verilmesin
    K.g.unshift({ d: today(), c: o.c, lv: o.lv, k: Object.fromEntries(Object.entries(o.konu).map(([id, x]) => [id, [x.c, x.n]])) }); K.g = K.g.slice(0, 10);
    const ogrenildi = t => !!(S.learned && S.learned[t.id]) || (S.stars[t.id] || 0) >= 1;
    const ceviren = [];
    a.s.forEach((s, k) => {
      const t = TOPICS[tiOf(s.id)], ok = a.r[k] === 'd', st = S.stats[t.id] || (S.stats[t.id] = { c: 0, w: 0 });
      ok ? st.c++ : st.w++;
      if (ok) return;
      ceviren.push({ t: t.name, e: t.emoji, q: s.q.q + (s.q.vis && s.q.vis.startsWith('<div class="fbar') ? s.q.vis : ''), v: s.q.vis, a: answerText(s.q), x: s.q.exp, b: a.r[k] === 'b' });
      if (ogrenildi(t)) { S.weak = S.weak || {}; const w = S.weak[s.id + ':' + s.d] || (S.weak[s.id + ':' + s.d] = { s: 0, m: 0 }); w.s = 0; w.m++; }
    });
    S.mistakes = ceviren.map(({ t, e, q, a: c, x }) => ({ t, e, q, a: c, x })).concat(S.mistakes || []).slice(0, 40);
    markDay(); S.xp = (S.xp || 0) + xp;
    S.hist = S.hist || {}; const H = S.hist[today()] || (S.hist[today()] = { x: 0, q: 0, c: 0 }); H.x += xp; H.q += N; H.c += o.c;
    save(); topbar(); try { window.kilitTur && window.kilitTur(); } catch (e) {}
    sonucEkrani(G, o, once, xp, a.r, ceviren);
  }
  function sonucEkrani(G, o, once, xp, r, yanlis) {
    const hy = HAYVAN[G], son = SON[o.hal], on = o.oneri.slice(0, 3).map(id => TOPICS[tiOf(id)]).filter(Boolean);
    const ilk = on[0], ti = ilk ? tiOf(ilk.id) : -1;   // ölçüm gösterdiyse kilitli konu da açılır
    const iyi = o.hal === 'neseli' || o.hal === 'iyi', fark = once ? o.c - once.c : 0;
    const konular = Object.entries(o.konu).map(([id, x]) => ({ t: TOPICS[tiOf(id)], ...x })).sort((a, b) => a.c / a.n - b.c / b.n);
    view.innerHTML = `<div class="colv"><div class="card" style="text-align:center"><h2 style="margin:0 0 6px">${iyi ? '🌴' : '🏜️'} ${son.b}</h2>
        ${sahne(G, r, true)}${cubuk(r)}
        <p style="margin:6px 0">${son.m(hy.ad, EKSIK[C.eksik(r)])}</p>
        <p style="margin:6px 0;font-size:20px"><b>${o.c}/${N}</b> doğru · +${xp} ⭐</p>
        ${once ? `<p class="muted" style="margin:0;font-size:15px">Önceki yolculuk: ${once.c}/${N}${fark > 0 ? ` · bu kez ${fark} soru fazla` : ''}</p>` : ''}</div>
      <div class="card"><h3 style="margin:0 0 8px">📊 ${G}. sınıf durumun</h3>
        <div class="colL">${BOLUM.map((b, k) => { const h = LV_HAL[C.seviyeHal(o.lv[k])]; return `<div>${h[0]} <span><b>${b.z}</b> sorular · ${h[1]}</span><b>${o.lv[k]}/${C.SORU}</b></div>`; }).join('')}</div>
        <p style="margin:10px 0 6px"><b>🦁 Koç Bilge'nin önerisi:</b> ${ilk ? `Önce ${on.map(t => `<b>${t.name}</b>`).join(', ')} ${on.length > 1 ? 'konularına' : 'konusuna'} bakalım; sonra çöle yeniden çıkarız.` : 'Bütün sorular doğru! Konuları hızlı tekrarlarla taze tutalım.'}</p>
        ${ilk ? `<button class="btn" id="colC">📖 ${ilk.emoji} ${ilk.name} çalış</button>` : ''}
        <details style="margin-top:8px"><summary style="cursor:pointer;min-height:44px;font-weight:800">Konu konu sonuç</summary>
          <div class="colL">${konular.map(x => `<div>${x.t.emoji} <span>${x.t.name}</span><b>${x.c}/${x.n}</b></div>`).join('')}</div></details>
        <p class="muted" style="font-size:14px;margin:8px 0 0">Bu kısa ölçüm yol gösterir; konu başına az soru olduğu için kesin not yerine geçmez.</p></div>
      ${yanlis.length ? `<details class="card"><summary style="cursor:pointer;min-height:44px;font-weight:800">💡 ${yanlis.length} sorunun çözümü</summary><div class="list">${yanlis.map(m => `<div class="it"><div class="muted">${m.e} ${m.t}${m.b ? ' · bilmiyorum dedin' : ''}</div><div class="q">${m.q}</div>${m.v && !m.q.includes(m.v) ? `<div class="vis">${m.v}</div>` : ''}<div>Cevap: <b>${m.a}</b></div><div class="steps fb" style="background:#fff8ea">${m.x}</div></div>`).join('')}</div></details>` : ''}
      <div class="row"><button class="btn ghost" id="colH">🗺️ Harita</button><button class="btn ${ilk ? 'ghost' : ''}" id="colT">🏜️ Yeniden çık</button></div></div>`;
    $('colH').onclick = home; $('colT').onclick = () => giris(G);
    if ($('colC')) $('colC').onclick = () => lesson(ti, 0);
    if (iyi) { sndWin(); confetti(['💧', '🌴', hy.e]); }
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- klavye
  document.addEventListener('keydown', e => {
    if (!E || !view.querySelector('.colv .qcard') || !$('modal').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;   // odaktaki düğme kendi işini yapsın
    if (E.bitti) { if (e.key === 'Enter' && $('colN')) $('colN').click(); return; }
    if (E.q.choices) { const b = view.querySelectorAll('.choice')[+e.key - 1]; if (b) b.click(); return; }
    const k = /^[0-9/]$/.test(e.key) ? e.key : { Backspace: '⌫', Enter: 'OK', '-': '−', ',': DECSEP, '.': DECSEP }[e.key];
    if (k) { e.preventDefault(); tus(k); }
  });

  // ---------------------------------------------------------------- ana sayfa ve veli özeti
  const _home = home;
  home = function () {
    E = null; sus(); sG = 0;
    const r = _home.apply(this, arguments);
    try {
      const G = +S.grade || 0, hello = view.querySelector('.hello');
      if (G && hello && !view.querySelector('.colBan')) {
        const a = yarim(G), s = kayit(G).g[0], b = document.createElement('button'); b.className = 'colBan';
        b.innerHTML = `<div class="e" aria-hidden="true">${HAYVAN[G].e}</div><div><b>Çöl Safarisi</b><span>${a && a.r.length ? `${HAYVAN[G].ad} seni bekliyor · ${a.r.length}/${N}` : s ? `Son yolculuk: ${s.c}/${N} · yeniden dene` : 'Soruları bil, hayvanına su ve yemek kazandır'}</span></div><div class="ok" aria-hidden="true">▶</div>`;
        b.onclick = () => { sndTap(); giris(G); };
        (view.querySelector('.kocK') || hello).after(b);           // Koç Bilge hep en üstte kalır; görev kartı da araya girer
      }
    } catch (e) { console.warn('col', e); }
    return r;
  };
  const _settings = settings;
  settings = function () {
    const r = _settings.apply(this, arguments);
    try {
      const h = [...document.querySelectorAll('#sheet h3')].find(x => /Ebeveyn/.test(x.textContent));
      const L = Object.keys(S.col || {}).filter(g => HAYVAN[g] && S.col[g] && (S.col[g].g || []).length);
      if (h && L.length) {
        const p = h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling : h;
        p.insertAdjacentHTML('afterend', `<div style="background:#fff6e0;border:2px solid #f0d197;border-radius:14px;padding:10px 12px;margin:6px 0 10px;font-size:15px"><b>🏜️ Çöl Safarisi sonuçları</b>${L.map(g => { const s = S.col[g].g[0];
          return `<p style="margin:4px 0">${g}. sınıf · ${String(s.d).split('-').reverse().join('.')}: <b>${s.c}/${N}</b> (kolay ${s.lv[0]}/5, orta ${s.lv[1]}/5, zor ${s.lv[2]}/5)</p>`; }).join('')}</div>`);
      }
    } catch (e) { console.warn('col veli', e); }
    return r;
  };

  // Yenilemede (#col): yarım yolculuk varsa aynı sorudan, yoksa giriş ekranından
  window.colSafarisi = () => {
    const G = +S.colG || +S.grade || 0;
    const a = G && yarim(G); a && a.r.length < N ? soru(G) : giris(G);
  };
  const _soru = soru; soru = function (G) { S.colG = G; return _soru(G); };   // hangi sınıfın yolculuğu açık
  window.colTest = { yeni, HAYVAN };
  if (view.querySelector('.hello')) home();
})();
