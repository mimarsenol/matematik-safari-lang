'use strict';
/* =========================================================
   Safari Keşfi motoru: kütüphanesiz, küçük WebGL çizici (macera.js yalnızca oyun açılınca yükler)
   - Hiç resim ya da model dosyası indirilmez: hayvanlar, ağaçlar, mercanlar, bulutlar burada kodla kurulur (Ag).
   - Hayvan tek çizimle çizilir; bacak, kanat, kuyruk gibi parçalar 12 "kemik" ile ekran kartında oynatılır.
   - Dünya 40 metrelik hazır parçalardan (dört çeşit) döşenir; telefonda kare başına az çizim kalsın.
   - Yollar: 'kos' kara, 'uc' gökyüzü, 'yuz' deniz. Hayvan yüzü -z yönündedir; sol taraf -x.
   ========================================================= */
(function (kok) {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;

  // ---------------------------------------------------------------- dizey (sütun öncelikli 4x4)
  const birim = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const gec = new Float32Array(16);
  function carp(o, a, b) {
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) gec[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    o.set(gec); return o;
  }
  // Konum + dönme (y, x, z sırası) + ölçek
  function yer(o, x, y, z, rx, ry, rz, sx, sy, sz) {
    const a = cos(rx || 0), b = sin(rx || 0), c = cos(ry || 0), d = sin(ry || 0), e = cos(rz || 0), f = sin(rz || 0);
    sx = sx === undefined ? 1 : sx; sy = sy === undefined ? sx : sy; sz = sz === undefined ? sx : sz;
    o[0] = (c * e + d * b * f) * sx; o[1] = a * f * sx; o[2] = (-d * e + c * b * f) * sx; o[3] = 0;
    o[4] = (-c * f + d * b * e) * sy; o[5] = a * e * sy; o[6] = (d * f + c * b * e) * sy; o[7] = 0;
    o[8] = d * a * sz; o[9] = -b * sz; o[10] = c * a * sz; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  }
  function kemikle(o, ust, p, rx, ry, rz) {                       // p noktası çevresinde döner
    yer(o, p[0], p[1], p[2], rx, ry, rz);
    for (let r = 0; r < 3; r++) o[12 + r] -= o[r] * p[0] + o[4 + r] * p[1] + o[8 + r] * p[2];
    return ust ? carp(o, ust, o) : o;
  }
  function persp(o, fov, en, n, f) { const t = 1 / Math.tan(fov / 2); o.fill(0); o[0] = t / en; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
  function bak(o, ex, ey, ez, tx, ty, tz) {
    let zx = ex - tx, zy = ey - ty, zz = ez - tz, l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    o.set([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * ex + xz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1]); return o;
  }

  // ---------------------------------------------------------------- renk ve rastgele
  const onb = {};
  const rgb = c => Array.isArray(c) ? c : onb[c] || (onb[c] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)));
  const kar = (a, b, t) => { a = rgb(a); b = rgb(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t); };
  function zar(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

  // ---------------------------------------------------------------- ağ (üçgen) kurucu
  class Ag {
    constructor() { this.v = []; this.i = []; this.k = 0; }       // k: hayvanda kemik no, dünyada rüzgârda sallanma (0–255)
    nokta(x, y, z, a, b, c, r) { r = rgb(r); this.v.push(x, y, z, a, b, c, r[0], r[1], r[2], typeof this.k === 'function' ? this.k(y) : this.k); return this.v.length / 10 - 1; }
    // Yüzü düz gölgelenen üçgen; dış yönü (mx,my,mz) merkezinden uzağa bakar
    uc(a, b, c, renk, m) {
      let x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(x, y, z); if (l < 1e-9) return this; let s = 1 / l;
      if (m ? (a[0] - m[0]) * x + (a[1] - m[1]) * y + (a[2] - m[2]) * z < 0 : y < 0) s = -s;
      x *= s; y *= s; z *= s;
      const n = this.nokta(a[0], a[1], a[2], x, y, z, renk); this.nokta(b[0], b[1], b[2], x, y, z, renk); this.nokta(c[0], c[1], c[2], x, y, z, renk);
      this.i.push(n, n + 1, n + 2); return this;
    }
    dort(a, b, c, d, renk, m) { return this.uc(a, b, c, renk, m).uc(a, c, d, renk, m); }
    // Elips küre. o: {sl, st} bölme, z: kutuplar z yönünde, yon: y ekseninin bakacağı yön, duz: köşeli görünüm
    kure(x, y, z, rx, ry, rz, renk, o) {
      o = o || {}; const sl = o.sl || 12, st = o.st || 8, B = o.yon && eksen(o.yon), g = [];
      for (let i = 0; i <= st; i++) for (let j = 0; j <= sl; j++) {
        const t = i / st * PI, p = j / sl * 2 * PI; let a = sin(t) * cos(p), b = cos(t), c = sin(t) * sin(p); if (o.z) { const q = b; b = c; c = q; }
        let px = a * rx, py = b * ry, pz = c * rz, nx = a / rx, ny = b / ry, nz = c / rz;
        if (B) { [px, py, pz] = cev(B, px, py, pz); [nx, ny, nz] = cev(B, nx, ny, nz); }
        const l = Math.hypot(nx, ny, nz) || 1, r = typeof renk === 'function' ? renk(a, b, c) : renk;
        g.push(o.duz ? [x + px, y + py, z + pz, r] : this.nokta(x + px, y + py, z + pz, nx / l, ny / l, nz / l, r));
      }
      for (let i = 0; i < st; i++) for (let j = 0; j < sl; j++) {
        const a = i * (sl + 1) + j, b = a + sl + 1;
        if (o.duz) { const m = [x, y, z]; this.uc(g[a], g[b], g[b + 1], g[a][3], m).uc(g[a], g[b + 1], g[a + 1], g[a][3], m); }
        else this.i.push(g[a], g[b], g[b + 1], g[a], g[b + 1], g[a + 1]);
      }
      return this;
    }
    // İki nokta arasında incelen boru (r2=0 ise külah)
    boru(a, r1, b, r2, renk, o) {
      o = o || {}; const sl = o.sl || 8, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], B = eksen(d), L = Math.hypot(d[0], d[1], d[2]), e = (r1 - r2) / L, g = [], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (let j = 0; j <= sl; j++) {
        const p = j / sl * 2 * PI, c = cos(p), s = sin(p), q = cev(B, c, 0, s), n = cev(B, c, e, s), l = Math.hypot(n[0], n[1], n[2]);
        for (const [u, r, R] of [[a, r1, renk], [b, r2, o.uc || renk]]) { const P = [u[0] + q[0] * r, u[1] + q[1] * r, u[2] + q[2] * r]; g.push(o.duz ? P : this.nokta(P[0], P[1], P[2], n[0] / l, n[1] / l, n[2] / l, R)); }
      }
      for (let j = 0; j < sl; j++) {
        const k = j * 2;
        if (o.duz) { this.dort(g[k], g[k + 1], g[k + 3], g[k + 2], renk, m); if (r1 > .02) this.uc(a, g[k], g[k + 2], renk, m); if (r2 > .02) this.uc(b, g[k + 1], g[k + 3], o.uc || renk, m); }
        else this.i.push(g[k], g[k + 1], g[k + 3], g[k], g[k + 3], g[k + 2]);
      }
      return this;
    }
    // z ekseni boyunca torna: P = [[z, yarıçap, y kayması], …]; renk(k, nx, ny)
    torna(P, x, y, z, sx, sy, renk, o) {
      o = o || {}; const sl = o.sl || 14, g = [];
      P.forEach((p, i) => {
        const q = P[min(P.length - 1, i + 1)], e = P[max(0, i - 1)], s = (q[1] - e[1]) / ((q[0] - e[0]) || 1);
        for (let j = 0; j <= sl; j++) {
          const t = j / sl * 2 * PI, a = cos(t), b = sin(t), nx = a / sx, ny = b / sy, l = Math.hypot(nx, ny, s) || 1;
          g.push(this.nokta(x + a * p[1] * sx, y + b * p[1] * sy + (p[2] || 0), z + p[0], nx / l, ny / l, -s / l, typeof renk === 'function' ? renk(i / (P.length - 1), a, b) : renk));
        }
      });
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < sl; j++) { const a = i * (sl + 1) + j, b = a + sl + 1; this.i.push(g[a], g[b], g[b + 1], g[a], g[b + 1], g[a + 1]); }
      return this;
    }
    kutu(x, y, z, w, h, d, renk) {
      const X = w / 2, Y = h / 2, Z = d / 2, p = (a, b, c) => [x + a * X, y + b * Y, z + c * Z], m = [x, y, z];
      [[[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]],
        [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]].forEach(f => { const q = f.map(a => p(...a)); this.dort(q[0], q[1], q[2], q[3], renk, m); });
      return this;
    }
    // Yüzeye yapışık benek/leke: merkez, yarıçaplar, yön, boy
    pul(c, r, y, b, renk) {
      const l = Math.hypot(y[0], y[1], y[2]), d = y.map(q => q / l), n = [d[0] / r[0], d[1] / r[1], d[2] / r[2]];
      return this.kure(c[0] + d[0] * r[0] * .985, c[1] + d[1] * r[1] * .985, c[2] + d[2] * r[2] * .985, b, .025, b, renk, { sl: 8, st: 4, yon: n });
    }
    sinir() { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let k = 0; k < this.v.length; k += 10) for (let j = 0; j < 3; j++) { a[j] = min(a[j], this.v[k + j]); b[j] = max(b[j], this.v[k + j]); } return [a, b]; }
  }
  function eksen(d) {                                             // y eksenini d yönüne çeviren taban
    const l = Math.hypot(d[0], d[1], d[2]) || 1, v = [d[0] / l, d[1] / l, d[2] / l], h = abs(v[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let u = [h[1] * v[2] - h[2] * v[1], h[2] * v[0] - h[0] * v[2], h[0] * v[1] - h[1] * v[0]]; const m = Math.hypot(u[0], u[1], u[2]); u = u.map(x => x / m);
    return [u, v, [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]];
  }
  const cev = (B, a, b, c) => [B[0][0] * a + B[1][0] * b + B[2][0] * c, B[0][1] * a + B[1][1] * b + B[2][1] * c, B[0][2] * a + B[1][2] * b + B[2][2] * c];

  // =========================================================
  //                      HAYVANLAR
  // =========================================================
  // Kemikler: 0 gövde, 1 kafa, 2 ön sol, 3 ön sağ, 4 arka sol, 5 arka sağ, 6 kuyruk, 7 sol kanat/yüzgeç, 8 sağ, 9 sol kulak, 10 sağ kulak, 11 kuyruk ucu
  const UST = [-1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 6], SIYAH = '#2b2530', PEMBE = '#ff9fb2';

  function goz(A, x, y, z, r, o) {                                // çizgi film gözü (iki yanda)
    o = o || {}; const s = o.s || 1;
    for (const k of [-1, 1]) {
      A.kure(x + k * r * (o.x || .42), y + r * (o.y || .16), z - r * (o.z || .82), r * .24 * s, r * .28 * s, r * .16 * s, '#ffffff', { sl: 10, st: 7 });
      A.kure(x + k * r * (o.x || .42) * .97, y + r * (o.y || .16), z - r * (o.z || .82) - r * .1 * s, r * .15 * s, r * .19 * s, r * .1 * s, o.renk || SIYAH, { sl: 8, st: 6 });
      A.kure(x + k * r * (o.x || .42) + r * .05 * s, y + r * (o.y || .16) + r * .09 * s, z - r * (o.z || .82) - r * .185 * s, r * .055 * s, r * .06 * s, r * .03, '#ffffff', { sl: 6, st: 4 });
    }
  }
  const yanak = (A, x, y, z, r) => { for (const k of [-1, 1]) A.kure(x + k * r * .66, y - r * .2, z - r * .66, r * .17, r * .11, r * .1, PEMBE, { sl: 8, st: 5 }); };

  // ---------- dört ayaklılar ----------
  function dortAyak(o) {
    o = Object.assign({ L: 1.25, r: .42, b: .45, k: .13, kafa: .44, boyun: .12, burun: .3, bg: .52, kulak: 'yuvarlak', kuyruk: 'kisa' }, o);
    const A = new Ag(), { L, r, b, k, renk } = o, R = o.kafa, by = b + r * .82, acik = o.acik || kar(renk, '#ffffff', .6), ayak = o.ayak || renk, ic = o.ic || PEMBE;
    const deri = o.desen || ((x, y) => y < -.35 ? acik : renk);
    A.k = 0;
    A.kure(0, by, 0, r * .98, r * .94, L * .5, deri, { sl: 16, st: 12, z: 1 });
    A.kure(0, by + r * .05, -L * .27, r * 1.02, r * 1.0, r * 1.02, deri, { sl: 14, st: 10 });
    A.kure(0, by + r * .02, L * .26, r * 1.04, r * .98, r * 1.0, deri, { sl: 14, st: 10 });
    if (o.benek) { const z = zar(7); for (let i = 0; i < (o.benekN || 20); i++) { const a = (z() * 1.3 - .15) * PI, q = (z() - .5) * L * .95, u = [cos(a), max(.12, sin(a)), 0]; A.pul([0, by + r * .03, q], [r * 1.03, r * .99, .5], u, (o.benekB || .085) * (.75 + z() * .6), o.benek); } }
    if (o.horguc) for (const q of o.horguc === 2 ? [-.24, .24] : [0]) A.kure(0, by + r * .95, q * L, r * .5, r * .75, r * .52, o.horgucR || renk, { sl: 12, st: 8 });
    const P = [[0, by, 0]];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([s, f], i) => {
      const x = s * r * .56, z = f * L * .31, art = f > 0 ? (o.arka || 1) : 1; A.k = 2 + i; P[2 + i] = [x, by - r * .1, z];
      A.boru([x, by, z], k * 1.45 * art, [x, k * .9, z], k * .95, renk, { uc: ayak, sl: 9 });
      A.kure(x, by - r * .12, z, k * 1.5 * art, k * 1.9 * art, k * 1.7 * art, renk, { sl: 9, st: 6 });
      A.kure(x, k * .72, z - k * .35, k * 1.2, k * .74, k * 1.55, ayak, { sl: 9, st: 6 });
    });
    // boyun ve kafa
    const hy = by + r * .52 + o.boyun, hz = -L * .5 - R * .38 - o.boyun * (o.egim === undefined ? .45 : o.egim); A.k = 1; P[1] = [0, by + r * .3, -L * .34];
    A.boru([0, by + r * .12, -L * .3], r * (o.boyunK || .74), [0, hy - R * .1, hz + R * .25], R * (o.boyunU || .72), renk, { sl: 12 });
    A.kure(0, hy, hz, R * (o.en || 1), R * .94, R * .95, o.kafaDesen || o.kafaR || renk, { sl: 16, st: 12 });
    if (!o.yuzsuz) A.kure(0, hy - R * .24, hz - R * .72, R * o.bg, R * .38, R * .3 + o.burun * .55, o.agiz || acik, { sl: 12, st: 8 });
    if (!o.burunsuz) A.kure(0, hy - R * .08, hz - R * .92 - o.burun * .56, R * .15, R * .11, R * .1, o.burunR || SIYAH, { sl: 8, st: 6 });
    if (o.gozR) for (const s of [-1, 1]) A.kure(s * R * .42, hy + R * .14, hz - R * .78, R * .33, R * .36, R * .2, o.gozR, { sl: 10, st: 7 });
    goz(A, 0, hy, hz, R, { s: o.gozB || 1 }); yanak(A, 0, hy, hz, R);
    // kulaklar
    for (const s of [-1, 1]) {
      A.k = s < 0 ? 9 : 10; P[A.k] = [s * R * .55, hy + R * .6, hz]; const kr = o.kulakR || renk;
      if (o.kulak === 'yuvarlak') { A.kure(s * R * .72, hy + R * .72, hz + R * .05, R * .34, R * .34, R * .15, kr, { sl: 10, st: 7 }); A.kure(s * R * .72, hy + R * .71, hz - R * .07, R * .21, R * .22, R * .08, ic, { sl: 8, st: 6 }); }
      else if (o.kulak === 'sivri') { A.boru([s * R * .52, hy + R * .55, hz + R * .05], R * .36, [s * R * .68, hy + R * 1.38, hz + R * .1], R * .03, kr, { sl: 8 }); A.boru([s * R * .52, hy + R * .6, hz - R * .1], R * .22, [s * R * .65, hy + R * 1.2, hz - R * .02], R * .02, ic, { sl: 6 }); }
      else if (o.kulak === 'uzun') { A.kure(s * R * .4, hy + R * 1.5, hz + R * .12, R * .23, R * .92, R * .14, kr, { sl: 10, st: 8 }); A.kure(s * R * .4, hy + R * 1.5, hz + R * .01, R * .13, R * .72, R * .08, ic, { sl: 8, st: 6 }); }
      else if (o.kulak === 'sarkik') A.kure(s * R * .98, hy + R * .08, hz + R * .05, R * .17, R * .56, R * .3, kr, { sl: 9, st: 7 });
      else if (o.kulak === 'yan') A.kure(s * R * 1.08, hy + R * .42, hz + R * .1, R * .44, R * .17, R * .13, kr, { sl: 9, st: 6, yon: [-s * .35, 1, 0] });
      else if (o.kulak === 'fil') { P[A.k] = [s * R * .75, hy + R * .2, hz + R * .1]; A.kure(s * R * 1.5, hy + R * .02, hz + R * .25, R * .84, R * .95, R * .12, kr, { sl: 12, st: 9 }); A.kure(s * R * 1.5, hy - R * .02, hz + R * .14, R * .62, R * .72, R * .08, ic, { sl: 10, st: 7 }); }
    }
    // kuyruk
    const ty = by + r * .42, tz = L * .5 + r * .1; A.k = 6; P[6] = [0, ty, tz - r * .15]; P[11] = [0, ty + .25, tz + .35]; const kr = o.kuyrukR || renk;
    if (o.kuyruk === 'pon') A.kure(0, ty - r * .1, tz + r * .08, r * .36, r * .36, r * .32, '#ffffff', { sl: 10, st: 7 });
    else if (o.kuyruk === 'kisa') A.kure(0, ty - r * .1, tz, r * .2, r * .2, r * .24, kr, { sl: 8, st: 6 });
    else if (o.kuyruk === 'puskul') { A.boru([0, ty, tz - .12], .055, [0, ty + .1, tz + .38], .035, kr); A.k = 11; A.boru([0, ty + .1, tz + .38], .035, [0, ty + .34, tz + .6], .035, kr); A.kure(0, ty + .42, tz + .66, .1, .15, .1, o.puskul || SIYAH, { sl: 8, st: 6 }); }
    else if (o.kuyruk === 'kabarik') { const y1 = [0, .42, 1]; A.kure(0, ty + .08, tz + .14, r * .34, r * .62, r * .34, kr, { sl: 12, st: 8, yon: y1 }); A.k = 11; P[11] = [0, ty + .14, tz + .24]; A.kure(0, ty + .22, tz + .46, r * .5, r * .82, r * .48, kr, { sl: 12, st: 9, yon: y1 }); A.kure(0, ty + .34, tz + .74, r * .36, r * .5, r * .34, o.kuyrukU || '#ffffff', { sl: 12, st: 8, yon: y1 }); }
    else if (o.kuyruk === 'uzun') { const q = [[0, ty, tz - .1], [0, ty + .06, tz + .22], [0, ty + .22, tz + .45], [0, ty + .46, tz + .55], [0, ty + .66, tz + .47]]; q.slice(1).forEach((e, i) => { A.k = i < 1 ? 6 : 11; A.boru(q[i], .075 - i * .008, e, .067 - i * .008, o.kuyrukD ? (i % 2 ? o.kuyrukD : kr) : kr); A.kure(e[0], e[1], e[2], .068 - i * .008, .068 - i * .008, .068 - i * .008, kr, { sl: 7, st: 5 }); }); }
    else if (o.kuyruk === 'at') { A.kure(0, ty - .05, tz + .14, .1, .16, .22, kr, { sl: 9, st: 7 }); A.k = 11; P[11] = [0, ty - .02, tz + .2]; A.kure(0, ty - .22, tz + .3, .12, .34, .13, kr, { sl: 9, st: 7 }); }
    else if (o.kuyruk === 'sincap') { A.kure(0, ty + .1, tz + .16, .19, .3, .19, kr, { sl: 10, st: 8, yon: [0, 1, .5] }); A.k = 11; P[11] = [0, ty + .2, tz + .2]; A.kure(0, ty + .5, tz + .3, .27, .44, .24, kr, { sl: 12, st: 9 }); A.kure(0, ty + .88, tz + .2, .23, .24, .23, kar(kr, '#ffffff', .25), { sl: 12, st: 8 }); }
    const y = { A, P, hy, hz, R, by, r, L, renk }; if (o.ek) o.ek(y);
    return { A, P, bas: [0, hy + R * .88, hz + R * .05, R], goz: [0, hy + R * .16, hz - R * .95, R], adim: o.adim || 'kos', by };
  }

  // ---------- kuşlar ----------
  function kus(o) {
    o = Object.assign({ L: .95, r: .36, kafa: .33, boyun: .1, kanat: 1.05, en: .42, gaga: .28, gagaK: .1, gagaR: '#ffb02e', ayakR: '#ff9a2e' }, o);
    const A = new Ag(), { L, r, renk } = o, R = o.kafa, yuru = !!o.yuru, by = yuru ? o.b + r * .8 : .75, acik = o.acik || kar(renk, '#ffffff', .65), P = [[0, by, 0]];
    A.k = 0; A.kure(0, by, 0, r, r * (yuru ? 1.08 : .92), L * .5, (x, y, z) => y < -.1 || (z < -.75) ? acik : renk, { sl: 16, st: 12, z: 1 });
    // boyun + kafa
    const hy = by + r * .55 + o.boyun, hz = -L * .42 - R * .3 - (o.boyunZ === undefined ? o.boyun * .35 : o.boyunZ), kr = o.kafaR || renk; A.k = 1; P[1] = [0, by + r * .3, -L * .3];
    A.boru([0, by + r * .15, -L * .27], r * .62, [0, hy - R * .15, hz + R * .2], R * (o.boyunU || .7), o.boyunR || renk, { sl: 12, uc: kr });
    A.kure(0, hy, hz, R, R * .96, R * .96, kr, { sl: 16, st: 12 });
    if (o.yuz) for (const s of [-1, 1]) A.kure(s * R * .4, hy + R * .1, hz - R * .62, R * .46, R * .5, R * .34, o.yuz, { sl: 12, st: 8 });
    A.boru([0, hy - R * .1, hz - R * .78], R * .3 + o.gagaK * .3, [0, hy - R * .1 - (o.gagaE || .06), hz - R * .85 - o.gaga], .02, o.gagaR, { sl: 9, uc: o.gagaU || o.gagaR });
    if (o.gagaU) A.kure(0, hy - R * .2 - (o.gagaE || 0), hz - R * .8 - o.gaga * .8, R * .16, R * .2, R * .2, o.gagaU, { sl: 8, st: 6 });
    goz(A, 0, hy, hz, R, { s: o.gozB || 1.05, renk: o.gozR }); if (!o.yuz) yanak(A, 0, hy, hz, R);
    // kanatlar
    for (const s of [-1, 1]) {
      const kk = o.kanatR || renk, u = o.kanatU || kar(kk, '#000000', .35), S = o.kanat, bx = s * r * .72; A.k = s < 0 ? 7 : 8; P[A.k] = [bx, by + r * .28, -.05];
      if (yuru) { A.kure(s * r * .98, by + r * .05, .06, r * .2, r * .62, L * .36, kk, { sl: 10, st: 8 }); A.kure(s * r * 1.02, by - r * .12, L * .3, r * .12, r * .34, L * .24, u, { sl: 8, st: 6 }); }
      else {
        A.kure(bx + s * S * .3, by + r * .3, -.02, S * .36, .075, o.en * .62, kk, { sl: 14, st: 6 });
        A.kure(bx + s * S * .66, by + r * .3, .05, S * .34, .055, o.en * .5, o.kanatO || kk, { sl: 14, st: 6 });
        for (let i = 0; i < 5; i++) A.kure(bx + s * S * (.42 + i * .145), by + r * .28 - i * .004, o.en * (.52 - i * .02), S * .075, .026, o.en * (.42 - i * .035), u, { sl: 8, st: 5, z: 1 });
      }
    }
    // kuyruk
    A.k = 6; P[6] = [0, by + r * .1, L * .4]; const q = o.kuyrukR || o.kanatU || kar(renk, '#000000', .25);
    if (o.yelpaze) {                                              // tavus kuşu, hindi
      for (let k = 0; k < o.yelpaze.length; k++) { const n = 11 - k * 2, S = 1.05 - k * .24; for (let i = 0; i < n; i++) { const a = PI * (.06 + .88 * i / (n - 1)), y = [cos(a), sin(a), .28]; A.kure(y[0] * S * .55, by + r * .1 + y[1] * S * .55, L * .46 + .1 - k * .05, .1 - k * .01, S * .52, .028, o.yelpaze[k], { sl: 7, st: 7, yon: y }); if (!k && o.goz) { A.kure(y[0] * S * .92, by + r * .1 + y[1] * S * .92, L * .46 + .06 + y[2] * .55, .085, .085, .05, o.goz, { sl: 8, st: 6 }); A.kure(y[0] * S * .92, by + r * .1 + y[1] * S * .92, L * .46 + .1 + y[2] * .55, .05, .05, .05, '#1d3f9e', { sl: 7, st: 5 }); } } }
    } else if (o.horoz) { for (let i = 0; i < 6; i++) { const y = [(i % 2 ? .12 : -.12), 1.1 - i * .14, .5 + i * .13]; A.kure(y[0] * .4, by + r * .35 + .24 - i * .02, L * .46 + .1 + i * .04, .065, .42 - i * .03, .05, ['#1f5c4a', '#2b8a5b', '#1b3f6b', '#23704e', '#15506b', '#2b8a5b'][i], { sl: 8, st: 7, yon: y }); } }
    else for (let i = -2; i <= 2; i++) A.kure(i * .085, by + .02, L * .5 + .16, .06, .03, .27 - abs(i) * .025, q, { sl: 8, st: 5, z: 1 });
    // ayaklar
    for (const s of [-1, 1]) {
      const x = s * r * .42; A.k = s < 0 ? 4 : 5; P[A.k] = [x, by - r * .5, .03];
      if (yuru) { A.boru([x, by - r * .4, .03], .055, [x, .04, .02], .035, o.ayakR); for (const t of [-.09, 0, .09]) A.boru([x, .04, .03], .032, [x + t, .025, -.16], .018, o.ayakR, { sl: 5 }); }
      else if (o.uzunAyak) { A.boru([x, by - r * .4, L * .3], .035, [x, by - r * .7, L * .5 + o.uzunAyak], .026, o.ayakR); A.kure(x, by - r * .72, L * .54 + o.uzunAyak, .05, .02, .1, o.ayakR, { sl: 7, st: 4 }); }
      else A.kure(x, by - r * .86, .16, .055, .05, .12, o.ayakR, { sl: 7, st: 5 });
    }
    const y = { A, P, hy, hz, R, by, r, L }; if (o.ek) o.ek(y);
    return { A, P, bas: [0, hy + R * .9, hz + R * .05, R], goz: [0, hy + R * .16, hz - R * .95, R], adim: yuru ? 'iki' : 'uc', cirp: o.cirp || 1, by };
  }

  // ---------- deniz ----------
  function balik(o) {
    o = Object.assign({ sx: 1, sy: 1, y: .7, memeli: 0, kuyruk: .42 }, o);
    const A = new Ag(), y = o.y, { renk } = o, acik = o.acik || '#f4fbff', P = [[0, y, 0]], pr = o.profil || [[-.9, .02, -.02], [-.84, .14, -.02], [-.62, .3], [-.3, .4], [.1, .38], [.5, .25], [.8, .12], [.95, .08]];
    A.k = 0; const s0 = pr[0][0], s1 = pr[pr.length - 1][0];
    const P2 = []; pr.forEach((p, i) => { P2.push(p); const q = pr[i + 1]; if (q) P2.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (i === 0 ? .03 : .006), ((p[2] || 0) + (q[2] || 0)) / 2]); });
    A.torna(P2, 0, y, 0, o.sx, o.sy, o.desen || ((k, a, b) => b < -.3 ? acik : renk), { sl: 18 });
    const fr = o.yuzgec || kar(renk, '#000000', .15); A.k = 6; P[6] = [0, y, s1 - .08]; P[11] = [0, y, s1 + .1];
    const K = o.kuyruk;
    if (o.memeli) for (const s of [-1, 1]) A.kure(s * K * .5, y, s1 + K * .28, K * .62, .05, K * .26, fr, { sl: 12, st: 6, yon: [0, 1, 0] });
    else for (const s of [-1, 1]) A.kure(0, y + s * K * .4, s1 + K * .24, .05, K * .58, K * .3, fr, { sl: 10, st: 8, yon: [0, s, .8] });
    A.k = 0; if (o.sirt) A.kure(0, y + o.sirt[2], o.sirt[0], .05, o.sirt[1], o.sirt[3] || .2, fr, { sl: 10, st: 8, yon: [0, 1, .55] });
    const gx = pr[2][1] * o.sx;
    for (const s of [-1, 1]) { A.k = s < 0 ? 7 : 8; P[A.k] = [s * gx * 1.05, y - .1, -.3]; const F = o.yan || .42; A.kure(s * (gx * 1.02 + F * .42), y - .16, -.18, F * .55, .04, F * .24, fr, { sl: 12, st: 6, yon: [s * .3, 1, 0] }); }
    A.k = 1; P[1] = [0, y, -.4]; const G = o.goz || [.3, .08, -.68, .3];
    goz(A, 0, G[1] + y, G[2] + G[3] * .82, G[3], { x: G[0] / G[3], y: .001, z: .82, s: o.gozB || .95 });
    const e = { A, P, y, s0, s1, renk, fr, acik }; if (o.ek) o.ek(e);
    return { A, P, bas: [0, y + (o.basY || .32), o.basZ || -.42, .34], goz: [0, y + G[1], G[2] - .06, G[3] * 1.15], adim: 'yuz', memeli: o.memeli, by: y };
  }

  const boynuz = (e, renk, n, uz) => { e.A.k = 1; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = [s * e.R * (.42 + i * uz * .5), e.hy + e.R * (i ? .8 + i * uz : .62), e.hz + e.R * (.1 + i * .25)], b = [s * e.R * (.42 + (i + 1) * uz * .5), e.hy + e.R * (.8 + (i + 1) * uz), e.hz + e.R * (.1 + (i + 1) * .25)]; e.A.boru(a, e.R * .13 * (1 - i / n * .5), b, e.R * .13 * (1 - (i + 1) / n * .7), renk); } };
  const bin = (f, o) => () => f(o);

  // Hayvan tablosu: mod (kos/uc/yuz), yem (yolda topladığı), kurucu
  const TARIF = {
    '🐰': ['kos', 'havuc', bin(dortAyak, { L: .95, r: .4, b: .3, kafa: .44, kulak: 'uzun', kuyruk: 'pon', renk: '#e9ded2', acik: '#ffffff', ayak: '#fffaf5', burun: .16, burunR: '#ff7f96', arka: 1.35, adim: 'zip' })],
    '🐹': ['kos', 'havuc', bin(dortAyak, { L: .85, r: .46, b: .22, kafa: .48, kulak: 'yuvarlak', kuyruk: 'kisa', renk: '#f2b166', acik: '#fff6e8', ayak: '#ffd9b8', burun: .16, burunR: '#ff7f96', bg: .7 })],
    '🐭': ['kos', 'peynir', bin(dortAyak, { L: .9, r: .38, b: .25, kafa: .4, kulak: 'yuvarlak', kuyruk: 'uzun', renk: '#a9b0bd', kuyrukR: '#f5a9b5', ayak: '#f5b9c2', burun: .3, burunR: '#ff7f96', ek: e => { for (const s of [-1, 1]) { e.A.k = s < 0 ? 9 : 10; e.A.kure(s * e.R * .95, e.hy + e.R * .8, e.hz + e.R * .1, e.R * .55, e.R * .55, e.R * .12, '#a9b0bd', { sl: 12, st: 8 }); e.A.kure(s * e.R * .95, e.hy + e.R * .8, e.hz, e.R * .4, e.R * .4, e.R * .08, PEMBE, { sl: 10, st: 7 }); } } })],
    '🐿️': ['kos', 'findik', bin(dortAyak, { L: .9, r: .34, b: .28, k: .1, kafa: .38, kulak: 'sivri', kuyruk: 'sincap', renk: '#c9713a', acik: '#fff0dc', burun: .22 })],
    '🦔': ['kos', 'elma', bin(dortAyak, { L: .95, r: .42, b: .2, k: .1, kafa: .36, kulak: 'yuvarlak', kuyruk: 'yok', renk: '#e8c49a', acik: '#fff0dc', burun: .42, bg: .42, ek: e => { const A = e.A, z = zar(3); A.k = 0; A.kure(0, e.by + .1, .08, .5, .46, .6, '#6b4a35', { sl: 14, st: 10, z: 1 }); for (let i = 0; i < 95; i++) { const a = z() * PI * 1.1 - .05 * PI, f = z() * 1.9 - .75, y = [cos(a) * cos(f), max(.02, sin(a)) * cos(f), sin(f)], b = [y[0] * .48, e.by + .1 + y[1] * .44, .08 + y[2] * .58]; A.boru(b, .05, [b[0] + y[0] * .2, b[1] + y[1] * .2, b[2] + y[2] * .16 + .12], .004, i % 3 ? '#5a3c2b' : '#8a6246', { sl: 4, uc: '#e9d6bb' }); } } })],
    '🐶': ['kos', 'kemik', bin(dortAyak, { kulak: 'sarkik', kuyruk: 'uzun', renk: '#d99a5b', kulakR: '#8a5630', acik: '#fff3e2', burun: .38, bg: .56 })],
    '🐱': ['kos', 'balik', bin(dortAyak, { r: .36, kulak: 'sivri', kuyruk: 'uzun', renk: '#f0a03c', kuyrukD: '#d9822a', acik: '#fff4e2', burun: .16, burunR: '#ff7f96', desen: (x, y, z) => y < -.35 ? '#fff4e2' : sin(z * 15) > .35 && y > .1 ? '#d9822a' : '#f0a03c' })],
    '🦊': ['kos', 'elma', bin(dortAyak, { r: .36, kulak: 'sivri', kuyruk: 'kabarik', renk: '#f0702a', acik: '#ffffff', ayak: '#4a2b22', burun: .46, bg: .46, kulakR: '#f0702a' })],
    '🐺': ['kos', 'kemik', bin(dortAyak, { L: 1.3, r: .4, b: .5, kulak: 'sivri', kuyruk: 'kabarik', renk: '#7d8798', acik: '#eef2f7', kuyrukU: '#4e5868', burun: .46, bg: .48 })],
    '🦝': ['kos', 'elma', bin(dortAyak, { r: .42, b: .34, kulak: 'sivri', kuyruk: 'uzun', renk: '#8b93a1', kuyrukR: '#8b93a1', kuyrukD: '#3b3f4a', acik: '#f1f3f6', ayak: '#3b3f4a', gozR: '#3b3f4a', burun: .3, ek: e => { e.A.k = 11; for (let i = 0; i < 4; i++) e.A.kure(0, e.by + .3 + i * .16, e.L * .5 + .4 + i * .07, .17, .15, .17, i % 2 ? '#3b3f4a' : '#aab1bd', { sl: 10, st: 6 }); } })],
    '🦡': ['kos', 'bal', bin(dortAyak, { r: .44, b: .26, kulak: 'yuvarlak', kuyruk: 'kisa', renk: '#5c6370', acik: '#33373f', ayak: '#2c2f36', kafaR: '#f7f7f5', agiz: '#f7f7f5', burun: .44, ek: e => { e.A.k = 1; for (const s of [-1, 1]) e.A.kure(s * e.R * .5, e.hy + e.R * .22, e.hz - e.R * .12, e.R * .28, e.R * .75, e.R * .92, '#2c2f36', { sl: 10, st: 8 }); goz(e.A, 0, e.hy, e.hz - e.R * .12, e.R, {}); } })],
    '🦁': ['kos', 'kemik', bin(dortAyak, { L: 1.35, r: .43, b: .5, k: .15, kafa: .45, kulak: 'yuvarlak', kuyruk: 'puskul', puskul: '#a8521c', renk: '#f2b24a', acik: '#ffe7bd', burun: .32, bg: .6, ek: e => { const A = e.A; A.k = 1; for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI + k * .24, q = e.R * (1.02 + k * .2); A.kure(cos(a) * q, e.hy + sin(a) * q, e.hz + e.R * (.28 + k * .34), e.R * .4, e.R * .4, e.R * .36, k ? '#8f4316' : i % 2 ? '#b8591d' : '#c96a24', { sl: 8, st: 6 }); } } })],
    '🐯': ['kos', 'kemik', bin(dortAyak, { L: 1.35, r: .42, b: .48, k: .15, kulak: 'yuvarlak', kuyruk: 'uzun', renk: '#f58f2c', kuyrukD: '#35261f', acik: '#fff6ea', desen: (x, y, z) => y < -.4 ? '#fff6ea' : sin(z * 17 + abs(x) * 2) > .45 ? '#35261f' : '#f58f2c' })],
    '🐆': ['kos', 'kemik', bin(dortAyak, { L: 1.4, r: .36, b: .52, k: .11, kafa: .38, kulak: 'yuvarlak', kuyruk: 'uzun', renk: '#f3bd55', kuyrukD: '#5a3a22', acik: '#fff3d8', benek: '#4a2f1d', benekN: 34, benekB: .062, burun: .24 })],
    '🐘': ['kos', 'karpuz', bin(dortAyak, { L: 1.35, r: .6, b: .5, k: .2, kafa: .55, kulak: 'fil', kuyruk: 'puskul', renk: '#93a3b8', acik: '#aab8ca', ayak: '#8292a8', yuzsuz: 1, burunsuz: 1, ek: e => { const A = e.A; A.k = 1; const q = [[0, e.hy - e.R * .1, e.hz - e.R * .8], [0, e.hy - e.R * .35, e.hz - e.R * 1.3], [0, e.hy - e.R * .85, e.hz - e.R * 1.5], [0, e.hy - e.R * 1.3, e.hz - e.R * 1.5], [0, e.hy - e.R * 1.55, e.hz - e.R * 1.8], [0, e.hy - e.R * 1.4, e.hz - e.R * 2.05]]; q.slice(1).forEach((b, i) => { const r0 = .19 - i * .022; A.boru(q[i], r0, b, r0 - .022, '#93a3b8', { sl: 10 }); A.kure(b[0], b[1], b[2], r0 - .02, r0 - .02, r0 - .02, '#93a3b8', { sl: 9, st: 6 }); }); for (const s of [-1, 1]) A.boru([s * e.R * .45, e.hy - e.R * .4, e.hz - e.R * .7], .07, [s * e.R * .55, e.hy - e.R * .6, e.hz - e.R * 1.5], .02, '#fffbe9'); } })],
    '🦏': ['kos', 'yaprak', bin(dortAyak, { L: 1.45, r: .55, b: .4, k: .19, kafa: .46, kulak: 'sivri', kuyruk: 'puskul', renk: '#9aa0a8', acik: '#b7bcc3', burun: .6, bg: .68, burunsuz: 1, egim: 1, ek: e => { e.A.k = 1; e.A.boru([0, e.hy + e.R * .05, e.hz - e.R * 1.35], .13, [0, e.hy + e.R * .95, e.hz - e.R * 1.75], .01, '#efe6d2'); e.A.boru([0, e.hy + e.R * .2, e.hz - e.R * .92], .1, [0, e.hy + e.R * .7, e.hz - e.R * 1.05], .01, '#efe6d2'); } })],
    '🦒': ['kos', 'yaprak', bin(dortAyak, { L: 1.1, r: .38, b: .85, k: .105, kafa: .34, boyun: 1.05, egim: .3, boyunK: .62, boyunU: .62, kulak: 'yan', kuyruk: 'puskul', renk: '#f7c95c', acik: '#fff2cf', ayak: '#8a5a33', benek: '#b06a2c', benekN: 26, benekB: .1, burun: .34, boy: 2.5, ek: e => { const A = e.A; A.k = 1; const z = zar(5); for (let i = 0; i < 16; i++) { const t = .15 + i / 16 * .75, a = (z() * 2 - .5) * PI, q = .25 - t * .05; A.kure(cos(a) * q, e.by + .15 + t * 1.12, -e.L * .3 - t * .5 + sin(a) * q, .07, .08, .05, '#b06a2c', { sl: 7, st: 5, yon: [0, 1, 0] }); } for (const s of [-1, 1]) { A.boru([s * .1, e.hy + e.R * .8, e.hz], .035, [s * .12, e.hy + e.R * 1.5, e.hz], .03, '#f7c95c'); A.kure(s * .12, e.hy + e.R * 1.55, e.hz, .06, .06, .06, '#8a5a33', { sl: 8, st: 6 }); } } })],
    '🦓': ['kos', 'yaprak', bin(dortAyak, { L: 1.3, r: .4, b: .55, kafa: .38, boyun: .3, kulak: 'sivri', kuyruk: 'puskul', renk: '#ffffff', ayak: SIYAH, burun: .44, agiz: '#4a4550', desen: (x, y, z) => sin(z * 18) > .1 ? SIYAH : '#ffffff', ek: e => { e.A.k = 1; for (let i = 0; i < 6; i++) e.A.kure(0, e.hy + e.R * .9 - i * .13, e.hz + e.R * .4 + i * .09, .05, .14, .1, SIYAH, { sl: 7, st: 5 }); } })],
    '🐴': ['kos', 'havuc', bin(dortAyak, { L: 1.35, r: .41, b: .62, k: .12, kafa: .37, boyun: .38, kulak: 'sivri', kuyruk: 'at', kuyrukR: '#5b3218', renk: '#b8733a', ayak: '#4a2b1a', acik: '#e7c39a', burun: .56, bg: .58, ek: e => { e.A.k = 1; for (let i = 0; i < 8; i++) e.A.kure(0, e.hy + e.R * 1.0 - i * .11, e.hz + e.R * (.1 + i * .16), .085, .16, .13, '#5b3218', { sl: 8, st: 6 }); } })],
    '🐎': '🐴', '🦄': '🐴',
    '🦌': ['kos', 'elma', bin(dortAyak, { L: 1.2, r: .36, b: .62, k: .095, kafa: .34, boyun: .34, kulak: 'yan', kuyruk: 'pon', renk: '#b97b45', ayak: '#5a3820', acik: '#fff1dc', benek: '#fff1dc', benekN: 14, benekB: .05, burun: .38, ek: e => { boynuz(e, '#8a6a48', 3, .5); for (const s of [-1, 1]) e.A.boru([s * e.R * .72, e.hy + e.R * 1.35, e.hz + e.R * .3], .035, [s * e.R * 1.2, e.hy + e.R * 1.5, e.hz - e.R * .2], .015, '#8a6a48'); } })],
    '🐮': ['kos', 'yaprak', bin(dortAyak, { L: 1.4, r: .52, b: .45, k: .15, kulak: 'yan', kuyruk: 'puskul', renk: '#ffffff', kulakR: '#4a4149', agiz: '#ffc2c9', ayak: '#4a4149', burun: .4, bg: .66, burunsuz: 1, benek: '#4a4149', benekN: 9, benekB: .2, ek: e => { boynuz(e, '#f1e2c4', 1, .5); e.A.k = 1; for (const s of [-1, 1]) e.A.kure(s * .09, e.hy - e.R * .1, e.hz - e.R * 1.42, .035, .04, .03, '#b3606e', { sl: 6, st: 5 }); } })],
    '🐄': '🐮', '🐂': '🐃',
    '🐃': ['kos', 'yaprak', bin(dortAyak, { L: 1.45, r: .55, b: .42, k: .17, kulak: 'yan', kuyruk: 'puskul', renk: '#5a4a48', acik: '#75615c', ayak: '#3a2f2e', agiz: '#8d7770', burun: .42, bg: .66, ek: e => { for (const s of [-1, 1]) { const q = [[s * .2, e.hy + .3, e.hz], [s * .62, e.hy + .32, e.hz + .05], [s * .86, e.hy + .55, e.hz + .1], [s * .8, e.hy + .78, e.hz + .12]]; e.A.k = 1; q.slice(1).forEach((b, i) => e.A.boru(q[i], .1 - i * .025, b, .075 - i * .025, '#d8c8a8')); } } })],
    '🐑': ['kos', 'yaprak', bin(dortAyak, { L: 1.1, r: .44, b: .34, k: .1, kafa: .36, kulak: 'yan', kuyruk: 'pon', renk: '#f7f3ea', kafaR: '#5b5058', agiz: '#6d616a', ayak: '#5b5058', kulakR: '#5b5058', burun: .28, ek: e => { const z = zar(11), A = e.A; A.k = 0; for (let i = 0; i < 38; i++) { const a = z() * PI * 1.25 - .12 * PI, q = (z() - .5) * 1.05, s = .15 + z() * .07; A.kure(cos(a) * .43, e.by + sin(a) * .42, q, s, s, s, i % 3 ? '#fffdf7' : '#efe8da', { sl: 8, st: 6 }); } A.k = 1; for (const [x, y] of [[0, 1], [-.4, .85], [.4, .85]]) A.kure(x * e.R, e.hy + y * e.R, e.hz + .06, .16, .15, .16, '#fffdf7', { sl: 8, st: 6 }); } })],
    '🐐': ['kos', 'yaprak', bin(dortAyak, { L: 1.1, r: .38, b: .5, k: .1, kafa: .36, boyun: .22, kulak: 'yan', kuyruk: 'kisa', renk: '#e8e0d2', acik: '#ffffff', ayak: '#6c5b4a', burun: .38, ek: e => { boynuz(e, '#8d7a60', 3, .38); e.A.k = 1; e.A.boru([0, e.hy - e.R * .5, e.hz - e.R * .85], .1, [0, e.hy - e.R * 1.15, e.hz - e.R * .9], .02, '#ffffff'); } })],
    '🦙': ['kos', 'yaprak', bin(dortAyak, { L: 1.05, r: .44, b: .55, k: .11, kafa: .33, boyun: .72, egim: .25, boyunU: .85, kulak: 'sivri', kuyruk: 'pon', renk: '#f3dcc0', acik: '#fff5e6', burun: .32, boy: 2.1, ek: e => { const z = zar(4), A = e.A; A.k = 0; for (let i = 0; i < 26; i++) { const a = z() * PI, q = (z() - .5) * .95; A.kure(cos(a) * .42, e.by + sin(a) * .4, q, .17, .17, .17, i % 3 ? '#f3dcc0' : '#ffe9d0', { sl: 8, st: 6 }); } A.kure(0, e.by + .42, 0, .4, .07, .36, '#e2476a', { sl: 14, st: 6 }); A.k = 1; A.kure(0, e.hy + e.R * .95, e.hz, .22, .17, .2, '#fff5e6', { sl: 9, st: 7 }); } })],
    '🐫': ['kos', 'yaprak', bin(dortAyak, { L: 1.4, r: .42, b: .72, k: .115, kafa: .33, boyun: .55, egim: .8, boyunK: .6, kulak: 'yuvarlak', kuyruk: 'puskul', renk: '#d9a25e', acik: '#f0cf9f', burun: .46, horguc: 2, horgucR: '#b57c3e', boy: 2 })],
    '🐪': ['kos', 'yaprak', bin(dortAyak, { L: 1.35, r: .42, b: .74, k: .115, kafa: .33, boyun: .55, egim: .8, boyunK: .6, kulak: 'yuvarlak', kuyruk: 'puskul', renk: '#e3b472', acik: '#f7dcb2', burun: .46, horguc: 1, horgucR: '#c8924e', boy: 2 })],
    '🐗': ['kos', 'findik', bin(dortAyak, { L: 1.25, r: .5, b: .32, k: .12, kulak: 'sivri', kuyruk: 'kisa', renk: '#7a5a48', acik: '#94705a', agiz: '#c99884', burunR: '#8d5f52', burun: .56, bg: .44, ek: e => { const A = e.A; A.k = 1; for (const s of [-1, 1]) A.boru([s * .16, e.hy - e.R * .4, e.hz - e.R * 1.05], .045, [s * .27, e.hy + e.R * .02, e.hz - e.R * 1.2], .01, '#fffbe9'); A.k = 0; for (let i = 0; i < 9; i++) A.boru([0, e.by + .42, -.5 + i * .13], .07, [0, e.by + .66, -.44 + i * .13], .01, '#4a342a', { sl: 5 }); } })],
    '🐷': ['kos', 'elma', bin(dortAyak, { r: .48, b: .28, kulak: 'sivri', kuyruk: 'kisa', renk: '#ffb0c0', acik: '#ffd3dc', agiz: '#ff93a9', burunsuz: 1, burun: .28, ek: e => { e.A.k = 1; for (const s of [-1, 1]) e.A.kure(s * .07, e.hy - e.R * .2, e.hz - e.R * 1.17, .03, .045, .03, '#b8506a', { sl: 6, st: 5 }); } })],
    '🐻': ['kos', 'bal', bin(dortAyak, { L: 1.25, r: .52, b: .36, k: .17, kafa: .48, kulak: 'yuvarlak', renk: '#9a6338', acik: '#e8c79f', ic: '#e8c79f', burun: .3 })],
    '🐼': ['kos', 'yaprak', bin(dortAyak, { L: 1.2, r: .52, b: .34, k: .18, kafa: .5, kulak: 'yuvarlak', renk: '#ffffff', kulakR: '#322d38', ic: '#322d38', ayak: '#322d38', gozR: '#322d38', burun: .24, desen: (x, y, z) => z < -.42 ? '#322d38' : '#ffffff', ek: e => { [2, 3, 4, 5].forEach(k => { e.A.k = k; const p = e.P[k]; e.A.kure(p[0] * 1.06, p[1] - .16, p[2], .23, .3, .24, '#322d38', { sl: 10, st: 8 }); }); } })],
    '🐨': ['kos', 'yaprak', bin(dortAyak, { L: 1.05, r: .46, b: .32, k: .15, kafa: .5, kulak: 'yuvarlak', renk: '#a3acb9', acik: '#f0f3f6', burun: .1, bg: .4, burunsuz: 1, ek: e => { const A = e.A; for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; A.kure(s * e.R * .98, e.hy + e.R * .52, e.hz + e.R * .08, e.R * .5, e.R * .48, e.R * .2, '#a3acb9', { sl: 12, st: 8 }); A.kure(s * e.R * .98, e.hy + e.R * .5, e.hz - e.R * .08, e.R * .34, e.R * .32, e.R * .12, '#ffe3e8', { sl: 10, st: 7 }); } A.k = 1; A.kure(0, e.hy - e.R * .06, e.hz - e.R * .98, e.R * .19, e.R * .3, e.R * .16, '#3b3640', { sl: 10, st: 8 }); } })],
    '🐵': ['kos', 'muz', bin(dortAyak, { L: 1.0, r: .37, b: .5, k: .11, kafa: .43, boyun: .2, kulak: 'yok', kuyruk: 'uzun', renk: '#8a5a38', acik: '#f3cfa4', ayak: '#f3cfa4', burun: .14, bg: .62, burunR: '#7a4a30', gozR: '#f3cfa4', ek: e => { for (const s of [-1, 1]) { e.A.k = s < 0 ? 9 : 10; e.A.kure(s * e.R * 1.08, e.hy + e.R * .1, e.hz + .04, e.R * .32, e.R * .36, e.R * .14, '#8a5a38', { sl: 10, st: 7 }); e.A.kure(s * e.R * 1.08, e.hy + e.R * .1, e.hz - .04, e.R * .2, e.R * .24, e.R * .08, '#f3cfa4', { sl: 8, st: 6 }); } } })],
    '🐒': '🐵',
    '🦍': ['kos', 'muz', bin(dortAyak, { L: 1.0, r: .52, b: .48, k: .17, kafa: .42, boyun: .1, kulak: 'yok', kuyruk: 'yok', renk: '#4b4652', acik: '#8b8494', ayak: '#36323c', agiz: '#8b8494', burun: .16, bg: .66, gozR: '#8b8494', ek: e => { e.A.k = 0; e.A.kure(0, e.by + .3, .1, .4, .25, .4, '#a9a4b2', { sl: 12, st: 7 }); [2, 3].forEach(k => { e.A.k = k; e.A.kure(e.P[k][0] * 1.25, e.P[k][1] + .02, e.P[k][2], .24, .3, .25, '#4b4652', { sl: 10, st: 8 }); }); e.A.k = 1; e.A.kure(0, e.hy + e.R * .75, e.hz + .06, .26, .22, .26, '#4b4652', { sl: 10, st: 7 }); } })],
    '🐸': ['kos', 'sinek', bin(dortAyak, { L: .95, r: .44, b: .16, k: .12, kafa: .44, en: 1.12, kulak: 'yok', kuyruk: 'yok', renk: '#5cb84a', acik: '#e4f7b4', ayak: '#4aa03a', yuzsuz: 1, burunsuz: 1, adim: 'zip', arka: 1.9, benek: '#3f8f35', benekN: 9, benekB: .07, ek: e => { const A = e.A; A.k = 1; for (const s of [-1, 1]) { A.kure(s * e.R * .55, e.hy + e.R * .72, e.hz - e.R * .2, e.R * .36, e.R * .38, e.R * .36, '#5cb84a', { sl: 10, st: 8 }); A.kure(s * e.R * .56, e.hy + e.R * .76, e.hz - e.R * .42, e.R * .26, e.R * .28, e.R * .2, '#ffffff', { sl: 10, st: 7 }); A.kure(s * e.R * .56, e.hy + e.R * .76, e.hz - e.R * .56, e.R * .15, e.R * .18, e.R * .1, SIYAH, { sl: 8, st: 6 }); } A.kure(0, e.hy - e.R * .3, e.hz - e.R * .78, e.R * .7, e.R * .05, e.R * .22, '#2f6e2a', { sl: 10, st: 5 }); }, gozB: .01 })],
    '🦎': ['kos', 'sinek', bin(dortAyak, { L: 1.2, r: .32, b: .24, k: .09, kafa: .36, kulak: 'yok', kuyruk: 'yok', renk: '#4fc06a', acik: '#d9f59a', burun: .3, bg: .6, gozB: 1.25, burunsuz: 1, desen: (x, y, z) => y < -.35 ? '#d9f59a' : [[79, 192, 106], [60, 190, 200], [250, 190, 70], [240, 110, 140]][Math.floor((z + 1) * 3.99) % 4], ek: e => { const A = e.A; for (let i = 0; i < 9; i++) { A.k = i < 4 ? 6 : 11; const a = i * .5; A.kure(0, e.by + .1 + (i > 4 ? sin(a - 2) * .28 : i * .03), .62 + (i < 6 ? i * .12 : .6 + cos(a - 2) * .16), .14 - i * .012, .14 - i * .012, .14 - i * .01, ['#4fc06a', '#3cbec8', '#fabe46', '#f06e8c'][i % 4], { sl: 8, st: 6 }); } A.k = 0; for (let i = 0; i < 8; i++) A.boru([0, e.by + .27, -.45 + i * .13], .06, [0, e.by + .44, -.4 + i * .13], .01, '#2f9a55', { sl: 5 }); } })],
    '🐊': ['yuz', 'balik', () => { const A = new Ag(), y = .6, y1 = '#5e9e4c', a1 = '#e6efb4', P = [[0, y, 0], [0, y, -.45]]; A.k = 0; A.torna([[-.62, .26], [-.4, .36], [0, .42], [.4, .36], [.72, .24]], 0, y, 0, 1.1, .78, (k, a, b) => b < -.35 ? a1 : y1, { sl: 16 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) A.boru([s * .16, y + .28, -.45 + i * .2], .07, [s * .17, y + .46, -.4 + i * .2], .005, '#3f7a35', { sl: 5 }); A.k = 6; P[6] = [0, y, .66]; P[11] = [0, y, 1.1]; A.torna([[.62, .26], [.9, .19], [1.15, .13]], 0, y, 0, 1, .9, (k, a, b) => b < -.35 ? a1 : y1, { sl: 12 }); for (let i = 0; i < 3; i++) A.boru([0, y + .2 - i * .03, .75 + i * .16], .06, [0, y + .38 - i * .03, .8 + i * .16], .005, '#3f7a35', { sl: 5 }); A.k = 11; A.torna([[1.1, .14], [1.4, .08], [1.7, .015]], 0, y, 0, 1, .9, y1, { sl: 10 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([s, f], i) => { A.k = 2 + i; P[2 + i] = [s * .34, y - .1, f * .38]; A.boru([s * .3, y - .08, f * .38], .13, [s * .58, y - .3, f * .38 + .05], .08, y1); A.kure(s * .64, y - .34, f * .38, .13, .05, .15, '#4c8a3d', { sl: 8, st: 5 }); }); A.k = 1; A.kure(0, y + .08, -.72, .32, .27, .32, y1, { sl: 14, st: 10 }); A.kure(0, y + .02, -1.14, .22, .11, .46, y1, { sl: 14, st: 8, z: 1 }); A.kure(0, y - .07, -1.12, .2, .07, .42, a1, { sl: 12, st: 6, z: 1 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) A.boru([s * .19, y - .02, -.95 - i * .12], .028, [s * .2, y - .11, -.95 - i * .12], .003, '#ffffff', { sl: 4 }); for (const s of [-1, 1]) A.kure(s * .08, y + .12, -1.52, .035, .03, .035, '#3f7a35', { sl: 6, st: 4 }); goz(A, 0, y + .22, -.62, .36, { x: .46, y: .12, z: .7, s: 1.1 }); return { A, P, bas: [0, y + .36, -.66, .28], goz: [0, y + .28, -.92, .3], adim: 'yuz', by: y }; }],
    '🦖': ['kos', 'kemik', () => { const A = new Ag(), c = '#58b368', a1 = '#e9f7c0', P = [[0, 1, 0]]; const d = (x, y) => y < -.3 ? a1 : c; A.k = 0; A.kure(0, 1.0, .02, .42, .5, .5, (x, y, z) => z < -.45 ? a1 : c, { sl: 16, st: 12 }); A.k = 6; P[6] = [0, .95, .36]; P[11] = [0, .8, .85]; A.torna([[.2, .36], [.55, .27, -.08], [.9, .17, -.14]], 0, .92, 0, 1, 1, c, { sl: 12 }); A.k = 11; A.torna([[.86, .175, -.14], [1.2, .09, -.12], [1.5, .015, -.02]], 0, .92, 0, 1, 1, c, { sl: 10 }); A.k = 1; P[1] = [0, 1.3, -.2]; A.boru([0, 1.15, -.12], .3, [0, 1.62, -.34], .24, c, { sl: 12 }); A.kure(0, 1.76, -.42, .37, .34, .38, d, { sl: 16, st: 12 }); A.kure(0, 1.66, -.78, .28, .2, .3, d, { sl: 14, st: 10 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) A.boru([s * (.22 - i * .02), 1.57, -.76 - i * .08], .03, [s * (.22 - i * .02), 1.47, -.77 - i * .08], .003, '#ffffff', { sl: 4 }); for (const s of [-1, 1]) A.kure(s * .09, 1.78, -1.04, .03, .03, .03, '#2f7a42', { sl: 6, st: 4 }); goz(A, 0, 1.84, -.42, .38, { s: 1.05, z: .86 }); for (let i = 0; i < 9; i++) { A.k = i < 3 ? 1 : i < 7 ? 0 : 6; const q = [[2.08, -.36], [1.98, -.12], [1.78, .06], [1.56, .2], [1.46, .3], [1.36, .4], [1.24, .5], [1.1, .64], [.98, .8]][i]; A.boru([0, q[0] - .08, q[1]], .08, [0, q[0] + .13, q[1] + .07], .005, '#ff9a4a', { sl: 5 }); } for (const s of [-1, 1]) { A.k = s < 0 ? 2 : 3; P[A.k] = [s * .36, 1.18, -.26]; A.boru([s * .36, 1.18, -.24], .085, [s * .36, .98, -.48], .05, c); A.k = s < 0 ? 4 : 5; P[A.k] = [s * .27, .82, .06]; A.kure(s * .3, .74, .05, .2, .32, .26, c, { sl: 10, st: 8 }); A.boru([s * .3, .6, .08], .13, [s * .3, .12, .06], .09, c); A.kure(s * .3, .08, -.06, .14, .085, .22, '#469a57', { sl: 9, st: 6 }); } return { A, P, bas: [0, 2.06, -.4, .36], goz: [0, 1.9, -.76, .38], adim: 'iki', by: 1, boy: 2 }; }],
    '🦘': ['kos', 'yaprak', () => { const A = new Ag(), c = '#c98a50', a1 = '#f8e2c4', P = [[0, .9, 0]]; A.k = 0; A.kure(0, .82, .05, .36, .46, .42, (x, y, z) => z < -.4 ? a1 : c, { sl: 16, st: 12 }); A.kure(0, 1.15, -.1, .27, .34, .28, (x, y, z) => z < -.35 ? a1 : c, { sl: 14, st: 10 }); A.kure(0, .72, -.34, .2, .15, .1, '#ffd9a8', { sl: 10, st: 6 }); A.k = 6; P[6] = [0, .62, .36]; P[11] = [0, .4, .8]; A.torna([[.25, .2], [.6, .14, -.14], [.86, .1, -.26]], 0, .68, 0, 1, 1, c, { sl: 10 }); A.k = 11; A.torna([[.82, .105, -.25], [1.15, .075, -.3], [1.4, .02, -.22]], 0, .68, 0, 1, 1, c, { sl: 10 }); A.k = 1; P[1] = [0, 1.36, -.14]; A.boru([0, 1.3, -.12], .19, [0, 1.62, -.26], .17, c); A.kure(0, 1.72, -.32, .26, .25, .28, c, { sl: 14, st: 10 }); A.kure(0, 1.64, -.56, .16, .14, .2, a1, { sl: 10, st: 8 }); A.kure(0, 1.69, -.76, .055, .045, .04, SIYAH, { sl: 7, st: 5 }); goz(A, 0, 1.74, -.32, .28, { s: 1.15 }); yanak(A, 0, 1.72, -.32, .27); for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; P[A.k] = [s * .12, 1.9, -.28]; A.kure(s * .17, 2.12, -.24, .085, .27, .06, c, { sl: 9, st: 8, yon: [s * .25, 1, 0] }); A.kure(s * .17, 2.12, -.28, .045, .2, .04, PEMBE, { sl: 8, st: 6, yon: [s * .25, 1, 0] }); A.k = s < 0 ? 2 : 3; P[A.k] = [s * .24, 1.22, -.24]; A.boru([s * .25, 1.22, -.22], .08, [s * .22, .95, -.44], .055, c); A.kure(s * .22, .92, -.46, .06, .06, .06, '#8a5a33', { sl: 7, st: 5 }); A.k = s < 0 ? 4 : 5; P[A.k] = [s * .27, .72, .14]; A.kure(s * .3, .62, .1, .17, .34, .3, c, { sl: 10, st: 8 }); A.boru([s * .3, .42, .24], .1, [s * .3, .1, .16], .065, c); A.kure(s * .3, .07, -.08, .09, .07, .34, '#8a5a33', { sl: 9, st: 6, z: 1 }); } return { A, P, bas: [0, 1.94, -.3, .26], goz: [0, 1.78, -.6, .28], adim: 'zip', by: .9, boy: 1.95 }; }],
    '🐥': ['kos', 'findik', bin(kus, { yuru: 1, b: .26, L: .75, r: .4, kafa: .38, boyun: .16, boyunZ: -.12, gaga: .13, gagaK: .06, renk: '#ffd43b', acik: '#ffe680', gozB: 1.15, kanatU: '#f5b81f' })],
    '🐣': '🐥', '🐤': '🐥',
    '🐓': ['kos', 'findik', bin(kus, { yuru: 1, b: .42, L: .95, r: .38, kafa: .29, boyun: .34, boyunZ: .02, gaga: .16, renk: '#c8562c', acik: '#e8954a', kafaR: '#f0a13c', boyunR: '#f0a13c', kanatR: '#a63f22', horoz: 1, ek: e => { e.A.k = 1; for (let i = 0; i < 4; i++) e.A.kure(0, e.hy + e.R * (1.02 + (i === 1 ? .2 : i === 2 ? .12 : 0)), e.hz - e.R * .5 + i * .13, .05, .13, .085, '#e5333f', { sl: 8, st: 6 }); for (const s of [-1, 1]) e.A.kure(s * .06, e.hy - e.R * .75, e.hz - e.R * .85, .055, .12, .05, '#e5333f', { sl: 7, st: 6 }); } })],
    '🐔': '🐓',
    '🦃': ['kos', 'findik', bin(kus, { yuru: 1, b: .36, L: .95, r: .44, kafa: .27, boyun: .36, boyunZ: .04, gaga: .15, renk: '#6b4430', acik: '#8a5a3c', kafaR: '#7fb0d8', boyunR: '#d8504e', kanatR: '#8a5a3c', yelpaze: ['#8f3f22', '#e08a3c', '#f4d08a'], ek: e => { e.A.k = 1; e.A.kure(0, e.hy - e.R * .55, e.hz - e.R * .95, .05, .17, .05, '#e5333f', { sl: 7, st: 6 }); } })],
    '🦚': ['kos', 'findik', bin(kus, { yuru: 1, b: .42, L: .9, r: .36, kafa: .25, boyun: .48, boyunZ: .04, gaga: .15, renk: '#1f77c9', acik: '#2f9ad6', boyunR: '#1f66bf', kanatR: '#2aa38c', yelpaze: ['#1f9e6b', '#36c088', '#7ad86f'], goz: '#ffd24a', ek: e => { e.A.k = 1; for (const t of [-.09, 0, .09]) { e.A.boru([t * .3, e.hy + e.R * .8, e.hz], .014, [t, e.hy + e.R * 1.55, e.hz + .05], .012, '#1f77c9', { sl: 4 }); e.A.kure(t, e.hy + e.R * 1.62, e.hz + .05, .035, .035, .035, '#36c088', { sl: 6, st: 5 }); } } })],
    '🦉': ['uc', 'yildiz', bin(kus, { L: .9, r: .42, kafa: .46, boyun: .12, kanat: 1.1, en: .5, gaga: .1, gagaE: .12, renk: '#9a6b42', acik: '#ecd6b4', yuz: '#f7e8cc', gozB: 1.35, kanatU: '#5f3f28', ek: e => { for (const s of [-1, 1]) { e.A.k = 1; e.A.boru([s * e.R * .5, e.hy + e.R * .7, e.hz], .11, [s * e.R * .78, e.hy + e.R * 1.35, e.hz - .02], .01, '#7a5232'); } } })],
    '🦅': ['uc', 'balik', bin(kus, { L: 1.1, r: .34, kafa: .3, kanat: 1.35, en: .5, gaga: .2, gagaE: .14, renk: '#6b4428', acik: '#7d5434', kafaR: '#ffffff', boyunR: '#ffffff', kanatU: '#3f2818', kuyrukR: '#ffffff', gozB: .95, cirp: .7 })],
    '🦜': ['uc', 'yildiz', bin(kus, { L: .95, r: .33, kafa: .34, kanat: 1.05, en: .44, gaga: .12, gagaE: .2, gagaK: .16, gagaR: '#3a3540', renk: '#e8383f', acik: '#f2555a', yuz: '#ffffff', kanatR: '#e8383f', kanatO: '#ffc93c', kanatU: '#2c7be0', kuyrukR: '#2c7be0' })],
    '🦩': ['uc', 'karides', bin(kus, { L: .9, r: .33, kafa: .23, boyun: .55, boyunZ: .42, boyunU: .55, kanat: 1.15, en: .42, gaga: .2, gagaE: .16, gagaR: '#ffd9c2', gagaU: '#3a3540', renk: '#ff8fb0', acik: '#ffb8cc', kanatU: '#e0527e', uzunAyak: .75, ayakR: '#f0709a', gozB: 1.2 })],
    '🦢': ['uc', 'yaprak', bin(kus, { L: 1.1, r: .38, kafa: .24, boyun: .55, boyunZ: .4, boyunU: .6, kanat: 1.25, en: .5, gaga: .2, gagaR: '#ff8a2e', renk: '#ffffff', acik: '#f3f6fb', kanatU: '#dfe6f0', kuyrukR: '#e8eef6', cirp: .8, gozB: 1.2 })],
    '🦆': '🦢',
    '🦇': ['uc', 'yildiz', () => { const A = new Ag(), y = .75, c = '#6d5a8a', P = [[0, y, 0]]; A.k = 0; A.kure(0, y, .05, .3, .33, .36, (a, b) => b < -.1 ? '#a593c2' : c, { sl: 14, st: 10 }); A.k = 1; P[1] = [0, y + .15, -.2]; A.kure(0, y + .28, -.36, .34, .32, .32, c, { sl: 16, st: 12 }); A.kure(0, y + .19, -.62, .15, .11, .1, '#a593c2', { sl: 10, st: 7 }); A.kure(0, y + .23, -.71, .05, .04, .04, SIYAH, { sl: 7, st: 5 }); for (const s of [-1, 1]) A.boru([s * .05, y + .1, -.67], .02, [s * .05, y + .02, -.68], .002, '#ffffff', { sl: 4 }); goz(A, 0, y + .28, -.36, .35, { s: 1.2 }); yanak(A, 0, y + .28, -.36, .34); for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; P[A.k] = [s * .2, y + .5, -.32]; A.kure(s * .24, y + .68, -.3, .15, .27, .06, c, { sl: 10, st: 8, yon: [s * .3, 1, 0] }); A.kure(s * .24, y + .68, -.35, .09, .19, .04, PEMBE, { sl: 8, st: 6, yon: [s * .3, 1, 0] }); A.k = s < 0 ? 7 : 8; P[A.k] = [s * .24, y + .12, 0]; const u = [s * .24, y + .14, -.12], q = [[s * 1.28, y + .2, -.28], [s * 1.2, y + .1, .34], [s * .82, y + .08, .16], [s * .72, y + .08, .48], [s * .42, y + .08, .22], [s * .24, y + .08, .4]]; for (let i = 0; i < 5; i++) A.uc(u, q[i], q[i + 1], i % 2 ? '#8d76b3' : '#7f69a5'); q.slice(0, 4).forEach((b, i) => { if (i !== 2) A.boru(u, .035, b, .015, '#5a4874', { sl: 5 }); }); } A.k = 6; P[6] = [0, y, .3]; A.kure(0, y - .12, .4, .1, .04, .14, c, { sl: 8, st: 5 }); return { A, P, bas: [0, y + .58, -.34, .33], goz: [0, y + .32, -.68, .34], adim: 'uc', cirp: 1.4, by: y }; }],
    '🐝': ['uc', 'cicek', () => bocek({ renk: '#ffc93c', cizgi: '#3a3038', kafa: '#ffd35c', kanat: '#e8f6ff', igne: 1, cirp: 3 })],
    '🐞': ['uc', 'cicek', () => bocek({ renk: '#e8323c', kafa: '#352d36', kanat: '#f3f7ff', benek: '#352d36', kabuk: 1, cirp: 2.6 })],
    '🦋': ['uc', 'cicek', () => { const A = new Ag(), y = .75, P = [[0, y, 0], [0, y + .05, -.4]]; A.k = 0; A.kure(0, y, 0, .13, .13, .5, '#4a3b63', { sl: 10, st: 10, z: 1 }); A.k = 1; A.kure(0, y + .08, -.52, .22, .21, .2, '#5d4a7c', { sl: 14, st: 10 }); goz(A, 0, y + .08, -.52, .24, { s: 1.35 }); yanak(A, 0, y + .08, -.52, .22); for (const s of [-1, 1]) { A.boru([s * .08, y + .25, -.55], .018, [s * .22, y + .52, -.68], .012, '#4a3b63', { sl: 5 }); A.kure(s * .22, y + .54, -.69, .045, .045, .045, '#ffd24a', { sl: 7, st: 5 }); A.k = s < 0 ? 7 : 8; P[A.k] = [s * .08, y, 0]; A.kure(s * .62, y + .02, -.2, .56, .035, .42, (a, b, c) => a * a + c * c > .72 ? '#3b2d5a' : a * a + c * c > .34 ? '#ff8a3c' : '#ffc24a', { sl: 18, st: 12, yon: [0, 1, 0] }); A.kure(s * .5, y, .38, .4, .03, .34, (a, b, c) => a * a + c * c > .7 ? '#3b2d5a' : a * a + c * c > .3 ? '#ff5c8a' : '#ffb3c8', { sl: 16, st: 12, yon: [0, 1, 0] }); A.kure(s * .82, y + .05, -.3, .09, .02, .09, '#ffffff', { sl: 8, st: 5 }); A.k = 1; } return { A, P, bas: [0, y + .28, -.5, .22], goz: [0, y + .1, -.74, .23], adim: 'uc', cirp: .9, by: y }; }],
    '🐜': ['kos', 'peynir', () => { const A = new Ag(), y = .5, c = '#8c3b2b', P = [[0, y, 0], [0, y + .06, -.3]]; A.k = 0; A.kure(0, y, 0, .2, .2, .24, c, { sl: 12, st: 9 }); A.kure(0, y + .06, .5, .32, .3, .4, (a, b, d) => sin(d * 9) > .5 ? '#74301f' : c, { sl: 14, st: 12, z: 1 }); A.kure(0, y, .2, .09, .09, .12, c, { sl: 8, st: 6 }); A.k = 1; A.kure(0, y + .14, -.46, .33, .31, .3, '#9c4634', { sl: 16, st: 12 }); goz(A, 0, y + .14, -.46, .34, { s: 1.3 }); yanak(A, 0, y + .14, -.46, .33); for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; P[A.k] = [s * .12, y + .4, -.5]; A.boru([s * .12, y + .4, -.5], .025, [s * .24, y + .68, -.58], .02, c, { sl: 5 }); A.boru([s * .24, y + .68, -.58], .022, [s * .3, y + .74, -.8], .025, c, { sl: 5 }); [[-.12, 2], [.02, 4], [.16, 2]].forEach(([z, b], i) => { A.k = b + (s > 0 ? 1 : 0); P[A.k] = [s * .16, y - .05, z]; A.boru([s * .15, y - .04, z], .045, [s * .5, y + .06, z + (i - 1) * .18], .035, c, { sl: 6 }); A.boru([s * .5, y + .06, z + (i - 1) * .18], .035, [s * .62, .02, z + (i - 1) * .3], .02, c, { sl: 6 }); }); } return { A, P, bas: [0, y + .44, -.44, .32], goz: [0, y + .19, -.77, .34], adim: 'kos', by: y }; }],
    '🐛': ['kos', 'yaprak', () => { const A = new Ag(), P = [[0, .4, 0], [0, .55, -.5]], R1 = ['#7ccf4a', '#a5e05c']; [[0, 0, .3], [2, .34, .29], [4, .66, .27], [6, .96, .24], [11, 1.22, .2]].forEach(([k, z, r], i) => { A.k = k; P[k] = [0, .3, z]; A.kure(0, .22 + r, z - .3, r, r * 1.02, r * .8, R1[i % 2], { sl: 14, st: 10 }); for (const s of [-1, 1]) A.kure(s * r * .6, .16, z - .3, .08, .07, .09, '#ff9a4a', { sl: 7, st: 5 }); }); A.k = 1; A.kure(0, .72, -.62, .37, .36, .34, '#8edb58', { sl: 16, st: 12 }); goz(A, 0, .72, -.62, .38, { s: 1.2 }); yanak(A, 0, .72, -.62, .37); for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; P[A.k] = [s * .14, 1.02, -.6]; A.boru([s * .14, 1.02, -.6], .03, [s * .24, 1.3, -.64], .02, '#4f9a30', { sl: 5 }); A.kure(s * .24, 1.33, -.64, .07, .07, .07, '#ff6b8b', { sl: 8, st: 6 }); } kaykay(A, .22, 1.9); return { A, P, bas: [0, 1.05, -.6, .36], goz: [0, .78, -.97, .38], adim: 'kay', by: .4 }; }],
    '🐌': ['kos', 'yaprak', () => { const A = new Ag(), P = [[0, .4, 0], [0, .5, -.4]], c = '#f2c98f'; A.k = 0; A.kure(0, .3, .05, .26, .15, .85, c, { sl: 14, st: 12, z: 1 }); const S = [0, .78, .15]; for (let i = 0; i < 26; i++) { const a = i * .42 - .6, q = .05 + i * .0155, r = .08 + i * .0085; for (const s of i > 18 ? [0] : [-1, 1]) A.kure(s * (.2 - i * .009), S[1] + sin(a) * q, S[2] + cos(a) * q, r * 1.15, r, r, i % 4 < 2 ? '#e2643c' : '#f49a52', { sl: 9, st: 7 }); } A.kure(0, S[1], S[2], .24, .42, .42, '#d9552f', { sl: 14, st: 10 }); A.k = 1; A.boru([0, .32, -.55], .2, [0, .74, -.76], .19, c, { sl: 12 }); A.kure(0, .82, -.78, .27, .25, .25, c, { sl: 14, st: 10 }); yanak(A, 0, .84, -.78, .27); for (const s of [-1, 1]) { A.k = s < 0 ? 9 : 10; P[A.k] = [s * .1, 1, -.8]; A.boru([s * .11, .98, -.8], .04, [s * .17, 1.28, -.86], .035, c); A.kure(s * .17, 1.36, -.86, .12, .12, .11, '#ffffff', { sl: 10, st: 8 }); A.kure(s * .17, 1.36, -.95, .07, .08, .05, SIYAH, { sl: 8, st: 6 }); } kaykay(A, .16, 1.7); return { A, P, bas: [0, 1.06, -.76, .26], goz: [0, 1.36, -.94, .3], adim: 'kay', by: .4 }; }],
    '🐢': ['yuz', 'yosun', () => { const A = new Ag(), y = .6, d = '#7fc45c', P = [[0, y, 0], [0, y, -.5]]; A.k = 0; A.kure(0, y, 0, .6, .36, .7, (a, b, c) => b < -.02 ? '#f0e0a4' : '#3f8f5a', { sl: 18, st: 12 }); A.kure(0, y - .02, 0, .66, .08, .76, '#2f7046', { sl: 18, st: 6 }); [[0, 0], [0, -.42], [0, .42], [.32, -.2], [-.32, -.2], [.32, .24], [-.32, .24]].forEach(([x, z]) => { const q = Math.sqrt(max(.05, 1 - (x / .6) ** 2 - (z / .7) ** 2)); A.pul([0, y, 0], [.61, .37, .71], [x / .6, q, z / .7], .17, '#6cc07e'); }); A.k = 1; A.boru([0, y - .02, -.5], .17, [0, y + .1, -.84], .15, d); A.kure(0, y + .16, -.96, .27, .25, .27, d, { sl: 14, st: 10 }); goz(A, 0, y + .16, -.96, .28, { s: 1.2 }); yanak(A, 0, y + .16, -.96, .27); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([s, f], i) => { A.k = 2 + i; P[2 + i] = [s * .42, y - .06, f * .42]; const b = f < 0 ? 1 : .62; A.kure(s * (.42 + .34 * b), y - .08, f * .46 + .14 * b, .42 * b, .055, .19 * b, d, { sl: 12, st: 6, yon: [0, 1, 0] }); }); A.k = 6; P[6] = [0, y - .04, .66]; A.boru([0, y - .04, .64], .08, [0, y - .06, .86], .01, d); return { A, P, bas: [0, y + .39, -.94, .26], goz: [0, y + .2, -1.22, .28], adim: 'yuz', by: y }; }],
    '🐧': ['yuz', 'balik', () => { const A = new Ag(), y = .65, c = '#2f3a52', P = [[0, y, 0], [0, y + .05, -.45]]; A.k = 0; A.torna([[-.6, .2], [-.42, .32], [-.1, .4], [.28, .36], [.56, .22], [.72, .05]], 0, y, 0, 1, .95, (k, a, b) => b < -.05 ? '#ffffff' : c, { sl: 18 }); A.k = 1; A.kure(0, y + .1, -.76, .34, .32, .33, (a, b, d) => d < -.35 && b < .55 ? '#ffffff' : c, { sl: 18, st: 14 }); A.boru([0, y + .04, -1.04], .11, [0, y + .01, -1.3], .015, '#ffa62e'); goz(A, 0, y + .1, -.76, .35, { s: 1.05, z: .84 }); yanak(A, 0, y + .12, -.76, .35); for (const s of [-1, 1]) { A.k = s < 0 ? 7 : 8; P[A.k] = [s * .34, y + .05, -.25]; A.kure(s * .64, y + .02, -.08, .36, .05, .16, c, { sl: 12, st: 6, yon: [0, 1, 0] }); A.k = s < 0 ? 4 : 5; P[A.k] = [s * .15, y - .08, .6]; A.kure(s * .17, y - .1, .78, .11, .045, .19, '#ffa62e', { sl: 9, st: 5 }); } A.k = 6; P[6] = [0, y, .7]; A.kure(0, y + .04, .78, .1, .04, .12, c, { sl: 8, st: 5 }); A.k = 1; A.kure(0, y - .12, -.55, .37, .1, .17, '#e8475a', { sl: 14, st: 7 }); return { A, P, bas: [0, y + .4, -.74, .33], goz: [0, y + .15, -1.08, .35], adim: 'yuz', memeli: 1, by: y }; }],
    '🦭': ['yuz', 'balik', bin(balik, { memeli: 1, renk: '#8f9fb5', acik: '#dfe7f0', profil: [[-.95, .04, .06], [-.86, .22, .06], [-.62, .33, .05], [-.35, .36], [0, .42], [.4, .34], [.75, .18], [.95, .1]], goz: [.15, .16, -.86, .3], gozB: 1.2, kuyruk: .34, yan: .5, basY: .4, basZ: -.7, ek: e => { e.A.k = 1; for (const s of [-1, 1]) e.A.kure(s * .08, e.y - .02, -.96, .11, .09, .09, '#f4f8fc', { sl: 9, st: 7 }); e.A.kure(0, e.y + .07, -1.0, .06, .045, .04, SIYAH, { sl: 8, st: 6 }); } })],
    '🦦': ['yuz', 'balik', bin(dortAyak, { L: 1.45, r: .33, b: .2, k: .1, kafa: .36, kulak: 'yuvarlak', kuyruk: 'yok', renk: '#8a5f44', acik: '#e9cfae', burun: .24, bg: .68, adim: 'yuz', ek: e => { e.A.k = 6; e.A.torna([[.6, .17], [.95, .11], [1.35, .02]], 0, e.by, 0, 1.2, .7, '#7a5239', { sl: 10 }); } })],
    '🐬': ['yuz', 'balik', bin(balik, { memeli: 1, renk: '#4d9be0', acik: '#eaf6ff', sirt: [.02, .3, .42, .14], goz: [.24, .1, -.66, .28], ek: e => { e.A.k = 1; e.A.kure(0, e.y - .04, -.98, .11, .085, .27, (a, b) => b < -.1 ? '#eaf6ff' : '#4d9be0', { sl: 12, st: 8, z: 1 }); } })],
    '🐳': ['yuz', 'karides', bin(balik, { memeli: 1, renk: '#3f86d8', acik: '#dff0ff', y: .8, sx: 1.12, profil: [[-.95, .03], [-.9, .3], [-.66, .5], [-.25, .58], [.2, .48], [.6, .24], [.9, .11], [1.02, .08]], kuyruk: .55, goz: [.36, .02, -.78, .3], gozB: 1.15, basY: .56, basZ: -.4, ek: e => { const A = e.A; A.k = 0; A.kure(0, e.y + .57, -.3, .09, .03, .09, '#2b62a3', { sl: 8, st: 4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; A.boru([0, e.y + .58, -.3], .045, [cos(a) * .22, e.y + .98, -.3 + sin(a) * .22], .03, '#bfe6ff', { sl: 6 }); A.kure(cos(a) * .24, e.y + 1.0, -.3 + sin(a) * .24, .07, .07, .07, '#e6f7ff', { sl: 7, st: 5 }); } } })],
    '🐋': ['yuz', 'karides', bin(balik, { memeli: 1, renk: '#35589a', acik: '#cfdcf0', y: .8, sx: 1.15, sy: .92, profil: [[-1.05, .05, -.04], [-.98, .3, -.03], [-.7, .47], [-.25, .52], [.25, .42], [.65, .22], [.95, .1], [1.08, .07]], kuyruk: .58, sirt: [.42, .2, .3, .14], yan: .62, goz: [.4, .02, -.72, .26], gozB: 1.05, basY: .47, desen: (k, a, b) => b < -.3 ? (sin(a * 22) > .3 ? '#aebfdc' : '#e4ecf7') : '#35589a' })],
    '🦈': ['yuz', 'balik', bin(balik, { renk: '#7a93ad', acik: '#f3f7fa', kuyruk: .44, sirt: [.02, .32, .42, .2], yan: .55, goz: [.23, .1, -.68, .25], ek: e => { e.A.k = 1; for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.7; e.A.boru([sin(a) * .2, e.y - .13, -.62 - cos(a) * .16], .035, [sin(a) * .2, e.y - .21, -.63 - cos(a) * .16], .003, '#ffffff', { sl: 4 }); } } })],
    '🐠': ['yuz', 'yosun', bin(balik, { renk: '#ff9f2e', sx: .62, sy: 1.12, y: .75, yuzgec: '#ffcf3c', kuyruk: .46, sirt: [.05, .3, .5, .3], yan: .32, profil: [[-.78, .05], [-.7, .16], [-.45, .38], [-.1, .5], [.25, .42], [.52, .2], [.66, .1]], goz: [.2, .1, -.52, .27], gozB: 1.15, basY: .5, basZ: -.2, desen: (k, a, b) => (k > .3 && k < .42) || (k > .62 && k < .74) ? '#ffffff' : '#ff8420' })],
    '🐟': '🐠',
    '🐡': ['yuz', 'yosun', bin(balik, { renk: '#f7c948', acik: '#fffbe8', y: .8, profil: [[-.68, .08], [-.6, .3], [-.38, .5], [0, .6], [.34, .48], [.55, .24], [.68, .1]], kuyruk: .34, yan: .36, yuzgec: '#f09a2e', goz: [.3, .16, -.52, .32], gozB: 1.25, basY: .6, basZ: -.1, ek: e => { const z = zar(8); e.A.k = 0; for (let i = 0; i < 60; i++) { const a = z() * 2 * PI, f = (z() - .45) * 2.1, y = [cos(a) * cos(f), sin(a) * cos(f), sin(f)]; if (y[2] < -.62) continue; e.A.boru([y[0] * .56, e.y + y[1] * .56, y[2] * .56], .035, [y[0] * .74, e.y + y[1] * .74, y[2] * .72], .003, '#d98a1f', { sl: 4 }); } e.A.k = 1; e.A.kure(0, e.y - .08, -.68, .1, .07, .06, '#ff8f9f', { sl: 9, st: 6 }); } })],
    '🐙': ['yuz', 'karides', () => { const A = new Ag(), y = .8, c = '#e8618c', P = [[0, y, 0]]; A.k = 0; A.kure(0, y + .16, -.3, .5, .5, .55, c, { sl: 18, st: 14 }); const z = zar(2); for (let i = 0; i < 9; i++) A.pul([0, y + .16, -.3], [.5, .5, .55], [z() * 2 - 1, .5 + z() * .5, z() * .9], .06 + z() * .05, '#ffa3c0'); [2, 3, 4, 5, 6, 7, 8, 11].forEach((k, i) => { const a = i / 8 * 2 * PI + .4, u = [cos(a), sin(a)]; A.k = k; let q = [u[0] * .24, y - .02 + u[1] * .2, .02]; P[k] = q; for (let j = 0; j < 6; j++) { const r = .12 - j * .017, b = [q[0] + u[0] * (.12 - j * .03), q[1] + u[1] * (.12 - j * .03), q[2] + .2 + j * .01]; A.boru(q, r, b, r - .017, j % 2 ? '#f07fa4' : c, { sl: 8 }); A.kure(b[0], b[1], b[2], r - .015, r - .015, r - .015, c, { sl: 7, st: 5 }); q = b; } }); A.k = 1; P[1] = [0, y, -.4]; goz(A, 0, y + .08, -.32, .5, { s: 1.05, z: .96 }); yanak(A, 0, y + .06, -.42, .5); return { A, P, bas: [0, y + .62, -.32, .42], goz: [0, y + .16, -.84, .5], adim: 'kol', by: y }; }],
    '🦑': ['yuz', 'karides', () => { const A = new Ag(), y = .75, c = '#ff9a6b', P = [[0, y, 0], [0, y, 0]]; A.k = 0; A.torna([[-1.0, .02], [-.85, .14], [-.5, .3], [-.1, .36], [.2, .3]], 0, y, 0, 1, 1, (k, a, b) => b > .3 && sin(k * 26) > .3 ? '#f2703f' : c, { sl: 18 }); for (const s of [-1, 1]) A.kure(s * .32, y, -.72, .34, .045, .22, '#f2703f', { sl: 12, st: 6, yon: [0, 1, 0] }); A.kure(0, y, .28, .29, .28, .22, c, { sl: 14, st: 10 }); for (const s of [-1, 1]) { A.kure(s * .27, y + .08, .28, .11, .14, .14, '#ffffff', { sl: 10, st: 7 }); A.kure(s * .35, y + .08, .27, .05, .08, .08, SIYAH, { sl: 8, st: 6 }); } [2, 3, 4, 5, 6, 7, 8, 11].forEach((k, i) => { const a = i / 8 * 2 * PI, u = [cos(a), sin(a)], uz = i === 0 || i === 4 ? 7 : 5; A.k = k; let q = [u[0] * .16, y + u[1] * .15, .4]; P[k] = q; for (let j = 0; j < uz; j++) { const r = .07 - j * .008, b = [q[0] + u[0] * .04, q[1] + u[1] * .04, q[2] + .17]; A.boru(q, r, b, r - .008, j % 2 ? '#ffb894' : c, { sl: 7 }); q = b; } if (uz > 5) A.kure(q[0], q[1], q[2], .08, .05, .13, '#f2703f', { sl: 8, st: 6 }); }); return { A, P, bas: [0, y + .34, -.35, .3], goz: [0, y + .1, .28, .4], adim: 'kol', by: y }; }],
    '🦀': ['yuz', 'yosun', () => kabuklu('#ee5a3a', '#ffb199', 0)],
    '🦞': ['yuz', 'yosun', () => kabuklu('#d83a3a', '#ff9a8a', 1)]
  };
  function kaykay(A, y, L) {                                      // yavaş hayvanlar kaykayla yetişir
    A.k = 0; A.kutu(0, y * .75, .15, .62, .07, L, '#4a6cf0'); A.kure(0, y * .75, .15 - L / 2, .31, .035, .2, '#ff6b8b', { sl: 12, st: 5 }); A.kure(0, y * .75, .15 + L / 2, .31, .035, .2, '#ff6b8b', { sl: 12, st: 5 });
    for (const x of [-.22, .22]) for (const z of [.15 - L * .36, .15 + L * .36]) A.kure(x, y * .38, z, .06, .09, .09, '#ffd24a', { sl: 10, st: 7, z: 1 });
  }
  function bocek(o) {
    const A = new Ag(), y = .75, P = [[0, y, 0], [0, y + .05, -.32]]; A.k = 0;
    A.kure(0, y, .12, .38, .36, .5, (a, b, c) => o.cizgi && sin(c * 9 + 1) > .1 ? o.cizgi : o.renk, { sl: 16, st: 16, z: 1 });
    if (o.benek) { [[.5, .8, -.2], [-.5, .8, -.2], [.62, .6, .45], [-.62, .6, .45], [.25, .8, .75], [-.25, .8, .75], [.85, .3, .1], [-.85, .3, .1]].forEach(q => A.pul([0, y, .12], [.38, .36, .5], q, .085, o.benek)); A.kure(0, y + .02, .12, .012, .36, .5, o.benek, { sl: 12, st: 10 }); }
    if (o.igne) A.boru([0, y, .58], .06, [0, y, .8], .004, o.cizgi);
    A.k = 1; A.kure(0, y + .08, -.44, .32, .31, .3, o.kafa, { sl: 16, st: 12 }); goz(A, 0, y + .08, -.44, .33, { s: 1.35 }); yanak(A, 0, y + .08, -.44, .32);
    for (const s of [-1, 1]) {
      A.k = s < 0 ? 9 : 10; P[A.k] = [s * .1, y + .34, -.46]; A.boru([s * .1, y + .34, -.46], .022, [s * .2, y + .6, -.58], .016, SIYAH, { sl: 5 }); A.kure(s * .2, y + .62, -.59, .055, .055, .055, o.cizgi || SIYAH, { sl: 7, st: 5 });
      A.k = s < 0 ? 7 : 8; P[A.k] = [s * .12, y + .3, 0];
      if (o.kabuk) A.kure(s * .42, y + .42, -.02, .4, .05, .24, o.renk, { sl: 12, st: 6, yon: [-s * .3, 1, 0] });
      A.kure(s * .56, y + .36, .06, .5, .025, .24, o.kanat, { sl: 14, st: 6, yon: [-s * .1, 1, 0] }); A.kure(s * .42, y + .32, .3, .34, .02, .17, kar(o.kanat, '#9ccbe8', .4), { sl: 12, st: 6, yon: [-s * .1, 1, 0] });
      A.k = s < 0 ? 4 : 5; P[A.k] = [s * .15, y - .25, .1]; for (const z of [-.15, .08, .3]) A.boru([s * .2, y - .26, z], .028, [s * .3, y - .48, z + .06], .016, SIYAH, { sl: 5 });
    }
    return { A, P, bas: [0, y + .38, -.42, .31], goz: [0, y + .13, -.75, .33], adim: 'uc', cirp: o.cirp, by: y };
  }
  function kabuklu(c, a1, uzun) {
    const A = new Ag(), y = .42, P = [[0, y, 0], [0, y, -.2]], k2 = kar(c, '#000000', .18); A.k = 0;
    if (uzun) { A.kure(0, y, -.15, .3, .26, .48, c, { sl: 14, st: 12, z: 1 }); A.k = 6; P[6] = [0, y, .25]; for (let i = 0; i < 4; i++) A.kure(0, y - .02, .34 + i * .17, .25 - i * .03, .2 - i * .025, .13, i % 2 ? k2 : c, { sl: 12, st: 8 }); A.k = 11; P[11] = [0, y, .9]; for (const x of [-.22, 0, .22]) A.kure(x, y - .03, 1.08, .12, .04, .18, k2, { sl: 9, st: 5, z: 1 }); }
    else { A.kure(0, y + .04, 0, .62, .32, .44, (a, b) => b < -.2 ? a1 : c, { sl: 18, st: 12 }); for (const [x, z] of [[-.25, .05], [.25, .05], [0, .22], [0, -.08]]) A.pul([0, y + .04, 0], [.62, .32, .44], [x, .8, z], .07, a1); }
    A.k = 1; const gz = uzun ? -.58 : -.32, gx = uzun ? .12 : .2;
    for (const s of [-1, 1]) { A.boru([s * gx, y + .2, gz], .045, [s * gx * 1.15, y + .5, gz - .06], .04, c); A.kure(s * gx * 1.15, y + .58, gz - .06, .13, .14, .12, '#ffffff', { sl: 10, st: 8 }); A.kure(s * gx * 1.15, y + .58, gz - .16, .075, .09, .05, SIYAH, { sl: 8, st: 6 }); if (uzun) A.boru([s * .08, y + .1, -.6], .022, [s * .5, y + .5, -1.25], .006, c, { sl: 5 }); }
    A.kure(0, y + .02, uzun ? -.62 : -.43, .12, .03, .03, '#7a1f1f', { sl: 8, st: 4 });
    for (const s of [-1, 1]) {
      const bx = uzun ? .26 : .5; A.k = s < 0 ? 7 : 8; P[A.k] = [s * bx, y, -.25]; const ox = s * (bx + .3), oz = -.62;
      A.boru([s * bx, y, -.25], .09, [ox, y + .08, -.42], .08, c); A.boru([ox, y + .08, -.42], .08, [ox, y + .14, oz], .09, c); A.kure(ox, y + .18, oz - .16, .2, .15, .22, c, { sl: 12, st: 8 }); A.boru([ox - s * .09, y + .2, oz - .28], .09, [ox - s * .02, y + .22, oz - .56], .015, c, { uc: a1 }); A.boru([ox + s * .1, y + .2, oz - .28], .075, [ox + s * .05, y + .2, oz - .5], .012, k2, { uc: a1 });
      [-.12, .06, .24].forEach((z, i) => { A.k = (i % 2 ? 4 : 2) + (s > 0 ? 1 : 0); P[A.k] = [s * bx, y - .05, z]; A.boru([s * bx * .9, y - .04, z], .05, [s * (bx + .28), y + .06, z + .05], .042, c, { sl: 6 }); A.boru([s * (bx + .28), y + .06, z + .05], .042, [s * (bx + .4), .03, z + .1], .014, k2, { sl: 6 }); });
    }
    return { A, P, bas: [0, y + (uzun ? .26 : .36), uzun ? -.2 : 0, .3], goz: [0, y + .58, gz - .18, .34], adim: 'yengec', by: y };
  }

  const coz = e => { let t = TARIF[e] || TARIF[String(e).replace(/\uFE0F/g, '')] || TARIF[e + '\uFE0F'] || '🐻'; if (typeof t === 'string') t = TARIF[t]; return t; };

  // ---------------------------------------------------------------- süsler (kurtarılan yavru sayısıyla açılır)
  const SUS = {
    fiyonk: (A, b) => { const [x, y, z, r] = b, c = '#ff4f7b'; for (const s of [-1, 1]) A.kure(x + s * r * .42, y + r * .1, z, r * .4, r * .27, r * .17, c, { sl: 10, st: 7, yon: [s * .35, 1, 0] }); A.kure(x, y + r * .08, z, r * .16, r * .17, r * .18, '#d92f5e', { sl: 8, st: 6 }); },
    sapka: (A, b) => { const [x, y, z, r] = b, R = ['#ff5a5f', '#ffd23f', '#3bceac', '#5b8def']; for (let i = 0; i < 4; i++) { const h = r * .36; A.boru([x, y - r * .08 + i * h, z], r * (.62 - i * .15), [x, y - r * .08 + (i + 1) * h, z], r * (.62 - (i + 1) * .15), R[i], { sl: 12 }); } A.kure(x, y + r * 1.42, z, r * .17, r * .17, r * .17, '#ffffff', { sl: 8, st: 6 }); },
    gozluk: (A, b, g) => { const [x, y, z, r] = g; for (const s of [-1, 1]) { A.kure(x + s * r * .42, y, z - r * .13, r * .36, r * .29, r * .08, '#1c1a24', { sl: 12, st: 8 }); A.kure(x + s * r * .32, y + r * .1, z - r * .2, r * .09, r * .06, r * .02, '#8fb6ff', { sl: 6, st: 4 }); A.boru([x + s * r * .72, y, z - r * .08], r * .05, [x + s * r * .95, y + r * .05, z + r * .7], r * .04, '#1c1a24', { sl: 5 }); } A.boru([x - r * .15, y + r * .03, z - r * .13], r * .05, [x + r * .15, y + r * .03, z - r * .13], r * .05, '#1c1a24', { sl: 5 }); },
    tac: (A, b) => { const [x, y, z, r] = b, c = '#ffc928'; A.boru([x, y - r * .1, z], r * .56, [x, y + r * .22, z], r * .6, c, { sl: 16 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, u = [x + cos(a) * r * .57, z + sin(a) * r * .57]; A.boru([u[0], y + r * .18, u[1]], r * .16, [x + cos(a) * r * .66, y + r * .66, z + sin(a) * r * .66], r * .02, c, { sl: 5 }); A.kure(x + cos(a) * r * .66, y + r * .7, z + sin(a) * r * .66, r * .08, r * .08, r * .08, i % 2 ? '#ff4f7b' : '#4db4ff', { sl: 7, st: 5 }); } },
    roket: (A, b, g, h) => { A.k = 0; const y = h.by + .42; for (const s of [-1, 1]) { A.boru([s * .22, y, .35], .13, [s * .22, y, -.18], .13, '#eef2f7', { sl: 10 }); A.boru([s * .22, y, -.18], .13, [s * .22, y, -.48], .01, '#ff4b4b', { sl: 10 }); A.boru([s * .22, y, .35], .09, [s * .22, y, .48], .14, '#596275', { sl: 10 }); A.boru([s * .22, y, .47], .1, [s * .22, y, .95], .005, '#ffb02e', { sl: 8, uc: '#fff1a8' }); } }
  };

  function hayvanKur(emoji, sus) {
    const [mod, yem, f] = coz(emoji), h = f(), A = h.A;
    if (sus && SUS[sus]) { A.k = sus === 'roket' ? 0 : 1; SUS[sus](A, h.bas, h.goz, h); }
    const h0 = f(); const [a, b] = h0.A.sinir(), boy = b[1] - a[1], en = b[0] - a[0], uz = b[2] - a[2];
    const s = min((mod === 'kos' ? (h0.boy || 1.55) : 1.35) / boy, 2.35 / uz, (mod === 'uc' ? 2.7 : 1.75) / en);
    for (let i = 0; i < 12; i++) if (!h.P[i]) h.P[i] = h.P[0];
    return { ag: A, P: h.P, s, y0: -a[1] * s, z0: -(a[2] + b[2]) / 2 * s, mod, yem, adim: h.adim, cirp: h.cirp || 1, memeli: h.memeli, by: h.by, boy: boy * s, uz: uz * s, yuzZ: -(b[2] - a[2]) / 2 * s };
  }

  // ---------------------------------------------------------------- yürüyüş, uçuş, yüzüş
  const K = Array.from({ length: 12 }, () => [0, 0, 0]), M12 = new Float32Array(192), PARCA = Array.from({ length: 12 }, (_, i) => M12.subarray(i * 16, i * 16 + 16));
  // f: adım fazı, d: {hava 0–1, egil 0–1, sevinc 0–1, dur 0–1}. Dönen: gövdenin yüksekliği ve eğimi
  function poz(h, f, d) {
    for (const k of K) k[0] = k[1] = k[2] = 0;
    const g = { y: 0, rx: 0, rz: 0, sy: 1 }, w = 1 - d.dur * .82, hv = d.hava;
    const q = sin(f), a = h.adim;
    if (a === 'kos') {
      const A = .95 * w;
      K[2][0] = sin(f) * A; K[3][0] = sin(f + .7) * A; K[4][0] = sin(f + PI + .2) * A; K[5][0] = sin(f + PI + .9) * A;
      g.y = abs(sin(f * .5 + .4)) * .1 * w; g.rx = sin(f + 1.2) * .07 * w; K[1][0] = -sin(f + .8) * .1 * w + sin(f * .11) * .06 * d.dur;
      for (let i = 2; i < 4; i++) K[i][0] += (1.1 - K[i][0]) * hv; for (let i = 4; i < 6; i++) K[i][0] += (-1.0 - K[i][0]) * hv;
    } else if (a === 'zip') {
      const u = abs(sin(f * .5)); g.y = u * .42 * w; const e = cos(f * .5) * Math.sign(sin(f * .5) || 1);
      K[2][0] = K[3][0] = (.3 + e * .8) * w; K[4][0] = K[5][0] = (-e * .95 - .1) * w; g.rx = e * .16 * w; K[1][0] = -e * .12 * w;
      K[4][0] += (-.9 - K[4][0]) * hv; K[5][0] += (-.9 - K[5][0]) * hv;
    } else if (a === 'iki') {
      K[4][0] = sin(f) * .85 * w; K[5][0] = -sin(f) * .85 * w; K[2][0] = .3 + sin(f + PI) * .4 * w; K[3][0] = .3 + sin(f) * .4 * w; g.y = abs(cos(f)) * .08 * w; g.rz = sin(f) * .06 * w; K[1][0] = sin(f * 2) * .1 * w;
      K[7][2] = -(.12 + hv * 1.2 + d.sevinc * abs(sin(f * 1.4)) * .9); K[8][2] = -K[7][2];
    } else if (a === 'uc') {
      const u = sin(f * h.cirp * .8), ac = (.18 + u * .72 * (1 - hv * .6) - d.egil * .7); K[7][2] = -ac; K[8][2] = ac; K[7][0] = K[8][0] = cos(f * h.cirp * .8) * .16; g.y = -u * .06 + sin(f * .13) * .08; g.rx = .02 + hv * .25 - d.egil * .3; K[4][0] = K[5][0] = -.3 + u * .12;
    } else if (a === 'yuz') {
      const u = sin(f * .7), i = h.memeli ? 0 : 1; K[6][i] = u * .5; K[11][i] = sin(f * .7 - .9) * .45; K[1][i] = -u * .1; g.y = sin(f * .22) * .08; g.rx = h.memeli ? u * .06 : 0; g.rz = h.memeli ? 0 : u * .05;
      K[7][2] = sin(f * .35) * .4 + .15; K[8][2] = -K[7][2]; const c = sin(f * .45) * .5; K[2][2] = c; K[3][2] = -c; K[2][1] = -c * .5; K[3][1] = c * .5; K[4][2] = -c * .5; K[5][2] = c * .5; K[4][1] = c * .4; K[5][1] = -c * .4; g.rx += hv * .3 - d.egil * .3;
    } else if (a === 'kol') {
      const u = sin(f * .32); [2, 3, 4, 5, 6, 7, 8, 11].forEach((k, i) => { const b = i / 8 * 2 * PI + .4, z = u * .34 + sin(f * .32 + i * 1.7) * .13; K[k][0] = -sin(b) * z; K[k][1] = cos(b) * z; }); g.y = u * .1; g.sy = 1 + u * .05;
    } else if (a === 'yengec') {
      for (let i = 2; i < 6; i++) K[i][2] = sin(f * 1.4 + i * 1.6) * .28 * w; K[7][0] = K[8][0] = .15 + sin(f * .35) * .22 + d.sevinc * .7; K[7][1] = sin(f * .3) * .2; K[8][1] = -K[7][1]; g.y = abs(q) * .05; g.rz = sin(f * .5) * .07; K[6][0] = sin(f * .5) * .25; K[11][0] = K[6][0];
    } else if (a === 'kay') {
      g.rz = sin(f * .16) * .12; g.y = 0; [2, 4, 6, 11].forEach((k, i) => { K[k][0] = sin(f * .3 - i) * .06; }); K[1][0] = sin(f * .3) * .1; K[1][2] = -g.rz * .8; g.rx = hv * .3;
    }
    if (a !== 'yuz' && a !== 'kol' && a !== 'yengec') { K[6][1] = sin(f * (d.dur > .5 ? 1.6 : .7)) * .4; K[6][0] += .12 - hv * .5; if (a !== 'kay') { K[11][1] = sin(f * .7 - .8) * .4; } }
    K[9][0] = K[10][0] = -(sin(f * 2) * .12 + .14 + hv * .5) * w; if (h.adim !== 'kol') { K[9][2] = sin(f) * .06; K[10][2] = -K[9][2]; }
    if (d.sevinc) K[1][2] += sin(f * .8) * .18 * d.sevinc;
    g.sy *= 1 - d.egil * .45;
    yer(PARCA[0], 0, 0, 0);
    for (let i = 1; i < 12; i++) kemikle(PARCA[i], PARCA[UST[i]], h.P[i], K[i][0], K[i][1], K[i][2]);
    g.kemik = M12; return g;
  }

  // =========================================================
  //                      DÜNYALAR
  // =========================================================
  const BOY = 40, YOL = 3.05;
  const agac = {
    cam(A, x, y, z, s, r) { A.k = 0; A.boru([x, y - .3, z], .22 * s, [x, y + s, z], .15 * s, '#7a4e2d', { sl: 6, duz: 1 }); for (let i = 0; i < 4; i++) { A.k = 20 + i * 18; const c = kar(r.a, r.b, i / 3); A.boru([x, y + s * (.7 + i * .72), z], s * (1.25 - i * .25), [x, y + s * (1.85 + i * .78), z], .03, c, { sl: 8, duz: 1 }); } },
    yaprakli(A, x, y, z, s, r, d) { A.k = 0; A.boru([x, y - .3, z], .26 * s, [x + .1 * s, y + 1.7 * s, z], .17 * s, '#80532f', { sl: 6, duz: 1 }); A.k = 60; [[0, 2.6, 0, 1.2], [-.8, 2.1, .3, .85], [.85, 2.2, -.2, .9], [.1, 3.35, .1, .8]].forEach((q, i) => A.kure(x + q[0] * s, y + q[1] * s, z + q[2] * s, q[3] * s, q[3] * s * .9, q[3] * s, kar(r.a, r.b, i / 3), { sl: 7, st: 5, duz: 1 })); if (r.meyve) for (let i = 0; i < 6; i++) { const a = d() * 6.3; A.kure(x + cos(a) * 1.05 * s, y + (2 + d() * 1.2) * s, z + sin(a) * 1.05 * s, .14 * s, .14 * s, .14 * s, r.meyve, { sl: 6, st: 4 }); } },
    akasya(A, x, y, z, s, r) { A.k = 0; A.boru([x, y - .3, z], .24 * s, [x + .35 * s, y + 2.4 * s, z], .14 * s, '#7d5a3c', { sl: 6, duz: 1 }); A.boru([x + .2 * s, y + 1.5 * s, z], .1 * s, [x - .8 * s, y + 2.6 * s, z], .07 * s, '#7d5a3c', { sl: 5, duz: 1 }); A.k = 50; [[.4, 2.75, 0, 1.9], [-1, 2.8, .2, 1.1], [.6, 3.1, .1, 1.2]].forEach((q, i) => A.kure(x + q[0] * s, y + q[1] * s, z + q[2] * s, q[3] * s, .42 * s, q[3] * s * .9, kar(r.a, r.b, i / 2), { sl: 9, st: 4, duz: 1 })); },
    palmiye(A, x, y, z, s, r) { let p = [x, y - .3, z]; for (let i = 0; i < 5; i++) { A.k = i * 14; const q = [p[0] + .12 * s * i * .6, p[1] + .72 * s, p[2]]; A.boru(p, .2 * s - i * .018, q, .19 * s - i * .018, i % 2 ? '#a9794a' : '#8f6238', { sl: 7, duz: 1 }); p = q; } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, u = [cos(a), sin(a)]; A.k = 90; const b = [p[0] + u[0] * 1.0 * s, p[1] + .4 * s, p[2] + u[1] * 1.0 * s], c = [p[0] + u[0] * 1.9 * s, p[1] - .35 * s, p[2] + u[1] * 1.9 * s], w = [-u[1] * .34 * s, u[0] * .34 * s], R = kar(r.a, r.b, i % 3 / 2); A.uc(p, [b[0] + w[0], b[1] - .1, b[2] + w[1]], b, R).uc(p, b, [b[0] - w[0], b[1] - .1, b[2] - w[1]], R).uc([b[0] + w[0], b[1] - .1, b[2] + w[1]], c, b, R).uc(b, c, [b[0] - w[0], b[1] - .1, b[2] - w[1]], R); } A.k = 60; for (const s1 of [-1, 1]) A.kure(p[0] + s1 * .2 * s, p[1] - .12 * s, p[2] + .1, .17 * s, .17 * s, .17 * s, '#7a4a28', { sl: 7, st: 5 }); },
    kaktus(A, x, y, z, s) { A.k = 0; const c = '#4f9e57', o = { sl: 8, duz: 1, uc: '#6fbf6a' }; A.boru([x, y - .2, z], .3 * s, [x, y + 2.3 * s, z], .25 * s, c, o); A.kure(x, y + 2.3 * s, z, .25 * s, .22 * s, .25 * s, '#6fbf6a', { sl: 8, st: 5, duz: 1 }); for (const q of [-1, 1]) { const h = q < 0 ? 1.0 : 1.35; A.boru([x, y + h * s, z], .15 * s, [x + q * .65 * s, y + h * s, z], .16 * s, c, o); A.boru([x + q * .65 * s, y + h * s, z], .16 * s, [x + q * .7 * s, y + (h + .75) * s, z], .13 * s, c, o); } A.kure(x, y + 2.52 * s, z, .14 * s, .1 * s, .14 * s, '#ff7aa8', { sl: 7, st: 4 }); },
    kaya(A, x, y, z, s, r, d) { A.k = 0; A.kure(x, y + .15 * s, z, s * (.8 + d() * .5), s * (.55 + d() * .4), s * (.7 + d() * .4), (a, b) => b > .45 ? r.k2 : r.k1, { sl: 6, st: 4, duz: 1 }); },
    cali(A, x, y, z, s, r, d) { A.k = 30; for (let i = 0; i < 3; i++) A.kure(x + (i - 1) * .55 * s, y + .3 * s, z + d() * .4, .55 * s, .5 * s, .5 * s, kar(r.a, r.b, i / 2), { sl: 6, st: 4, duz: 1 }); },
    cicek(A, x, y, z, s, r, d) { const c = r.cicek[Math.floor(d() * r.cicek.length)]; A.k = 40; A.boru([x, y - .1, z], .03, [x, y + .38 * s, z], .02, '#4c9a3f', { sl: 4 }); A.k = 90; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; A.kure(x + cos(a) * .12 * s, y + .42 * s, z + sin(a) * .12 * s, .09 * s, .05 * s, .09 * s, c, { sl: 5, st: 3 }); } A.kure(x, y + .45 * s, z, .07 * s, .06 * s, .07 * s, '#ffd24a', { sl: 5, st: 4 }); },
    ot(A, x, y, z, s, r, d) { for (let i = 0; i < 4; i++) { const a = d() * 6.283, q = s * (.35 + d() * .35); A.k = v => (v > y + .1 ? 160 : 0); A.uc([x + cos(a) * .09, y - .02, z + sin(a) * .09], [x - cos(a) * .09, y - .02, z - sin(a) * .09], [x + (d() - .5) * .3, y + q, z + (d() - .5) * .3], kar(r.a, r.b, d()), [x, y - 5, z]); } A.k = 0; },
    mantar(A, x, y, z, s) { A.k = 0; A.boru([x, y - .1, z], .12 * s, [x, y + .35 * s, z], .1 * s, '#fff3dc', { sl: 7 }); A.kure(x, y + .38 * s, z, .34 * s, .24 * s, .34 * s, '#e8404a', { sl: 10, st: 6 }); for (let i = 0; i < 5; i++) A.pul([x, y + .38 * s, z], [.34 * s, .24 * s, .34 * s], [cos(i * 1.26), 1.1, sin(i * 1.26)], .055 * s, '#ffffff'); },
    mantarT(A, x, y, z, s) { agac.mantar(A, x, y, z, s * 4.2); },
    buz(A, x, y, z, s, r, d) { A.k = 0; for (let i = 0; i < 4; i++) { const a = d() * 6.283, h = s * (.7 + d() * 1.1), q = .2 * s, e = (d() - .5) * .7, c = r.buz[Math.floor(d() * r.buz.length)], X = x + cos(a) * .32 * s, Z = z + sin(a) * .32 * s; A.boru([X, y - .1, Z], q, [X + e * h * .6, y + h * .7, Z], q * .95, c, { sl: 5, duz: 1 }); A.boru([X + e * h * .6, y + h * .7, Z], q * .95, [X + e * h * .85, y + h, Z], .01, kar(c, '#ffffff', .4), { sl: 5, duz: 1 }); } },
    mercan(A, x, y, z, s, r, d) { const c = r.mercan[Math.floor(d() * r.mercan.length)], dal = (p, y1, L, n) => { const q = [p[0] + y1[0] * L, p[1] + y1[1] * L, p[2] + y1[2] * L]; A.boru(p, .13 * s * (n + 1) / 3, q, .1 * s * (n + 1) / 3, c, { sl: 6, uc: kar(c, '#ffffff', .35) }); A.kure(q[0], q[1], q[2], .1 * s * (n + 1) / 3, .1 * s * (n + 1) / 3, .1 * s * (n + 1) / 3, kar(c, '#ffffff', .4), { sl: 6, st: 4 }); if (n) for (let i = 0; i < 3; i++) dal(q, [y1[0] * .5 + (d() - .5) * 1.3, .8, y1[2] * .5 + (d() - .5) * 1.3], L * .72, n - 1); }; A.k = 0; dal([x, y - .1, z], [0, 1, 0], .75 * s, 2); },
    yosun(A, x, y, z, s, r, d) { for (let k = 0; k < 4; k++) { const a = d() * 6.283, w = .16 * s, c = kar(r.a, r.b, d()), n = 6, h = s * (2 + d() * 2.2), px = x + (d() - .5) * .9, pz = z + (d() - .5) * .9; A.k = v => min(255, max(0, (v - y) * 46)); for (let i = 0; i < n; i++) { const g = t => [px + sin(t * 5 + a) * .16, y - .1 + t * h, pz], p = g(i / n), q = g((i + 1) / n), u = w * (1 - i / n * .8), v = w * (1 - (i + 1) / n * .8), e = [cos(a), sin(a)]; A.dort([p[0] - e[0] * u, p[1], p[2] - e[1] * u], [p[0] + e[0] * u, p[1], p[2] + e[1] * u], [q[0] + e[0] * v, q[1], q[2] + e[1] * v], [q[0] - e[0] * v, q[1], q[2] - e[1] * v], kar(c, '#eaffc0', i / n * .35), [px, y - 40, pz + 9]); } } A.k = 0; },
    sunger(A, x, y, z, s, r, d) { A.k = 0; const c = r.mercan[Math.floor(d() * r.mercan.length)]; for (let i = 0; i < 3; i++) A.boru([x + (i - 1) * .4 * s, y - .1, z + (i % 2) * .3], .16 * s, [x + (i - 1) * .55 * s, y + s * (.8 + (i % 2) * .5), z + (i % 2) * .3], .27 * s, c, { sl: 9, uc: kar(c, '#ffffff', .4) }); },
    bulut(A, x, y, z, s, r) { A.k = 0; [[0, 0, 0, 1], [-.95, -.15, .1, .72], [.95, -.12, -.1, .76], [.35, .42, 0, .7], [-.45, .3, .15, .62], [1.6, -.28, 0, .45], [-1.6, -.28, 0, .42]].forEach(q => A.kure(x + q[0] * s, y + q[1] * s, z + q[2] * s, q[3] * s, q[3] * s * .78, q[3] * s * .85, (a, b) => b < -.15 ? r.bulut2 : r.bulut, { sl: 9, st: 7 })); },
    ada(A, x, y, z, s, r, d) { A.k = 0; const n = 9, P = [], Q = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = s * (2.2 + d() * .9); P.push([x + cos(a) * q, y, z + sin(a) * q]); Q.push([x + cos(a) * q * .55, y - s * (1.3 + d() * .6), z + sin(a) * q * .55]); } const u = [x, y + .25 * s, z], t = [x, y - s * 3.4, z], m = [x, y - s, z]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A.uc(u, P[i], P[j], i % 2 ? r.a : kar(r.a, r.b, .5)); A.dort(P[i], P[j], Q[j], Q[i], i % 2 ? '#9a7250' : '#8a6444', m); A.uc(Q[i], Q[j], t, i % 2 ? '#7a573a' : '#6d4c32', m); } (d() < .5 ? agac.cam : agac.yaprakli)(A, x + s * .4, y + .1, z, s * .75, r, d); agac.yaprakli(A, x - s * .9, y + .1, z + s * .5, s * .5, r, d); if (d() < .6) { const w = P[2]; A.k = 60; A.dort([w[0] - .4 * s, y + .05, w[2]], [w[0] + .4 * s, y + .05, w[2]], [w[0] + .55 * s, y - 7 * s, w[2] + .8 * s], [w[0] - .55 * s, y - 7 * s, w[2] + .8 * s], '#bfe9ff', [x, y, z]); A.k = 0; } },
    balon(A, x, y, z, s, r, d) { A.k = 0; const R1 = [['#ff5f6d', '#ffffff'], ['#5b8def', '#ffe066'], ['#9b5de5', '#ffd6a5'], ['#2ec4b6', '#ffffff']][Math.floor(d() * 4)]; A.kure(x, y, z, 1.5 * s, 1.7 * s, 1.5 * s, (a, b, c) => R1[Math.floor((Math.atan2(c, a) / 6.283 + 1) * 8 + .01) % 2], { sl: 16, st: 10 }); A.boru([x, y - 1.2 * s, z], .95 * s, [x, y - 1.95 * s, z], .3 * s, R1[0], { sl: 12 }); A.kutu(x, y - 2.6 * s, z, .55 * s, .45 * s, .55 * s, '#a8713f'); for (const a of [-1, 1]) for (const b of [-1, 1]) A.boru([x + a * .25 * s, y - 2.4 * s, z + b * .25 * s], .02, [x + a * .28 * s, y - 1.9 * s, z + b * .28 * s], .02, '#6b4a2c', { sl: 3 }); }
  };

  // Dünya tarifleri. Işık ve gök renkleri ayrı: HAVA
  const DUNYA = {
    orman: { ad: 'Orman yolu', z1: '#7cc454', z2: '#8fd062', yol: '#d9a86c', yol2: '#cf9c5f', kenar: '#a9774a', a: '#3f9b46', b: '#8bd15c', k1: '#8f969e', k2: '#b9c4bd', cicek: ['#ff6b8b', '#ffffff', '#ffd23f', '#b07cff'], meyve: '#ff5a4f', ufuk: '#5fae5f', koy: ['yaprakli', 'yaprakli', 'cam', 'cam', 'kaya', 'cali', 'cali'], kucuk: ['cicek', 'cicek', 'ot', 'ot', 'ot', 'mantar'], tepe: 2.6 },
    savana: { ad: 'Savana', z1: '#dfb956', z2: '#e9c869', yol: '#c98a4b', yol2: '#bd7f43', kenar: '#96602f', a: '#8aa63a', b: '#c3cc58', k1: '#a5805e', k2: '#cba47a', cicek: ['#ff9f43', '#fff3c4'], ufuk: '#c99b54', koy: ['akasya', 'akasya', 'kaya', 'cali', 'kaya'], kucuk: ['ot', 'ot', 'ot', 'ot', 'cicek'], tepe: 1.7 },
    col: { ad: 'Çöl', z1: '#f0cd85', z2: '#f6d995', yol: '#e0aa62', yol2: '#d69f57', kenar: '#b97f3f', a: '#5aa04f', b: '#9ccf6a', k1: '#c08a5c', k2: '#dfae7c', cicek: ['#ff7aa8'], ufuk: '#e3b26c', koy: ['kaktus', 'kaktus', 'palmiye', 'kaya', 'kaya'], kucuk: ['ot', 'cicek'], tepe: 3.4 },
    deniz: { ad: 'Mercan denizi', z1: '#d9c995', z2: '#e6d8a6', yol: '#f3e6b8', yol2: '#eadba6', kenar: '#bfa871', a: '#2f9e76', b: '#8fdc7a', k1: '#6f86a0', k2: '#93abc2', mercan: ['#ff6f7d', '#ff9f5a', '#c77dff', '#ffd166', '#ff85b3'], ufuk: '#2b7fb0', koy: ['mercan', 'mercan', 'yosun', 'yosun', 'yosun', 'sunger', 'kaya'], kucuk: ['yosun', 'mercan', 'sunger'], tepe: 3 },
    kar: { ad: 'Buz ülkesi', z1: '#e9f3fd', z2: '#f8fcff', yol: '#cfe3f6', yol2: '#c2d9f0', kenar: '#9fbfdc', a: '#5f9fb8', b: '#f4fbff', k1: '#9db8d2', k2: '#eef6ff', cicek: ['#8fd0ff', '#ffffff'], ufuk: '#a9c8e6', koy: ['cam', 'cam', 'cam', 'kaya', 'buz'], kucuk: ['buz', 'ot', 'kaya'], buz: ['#a8dcff', '#d4f0ff', '#8cc4f5'], tepe: 3 },
    buyu: { ad: 'Parıltı mağarası', z1: '#5b4a8f', z2: '#6a57a3', yol: '#8f7cc9', yol2: '#8470bf', kenar: '#4a3b78', a: '#3f8f9b', b: '#7be0d0', k1: '#5d5484', k2: '#8a7fb5', cicek: ['#ff8be0', '#8bf0ff'], ufuk: '#4a3f86', koy: ['mantar', 'mantar', 'buz', 'buz', 'kaya', 'mantarT'], kucuk: ['buz', 'mantar', 'cicek', 'ot'], buz: ['#ff8be0', '#8bf0ff', '#c5a5ff', '#a5ffb0'], tepe: 3.6 },
    gok: { ad: 'Gökkuşağı yolu', a: '#4fae55', b: '#9bdc6a', bulut: '#ffffff', bulut2: '#cfe2f7', cicek: ['#ff6b8b'], ufuk: '#a9cdf0', deniz: '#4aa3dc' }
  };
  // Günün saatleri: gök tepesi, ufuk (sis), güneş rengi, gök ışığı, yer ışığı, yıldız, güneş yüksekliği
  const HAVA = {
    kara: [['#3f9ff0', '#cfeaff', '#fff0d0', '#b9d3f2', '#8b9a72', 0, .62], ['#5a62c9', '#ffb98a', '#ffcf96', '#c3a4d0', '#96705f', 0, .2], ['#141c4d', '#4b4f94', '#a9b9ff', '#6c78c4', '#3c4470', 1, .55], ['#6a7fe0', '#ffd5c7', '#ffe3c0', '#bdb8ea', '#8f8778', .25, .3]],
    yuz: [['#0f6fb8', '#5fd0e0', '#e2fff2', '#8fd2e8', '#5f8f9f', 0, .9], ['#5a3f9e', '#e88fb0', '#ffd8c0', '#c09ad8', '#80688f', 0, .7], ['#071a4a', '#1f5f9c', '#a8d8ff', '#5f8cd0', '#34507f', .5, .8], ['#0f8a94', '#a8ecc4', '#f4ffd8', '#9fdcc8', '#628f80', 0, .9]]
  };
  HAVA.uc = HAVA.kara;

  function dunyaKur(ad, tur) {                                    // tur: 0–3 parça çeşidi
    const r = DUNYA[ad], d = zar(101 + tur * 977 + ad.length * 31), A = new Ag();
    if (ad === 'gok') {
      const G = ['#ff8f9c', '#ffb37a', '#ffe082', '#a5e6a1', '#8fc9ff', '#c5a5ff'];
      for (let z = 0; z < BOY; z += 4) G.forEach((c, i) => { const x = -YOL + i * YOL / 3; A.dort([x, 0, -z], [x + YOL / 3, 0, -z], [x + YOL / 3, 0, -z - 4], [x, 0, -z - 4], (z / 4) % 2 ? c : kar(c, '#ffffff', .16)); });
      for (const s of [-1, 1]) for (let z = 1; z < BOY; z += 2.1) { const q = .42 + d() * .4; A.kure(s * (YOL + .25 + d() * .3), -.12 + d() * .12, -z, q * 1.1, q * .75, q * 1.1, (a, b) => b < -.1 ? r.bulut2 : r.bulut, { sl: 8, st: 6 }); }
      for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; agac.bulut(A, s * (9 + d() * 16), -5 + d() * 11, -(i + .5) * 8, 1.4 + d() * 1.8, r); }
      agac.ada(A, (tur % 2 ? 1 : -1) * (11 + d() * 6), -3 + d() * 3, -10 - d() * 8, 1.5 + d() * .8, r, d); agac.ada(A, (tur % 2 ? -1 : 1) * (15 + d() * 9), -6 + d() * 5, -30, 1.3 + d(), r, d);
      agac.balon(A, (tur < 2 ? -1 : 1) * (8 + d() * 5), 3.5 + d() * 4, -24 - d() * 8, 1 + d() * .5, r, d);
      for (let z = 0; z < BOY; z += 10) for (let x = -80; x < 80; x += 20) A.dort([x, -20, -z], [x + 20, -20, -z], [x + 20, -20, -z - 10], [x, -20, -z - 10], kar(r.deniz, '#ffffff', d() * .14));
      return A;
    }
    // zemin: parçaların uçları aynı yükseklikte biter, her çeşit her çeşidin ardına gelebilir
    const X = [YOL, 4.1, 5.6, 8, 11.5, 16, 23, 34, 52], h = (x, z) => { const a = abs(x), t = max(0, a - 4) / 9, u = sin(z / BOY * PI); return a < 3.2 ? 0 : (min(1.6, t) * r.tepe * (.55 + .45 * sin(a * .5 + 1)) + u * u * sin(a * .9 + tur * 2 + z * .35) * min(1.1, t * .9)) + max(0, a - 20) * .16; };
    for (const s of [-1, 1]) for (let i = 0; i < X.length - 1; i++) for (let z = 0; z < BOY; z += 4) {
      const p = (x, q) => [s * x, h(x, q), -q], a = p(X[i], z), b = p(X[i + 1], z), c = p(X[i + 1], z + 4), e = p(X[i], z + 4), R1 = () => kar(r.z1, r.z2, d());
      if ((i + z / 4) % 2) A.uc(a, b, c, R1()).uc(a, c, e, R1()); else A.uc(a, b, e, R1()).uc(b, c, e, R1());
    }
    for (let z = 0; z < BOY; z += 4) for (let k = -1; k <= 1; k++) { const w = YOL * 2 / 3, x = k * w; A.dort([x - w / 2, .012, -z], [x + w / 2, .012, -z], [x + w / 2, .012, -z - 4], [x - w / 2, .012, -z - 4], (z / 4 + k + 1) % 2 ? r.yol : r.yol2); }
    for (const s of [-1, 1]) for (let z = .4; z < BOY; z += 1.25) { const q = .16 + d() * .15; A.kure(s * (YOL + .06 + d() * .12), .03, -z, q * 1.3, q, q * 1.2, d() < .5 ? r.kenar : kar(r.kenar, '#ffffff', .22), { sl: 6, st: 4, duz: 1 }); }
    for (const s of [-1, 1]) for (let z = 1.5; z < BOY; z += 4.2) {
      const x = 4.9 + d() * 2.6, x2 = 8.5 + d() * 6, x3 = 15 + d() * 13;
      const e = r.koy[Math.floor(d() * r.koy.length)]; agac[e](A, s * x2, h(x2, z), -z, .95 + d() * .75, r, d);
      if (d() < .55) agac[r.koy[Math.floor(d() * 3)]](A, s * x3, h(x3, z), -z - 1.5, 1.3 + d(), r, d);
      const k = r.kucuk[Math.floor(d() * r.kucuk.length)]; agac[k](A, s * x, h(x, z), -z - d() * 2, .55 + d() * .4, r, d);
      const xx = 3.7 + d() * 1.1; agac[r.kucuk[Math.floor(d() * (ad === 'deniz' ? 1 : r.kucuk.length))]](A, s * xx, 0, -z - 2, ad === 'deniz' ? .3 : .6 + d() * .4, r, d);
    }
    if (ad === 'deniz' && tur === 1) { A.k = 0; const x = -7.4, y = h(7.4, 20); A.kutu(x, y + .4, -20, 1.5, .8, 1, '#8a5a33'); A.kutu(x, y + .95, -19.4, 1.5, .35, .9, '#a06c40'); for (let i = 0; i < 12; i++) A.kure(x + (d() - .5) * 1.3, y + .85, -20 + (d() - .5) * .8, .13, .1, .13, '#ffd24a', { sl: 7, st: 4 }); }
    return A;
  }
  function ufukKur(ad) {                                          // uzakta sabit duran dağlar
    const A = new Ag(), r = DUNYA[ad], d = zar(55); if (ad === 'gok') { for (let i = 0; i < 16; i++) agac.bulut(A, -150 + i * 20 + d() * 9, -4 + d() * 9, -150, 7 + d() * 6, r); return A; }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) { const x = -165 + i * 23 + d() * 8, h = (ad === 'savana' ? 9 : 17) * (.6 + d() * .8) * (k ? .6 : 1), w = 17 + d() * 12, z = -160 + k * 22, c = kar(r.ufuk, '#ffffff', k ? 0 : .25), t = [x, h, z], m = [x, -10, z - 30]; A.uc([x - w, -14, z], [x + w * .1, -14, z + 9], t, c, m).uc([x + w * .1, -14, z + 9], [x + w, -14, z], t, kar(c, '#000000', .13), m); if ((ad === 'orman' || ad === 'kar') && !k) A.uc([x - w * .22, h * .74, z + 1.6], [x + w * .2, h * .74, z + 1.6], [x, h + .15, z + .4], '#f4fbff', m); }
    return A;
  }

  // ---------------------------------------------------------------- yoldaki nesneler
  const NESNE = {
    // toplananlar
    elma: A => { A.kure(0, 0, 0, .27, .25, .27, '#f0404a', { sl: 12, st: 9 }); A.boru([0, .2, 0], .025, [.04, .38, 0], .02, '#6b4426', { sl: 5 }); A.kure(.13, .34, 0, .12, .035, .07, '#5fbf4a', { sl: 8, st: 5 }); },
    havuc: A => { A.boru([0, .18, 0], .16, [0, -.36, 0], .02, '#ff8a2e', { sl: 10 }); A.kure(0, .18, 0, .16, .07, .16, '#ff9d4a', { sl: 10, st: 6 }); for (let i = 0; i < 4; i++) A.kure(cos(i * 1.57) * .08, .36, sin(i * 1.57) * .08, .045, .18, .045, '#4fb347', { sl: 6, st: 6, yon: [cos(i * 1.57) * .4, 1, sin(i * 1.57) * .4] }); },
    muz: A => { let p = null; for (let i = 0; i <= 6; i++) { const a = -1 + i * .34, q = [cos(a) * .32 - .2, sin(a) * .34, 0], r = i === 0 || i === 6 ? .05 : .11; if (p) A.boru(p[0], p[1], q, r, '#ffdc3c', { sl: 8 }); A.kure(q[0], q[1], 0, r, r, r, i === 0 || i === 6 ? '#7a5a2a' : '#ffdc3c', { sl: 8, st: 6 }); p = [q, r]; } },
    bal: A => { A.kure(0, -.02, 0, .27, .26, .27, '#ffb326', { sl: 12, st: 9 }); A.boru([0, .16, 0], .22, [0, .3, 0], .2, '#fff2cf', { sl: 12 }); A.kure(0, .3, 0, .21, .05, .21, '#e8961a', { sl: 12, st: 5 }); A.kure(0, -.02, .24, .13, .1, .05, '#fff8e2', { sl: 9, st: 5 }); },
    kemik: A => { A.boru([-.2, 0, 0], .075, [.2, 0, 0], .075, '#fff6e2', { sl: 8 }); for (const s of [-1, 1]) for (const t of [-1, 1]) A.kure(s * .26, t * .085, 0, .11, .1, .1, '#fffaf0', { sl: 9, st: 7 }); },
    balik: A => { A.kure(-.05, 0, 0, .3, .18, .11, '#5db4f0', { sl: 12, st: 8 }); A.uc([.18, 0, 0], [.4, .17, 0], [.4, -.17, 0], '#3a8fd6', [0, 0, -4]); for (const s of [-1, 1]) A.kure(-.2, .05, s * .095, .035, .035, .02, SIYAH, { sl: 6, st: 4 }); },
    yaprak: A => { for (const s of [-1, 1]) A.kure(s * .14, .06, 0, .13, .27, .05, s < 0 ? '#58c04c' : '#74d45c', { sl: 9, st: 8, yon: [s * .55, 1, 0] }); A.boru([0, -.3, 0], .025, [0, .05, 0], .02, '#3f8f3a', { sl: 5 }); },
    peynir: A => { const p = [[-.3, -.17, .2], [.3, -.17, .2], [0, -.17, -.28]], q = p.map(e => [e[0], .17, e[2]]); A.uc(q[0], q[1], q[2], '#ffd84d').dort(p[0], p[1], q[1], q[0], '#ffc62e', [0, 0, 0]).dort(p[1], p[2], q[2], q[1], '#ffce3d', [0, 0, 0]).dort(p[2], p[0], q[0], q[2], '#ffce3d', [0, 0, 0]); for (const [x, y] of [[-.12, .04], [.1, -.05], [.14, .09]]) A.kure(x, y, .19, .055, .055, .03, '#e8a31a', { sl: 7, st: 5 }); },
    yildiz: A => { const P = [], n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + PI / 2, r = i % 2 ? .15 : .34; P.push([cos(a) * r, sin(a) * r, 0]); } for (let i = 0; i < n; i++) for (const s of [-1, 1]) A.uc([0, 0, s * .12], P[i], P[(i + 1) % n], i % 2 ? '#ffd43b' : '#ffc107', [0, 0, 0]); },
    cicek: A => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; A.kure(cos(a) * .2, sin(a) * .2, 0, .13, .13, .06, i % 2 ? '#ff7ab8' : '#ff94c8', { sl: 8, st: 6 }); } A.kure(0, 0, 0, .13, .13, .1, '#ffd43b', { sl: 9, st: 7 }); },
    findik: A => { A.kure(0, -.04, 0, .2, .25, .2, '#c98444', { sl: 10, st: 8 }); A.kure(0, .13, 0, .22, .12, .22, '#8a5a33', { sl: 10, st: 6 }); A.boru([0, .22, 0], .03, [0, .33, 0], .02, '#6b4426', { sl: 5 }); },
    karpuz: A => { A.kure(0, 0, 0, .3, .3, .3, (a, b, c) => Math.floor((Math.atan2(c, a) / 6.283 + 1) * 12 + .01) % 2 ? '#2f9e44' : '#8ce99a', { sl: 24, st: 10 }); },
    karides: A => { for (let i = 0; i < 6; i++) { const a = i * .5; A.kure(cos(a) * .2, sin(a) * .2 - .05, 0, .11 - i * .008, .11 - i * .008, .1 - i * .006, i % 2 ? '#ff9a7a' : '#ffb59a', { sl: 8, st: 6 }); } A.uc([-.2, .02, 0], [-.4, .12, .06], [-.38, -.08, -.06], '#ff7f5c', [0, 0, -4]); },
    yosun: A => { for (const s of [-1, 0, 1]) A.kure(s * .12, 0, 0, .075, .3, .04, s ? '#3cb371' : '#66d08a', { sl: 7, st: 8, yon: [s * .4, 1, 0] }); },
    sinek: A => { A.kure(0, 0, 0, .13, .13, .17, '#4a4458', { sl: 9, st: 7 }); for (const s of [-1, 1]) { A.kure(s * .2, .1, .02, .18, .02, .1, '#dff1ff', { sl: 9, st: 5, yon: [-s * .4, 1, 0] }); A.kure(s * .07, .06, .15, .05, .05, .04, '#ff5a5f', { sl: 6, st: 5 }); } },
    golge: A => { const n = 20; A.k = 0; const o = A.nokta(0, 0, 0, 0, 1, 0, [255, 255, 255]); for (let i = 0; i <= n; i++) { const a = i / n * 6.283; A.nokta(cos(a), 0, sin(a), 0, 1, 0, [0, 0, 0]); if (i) A.i.push(o, o + i, o + i + 1); } }
  };
  // ---------------------------------------------------------------- keşif nesneleri (Safari Keşfi). r: {a ana, b ikinci, c süs, su}
  // Hayvan -z yönüne bakar; nesnelerin önü +z'dir. Hareketli parçalar ayrı ağdır, menteşe noktaları 0'dadır.
  const TAS = ['#9aa3ad', '#b6bec6'], ALTIN = '#ffc93c';
  const halka = (A, x, y, z, R, r, c, eks, a0, a1) => { const n = 14, N = q => { const a = a0 + (a1 - a0) * q / n; return eks === 'z' ? [x + cos(a) * R, y + sin(a) * R, z] : eks === 'y' ? [x + cos(a) * R, y, z + sin(a) * R] : [x, y + cos(a) * R, z + sin(a) * R]; }; for (let i = 0; i < n; i++) A.boru(N(i), r, N(i + 1), r, c, { sl: 6 }); };
  const teker = (A, x, y, z, R) => { A.boru([x - .14, y, z], R, [x + .14, y, z], R, '#33313d', { sl: 14, uc: '#33313d' }); for (const s of [-1, 1]) A.kure(x + s * .15, y, z, .05, R * .55, R * .55, '#e9edf2', { sl: 10, st: 6 }); };
  const KESIF = {
    direk(A, r) {                                                 // kapı çerçevesi ve iki yandaki duvar: çevresinden dolaşılamaz
      const d = zar(7); for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) A.kutu(s * 2.05 + (d() - .5) * .08, .44 + i * .88, 0, .96 + d() * .1, .86, .96, i % 2 ? r.a : kar(r.a, '#ffffff', .16));
        A.boru([s * 2.05, 3.5, 0], .72, [s * 2.05, 4.5, 0], .01, r.c, { sl: 8, duz: 1 }); A.kure(s * 2.05, 4.55, 0, .13, .13, .13, ALTIN, { sl: 8, st: 6 });
        for (let i = 0; i < 3; i++) A.kure(s * (3.1 + i * .95), .55 + (i % 2) * .2, -.1, .72, 1.05 - i * .1, .66, i % 2 ? r.b : kar(r.b, '#ffffff', .15), { sl: 7, st: 5, duz: 1 });
      }
      A.boru([-2.3, 3.45, 0], .27, [2.3, 3.45, 0], .27, r.c, { sl: 9 }); A.kure(0, 3.5, .2, .42, .42, .16, ALTIN, { sl: 12, st: 8 }); A.kure(0, 3.5, .33, .22, .22, .08, '#fff6d8', { sl: 10, st: 6 });
    },
    kanat(A, r) {                                                 // kapı kanadı: menteşe x=0, sağa doğru
      for (let i = 0; i < 4; i++) A.kutu(.2 + i * .39, 1.58, 0, .375, 3.1 - (i === 0 ? .12 : 0), .16, i % 2 ? '#a8703f' : '#96602f');
      for (const y of [.65, 2.5]) { A.kutu(.79, y, .02, 1.5, .2, .24, r.c); for (let i = 0; i < 3; i++) A.kure(.25 + i * .5, y, .15, .06, .06, .05, ALTIN, { sl: 7, st: 5 }); } halka(A, 1.3, 1.5, .16, .15, .035, ALTIN, 'z', 0, 6.283);
    },
    kilit(A) { A.kutu(0, 0, 0, .74, .62, .26, ALTIN); halka(A, 0, .3, 0, .25, .065, '#cfd6de', 'z', 0, PI); A.kure(0, .04, .14, .1, .1, .04, '#4a3a12', { sl: 8, st: 5 }); A.kutu(0, -.12, .14, .07, .2, .04, '#4a3a12'); },
    sandik(A) { A.kutu(0, .36, 0, 1.36, .7, .88, '#9a5f33'); for (const x of [-.52, .52]) A.kutu(x, .36, 0, .14, .74, .93, ALTIN); A.kutu(0, .06, 0, 1.42, .12, .94, '#7a4826'); A.kure(0, .68, 0, .58, .12, .34, '#fff0a0', { sl: 12, st: 6 }); },
    kapak(A) {                                                    // yarım kubbe kapak: menteşe arkada, z=0
      const n = 8, N = (i, R) => { const q = i / n * PI; return [sin(q) * R * .85, .44 + cos(q) * -R]; }, kus = (x0, x1, R, c) => { for (let i = 0; i < n; i++) { const [y0, z0] = N(i, R), [y1, z1] = N(i + 1, R); A.dort([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], i % 2 && c !== ALTIN ? kar(c, '#ffffff', .12) : c, [0, -.2, .44]); for (const x of [x0, x1]) A.uc([x, 0, .44], [x, y0, z0], [x, y1, z1], kar(c, '#000000', .12), [0, 0, .44]); } };
      kus(-.68, .68, .44, '#ad6c3b'); for (const x of [-.52, .52]) kus(x - .07, x + .07, .47, ALTIN); A.kutu(0, .01, .44, 1.34, .03, .86, '#6b3f20'); A.kutu(0, 0, .9, .26, .28, .1, ALTIN);
    },
    dere(A, r) { const d = zar(3); for (let x = -9; x < 9; x += 1.5) for (let z = -2.4; z < 2.3; z += 1.2) A.dort([x, .05, z], [x + 1.5, .05, z], [x + 1.5, .05, z + 1.2], [x, .05, z + 1.2], kar(r.su, '#ffffff', d() * .28)); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const q = .24 + d() * .2; A.kure(-6.6 + i * 1.2, .05, s * 2.55, q * 1.3, q, q, kar(r.a, '#ffffff', d() * .3), { sl: 6, st: 4, duz: 1 }); } for (const s of [-1, 1]) for (const x of [-1, 1]) { A.boru([x * 1.85, 0, s * 2.7], .13, [x * 1.85, 1.35, s * 2.7], .1, '#8a5a33', { sl: 7 }); A.kure(x * 1.85, 1.4, s * 2.7, .15, .15, .15, r.c, { sl: 8, st: 6 }); } },
    tahta(A) { A.kutu(0, 0, 0, 3.5, .16, .66, '#b87c48'); for (const x of [-1.45, 1.45]) A.kutu(x, .02, 0, .16, .2, .7, '#8f5c30'); },
    kafes(A, r) { A.kure(0, .06, 0, 1.0, .12, 1.0, '#8a5f3a', { sl: 14, st: 5 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = cos(a), z = sin(a); let p = [x * .88, 0, z * .88]; for (const q of [[.98, .6], [.78, 1.2], [.1, 1.62]]) { const n = [x * q[0], q[1], z * q[0]]; A.boru(p, .07, n, .06, i % 2 ? r.b : kar(r.b, '#000000', .2), { sl: 6 }); p = n; } A.kure(x * .98, .55 + (i % 3) * .3, z * .98, .17, .1, .12, kar(r.b, '#ffffff', .25), { sl: 6, st: 4 }); } A.kure(0, 1.68, 0, .2, .2, .2, r.c, { sl: 8, st: 6 }); },
    kaya(A, r) { A.kure(0, 1.25, 0, 1.75, 1.6, 1.2, (a, b) => b > .5 ? r.b : r.a, { sl: 9, st: 6, duz: 1 }); for (const s of [-1, 1]) { A.kure(s * 2.3, .6, .1, 1.0, .95, .85, kar(r.a, '#000000', .1), { sl: 7, st: 5, duz: 1 }); A.kure(s * 3.5, .5, -.1, .9, .8, .8, r.a, { sl: 7, st: 5, duz: 1 }); } A.kure(.5, .35, 1.1, .5, .42, .42, kar(r.a, '#ffffff', .2), { sl: 6, st: 4, duz: 1 }); },
    parca(A, r) { A.kure(0, 0, 0, .55, .5, .48, (a, b) => b > .4 ? r.b : r.a, { sl: 6, st: 4, duz: 1 }); },
    lamba(A, r) { A.boru([0, 0, 0], .2, [0, .25, 0], .15, r.a, { sl: 8 }); A.boru([0, .2, 0], .075, [0, 1.95, 0], .065, '#5a4a3c', { sl: 7 }); A.boru([0, 1.9, 0], .3, [0, 2.0, 0], .3, r.c, { sl: 8 }); A.boru([0, 2.5, 0], .36, [0, 2.85, 0], .02, r.c, { sl: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; A.boru([cos(a) * .26, 2, sin(a) * .26], .025, [cos(a) * .26, 2.52, sin(a) * .26], .025, '#5a4a3c', { sl: 4 }); } },
    alev(A) { A.kure(0, 0, 0, .2, .25, .2, '#fff0a0', { sl: 10, st: 8 }); },
    bekci(A, r) {
      const o = { sl: 8, st: 6, duz: !r.kar }, k = r.kar ? '#ffffff' : r.a, k2 = r.kar ? '#e3eefb' : kar(r.a, '#ffffff', .2); if (r.kar) { o.sl = 14; o.st = 10; }
      for (const s of [-1, 1]) { A.kure(s * .55, .42, 0, .46, .5, .52, k, o); A.kure(s * 1.42, 1.35, .15, .4, .72, .42, k2, o); A.kure(s * 1.5, .78, .25, .36, .34, .36, k, o); A.kure(s * 1.05, 2.05, 0, .46, .42, .46, k2, o); }
      A.kure(0, 1.5, 0, 1.15, 1.05, .85, k2, o); A.kure(0, 2.75, 0, .78, .68, .66, k, o);
      for (const s of [-1, 1]) { A.kure(s * .29, 2.85, .58, .19, .22, .12, '#ffffff', { sl: 10, st: 7 }); A.kure(s * .27, 2.83, .68, .1, .13, .06, SIYAH, { sl: 8, st: 6 }); A.kure(s * .24, 2.89, .735, .035, .04, .02, '#ffffff', { sl: 5, st: 4 }); } halka(A, 0, 2.62, .66, .2, .035, SIYAH, 'z', PI * 1.12, PI * 1.88);
      if (r.kar) { A.boru([0, 2.72, .62], .1, [0, 2.68, 1.15], .01, '#ff8a2e', { sl: 8 }); A.boru([0, 3.25, 0], .75, [0, 3.33, 0], .75, '#39405a', { sl: 14, uc: '#39405a' }); A.boru([0, 3.3, 0], .5, [0, 3.95, 0], .46, '#39405a', { sl: 14, uc: '#4a5270' }); for (let i = 0; i < 3; i++) A.kure(0, 1.1 + i * .38, .84 - abs(i - 1) * .05, .08, .08, .05, '#39405a', { sl: 7, st: 5 }); }
      else { for (const [x, y, z, q] of [[-.3, 3.35, 0, .34], [.25, 3.4, .05, .28], [-1.05, 2.4, 0, .3], [1.0, 2.42, .1, .26]]) A.kure(x, y, z, q * 1.3, q * .5, q, r.b, { sl: 7, st: 4 }); A.kure(0, 1.6, .84, .2, .2, .08, r.c, { sl: 8, st: 6 }); }
    },
    altar(A, r) { A.boru([0, 0, 0], 1.35, [0, .22, 0], 1.25, r.a, { sl: 8, duz: 1, uc: kar(r.a, '#ffffff', .25) }); A.boru([0, .22, 0], 1.0, [0, .42, 0], .92, kar(r.a, '#ffffff', .15), { sl: 8, duz: 1, uc: kar(r.a, '#ffffff', .35) }); A.boru([0, .42, 0], .5, [0, 1.05, 0], .42, r.a, { sl: 8, duz: 1 }); A.boru([0, 1.05, 0], .68, [0, 1.2, 0], .74, ALTIN, { sl: 8, duz: 1, uc: '#ffe08a' }); for (const s of [-1, 1]) { A.boru([s * 2.2, 0, -.2], .3, [s * 2.2, 2.3, -.2], .24, kar(r.a, '#ffffff', .2), { sl: 8 }); A.kure(s * 2.2, 2.5, -.2, .34, .34, .34, r.c, { sl: 10, st: 8 }); } },
    kristal(A, r) { const c = r.k, n = 6; A.boru([0, 0, 0], .36, [0, .72, 0], .01, c, { sl: n, duz: 1 }); A.boru([0, 0, 0], .36, [0, -.6, 0], .01, kar(c, '#ffffff', .3), { sl: n, duz: 1 }); A.kure(-.12, .16, .24, .05, .11, .03, '#ffffff', { sl: 6, st: 5 }); },
    kubbe(A) { A.kure(0, 0, 0, .8, .95, .8, '#dff4ff', { sl: 18, st: 12 }); },
    kule(A, r) { const C = ['#ffffff', '#ff6f61']; for (let i = 0; i < 6; i++) A.boru([0, i * 1.05, 0], 1.9 - i * .14, [0, (i + 1) * 1.05, 0], 1.9 - (i + 1) * .14, C[i % 2], { sl: 14 }); A.boru([0, 6.3, 0], 1.5, [0, 6.5, 0], 1.5, r.a, { sl: 14, uc: r.a }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; A.boru([cos(a) * .95, 6.5, sin(a) * .95], .06, [cos(a) * .95, 7.9, sin(a) * .95], .06, '#39405a', { sl: 5 }); } A.boru([0, 7.9, 0], 1.25, [0, 9.0, 0], .02, '#ff6f61', { sl: 14, uc: '#ff6f61' }); A.kure(0, 9.05, 0, .16, .16, .16, ALTIN, { sl: 8, st: 6 }); A.kutu(0, .95, 1.78, .95, 1.9, .2, '#8a5a33'); A.kure(0, 1.9, 1.74, .48, .48, .14, '#8a5a33', { sl: 12, st: 8 }); for (let i = 0; i < 2; i++) A.kure(0, 3.2 + i * 1.5, 1.55 - i * .2, .26, .32, .14, '#ffe08a', { sl: 10, st: 7 }); },
    gokkusagi(A) { ['#ff5f5f', '#ff9f43', '#ffd93b', '#4fc36a', '#4aa8ff', '#5668e0', '#a06bff'].forEach((c, i) => { const R = 44 - i * 1.9, n = 30; for (let k = 0; k < n; k++) { const a = k / n * PI, b = (k + 1) / n * PI; A.dort([cos(a) * R, sin(a) * R, 0], [cos(b) * R, sin(b) * R, 0], [cos(b) * (R - 1.9), sin(b) * (R - 1.9), 0], [cos(a) * (R - 1.9), sin(a) * (R - 1.9), 0], c, [0, 0, -50]); } }); }
  };
  // Araçlar: otur (hayvanın bastığı yükseklik), uc (yolculukta yükselme), ses tınısı
  const ARAC = {
    tren: { ad: 'Orman treni', otur: .62, uc: 0, kur(A) { const c = '#e8434f'; A.kutu(0, .5, .1, 1.9, .2, 2.7, '#7a4826'); for (const s of [-1, 1]) { A.kutu(s * .95, .85, .1, .12, .62, 2.7, '#3f8fe0'); A.kutu(0, .85, .1 + s * 1.35, 1.9, .62, .12, '#3f8fe0'); A.kutu(s * .96, 1.16, .1, .16, .1, 2.8, ALTIN); for (const z of [-.8, 1]) teker(A, s * .95, .32, z, .32); for (const z of [-2.1, -2.95]) teker(A, s * .78, .32, z, .32); } A.boru([0, .95, -1.75], .58, [0, .95, -3.35], .58, c, { sl: 14, uc: '#c5323e' }); A.boru([0, .95, -3.3], .62, [0, .95, -3.42], .62, ALTIN, { sl: 14, uc: '#39405a' }); A.kutu(0, .48, -2.5, 1.5, .2, 1.9, '#39405a'); A.boru([0, 1.45, -2.95], .15, [0, 2.0, -2.95], .24, '#39405a', { sl: 10, uc: '#22252f' }); A.kure(0, 1.5, -2.3, .24, .24, .24, ALTIN, { sl: 10, st: 7 }); } },
    jip: { ad: 'Safari cipi', otur: .98, uc: 0, kur(A) { const c = '#f2b632'; A.kutu(0, .78, 0, 2.0, .5, 3.7, c); A.kutu(0, 1.15, -1.35, 1.8, .3, 1.0, kar(c, '#ffffff', .18)); for (const s of [-1, 1]) { A.kutu(s * .96, 1.14, .5, .12, .3, 2.5, c); for (const z of [-1.2, 1.25]) teker(A, s * 1.02, .5, z, .5); A.boru([s * .85, 1.25, -.8], .05, [s * .85, 1.95, -.65], .05, '#39405a', { sl: 6 }); A.kure(s * .62, .9, -1.88, .17, .17, .08, '#fff6d8', { sl: 10, st: 7 }); for (let i = 0; i < 3; i++) A.kure(s * 1.0, .82, -.7 + i * .75, .03, .13, .2, '#8a5f1e', { sl: 8, st: 5 }); } A.boru([-.85, 1.95, -.65], .05, [.85, 1.95, -.65], .05, '#39405a', { sl: 6 }); A.kutu(0, .55, -1.95, 2.05, .2, .2, '#39405a'); } },
    hali: { ad: 'Uçan halı', otur: .2, uc: 2.6, kur(A) { const R = ['#c2305a', '#ffb347', '#7b3ff2', '#ffb347', '#c2305a']; for (let i = 0; i < 5; i++) A.kutu(-1.0 + i * .5, .1, 0, .5, .12, 3.4, R[i]); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) A.boru([-1.12 + i * .28, .1, s * 1.7], .045, [-1.12 + i * .28, .02, s * 1.98], .02, ALTIN, { sl: 5 }); A.boru([0, .165, 0], .55, [0, .18, 0], .55, '#ffe08a', { sl: 8, uc: '#ffe08a' }); } },
    denizalti: { ad: 'Sarı denizaltı', otur: 1.12, uc: 1.5, kur(A) { const c = '#ffd23f'; A.kure(0, .75, 0, 1.0, .78, 2.0, c, { sl: 18, st: 14, z: 1 }); A.boru([0, 1.2, .1], .95, [0, 1.5, .1], .95, '#ff8a3d', { sl: 16 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { A.kure(s * .94, .8, -.8 + i * .8, .08, .24, .24, '#ffffff', { sl: 12, st: 8 }); A.kure(s * .99, .8, -.8 + i * .8, .07, .17, .17, '#6fd0ff', { sl: 12, st: 8 }); } A.boru([0, .75, 1.9], .14, [0, .75, 2.3], .1, '#596275', { sl: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.571; A.kure(cos(a) * .36, .75 + sin(a) * .36, 2.25, abs(cos(a)) * .3 + .1, abs(sin(a)) * .3 + .1, .05, '#ff8a3d', { sl: 8, st: 6 }); } A.boru([.5, 1.3, -.9], .07, [.5, 2.1, -.9], .07, '#596275', { sl: 7 }); A.boru([.5, 2.05, -.9], .1, [.5, 2.05, -1.2], .11, '#596275', { sl: 8, uc: '#6fd0ff' }); } },
    balon: { ad: 'Sıcak hava balonu', otur: .3, uc: 3.4, kur(A) { const R = ['#ff5f6d', '#ffffff', '#4aa8ff', '#ffe066']; A.kure(0, 5.9, 0, 2.3, 2.5, 2.3, (a, b, c) => R[Math.floor((Math.atan2(c, a) / 6.283 + 1) * 12 + .01) % 4], { sl: 24, st: 14 }); A.boru([0, 4.0, 0], 1.4, [0, 3.2, 0], .55, '#ff5f6d', { sl: 16 }); A.kutu(0, .18, 0, 2.0, .2, 2.2, '#8a5a33'); for (const s of [-1, 1]) { A.kutu(s * 1.0, .6, 0, .14, .75, 2.3, '#b87c48'); A.kutu(0, .6, s * 1.1, 2.1, .75, .14, '#a86d3b'); A.boru([s * 1.0, 1.0, -1.15], .1, [s * 1.0, 1.0, 1.15], .1, '#8a5a33', { sl: 7 }); A.boru([-1, 1.0, s * 1.1], .1, [1, 1.0, s * 1.1], .1, '#8a5a33', { sl: 7 }); for (const t of [-1, 1]) A.boru([s * .95, 1, t * 1.05], .03, [s * .5, 3.3, t * .5], .03, '#6b4426', { sl: 5 }); } } },
    kizak: { ad: 'Kar kızağı', otur: .56, uc: 0, kur(A) { for (const s of [-1, 1]) { A.boru([s * .75, .1, 1.7], .07, [s * .75, .1, -1.5], .07, '#e8434f', { sl: 7 }); A.boru([s * .75, .1, -1.5], .07, [s * .75, .55, -2.0], .07, '#e8434f', { sl: 7 }); A.boru([s * .75, .55, -2.0], .07, [s * .75, .85, -1.75], .06, '#e8434f', { sl: 7 }); for (const z of [-1, 0, 1]) A.boru([s * .75, .1, z], .05, [s * .7, .45, z], .05, '#e8434f', { sl: 6 }); } for (let i = 0; i < 4; i++) A.kutu(-.66 + i * .44, .48, 0, .4, .1, 3.0, i % 2 ? '#c98a4b' : '#b87c48'); A.kutu(0, .85, 1.45, 1.7, .75, .12, '#c98a4b'); } },
    kayik: { ad: 'Işıklı kayık', otur: .5, uc: .25, kur(A) { A.kure(0, .42, 0, 1.12, .5, 2.2, (a, b) => b > .1 ? '#c98a4b' : '#8f5fd0', { sl: 16, st: 12, z: 1 }); for (const s of [-1, 1]) A.boru([s * 1.08, .58, -1.1], .09, [s * 1.08, .58, 1.1], .09, ALTIN, { sl: 7 }); A.boru([0, .6, -2.0], .08, [0, 1.9, -2.35], .05, '#6b4426', { sl: 7 }); A.kure(0, 1.75, -2.55, .24, .28, .24, '#fff0a0', { sl: 10, st: 8 }); A.boru([0, 1.98, -2.55], .26, [0, 2.2, -2.55], .02, '#8f5fd0', { sl: 8 }); } },
    roket: { ad: 'Gökkuşağı roketi', otur: 1.34, uc: 4.2, kur(A) { A.boru([0, .75, 1.6], .62, [0, .75, -1.3], .66, '#f4f6fb', { sl: 16 }); A.boru([0, .75, -1.3], .66, [0, .75, -2.5], .02, '#ff4b6b', { sl: 16 }); A.boru([0, .75, .2], .67, [0, .75, .5], .67, '#4aa8ff', { sl: 16 }); A.boru([0, .75, .6], .67, [0, .75, .85], .67, '#ffd23f', { sl: 16 }); A.boru([0, .75, 1.55], .5, [0, .75, 1.95], .68, '#596275', { sl: 14, uc: '#ffb02e' }); for (const s of [-1, 1]) { A.uc([s * .6, .75, .5], [s * .6, .75, 1.6], [s * 1.6, .5, 1.9], '#ff4b6b', [0, 5, 0]).uc([s * .6, .76, .5], [s * .6, .76, 1.6], [s * 1.6, .51, 1.9], '#ff4b6b', [0, -5, 0]); A.kure(s * .62, .9, -.55, .07, .24, .24, '#6fd0ff', { sl: 12, st: 8 }); } A.kutu(0, 1.36, 0, 1.0, .08, 1.7, '#ffd23f'); } }
  };

  // =========================================================
  //                      WEBGL
  // =========================================================
  const VS = `precision highp float;attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;uniform mat4 uV,uM;uniform vec4 uK;uniform float uT;
#ifdef KEMIK
uniform mat4 uB[12];
#endif
varying vec3 vN,vC,vW;varying float vD;
void main(){vec4 p=vec4(aP,1.);vec4 n=vec4(aN,0.);
#ifdef KEMIK
mat4 b=uB[int(aC.a*255.+.5)];p=b*p;n=b*n;
#else
float s=aC.a*uK.z;p.x+=sin(uT*1.7+aP.x*.7+aP.z*.5)*s;p.z+=cos(uT*1.3+aP.x*.5)*s*.5;
#endif
vec4 w=uM*p;vN=normalize((uM*n).xyz);vC=aC.rgb;vW=w.xyz;float d=max(0.,-w.z);vD=d;w.y-=d*d*uK.y;w.x+=d*d*uK.x;gl_Position=uV*w;}`;
  const FS = `precision mediump float;uniform vec3 uS,uSc,uG,uY,uSis;uniform vec4 uF;uniform vec4 uE;uniform highp float uT;varying vec3 vN,vC,vW;varying float vD;
void main(){if(uE.w>.5){gl_FragColor=vec4(0.,0.,0.,vC.r*uE.x);return;}
vec3 N=normalize(vN);float l=max(dot(N,uS),0.);vec3 c=vC*(mix(uY,uG,N.y*.5+.5)*.78+uSc*l*.62);
vec3 V=normalize(vec3(0.,4.,8.)-vW);float r=1.-max(dot(N,V),0.);c+=(uSc*.6+uG*.3)*r*r*r*uF.x;
if(uF.y>0.){float k=sin(vW.x*1.9+uT)+sin((vW.z-uE.y)*2.1-uT*1.2)+sin((vW.x+vW.z-uE.y)*1.5+uT*.7);k=max(0.,k*.34);c+=uSc*k*k*k*k*uF.y*max(N.y,.15);}
c=mix(c,vec3(1.),uF.z);c=mix(c,uSis,smoothstep(26.,uE.z,vD)*uF.w);gl_FragColor=vec4(c,uE.x);}`;
  const GVS = `attribute vec2 aP;varying vec2 v;void main(){v=aP;gl_Position=vec4(aP,.9999,1.);}`;
  const GFS = `precision highp float;varying vec2 v;uniform vec3 uU,uH;uniform vec4 uQ;uniform vec3 uGn,uGr;uniform float uT;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){float y=(v.y-uQ.x)/(1.-uQ.x);vec3 c=mix(uH,uU,smoothstep(0.,1.,y));vec2 d=(v-uGn.xy)*vec2(uQ.y,1.);float r=length(d);
if(uQ.w<.5){c+=uGr*(smoothstep(.075,.066,r)*.8+exp(-r*4.)*.26);if(uQ.z>0.){vec2 g=v*vec2(uQ.y,1.)*22.;vec2 k=floor(g);float s=h(k);vec2 o=fract(g)-.5-(vec2(h(k+3.),h(k+7.))-.5)*.6;c+=vec3(1.)*step(.86,s)*smoothstep(.09,.0,length(o))*(.6+.4*sin(uT*2.+s*50.))*uQ.z*smoothstep(0.,.3,y);}}
else{float a=atan(d.x,1.6-d.y);float s=sin(a*17.+uT*.25)*.5+sin(a*29.-uT*.33)*.5;c+=uGr*max(0.,s)*.16*smoothstep(-.6,1.,v.y);}
gl_FragColor=vec4(c,1.);}`;
  const PVS = `precision highp float;attribute vec4 aP;attribute vec4 aC;uniform mat4 uV;uniform vec4 uK;varying vec4 c;void main(){c=aC;vec4 w=vec4(aP.xyz,1.);float d=max(0.,-w.z);w.y-=d*d*uK.y;w.x+=d*d*uK.x;gl_Position=uV*w;gl_PointSize=min(90.,aP.w*uK.w/gl_Position.w);}`;
  const PFS = `precision mediump float;varying vec4 c;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.32,r);if(a<.02)discard;gl_FragColor=vec4(c.rgb,c.a*a);}`;

  function kur(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } ['aP', 'aN', 'aC'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    const DU = prog(VS, FS), HA = prog('#define KEMIK\n' + VS, FS), GO = prog(GVS, GFS), PA = prog(PVS, PFS);
    const tam = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tam); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const PN = 260, pv = new Float32Array(PN * 8), pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pv.byteLength, gl.DYNAMIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const V = birim(), Pj = birim(), VP = birim(), Mm = birim(); let en = 1, W = 1, H = 1, oran = 0, son = null, K4 = [0, .0011, 0, 1];
    const m = {
      gl, oran: 0, cizim: 0,
      ag(a) {                                                     // Ag → ekran kartı belleği
        const n = a.v.length / 10, b = new ArrayBuffer(n * 20), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b);
        for (let k = 0; k < n; k++) { const s = k * 10, v = a.v; f[k * 5] = v[s]; f[k * 5 + 1] = v[s + 1]; f[k * 5 + 2] = v[s + 2]; for (let j = 0; j < 3; j++) { i8[k * 20 + 12 + j] = Math.round(v[s + 3 + j] * 127); u8[k * 20 + 16 + j] = max(0, min(255, v[s + 6 + j])); } u8[k * 20 + 19] = max(0, min(255, v[s + 9])); }
        const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); if (n > 65535) throw new Error('ağ çok büyük: ' + n); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(a.i), gl.STATIC_DRAW); son = null;
        return { vb, ib, n: a.i.length, k: n };
      },
      nesne(ad) { const A = new Ag(); NESNE[ad](A); return m.ag(A); },
      sil(g) { if (g) { gl.deleteBuffer(g.vb); gl.deleteBuffer(g.ib); if (son === g) son = null; } },
      boyut(o) {                                                  // o: çözünürlük çarpanı
        const w = max(1, Math.round(canvas.clientWidth * o)), h = max(1, Math.round(canvas.clientHeight * o)); if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; } W = w; H = h; en = w / h; oran = o; m.oran = o; m.en = en;
      },
      // k: {ex,ey,ez,tx,ty,tz,fov}; h: hava (karışmış renkler); ek: {t, kivrim, su, sallan}
      basla(k, h, ek) {
        m.cizim = 0; gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); persp(Pj, k.fov, en, .3, 340); Pj[9] = -(k.kay || 0); Pj[8] = -(k.yan || 0); bak(V, k.ex, k.ey, k.ez, k.tx, k.ty, k.tz); if (k.yat) { const r = yer(Mm, 0, 0, 0, 0, 0, k.yat); carp(V, r, V); } carp(VP, Pj, V);
        K4 = [ek.kivrim || 0, ek.dusus === undefined ? .0011 : ek.dusus, .0011 * (ek.sallan === undefined ? 1 : ek.sallan), 1]; m.K4 = K4; m.ek = ek; m.h = h;
        const c = v => v.map(x => x / 255), s = [.42, .35 + h.gy, .55], l = Math.hypot(...s);
        for (const p of [DU, HA]) { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uV, false, VP); gl.uniform4f(p.u.uK, K4[0], K4[1], K4[2], 1); gl.uniform1f(p.u.uT, ek.t % 1000); gl.uniform3f(p.u.uS, s[0] / l, s[1] / l, s[2] / l); gl.uniform3fv(p.u.uSc, c(h.gunes)); gl.uniform3fv(p.u.uG, c(h.isik)); gl.uniform3fv(p.u.uY, c(h.yer)); gl.uniform3fv(p.u.uSis, c(h.ufuk)); }
        m.F = null; m.pr = null; son = null;
      },
      gok() {
        const u = GO.u, h = m.h, ek = m.ek, c = v => v.map(x => x / 255), q = m.ekran(0, 0, -95); gl.useProgram(GO.p); m.pr = null; son = null; gl.bindBuffer(gl.ARRAY_BUFFER, tam); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.uniform3fv(u.uU, c(h.tepe)); gl.uniform3fv(u.uH, c(h.ufuk)); gl.uniform3fv(u.uGr, c(h.gunes)); const yf = q ? 1 - q[1] / (H / oran) * 2 : 0; gl.uniform4f(u.uQ, yf, en, h.yildiz, ek.su ? 1 : 0); gl.uniform3f(u.uGn, .48, yf + (1 - yf) * h.gy, 0); gl.uniform1f(u.uT, ek.t % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); m.cizim++;
      },
      // o: {kemik, parlak (kenar ışığı), beyaz, saydam, golge, sis}
      ciz(g, M, o) {
        o = o || {}; const p = o.kemik ? HA : DU; if (m.pr !== p) { gl.useProgram(p.p); m.pr = p; m.F = null; son = null; gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); }
        if (son !== g) { gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); son = g; }
        gl.uniformMatrix4fv(p.u.uM, false, M); if (o.kemik) gl.uniformMatrix4fv(p.u.uB, false, o.kemik);
        const a = o.saydam === undefined ? 1 : o.saydam, F = [o.parlak === undefined ? .25 : o.parlak, m.ek.su && !o.golge ? .5 : 0, o.beyaz || 0, o.sis === undefined ? 1 : o.sis, a, o.golge ? 1 : 0].join();
        if (m.F !== F) { m.F = F; const f = F.split(',').map(Number); gl.uniform4f(p.u.uF, f[0], f[1], f[2], f[3]); gl.uniform4f(p.u.uE, a, (m.ek.yol || 0) % 628.3, m.ek.sisSon || 100, f[5]); }
        if (o.duzK !== undefined) gl.uniform4f(p.u.uK, 0, 0, 0, 1);
        const s = a < 1 || o.golge; if (s) { gl.enable(gl.BLEND); gl.depthMask(false); } gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); m.cizim++; if (s) { gl.disable(gl.BLEND); gl.depthMask(true); } if (o.duzK !== undefined) gl.uniform4f(p.u.uK, K4[0], K4[1], K4[2], 1);
      },
      // L: [{x,y,z,b (boy), r:[r,g,b], a}]
      parcalar(L) {
        const n = min(PN, L.length); if (!n) return; for (let i = 0; i < n; i++) { const p = L[i], k = i * 8; pv[k] = p.x; pv[k + 1] = p.y; pv[k + 2] = p.z; pv[k + 3] = p.b; pv[k + 4] = p.r[0] / 255; pv[k + 5] = p.r[1] / 255; pv[k + 6] = p.r[2] / 255; pv[k + 7] = p.a; }
        gl.useProgram(PA.p); m.pr = null; son = null; gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pv.subarray(0, n * 8)); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
        gl.uniformMatrix4fv(PA.u.uV, false, VP); gl.uniform4f(PA.u.uK, K4[0], K4[1], 0, H * Pj[5] * .5); gl.enable(gl.BLEND); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); gl.disable(gl.BLEND); m.cizim++;
      },
      ekran(x, y, z) {                                            // dünya noktası → sayfa pikseli [x, y, 1 m'nin piksel boyu]
        const d = max(0, -z); y -= d * d * K4[1]; x += d * d * K4[0]; const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (w <= .1) return null;
        return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * W / oran, (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * H / oran, H / oran * Pj[5] * .5 / w];
      },
      birak() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
    };
    return m;
  }
  // İki havayı karıştır (sahne değişirken yumuşak geçiş)
  function hava(mod, i, j, t) { const L = HAVA[mod === 'yuz' ? 'yuz' : 'kara'], a = L[i % 4], b = L[j % 4], s = (x, y) => x + (y - x) * t; return { tepe: kar(a[0], b[0], t), ufuk: kar(a[1], b[1], t), gunes: kar(a[2], b[2], t), isik: kar(a[3], b[3], t), yer: kar(a[4], b[4], t), yildiz: s(a[5], b[5]), gy: s(a[6], b[6]) }; }

  kok.MaceraMotor = { Ag, birim, yer, carp, kur, hayvanKur, poz, dunyaKur, ufukKur, hava, rgb, kar, DUNYA, KESIF, ARAC, TARIF, NESNE, SUS, coz, BOY, mod: e => coz(e)[0] };
})(typeof window !== 'undefined' ? window : self);
