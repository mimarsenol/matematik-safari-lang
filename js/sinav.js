'use strict';
/* =========================================================
   Sınav Haftası — 1. dönem 2. sınava hazırlık paketi (bütün derslerde aynı ekranlar; col.js'ten sonra, yol.js'ten önce yüklenir)
   Dört adım: 1 Durum tespit testi → 2 Eksik konuları tamamlama turu → 3 Deneme sınavı → 4 Hatırlatma notları.
   - Kapsam ve sorular ayrı dosyadadır ve yalnız paket açılınca yüklenir: matematikte sinavmat.js, öteki derslerde sinavek.js.
   - Paket SURE gün ana ekranda durur (PAKET.basla günü dâhil). Süre dolunca kendiliğinden arşive geçer: ana ekrandan kalkar, "Daha fazla"dan açılır.
     Yeni sınav dönemi için yalnız PAKET ve kapsam dosyaları güncellenir; eski sonuçlar kendi paket adıyla saklı kalır.
   - Testlerde tek hak vardır, doğru-yanlış test bitince görünür; cevaplar bitene kadar değiştirilebilir. Yarım test kaldığı yerden sürer.
   - Kayıt: S.sinav[paket][sınıf] = { a: açık test, d: durum sonucu, tm: tamamlanan konular, dn: [deneme sonuçları], nt: okunan notlar, g: görülen soru izleri }.
   ========================================================= */

// ---------------------------------------------------------------- saf kurallar (tests/sinav.test.js)
(function (kok) {
  const PAKET = { id: '2026-1-2', ad: '1. dönem 2. sınav', basla: '2026-12-27', SURE: 15 };
  const gunNo = d => { const [y, a, g] = d.split('-').map(Number); return Math.round(Date.UTC(y, a - 1, g) / 864e5); };
  // Son gün dâhil kaç gün kaldı; 0 = arşivde. Başlangıçtan önce yayınlanırsa da görünür.
  const kalan = (bugun, p = PAKET) => Math.min(p.SURE, Math.max(0, gunNo(p.basla) + p.SURE - gunNo(bugun)));
  const karistir = (L, r) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Durum testi: her konudan en az bir soru; konunun kazanımları sırayla sorulur. → [{ k, p }]
  function durumPlan(K, n, r = Math.random) {
    const L = K.map(() => []), yer = K.map(k => karistir(k.p.map((_, i) => i), r));
    n = Math.max(n, K.length);
    // Kazanımı çok olan konu fazladan soruyu önce alır
    const sira = karistir(K.map((_, i) => i), r).sort((a, b) => K[b].p.length - K[a].p.length);
    for (let t = 0; t < n; t++) { const i = t < K.length ? t : sira[(t - K.length) % K.length]; L[i].push({ k: i, p: yer[i][L[i].length % yer[i].length] }); }
    return L.flat();
  }
  // Deneme: senaryo verilirse resmî tablodaki soru sayıları; verilmezse sınavda çok sorulan konular öne alınarak n soru
  function denemePlan(K, senaryo, n, r = Math.random) {
    if (senaryo != null) return K.flatMap((k, i) => k.p.flatMap((p, j) => Array.from({ length: p.s ? p.s[senaryo] || 0 : 0 }, () => ({ k: i, p: j }))));
    const top = k => k.p.reduce((a, p) => a + (p.s ? p.s.reduce((x, y) => x + y, 0) : 1), 0), A = K.map((k, i) => ({ i, w: top(k), c: 0 })), L = [];
    while (L.length < n) {   // en çok hakkı kalan konu (eşitlikte rastgele)
      const x = karistir(A, r).sort((a, b) => b.w / (b.c + 1) - a.w / (a.c + 1))[0], P = K[x.i].p; x.c++;
      const W = P.flatMap((p, j) => Array(p.s ? p.s.reduce((a, b) => a + b, 0) : 1).fill(j)); L.push({ k: x.i, p: W[Math.floor(r() * W.length)] });
    }
    return L.sort((a, b) => a.k - b.k);
  }
  const senaryoSay = K => Math.max(0, ...K.flatMap(k => k.p.map(p => (p.s || []).length)));
  function sonuc(sorular, dogru) {   // dogru: her soru için true / false / null (boş)
    const k = {}; sorular.forEach((s, i) => { const x = k[s.id] || (k[s.id] = [0, 0]); x[1]++; if (dogru[i]) x[0]++; });
    const c = dogru.filter(Boolean).length; return { c, n: sorular.length, puan: Math.round(100 * c / sorular.length), k };
  }
  kok.SinavKural = { PAKET, kalan, durumPlan, denemePlan, senaryoSay, sonuc, GEC: 3, TUR: 4 };
})(typeof window !== 'undefined' ? window : self);

