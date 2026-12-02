'use strict';
/* Karalama tahtası — soru ekranında soruya (ya da "✏️ Tahtada çöz" düğmesine) dokununca açılır.
   - Soru (ve alt alta yazılmış hali) üstte durur; altında kareli defter kâğıdı gibi bir tahta.
   - Parmakla ya da kalemle yazılır: siyah / mavi / kırmızı kalem, ince / orta / kalın uç (seçim hatırlanır), silgi, geri al, temizle.
   - Kalem varsa basınca göre kalınlık değişir; avuç içi dokunuşları kalemle yazarken yok sayılır.
   - Aynı soruya dönülürse çizim kaybolmaz; yeni soruda tahta temizlenir.
   - Süreli turlarda ve oyunlarda gösterilmez. (tüm modüllerden sonra yüklenir) */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .tbtn{display:inline-flex;align-items:center;gap:6px;margin:8px auto 0;padding:7px 14px;border-radius:14px;background:#eef6ff;color:#1f4fa0;font-weight:800;font-size:16px;box-shadow:0 3px 0 #cfe2ff}
  .tbtn:active{transform:translateY(2px);box-shadow:0 1px 0 #cfe2ff}
  .qcard .qtext,.qcard .ctq{cursor:pointer}
  #tahta{position:fixed;inset:0;z-index:25;background:#fffdf6;display:flex;flex-direction:column;touch-action:none}
  #tahta .tw{position:absolute;left:50%;transform:translateX(-50%);text-align:center;top:calc(12px + env(safe-area-inset-top));pointer-events:none;z-index:1;
    font-family:'Kalam','Segoe Print','Comic Sans MS','Chalkboard SE',cursive;font-weight:700;color:#0b2a78}
  #tahta .tw{font-size:30px;width:max-content;max-width:none}
  #tahta .tw .qt{font-size:1em;line-height:1.25}
  #tahta .tw .qt *{font-family:inherit}
  #tahta .tw .vis{display:flex;justify-content:center;margin:10px auto 0}
  #tahta .tw .aa{font-family:'Kalam','Segoe Print','Comic Sans MS',cursive;font-size:1.3em;color:#0b2a78}
  #tahta .tw .aa .q{visibility:hidden}          /* cevap yeri boş kalsın: çocuk oraya yazar */
  #tahta canvas{z-index:2}
  #tahta .tc{flex:1;position:relative;overflow:hidden}
  #tahta canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;background:transparent}
  #tahta .tc{background-color:#fffdf6;background-image:linear-gradient(rgba(80,120,200,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(80,120,200,.14) 1px,transparent 1px);background-size:28px 28px}
  #tahta .tbar{flex:none;display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:3px solid #e9e1cf}
  #tahta .tbar button{min-width:46px;height:46px;border-radius:14px;background:#f4f1ea;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 10px}
  #tahta .tbar button.on{outline:3px solid var(--pri,#ff8a3d);background:#fff}
  #tahta .tbar .dot{width:22px;height:22px;border-radius:50%;display:block}
  #tahta .tbar .kal i{display:block;border-radius:50%;background:#1f2a44}
  #tahta .tbar .sep{width:2px;height:30px;background:#e9e1cf;margin:0 2px}
  #tahta .tbar .done{background:var(--ok,#22a861);color:#fff;font-size:18px;padding:0 16px;margin-left:6px}
  `;
  document.head.appendChild(css);

  let strokes = [], forKey = '', board = null;
  const isQuiz = () => !!view.querySelector('.qtop') && !!view.querySelector('.qcard') && !(typeof Q !== 'undefined' && Q && Q.mode === 'speed');
  const qNode = () => view.querySelector('.qcard .qtext, .qcard .ctq');
  const keyOf = () => { const n = qNode(); return n ? n.textContent.trim() : ''; };

  // ---------------------------------------------------------------- soru kartına düğme
  function decorate() {
    if (!isQuiz()) return;
    const card = view.querySelector('.qcard'), q = qNode();
    if (!q || card.querySelector('.tbtn')) return;
    const b = document.createElement('button');
    b.className = 'tbtn'; b.type = 'button'; b.innerHTML = T('✏️ Tahtada çöz');
    const wrap = document.createElement('div'); wrap.style.textAlign = 'center'; wrap.appendChild(b);
    const vis = card.querySelector(':scope > .vis');
    (vis || q).after(wrap);
    b.onclick = open;
    q.onclick = open;
  }
  new MutationObserver(() => requestAnimationFrame(decorate)).observe(view, { childList: true, subtree: true });

  // ---------------------------------------------------------------- tahta
  function open() {
    if (board) return;
    const k = keyOf();
    if (k !== forKey) { strokes = []; forKey = k; }
    const card = view.querySelector('.qcard');
    const q = qNode(), vis = card && card.querySelector(':scope > .vis');
    board = document.createElement('div'); board.id = 'tahta';
    // Soru, kareli kâğıdın üstüne el yazısıyla yazılır; çocuk hemen yanına/altına yazarak çözer
    board.innerHTML = `<div class="tc"><div class="tw"><div class="qt">${q ? q.innerHTML : ''}</div>${vis ? `<div class="vis">${vis.innerHTML}</div>` : ''}</div><canvas></canvas></div>
      <div class="tbar">
        <button data-c="#1f2a44" class="on" aria-label="Siyah kalem"><i class="dot" style="background:#1f2a44"></i></button>
        <button data-c="#1565c0" aria-label="Mavi kalem"><i class="dot" style="background:#1565c0"></i></button>
        <button data-c="#d32f2f" aria-label="Kırmızı kalem"><i class="dot" style="background:#d32f2f"></i></button>
        <span class="sep"></span>
        <button data-k="1" class="kal" aria-label="İnce uç"><i style="width:6px;height:6px"></i></button>
        <button data-k="2" class="kal" aria-label="Orta uç"><i style="width:11px;height:11px"></i></button>
        <button data-k="3" class="kal" aria-label="Kalın uç"><i style="width:17px;height:17px"></i></button>
        <span class="sep"></span>
        <button data-e="1" aria-label="Silgi">🧽</button>
        <button data-u="1" aria-label="Geri al">↶</button>
        <button data-x="1" aria-label="Temizle">🗑️</button>
        <button class="done">${T('✔ Bitti, cevabı yaz')}</button>
      </div>`;
    document.body.appendChild(board);
    document.body.style.overflow = 'hidden';
    const cv = board.querySelector('canvas'), ctx = cv.getContext('2d');
    let color = '#1f2a44', erase = false, cur = null, penSeen = false;
    // Uç kalınlığı: 1 ince (eski varsayılan), 2 orta (yeni varsayılan), 3 kalın
    const KAT = { 1: 1, 2: 1.7, 3: 2.6 };
    let kal = 2; try { kal = +localStorage.getItem('matSafari_tahtaUc') || 2; } catch (e) {}
    if (!KAT[kal]) kal = 2;
    const ucIsaretle = () => board.querySelectorAll('.tbar button[data-k]').forEach(x => x.classList.toggle('on', +x.dataset.k === kal));
    ucIsaretle();

    // Soruyu ekrana uygun büyüklükte yaz: genişliğe sığsın, tahtanın en çok ~%45'ini kaplasın.
    // Her açılışta/dönüşte sıfırdan ölçülür (yatay↔dikey çevirince eski genişlik kalmasın).
    function fitQ() {
      const tw = board.querySelector('.tw'), box = board.querySelector('.tc').getBoundingClientRect();
      const maxW = Math.max(120, box.width - 24), maxH = Math.max(60, box.height * .45);
      tw.style.transform = ''; tw.style.width = maxW + 'px'; tw.style.whiteSpace = 'normal';
      const fits = f => { tw.style.fontSize = f + 'px'; return tw.scrollHeight <= maxH && tw.scrollWidth <= maxW + 1; };
      let lo = 16, hi = 72;                                   // sığan en büyük yazı boyu (ikili arama); daha da sığmazsa aşağıda bütün küçülür
      if (!fits(lo)) hi = lo;
      else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (fits(m)) lo = m; else hi = m; }
      tw.style.fontSize = lo + 'px';
      // Kısa sorularda kutuyu yazıya göre daralt (ortada dursun)
      tw.style.whiteSpace = 'nowrap'; tw.style.width = 'max-content';
      if (tw.scrollWidth > maxW) { tw.style.whiteSpace = 'normal'; tw.style.width = maxW + 'px'; }
      // Görsel (top, şekil vb.) en küçük yazıda bile sığmıyorsa bütünü küçült
      const k = Math.min(1, maxW / tw.scrollWidth, maxH / tw.scrollHeight);
      if (k < 1) tw.style.transform = `translateX(-50%) scale(${k})`, tw.style.transformOrigin = 'top center';
    }
    function size() {
      fitQ();
      const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw();
    }
    // Kareli kâğıt CSS arka planında; tuvalde yalnızca yazılar var (silgi kâğıdı silmez)
    function paper() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); }
    function drawStroke(s) {
      const p = s.p; if (!p.length) return;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.e ? '#000' : s.c;
      if (p.length === 1) { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w * (p[0][2] || 1) / 2, 0, 7); ctx.fill(); }
      for (let i = 1; i < p.length; i++) {
        ctx.lineWidth = s.w * ((p[i][2] || 1) + (p[i - 1][2] || 1)) / 2;
        ctx.beginPath(); ctx.moveTo(p[i - 1][0], p[i - 1][1]); ctx.lineTo(p[i][0], p[i][1]); ctx.stroke();
      }
      ctx.restore();
    }
    function redraw() { paper(); strokes.forEach(drawStroke); }
    const pt = e => { const r = cv.getBoundingClientRect(); const pr = e.pointerType === 'pen' ? Math.max(.35, Math.min(1.6, (e.pressure || .5) * 2)) : 1; return [e.clientX - r.left, e.clientY - r.top, pr]; };

    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'pen') penSeen = true;
      if (penSeen && e.pointerType === 'touch') return;          // kalemle yazarken avuç içini yok say
      cv.setPointerCapture(e.pointerId);
      cur = { c: color, e: erase, w: erase ? 26 : (e.pointerType === 'pen' ? 3.2 : 4) * KAT[kal], p: [pt(e)] };
      strokes.push(cur); drawStroke(cur);
      e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
      if (!cur) return;
      let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs = [e];
      const before = cur.p.length;
      evs.forEach(ev => cur.p.push(pt(ev)));
      // yalnızca yeni parçayı çiz
      const s = { ...cur, p: cur.p.slice(Math.max(0, before - 1)) };
      drawStroke(s);
      e.preventDefault();
    });
    const up = () => { cur = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up);

    board.querySelectorAll('.tbar button').forEach(b => b.onclick = () => {
      if (b.dataset.k) {                                       // uç kalınlığı: silgideyse kaleme geç
        kal = +b.dataset.k; try { localStorage.setItem('matSafari_tahtaUc', kal); } catch (e) {}
        ucIsaretle();
        if (erase) { erase = false; board.querySelectorAll('.tbar button[data-c],.tbar button[data-e]').forEach(x => x.classList.toggle('on', x.dataset.c === color)); }
        return;
      }
      if (b.dataset.c) { color = b.dataset.c; erase = false; }
      else if (b.dataset.e) erase = true;
      else if (b.dataset.u) { strokes.pop(); redraw(); return; }
      else if (b.dataset.x) { if (strokes.length) onayla(T('Yazdıkların silinecek.'), { emoji: '🧽', baslik: T('Tahta temizlensin mi?'), evet: T('Temizle') }).then(ok => { if (ok) { strokes = []; redraw(); } }); return; }
      else if (b.classList.contains('done')) { close(); return; }
      board.querySelectorAll('.tbar button[data-c],.tbar button[data-e]').forEach(x => x.classList.toggle('on', x === b));
    });
    let rT = 0; const onR = () => { cancelAnimationFrame(rT); rT = requestAnimationFrame(() => requestAnimationFrame(size)); };
    window.addEventListener('resize', onR); window.addEventListener('orientationchange', onR);
    board._off = () => { window.removeEventListener('resize', onR); window.removeEventListener('orientationchange', onR); };
    requestAnimationFrame(size);
  }
  function close() {
    if (!board) return;
    board._off && board._off();
    board.remove(); board = null; document.body.style.overflow = '';
  }
  window.tahta = { open, close };
  // Soru ekranından çıkılırsa tahta da kapansın
  new MutationObserver(() => { if (board && !view.querySelector('.qcard')) close(); }).observe(view, { childList: true });
})();
