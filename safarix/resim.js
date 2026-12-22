/* Kelime resimleri: emoji, svg:<ad>, renk:#hex, takvim:<1-7>, bayrak:<ülke>. Emojisi olmayan sade nesneler burada çizilir. */
const S = (b, v = '0 0 64 64') => `<svg viewBox="${v}" class="rsm" aria-hidden="true" fill="none" stroke="#3b3a46" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
const O = {
  sira: '<path d="M6 24h52l-4 9H10z" fill="#d79a5b"/><path d="M12 33v23M52 33v23M12 46h40"/><path d="M22 24l3-6h15l3 6" fill="#fff"/>',
  masa: '<ellipse cx="32" cy="24" rx="27" ry="8" fill="#d79a5b"/><path d="M14 30l-4 26M50 30l4 26M32 32v22"/>',
  sinif: '<rect x="8" y="6" width="48" height="26" rx="2" fill="#2f8f63"/><path d="M16 15h18M16 22h11" stroke="#fff"/><path d="M8 44h18v5H8zM38 44h18v5H38z" fill="#d79a5b"/><path d="M11 49v9M23 49v9M41 49v9M53 49v9"/>',
  pencere: '<rect x="9" y="7" width="46" height="46" rx="2" fill="#bfe6ff"/><path d="M32 7v46M9 30h46M5 55h54"/>',
  tahta: '<rect x="5" y="9" width="54" height="36" rx="3" fill="#fff"/><path d="M14 20h22M14 29h15" stroke="#3d6fe0"/><path d="M20 49h24"/>',
  silgi: '<path d="M10 40l24-24 20 12-24 24z" fill="#ff9fb2"/><path d="M10 40l9-9 20 12-9 9z" fill="#6aa7ff"/><path d="M10 40v8l20 12v-8M30 60l24-24v-8"/>',
  kalemtiras: '<path d="M14 18h36l-5 32H19z" fill="#6aa7ff"/><path d="M22 24h20l-9 20z" fill="#dfe4ea"/><circle cx="32" cy="29" r="2" fill="#3b3a46"/>',
  kalemlik: '<rect x="6" y="24" width="52" height="24" rx="10" fill="#7b61d9"/><path d="M12 32h40" stroke="#ffd24a"/><path d="M44 32v7" stroke="#ffd24a"/>',
  bas: '<circle cx="32" cy="32" r="22" fill="#ffd9b8"/><path d="M10 30c2-20 42-20 44 0-8-8-14-9-22-9s-14 1-22 9z" fill="#6b4a34"/><circle cx="24" cy="35" r="2" fill="#3b3a46"/><circle cx="40" cy="35" r="2" fill="#3b3a46"/><path d="M25 44c4 4 10 4 14 0"/>',
  goz: '<path d="M4 32c12-20 44-20 56 0-12 20-44 20-56 0z" fill="#fff"/><circle cx="32" cy="32" r="11" fill="#4a8fd8"/><circle cx="32" cy="32" r="5" fill="#222"/>',
  kisa: '<path d="M14 58V10M8 16l6-7 6 7" stroke="#b9b6c4"/><circle cx="42" cy="34" r="7" fill="#ffd9b8"/><path d="M34 58V46h16v12z" fill="#ff8a3d"/><path d="M28 58h28"/><path d="M27 27h30" stroke="#22a861" stroke-dasharray="3 4"/>',
  balkon: '<rect x="14" y="4" width="36" height="32" fill="#bfe6ff"/><path d="M32 4v32M4 36h56v4H4z" fill="#d9d3c7"/><path d="M8 40v18M18 40v18M28 40v18M38 40v18M48 40v18M56 40v18M4 58h56"/>',
  kuyruk: '<path d="M4 40c0-14 12-18 26-16v26H8c-3 0-4-4-4-10z" fill="#f2b36b"/><path d="M30 34c14 4 20-2 18-12-1-6 4-10 9-8 4 2 3 6 0 7-1 16-10 24-27 21z" fill="#e2574c"/>',
  duvar: '<path d="M6 12h52v40H6z" fill="#e59b7a"/><path d="M6 22h52M6 32h52M6 42h52M22 12v10M42 12v10M14 22v10M32 22v10M50 22v10M22 32v10M42 32v10M14 42v10M32 42v10M50 42v10"/>',
  ayna: '<ellipse cx="32" cy="28" rx="18" ry="23" fill="#cfeaf7"/><path d="M24 22l10-10M26 34l16-16" stroke="#fff"/><path d="M32 51v9M22 60h20"/>',
  hali: '<path d="M8 18h48v30H8z" fill="#c9584c"/><path d="M15 25h34v16H15z" fill="#ffd24a"/><path d="M8 18v-5M20 18v-5M32 18v-5M44 18v-5M56 18v-5M8 48v5M20 48v5M32 48v5M44 48v5M56 48v5"/>',
  ucurtma: '<path d="M34 4l18 16-14 22-20-14z" fill="#ff8a3d"/><path d="M34 4l4 38M18 28l34-8"/><path d="M38 42c-8 4 2 8-6 12s-10 0-14 6" stroke="#3d6fe0"/>',
  koridor: '<path d="M6 6h52v52H6z" fill="#fff4dc"/><path d="M22 20h20v20H22z" fill="#bfe6ff"/><path d="M6 6l16 14M58 6L42 20M6 58l16-18M58 58L42 40"/><path d="M11 24l6 4v20l-6 6zM53 24l-6 4v20l6 6z" fill="#d79a5b"/>',
  duzsac: '<path d="M14 58V28C14 0 50 0 50 28v30H40V30H24v28z" fill="#6b4a34"/><path d="M22 26h20v8c0 14-20 14-20 0z" fill="#ffd9b8"/><path d="M19 30v26M45 30v26" stroke="#a5795a"/>',
  kazak: '<path d="M22 10l-16 12 6 10 6-4v28h28V28l6 4 6-10-16-12c-4 6-16 6-20 0z" fill="#c9584c"/><path d="M18 36l5-4 5 4 5-4 5 4 5-4 3 3" stroke="#fff"/>',
  etek: '<path d="M22 12h20v7H22z" fill="#7b61d9"/><path d="M22 19h20l12 35H10z" fill="#b79cff"/><path d="M27 19l-5 35M37 19l5 35"/>',
  esek: '<path d="M22 22L14 4c8 0 12 8 13 14zM42 22L50 4c-8 0-12 8-13 14z" fill="#9b9aa8"/><path d="M20 20c4-6 20-6 24 0l-2 24c-2 14-18 14-20 0z" fill="#9b9aa8"/><ellipse cx="32" cy="48" rx="11" ry="8" fill="#e8e4ee"/><circle cx="25" cy="29" r="2" fill="#222"/><circle cx="39" cy="29" r="2" fill="#222"/><path d="M28 47h1M35 47h1"/>',
  menu: '<path d="M12 6h40v52H12z" fill="#fff"/><path d="M20 26h24M20 35h24M20 44h16"/><path d="M27 10v8M24 10v4h6v-4M38 10v8" stroke="#c9584c"/>',
  asansor: '<rect x="12" y="4" width="40" height="54" rx="2" fill="#dfe4ea"/><path d="M32 14v44M12 14h40"/><path d="M26 10l3-4 3 4zM34 6l3 4 3-4z" fill="#22a861" stroke-width="1"/><path d="M27 36h1M37 36h1"/>',
  fok: '<path d="M6 50c4-14 14-14 22-22 2-12 20-14 24-2 4 14-6 30-26 30z" fill="#9b9aa8"/><path d="M6 50l-3-8 9 2M34 50l10 8"/><circle cx="42" cy="22" r="2" fill="#222"/><path d="M50 26h1M46 30l8 2M46 32l6 5"/>',
  karin: '<path d="M16 6h32c-4 14-2 20 0 28 2 12-2 18-4 24H20c-2-6-6-12-4-24 2-8 4-14 0-28z" fill="#ffd9b8"/><circle cx="32" cy="38" r="12" stroke="#e2574c"/><path d="M32 37v2"/>',
  katla: '<path d="M10 10h30l14 14v30H10z" fill="#fff"/><path d="M40 10v14h14z" fill="#6aa7ff"/><path d="M30 50C20 44 20 34 30 28M30 28l-6 1M30 28l-1 6" stroke="#22a861"/>',
  eri: '<path d="M16 12h28v26c0 6-28 6-28 0z" fill="#bfe6ff"/><path d="M4 52c4-10 52-10 56 0-6 8-50 8-56 0z" fill="#8fd0f5"/><path d="M24 18l8 8M50 22v6M50 34v4"/>',
  onunde: '<path d="M8 14h36v34H8z" fill="#d79a5b"/><path d="M26 14v12"/><circle cx="38" cy="46" r="12" fill="#ff5d5d"/>',
  arkasinda: '<circle cx="42" cy="22" r="13" fill="#ff5d5d"/><path d="M8 22h38v34H8z" fill="#d79a5b"/><path d="M27 22v12"/>',
  yaninda: '<path d="M4 20h30v30H4z" fill="#d79a5b"/><path d="M19 20v10"/><circle cx="49" cy="39" r="11" fill="#ff5d5d"/>',
  ince: '<circle cx="32" cy="12" r="7" fill="#ffd9b8"/><path d="M27 21h10v20H27z" fill="#22a861"/><path d="M29 41v18M35 41v18M27 23l-5 15M37 23l5 15"/>',
  biyik: '<circle cx="32" cy="32" r="24" fill="#ffd9b8"/><circle cx="23" cy="26" r="2" fill="#222"/><circle cx="41" cy="26" r="2" fill="#222"/><path d="M32 38c-4-5-12-3-16 3 6 1 12 2 16-1 4 3 10 2 16 1-4-6-12-8-16-3z" fill="#4a3426"/><path d="M28 48h8"/>',
  yogurt: '<path d="M12 22h40l-5 34H17z" fill="#fff"/><ellipse cx="32" cy="22" rx="20" ry="7" fill="#f6f1e6"/><path d="M24 22c4-4 10-3 14 0"/><path d="M42 18L54 4" stroke-width="4"/><path d="M18 38h28" stroke="#6aa7ff"/>',
  zeytin: '<ellipse cx="22" cy="40" rx="12" ry="15" fill="#5d7f2a"/><ellipse cx="44" cy="42" rx="11" ry="14" fill="#33302f"/><path d="M22 25c2-10 12-14 22-15M44 28c-2-8-4-12-10-16"/><path d="M40 10c6-6 14-5 18-2-4 6-12 7-18 2z" fill="#22a861"/>',
  kemer: '<path d="M4 24h56v16H4z" fill="#8a5a34"/><rect x="24" y="19" width="18" height="26" rx="3" fill="#ffd24a"/><path d="M33 32h12"/><path d="M50 32h1M55 32h1"/>',
  fildisi: '<path d="M10 14c0 28 16 42 46 38-20-4-32-16-34-40z" fill="#fff8e6"/><path d="M8 16l16-4"/>',
  kanat: '<path d="M6 18c20-14 44-8 52 4-6 2-8 2-12 2 0 6-6 9-12 8 0 6-6 9-12 7-2 6-8 8-14 5 2-8 2-16-2-26z" fill="#bfe6ff"/><path d="M16 22c8-3 18-2 28 2M16 30c6-1 12 0 18 2"/>',
  dolap: '<rect x="16" y="4" width="32" height="54" rx="3" fill="#dff1fa"/><path d="M16 24h32M22 12v6M22 30v12M20 58v3M44 58v3"/>',
  gardirop: '<rect x="8" y="6" width="48" height="50" rx="2" fill="#d79a5b"/><path d="M32 6v50M27 28v8M37 28v8M12 56v4M52 56v4"/>',
  diz: '<path d="M10 12h24c10 0 14 8 10 16l-8 30H22l6-28H10z" fill="#ffd9b8"/><circle cx="37" cy="21" r="10" stroke="#e2574c"/>',
  bilek: '<path d="M20 4h18v32c10 4 20 8 20 18H20z" fill="#ffd9b8"/><ellipse cx="29" cy="38" rx="14" ry="7" stroke="#e2574c"/>',
  cep: '<path d="M12 10h40v26c0 14-40 22-40 0z" fill="#5b83c9"/><path d="M12 18h40" stroke="#ffd24a" stroke-dasharray="4 3"/><path d="M26 10V3h12v7" fill="#fff"/>',
  cekmece: '<path d="M8 8h48v46H8zM8 22h48" fill="#d79a5b"/><path d="M4 28h56v16H4z" fill="#eab878"/><path d="M26 36h12M26 15h12"/><path d="M12 54v5M52 54v5"/>',
  perde: '<path d="M14 12h36v40H14z" fill="#bfe6ff"/><path d="M6 10h22c0 18-4 34-14 46H6zM58 10H36c0 18 4 34 14 46h8z" fill="#c9584c"/><path d="M4 8h56"/>',
  kafes: '<path d="M10 24C10 2 54 2 54 24v30H10z" fill="#fff8e6"/><path d="M10 24h44M18 12v42M27 8v46M37 8v46M46 12v42M6 56h52"/>',
  kumanda: '<rect x="20" y="4" width="24" height="56" rx="8" fill="#4b4a58"/><circle cx="32" cy="14" r="4" fill="#e2574c"/><path d="M27 26h1M36 26h1M27 34h1M36 34h1M27 42h1M36 42h1M27 50h1M36 50h1" stroke="#fff" stroke-width="4"/>',
  firin: '<rect x="8" y="6" width="48" height="52" rx="3" fill="#dfe4ea"/><rect x="14" y="24" width="36" height="26" rx="2" fill="#ff8a3d"/><path d="M14 19h36M16 12h1M26 12h1M37 12h1M47 12h1"/><path d="M22 44c0-10 20-10 20 0z" fill="#ffd9a0"/>',
  bulasik: '<rect x="8" y="4" width="48" height="54" rx="3" fill="#dfe4ea"/><path d="M8 14h48M14 9h1M20 9h1"/><circle cx="26" cy="36" r="11" fill="#fff"/><circle cx="26" cy="36" r="5"/><circle cx="42" cy="36" r="11" fill="#fff"/><circle cx="42" cy="36" r="5"/>',
  utu: '<path d="M6 48c2-16 12-24 26-24h20l6 24z" fill="#6aa7ff"/><path d="M26 24c0-12 24-12 26 0M6 54h52"/>',
  tup: '<path d="M24 6h16v40c0 14-16 14-16 0z" fill="#eef7ff"/><path d="M24 28h16v18c0 14-16 14-16 0z" fill="#22a861"/><path d="M20 6h24M30 36h1M35 44h1" />'
};
const B = {   // sadeleştirilmiş ülke bayrakları (Windows bayrak emojisi göstermez)
  tr: '<rect width="60" height="40" fill="#e30a17"/><circle cx="22" cy="20" r="10" fill="#fff"/><circle cx="24.5" cy="20" r="8" fill="#e30a17"/><path d="M37.5 20l-8.6 2.8 5.3-7.3v9l-5.3-7.3z" fill="#fff"/>',
  gb: '<rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/>',
  us: '<rect width="60" height="40" fill="#fff"/><path d="M0 3h60M0 9h60M0 15h60M0 21h60M0 27h60M0 33h60M0 39h60" stroke="#b22234" stroke-width="3.1"/><rect width="26" height="22" fill="#3c3b6e"/><path d="M4 5h1M10 5h1M16 5h1M22 5h1M7 11h1M13 11h1M19 11h1M4 17h1M10 17h1M16 17h1M22 17h1" stroke="#fff" stroke-width="2"/>',
  de: '<path fill="#000" d="M0 0h60v14H0z"/><path fill="#d00" d="M0 13h60v14H0z"/><path fill="#ffce00" d="M0 27h60v13H0z"/>',
  fr: '<path fill="#0055a4" d="M0 0h20v40H0z"/><path fill="#fff" d="M20 0h20v40H20z"/><path fill="#ef4135" d="M40 0h20v40H40z"/>',
  it: '<path fill="#009246" d="M0 0h20v40H0z"/><path fill="#fff" d="M20 0h20v40H20z"/><path fill="#ce2b37" d="M40 0h20v40H40z"/>',
  es: '<rect width="60" height="40" fill="#aa151b"/><path fill="#f1bf00" d="M0 10h60v20H0z"/>',
  ru: '<path fill="#fff" d="M0 0h60v14H0z"/><path fill="#0039a6" d="M0 13h60v14H0z"/><path fill="#d52b1e" d="M0 27h60v13H0z"/>',
  jp: '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="11" fill="#bc002d"/>',
  az: '<path fill="#00b5e2" d="M0 0h60v14H0z"/><path fill="#ef3340" d="M0 13h60v14H0z"/><path fill="#509e2f" d="M0 27h60v13H0z"/><circle cx="28" cy="20" r="5" fill="#fff"/><circle cx="29.5" cy="20" r="4" fill="#ef3340"/><circle cx="35" cy="20" r="2" fill="#fff"/>',
  cn: '<rect width="60" height="40" fill="#de2910"/><path d="M12 5l2.2 6.6h7L15.500 15.800l2.200 6.700L12 18.300l-5.700 4.200 2.200-6.700L2.800 11.600h7z" fill="#ffde00"/>'
};
const GUN = ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'];
export const resimVar = r => !r.startsWith('svg:') && !r.startsWith('bayrak:') || !!(O[r.slice(4)] || B[r.slice(7)]);
const kacir = s => s.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
export function resim(r) {
  if (!r) return '';
  if (r.startsWith('svg:')) return S(O[r.slice(4)] || '');
  if (r.startsWith('bayrak:')) return `<svg viewBox="0 0 60 40" class="rsm byr" aria-hidden="true">${B[r.slice(7)] || ''}</svg>`;
  if (r.startsWith('renk:')) return `<span class="rnk" style="background:${kacir(r.slice(5))}"></span>`;
  if (r.startsWith('takvim:')) { const n = +r.slice(7); return `<span class="tkv">${GUN.map((g, i) => `<i class="${i + 1 === n ? 'on' : ''}">${g}</i>`).join('')}</span>`; }
  return `<span class="emj">${kacir(r)}</span>`;
}
