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
/* ---------------- 용유도's seafood restaurants (step 4) ----------------
   The walls are the same windowed walls as 거진's houses (m9b-world.js), so every side has windows; the ground floor on the beach is
   a row of real bays between pillars: tanks of live fish behind glass, doors, wide panes, the odd one blown in or shuttered. */
FACADE.ygfront = { px: [1536, 256], win: [[12, 14, 232, 104], [268, 14, 232, 34], [268, 56, 34, 148], [466, 56, 34, 148], [314, 60, 62, 144], [392, 60, 62, 144], [524, 14, 232, 226], [780, 14, 112, 226], [900, 14, 112, 226], [1292, 14, 112, 190], [1412, 14, 112, 190]], frame: 3, depth: 0.22, reveal: 0x5e6266, room: [6, 1, 6], tileM: [15.6, 2.6], tile: [15.6, 2.6], shop: true };
function ygFrontMat() {
  if (!TX.ygfront) TX.ygfront = canvasTex(1536, 256, (c, W, H) => {
    const alu = '#a9afb2', pane = (x, y, w, h, col = '#27343a') => { c.fillStyle = col; c.fillRect(x, y, w, h); }, bar = (x, y, w, h, col = alu) => { c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y + h - 1, w, 1); c.fillRect(x + w - 1, y, 1, h); };
    const st = (t, x, y, col, px, bg) => { c.font = signFont(px); c.textAlign = 'center'; c.textBaseline = 'middle'; if (bg) { const w = c.measureText(t).width + 12; c.fillStyle = bg; c.fillRect(x - w / 2, y - px * 0.7, w, px * 1.4); } c.fillStyle = col; c.fillText(t, x, y); };
    c.fillStyle = '#4c4a46'; c.fillRect(0, 0, W, H);
    /* 0: tanks to the pavement, two high, lit; the room over them */ bar(4, 8, 248, 244); pane(12, 14, 232, 104);
    for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const x = 12 + q * 118, y = 124 + r * 62, g = c.createLinearGradient(0, y, 0, y + 56); g.addColorStop(0, '#a9e4e6'); g.addColorStop(0.18, '#5cb4c0'); g.addColorStop(1, '#2f7f90'); c.fillStyle = g; c.fillRect(x, y, 114, 54); c.fillStyle = '#7a705c'; c.fillRect(x, y + 48, 114, 6);
        for (let i = 0; i < 9; i++) { const fx = x + rand(10, 100), fy = y + rand(14, 44), l = rand(7, 13), d = rnd() < 0.5 ? 1 : -1; c.fillStyle = pick(['#39454a', '#5a5348', '#8a4a34', '#2c3a40']); c.beginPath(); c.ellipse(fx, fy, l, l * 0.32, rand(-0.2, 0.2), 0, TAU); c.fill(); c.beginPath(); c.moveTo(fx + d * l * 0.8, fy); c.lineTo(fx + d * l * 1.5, fy - 4); c.lineTo(fx + d * l * 1.5, fy + 4); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 14; i++) c.fillRect(x + 98 + rand(-4, 4), y + rand(4, 46), 2, 2); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x + 8, y, 10, 48); }
    st('활어', 60, 34, '#ffffff', 26, '#c8281e');
    /* 1: doors */ bar(260, 8, 248, 248); pane(268, 14, 232, 34); pane(268, 56, 34, 148); pane(466, 56, 34, 148); bar(306, 52, 156, 204, '#34383c'); for (const x of [314, 392]) { pane(x, 60, 62, 144); bar(x, 212, 62, 34, '#8a8e90'); } c.fillStyle = '#d8dadc'; c.fillRect(368, 118, 5, 46); c.fillRect(395, 118, 5, 46); st('어서오세요', 345, 84, '#ffe9a0', 11); st('단체석', 424, 84, '#ffffff', 14, '#1e62a8');
    /* 2: one wide pane down to the floor, the dishes lettered across it */ bar(516, 8, 248, 244); pane(524, 14, 232, 226); st('조개구이 · 해물탕', 640, 176, '#f4f0e4', 21); st('회덮밥  물회  매운탕', 640, 204, '#ffd24a', 16);
    /* 3: blown in */ bar(772, 8, 248, 244); for (const x of [780, 900]) { pane(x, 14, 112, 226, '#000000'); c.fillStyle = '#5c6c74'; for (const [y0, s] of [[14, 1], [240, -1]]) { c.beginPath(); c.moveTo(x, y0); for (let i = 0; i <= 9; i++) c.lineTo(x + i * 112 / 9, y0 + s * (i % 2 ? rand(8, 46) : rand(1, 9))); c.lineTo(x + 112, y0); c.fill(); } }
    /* 4: shutter */ bar(1030, 6, 244, 22, '#8e9294'); for (let y = 28; y < 250; y += 7) { const v = 140 + rand(-7, 7); c.fillStyle = `rgb(${v},${v + 4},${v + 6})`; c.fillRect(1036, y, 232, 5); c.fillStyle = 'rgb(66,70,72)'; c.fillRect(1036, y + 5, 232, 2); } bar(1030, 28, 7, 228, '#6c7072'); bar(1267, 28, 7, 228, '#6c7072'); st('032-746-0000', 1152, 120, 'rgba(30,60,120,.8)', 20);
    /* 5: two panes over a tiled sill */ bar(1284, 8, 248, 202); pane(1292, 14, 112, 190); pane(1412, 14, 112, 190); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const v = rand(-10, 10); c.fillStyle = `rgb(${128 + v},${136 + v},${138 + v})`; c.fillRect(1281 + i * 28.4, 212 + j * 22, 27, 20); } st('포장 됩니다', 1468, 170, '#ffd24a', 16);
  });
  const m = mat('ygfront', { map: 'ygfront', rough: 0.55, metal: 0.05 }); if (!m.userData.facade) { m.userData.facade = { kind: 'ygfront', spec: FACADE.ygfront, mask: facadeMask('ygfront') }; facadeDepth(m); } return m;
}
/* the walls and the shopfront of one restaurant; b: { x, z, y, w, d, fl, h } with its front to +z */
function ygShopWalls(b, id) { return fixedDice('ygsh' + b.x.toFixed(1) + b.z.toFixed(1), () => {
  const fh = b.h / b.fl, wk = b.wk = pick(['white', 'white', 'cream', 'tile', 'mint', 'grey', 'brick']), body = addBox(b.x, b.y, b.z, b.w, b.h, b.d, gsWallMat(wk), { tile: 3 }), g = body.geometry; facadeBays(g, b.w, b.d, 3, id * 5);
  { const uv = g.attributes.uv, o = (id * 35) % 53; for (let i = 0; i < uv.count; i++) { const f = i >> 2; if (f !== 2 && f !== 3) uv.setY(i, o + (i % 4 < 2 ? b.fl : 0)); } } /* one tile to a floor, though the floors are 3.3 m */
  const L = b.w - 0.5, n = Math.max(3, Math.round(L / 2.7)), w = L / n, H = 2.6, y0 = b.y + 0.04, zf = b.z + b.d / 2 + 0.035, door = randi(1, n - 1), blown = rnd() < 0.45 ? randi(0, n - 1) : -1, pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i < n; i++) { const k = i === door ? 1 : i === blown ? 3 : i === 0 ? 0 : pick([0, 2, 2, 5, 5, 4]), j = i * 4, off = randi(0, 60); for (const [a, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(b.x - L / 2 + (i + a) * w, y0 + v * H, zf); nor.push(0, 0, 1); uv.push((k + a) / 6 + off, v); } idx.push(j, j + 1, j + 2, j, j + 2, j + 3); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); const me = new THREE.Mesh(fg, ygFrontMat()); me.receiveShadow = true; G.staticRoot.add(me);
  if (SET.quality === 'low') return body;
  const trim = wk === 'brick' ? 0xb0aaa0 : pick([0xc9c5bb, 0xb4b0a8, 0xd2cec4]), pc = pick([0x8c8478, 0xa89c8a, 0x7a4a3c, 0xb8b4ac]), q = facadeQueue(), F = gsFace(b, 's');
  for (let i = 0; i <= n; i++) gsPut(b, 's', F, [i % n ? 0.16 : 0.26, H, 0.2], pc, -L / 2 + i * w, y0 + H / 2, 0.1, 'box');
  gsPut(b, 's', F, [L + 0.2, 0.1, 0.3], 0x8a8780, 0, y0 + 0.03, 0.15);
  for (let k = 1; k < b.fl; k++) q.push([b.x, b.y + k * fh - 0.02, b.z, 0, b.w + 0.14, 0.17, b.d + 0.14, trim, 'box', 0]);
  const hood = rnd() < 0.4;
  for (const s of ['s', 'n', 'e', 'w']) { const f = gsFace(b, s), m = Math.max(1, Math.round(f.L / 3)), bw = f.L / m; /* a sill under every window, hoods, air-con units: a restaurant has plenty */
    for (let k = s === 's' ? 1 : 0; k < b.fl; k++) for (let i = 0; i < m; i++) { const u = -f.L / 2 + (i + 0.5) * bw, y = b.y + k * fh; if (s === 's' && k === 1) continue; gsPut(b, s, f, [bw * 0.53, 0.075, 0.17], trim, u, y + 1.12, 0.085); if (hood) gsPut(b, s, f, [bw * 0.58, 0.08, 0.36], trim, u, y + 2.55, 0.18, 'box');
      if (s !== 's' && rnd() < 0.2) gsPut(b, s, f, [1, 1, 1], pick([0xd6d6d0, 0xc8c6bc, 0xbcb8ac]), u + rand(-0.15, 0.15) * bw, y + 0.62, 0, 'ac'); }
    if (s === 's') continue; const c = pick([0x9a9c98, 0x8c7c6a, 0xb8b6ae]), u = (rnd() < 0.5 ? -1 : 1) * (f.L / 2 - 0.13), h = b.h - 0.3; gsPut(b, s, f, [0.09, h, 0.09], c, u, b.y + 0.2 + h / 2, 0.075, 'pipe'); for (let y = 1.6; y < h; y += 2.4) gsPut(b, s, f, [0.14, 0.03, 0.13], 0x6a6a66, u, b.y + y, 0.065); }
  { const s = rnd() < 0.5 ? 'e' : 'w', f = gsFace(b, s), u = f.L / 2 - f.L / Math.max(1, Math.round(f.L / 3)); /* between two windows */ gsPut(b, s, f, [0.42, b.h - 1.6, 0.36], 0xa9adb0, s === 'e' ? u : -u, b.y + 2.2 + (b.h - 1.6) / 2, 0.2, 'box'); gsPut(b, s, f, [0.6, 0.5, 0.5], 0x8c9094, s === 'e' ? u : -u, b.y + 2.1, 0.25, 'box'); } /* the kitchen's extractor duct, up past the roof */
  return body;
}); }
/* the awning's hanging edge, scalloped in its stripes, and the arms that hold it out */
function ygAwningEdge(x, y, fz, sw, a) { if (SET.quality === 'low') return; const q = facadeQueue(), n = 16, w = sw / n, c = new THREE.Color(a).getHex(), z = fz + 1.15 + 1.1 * Math.cos(0.32), ye = y + 2.65 - 1.1 * Math.sin(0.32); for (let i = 0; i < n; i++) q.push([x - sw / 2 + (i + 0.5) * w, ye - 0.1, z, 0, w * 0.97, i % 2 ? 0.17 : 0.23, 0.02, i % 2 ? 0xf0eee8 : c, 'fine', 0]); for (const s of [-1, 0, 1]) q.push([x + s * (sw / 2 - 0.12), ye - 0.03, fz + 1.1, 0, 0.035, 0.035, 2.1, 0x9a9c9a, 'fine', 0]); }
/* ---------------- the terminal's glass wall (step 4) ----------------
   Seen from the road at 400 to 600 m, so its panes are big (10 x 5 m) and keep their depth out to a kilometre: a dark hall behind the
   glass, some of it lit, some blown out; in front of it the leaning steel masts that carry the roof. */
