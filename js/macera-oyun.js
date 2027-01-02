'use strict';
/* =========================================================
   Safari Keşfi — oyunun kendisi (macera.js, oyun açılınca yükler; çizim macera-motor.js'te, kurallar macera.js'te)
   Akış: harita → bölüm girişi (hikâye, hayvan, süs) → yürüyüş → durak → soru kartı → yol açılır → … → kristal → sonuç (macera.bitti)
   Uzaklıklar metredir; hayvan z=0'da durur, dünya ona doğru kayar. Hayvan kendi yürür, soru sorulurken durur.
   Yeni durak türü: DUR'a bir satır, cizDurak'a çizimi, gerekiyorsa macera-motor.js KESIF'e nesnesi.
   ========================================================= */
(function (kok) {
  // Duraklar: [tür, soru gelince söylenen, yol açılınca söylenen, hazine?]. Hazine: [simge, ad, kayıt anahtarı]
  const BOLUM = [
    { ad: 'Fısıldayan Orman', dunya: 'orman', saat: 0, kristal: '#ff4d5e', kristalAd: 'Kırmızı', oyuncak: ['🧸', 'Oyuncak ayı'], renk: { a: '#8d949c', b: '#4f9a4a', c: '#e8434f', su: '#3fa9e0' },
      giris: 'Ağaçlar fısıldaşıyor: "Kırmızı kristal ormanın en derininde." Ama yol kapılarla dolu. Her soruyu bildiğinde yol biraz daha açılacak.',
      merak: 'Kırmızı kristalin ışığı savanayı gösterdi. Yerde kocaman ayak izleri var. Acaba kimin?',
      d: [['kapi', 'Orman kapısı kapalı. Soruyu bil, kapı açılsın!', 'Kapı gıcırdayarak açıldı!'], ['sandik', 'Yol kenarında eski bir sandık duruyor.', 'Sandıktan pusula çıktı!', ['🧭', 'Pusula', 'pusula']], ['kopru', 'Derenin köprüsü yıkılmış. Tahtaları yerine koyalım.', 'Köprü yeniden kuruldu!'], ['yavru', 'Sarmaşıkların içinde bir yavru kalmış!', 'Yavru kurtuldu, peşine takıldı!'], ['tren', 'Küçük orman treni bir bilet istiyor. Bilet, doğru cevap!', 'Trene bindin, çuf çuf!'], ['kristal', 'İşte kırmızı kristal! Cam kubbe son soruyla açılacak.', 'Kırmızı kristal senin!']] },
    { ad: 'Savana Düzlüğü', dunya: 'savana', saat: 1, kristal: '#ff9a2e', kristalAd: 'Turuncu', oyuncak: ['🥁', 'Savana davulu'], renk: { a: '#b08a62', b: '#8aa63a', c: '#ff8a2e', su: '#4fb3d9' },
      giris: 'Güneş batarken yerdeki dev ayak izlerini takip ediyorsunuz. İzler turuncu kristale gidiyor. Peki izlerin sahibi dost mu?',
      merak: 'Taş dev kulağına eğildi: "Sarı kristal, kumların altındaki tapınakta. Ama orası çok karanlık."',
      d: [['sandik', 'Ayak izlerinin yanında bir sandık var.', 'Sandıktan sağlam bir çekiç çıktı!', ['🔨', 'Çekiç', 'cekic']], ['kaya', 'Yolu dev bir kaya kapatmış. Çekicini kullan!', 'Kaya paramparça oldu!'], ['yavru', 'Çitin arkasından bir ses geliyor: bir yavru!', 'Yavru kurtuldu, peşine takıldı!'], ['bekci', 'Ayak izlerinin sahibi bu taş dev! "Bilmecemi bil, geç" diyor.', 'Taş dev gülümsedi ve yol verdi!'], ['jip', 'Safari cipi hazır. Anahtarı, doğru cevap!', 'Cipe atladın, tozu dumana kattın!'], ['kristal', 'Turuncu kristal tam karşında!', 'Turuncu kristal senin!']] },
    { ad: 'Kum Tapınağı', dunya: 'col', saat: 1, kristal: '#ffd21f', kristalAd: 'Sarı', oyuncak: ['🪀', 'Yoyo'], renk: { a: '#d6a763', b: '#c08a5c', c: '#3fa7b8', su: '#46c0d8' },
      giris: 'Kumların arasından eski bir tapınak yükseliyor. İçerisi karanlık, duvarlarda sorular yazılı. Meşaleleri yakabilir misin?',
      merak: 'Uçan halı seni deniz kıyısına bıraktı. Suyun altında yeşil bir ışık yanıp sönüyor…',
      d: [['yavru', 'Kumda bir yavru mahsur kalmış!', 'Yavru kurtuldu, peşine takıldı!'], ['sandik', 'Kumun içinden bir sandık görünüyor.', 'Sandıktan el feneri çıktı!', ['🔦', 'El feneri', 'fener']], ['fener', 'Hava karardı, göz gözü görmüyor. Lambaları yakalım.', 'Lambalar yandı, yol aydınlandı!', null, 'karanlik'], ['kilit', 'Tapınağın kapısı kilitli. Kilidi doğru cevap açar.', 'Kilit düştü, kapı açıldı!'], ['hali', 'Bir halı havada süzülüyor. Seni taşır mı dersin?', 'Uçan halıya bindin!'], ['kristal', 'Sarı kristal kumların üstünde parlıyor!', 'Sarı kristal senin!']] },
    { ad: 'Mercan Denizi', dunya: 'deniz', saat: 0, kristal: '#35c565', kristalAd: 'Yeşil', oyuncak: ['🚤', 'Oyuncak tekne'], renk: { a: '#7f95ad', b: '#ff85b3', c: '#ffd166', su: '#2b7fb0' },
      giris: 'Bir hava kabarcığının içinde suyun altına iniyorsunuz. Mercanların arasında yeşil bir ışık var. Balıklar yol gösteriyor.',
      merak: 'Denizaltı yüzeye çıktı. Gökyüzünde bulutların üstünde mavi bir parıltı gördünüz!',
      d: [['kapi', 'Mercan sarayının kapısı kapalı.', 'Saray kapısı açıldı!'], ['sandik', 'Batık bir hazine sandığı buldun!', 'Sandıktan sihirli deniz kabuğu çıktı!', ['🐚', 'Deniz kabuğu', 'kabuk']], ['bekci', 'Denizin bekçisi uyuyor. Kabuğunu çal, bilmecesini dinle.', 'Bekçi uyandı ve sana yol verdi!'], ['yavru', 'Yosunların içinde bir yavru sıkışmış!', 'Yavru kurtuldu, peşine takıldı!'], ['denizalti', 'Sarı denizaltının kapağı şifreli.', 'Denizaltına bindin, dalış başladı!'], ['kristal', 'Yeşil kristal istiridyelerin arasında!', 'Yeşil kristal senin!']] },
    { ad: 'Bulut Adaları', dunya: 'gok', saat: 0, kristal: '#39a7ff', kristalAd: 'Mavi', oyuncak: ['🪁', 'Uçurtma'], renk: { a: '#b9cbe8', b: '#ffffff', c: '#5b8def', su: '#8fd0ff' },
      giris: 'Gökkuşağının üstünde yürüyorsunuz! Bulutlar yumuşacık, ama yol yer yer kopmuş. Aşağı bakma, ileri bak.',
      merak: 'Balon soğuk bir rüzgâra kapıldı. Burnuna bir kar tanesi kondu. Buz Ülkesi göründü!',
      d: [['kopru', 'Gökkuşağı burada kopmuş. Köprüyü onaralım.', 'Köprü tamam, karşıya geçebilirsin!'], ['yavru', 'Bulutun üstünde bir yavru kalmış!', 'Yavru kurtuldu, peşine takıldı!'], ['sandik', 'Bulutların arasında bir sandık uçuşuyor.', 'Sandıktan sihirli bir şemsiye çıktı!', ['☂️', 'Sihirli şemsiye', 'semsiye']], ['fener', 'Gece çöktü. Yıldız lambalarını yakalım.', 'Yıldız lambaları yandı!', null, 'karanlik'], ['balon', 'Sıcak hava balonu kalkmak üzere. Yerini ayır!', 'Balona bindin, yükseliyorsun!'], ['kristal', 'Mavi kristal bulutların üstünde!', 'Mavi kristal senin!']] },
    { ad: 'Buz Ülkesi', dunya: 'kar', saat: 3, kristal: '#4655e0', kristalAd: 'Lacivert', oyuncak: ['🛷', 'Mini kızak'], renk: { a: '#a8cdea', b: '#eaf6ff', c: '#4655e0', su: '#7fd0f5', kar: 1 },
      giris: 'Her yer bembeyaz. Kar taneleri dans ediyor. Lacivert kristali koruyan kardan adam çok bilmece seviyormuş.',
      merak: 'Kızak bir mağaranın ağzında durdu. İçeride mantarlar rengârenk parlıyor…',
      d: [['kaya', 'Yolu dev bir buz kütlesi kapatmış.', 'Buz çatladı ve dağıldı!'], ['sandik', 'Karın altından bir sandık çıktı.', 'Sandıktan sıcacık eldivenler çıktı!', ['🧤', 'Kar eldiveni', 'eldiven']], ['kopru', 'Donmuş derenin üstünde köprü yok. Hep birlikte kuralım.', 'Köprü hazır!'], ['bekci', 'Kardan adam yolunu kesti: "Bilmecemi bilirsen geçersin!"', 'Kardan adam şapkasını çıkarıp yol verdi!'], ['kizak', 'Kar kızağı yokuşun başında bekliyor.', 'Kızağa bindin, vuuu!'], ['kristal', 'Lacivert kristal buzun içinde!', 'Lacivert kristal senin!']] },
    { ad: 'Parıltı Mağarası', dunya: 'buyu', saat: 2, kristal: '#a65bff', kristalAd: 'Mor', oyuncak: ['🤖', 'Oyuncak robot'], renk: { a: '#7c6fb0', b: '#3fb5a5', c: '#ff8be0', su: '#5fe0e0' },
      giris: 'Mağaranın içinde dev mantarlar ve ışıldayan kristaller var. Son renk, mor kristal, burada. Çok az kaldı!',
      merak: 'Yedi kristal tamam! Uzakta karanlık bir tepe var. Gökkuşağı Feneri orada seni bekliyor.',
      d: [['fener', 'Burası zifiri karanlık. Lambaları yakalım.', 'Lambalar yandı, mağara ışıl ışıl!'], ['sandik', 'Mantarların altında bir sandık saklı.', 'Sandıktan sihirli anahtar çıktı!', ['🗝️', 'Sihirli anahtar', 'anahtar']], ['kilit', 'Kristal kapı kilitli. Anahtarını kullan!', 'Anahtar döndü, kapı açıldı!'], ['yavru', 'Parlayan sarmaşıkların içinde bir yavru var!', 'Yavru kurtuldu, peşine takıldı!'], ['kayik', 'Işıklı kayık seni bekliyor.', 'Kayığa bindin, ışıklar arasında süzülüyorsun!'], ['kristal', 'Mor kristal, son renk!', 'Mor kristal senin!']] },
    { ad: 'Fener Tepesi', dunya: 'orman', saat: 2, kristal: null, oyuncak: ['🏆', 'Fener Ustası kupası'], renk: { a: '#8790a8', b: '#5b7f9a', c: '#ffc93c', su: '#4f8fd0' },
      giris: 'Yedi kristal çantanda. Tepede sönmüş Gökkuşağı Feneri duruyor. Son altı soru… Safari yeniden renklensin!',
      merak: 'Gökkuşağı Feneri senin sayende ışıl ışıl. Bütün hayvanlar sana teşekkür ediyor!',
      d: [['bekci', 'Tepenin bekçisi soruyor: "Hazır mısın?"', 'Bekçi selam durdu ve yol verdi!'], ['kaya', 'Yolu kaya kapatmış. Çekicin yanında!', 'Kaya paramparça oldu!'], ['kopru', 'Uçurumun köprüsü eksik.', 'Köprü tamamlandı!'], ['kilit', 'Fener bahçesinin kapısı kilitli. Sihirli anahtarı dene!', 'Kapı ardına kadar açıldı!'], ['roket', 'Tepeye çıkmanın en hızlı yolu: roket!', 'Üç, iki, bir… Roket kalktı!'], ['fenerkule', 'Gökkuşağı Feneri! Yedi kristali yerleştir, son soruyu bil.', 'Fener yandı! Gökkuşağı geri döndü!']] }
  ];
  // Tür: simge, hayvanın durduğu uzaklık, açılma süresi
  const DUR = { kapi: ['🚪', 5, 1.9], kilit: ['🔒', 5, 2.3], sandik: ['🎁', 3.7, 2.7], kopru: ['🌉', 5, 2.5], yavru: ['🐾', 3.6, 2], kaya: ['⛰️', 5.2, 1.7], bekci: ['🗿', 5, 2.5], fener: ['🏮', 4.2, 2.7], kristal: ['💎', 4.6, 3.6], fenerkule: ['🌈', 8.5, 5.5],
    tren: ['🚂', 5.6, 1], jip: ['🚙', 4, 1], hali: ['🧞', 3.8, 1], denizalti: ['⚓', 4.2, 1], balon: ['🎈', 3.8, 1], kizak: ['🛷', 4, 1], kayik: ['🛶', 4.4, 1], roket: ['🚀', 4.4, 1] };
  kok.MaceraBolum = { BOLUM, DUR };
})(typeof window !== 'undefined' ? window : self);

