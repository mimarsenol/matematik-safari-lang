'use strict';
/* =========================================================
   Yorumlar + Kim nasıl gelişiyor
   - "💬 Yorumlar ve Gelişim" ekranı (ana sayfada düğme; Gezgin seviyesinden itibaren):
       · Yorumlar: yalnızca yöneticinin onayladığı yorumlar, takma adla. Yazmak için hesap gerekir.
         Telefon, e-posta, bağlantı, sosyal medya adı yazılamaz (sunucu da denetler); her yorum önce onaya düşer.
       · Gelişim: iyi ilerleyen üyelerin isimsiz 4 haftalık puan + doğruluk grafikleri ("Kaşif A, B…"),
         topluluk ortalaması ve kişinin kendi eğrisi (kendi verisi cihazda hesaplanır).
   - Makul zamanlarda yorum isteme: iyi geçen bir turdan sonra (doğruluk %70+), en az 4 farklı gün çalışmış,
     300+ puanlı kişiye; 10 günde en fazla bir kez, toplam en fazla 3 kez; "Bir daha sorma" denebilir;
     yorum yazan kişiye bir daha sorulmaz. Soru çözerken, başka pencere açıkken ya da günün çarkı beklerken çıkmaz.
   - Yalnızca Türkçe sayfada.
   ========================================================= */
