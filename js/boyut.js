'use strict';
/* Ekran boyutları: bütün sayfa ve pencerelerin ortak ölçüleri tek yerde (en son yüklenir).
   - Sayfa genişliği iki türlüdür: gezinme sayfaları (harita, konu çalış, bahçe, gelişim, çarpım, oyunlar, kupa) geniş ekranda
     1240 px'e kadar açılır; odak sayfaları (ders, soru, sonuç, görev) her yerde 760 px'tir.
   - Pencereler her zaman aynı genişliktedir (en çok 560 px) ve küçültülmez; uzun içerik pencerenin içinde kayar.
   - body.sik: ekran.js, içerik ekrana sığmayınca ekler; yazıdan önce boşluklar ve süsler küçülür.
   - Dokunulan düğmeler en az 44 px (pencere içindeki küçük düğmeler en az 40 px). */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  /* Kaydırma çubuğu çıkıp kaybolunca sayfa sağa sola oynamasın */
  html{scrollbar-gutter:stable}

  /* ---------- sayfa genişliği ---------- */
  .iz-box{margin:0}
  .zb,.sq{max-width:none}
  @media (min-width:1000px){
    #app:has(.bolgeler,#kcGrid,#bzGrid,#gH,.ctlv,#oyH,#lbList){max-width:min(1240px,96vw)}
    .kcList{display:grid;grid-template-columns:repeat(3,1fr)}
    #kcGrid{grid-template-columns:repeat(8,1fr)}
    .oygames{grid-template-columns:repeat(4,1fr)}
    #view:has(#gH),#view:has(.ctlv){display:grid;grid-template-columns:1fr 1fr;column-gap:14px;align-items:start;align-content:start}
    #view:has(#gH)>*,#view:has(.ctlv)>*{grid-column:1/-1;min-width:0}
    #view:has(#gH)>.gchart,#view:has(.ctlv)>.card{grid-column:auto}
    #view:has(#lbList)>*{max-width:736px;margin-left:auto;margin-right:auto}
  }

  /* ---------- pencereler ---------- */
  /* Altta ya da üstte devamı varsa hafif gölge görünür */
  .sheet{background:linear-gradient(#fff 40%,#fff0) 0 0/100% 36px no-repeat local,linear-gradient(#fff0,#fff 60%) 0 100%/100% 36px no-repeat local,
    linear-gradient(rgba(40,30,20,.16),transparent) 0 0/100% 12px no-repeat scroll,linear-gradient(transparent,rgba(40,30,20,.16)) 0 100%/100% 12px no-repeat scroll,#fff;
    max-height:92vh;max-height:92dvh;overflow-x:hidden;overscroll-behavior:contain;overflow-anchor:none}
  #sheet button{min-height:40px}
  #sheet .sw button{min-height:32px}
  #sheet summary{padding:8px 0}
  .sw button::before{content:"";position:absolute;inset:-7px -6px}
  .ckWrap{width:min(280px,78vw,56vh);margin-top:16px}    /* ok yazıya değmesin; yatay telefonda çark ekrana sığsın */
  @media (max-height:640px){.sheet .head .big{font-size:48px}.sheet{padding-top:12px}}
  @media (max-height:480px){.sheet .head .big{font-size:34px}.sheet h2{font-size:22px}}

  /* ---------- dokunma boyutu ---------- */
  #qx,#zbX,#colX{min-width:44px;min-height:44px}
  #bzFs,.tbtn,.narr button{min-height:44px}

  /* ---------- sıkışık ekran ---------- */
  @media (max-height:600px){body.focus #top{display:none}body.focus #view{padding-top:6px}}   /* kısa ekranda soru ve derse yer aç */
  .sik #view{padding-bottom:6px}
  .sik .qtop{margin:2px 0 4px}
  .sik .mascot{margin:2px 0;gap:8px;align-items:center}.sik .mascot .ani{font-size:32px}.sik .mascot .say{padding:5px 10px;font-size:15px;line-height:1.25}
  .sik .mascot .say::before{top:10px}
  .sik .qcard{padding:8px 10px;border-radius:20px}
  .sik .qtext{font-size:22px;line-height:1.25}.sik .qtext.long{font-size:18px}
  .sik .ansbox{margin:6px auto 2px;min-height:46px}
  .sik .pad{gap:6px;margin-top:6px}.sik .pad button{height:46px;font-size:24px}
  .sik .choices{gap:8px;margin-top:8px}.sik .choice{min-height:52px;padding:6px 8px;font-size:21px}
  .sik .tbtn{margin-top:4px;padding:4px 14px}
  .sik #view .btn{margin-top:6px;padding-top:9px;padding-bottom:9px;font-size:18px}
  .sik .colS{height:66px}.sik .colS .hay{font-size:36px;bottom:13px}.sik .colS .hay .yuz{font-size:18px;top:-8px}
  .sik .colS .gunes{width:20px;height:20px}.sik .colS .vaha{font-size:28px;bottom:14px}
  .sik .colE{margin-bottom:4px}.sik .colE div{padding:3px 10px;font-size:14px}.sik .colE .ck{height:6px;margin-top:2px}
  .sik .colH{margin-bottom:3px;font-size:14px}.sik .colA{margin-top:6px}.sik .colA button{min-height:44px}
  .sik .lesson{min-height:0;padding:10px 12px}.sik .lesson.has-teach{padding-bottom:56px}
  .sik .lesson h3{font-size:21px;margin-bottom:4px}.sik .lesson .body{font-size:17px;line-height:1.3}
  .sik .lesson .ex,.sik .lesson .tip{margin:6px 0;padding:7px 10px}
  .sik .narr{margin:2px 0}.sik .narr button{padding:6px 12px}
  .sik .card.res{margin:4px 0;padding:8px 12px}.sik .card.res>div:first-child{font-size:34px!important}
  `;
  document.head.appendChild(css);
  window.dispatchEvent(new Event('resize'));      // ilk ekranı yeni ölçülerle yeniden sığdır
})();