(function () {
  if (typeof window === 'undefined' || !window.MaceraKural || !window.MaceraMotor) return;
  const K = window.MaceraKural, MM = window.MaceraMotor, { BOLUM, DUR } = window.MaceraBolum, sinif = t => GRADES[t.id] || 0;
  const AZ = matchMedia('(prefers-reduced-motion:reduce)').matches, ARA = 23, YOLCULUK = 64;
  const YEM = { elma: '🍎', havuc: '🥕', muz: '🍌', bal: '🍯', kemik: '🦴', balik: '🐟', yaprak: '🍃', peynir: '🧀', yildiz: '⭐', cicek: '🌸', findik: '🌰', karpuz: '🍉', karides: '🦐', yosun: '🌿', sinek: '🦟' };
  const yumusa = (a, b, h, dt) => a + (b - a) * (1 - Math.exp(-h * dt)), kis = (v, a, b) => Math.max(a, Math.min(b, v)), kay = t => t * t * (3 - 2 * t), zip = t => (t < 1 ? 1 - Math.pow(1 - t, 3) * Math.cos(t * 7) : 1);
  const OVGU = ['Harika!', 'Aferin!', 'Bildin!', 'Süpersin!', 'Çok iyi!', 'Müthiş!'];

  const css = document.createElement('style');
  css.textContent = `
  body.mcAc{overflow:hidden}
  #mc{position:fixed;inset:0;z-index:30;overflow:hidden;background:#9fd0f5;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit;color:#2d2a32;--u:env(safe-area-inset-top);--a:env(safe-area-inset-bottom)}
  #mc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  :where(#mc) button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
  #mc button:focus-visible,#mc .ingK:focus-visible{outline:4px solid #1f4fa0;outline-offset:2px}
  .mcUst{position:absolute;left:10px;right:10px;top:calc(8px + var(--u));display:flex;align-items:center;gap:8px;pointer-events:none}
  .mcUst>*{pointer-events:auto}
  .mcDg{width:48px;height:48px;flex:none;border:0;border-radius:16px;background:#fff;color:#2d2a32!important;font-size:20px;box-shadow:0 3px 0 rgba(20,30,60,.22);display:grid;place-items:center}
  .mcYl{flex:1;max-width:420px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;background:rgba(22,26,54,.62);border-radius:999px;padding:4px 7px;pointer-events:none}
  .mcYl i{font-style:normal;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:17px;background:rgba(255,255,255,.2);flex:none}
  .mcYl i.ok{background:#35b56a;color:#fff;font-weight:900}.mcYl i.si{background:#ffd43b;box-shadow:0 0 0 3px #fff}
  .mcKp{background:rgba(22,26,54,.62);color:#fff;border-radius:999px;padding:4px 12px;font-weight:800;font-size:17px;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}
  .mcAlt{position:absolute;left:10px;top:calc(64px + var(--u));display:flex;gap:6px;pointer-events:none;transition:opacity .25s}
  #mcM{position:absolute;left:0;right:0;top:20%;text-align:center;pointer-events:none;font-weight:900;color:#fff;font-size:clamp(30px,9vw,50px);line-height:1.1;padding:0 16px;text-shadow:0 3px 0 rgba(30,20,70,.55),0 0 18px rgba(30,20,70,.45);opacity:0}
  #mcM small{display:table;margin:8px auto 0;font-size:20px;font-weight:800;line-height:1.3;background:rgba(22,26,54,.72);border-radius:18px;padding:7px 16px;text-shadow:none;max-width:520px}
  #mcM.on{animation:mcPop 2.6s ease-out both}
  @keyframes mcPop{0%{opacity:0;transform:scale(.6)}8%{opacity:1;transform:scale(1.08)}14%{transform:scale(1)}86%{opacity:1}100%{opacity:0;transform:translateY(-20px)}}
  .mcKaz{position:absolute;left:50%;top:34%;font-size:112px;line-height:1;pointer-events:none;filter:drop-shadow(0 0 22px #ffe98a);animation:mcKaz 2.2s ease-in-out both}
  @keyframes mcKaz{0%{transform:translate(-50%,60px) scale(.1);opacity:0}25%{transform:translate(-50%,0) scale(1.15) rotate(-6deg);opacity:1}40%{transform:translate(-50%,0) scale(1) rotate(5deg)}75%{transform:translate(-50%,0) scale(1);opacity:1}100%{transform:translate(-44vw,-24vh) scale(.2);opacity:0}}
  /* soru kartı: sakin, büyük, süre yok */
  .mcS{position:absolute;left:8px;right:8px;bottom:calc(8px + var(--a));max-width:680px;margin:0 auto;max-height:calc(100% - 78px - var(--u) - var(--a));display:flex;flex-direction:column;background:#fff;border-radius:26px;box-shadow:0 6px 0 rgba(20,30,60,.2),0 -6px 30px rgba(20,30,60,.18);padding:12px 14px 14px;overflow:auto;touch-action:pan-y;user-select:text;-webkit-user-select:text;overscroll-behavior:contain;animation:mcGel .35s ease-out both}
  @keyframes mcGel{from{transform:translateY(60px);opacity:0}}
  .mcS .du{display:flex;gap:9px;align-items:center;font-size:16px;line-height:1.3;font-weight:700;color:#5a5068;background:#f4effc;border-radius:16px;padding:7px 12px;margin-bottom:8px}
  .mcS .du i{font-style:normal;font-size:26px;line-height:1}
  .mcS.sik .du{display:none}.mcS.sik{padding:10px 12px 12px}.mcS.sik .mcC{gap:7px;margin-top:8px}.mcS.sik .mcC button{min-height:54px;padding:5px 12px}.mcS.sik .mcC.uz button{min-height:50px}.mcS.sik .q.or{font-size:21px}.mcS.sik .so .ingS .ingB,.mcS.sik .so .ingS .ingB.kc{min-height:48px;padding:4px 18px}.mcS.sik .mcC button .emj,.mcS.sik .mcC button .rsm{font-size:36px}.mcS.sik .vis svg,.mcS.sik .vis img{max-height:18vh}   /* uzun soru: kart sıkışır, kaydırma gerekmesin */
  .mcS .so{text-align:center;overflow-wrap:anywhere}
  .mcS .q{font-size:clamp(27px,8vw,38px);font-weight:800;line-height:1.28;overflow-wrap:anywhere}.mcS .q.or{font-size:clamp(21px,5.9vw,26px);line-height:1.35}.mcS .q.long{font-size:clamp(18px,5vw,21px);line-height:1.42;font-weight:700;text-align:left}
  .mcS .sb{font-size:17px;line-height:1.35;color:#5d5568;margin-top:3px}.mcS .vis{margin:6px auto;max-width:100%}.mcS .vis svg{max-width:100%;max-height:24vh;height:auto}.mcS .vis img{max-width:100%;max-height:24vh}
  .mcS .ses{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;background:#2f6bd8;color:#fff;border-radius:18px;min-height:54px;padding:6px 22px;font-weight:800;font-size:19px;margin:8px auto 0;box-shadow:0 4px 0 #1f4b9c}
  .mcS .ses.kc{min-height:46px;font-size:17px;background:#eaf1ff;color:#1f4b9c;box-shadow:0 3px 0 #bcd0f2}
  /* dinleme sorusu: düğmeler yazılı ve kocaman */
  .mcS .so .ingS{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:4px 0 2px}.mcS .ingS+br{display:none}
  .mcS .so .ingS .ingB{width:auto;height:auto;min-height:68px;border-radius:22px;padding:8px 24px;display:inline-flex;align-items:center;gap:10px;font-size:32px;background:#2f6bd8;box-shadow:0 5px 0 #1f4b9c}
  .mcS .q:has(.ingS)+.sb{font-size:20px;font-weight:800;color:#2d2a32;margin-top:12px}
  .mcS .so .ingS .ingB::after{content:"Dinle";font-size:23px;font-weight:900}
  .mcS .so .ingS .ingB.kc{min-height:68px;padding:8px 16px;font-size:26px;color:#1f4b9c;background:#eaf1ff;border:0;box-shadow:0 5px 0 #bcd0f2}.mcS .so .ingS .ingB.kc::after{content:"Yavaş";font-size:19px}
  .mcS .cal{animation:mcCal .7s ease-in-out infinite alternate}@keyframes mcCal{to{box-shadow:0 0 0 8px rgba(47,107,216,.28)}}
  .mcC{display:grid;gap:10px;margin-top:12px;grid-template-columns:repeat(var(--n,3),minmax(0,1fr))}
  .mcC button{border:3px solid #cfdcf5;border-radius:20px;min-height:72px;padding:8px 8px;background:#f6f9ff;color:#2d2a32;font-weight:900;font-size:clamp(22px,7vw,32px);line-height:1.2;box-shadow:0 5px 0 #cfdcf5;overflow-wrap:anywhere;display:flex;align-items:center;justify-content:center;text-align:center;gap:10px}
  .mcC button>span{min-width:0}.mcC button svg{max-width:100%;max-height:13vh;height:auto}.mcC button .emj,.mcC button .rsm{font-size:clamp(40px,12vw,58px);line-height:1.1}
  .mcC.uz{grid-template-columns:1fr;gap:9px}.mcC.uz button{min-height:60px;padding:8px 14px;justify-content:flex-start;text-align:left;font-size:clamp(18px,5vw,21px);font-weight:800;line-height:1.3}
  .mcC.or button{font-size:clamp(18px,5.2vw,23px)}
  .mcC em{flex:none;font-style:normal;width:34px;height:34px;border-radius:50%;background:#dbe6fb;color:#1f4b9c;display:grid;place-items:center;font-size:17px;font-weight:900}
  .mcC button:active:not(:disabled){transform:translateY(3px);box-shadow:0 2px 0 #cfdcf5}
  .mcC button.ok{background:#35b56a;border-color:#24904f;color:#fff;box-shadow:0 5px 0 #1c7540;opacity:1}.mcC button.ok .frac *{border-color:#fff}
  .mcC button.yn{background:#f1eff3;border-color:#dedae3;color:#8b8494;box-shadow:none;text-decoration:line-through;animation:mcHay .35s}
  @keyframes mcHay{25%{transform:translateX(-7px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
  .mcC button:disabled{cursor:default}
  .mcF{margin-top:10px;border-radius:18px;padding:9px 14px;font-size:17px;line-height:1.4;background:#fff6dc;text-align:left}.mcF b{display:block}.mcF .steps{font-size:16px;line-height:1.45;margin-top:3px}
  .mcF.ok{background:#e1f7ea;color:#14613a;text-align:center;font-size:21px;font-weight:900}
  .mcS .btn{margin:10px 0 0}
  .mcP{position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(18,20,48,.55);overflow:auto;touch-action:pan-y}
  .mcP>div{background:#fff;border-radius:26px;padding:16px;width:min(480px,100%);text-align:center;max-height:92vh;overflow:auto;overscroll-behavior:contain}
  .mcP h2{margin:2px 0 6px;font-size:26px}.mcP p{margin:4px 0;font-size:17px;line-height:1.35}
  .mcHz{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}
  .mcHz div{background:#f4effc;border-radius:16px;padding:8px 3px;font-size:13px;font-weight:700;line-height:1.15;min-height:82px}.mcHz b{display:block;font-size:34px;line-height:1.2}.mcHz .yok{background:#f3f1f4;color:#6d6675}.mcHz .yok b{filter:grayscale(1);opacity:.28}
  /* bölüm girişi */
  .mcG{position:absolute;inset:0;pointer-events:none}.mcG>*{pointer-events:auto}
  .mcG .bas{position:absolute;left:66px;right:66px;top:calc(8px + var(--u));text-align:center;color:#fff;text-shadow:0 2px 0 rgba(30,20,70,.6),0 0 14px rgba(30,20,70,.5);pointer-events:none}
  .mcG .bas span{font-size:17px;font-weight:800}.mcG .bas b{display:block;font-size:28px;line-height:1.08;font-weight:900}
  .mcG .alt{position:absolute;left:8px;right:8px;bottom:calc(8px + var(--a));max-width:560px;margin:0 auto;background:#fff;border-radius:26px;padding:12px 14px 14px;text-align:center;box-shadow:0 6px 0 rgba(20,30,60,.18);max-height:calc(100% - 150px);overflow:auto;touch-action:pan-y}
  .mcG .hik{font-size:18px;line-height:1.4;margin:0 0 10px;text-align:left}
  .mcG .ad{display:flex;align-items:center;gap:8px;background:#f4effc;border-radius:18px;padding:6px}.mcG .ad>div{flex:1;min-width:0}
  .mcG .ad h2{margin:0;font-size:20px;line-height:1.15}.mcG .ad p{margin:2px 0 0;font-size:15px;line-height:1.2;color:#5d5568}
  .mcG .ok{flex:none;width:50px;height:52px;border:0;border-radius:16px;background:#fff;font-size:20px;box-shadow:0 3px 0 #d5c6f5;color:#5a2bc0}
  .mcSus{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:9px 0 2px}
  .mcSus button{border:3px solid #eadfcd;background:#fffaf2;border-radius:14px;min-height:52px;font-size:21px;line-height:1.1;padding:2px}.mcSus button small{display:block;font-size:12px;font-weight:700;color:#5d5568}
  .mcSus button.on{border-color:#2f6bd8;background:#eaf1ff}.mcSus button[aria-disabled=true]{opacity:.62}
  #mcB{font-size:14px;color:#5d5568;margin:4px 0 8px;line-height:1.3}
  .mcGit{display:block;width:100%;border:0;border-radius:20px;min-height:62px;font-size:24px;font-weight:900;color:#fff!important;background:linear-gradient(100deg,#1b8f62,#2f6bd8);box-shadow:0 5px 0 #24488f}
  /* harita */
  .mcH{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:calc(8px + var(--u)) 10px calc(10px + var(--a));background:linear-gradient(#274a8fee,#2c8a8aee 55%,#3f9a5fee);color:#fff}
  .mcH header{display:flex;align-items:center;gap:8px;flex:none}.mcH header div{flex:1;text-align:center;min-width:0}.mcH h2{margin:0;font-size:24px;line-height:1.1}.mcH header p{margin:2px 0 0;font-size:15px;line-height:1.25}
  .mcHy{flex:1;min-height:0;position:relative;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:8px 14px;max-width:760px;width:100%;margin:0 auto}
  .mcHy svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .mcHy button{position:relative;border:0;border-radius:24px;background:rgba(255,255,255,.94);color:#2d2a32;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 6px;min-height:0;box-shadow:0 4px 0 rgba(10,20,50,.35)}
  .mcHy button i{font-style:normal;font-size:clamp(24px,5.4vh,46px);line-height:1.1}.mcHy button b{font-size:clamp(14px,4vw,18px);line-height:1.12}.mcHy button small{font-size:14px;line-height:1.1;letter-spacing:-1px}
  .mcHy button.kp{background:#5f93ad;color:#fff;box-shadow:0 4px 0 rgba(10,20,50,.25)}.mcHy button.kp i{filter:grayscale(.75);opacity:.75}.mcHy button.kp::after{content:"🔒";position:absolute;right:8px;top:6px;font-size:17px}
  .mcHy button.si{background:#ffe066;animation:mcSi 1.2s ease-in-out infinite alternate}@keyframes mcSi{to{transform:scale(1.03);box-shadow:0 4px 0 rgba(10,20,50,.35),0 0 0 7px rgba(255,224,102,.35)}}
  .mcHy .hv{position:absolute;right:2px;top:-6px;font-size:34px;line-height:1}
  .mcHy u{position:absolute;left:8px;top:8px;width:16px;height:16px;transform:rotate(45deg);border-radius:3px;text-decoration:none;box-shadow:0 0 8px #fff}
  .mcH footer{flex:none;max-width:760px;width:100%;margin:0 auto;display:flex;gap:8px}.mcH footer .mcGit{flex:1;min-height:58px;font-size:20px;padding:4px 10px;line-height:1.15;background:#ffe066;color:#3a2c00!important;box-shadow:0 5px 0 #b98f14}
  .mcH footer .hz{flex:none;border:0;border-radius:20px;background:#fff;min-height:58px;padding:4px 12px;font-weight:800;font-size:15px;line-height:1.15;box-shadow:0 5px 0 rgba(10,20,50,.35);color:#2d2a32}.mcH footer .hz b{display:block;font-size:22px;line-height:1.1}
  @media (min-width:700px){.mcHy{grid-template-columns:repeat(4,1fr)}}
  @media (max-height:520px) and (orientation:landscape){
    .mcHy{grid-template-columns:repeat(4,1fr);gap:6px 10px}.mcH{gap:5px}.mcH h2{font-size:19px}.mcH header p{font-size:14px}.mcH footer .mcGit,.mcH footer .hz{min-height:46px;font-size:16px}.mcH footer .hz b{display:inline;font-size:17px;margin-right:6px}
    .mcS{right:auto;width:57vw;max-width:none;top:calc(8px + var(--u));bottom:calc(8px + var(--a));max-height:none;padding:8px 12px 12px;animation-name:mcGelS}.mcS .du{font-size:14px;padding:4px 10px;margin-bottom:5px}.mcS .du i{font-size:20px}
    .mcS .q{font-size:26px}.mcS .q.or{font-size:20px}.mcS .q.long{font-size:17px}.mcC{gap:8px;margin-top:8px}.mcC button{min-height:54px;font-size:22px}.mcC.uz{grid-template-columns:1fr 1fr}.mcC.uz button{font-size:16px;min-height:54px;padding:5px 9px}
    .mcS .so .ingS .ingB,.mcS .so .ingS .ingB.kc{min-height:54px}.mcS .vis svg,.mcS .vis img{max-height:30vh}.soru .mcUst{left:auto;right:10px;width:calc(43vw - 26px)}.soru .mcYl{display:none}.soru .mcUst{justify-content:flex-end}
    .mcG .alt{left:auto;right:10px;width:54vw;margin:0;max-height:calc(100% - 16px)}.mcG .bas{right:58vw;left:64px}.mcG .bas b{font-size:21px}.mcG .hik{font-size:16px;margin-bottom:6px}.mcGit{min-height:50px;font-size:20px}#mcM{top:14%}.mcKaz{top:18%;font-size:90px}
  }
  @keyframes mcGelS{from{transform:translateX(-60px);opacity:0}}
  @media (max-height:640px) and (orientation:portrait){.mcS .du{font-size:15px;padding:5px 10px;margin-bottom:5px}.mcC{margin-top:8px;gap:8px}.mcC button{min-height:60px}.mcC.uz button{min-height:50px;padding:5px 12px}.mcG .hik{font-size:16px;margin-bottom:7px}.mcG .bas b{font-size:23px}}
  @media (max-width:350px){.mcYl i{width:27px;height:27px;font-size:14px}.mcSus button{font-size:18px}.mcHz{grid-template-columns:repeat(3,1fr)}}
  @media (prefers-reduced-motion:reduce){#mcM.on{animation-name:mcSol}@keyframes mcSol{0%,88%{opacity:1}100%{opacity:0}}.mcKaz{animation-name:mcSol}.mcS,.mcHy button.si,.mcS .cal{animation:none}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- ses: yürüyüşte hafif müzik, soruda sessizlik
  const NOTA = [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5], BASLAR = [0, -3, -7, -5];
  let ezgi = { t: 0, i: 0 };
  function ton(f, z, s, tip, g) { try { const o = AC.createOscillator(), k = AC.createGain(); o.type = tip; o.frequency.value = f; k.gain.setValueAtTime(g, z); k.gain.exponentialRampToValueAtTime(.0004, z + s); o.connect(k); k.connect(AC.destination); o.start(z); o.stop(z + s); } catch (e) {} }
  const cal = (f, s, tip, g) => { if (S.sound && AC) ton(f, AC.currentTime, s, tip || 'sine', g || .1); };
  const dizi = (L, ara, s, tip, g) => L.forEach((f, i) => setTimeout(() => cal(f, s, tip, g), i * ara));
  function muzik() {
    if (!S.sound || o.M.muz === 0 || !AC || AC.state !== 'running' || !['yuru', 'binis', 'giris'].includes(o.durum) || konusuyor()) return; const s = AC.currentTime, adim = o.durum === 'binis' ? .17 : .27; if (ezgi.t < s) ezgi.t = s + .05;
    while (ezgi.t < s + .15) { const i = ezgi.i++, kok = (o.karanlik ? 220 : 262) * Math.pow(2, BASLAR[(i >> 4) % 4] / 12); if (i % 2 === 0 || i % 16 > 11) ton(kok * Math.pow(2, NOTA[(i * 3 + (i >> 3)) % 16] / 12), ezgi.t, .26, 'triangle', .035); if (i % 4 === 0) ton(kok / 2, ezgi.t, .34, 'sine', .055); ezgi.t += adim; }
  }
  const sus = () => { window.soruOku && soruOku.sus(); window.DERS && DERS.sus && DERS.sus(); };
  const konusuyor = () => { try { return 'speechSynthesis' in window && speechSynthesis.speaking; } catch (e) { return false; } };
  // İngilizce/Almanca parçayı uygulamanın kendi dinleme düğmesiyle çaldır
  const soyle = d => { const b = document.createElement('button'); b.hidden = true; Object.assign(b.dataset, { en: d.en }); if (d.kisi) b.dataset.kisi = d.kisi; o.kok.appendChild(b); b.click(); b.remove(); };

  // ---------------------------------------------------------------- soru hazırlama
  const duz = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const Y = { F, sg, yaz: v => (Number.isInteger(v) ? sg(v) : dec(v)) };
  function soruUret(ti, d, gorulen) {
    const G = sinif(TOPICS[ti]), L = [ti, ...K.karis(TOPICS.map((t, i) => i).filter(i => i !== ti && sinif(TOPICS[i]) === G && unlocked(i)), Math.random)]; let yedek = null;
    for (const k of L) {                                          // konuda seçenekli soru yoksa aynı sınıfın başka konusu sorulur
      for (let i = 0; i < 40; i++) {
        let q; try { q = TOPICS[k].gen(d); } catch (e) { continue; }
        const s = q && q.q && K.secenek(q, Math.random, Y, G >= 6); if (!s) continue;
        const iz = duz(q.q) + '|' + (q.vis || '') + '|' + ((/data-en="([^"]*)/.exec(q.q) || [])[1] || ''), uz = duz(q.q).length, y = { q, s, ti: k, iz, uz }; if (!yedek || uz < yedek.uz) yedek = y;
        if (gorulen.has(iz) || (uz > 320 && i < 12)) continue; gorulen.add(iz); return y;
      }
      if (yedek) return yedek;
    }
    return null;
  }

  // =========================================================
  let o = null; const GORULEN = new Set();                         // o: açık oyun
  async function ac(ti, bolum) {
    const kok = document.createElement('div'); kok.id = 'mc'; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-label', 'Safari Keşfi');
    kok.innerHTML = '<canvas></canvas><div id="mcU"></div><div id="mcM" role="status" aria-live="polite"></div>';
    const m = MM.kur(kok.querySelector('canvas')); if (!m) return false;
    document.body.appendChild(kok); document.body.classList.add('mcAc'); stopTimer();
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (e) {}
    const isaret = { oy: true }; Q = isaret;                      // öteki modüller "tur sürüyor" bilsin
    o = { kok, m, isaret, M: macera.kayit(), U: kok.querySelector('#mcU'), msg: kok.querySelector('#mcM'), ag: {}, na: {}, dunya: {}, parca: [], durum: 'harita', t: 0, son: performance.now(), oran: Math.min(devicePixelRatio || 1, 2), olc: [], X: MM.birim(), h0: 0, h1: 0, hT: 1, d: 0, L: [], iz: [], sev: 0, faz: 0, zy: 0, zv: 0, yavru: 0, odak: document.activeElement };
    m.boyut(o.oran); o.ag.golge = m.nesne('golge'); o.ag.kabarcik = m.ag(kesif('kubbe', {}));
    dinle(); hayvan(ti); const k = yol(), s = Math.max(0, K.sirada(k)); bolumKur(bolum >= 0 ? bolum : k.ara ? k.ara.b : s);
    const ben = o; requestAnimationFrame(function f(z) { if (o !== ben) return; try { kare(z); } catch (e) { console.error('macera', e); return bitir(); } requestAnimationFrame(f); });
    bolum >= 0 ? giris() : harita(); return true;
  }
  function kapat() {
    if (!o) return; const e = o; o = null; clearInterval(e.sesT); e.birak.forEach(f => f()); e.m.birak(); e.kok.remove(); document.body.classList.remove('mcAc'); sus(); if (Q === e.isaret) Q = null;
    if (e.odak && e.odak.isConnected) e.odak.focus({ preventScroll: true });
  }
  const yol = () => K.yolculuk(o.M, sinif(TOPICS[o.ti]));
  const kesif = (ad, r) => { const A = new MM.Ag(); MM.KESIF[ad](A, r); return A; };
  function hayvan(ti) {
    const t = TOPICS[ti], m = o.m; o.ti = ti; o.t0 = t; o.mod = K.mod(t.emoji);
    m.sil(o.hg); o.hy = MM.hayvanKur(t.emoji, o.M.s); o.hg = m.ag(o.hy.ag); const sn = o.hy.ag.sinir(); o.hy.gen = Math.max(sn[1][0] - sn[0][0], sn[1][2] - sn[0][2]) * o.hy.s; o.hy.ag = null; m.sil(o.bg);
    const b = MM.hayvanKur(t.emoji); o.bg = m.ag(b.ag); m.sil(o.ag.yem); o.ag.yem = m.nesne(o.hy.yem);   // yavrular süssüzdür
    o.zemin = o.hy.adim === 'yengec' || o.mod === 'kos' ? 0 : o.mod === 'uc' ? .75 : .5;
  }
  function bolumKur(i) {
    const B = BOLUM[i], m = o.m, ad = B.dunya; o.b = i; o.B = B; o.su = ad === 'deniz';
    if (o.dAd !== ad) { Object.values(o.dunya).forEach(m.sil); o.dAd = ad; o.dunya = { 0: m.ag(MM.dunyaKur(ad, 0)), u: m.ag(MM.ufukKur(ad)) }; o.kur = [1, 2, 3]; }
    Object.values(o.na).forEach(m.sil); o.na = {}; const r = { ...B.renk, k: B.kristal || '#ffffff' }, n = (k, ad2, r2) => { if (!o.na[k]) o.na[k] = m.ag(kesif(ad2 || k, r2 || r)); };
    B.d.forEach(([t]) => {
      if (t === 'kapi' || t === 'kilit') { n('direk'); n('kanat'); if (t === 'kilit') n('kilit'); } else if (t === 'sandik') { n('sandik'); n('kapak'); } else if (t === 'kopru') { n('dere'); n('tahta'); } else if (t === 'kaya') { n('kaya'); n('parca'); } else if (t === 'yavru') n('kafes');
      else if (t === 'fener') { n('lamba'); n('alev'); } else if (t === 'bekci') n('bekci'); else if (t === 'kristal') { n('altar'); n('kubbe'); n('kristal'); } else if (t === 'fenerkule') { n('kule'); n('alev'); n('gokkusagi'); BOLUM.slice(0, 7).forEach((x, k) => n('k' + k, 'kristal', { k: x.kristal })); }
      else if (MM.ARAC[t]) { const A = new MM.Ag(); MM.ARAC[t].kur(A); o.na[t] = m.ag(A); }
    });
    o.h0 = o.h1 = B.saat; o.hT = 1; o.karanlik = 0;
  }

  // ---------------------------------------------------------------- harita
  function harita() {
    sus(); o.durum = 'harita'; o.kok.classList.remove('soru'); const k = yol(), s = K.sirada(k), hz = hazineler(), G = sinif(o.t0);
    const soz = s < 0 ? 'Fener ışıl ışıl! Daha zor sorularla Altın Yolculuk seni bekliyor.' : s === 0 ? 'Gökkuşağı Feneri söndü! Yedi kristali bul, feneri yeniden yak.' : s === 7 ? 'Yedi kristal tamam. Haydi feneri yakalım!' : `${s} kristal bulundu, ${7 - s} kristal kaldı.`;
    o.U.innerHTML = `<div class="mcH"><header><button class="mcDg" id="mcX" aria-label="Kapat">✖</button><div><h2>${k.t ? '🌟 Altın Yolculuk' : 'Gökkuşağı Feneri'}</h2><p>${soz}</p></div><span style="width:48px;flex:none;text-align:center;font-weight:800;font-size:14px;line-height:1.1">${G ? `${G}.<br>sınıf` : ''}</span></header>
      <div class="mcHy"><svg aria-hidden="true"><polyline fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 15"/></svg></div>
      <footer><button class="hz" id="mcHz"><b>🎒 ${hz.filter(e => e[2]).length}/${hz.length}</b>Hazinelerim</button><button class="mcGit" id="mcGo">${s < 0 ? '🌟 Altın Yolculuğa başla' : `${k.ara && k.ara.b === s ? 'Devam et' : 'Haydi'}: ${s + 1}. bölüm ▶`}</button></footer></div>`;
    const Hy = o.U.querySelector('.mcHy'), q = e => o.U.querySelector(e), dort = getComputedStyle(Hy).gridTemplateColumns.split(' ').length > 2, N = dort ? 4 : 2, sut = i => { const r = Math.floor(i / N), c = i % N; return [r + 1, (r % 2 ? N - 1 - c : c) + 1]; };
    BOLUM.forEach((B, i) => {
      const b = document.createElement('button'), a = K.acik(k, i), y = k.b[i] || 0, [r, c] = sut(i); b.style.gridRow = r; b.style.gridColumn = c; b.className = i === s ? 'si' : a ? '' : 'kp'; b.setAttribute('aria-disabled', !a);
      b.setAttribute('aria-label', `${i + 1}. bölüm, ${B.ad}${y ? `, ${y} yıldız` : a ? '' : ', kilitli'}`);
      b.innerHTML = `${y && B.kristal ? `<u style="background:${B.kristal}"></u>` : ''}${i === s ? `<span class="hv">${o.t0.emoji}</span>` : ''}<i>${K.YER[i][0]}</i><b>${B.ad}</b><small>${y ? '⭐'.repeat(y) + '☆'.repeat(3 - y) : ''}</small>`;
      b.onclick = () => { if (!a) { cal(220, .12, 'triangle', .1); return pencere(`<div style="font-size:48px">🔒</div><h2>${B.ad}</h2><p>Buraya varmak için önce <b>${BOLUM[i - 1].ad}</b> bölümünü bitir.</p><button class="btn green" id="mcV">Tamam</button>`, 1); } sndTap(); bolumKur(i); giris(); }; Hy.appendChild(b);
    });
    const ciz = () => { if (!Hy.isConnected) return; const R = Hy.getBoundingClientRect(); Hy.querySelector('polyline').setAttribute('points', [...Hy.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return `${r.left + r.width / 2 - R.left},${r.top + r.height / 2 - R.top}`; }).join(' ')); }; requestAnimationFrame(ciz);
    q('#mcX').onclick = kapat; q('#mcHz').onclick = () => { sndTap(); pencere(`<h2>🎒 Hazinelerim</h2><div class="mcHz">${hz.map(e => `<div class="${e[2] ? '' : 'yok'}"><b>${e[0]}</b>${e[2] ? e[1] : '?'}</div>`).join('')}</div><p>${o.M.y ? `Şimdiye kadar <b>${o.M.y}</b> yavru kurtardın.` : 'Sandıkları aç, bölümleri bitir, çantanı doldur.'}</p><button class="btn green" id="mcV">Kapat</button>`, 1); };
    q('#mcGo').onclick = () => { sndTap(); if (s < 0) { k.b = {}; k.t++; delete k.ara; save(); bolumKur(0); return harita(); } bolumKur(s); giris(); }; q('#mcGo').focus({ preventScroll: true });
  }
  const hazineler = () => { const L = []; BOLUM.forEach((B, i) => { B.d.forEach(d => d[3] && L.push([d[3][0], d[3][1], !!o.M.h[d[3][2]]])); L.push([B.oyuncak[0], B.oyuncak[1], !!o.M.h['o' + i]]); }); return L; };

  // ---------------------------------------------------------------- bölüm girişi: hikâye, soruların konusu (hayvan) ve süs
  function giris() {
    sus(); o.durum = 'bekle'; o.d = 0; o.L = []; o.parca = []; o.yavru = 0; o.sev = 0; const t = o.t0, G = sinif(t), L = TOPICS.map((x, i) => i).filter(i => sinif(TOPICS[i]) === G && (i === o.ti || unlocked(i))), k = L.indexOf(o.ti), y = o.M.y, B = o.B, K0 = yol(), ara = K0.ara && K0.ara.b === o.b ? K0.ara.i : 0;
    o.U.innerHTML = `<div class="mcG"><div class="mcUst"><button class="mcDg" id="mcX" aria-label="Haritaya dön">🗺️</button></div>
      <div class="bas"><span>${o.b + 1}. bölüm</span><b>${B.ad}</b></div>
      <div class="alt"><p class="hik">${B.giris}</p>
        <div class="ad">${L.length > 1 ? '<button class="ok" id="mcL" aria-label="Önceki konu">◀</button>' : ''}<div><h2>${t.emoji} ${t.animal}</h2><p>Sorular: <b>${t.name}</b></p></div>${L.length > 1 ? '<button class="ok" id="mcR" aria-label="Sonraki konu">▶</button>' : ''}</div>
        <div class="mcSus" role="group" aria-label="Süs seç"><button data-s="" class="${o.M.s ? '' : 'on'}" aria-pressed="${!o.M.s}">${t.emoji}<small>Sade</small></button>${K.SUS.map(s => `<button data-s="${s[0]}" class="${o.M.s === s[0] ? 'on' : ''}" aria-pressed="${o.M.s === s[0]}" aria-disabled="${y < s[2]}" aria-label="${s[3]}${y < s[2] ? `, ${s[2]} yavruda açılır` : ''}">${s[1]}<small>${y < s[2] ? `🔒 ${s[2]}` : 'Tak'}</small></button>`).join('')}</div>
        <p id="mcB">${y ? `Kurtardığın yavru: <b>${y}</b>. Yavrular süs açar.` : 'Kurtardığın her yavru yeni bir süse yaklaştırır.'}</p>
        <button class="mcGit" id="mcGo">${ara ? `${ara + 1}. duraktan devam et` : 'Yola çık'} ▶</button></div></div>`;
    const q = s => o.U.querySelector(s), git = d => { sndTap(); hayvan(L[(k + d + L.length) % L.length]); giris(); };
    q('#mcX').onclick = () => { sndTap(); harita(); }; if (q('#mcL')) { q('#mcL').onclick = () => git(-1); q('#mcR').onclick = () => git(1); }
    o.U.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const s = K.SUS.find(e => e[0] === b.dataset.s); if (s && y < s[2]) { sndTap(); q('#mcB').innerHTML = `<b>${s[3]}</b> için ${s[2] - y} yavru daha kurtar.`; return; }
      sndOk(); o.M.s = b.dataset.s || undefined; save(); hayvan(o.ti); giris(); o.sev = 1;
    });
    q('#mcGo').onclick = basla; q('#mcGo').focus({ preventScroll: true }); yerlestir(q('.alt'));
  }
  const yatay = () => o.kok.clientWidth > o.kok.clientHeight && o.kok.clientHeight < 520;
  // Sahneyi kartın boş bıraktığı yere kaydır
  function yerlestir(e) { const H = o.kok.clientHeight; if (!e) { o.kayH = o.yanH = 0; return; } if (yatay()) { o.kayH = 0; o.yanH = e.offsetLeft > 40 ? -.54 : .56; } else { o.yanH = 0; o.kayH = kis((e.offsetHeight - 40) / H, 0, .74); } }

  // ---------------------------------------------------------------- yürüyüş
  function basla() {
    sndWin(); const k = yol(), ara = k.ara && k.ara.b === o.b ? k.ara : null; if (k.ara && !ara) delete k.ara;
    Object.assign(o, { durum: 'giris', gT: 0, d: 0, v: 0, i: ara ? ara.i : 0, ilk0: ara ? ara.ilk || 0 : 0, ilk: 0, dogru: 0, soruN: 0, parilti: 0, yavru: 0, yavruT: 0, yanlis: [], takildi: false, iz: [], sev: 0, bin: null, kayH: 0, yanH: 0 });
    o.L = []; let s = 15; o.B.d.forEach((d, i) => { if (i < o.i) return; const t = d[0]; o.L.push({ t, i, s: s + DUR[t][1], dur: s, u: 0 }); parilti(s - (i === o.i ? 9 : 15), s - 2); s += MM.ARAC[t] ? YOLCULUK + ARA + 4 : ARA; });
    if (o.B.d.slice(0, o.i).some(d => d[4] || d[0] === 'fener')) o.h0 = o.h1 = 0;
    ust(); ses();
  }
  function parilti(a, b) { for (let i = 0; i < 3; i++) o.L.push({ t: 'yem', s: a + (b - a) * (i + .4) / 3, x: (i % 2 ? 1 : -1) * (1.1 + Math.random() * 1.3), y: .9 + Math.random() * 1.1 }); }
  const ses = () => { clearInterval(o.sesT); o.sesT = setInterval(() => { if (!o) return; const k = konusuyor(); o.U.querySelectorAll('.mcS .ses,.mcS .so .ingB:not(.kc)').forEach(e => e.classList.toggle('cal', k)); }, 250); };
  function ust() {
    o.U.innerHTML = '<div class="mcUst"><button class="mcDg" id="mcD" aria-label="Mola">❚❚</button><div class="mcYl" id="mcYl"></div></div><div class="mcAlt" id="mcA"></div>'; o.U.querySelector('#mcD').onclick = mola; yaz();
  }
  function yaz() {
    const Yl = o.U.querySelector('#mcYl'), A = o.U.querySelector('#mcA'); if (!Yl) return;
    Yl.setAttribute('role', 'img'); Yl.setAttribute('aria-label', `${K.DURAK} durağın ${o.i} tanesi tamam`); Yl.innerHTML = o.B.d.map((d, i) => `<i class="${i < o.i ? 'ok' : i === o.i ? 'si' : ''}">${i < o.i ? '✓' : DUR[d[0]][0]}</i>`).join('');
    const es = o.B.d.slice(0, o.i).filter(d => d[3]).map(d => d[3][0]).join(''); A.innerHTML = `<div class="mcKp">${YEM[o.hy.yem] || '🍎'} ${o.parilti}</div>${es ? `<div class="mcKp">🎒 ${es}</div>` : ''}${o.yavru ? `<div class="mcKp">🐾 ${o.yavru}</div>` : ''}`;
  }
  function mesaj(h) { const e = o.msg; e.innerHTML = h; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }

  // ---------------------------------------------------------------- soru kartı
  function sor(yeni) {
    const dr = o.dr, D = o.B.d[dr.i], s = soruUret(o.ti, K.zorluk(dr.i, o.takildi || yeni, yol().t), GORULEN); if (!s) return bitir();
    o.durum = 'soru'; o.q = s; o.dene = 0; o.v = 0; const q = s.q, eski = o.U.querySelector('.mcS'); if (eski) eski.remove(); o.kok.classList.add('soru'); o.msg.classList.remove('on');
    const U = s.s.map(c => duz(c.h)), enU = Math.max(...U.map(x => x.length)), gor = s.s.some(c => /<(svg|img)|emj|rsm/.test(c.h)), uz = !gor && enU > 15, n = s.s.length, uzun = duz(q.q).length, dinle = /data-en=/.test(q.q), duyu = !dinle && window.soruOku && soruOku.var();
    const e = document.createElement('div'); e.className = 'mcS'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Soru');
    e.innerHTML = `<div class="du"><i>${DUR[dr.t][0]}</i><span>${yeni ? 'Yeni soru geldi, bu sefer olacak!' : D[1]}</span></div>
      <div class="so"><div class="q ${uzun > 90 ? 'long' : uzun > 24 ? 'or' : ''}">${q.q}</div>${q.sub ? `<div class="sb">${q.sub}</div>` : ''}${q.vis ? `<div class="vis">${q.vis}</div>` : ''}${duyu ? '<button class="ses kc" id="mcDn">🔊 Soruyu dinle</button>' : ''}</div>
      <div class="mcC ${uz ? 'uz' : enU > 6 && !gor ? 'or' : ''}" style="--n:${n === 4 ? (yatay() && enU < 7 ? 4 : 2) : enU > 9 && !gor ? 1 : n}" role="group" aria-label="Cevabını seç">${s.s.map((c, k) => `<button data-k="${k}">${uz ? `<em>${'ABCD'[k]}</em>` : ''}<span>${c.h}</span></button>`).join('')}</div><div id="mcFb" aria-live="polite"></div>`;
    o.U.appendChild(e); e.querySelectorAll('.mcC button').forEach(b => b.onclick = ev => { ev.stopPropagation(); cevap(+b.dataset.k, b); });
    e.querySelectorAll('.mcC [data-en]').forEach(x => { x.removeAttribute('data-en'); });   // seçeneğe dokunmak seçmektir; ses soru düğmelerindedir
    if (duyu) e.querySelector('#mcDn').onclick = () => { sus(); soruOku.oku(q); };
    const oto = e.querySelector('[data-oto]'); if (oto) oto.removeAttribute('data-oto'); const ben = s;
    setTimeout(() => { if (!o || o.q !== ben || o.durmus || o.durum !== 'soru' || !S.sound) return; if (oto) soyle(oto.dataset); else if (duyu && otoOku()) soruOku.oku(q); }, 500);
    if (e.scrollWidth > e.clientWidth + 1) e.querySelector('.so').style.zoom = Math.max(.6, (e.clientWidth - 30) / (e.scrollWidth - 14));   // dar ekranda geniş şekil küçülür
    if (e.scrollHeight > e.clientHeight + 2) e.classList.add('sik');
    const A = o.U.querySelector('#mcA'); if (A) A.style.opacity = 0; yerlestir(e); cal(523, .12); cal(784, .2);
  }
  const otoOku = () => (o.M.oku === undefined ? sinif(o.t0) > 0 && sinif(o.t0) <= 2 : !!o.M.oku);   // 1 ve 2. sınıfta soru kendiliğinden okunur
  function cevap(k, b) {
    if (o.durum !== 'soru' || o.durmus || b.disabled) return; const s = o.q, q = s.q, t = TOPICS[s.ti], ok = s.s[k].ok, Fb = o.U.querySelector('#mcFb'), C = o.U.querySelectorAll('.mcC button'); sus();
    if (o.dene === 0) { const st = S.stats[t.id] || (S.stats[t.id] = { c: 0, w: 0 }); ok ? st.c++ : st.w++; if (!o.dr.soru) { o.dr.soru = 1; o.soruN++; if (ok) o.ilk++; } }
    const kaydir = () => { const E = o && o.U.querySelector('.mcS'); if (E) { yerlestir(E); E.scrollTo({ top: E.scrollHeight, behavior: AZ ? 'auto' : 'smooth' }); } };
    if (ok) {
      b.classList.add('ok'); C.forEach(x => { x.disabled = true; }); o.dogru++; o.takildi = o.dene > 0 || o.dr.n > 0; o.sev = 1; o.durum = 'bildi'; dizi([660, 880, 1100, 1320], 70, .16, 'sine', .12);
      Fb.className = 'mcF ok'; Fb.textContent = `✓ ${OVGU[Math.floor(Math.random() * OVGU.length)]}`; kaydir(); save();
      const x = document.createElement('div'); x.innerHTML = q.exp || ''; const y = x.querySelector('[data-en]'); if (y && S.sound) setTimeout(() => o && o.q === s && soyle(y.dataset), 380);   // yabancı dilde doğrusu duyulur
      return setTimeout(() => o && o.q === s && ac_(), y ? 1900 : 1000);
    }
    b.classList.add('yn'); b.disabled = true; o.dene++; sndBad(); const kalan = [...C].filter(x => !x.disabled).length;
    if (o.dene === 1 && kalan > 1) { Fb.className = 'mcF'; Fb.innerHTML = `<b>💡 Olmadı, bir daha dene</b>${q.hint || (/data-en=/.test(q.q) ? 'Bir kez daha dinle, sonra seç.' : 'Soruyu yavaşça yeniden oku, sonra seç.')}`; save(); return kaydir(); }
    C.forEach((x, i) => { x.disabled = true; if (s.s[i].ok) x.classList.add('ok'); }); o.durum = 'cozum'; o.dr.n = (o.dr.n || 0) + 1; const yardim = o.dr.n >= 2;
    S.mistakes.unshift({ t: t.name, e: t.emoji, q: q.q + (q.vis && q.vis.startsWith('<div class="fbar') ? q.vis : ''), a: answerText(q), x: q.exp }); S.mistakes = S.mistakes.slice(0, 40); o.yanlis.push({ q: q.q, vis: q.vis, a: answerText(q), x: q.exp }); save();
    Fb.className = 'mcF'; Fb.innerHTML = `<b>Doğrusu: ${answerText(q)}</b>${q.exp && duz(q.exp) !== duz(answerText(q)) ? `<div class="steps">${q.exp}</div>` : ''}<button class="btn green" id="mcN">${yardim ? '🤝 Yavrular yardım etsin, geçelim' : 'Anladım, yeni soru gelsin'}</button>`;
    o.U.querySelector('#mcN').onclick = () => { sndTap(); sus(); if (yardim) { o.takildi = true; ac_(); } else sor(true); }; kaydir();
  }
  // Yol açılır
  function ac_() {
    const E = o.U.querySelector('.mcS'), dr = o.dr, D = o.B.d[dr.i], A = o.U.querySelector('#mcA'); if (E) E.remove(); if (A) A.style.opacity = 1; o.kok.classList.remove('soru'); sus(); yerlestir(null); o.q = null; o.durum = 'olay'; o.oT = 0; dr.ac = 1; mesaj(`<small>${D[2]}</small>`);
    const t = dr.t; if (t === 'kapi' || t === 'kilit') { cal(140, .5, 'sawtooth', .04); dizi([392, 523, 659], 220, .25, 'triangle', .09); } else if (t === 'kaya') { dizi([90, 70, 55], 90, .3, 'square', .1); } else if (t === 'kopru') dizi([330, 370, 415, 440, 494, 554, 587], 230, .12, 'triangle', .1); else if (t === 'fener') dizi([523, 587, 659, 784, 880, 1047], 300, .3, 'sine', .09); else if (t === 'bekci') dizi([196, 147, 196, 262], 260, .25, 'triangle', .12); else if (t === 'kristal' || t === 'fenerkule') dizi([523, 659, 784, 1047, 1319, 1568], 170, .5, 'sine', .1); else if (!MM.ARAC[t]) dizi([523, 784, 1047], 140, .25, 'triangle', .1);
    if (D[3]) { o.M.h[D[3][2]] = 1; setTimeout(() => { if (o && o.dr === dr) { const e = document.createElement('div'); e.className = 'mcKaz'; e.textContent = D[3][0]; o.U.appendChild(e); setTimeout(() => e.remove(), 2300); } }, 500); }
    if (t === 'fener') { o.h0 = o.h1; o.h1 = o.B.dunya === 'buyu' ? 3 : 0; o.hT = 0; o.karanlik = 0; }
    if (t === 'fenerkule') { o.h0 = o.h1; o.h1 = 0; o.hT = 0; }
  }
  function durakBitti() {
    const dr = o.dr, k = yol(); o.i = dr.i + 1; dr.bit = 1; if (o.i < K.DURAK) k.ara = { b: o.b, i: o.i, ilk: o.ilk0 + o.ilk }; save(); yaz();
    if (o.i >= K.DURAK) { o.durum = 'son'; return setTimeout(() => o && bitir(true), 900); }
    o.durum = 'yuru'; if ((o.B.d[o.i] || [])[4] === 'karanlik') { o.h0 = o.h1; o.h1 = 2; o.hT = 0; o.karanlik = 1; }
  }

  function pencere(h, kapanir) { pencereKapat(); o.durmus = true; o.U.insertAdjacentHTML('beforeend', `<div class="mcP" id="mcP"><div>${h}</div></div>`); const b = o.U.querySelector('#mcP .btn'); if (b) b.focus({ preventScroll: true }); if (kapanir) { o.U.querySelector('#mcV').onclick = pencereKapat; o.U.querySelector('#mcP').onclick = e => { if (e.target.id === 'mcP') pencereKapat(); }; } }
  function pencereKapat() { const p = o.U.querySelector('#mcP'); if (p) p.remove(); o.durmus = false; }
  function mola() {
    if (!o || o.durmus || ['harita', 'bekle', 'son'].includes(o.durum)) return; sus();
    pencere(`<h2>Mola</h2><p>${o.b + 1}. bölüm · ${o.i}/${K.DURAK} durak tamam</p><button class="btn green" id="mcV">▶ Devam et</button><button class="btn ghost" id="mcOk"></button><button class="btn ghost" id="mcMz"></button><button class="btn ghost" id="mcBt">⛺ Kamp kur ve çık</button>`, 1);
    const q = s => o.U.querySelector(s), y = () => { q('#mcMz').textContent = o.M.muz === 0 ? '🎵 Müziği aç' : '🔇 Müziği kapat'; q('#mcOk').textContent = otoOku() ? '🔊 Soruları kendiliğinden okuma' : '🔊 Soruları bana oku'; }; y();
    if (!(window.soruOku && soruOku.var())) q('#mcOk').remove(); else q('#mcOk').onclick = () => { o.M.oku = otoOku() ? 0 : 1; save(); y(); };
    q('#mcMz').onclick = () => { o.M.muz = o.M.muz === 0 ? 1 : 0; save(); if (q('#mcOk')) y(); else q('#mcMz').textContent = o.M.muz === 0 ? '🎵 Müziği aç' : '🔇 Müziği kapat'; }; q('#mcBt').onclick = () => bitir();
  }
  function bitir(tam) {
    if (!o) return; const r = { ti: o.ti, b: o.b, B: o.B, tam: !!tam, soru: o.soruN || 0, dogru: Math.min(o.dogru || 0, o.soruN || 0), ilk: o.ilk || 0, parilti: o.parilti || 0, yavru: o.yavru || 0, yanlis: o.yanlis || [] };
    if (tam) { r.soru = K.DURAK; r.ilk = Math.min(K.DURAK, o.ilk0 + o.ilk); r.dogru = Math.max(r.ilk, Math.min(K.DURAK, o.ilk0 + r.dogru)); }
    kapat(); if (r.soru) macera.bitti(r); else home();
  }

  function patla(x, y, z, n, R1, h) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.2 - .2, g = h * (.4 + Math.random() * .6); o.parca.push({ x, y, z, vx: Math.cos(a) * g * .7, vy: b * g + 2, vz: Math.sin(a) * g * .5, g: o.su ? 2 : 9, b: .1 + Math.random() * .13, r: MM.rgb(R1[i % R1.length]), a: 1, o: .8 + Math.random() * .5 }); } }

  // ---------------------------------------------------------------- dokunma ve tuşlar: parıltı topla, hayvanı zıplat
  function topla(e) { if (e.bit) return; e.bit = 1; o.parilti++; cal(740 + o.parilti % 6 * 60, .1, 'sine', .08); patla(e.x, e.y, o.d - e.s, 14, ['#fff3a8', '#ffffff', '#ffd43b'], 3.4); yaz(); }
  function dokun(px, py) {
    if (!o || o.durmus || !['yuru', 'giris', 'binis', 'olay'].includes(o.durum)) { if (o && o.durum === 'bekle') { o.sev = 1; cal(520, .14, 'sine', .07); } return; }
    let en = null, eu = 1e9; for (const e of o.L) { if (e.t !== 'yem' || e.bit) continue; const z = o.d - e.s; if (z < -26 || z > 2) continue; const q = o.m.ekran(e.x, e.y, z); if (!q) continue; const u = Math.hypot(q[0] - px, q[1] - py); if (u < Math.max(46, q[2] * .7) && u < eu) { eu = u; en = e; } }
    if (en) return topla(en); if (o.zy <= .01 && o.durum !== 'binis') { o.zv = 5.6; cal(520, .14, 'sine', .07); }
  }
  function dinle() {
    const k = o.kok, B = []; o.birak = B; const ekle = (h, t, f, a) => { h.addEventListener(t, f, a); B.push(() => h.removeEventListener(t, f, a)); };
    ['touchstart', 'touchmove', 'touchend'].forEach(t => ekle(k, t, e => e.stopPropagation(), { passive: true }));   // alttaki sayfanın ders kaydırması çalışmasın
    ekle(k.querySelector('canvas'), 'pointerdown', e => dokun(e.clientX, e.clientY));
    ekle(document, 'keydown', e => {
      if (!o || !$('modal').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return o.durmus ? pencereKapat() : o.durum === 'harita' ? kapat() : o.durum === 'bekle' ? harita() : mola(); }
      if (o.durmus) return; if (o.durum === 'bekle' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const b = o.U.querySelector(e.key === 'ArrowLeft' ? '#mcL' : '#mcR'); b && b.click(); return e.preventDefault(); }
      if (o.durum === 'soru' && /^[1-4a-dA-D]$/.test(e.key)) { const b = o.U.querySelectorAll('.mcC button')[/\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase())]; b && b.click(); return e.preventDefault(); }
      if ((e.key === ' ' || e.key === 'ArrowUp') && ['yuru', 'giris', 'binis'].includes(o.durum) && e.target.tagName !== 'BUTTON') { e.preventDefault(); const y = o.L.filter(x => x.t === 'yem' && !x.bit && o.d - x.s > -14 && o.d - x.s < 1)[0]; y ? topla(y) : dokun(-999, -999); }
    }, true);
    ekle(document, 'visibilitychange', () => { if (document.hidden) { sus(); mola(); } });
    ekle(window, 'resize', () => { o.m.boyut(o.oran); if (o.durum === 'harita' && !o.durmus) harita(); else if (o.U.querySelector('.mcS,.mcG .alt')) yerlestir(o.U.querySelector('.mcS,.mcG .alt')); });
    ekle(k.querySelector('canvas'), 'webglcontextlost', e => { e.preventDefault(); if (o) bitir(); });
  }

  // =========================================================
  //                      KARE
  // =========================================================
  function kare(simdi) {
    const ham = (simdi - o.son) / 1000; o.son = simdi; const dt = Math.min(.3, Math.max(.001, ham));
    if (o.kur && o.kur.length) { const k = o.kur.shift(); o.dunya[k] = o.m.ag(MM.dunyaKur(o.dAd, k)); }                 // dünya çeşitleri kare kare hazırlanır
    else if (ham < .2) { o.olc.push(ham); if (o.olc.length >= 50) { const a = o.olc.sort((x, y) => x - y)[25]; o.olc = []; if (a > .024 && o.oran > .7) { o.oran = Math.max(.7, o.oran * .8); o.m.boyut(o.oran); } } }   // zorlanan cihazda çözünürlük düşer
    for (let k = dt; k > 0 && o && !o.durmus; k -= .05) { const a = Math.min(.05, k); o.t += a; ilerle(a); }               // yavaş cihazda oyun ağır çekime girmez, kare atlar
    if (o && !o.durmus) muzik(); if (o) ciz(dt);
  }
  function ilerle(dt) {
    o.sev = Math.max(0, o.sev - dt / 1.2); o.hT = Math.min(1, o.hT + dt / 2.4); o.yavruT = Math.max(0, o.yavruT - dt * 1.3); ortam(dt);
    for (const p of o.parca) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + (p.s ? o.v || 0 : 0)) * dt; p.o -= dt; p.a = kis(p.o * 2, 0, p.A || 1); } o.parca = o.parca.filter(p => p.o > 0 && p.z < 7).slice(-240);
    if (o.zy > 0 || o.zv > 0) { o.zv -= 17 * dt; o.zy += o.zv * dt; if (o.zy <= 0) { o.zy = 0; o.zv = 0; } }
    if (o.durum === 'harita' || o.durum === 'bekle') { o.faz += dt * 4.6; o.v = 0; return; }
    let h = 0; const sira = o.L.find(e => e.dur && !e.bit);
    if (o.durum === 'giris') { o.gT += dt / 1.3; h = 4 * kis(o.gT, 0, 1); if (o.gT >= 1) { o.durum = 'yuru'; if (o.M.n < 3 && o.i === 0) mesaj(`<small>Yoldaki ${YEM[o.hy.yem] || '🍎'} parıltılarına dokun, topla!</small>`); } }
    else if (o.durum === 'yuru' && sira) { const k = sira.dur - o.d; h = k < 2.4 ? Math.max(.7, k * 1.9) : AZ ? 4 : 4.8; if (k <= .05) { h = o.v = 0; o.dr = sira; sor(); } }
    else if (o.durum === 'olay') olay(dt); else if (o.durum === 'binis') h = binis(dt);
    if (!o) return; o.v = yumusa(o.v, h, 5, dt); if (!h && o.v < .1) o.v = 0; o.d += o.v * dt; o.faz += dt * (3.2 + (o.durum === 'binis' ? 0 : o.v * 1.15));
    o.iz.unshift([o.d, o.zy]); if (o.iz.length > 200) o.iz.length = 200;
    if (o.mod === 'kos' && !o.su && o.v > 3 && o.durum === 'yuru' && Math.random() < dt * 6) toz(1);
    for (const e of o.L) if (e.t === 'yem' && !e.bit) { const z = o.d - e.s; if (o.durum === 'binis' && z > -1 && z < 1) topla(e); }
  }
  // Durağın açılma anı
  function olay(dt) {
    const dr = o.dr, t = dr.t, s = DUR[t][2], z = o.d - dr.s, u0 = dr.u; o.oT += dt; dr.u = kis(o.oT / s, 0, 1); const gec = x => u0 < x && dr.u >= x, R1 = ['#ffd43b', '#ffffff', '#ff8be0', '#7be0ff'];
    if (t === 'kaya' && gec(.3)) { patla(0, 1.2, z, 60, [o.B.renk.a, o.B.renk.b, '#ffffff'], 8); cal(70, .4, 'square', .12); }
    if (t === 'sandik' && gec(.25)) patla(1.5, 1, z, 44, R1, 5); if (t === 'yavru' && gec(.45)) { o.yavru++; o.yavruT = 1; patla(-1.5, .9, z, 36, ['#8be08b', '#ffffff', '#ffd43b'], 5); yaz(); }
    if (t === 'kristal') { if (gec(.3)) patla(0, 2, z, 60, [o.B.kristal, '#ffffff'], 7); if (gec(.7)) { patla(0, 2.6, z, 60, R1, 7); o.sev = 1; } } if (t === 'fenerkule') for (let i = 1; i < 9; i++) if (gec(i / 9)) { patla((i % 2 ? -1 : 1) * 2, 4 + i * .4, z, 26, [(BOLUM[i - 1] || {}).kristal || '#ffd43b', '#ffffff'], 7); o.sev = 1; }
    if (t === 'kopru' && Math.floor(u0 * 9) !== Math.floor(dr.u * 9)) patla(0, .3, z - 2.4 + dr.u * 4.8, 6, ['#d9b98a', '#ffffff'], 2);
    if (MM.ARAC[t]) { const k = kis(o.oT / 1, 0, 1); o.zy = Math.sin(k * Math.PI) * 1.5 + k * MM.ARAC[t].otur; o.zv = 0; o.d = dr.dur + (dr.s - dr.dur) * kay(k); if (k >= 1) { o.durum = 'binis'; o.bin = dr; o.bT = 0; o.zy = 0; dizi([392, 523, 659, 784], 90, .2, 'triangle', .1); } return; }
    if (dr.u >= 1) durakBitti();
  }
  // Araçla yolculuk: d ilerler, araç hayvanla birlikte gider; sonunda hayvan iner
  function binis(dt) {
    const dr = o.bin, t = dr.t; o.bT += dt; const g = kis((o.d - dr.s) / YOLCULUK, 0, 1); o.bU = Math.sin(Math.PI * kay(g)) * MM.ARAC[t].uc; if (!AZ && Math.random() < dt * 30) o.parca.push({ s: 1, x: (Math.random() - .5) * 1.6, y: .3 + o.bU + Math.random() * .4, z: 2.2, vx: (Math.random() - .5), vy: .5, vz: 1, g: 0, b: .2 + Math.random() * .25, r: MM.rgb(t === 'roket' ? ['#ffb02e', '#ff6f61', '#fff1a8'][Math.floor(Math.random() * 3)] : o.su ? '#e2f8ff' : t === 'hali' ? ['#ffd43b', '#ff8be0'][Math.floor(Math.random() * 2)] : '#ffffff'), a: .7, A: .7, o: .7 });
    if (g >= 1) { dr.son = o.d; o.bin = null; o.bU = 0; o.zy = MM.ARAC[t].otur; o.zv = 3.4; durakBitti(); return 4; } return g > .86 ? 5 : AZ ? 11 : 15;
  }
  const toz = n => { for (let i = 0; i < n; i++) o.parca.push({ s: 1, x: (Math.random() - .5) * .8, y: .1, z: .5, vx: (Math.random() - .5) * 1.2, vy: .7 + Math.random() * .6, vz: 0, g: 2.4, b: .14 + Math.random() * .16, r: MM.rgb(MM.DUNYA[o.dAd].kenar || '#ffffff'), a: .4, A: .35, o: .45 }); };
  // Havada süzülenler: polen/ateş böceği, kabarcık, kar
  function ortam(dt) {
    const kr = o.dAd === 'kar'; if (AZ || Math.random() > dt * (kr ? 34 : 13)) return; const g = o.h1 === 2, x = (Math.random() - .5) * 15, z = -4 - Math.random() * 22;
    if (o.su) o.parca.push({ s: 1, x, y: Math.random() * 1.5, z, vx: 0, vy: 1.1 + Math.random(), vz: 0, g: 0, b: .08 + Math.random() * .16, r: [226, 248, 255], a: .6, A: .6, o: 3.5 });
    else if (kr) o.parca.push({ s: 1, x, y: 5 + Math.random() * 2, z, vx: .4, vy: -1.5 - Math.random(), vz: 0, g: 0, b: .09 + Math.random() * .07, r: [255, 255, 255], a: .9, A: .9, o: 4 });
    else o.parca.push({ s: 1, x, y: .5 + Math.random() * 4.5, z, vx: .5, vy: g ? .25 : -.3, vz: 0, g: 0, b: g ? .15 : .09, r: MM.rgb(o.dAd === 'buyu' ? ['#ff8be0', '#8bf0ff', '#eaff8a'][Math.floor(Math.random() * 3)] : g ? '#eaff8a' : o.dAd === 'gok' ? '#ffffff' : ['#fff6c8', '#ffd0e0', '#ffffff'][Math.floor(Math.random() * 3)]), a: .8, A: .8, o: 3 });
  }

  // ---------------------------------------------------------------- çizim
  const P = MM.yer, KAM = ['ex', 'ey', 'ez', 'tx', 'ty', 'tz', 'fov'];
  function kamera(dt) {
    const en = o.m.en || .5, dar = en < .8, D = o.durum, boy = Math.max(1, o.hy.boy / 1.5), f = Math.min(1.16, 2 * Math.atan(kis(.3 / en, .42, .64))); let k;
    if (D === 'bekle' || D === 'harita') { const gz = (dar ? 5.4 : 5) * Math.max(1 + (boy - 1) * .55, dar ? kis(o.hy.gen / 2, 1, 1.5) : 1); k = [0, 1.9 * boy, gz, 0, .85 * boy + o.zemin * .6, 0, Math.min(.95, 2 * Math.atan(kis(.26 / en, .36, .52)))]; if (dar) k[2] *= 1.35; }
    else if (D === 'soru' || D === 'bildi' || D === 'cozum') { const ku = o.dr.t === 'fenerkule'; k = dar ? [1.2, 3.5, ku ? 12 : 8.6, 0, ku ? 3.4 : 1.5, -4, f] : [1.3, 3.1, ku ? 10 : 7.4, 0, ku ? 2.6 : 1.3, -4, Math.min(f, .9)]; }
    else if (D === 'binis') k = [dar ? 4.2 : 5.2, 3.2 + (o.bU || 0) * .9, dar ? 8.6 : 7.4, 0, 1.3 + (o.bU || 0) * .9, -2.4, f];
    else if ((D === 'olay' || D === 'son') && o.dr && (o.dr.t === 'kristal' || o.dr.t === 'fenerkule')) { const ku = o.dr.t === 'fenerkule', a = AZ ? 0 : Math.sin(o.oT * .45) * 1.6; k = [a, ku ? 3.2 : 2.7, ku ? 12 : 6, 0, ku ? 5.2 : 1.7, -5, f]; }
    else k = [1.5, 3.2, 7, .1, 1.25, -4.6, f];
    o.km = o.km || {}; const hz = D === 'bekle' || D === 'harita' ? 9 : 2.6; KAM.forEach((a, i) => { o.km[a] = o.km[a] === undefined ? k[i] : yumusa(o.km[a], k[i], hz, dt); });
    o.kayS = yumusa(o.kayS || 0, o.kayH || 0, 5, dt); o.yanS = yumusa(o.yanS || 0, o.yanH || 0, 5, dt); return { ...o.km, kay: o.kayS, yan: o.yanS };
  }
  function cizDurak(e, z, GL, SY) {
    const m = o.m, X = o.X, n = o.na, u = e.u, t = e.t, c = (a, x, y, zz, rx, ry, rz, s, sy, sz, p) => { P(X, x, y, zz, rx || 0, ry || 0, rz || 0, s === undefined ? 1 : s, sy, sz); m.ciz(a, X, p); }, bek = e === o.dr && !e.ac ? Math.sin(o.t * 3) : 0;
    if (t === 'kapi' || t === 'kilit') {
      c(n.direk, 0, 0, z); const k0 = t === 'kilit' ? kis(u * 2.3 - .7, 0, 1) : kis(u * 1.25, 0, 1), a = kay(k0) * 1.75 + bek * .012; c(n.kanat, -1.56, 0, z, 0, a); c(n.kanat, 1.56, 0, z, 0, -a, 0, -1, 1, 1); GL.push([0, 2.6, .5, 0, z]);
      if (t === 'kilit' && u < .5) { const q = kis(u * 3, 0, 1); c(n.kilit, 0, 1.55 - q * q * 1.5, z + .3, q * 1.2, 0, bek * .08, 1, 1, 1, { parlak: .8 }); }
    } else if (t === 'sandik') { c(n.sandik, 1.5, 0, z, 0, -.5, 0, 1.12 + bek * .015); const a = zip(kis(u * 1.8, 0, 1)) * 1.9, s = Math.sin(-.5), k = Math.cos(-.5), b = 1.12; c(n.kapak, 1.5 - .44 * b * s, .72 * b, z - .44 * b * k, -a, -.5, 0, b); GL.push([1.5, .95, .7, 0, z]); }
    else if (t === 'kopru') { c(n.dere, 0, 0, z, 0, 0, 0, 1, 1, 1, { parlak: .6 }); for (let i = 0; i < 9; i++) { const sabit = i === 0 || i === 8, q = sabit ? 1 : kis(u * 9 - i + .6, 0, 1); if (q <= 0) continue; const k = i - 4; c(n.tahta, 0, .12 + Math.cos(k / 4.4) * .34 + (1 - kay(q)) * 3.6, z - k * .68, (1 - q) * 1.4, sabit && !e.ac ? .14 : 0, 0); } }
    else if (t === 'yavru') { if (!e.bit && u < .46) { const s = .4 * (1 + Math.abs(Math.sin(o.t * 5)) * .05); yavruCiz(-1.5, Math.abs(Math.sin(o.t * 5)) * .12, z, s, 2.6); } const q = kis(u * 2.2, 0, 1); if (q < 1) c(n.kafes, -1.5, 0, z, 0, q * 2, 0, 1 + q * .5, Math.max(.02, 1 - q)); GL.push([-1.5, .9, .9, 0, z]); }
    else if (t === 'kaya') {
      if (u < .3) { const s = e.ac ? Math.sin(o.t * 60) * .05 : 0; c(n.kaya, s, 0, z); GL.push([0, 2.2, 1.2, 0, z]); } else for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = (u - .3) / .7, g = 2.3 + q * 2.6, y = Math.max(.25, 1 + q * 5 * (1 - q * 1.25) * (1 + i % 3 * .3)), x = Math.cos(a) * g; c(n.parca, (x < 0 ? -1 : 1) * Math.max(2.4, Math.abs(x)), y, z + Math.sin(a) * g * .7, a + q * 5, q * 4, 0, .7 + i % 3 * .25); }
    } else if (t === 'fener') { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = kis(u * 7 - i * 2 - (s > 0 ? 1 : 0), 0, 1), zz = z + 1.5 - i * 3.6; c(n.lamba, s * 2.1, 0, zz); if (q > 0 || e.bit) { const g = zip(e.bit ? 1 : q) * (1 + Math.sin(o.t * 9 + i) * .06); c(n.alev, s * 2.1, 2.25, zz, 0, 0, 0, g, g, g, { parlak: 1, beyaz: .35, sis: .2 }); SY.push(() => c(n.alev, s * 2.1, 2.25, zz, 0, 0, 0, 3.6 * g, 3 * g, 3.6 * g, { saydam: .2, parlak: 0, beyaz: .5, sis: .2 })); } GL.push([s * 2.1, .5, .5, 0, zz]); } }
    else if (t === 'bekci') { const q = kay(kis(u * 1.35 - .2, 0, 1)), y = Math.abs(Math.sin(q * Math.PI * 3)) * .28; c(n.bekci, q * 3.1, y + (bek + 1) * .03, z, 0, e.bit || q > .9 ? -.5 : 0, Math.sin(q * Math.PI * 6) * .09 + bek * .02, 1, 1 + bek * .012, 1); GL.push([q * 3.1, 1.7, 1.1, y, z]); }
    else if (t === 'kristal') {
      c(n.altar, 0, 0, z); const q = kay(kis(u * 2, 0, 1)), y = 1.95 + q * .9 + Math.sin(o.t * 2) * .06, s = (1 + q * .9) * .95; c(n.kristal, 0, y, z, 0, o.t * (1 + q * 2), 0, s, s, s, { parlak: 1, beyaz: .12 + Math.sin(o.t * 3) * .08, sis: .3 }); GL.push([0, 1.4, 1.4, 0, z]);
      SY.push(() => { c(n.kristal, 0, y, z, 0, -o.t, 0, s * 1.7, s * 1.7, s * 1.7, { saydam: .16, parlak: 0, beyaz: .5 }); if (q < 1) c(n.kubbe, 0, 1.95 + q * 3.2, z, 0, 0, 0, 1 - q * .4, undefined, undefined, { saydam: .3 * (1 - q), parlak: .8 }); });
    } else if (t === 'fenerkule') {
      const y = 7.2, q = kis(u * 1.1, 0, 1); c(n.kule, 0, 0, z); GL.push([0, 2.4, 2.4, 0, z]); for (let i = 0; i < 7; i++) { const g = kay(kis(q * 9 - i, 0, 1)), a = i / 7 * 6.283 + o.t * .7, R1 = 3.2 * (1 - g * .8), s = .9 * (1 - g * .35); c(n['k' + i], Math.cos(a) * R1, 2.6 + (y - 2.6) * g + Math.sin(o.t * 2 + i) * .1, z + 1.6 * (1 - g) + Math.sin(a) * R1, 0, o.t * 2, 0, s, s, s, { parlak: 1, beyaz: .15, sis: .2 }); }
      const l = kis(u * 2.4 - 1.4, 0, 1); if (l > 0) { c(n.gokkusagi, 0, -6, z - 62, 0, 0, 0, 1, kay(l), 1, { parlak: .2, sis: .25, beyaz: .1 }); c(n.alev, 0, y, z, 0, 0, 0, 3.4 * l, 3 * l, 3.4 * l, { parlak: 1, beyaz: .5, sis: .1 }); SY.push(() => { for (const k of [9, 15]) c(n.alev, 0, y, z, 0, 0, 0, k * l, k * l * .9, k * l, { saydam: .16, parlak: 0, beyaz: .6, sis: .1 }); }); }
    } else if (MM.ARAC[t]) { const b = o.bin === e, zz = b ? 0 : e.son ? o.d - e.son : z, y = b ? (o.bU || 0) + Math.sin(o.t * (MM.ARAC[t].uc ? 3 : 17)) * (MM.ARAC[t].uc ? .07 : .025) : MM.ARAC[t].uc > 1 && !e.son ? .12 + Math.sin(o.t * 2) * .06 : 0; if (zz < 9) { c(n[t], 0, y, zz, b && !AZ ? -Math.cos(Math.PI * kis((o.d - e.s) / YOLCULUK, 0, 1)) * .03 * MM.ARAC[t].uc : 0, 0, b ? Math.sin(o.t * 2) * .03 : 0); GL.push([0, 1.5, 2.1, y, zz]); } }
  }
  function yavruCiz(x, y, z, c, ry) { const hy = o.hy, q = MM.poz(hy, o.faz * 1.35 + x, { hava: 0, egil: 0, sevinc: o.sev, dur: o.v < .5 ? 1 : 0 }); P(o.X, x, y + o.zemin * .5 + q.y * hy.s * c + hy.y0 * c, z, q.rx * .8, ry || 0, q.rz, hy.s * c, hy.s * c * q.sy, hy.s * c); o.m.ciz(o.bg, o.X, { kemik: q.kemik, parlak: .5 }); }
  function ciz(dt) {
    const m = o.m, X = o.X, hy = o.hy, D = o.durum, G = D === 'bekle' || D === 'harita', d = o.d, k = kamera(dt), SY = [], GL = [];
    m.basla(k, MM.hava(o.su ? 'yuz' : 'kos', o.h0, o.h1, o.hT), { t: o.t, kivrim: AZ || G ? 0 : Math.sin(d * .012) * .0008, su: o.su, yol: d, sisSon: o.su ? 74 : 102 });
    // hayvan: köprüde ve araçta yükselir
    let yk = 0; for (const e of o.L) if (e.t === 'kopru' && (e.bit || e.ac)) { const z = (d - e.s) / 3.1; if (Math.abs(z) < 1) yk = Math.cos(z * 1.57) * .5; }
    const A = o.bin && MM.ARAC[o.bin.t], dur = G || A ? 1 : o.v < 1.5 ? 1 - o.v / 1.5 : 0, hav = o.zy > .15 && !A ? 1 : 0; o.hv = yumusa(o.hv || 0, hav, 12, dt);
    const gi = G ? 0 : D === 'giris' ? kay(kis(o.gT * 1.2, 0, 1)) : 1, son = D === 'son' || (D === 'olay' && ((o.dr.t === 'kristal' && o.dr.u > .7) || (o.dr.t === 'fenerkule' && o.dr.u > .75))); o.don = yumusa(o.don || 0, son ? Math.PI * .85 : 0, 4, dt);
    const ry = (G ? Math.PI + .42 + Math.sin(o.t * .6) * .4 : (1 - gi) * (Math.PI + .42)) + o.don, zp = o.sev > 0 ? Math.abs(Math.sin(o.sev * 9)) * .45 : 0, ar = A ? A.otur + (o.bU || 0) + Math.sin(o.t * (A.uc ? 3 : 17)) * (A.uc ? .07 : .025) : 0, by = o.zy + yk + ar + (A ? o.zemin * .25 : o.zemin) + (A ? zp * .5 : zp);
    const p = MM.poz(hy, o.faz, { hava: o.hv, egil: 0, sevinc: o.sev, dur }), s = hy.s; P(X, 0, by + p.y * s + hy.y0, hy.z0, p.rx * .8, ry, p.rz, s, s * p.sy, s); m.ciz(o.hg, X, { kemik: p.kemik, parlak: .45 }); GL.push([0, .42 + hy.uz * .16, hy.uz * .36, by, 0]);
    // denizde kara hayvanı hava kabarcığında, karada deniz hayvanı su kabarcığında gezer
    if ((o.mod === 'yuz') !== !!o.su) { const r = Math.max(hy.boy, hy.uz * .82, hy.gen * .8) * .66, e = Math.sin(o.t * 2.4) * .03; SY.push(() => { P(X, 0, by + hy.boy * .5, 0, 0, o.t * .3, 0, r / .8 * (1 + e), r / .95 * (1 - e), r / .8 * (1 + e)); m.ciz(o.ag.kabarcik, X, { saydam: .24, parlak: 1 }); }); }
    if (!G && o.yavru) for (let i = 0; i < Math.min(4, o.yavru); i++) { const g = 1.5 + i * .8, z = o.iz.find(e => o.d - e[0] > g * .8); yavruCiz(A ? (i % 2 ? .5 : -.5) : i % 2 ? 1.0 : -1.0, (A ? ar + .2 : (z ? z[1] * .8 : 0) + yk * .8), A ? .9 + i * .3 : g, (i === o.yavru - 1 && o.yavruT ? 1 - o.yavruT : 1) * .4, ry > 1 && !G ? ry : 0); }
    // yoldakiler
    const sal = Math.sin(o.t * 3) * .07; if (!G) for (const e of o.L) {
      const z = d - e.s; if (e.t === 'yem') { if (e.bit || z < -46 || z > 5) continue; P(X, e.x, e.y + sal, z, 0, o.t * 2.2 + e.s, 0, 1.2); m.ciz(o.ag.yem, X, { parlak: .9, beyaz: .1 }); GL.push([e.x, .26, .26, .4, z]); if (!AZ && z > -24 && Math.random() < dt * 2.4) o.parca.push({ s: 1, x: e.x + (Math.random() - .5) * .5, y: e.y + (Math.random() - .5) * .5, z, vx: 0, vy: .5, vz: 0, g: 0, b: .1, r: [255, 244, 168], a: 1, o: .5 }); }
      else if (z > -92 && (z < 11 || o.bin === e || (e.son && d - e.son < 11))) cizDurak(e, z, GL, SY);
    }
    // dünya
    const n0 = Math.floor((d - (G ? 12 : 11)) / MM.BOY), SIRA = [0, 2, 1, 3, 2, 0, 3, 1]; for (let n = n0; n < n0 + 4; n++) { const g = o.dunya[SIRA[((n % 8) + 8) % 8]] || o.dunya[0]; P(X, 0, 0, d - n * MM.BOY, 0, 0, 0); m.ciz(g, X, { parlak: 0 }); }
    P(X, 0, o.dAd === 'gok' ? -14 : -13, 0, 0, 0, 0); m.ciz(o.dunya.u, X, { parlak: 0, sis: .62, duzK: 1 }); m.gok();
    GL.forEach(([x, a, b, y, z]) => { const q = kis(1 - y * .22, .3, 1); P(X, x, .035, z, 0, 0, 0, a * 1.5 * q, 1, b * 1.5 * q); m.ciz(o.ag.golge, X, { golge: 1, saydam: .42 * q }); }); SY.forEach(f => f()); m.parcalar(o.parca);
  }

  window.MaceraOyun = { ac, kapat, get o() { return o; }, mola, soruUret, sor };   // o: yalnızca denemeler için
})();
