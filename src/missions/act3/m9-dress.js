/* ================= 인천's apartment towers with real depth (facade step 3, 2026-12-23) =================
   One texture tile is one floor by 16 m, in five looks; what makes the flats differ (balcony glazed in or open, curtains, a lamp, a
   window blown out with soot over it) is worked out in the wall's shader from the flat's own number (facade.js, FAC_APT), so nothing
   repeats up the tower. The balconies go in about a metre behind the face. Towers close to the road also get real slab lips and
   railings as instanced pieces; the railing drawn in the shader takes over past the distance where those stop being drawn.
   How a wall is told what it is: the whole-tile offset of its u. 0.. a far tower, 300.. a near one (real railings up to floor 14),
   600.. a gable end or a roof: plain wall, no windows. */
const YGA = [
  { cols: 4, wall: '#e9e7e1', band: '#d4d2cc', frame: '#d8dadb', glass: [[70, 96], [84, 104], [98, 118]], rail: 0, depth: 0.95, pier: 0.34, lip: 0xd4d2cc, bar: 0xdedcd6 },
  { cols: 4, wall: '#ece2cf', band: '#b89a78', frame: '#8a6a4c', glass: [[64, 84], [72, 90], [84, 100]], rail: 1, depth: 1.1, pier: 0.34, lip: 0xb89a78, bar: 0x4c4038 },
  { cols: 3, wall: '#d9dcdf', band: '#9aa2aa', frame: '#c9ced2', glass: [[34, 52], [52, 70], [78, 98]], rail: 2, depth: 1.2, pier: 0.3, lip: 0xa6adb4, bar: 0xb8bec4 },
  { cols: 5, wall: '#f3f1ea', band: '#cfd8cf', frame: '#e6e8e4', glass: [[80, 104], [108, 128], [108, 124]], rail: 1, depth: 1.0, pier: 0.28, lip: 0xcfd8cf, bar: 0xe2e5e0 },
  { cols: 2, wall: '#b9bec4', band: '#8c939a', frame: '#4a5058', glass: [[46, 66], [64, 82], [84, 104]], rail: 2, depth: 1.2, pier: 0.3, lip: 0x8c939a, bar: 0x5a6068 }];
const YGA_FH = 2.9, YGA_W = 16, YGA_TOP = 2.56; /* the floor, the tile, the top of the opening */
for (let i = 0; i < YGA.length; i++) { const A = YGA[i], pm = 64, cw = YGA_W / A.cols, y0 = A.rail ? 0.17 : 1.02; A.cw = cw; A.y0 = y0; A.ww = cw - 2 * A.pier;
  const h = 192, py = h / YGA_FH, win = []; for (let k = 0; k < A.cols; k++) win.push([Math.round((k * cw + A.pier) * pm), Math.round((YGA_FH - YGA_TOP) * py), Math.round(A.ww * pm), Math.round((YGA_TOP - y0) * py)]);
  FACDET['yga' + i] = { band: 0, th: 0.18, one: true };
  FACADE['yga' + i] = { px: [1024, h], win, frame: 2, depth: A.depth, reveal: new THREE.Color(A.wall).getHex(), room: [A.cols, 1, 4.5], tileM: [YGA_W, YGA_FH], tile: [YGA_W, YGA_FH], apt: { win: [A.pier / cw, y0 / YGA_FH, A.ww / cw, (YGA_TOP - y0) / YGA_FH], dim: [cw, YGA_FH, A.rail], bar: A.bar } }; }