(function () {
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  const GUN = 864e5;
  const auth = () => { try { return JSON.parse(localStorage.getItem('matSafari_auth') || 'null'); } catch (e) { return null; } };
  const api = async (url, body) => {
    const A = auth(); const h = { 'content-type': 'application/json' }; if (A) h.authorization = 'Bearer ' + A.token;
    const r = await fetch(url, body ? { method: 'POST', headers: h, body: JSON.stringify(body) } : { headers: h });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Şu an yapılamadı, birazdan tekrar dene.'); return j;
  };
  const st = () => { S.yr = S.yr || { sor: 0, son: 0 }; return S.yr; };
  const yildizlar = n => '⭐'.repeat(n) + '<span style="opacity:.25">' + '⭐'.repeat(5 - n) + '</span>';
  const zaman = t => { const g = Math.floor((Date.now() - t) / GUN); return g < 1 ? 'bugün' : g < 2 ? 'dün' : g < 30 ? `${g} gün önce` : `${Math.round(g / 30)} ay önce`; };

  // ------------------------------------------------ kişinin kendi 4 haftası (S.hist; sunucudakiyle aynı hesap)
  function benimHaftalar() {
    const h = S.hist || {}, W = [0, 1, 2, 3].map(() => ({ x: 0, q: 0, c: 0 }));
    for (let i = 0; i < 28; i++) { const d = new Date(Date.now() - i * GUN), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), v = h[k]; if (!v) continue; const w = W[3 - Math.floor(i / 7)]; w.x += +v.x || 0; w.q += +v.q || 0; w.c += +v.c || 0; }
    return { x: W.map(w => w.x), d: W.map(w => w.q ? Math.round(w.c / w.q * 100) : null), q: W.reduce((a, w) => a + w.q, 0) };
  }

  // ------------------------------------------------ grafik: puan sütunları + doğruluk çizgisi
  const HF = ['3 hf önce', '2 hf önce', 'Geçen hf', 'Bu hf'];
  function grafik(s, renk = '#3d8bff') {
    // Üst bant: doğruluk çizgisi (%), alt bant: haftalık puan sütunları — üst üste binmesinler diye ayrı alanlar
    const W = 280, H = 140, x0 = 8, y0 = 116, bw = 40, gap = (W - 2 * x0) / 4, mx = Math.max(100, ...s.x);
    const D = s.d.filter(v => v != null), alt = D.length ? Math.max(0, Math.min(...D) - 15) : 0;
    const yD = v => 54 - (v - alt) / Math.max(1, 100 - alt) * 36;
    let g = `<text x="2" y="10" font-size="9" fill="#a49cae">Doğruluk</text><text x="2" y="70" font-size="9" fill="#a49cae">Puan</text>`;
    s.x.forEach((v, i) => { const h = v / mx * 34, x = x0 + i * gap + (gap - bw) / 2; g += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${Math.max(h, v ? 2 : 0)}" rx="5" fill="${renk}" opacity=".25"/><text x="${x + bw / 2}" y="${y0 - h - 3}" text-anchor="middle" font-size="10" fill="#7a7284">${v ? '⭐' + v : ''}</text><text x="${x + bw / 2}" y="${y0 + 14}" text-anchor="middle" font-size="10" fill="#7a7284">${HF[i]}</text>`; });
    const P = s.d.map((v, i) => v == null ? null : [x0 + i * gap + gap / 2, yD(v)]);
    const pts = P.filter(Boolean);
    if (pts.length > 1) g += `<polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${renk}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    P.forEach((p, i) => { if (p) g += `<circle cx="${p[0]}" cy="${p[1].toFixed(1)}" r="4.5" fill="#fff" stroke="${renk}" stroke-width="2.5"/><text x="${p[0]}" y="${(p[1] - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="${renk}">%${s.d[i]}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="yrG">${g}</svg>`;
  }
  const ilkSon = a => { const L = a.filter(v => v != null); return L.length ? [L[0], L[L.length - 1]] : [null, null]; };

  // ------------------------------------------------ ekran
  let sekme = 'yorum';
  async function ekran(ilk) {
    if (ilk) sekme = ilk;
    openModal(`<div class="head"><h2>💬 Yorumlar ve 📈 Gelişim</h2></div>
      <div class="yrTab"><button data-s="yorum" class="${sekme === 'yorum' ? 'on' : ''}">💬 Yorumlar</button><button data-s="gelisim" class="${sekme === 'gelisim' ? 'on' : ''}">📈 Kim nasıl gelişiyor?</button></div>
      <div id="yrIc" class="yrIc"><p class="muted" style="text-align:center">Yükleniyor…</p></div>
      <button class="btn ghost" onclick="closeModal()">Kapat</button>`);
    $('sheet').querySelectorAll('.yrTab button').forEach(b => b.onclick = () => { sndTap && sndTap(); sekme = b.dataset.s; ekran(); });
    try { sekme === 'yorum' ? await yorumIc() : await gelisimIc(); }
    catch (e) { const ic = $('yrIc'); if (ic) ic.innerHTML = `<p class="muted" style="text-align:center">Şu an yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.</p>`; }
  }

  async function yorumIc() {
    const j = await api('/api/sosyal?o=yorum'), ic = $('yrIc'); if (!ic) return;
    if (!j.aktif) { ic.innerHTML = '<p class="muted" style="text-align:center">Yorumlar çok yakında burada! 🦁</p>'; return; }
    const ben = j.ben, bekliyor = ben && ben.durum === 'bekliyor';
    ic.innerHTML = `${j.n ? `<div class="yrOrt"><b>${String(j.ort).replace('.', ',')}</b> <span>${yildizlar(Math.round(j.ort))}</span><small>${j.n} yorum</small></div>` : ''}
      ${bekliyor ? '<div class="yrBek">⏳ Yorumun alındı. Kontrol edildikten sonra burada görünecek, teşekkürler!</div>' : '<button class="btn" id="yrYaz">✍️ Sen de yorum yaz</button>'}
      ${j.list.length ? j.list.map(x => `<div class="yrK${x.me ? ' me' : ''}"><div class="yrUst"><b>${esc(x.u)}</b><span>${yildizlar(x.y)}</span></div><p>${esc(x.m)}</p><small>${zaman(x.t)}</small></div>`).join('')
        : '<p class="muted" style="text-align:center">Henüz yorum yok. İlk yorumu sen yaz! ✨</p>'}`;
    const b = $('yrYaz'); if (b) b.onclick = () => yazForm(0);
  }

  async function gelisimIc() {
    const j = await api('/api/sosyal?o=gelisim'), ic = $('yrIc'); if (!ic) return;
    const ben = benimHaftalar(), harf = 'ABCDEF';
    const ornek = (j.ornek || []).map((s, i) => { const [a, b] = ilkSon(s.d), [p, r] = ilkSon(s.x);
      return `<div class="yrK"><div class="yrUst"><b>🧭 Kaşif ${harf[i]}</b><span class="yrArt">${a != null && b != null && b > a ? `doğruluk %${a} → %${b}` : `puan ${p} → ${r}`}</span></div>${grafik(s, ['#3d8bff', '#22a861', '#8854d0', '#ee5253', '#ff9f43', '#01a3a4'][i])}<small>4 haftada ${s.g} gün çalıştı</small></div>`; }).join('');
    ic.innerHTML = `<p class="muted" style="margin:0 0 8px">Düzenli çalışan safari üyelerinin son 4 haftası. İsimler gizli. Sütunlar haftalık puanı, çizgi doğru cevap oranını gösterir.</p>
      ${ben.q ? `<div class="yrK me"><div class="yrUst"><b>🦁 Sen</b><span class="yrArt">son 4 hafta</span></div>${grafik(ben, '#ff7a00')}</div>` : '<div class="yrBek">Soru çözdükçe senin grafiğin de burada çıkacak! ✏️</div>'}
      ${j.n ? `<div class="yrK"><div class="yrUst"><b>👥 Safari ortalaması</b><span class="yrArt">${j.n} düzenli üye</span></div>${grafik(j.topluluk, '#7a7284')}</div>` : ''}
      ${ornek ? `<h3 class="yrH">🌟 İyi ilerleyenler</h3>${ornek}<div class="yrBek">💡 Onların sırrı: neredeyse her gün biraz çalışmak. Sen de yapabilirsin!</div>`
        : '<div class="yrBek">Yeterli kişi biriktiğinde iyi ilerleyenlerin grafikleri burada görünecek. 🌱</div>'}`;
  }

  // ------------------------------------------------ yorum yazma
  function yazForm(y0) {
    const A = auth();
    if (!A) {
      openModal(`<div class="head"><div class="big">💬</div><h2>Yorum yazmak için hesap aç</h2><p>Yorumların güvenli olması için yalnızca üyeler yazabiliyor. Hesap açmak ücretsiz ve ilerlemen de kaybolmaz.</p></div>
        <button class="btn" id="yrHesap">🔐 Hesap aç / giriş yap</button><button class="btn ghost" onclick="closeModal()">Sonra</button>`);
      $('yrHesap').onclick = () => { closeModal(); const b = $('btnAcc'); b && b.click(); };
      return;
    }
    let y = y0 || 0;
    openModal(`<div class="head"><div class="big">✍️</div><h2>${T('Math Safarix')}'i nasıl buldun?</h2></div>
      <div class="yrYil">${[1, 2, 3, 4, 5].map(i => `<button data-y="${i}">⭐</button>`).join('')}</div>
      <textarea id="yrM" class="yrM" rows="4" maxlength="300" placeholder="En çok neyi sevdin? Neyi daha iyi yapabiliriz?"></textarea>
      <p class="muted" style="font-size:13px;margin:4px 0">🔒 Adını, telefonunu, okulunu ya da adresini yazma. Yorumun kontrol edildikten sonra takma adınla görünür.</p>
      <p id="yrHata" class="yrHata"></p>
      <button class="btn green" id="yrGonder">📨 Gönder</button><button class="btn ghost" onclick="closeModal()">Vazgeç</button>`);
    const boya = () => $('sheet').querySelectorAll('.yrYil button').forEach(b => b.classList.toggle('on', +b.dataset.y <= y));
    $('sheet').querySelectorAll('.yrYil button').forEach(b => b.onclick = () => { sndTap && sndTap(); y = +b.dataset.y; boya(); });
    boya();
    $('yrGonder').onclick = async () => {
      const m = $('yrM').value.trim(), h = $('yrHata');
      if (!y) { h.textContent = 'Önce yıldızlardan birini seç ⭐'; return; }
      if (m.length < 3) { h.textContent = 'Birkaç kelime yazar mısın? 🙂'; return; }
      const b = $('yrGonder'); b.disabled = true;
      try {
        await api('/api/sosyal', { k: 'yorum', y, m });
        const s = st(); s.yazdi = Date.now(); save();
        sndWin && sndWin(); confetti && confetti(['💬', '⭐', '💛']);
        openModal(`<div class="head"><div class="big">💛</div><h2>Teşekkürler!</h2><p>Yorumun bize ulaştı. Kontrol edildikten sonra yorumlar bölümünde görünecek.</p></div>
          <button class="btn" onclick="closeModal()">Harika!</button>`);
      } catch (e) { b.disabled = false; h.textContent = e.message; }
    };
  }

  // ------------------------------------------------ makul zamanda yorum isteme
  const aktifGun = () => Object.values(S.hist || {}).filter(v => v && v.q > 0).length;
  function sorulabilir(now = Date.now()) {
    const s = st();
    if (s.kapali || s.yazdi || s.sor >= 3 || now - (s.son || 0) < 10 * GUN) return false;
    if ((S.xp || 0) < 300 || aktifGun() < 4) return false;
    // Günün çarkı bugün henüz açılmadıysa önce o çıksın; yorum isteği başka bir güne kalsın
    const ck = S.cark || {}, d = new Date(), bugun = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (window.carkifelek && !(ck.gun === bugun && ck.acildi)) return false;
    return true;
  }
  function sor() {
    const s = st(); s.son = Date.now(); s.sor = (s.sor || 0) + 1; save();
    openModal(`<div class="head"><div class="big">🦁💬</div><h2>Harika bir tur oldu!</h2><p>${T('Math Safarix')}'i nasıl buluyorsun? Yıldızına dokun.</p></div>
      <div class="yrYil">${[1, 2, 3, 4, 5].map(i => `<button data-y="${i}">⭐</button>`).join('')}</div>
      <button class="btn ghost" id="yrSonra">Şimdi değil</button>
      <button class="tvAsla" id="yrAsla">Bir daha sorma</button>`);
    $('sheet').querySelectorAll('.yrYil button').forEach(b => b.onclick = () => { sndTap && sndTap(); yazForm(+b.dataset.y); });
    $('yrSonra').onclick = () => closeModal();
    $('yrAsla').onclick = () => { s.kapali = 1; save(); closeModal(); floatText && floatText('Tamam, bir daha sormayacağız 👍'); };
  }
  let iyiTur = false;
  const _finish = finish;
  finish = function () {
    const q = Q; const r = _finish.apply(this, arguments);
    try { const n = q && (q.mode === 'speed' ? q.n : q.total); if (n >= 5 && q.correct / n >= .7) iyiTur = true; } catch (e) {}
    return r;
  };
  function dene() {
    if (!iyiTur) return; iyiTur = false;
    let n = 0; const t = setInterval(() => {
      if (++n > 8) return clearInterval(t);
      if (!$('modal').classList.contains('hidden') || (typeof Q !== 'undefined' && Q) || !view.querySelector('.hello')) return;
      clearInterval(t); if (sorulabilir()) sor();
    }, 1500);
  }

  // ------------------------------------------------ ana sayfa düğmesi
  function dugme() {
    const h = view.querySelector('.hello'); if (!h || view.querySelector('.yrBtn')) return;
    if (window.seviye && window.seviye() < 2) return;
    const b = document.createElement('button'); b.className = 'yrBtn';
    b.innerHTML = '💬 <b>Yorumlar</b> · 📈 <b>Kim nasıl gelişiyor?</b>';
    b.onclick = () => { sndTap && sndTap(); ekran('yorum'); };
    const ref = view.querySelector('.ckBtn') || view.querySelector('.svSerit') || h; ref.after(b);
  }
  const _home = home;
  home = function () { const r = _home.apply(this, arguments); try { dugme(); setTimeout(dene, 3000); } catch (e) { console.warn('yorum', e); } return r; };
  if (view.querySelector('.hello')) { try { dugme(); } catch (e) {} }
  window.yorumlar = ekran; window.__yorum = { sorulabilir, sor, yazForm, benimHaftalar };

  const css = document.createElement('style');
  css.textContent = `
  .yrTab{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 10px}
  .yrTab button{border:2px solid var(--line);background:#fff;border-radius:14px;padding:9px 4px;font:inherit;font-weight:800;font-size:14px;cursor:pointer}
  .yrTab button.on{border-color:var(--pri);background:#fff4e8}
  .yrIc{max-height:56vh;overflow-y:auto;margin-bottom:6px}
  .yrOrt{display:flex;align-items:center;gap:8px;justify-content:center;margin:2px 0 8px}.yrOrt b{font-size:30px}.yrOrt small{color:#7a7284}
  .yrK{border:2px solid var(--line);border-radius:16px;padding:10px 12px;margin:8px 0;background:#fff}
  .yrK.me{border-color:#ffb066;background:#fff8f0}
  .yrK p{margin:6px 0 2px;line-height:1.4;white-space:pre-wrap;word-break:break-word}.yrK small{color:#8a8494;font-size:12px}
  .yrUst{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:15px}.yrUst span{font-size:13px}
  .yrArt{color:#22a861;font-weight:800}
  .yrG{width:100%;display:block;margin-top:4px}
  .yrH{font-size:17px;margin:14px 0 2px}
  .yrBek{background:#f4f0ff;border-radius:14px;padding:10px 12px;margin:8px 0;font-size:14px;font-weight:700;color:#5a4a8a}
  .yrYil{display:flex;justify-content:center;gap:6px;margin:6px 0 10px}
  .yrYil button{font-size:34px;background:none;border:0;cursor:pointer;filter:grayscale(1);opacity:.4;transition:transform .15s}
  .yrYil button.on,.yrYil button:hover{filter:none;opacity:1;transform:scale(1.12)}
  .yrM{width:100%;box-sizing:border-box;border:2px solid var(--line);border-radius:14px;padding:10px;font:inherit;font-size:16px;line-height:1.4;resize:vertical}
  .yrHata{color:var(--bad);font-weight:800;min-height:1em;margin:4px 0;text-align:center}
  .yrBtn{display:block;width:100%;margin:8px 0;padding:11px 14px;border:2px solid var(--line);border-radius:18px;font:inherit;font-size:15px;cursor:pointer;background:#fff;text-align:left}
  .tvAsla{display:block;margin:8px auto 0;background:none;border:0;color:#8a8494;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer}`;
  document.head.appendChild(css);
})();