FACADE.ygterm = (() => { const win = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) win.push([k * 128 + 5, r * 64 + 5, 118, 54]); return { px: [1024, 256], win, frame: 3, depth: 1.4, glass: true, reveal: 0xaeb6ba, room: [8, 4, 22], tileM: [80, 20], tile: [80, 20], far: [900, 1500] }; })();
function ygTermMat() {
  if (!TX.ygterm) TX.ygterm = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#c2c9cc'; c.fillRect(0, 0, w, h);
    for (const [x, y, ww, hh] of FACADE.ygterm.win) { const r = rnd(), g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#7f9fb4'); g.addColorStop(1, '#42647c'); c.fillStyle = r < 0.12 ? '#000000' : g; c.fillRect(x, y, ww, hh); c.fillStyle = 'rgba(196,204,208,.9)'; if (r >= 0.12) { for (let q = 1; q < 4; q++) c.fillRect(x + Math.round(q * ww / 4) - 1, y, 2, hh); c.fillRect(x, y + (hh >> 1), ww, 2); } }
    const g = c.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, 'rgba(8,14,20,.55)'); g.addColorStop(1, 'rgba(8,14,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 70); /* the roof's shade */ });
  const m = mat('ygterm', { map: 'ygterm', color: 0xffffff, rough: 0.3, metal: 0.2 }); if (!m.userData.facade) { m.userData.facade = { kind: 'ygterm', spec: FACADE.ygterm, mask: facadeMask('ygterm') }; facadeDepth(m); } return m;
}
/* a glass box w x h x d with whole panes on every side: rows of them up, from tile column `off` */
function ygTermGeo(w, h, d, rows, off) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const f = i >> 2, L = f < 2 ? d : w; if (f === 2 || f === 3) uv.setXY(i, 0, 0); else uv.setXY(i, (off + uv.getX(i) * Math.max(1, Math.round(L / 10))) / 8 + (f % 2) * 0.375, 1 - (1 - uv.getY(i)) * rows / 4); } return g; }
/* masts and sills on the outer face of one stretch of glass, in its own group: along z at x = fx (side: which way is out) */
function ygTermFrame(grp, fx, side, len, h, rows, m) { const n = Math.max(1, Math.round(len / 10)), add = (g, x, y, z, rz = 0) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.rotation.z = rz; me.castShadow = true; grp.add(me); };
  for (let k = 0; k < n; k++) add(boxGeo(0.7, h + 0.6, 0.9), fx + side * 2.6, h / 2, -len / 2 + (k + 0.5) * len / n, -side * 0.16); for (let r = 1; r < rows; r++) add(boxGeo(0.7, 0.35, len), fx + side * 0.3, r * h / rows, 0); add(boxGeo(1.2, 1, len), fx + side * 0.5, 0.5, 0); }