function ygAptMat(i) {
  const k = 'yga' + i, A = YGA[i], F = FACADE[k];
  if (!TX[k]) TX[k] = canvasTex(F.px[0], F.px[1], (c, w, h) => { const R = (a) => randi(a[0], a[1]);
    c.fillStyle = A.wall; c.fillRect(0, 0, w, h); for (let n = 0; n < 60; n++) { c.fillStyle = `rgba(70,66,58,${rand(0.01, 0.035)})`; const x = rand(0, w); c.fillRect(x, 0, rand(2, 26), h); } /* rain streaks run the whole height */
    c.fillStyle = A.band; if (!A.rail) for (const [x, y, ww, hh] of F.win) c.fillRect(x, y + hh, ww, h - y - hh); /* the solid parapet */
    c.fillStyle = A.band; c.fillRect(0, h - 11, w, 11); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, w, 2); /* the slab's edge */
    for (const [x, y, ww, hh] of F.win) { c.fillStyle = `rgb(${R(A.glass[0])},${R(A.glass[1])},${R(A.glass[2])})`; c.fillRect(x, y, ww, hh); /* the sliding doors: panes about a metre and a half wide */
      const n = Math.max(2, Math.round(ww / 88)); c.fillStyle = A.frame; for (let q = 0; q <= n; q++) c.fillRect(Math.round(x + clamp(q * ww / n - 2.5, 0, ww - 5)), y, 5, hh); c.fillRect(x, y, ww, 5); c.fillRect(x, y + hh - 6, ww, 6);
      if (A.rail) c.fillRect(x, Math.round(y + hh * 0.56), ww, 3); } });
  const m = mat('ygapt_' + i, { map: k, color: 0xffffff, rough: 0.8 }); if (!m.userData.facade) { m.userData.facade = { kind: k, spec: F, mask: facadeMask(k) }; facadeDepth(m); } return m;
}
/* whole flats across, whole floors up. ends: the gable walls (plain) are the ±x faces */
function ygAptUv(geo, i, w, h, id, near, f0 = 0) {
  const uv = geo.attributes.uv, A = YGA[i], fl = Math.max(1, Math.round(h / YGA_FH)), nb = Math.max(1, Math.round(w / A.cw)), off = (near ? 300 : 0) + (id * 13) % 180;
  for (let k = 0; k < uv.count; k++) { const f = k >> 2, q = k & 3, u = q & 1, v = q < 2 ? 1 : 0; if (f === 2 || f === 3) uv.setXY(k, 600, 0.5); else if (f < 2) uv.setXY(k, 600, f0 + v * fl); else uv.setXY(k, off + (f === 5 ? 60 : 0) + u * nb / A.cols, f0 + v * fl); }
  return geo;
}
/* one balcony railing, 1 m wide and high: posts and bars as folded strips, a flat top rail */
function ygRailGeo() {
  const P = [], tri = (...a) => P.push(...a), q = (a, b, c, d) => tri(...a, ...b, ...c, ...a, ...c, ...d), n = 18;
  for (let k = 0; k <= n; k++) { const e = k % 6 === 0, x = -0.5 + k / n, r = e ? 0.011 : 0.0045, y1 = 0.97, z = 0.5; q([x - r, 0, 0], [x, 0, z], [x, y1, z], [x - r, y1, 0]); q([x, 0, z], [x + r, 0, 0], [x + r, y1, 0], [x, y1, z]); }
  const bar = (y0, y1) => { q([-0.5, y0, 0.6], [0.5, y0, 0.6], [0.5, y1, 0.6], [-0.5, y1, 0.6]); q([-0.5, y1, 0.6], [0.5, y1, 0.6], [0.5, y1, -0.4], [-0.5, y1, -0.4]); q([-0.5, y0, -0.4], [0.5, y0, -0.4], [0.5, y0, 0.6], [-0.5, y0, 0.6]); };
  bar(0.95, 1); bar(0.06, 0.09);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals(); return g;
}
const ygAptNear = (x, z) => z < -480 && z > YG.end - 60 && Math.abs(x - ygCx(z)) < (z > -600 ? 104 : 82) && !(z < YG.br0 && z > YG.br1);
/* the pieces of a near tower: bx = [x centre, width, depth, height] */
function ygAptDress(i, z, bx, from = 1) {
  if (SET.quality === 'low') return; const A = YGA[i], Q = facadeQueue();
  for (const [x, w, d, h] of bx) { const fl = Math.max(1, Math.round(h / YGA_FH)), fh = h / fl, nb = Math.max(1, Math.round(w / A.cw)), cw = w / nb, ww = A.ww * cw / A.cw;
    let s = Math.abs(Math.sin(x * 12.9898 + z * 78.233)) * 43758.5; const rn = () => (s = (s * 16807 + 0.37) % 2147483647) % 1000 / 1000;
    for (let f = from; f < fl; f++) { const y = YG.land + f * fh; Q.push([x, y + 0.07, z, 0, w - 0.04, 0.18, d + 0.56, A.lip]);
      if (f >= 14) continue; /* higher up the shader's railing does */
      for (const sd of [-1, 1]) for (let k = 0; k < nb; k++) { const px = x - w / 2 + (k + 0.5) * cw, ry = sd > 0 ? 0 : Math.PI, zf = z + sd * d / 2;
        if (A.rail === 1) Q.push([px, y + 0.16, zf + sd * 0.2, ry, ww + 0.16, 0.95, 0.07, A.bar, 'rail']);
        else Q.push([px, y + (A.rail ? 1.17 : 1.03), zf + sd * 0.04, 0, ww + 0.12, 0.07, A.rail ? 0.1 : 0.2, A.bar, 'fine']);
        if (A.rail < 2 && f < 11 && rn() < 0.05) Q.push([px + (rn() - 0.5) * (ww - 1.2), y + 0.78, zf + sd * (A.rail ? 0.24 : 0.02), ry, 1, 1, 1, 0xffffff, 'ac']); } } }
}