(function () {
  if (typeof window === 'undefined' || typeof TOPICS === 'undefined') return;
  if (typeof LANG !== 'undefined' && LANG !== 'tr') return;
  if (window.DERS && DERS.sinavYok) return;   // resmî sınav kapsamı olmayan ders (Almanca): paket hiç görünmez
  const C = window.SinavKural, PK = C.PAKET, SRC = document.currentScript ? document.currentScript.src : '/sinav.js';
  const DERSI = window.DERS ? DERS.id : 'mat', DERSAD = window.DERS ? DERS.ad : 'Matematik', SINIFLAR = window.DERS && DERS.siniflar || [1, 2, 3, 4, 5, 6, 7, 8];
  const bitisGunu = () => { const d = new Date(PK.basla + 'T12:00:00'); d.setDate(d.getDate() + PK.SURE - 1); return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
  const kalan = () => C.kalan(window.sinavBugun || today());
  const kayit = G => { const a = S.sinav && typeof S.sinav === 'object' ? S.sinav : (S.sinav = {}), p = a[PK.id] || (a[PK.id] = {}); const k = p[G] || (p[G] = {}); if (!k.tm) k.tm = {}; if (!Array.isArray(k.dn)) k.dn = []; if (!Array.isArray(k.g)) k.g = []; return k; };
  const kaydetDogrula = () => { try { const s = JSON.stringify(S); localStorage.setItem(KEY, s); return localStorage.getItem(KEY) === s; } catch (e) { return false; } };
  const duz = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const ses = () => window.soruOku && soruOku.var(), sus = () => { try { window.soruOku && soruOku.sus(); } catch (e) {} };
  const ADIM = [['🦉', 'Durum tespit testi', 'Neyi biliyorsun, neye bakmalısın?'], ['🐝', 'Eksik konuları tamamla', 'Kısa not, sonra 4 soru'], ['🦁', 'Deneme sınavı', 'Gerçek sınav gibi, 100 puan üzerinden'], ['🐘', 'Hatırlatma notları', 'Fil unutmaz! Sınavdan önce oku']];

  const css = document.createElement('style');
  css.textContent = `
  .snvv{max-width:760px;margin:0 auto}
  .snvU{background:linear-gradient(180deg,#fff,#fff6e6);border:3px solid #f0c48e;border-radius:24px;padding:12px}
  .snvU h2{margin:0;font-size:23px;line-height:1.2}
  .snvK0{display:flex;gap:10px;align-items:center}.snvK0 .kocA{width:66px;flex:none;font-size:48px;line-height:1.1;text-align:center}.snvK0 p{margin:3px 0 0;font-size:16px;line-height:1.35}
  .snvG{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px;margin:10px 0 0}
  .snvG button{min-height:46px;border-radius:14px;border:3px solid var(--line);background:#fff;font:inherit;font-size:19px;font-weight:900;padding:0;cursor:pointer}
  .snvG button.on{border-color:#d4600f;background:#ff8a3d;color:#2b1a08}
  .snvA{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
  .snvA button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;min-height:128px;border:0;border-radius:22px;padding:10px 8px;font:inherit;color:#2d2a32;cursor:pointer;text-align:center;background:var(--z);box-shadow:0 5px 0 var(--g)}
  .snvA button:active{transform:translateY(3px);box-shadow:0 2px 0 var(--g)}
  .snvA i{font-style:normal;font-size:42px;line-height:1.1}.snvA b{font-size:18px;line-height:1.15}.snvA span{font-size:14.5px;line-height:1.25}
  .snvA em{position:absolute;left:8px;top:8px;width:28px;height:28px;border-radius:50%;background:#fff;font-style:normal;font-weight:900;display:grid;place-items:center;font-size:16px}
  .snvA .ok em{background:#2f9e55;color:#fff}.snvA .sira{outline:4px solid #ff7a1f;outline-offset:1px}
  .snvv button:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .snvL{display:grid;gap:7px;margin:8px 0}
  .snvL>*{display:flex;align-items:center;gap:9px;width:100%;background:#fff8ea;border:2px solid #f2e2c6;border-radius:14px;padding:8px 10px;font:inherit;font-size:16px;font-weight:700;text-align:left;color:inherit;min-height:48px;box-sizing:border-box}
  .snvL button{cursor:pointer;box-shadow:0 3px 0 #ead4ae}.snvL .y{font-size:24px;flex:none}.snvL small{display:block;font-weight:600;font-size:13.5px}.snvL>*>b:last-child{margin-left:auto;white-space:nowrap}
  .snvL .iyi{background:#e9f8ec;border-color:#a9d9b5}.snvL .zay{background:#fff0e6;border-color:#f0b48c}
  .snvN{background:#fff;border-radius:18px;border-left:7px solid #ffb15c;padding:10px 12px;margin:8px 0;font-size:17px;line-height:1.45}.snvN>b:first-child{display:block;font-size:18px;margin-bottom:3px}
  .snvO{display:block;background:#f6f1e7;border-radius:12px;padding:7px 10px;margin:6px 0 0;font-size:16px}
  .snvK{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:6px;margin-top:6px}.snvK button{min-height:48px;border:2px solid var(--line);background:#fff;border-radius:12px;font:inherit;font-weight:800;font-size:16px;padding:5px 8px;text-align:left;cursor:pointer;color:inherit;overflow-wrap:anywhere}.snvK small{display:block;font-weight:600}
  .snvTab{overflow-x:auto}.snvTab table{border-collapse:collapse;margin:0 auto;font-size:16px}.snvTab th,.snvTab td{border:2px solid #b9b2a5;padding:5px 9px;text-align:center}.snvTab th{background:#fff0d2}
  .snvv .qtext b{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
  .snvv .choice.sec{border-color:#1f6fe0;background:#e6f0ff}
  .snvv .choices.uz{grid-template-columns:1fr}.snvv .choices.uz .choice{font-size:18px;line-height:1.3;padding:9px 12px;font-weight:700}
  .snvv .choice{overflow-wrap:anywhere;min-width:0}.snvv .choice svg{max-width:100%;height:auto}.snvv .vis svg{max-width:100%;height:auto}
  .snvD{display:flex;gap:8px;margin-top:12px}.snvD .btn{margin:0;flex:1;min-width:0;min-height:50px}.snvD .ger{flex:0 0 auto;width:auto;padding-left:16px;padding-right:16px}
  .snvY{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}.snvY button{min-height:46px;border-radius:14px;border:2px solid var(--line);background:#fff;font:inherit;font-size:16px;font-weight:800;padding:6px 14px;cursor:pointer}
  .snvS{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:7px;margin:8px 0}.snvS button{min-height:52px;border-radius:14px;border:3px solid var(--line);background:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer;padding:4px}.snvS button.on{border-color:#d98a1f;background:#fff0d2}
  .snvP{font-size:54px;font-weight:900;line-height:1;margin:6px 0}
  .snvB{font-size:14px;margin:8px 2px 0;line-height:1.4}
  #snvX{min-width:44px;min-height:44px}
  @media (max-width:359px){.snvA button{min-height:112px;padding:8px 5px}.snvA b{font-size:16px}.snvA span{font-size:13px}}
  @media (orientation:landscape) and (max-height:560px){.snvA{grid-template-columns:repeat(4,1fr)}.snvA button{min-height:104px}.snvA i{font-size:32px}.snvA b{font-size:15px}.snvA span{font-size:12.5px}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- kapsam dosyası
  let yuk = null;
  const yukle = () => window.SINAV_KAPSAM ? Promise.resolve() : yuk || (yuk = new Promise((ok, no) => { const s = document.createElement('script'); s.src = SRC.replace(/sinav\.js/, (DERSI === 'mat' ? 'sinavmat' : 'sinavek') + '.js'); s.onload = () => window.SINAV_KAPSAM ? ok() : no(); s.onerror = no; document.head.appendChild(s); }).catch(e => { yuk = null; throw e || new Error('kapsam'); }));
  const KON = {}; const konular = G => KON[G] || (KON[G] = SINAV_KAPSAM.konular(G));
  const cok = L => L.length > 1;

  // ---------------------------------------------------------------- soru seçme: görülmemiş soru öncelikli
  const iz = q => { const m = duz(q.q) + '|' + (q.vis || '') + '|' + duz(q.choices ? q.choices.find(c => c.ok).h : q.at || q.ans); let h = 5381; for (let i = 0; i < m.length; i++) h = (h * 33 ^ m.charCodeAt(i)) >>> 0; return h.toString(36); };
  const temiz = q => { const o = {}; ['q', 'sub', 'vis', 'ans', 'at', 'simp', 'choices', 'long', 'exp'].forEach(k => { if (q[k] !== undefined && q[k] !== '') o[k] = q[k]; }); o.q = o.q.replace(/ data-oto/g, ''); return JSON.parse(JSON.stringify(o)); };
  const gecerli = (q, G) => q && q.q && (q.choices ? q.choices.length > 1 && q.choices.filter(c => c.ok).length === 1 : (Number.isFinite(q.ans) || q.simp) && !(G < 6 && q.ans < 0));
  function uret(G, p, bu) {   // bu: bu testte kullanılanların izleri
    const g = kayit(G).g; let yedek = null, son = null;
    for (let i = 0; i < 70; i++) {
      let q; try { q = p.gen(); } catch (e) { continue; } if (!gecerli(q, G)) continue;
      const z = iz(q); son = son || q; if (bu.has(z)) continue;
      if (g.includes(z)) { const s = g.indexOf(z); if (!yedek || s < yedek[1]) yedek = [q, s, z]; continue; }   // en eski görüleni yedekle
      bu.add(z); return temiz(q);
    }
    if (yedek) { bu.add(yedek[2]); return temiz(yedek[0]); }
    return son && temiz(son);
  }
  function kur(G, tip, plan) {
    const K = konular(G), bu = new Set(), s = plan.map(x => ({ id: K[x.k].id, q: uret(G, K[x.k].p[x.p], bu) })).filter(x => x.q);
    const k = kayit(G); k.g = k.g.concat([...bu]).slice(-160);
    return s.length === plan.length && s.length ? { tip, d: today(), s, c: s.map(() => null), n: 0 } : null;
  }
  const acik = G => { const a = kayit(G).a; return a && Array.isArray(a.s) && a.s.length && Array.isArray(a.c) && a.c.length === a.s.length && a.s.every(x => x.q && x.q.q) ? a : null; };

  // ---------------------------------------------------------------- ana paket ekranı
  let sG = 0, E = null, saat = 0;
  const durul = () => { E = null; clearInterval(saat); saat = 0; sus(); };
  const kocA = () => window.KOC_SVG || '🦁';
  const eksikler = G => { const k = kayit(G); return k.d ? konular(G).filter(x => { const y = k.d.k[x.id]; return !y || y[0] < y[1]; }) : []; };
  const adimHal = G => {
    const k = kayit(G), K = konular(G), ek = eksikler(G), kl = ek.filter(x => !k.tm[x.id]).length, iyi = Math.max(-1, ...k.dn.map(x => x.p)), a = acik(G);
    return [
      { ok: !!k.d, y: a && a.tip === 'durum' ? `Kaldığın yer: ${a.n + 1}. soru` : k.d ? `${k.d.c}/${k.d.n} doğru` : '' },
      { ok: !!k.d && !kl, y: !k.d ? '' : !ek.length ? 'Eksik konun yok!' : kl ? `${ek.length} konunun ${ek.length - kl} tanesi tamam` : `${ek.length} konu tamamlandı` },
      { ok: iyi >= 0, y: a && a.tip === 'deneme' ? `Kaldığın yer: ${a.n + 1}. soru` : iyi >= 0 ? `En iyi puanın: ${iyi}` : '' },
      { ok: !!k.nt && K.every(x => k.nt[x.id]), y: k.nt && Object.keys(k.nt).length ? `${K.filter(x => k.nt[x.id]).length}/${K.length} konu okundu` : '' }];
  };
  const SOZ = (H, s) => [`Önce neyi bildiğine bakalım. Yanlış yapmak serbest; bu test sana yol gösterir.`, `Güzel, artık nereye çalışacağımızı biliyoruz. Eksik konuları tek tek kapatalım.`, `Eksikler kapandı! Şimdi gerçek sınav gibi bir deneme yapalım.`, `Denemeyi de bitirdin. Sınavdan önce notlara göz at, erken uyu.`, `Dört adımın hepsi tamam. Hazırsın! İstersen yeni bir deneme çöz.`][s];
  function ekran(G, focus) {
    durul(); stopTimer(); Q = null; closeModal();
    G = G || sG || +S.grade || 0; if (!SINIFLAR.includes(G)) G = 0; sG = G; if (G) S.sinavG = G;
    if (!window.SINAV_KAPSAM) {
      view.innerHTML = '<div class="snvv"><div class="snvU" style="text-align:center"><h2>📝 Sınav Haftası</h2><p>Hazırlanıyor…</p></div></div>';
      return yukle().then(() => { if (view.querySelector('.snvv')) sinavHaftasi(); }, () => { if (!view.querySelector('.snvv')) return; home(); window.bildir && bildir('Sınav paketi yüklenemedi. İnternetini kontrol edip yeniden dene.', { emoji: '📝' }); });
    }
    const kl = kalan(), H = G ? adimHal(G) : null, sira = H ? H.findIndex(x => !x.ok) : -1, R4 = [['#d9e8ff', '#a9c0e6'], ['#fff0a8', '#dcc65e'], ['#ffd9c2', '#e3aa86'], ['#d3f0dc', '#9acbaa']];
    view.innerHTML = `<div class="snvv"><div class="snvU"><h2>📝 ${kl ? 'Sınav Haftası' : 'Arşiv: Sınav hazırlığı'}</h2>
        <p style="margin:2px 0 6px;font-size:15px"><b>${esc(DERSAD)}</b> · ${G && G < 4 ? 'dönem sonu tekrarı' : PK.ad}${kl ? ` · ${kl} gün açık (${bitisGunu()} dahil)` : ''}</p>
        <div class="snvK0"><div class="kocA" aria-hidden="true">${kocA()}</div><p><b>Koç Bilge:</b> ${G ? SOZ(H, sira < 0 ? 4 : sira) : 'Sınıfını seç, sınavda çıkacak konulara birlikte hazırlanalım.'}</p></div>
        <div class="snvG" role="group" aria-label="Sınıf seç">${SINIFLAR.map(n => `<button data-g="${n}" class="${n === G ? 'on' : ''}" aria-pressed="${n === G}" aria-label="${n}. sınıf">${n}</button>`).join('')}</div></div>
      ${G ? `<div class="snvA">${ADIM.map((a, i) => `<button data-a="${i}" class="${H[i].ok ? 'ok' : ''} ${i === sira ? 'sira' : ''}" style="--z:${R4[i][0]};--g:${R4[i][1]}"><em aria-hidden="true">${H[i].ok ? '✓' : i + 1}</em><i aria-hidden="true">${a[0]}</i><b>${a[1]}</b><span>${H[i].y || a[2]}</span></button>`).join('')}</div>
      <details class="card"><summary style="cursor:pointer;min-height:44px;font-weight:800">📋 Sınav kapsamı: ${konular(G).length} konu</summary><div class="snvL">${konular(G).map(k => `<div><span class="y" aria-hidden="true">${k.e}</span><span>${esc(k.ad)}${k.alt ? `<small>${esc(k.alt)}</small>` : ''}${k.kod.length ? `<small>${DERSI === 'ing' ? 'Beceri' : 'Kazanım'}: ${k.kod.join(', ')}</small>` : ''}</span></div>`).join('')}</div>
        <p class="snvB">${kaynak(G)}</p></details>` : ''}
      <button class="btn ghost" id="snvH">🏠 Ana ekrana dön</button></div>`;
    view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sndTap(); ekran(+b.dataset.g, 1); });
    view.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { sndTap(); [durumGiris, eksikEkran, denemeGiris, notEkran][+b.dataset.a](G); });
    $('snvH').onclick = home; if (focus) { const y = view.querySelector('.snvG .on'); y && y.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  const kaynak = G => DERSI === 'ing' && G === 1 ? '1. sınıfta İngilizce sınavı ve resmî İngilizce programı yoktur. Bu paket ilk üç ünitenin tekrarıdır.' : G < 4 ? `${G}. sınıfta yazılı sınav yoktur. Bu paket, yıllık planda aralık sonuna kadar işlenen konuların tekrarıdır.`
    : G === 4 ? '4. sınıfta sınav konularını okul belirler. Bu paket yıllık plana göre aralık sonuna kadar işlenen konuları kapsar; öğretmeninin verdiği listeyle karşılaştır.'
      : DERSI === 'tur' && G === 7 ? '7. sınıf Türkçe 2. sınavı bütün Türkiye’de 5 Ocak 2027’de yapılır: 7 açık uçlu soru, 40 dakika. Kapsam MEB’in ortak sınav kılavuzundan alındı.'
        : 'Kapsam, MEB’in 2026-2027 1. dönem 2. yazılı konu soru dağılım tablosundan alındı. Okulunun hangi senaryoyu seçtiğini öğretmenine sorabilirsin.';
  const baslik = (e, ad, G) => `<div class="qtop"><button class="chip" id="snvX" style="font-size:20px" aria-label="Geri">◀</button><h2 style="margin:0;font-size:21px;flex:1;text-align:center;line-height:1.2">${e} ${ad}</h2><div class="chip">${G}. sınıf</div></div>`;
  const yarimSor = (G, tip, devam, yeni) => { const a = acik(G); if (a && a.tip === tip) return devam(); if (a && a.c.some(x => x != null)) return onayla(`Yarım kalan ${a.tip === 'durum' ? 'durum testin' : 'denemen'} silinsin mi? İstersen önce onu bitirebilirsin.`, { emoji: '📝', baslik: 'Yarım testin var', evet: 'Yenisini aç', hayir: 'Vazgeç' }).then(e => e && yeni()); yeni(); };
  const olmadi = () => window.bildir && bildir('Sorular hazırlanamadı. Lütfen yeniden dene.', { emoji: '📝' });

  // ---------------------------------------------------------------- 1) durum testi ve 3) deneme girişleri
  const DN = G => G <= 2 ? 10 : 12;
  function durumGiris(G) {
    const k = kayit(G), a = acik(G);
    if (k.d && !(a && a.tip === 'durum')) return durumSonuc(G);
    yarimSor(G, 'durum', () => test(G), () => durumAc(G));
  }
  function durumAc(G) { const k = kayit(G), a = kur(G, 'durum', C.durumPlan(konular(G), DN(G))); if (!a) return olmadi(); k.a = a; save(); test(G); }
  let sen = null, sureli = false;
  function denemeGiris(G) {
    durul(); const a = acik(G); if (a && a.tip === 'deneme') return test(G);
    const K = konular(G), n = C.senaryoSay(K), tek = n === 1, dn = kayit(G).dn; if (tek) sen = 0; else if (sen != null && sen >= n) sen = null;
    const say = sen == null ? 10 : C.denemePlan(K, sen).length;
    view.innerHTML = `<div class="snvv">${baslik('🦁', 'Deneme sınavı', G)}<div class="card"><p style="margin:0 0 6px"><b>${say} soru · 100 puan.</b> Cevaplarını bitirene kadar değiştirebilirsin; sonuçları sonunda görürsün.</p>
        ${n > 1 ? `<p style="margin:8px 0 2px"><b>Hangi sınav düzeni?</b> MEB’in senaryolarından okulunun seçtiğini biliyorsan işaretle.</p><div class="snvS" role="group" aria-label="Senaryo seç"><button data-s="" class="${sen == null ? 'on' : ''}" aria-pressed="${sen == null}">Karışık</button>${Array.from({ length: n }, (_, i) => `<button data-s="${i}" class="${sen === i ? 'on' : ''}" aria-pressed="${sen === i}">${i + 1}. senaryo</button>`).join('')}</div>` : tek ? '<p style="margin:8px 0">Soru sayısı ve kazanımlar, 5 Ocak’taki ortak sınavın düzeniyle aynı.</p>' : ''}
        ${G >= 4 ? `<label style="display:flex;gap:10px;align-items:center;min-height:48px;font-weight:700"><input type="checkbox" id="snvSu" ${sureli ? 'checked' : ''} style="width:26px;height:26px"> ⏱️ 40 dakika süre tut</label>` : ''}
        <button class="btn" id="snvB">▶ Denemeyi başlat</button>${G >= 4 ? `<p class="snvB">✍️ Gerçek sınavda sorular açık uçludur: ${DERSI === 'mat' ? 'çözümünü yanındaki deftere de yaz. Öğretmenin işlem basamaklarına da puan verir.' : 'cevabını yanındaki deftere kendi cümlelerinle de yaz.'}</p>` : ''}</div>
      ${dn.length ? `<div class="card"><h3 style="margin:0 0 4px">Önceki denemelerin</h3><div class="snvL">${dn.slice(0, 5).map(x => `<div><span class="y" aria-hidden="true">${x.p >= 85 ? '🏅' : x.p >= 60 ? '🌟' : '🌱'}</span><span>${String(x.d).split('-').reverse().join('.')}<small>${x.s == null ? 'Karışık' : tek ? 'Ortak sınav düzeni' : x.s + 1 + '. senaryo'} · ${x.c}/${x.n} doğru</small></span><b>${x.p} puan</b></div>`).join('')}</div></div>` : ''}</div>`;
    $('snvX').onclick = () => ekran(G);
    view.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sndTap(); if ($('snvSu')) sureli = $('snvSu').checked; sen = b.dataset.s === '' ? null : +b.dataset.s; denemeGiris(G); });
    $('snvB').onclick = () => { sndTap(); sureli = !!($('snvSu') && $('snvSu').checked); yarimSor(G, 'deneme', () => test(G), () => { const y = kur(G, 'deneme', C.denemePlan(K, sen, 10)); if (!y) return olmadi(); y.sen = sen; if (sureli) y.sn = 2400; kayit(G).a = y; save(); test(G); }); };
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- test ekranı (cevap bitene kadar değiştirilebilir, doğru-yanlış söylenmez)
  const TUS = ['7', '8', '9', '⌫', '4', '5', '6', '/', '1', '2', '3', DECSEP, '−', '0', 'OK'];
  const cevapHtml = (q, c, ok) => q.choices
    ? `<div class="choices ${q.choices.some(x => duz(x.h).length > 18 && !/<svg/.test(x.h)) ? 'uz' : ''}">${q.choices.map((x, k) => `<button class="choice ${c === k ? 'sec' : ''}" data-k="${k}"${ok ? '' : ` aria-pressed="${c === k}"`}>${x.h}</button>`).join('')}</div>`
    : `<div class="ansbox ${c ? '' : 'empty'}" id="snvC" aria-live="polite">${c ? showInput(c) : '?'}</div><div class="pad" id="snvPad">${TUS.map(k => `<button data-k="${k}" class="${k === 'OK' ? 'go' : k === '⌫' ? 'del' : '/,.−'.includes(k) ? 'op' : ''}"${k === '⌫' ? ' aria-label="Sil"' : ''}>${k === 'OK' ? (ok || 'Sonraki ▶') : k}</button>`).join('')}</div>`;
  const soruHtml = (q, ad) => `<div class="muted" style="font-size:14px">${ad}</div><div class="qtext ${q.long ? 'long' : ''}">${q.q}</div>${q.sub ? `<div class="muted" style="font-size:15px">${q.sub}</div>` : ''}${q.vis ? `<div class="vis">${q.vis}</div>` : ''}`;
  const yazdir = (g, k) => { if (k === '⌫') return g.slice(0, -1); if (k === '−') return g.startsWith('-') ? g.slice(1) : '-' + g; if (g.length < 10 && !('/,.'.includes(k) && /[/,.]/.test(g))) return g + k; return g; };
  const boyut = q => { if (q.choices) return; const ab = $('snvC'); ab.className = 'ansbox' + (E.g ? '' : ' empty'); ab.innerHTML = E.g ? showInput(E.g) : '?'; };
  const konuAd = (G, id) => { const k = konular(G).find(x => x.id === id); return k ? `${k.e} ${esc(k.ad)}` : ''; };
  const sureYaz = s => `⏱️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function test(G) {
    const a = acik(G); if (!a) return ekran(G);
    clearInterval(saat); saat = 0; Q = null; sus(); sG = G; S.sinavG = G; a.n = Math.min(Math.max(0, a.n | 0), a.s.length - 1);
    const n = a.n, N = a.s.length, q = a.s[n].q, son = n === N - 1; E = { tip: 'test', G, q, g: q.choices ? '' : a.c[n] || '' };
    view.innerHTML = `<div class="snvv"><div class="qtop"><button class="chip" id="snvX" style="font-size:20px" aria-label="Çık">✖</button><div class="bar"><i style="width:${(n + 1) / N * 100}%"></i></div><div class="chip">${n + 1}/${N}</div>${a.sn != null ? `<div class="chip" id="snvT">${sureYaz(a.sn)}</div>` : ''}</div>
      <div class="qcard">${soruHtml(q, a.tip === 'durum' ? `🦉 Durum testi · ${konuAd(G, a.s[n].id)}` : `🦁 Deneme · ${n + 1}. soru`)}${cevapHtml(q, a.c[n])}
        ${ses() ? '<div class="snvY"><button id="snvDi">🔊 Dinle</button></div>' : ''}
        <div class="snvD">${n ? '<button class="btn ghost ger" id="snvO" aria-label="Önceki soru">◀</button>' : ''}<button class="btn ${son ? 'green' : ''}" id="snvN"></button></div></div></div>`;
    const dugme = () => { const dolu = q.choices ? a.c[n] != null : !!E.g; $('snvN').textContent = son ? 'Testi bitir ✔' : dolu ? 'Sonraki ▶' : 'Bilmiyorum, geç ▶'; const o = view.querySelector('#snvPad .go'); if (o) $('snvN').style.visibility = dolu ? 'hidden' : ''; /* tuş takımındaki düğme yeter */ if (o && son) o.textContent = 'Bitir ✔'; };
    const git = y => { a.n = y; save(); test(G); }, ileri = () => son ? bitirSor(G) : git(n + 1);
    E.tus = k => { sndTap(); if (k === 'OK') return ileri(); E.g = yazdir(E.g, k); a.c[n] = E.g && E.g !== '-' ? E.g : null; boyut(q); dugme(); save(); };
    if (q.choices) view.querySelectorAll('.choice').forEach(b => b.onclick = () => { sndTap(); const k = +b.dataset.k; a.c[n] = a.c[n] === k ? null : k; view.querySelectorAll('.choice').forEach((x, i) => { x.classList.toggle('sec', a.c[n] === i); x.setAttribute('aria-pressed', a.c[n] === i); }); save(); dugme(); });
    else view.querySelectorAll('#snvPad button').forEach(b => b.onclick = () => E && E.tus(b.dataset.k));
    dugme(); E.ileri = () => $('snvN').click();
    $('snvN').onclick = () => { sndTap(); ileri(); }; if ($('snvO')) $('snvO').onclick = () => { sndTap(); git(n - 1); };
    $('snvX').onclick = () => cik(G); if ($('snvDi')) $('snvDi').onclick = () => soruOku.oku(q);
    if (a.sn != null) saat = setInterval(() => {
      if (!view.querySelector('#snvT')) return clearInterval(saat); if (document.hidden || !$('modal').classList.contains('hidden')) return;
      a.sn = Math.max(0, a.sn - 1); $('snvT').textContent = sureYaz(a.sn); if (a.sn % 10 === 0) save();
      if (!a.sn) { clearInterval(saat); delete a.sn; save(); onayla('40 dakika doldu. Sınavda kalem bırakma zamanı! İstersen kalan soruları süresiz tamamlayabilirsin.', { emoji: '⏰', baslik: 'Süre doldu', evet: 'Testi bitir', hayir: 'Devam et' }).then(e => e ? bitir(G) : test(G)); }
    }, 1000);
    window.scrollTo(0, 0);
  }
  function cik(G) {
    const a = acik(G); sus(); if (!a || a.c.every(x => x == null)) { if (a) { kayit(G).a = null; save(); } return ekran(G); }
    const pencere = hata => {
      openModal(`<div class="head"><div class="big">${hata ? '⚠️' : '🏕️'}</div><h2>${hata ? 'Kaydedilemedi' : 'Mola verelim mi?'}</h2><p>${hata ? 'Bu cihaz şu an kayıt yapamadı. Testte kalabilir ya da yeniden deneyebilirsin.' : 'Cevapların saklanır, sonra kaldığın sorudan sürdürürsün.'}</p></div><div class="row"><button class="btn ghost" id="snvD1">Devam et</button><button class="btn" id="snvD2">${hata ? 'Yeniden dene' : 'Kaydet ve çık'}</button></div>`);
      $('snvD1').onclick = closeModal; $('snvD2').onclick = () => { if (kaydetDogrula()) { closeModal(); ekran(G); } else pencere(true); };
    };
    pencere(false);
  }
  function bitirSor(G) {
    const a = acik(G), bos = a.c.filter(x => x == null).length; sus();
    if (!bos) return bitir(G);
    onayla(`${bos} soruyu boş bıraktın. Dönüp bakmak ister misin?`, { emoji: '📝', baslik: 'Testi bitirelim mi?', evet: 'Bitir', hayir: 'Boşlara dön' }).then(e => { if (e) return bitir(G); a.n = a.c.findIndex(x => x == null); save(); test(G); });
  }
  const dogruMu = (q, c) => c == null ? null : q.choices ? !!(q.choices[c] && q.choices[c].ok) : [true, 'almost'].includes(judge(q, c));   // sadeleşmemiş ama doğru kesir de doğru sayılır
  // Günlük hedef, puan, grafik ve hata defteri: Çöl Safarisi'yle aynı kural (doğru başına 5 puan)
  function isle(G, sorular, r) {
    const c = r.filter(Boolean).length, xp = c * 5; markDay(); S.xp = (S.xp || 0) + xp;
    S.hist = S.hist || {}; const h = S.hist[today()] || (S.hist[today()] = { x: 0, q: 0, c: 0 }); h.x += xp; h.q += r.length; h.c += c;
    const Y = sorular.map((s, i) => ({ s, ok: r[i] })).filter(x => !x.ok).map(({ s }) => { const k = konular(G).find(x => x.id === s.id); return { t: k ? k.ad : 'Sınav', e: k ? k.e : '📝', q: s.q.q + (s.q.vis && s.q.vis.startsWith('<div class="fbar') ? s.q.vis : ''), a: answerText(s.q), x: s.q.exp }; });
    S.mistakes = Y.concat(S.mistakes || []).slice(0, 40);
    save(); topbar(); try { window.kilitTur && window.kilitTur(); } catch (e) {} return xp;
  }
  const cozum = (G, a, r) => `<details class="card" ${r.some(x => !x) ? 'open' : ''}><summary style="cursor:pointer;min-height:44px;font-weight:800">💡 Soruların çözümleri</summary><div class="list">${a.s.map((s, i) => `<div class="it"><div class="muted">${r[i] ? '✅' : a.c[i] == null ? '⬜ boş' : '❌'} ${i + 1}. soru · ${konuAd(G, s.id)}</div><div class="q">${s.q.q}</div>${s.q.vis ? `<div class="vis">${s.q.vis}</div>` : ''}${!r[i] && a.c[i] != null ? `<div>Senin cevabın: <b>${s.q.choices ? s.q.choices[a.c[i]].h : showInput(a.c[i])}</b></div>` : ''}<div>Doğru cevap: <b>${answerText(s.q)}</b></div>${s.q.exp ? `<div class="steps fb" style="background:#fff8ea">${s.q.exp}</div>` : ''}</div>`).join('')}</div></details>`;
  function bitir(G) {
    const k = kayit(G), a = acik(G); if (!a) return ekran(G); durul();
    const r = a.s.map((s, i) => dogruMu(s.q, a.c[i])), o = C.sonuc(a.s, r); k.a = null;   // önce kapat: ikinci kez ödül verilmesin
    if (a.tip === 'durum') { k.d = { d: today(), c: o.c, n: o.n, k: o.k }; k.tm = {}; const xp = isle(G, a.s, r); return durumSonuc(G, { a, r, xp }); }
    k.dn.unshift({ d: today(), s: a.sen == null ? null : a.sen, c: o.c, n: o.n, p: o.puan, k: o.k }); k.dn = k.dn.slice(0, 10);
    Object.keys(o.k).forEach(id => { if (o.k[id][0] < o.k[id][1]) delete k.tm[id]; });   // denemede yanlış çıkan konu yeniden çalışılır
    if (k.d) Object.entries(o.k).forEach(([id, x]) => { if (x[0] < x[1]) k.d.k[id] = x; });
    const xp = isle(G, a.s, r); denemeSonuc(G, a, r, o, xp);
  }
  const konuListe = (G, k) => konular(G).filter(x => k[x.id]).map(x => { const y = k[x.id], ok = y[0] === y[1]; return `<div class="${ok ? 'iyi' : 'zay'}"><span class="y" aria-hidden="true">${x.e}</span><span>${esc(x.ad)}<small>${ok ? '✅ Biliyorsun' : '📖 Birlikte bakalım'}</small></span><b>${y[0]}/${y[1]}</b></div>`; }).join('');
  function durumSonuc(G, yeni) {
    durul(); const k = kayit(G), ek = eksikler(G).filter(x => !k.tm[x.id]);
    view.innerHTML = `<div class="snvv">${baslik('🦉', 'Durum testi sonucu', G)}<div class="card" style="text-align:center"><div class="snvP">${k.d.c}/${k.d.n}</div><p style="margin:4px 0">${yeni ? `+${yeni.xp} ⭐ · ` : ''}${ek.length ? `<b>${ek.length} konuya</b> birlikte bakalım.` : 'Bütün konular yolunda!'}</p>
        <div class="snvL">${konuListe(G, k.d.k)}</div><p class="snvB">Konu başına az soru olduğu için bu sonuç not değildir; nereden başlayacağını gösterir.</p>
        <button class="btn" id="snv1">${ek.length ? '🐝 Eksik konuları tamamla' : '🦁 Deneme sınavına geç'}</button><button class="btn ghost" id="snv2">🔁 Testi yeniden çöz</button></div>${yeni ? cozum(G, yeni.a, yeni.r) : ''}</div>`;
    $('snvX').onclick = () => ekran(G); $('snv1').onclick = () => { sndTap(); ek.length ? eksikEkran(G) : denemeGiris(G); };
    $('snv2').onclick = () => { sndTap(); yarimSor(G, 'durum', () => test(G), () => durumAc(G)); };
    if (yeni && k.d.c >= k.d.n * .8) { sndWin(); confetti(['🦉', '⭐', '📝']); } window.scrollTo(0, 0);
  }
  function denemeSonuc(G, a, r, o, xp) {
    const ek = konular(G).filter(x => o.k[x.id] && o.k[x.id][0] < o.k[x.id][1]);
    view.innerHTML = `<div class="snvv">${baslik('🦁', 'Deneme sonucu', G)}<div class="card" style="text-align:center"><div class="snvP">${o.puan}</div><p style="margin:4px 0">puan · ${o.c}/${o.n} doğru · +${xp} ⭐</p><p style="margin:6px 0"><b>${o.puan >= 85 ? 'Harika! Sınava hazırsın. 🏅' : o.puan >= 60 ? 'Çok iyi gidiyorsun. Birkaç konuyu daha parlatalım.' : 'Deneme bunun için var: eksikleri sınavdan önce bulduk.'}</b></p>
        <div class="snvL">${konuListe(G, o.k)}</div>
        ${ek.length ? '<button class="btn" id="snv1">🐝 Bu konuları tamamla</button>' : ''}<button class="btn ${ek.length ? 'ghost' : ''}" id="snv2">🐘 Hatırlatma notlarını oku</button></div>${cozum(G, a, r)}</div>`;
    $('snvX').onclick = () => ekran(G); if ($('snv1')) $('snv1').onclick = () => { sndTap(); eksikEkran(G); }; $('snv2').onclick = () => { sndTap(); notEkran(G); };
    if (o.puan >= 60) { sndWin(); confetti(['🦁', '⭐', '🏅']); } window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- 2) eksik konu turu: not → 4 soru (çözüm hemen gösterilir)
  function eksikEkran(G) {
    durul(); const k = kayit(G), K = konular(G), ek = eksikler(G), L = k.d ? ek : K, kalanlar = L.filter(x => !k.tm[x.id]);
    const satir = x => `<button data-t="${x.id}" class="${k.tm[x.id] ? 'iyi' : k.d && ek.includes(x) ? 'zay' : ''}"><span class="y" aria-hidden="true">${x.e}</span><span>${esc(x.ad)}${x.alt ? `<small>${esc(x.alt)}</small>` : ''}</span><b>${k.tm[x.id] ? '✅ Tamam' : 'Çalış ▶'}</b></button>`;
    view.innerHTML = `<div class="snvv">${baslik('🐝', 'Eksik konular', G)}<div class="card"><p style="margin:0">${!k.d ? 'Durum testini çözersen yalnız eksiklerini gösteririm. İstersen konuyu kendin de seçebilirsin.' : kalanlar.length ? `Önce notu oku, sonra ${C.TUR} soru çöz. ${C.GEC} doğruyla konu tamamlanır.` : 'Eksik konu kalmadı, harikasın! Şimdi deneme zamanı.'}</p>
        ${k.d ? '' : '<button class="btn" id="snv0">🦉 Durum testini çöz</button>'}<div class="snvL">${L.map(satir).join('')}</div>${k.d && !kalanlar.length ? '<button class="btn" id="snv3">🦁 Deneme sınavına geç</button>' : ''}
        ${k.d && K.length > L.length ? `<details><summary style="cursor:pointer;min-height:44px;font-weight:800">Öteki konuları da çalış</summary><div class="snvL">${K.filter(x => !L.includes(x)).map(satir).join('')}</div></details>` : ''}</div></div>`;
    $('snvX').onclick = () => ekran(G); if ($('snv0')) $('snv0').onclick = () => { sndTap(); durumGiris(G); }; if ($('snv3')) $('snv3').onclick = () => { sndTap(); denemeGiris(G); };
    view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sndTap(); turNot(G, b.dataset.t); }); window.scrollTo(0, 0);
  }
  const notlar = k => k.not().map(([b, m]) => `<div class="snvN"><b>${b}</b>${m}</div>`).join('');
  const okundu = (G, id) => { const k = kayit(G); (k.nt || (k.nt = {}))[id] = 1; save(); };
  function turNot(G, id) {
    durul(); const k = konular(G).find(x => x.id === id); if (!k) return eksikEkran(G);
    view.innerHTML = `<div class="snvv">${baslik(k.e, esc(k.ad), G)}${notlar(k)}<button class="btn" id="snv1">Hazırım, ${C.TUR} soru çözelim ▶</button></div>`;
    $('snvX').onclick = () => eksikEkran(G); $('snv1').onclick = () => { sndTap(); okundu(G, id); turBasla(G, k); }; window.scrollTo(0, 0);
  }
  function turBasla(G, k) {
    const P = C.durumPlan([k], C.TUR), a = kur(G, 'tur', P); if (!a) return olmadi(); save(); turSoru(G, k, { a, r: [], n: 0 });
  }
  function turSoru(G, k, t) {
    durul(); const N = t.a.s.length; if (t.n >= N) return turSon(G, k, t);
    const q = t.a.s[t.n].q; E = { tip: 'tur', G, q, g: '', bitti: false };
    view.innerHTML = `<div class="snvv"><div class="qtop"><button class="chip" id="snvX" style="font-size:20px" aria-label="Çık">✖</button><div class="bar"><i style="width:${t.n / N * 100}%"></i></div><div class="chip">${t.n + 1}/${N}</div></div>
      <div class="qcard">${soruHtml(q, `🐝 ${k.e} ${esc(k.ad)}`)}${cevapHtml(q, null, 'Cevapla ✔')}<div class="snvY" id="snvY">${ses() ? '<button id="snvDi">🔊 Dinle</button>' : ''}<button id="snvBi">🤷 Bilmiyorum</button></div><div id="snvF" aria-live="polite"></div></div></div>`;
    const cevap = (ok, b) => {
      if (E.bitti) return; E.bitti = true; sus(); t.r.push(ok); view.querySelectorAll('.choice').forEach((x, i) => { x.disabled = true; if (q.choices[i].ok) x.classList.add('ok'); }); if (b && !ok) b.classList.add('bad'); if ($('snvPad')) $('snvPad').style.display = 'none'; $('snvY').style.display = 'none';
      ok ? (sndOk(), floatText('🍯 +1')) : sndBad();
      $('snvF').innerHTML = `<div class="fb ${ok ? 'ok' : 'hint'}"><b class="t">${ok ? '🍯 Doğru! Arı bir damla bal topladı.' : `Doğru cevap: ${answerText(q)}`}</b>${q.exp || ''}</div><button class="btn ${ok ? 'green' : ''}" id="snvN">Devam ▶</button>`;
      E.ileri = () => $('snvN') && $('snvN').click(); $('snvN').onclick = () => { sndTap(); t.n++; turSoru(G, k, t); }; $('snvN').focus({ preventScroll: true }); setTimeout(() => $('snvN') && $('snvN').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    };
    E.tus = x => { if (E.bitti) return; sndTap(); if (x !== 'OK') { E.g = yazdir(E.g, x); return boyut(q); } const s = E.g ? judge(q, E.g) : 'invalid'; if (s === 'invalid') { $('snvF').innerHTML = '<p class="muted">Önce bir cevap yaz 🙂</p>'; return; } $('snvC').className = 'ansbox ' + (s === false ? 'bad' : 'ok'); cevap(s !== false); };
    if (q.choices) view.querySelectorAll('.choice').forEach(b => b.onclick = () => cevap(!!q.choices[+b.dataset.k].ok, b)); else view.querySelectorAll('#snvPad button').forEach(b => b.onclick = () => E && E.tus(b.dataset.k));
    $('snvBi').onclick = () => cevap(false); $('snvX').onclick = () => eksikEkran(G); if ($('snvDi')) $('snvDi').onclick = () => soruOku.oku(q); window.scrollTo(0, 0);
  }
  function turSon(G, k, t) {
    durul(); const c = t.r.filter(Boolean).length, ok = c >= C.GEC, r = kayit(G); if (ok) r.tm[k.id] = 1; const xp = isle(G, t.a.s, t.r), sirada = eksikler(G).filter(x => !r.tm[x.id])[0];
    view.innerHTML = `<div class="snvv">${baslik('🐝', esc(k.ad), G)}<div class="card" style="text-align:center"><div style="font-size:52px;line-height:1.1" aria-hidden="true">${t.r.map(x => x ? '🍯' : '▫️').join('')}</div><h2 style="margin:6px 0">${ok ? 'Konu tamam!' : 'Bir tur daha yapalım'}</h2><p style="margin:4px 0">${c}/${t.r.length} doğru · +${xp} ⭐</p><p>${ok ? 'Arı peteği doldurdu.' : 'Notu yeniden oku; yeni sorularla bir daha deneyelim.'}</p>
      ${ok ? (sirada ? `<button class="btn" id="snv1">Sıradaki: ${sirada.e} ${esc(sirada.ad)} ▶</button>` : `<button class="btn" id="snv1">${r.d ? '🦁 Deneme sınavına geç' : '🐝 Konulara dön'}</button>`) : '<button class="btn" id="snv1">📖 Notu oku ve yeniden dene</button>'}<button class="btn ghost" id="snv2">Konu listesi</button></div></div>`;
    $('snvX').onclick = $('snv2').onclick = () => eksikEkran(G); $('snv1').onclick = () => { sndTap(); ok ? (sirada ? turNot(G, sirada.id) : r.d ? denemeGiris(G) : eksikEkran(G)) : turNot(G, k.id); };
    if (ok) { sndWin(); confetti(['🐝', '🍯', '⭐']); } window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- 4) hatırlatma notları
  const GENEL = G => [['Sınavdan önceki gün', 'Yeni konu çalışma. Bu notları oku, çantanı hazırla: kalem, silgi, su. Erken uyu.'],
    ['Sınav başlayınca', 'Önce bütün sorulara bir göz at. Kolay gelenlerden başla; takıldığın soruyu işaretle, sonra dön.'],
    ...(G >= 4 ? [['Açık uçlu soruda', DERSI === 'mat' ? 'İşlemlerini adım adım göster, sonucun yanına birimini yaz. Sonucun yanlış olsa bile doğru basamaklar puan alabilir.' : 'Soruda kaç şey istendiğini say ve hepsine cevap ver. Kısa ama tam cümle kur.']] : []),
    ['Son beş dakika', 'Boş soru kaldı mı? Adını yazdın mı? Cevaplarını bir kez daha oku.']];
  function notEkran(G) {
    durul(); const k = kayit(G), K = konular(G), ek = eksikler(G);
    view.innerHTML = `<div class="snvv">${baslik('🐘', 'Hatırlatma notları', G)}<div class="card"><p style="margin:0">Fil hiçbir şeyi unutmaz! Bir konuya dokun, notunu oku.${ek.length ? ' Önce zorlandıkların gelsin.' : ''}</p>
        <div class="snvL">${K.slice().sort((a, b) => ek.includes(b) - ek.includes(a)).map(x => `<button data-n="${x.id}" class="${k.nt && k.nt[x.id] ? 'iyi' : ''}"><span class="y" aria-hidden="true">${x.e}</span><span>${esc(x.ad)}${x.alt ? `<small>${esc(x.alt)}</small>` : ''}</span><b>${k.nt && k.nt[x.id] ? '✅ Okundu' : 'Oku ▶'}</b></button>`).join('')}</div></div>
      <h3 style="margin:14px 4px 0">🎒 ${G < 4 ? 'Çalışırken' : 'Sınav günü için'}</h3>${GENEL(G).map(([b, m]) => `<div class="snvN" style="border-color:#7cc7ff"><b>${b}</b>${m}</div>`).join('')}</div>`;
    $('snvX').onclick = () => ekran(G); view.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { sndTap(); notOku(G, b.dataset.n); }); window.scrollTo(0, 0);
  }
  function notOku(G, id) {
    const K = konular(G), i = K.findIndex(x => x.id === id), k = K[i], y = K[i + 1]; durul(); okundu(G, id);
    view.innerHTML = `<div class="snvv">${baslik(k.e, esc(k.ad), G)}${notlar(k)}<div class="snvD"><button class="btn ghost" id="snv2">4 soru çöz</button><button class="btn" id="snv1">${y ? 'Sonraki not ▶' : 'Bitti ✔'}</button></div></div>`;
    $('snvX').onclick = () => notEkran(G); $('snv2').onclick = () => { sndTap(); turBasla(G, k); }; $('snv1').onclick = () => { sndTap(); y ? notOku(G, y.id) : notEkran(G); }; window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- klavye
  document.addEventListener('keydown', e => {
    if (!E || !view.querySelector('.snvv .qcard') || !$('modal').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (E.bitti || E.q.choices) { if (e.key === 'Enter' && E.ileri) return E.ileri(); if (!E.bitti && /^[1-9]$/.test(e.key)) { const b = view.querySelectorAll('.choice')[+e.key - 1]; b && b.click(); } return; }
    const k = /^[0-9/]$/.test(e.key) ? e.key : { Backspace: '⌫', Enter: 'OK', '-': '−', ',': DECSEP, '.': DECSEP }[e.key];
    if (k) { e.preventDefault(); E.tus(k); }
  });

  // ---------------------------------------------------------------- ana ekran, arşiv ve veli özeti
  const _home = home;
  home = function () {
    durul(); sG = 0; const r = _home.apply(this, arguments);
    try {
      const h = view.querySelector('.hello');
      if (h && !view.querySelector('.snvBan,.snvArs')) { const b = document.createElement('button'), kl = kalan(); b.className = 'oyban ' + (kl ? 'snvBan' : 'snvArs'); b.textContent = kl ? '📝 Sınav Haftası' : `🗂️ Arşiv: ${PK.ad}`; b.onclick = () => { sndTap(); ekran(); }; (view.querySelector('.kocK') || h).after(b); }
    } catch (e) { console.warn('sinav', e); }
    return r;
  };
  const _settings = settings;
  settings = function () {
    const r = _settings.apply(this, arguments);
    try {
      const h = [...document.querySelectorAll('#sheet h3')].find(x => /Ebeveyn/.test(x.textContent)), P = S.sinav && S.sinav[PK.id] || {}, L = Object.keys(P).filter(g => P[g] && (P[g].d || (P[g].dn || []).length));
      if (h && L.length) { const p = h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling : h; p.insertAdjacentHTML('afterend', `<div style="background:#fff6e0;border:2px solid #f0d197;border-radius:14px;padding:10px 12px;margin:6px 0 10px;font-size:15px"><b>📝 Sınav hazırlığı (${PK.ad})</b>${L.map(g => { const x = P[g], n = Object.keys(x.tm || {}).length; return `<p style="margin:4px 0">${esc(g)}. sınıf: ${x.d ? `durum testi <b>${x.d.c}/${x.d.n}</b>` : 'durum testi yapılmadı'}${n ? `, ${n} konu tamamlandı` : ''}${(x.dn || []).length ? `, son deneme <b>${x.dn[0].p} puan</b>` : ''}</p>`; }).join('')}</div>`); }
    } catch (e) { console.warn('sinav veli', e); }
    return r;
  };
  // Yenilemede (#sinav): yarım test varsa aynı sorudan, yoksa paket ekranından
  window.sinavHaftasi = () => { const G = sG || +S.sinavG || +S.grade || 0; sG = G; if (!window.SINAV_KAPSAM) return ekran(G); const a = G && acik(G); a && a.c.some(x => x != null) ? test(G) : ekran(G); };
  window.sinavTest = { konular, uret, yukle, iz };
  if (view.querySelector('.hello')) home();
})();
