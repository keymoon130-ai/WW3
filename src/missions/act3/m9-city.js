/* ================= 영종국제도시 and the airport's paving (2026-12-24, rebuilt after the user's photograph) =================
   The photograph: one dead-straight boulevard running out to the strait between two belts of trees, apartment estates laid out in
   blocks on both sides of it, each estate in its own colours with its own lawns, paths and playground, the shops gathered at the
   crossings. The gunship flies along the boulevard's right-hand side and looks out over the left one.
     boulevard x YT.x (30 m of road, trees out to 38 m) | crossings at YT.cross | estates of 150 x 150 m at YT.cols x YT.rows
     right of it, under the helicopter: the shopping street, the school, the park (nothing over 25 m) */
const YT = { x: -812, z0: -1290, z1: -2085, cross: [-1392, -1564, -1736, -1908], rows: [-1478, -1650, -1822, -1994], left: [-930, -1102, -1274], right: [-548, -376], east: [340, 512, 684], S: 150, sam: [] };
/* wall look (YGA), gable colour, roof colour, floors; one per estate */
const YT_LOOK = [[0, 0x5c6b7c, 0xdfe3e6, 'V'], [3, 0x9a7a5e, 0xe8e4da, 'V'], [2, 0x3f5c70, 0xc9ced2, 'L'], [1, 0x86705c, 0xe6ddcc, 'V'], [4, 0x39485c, 0xb9bec4, 'L'], [3, 0x55706a, 0xe9ece6, 'V']];
const YT_SHOPS = ['영종 약국', '하늘도시 내과', '바른 치과', '운서 부동산', '편의점 24', '하늘 치킨', '카페 바다', '영종 마트', '태권도', '피아노 학원', '수학 전문', '영어 학원', '세탁소', '꽃집', '분식나라', '안경원', '미용실', '헬스 PT', '정형외과', '한의원', '스터디카페', '노래연습장', '돼지갈비', '해물칼국수', '문구점', '빵굽는집', '소아과', '동물병원', 'PC방', '당구장', '횟집', '국밥'];

function ytTex() {
  if (TX.ytroad) return; const px = (t, a = 16) => { t.anisotropy = a; return t; };
  /* the boulevard: 30 m across, 20 m along; four lanes each way */
  TX.ytroad = px(canvasTex(1024, 1024, (c, w, h) => { noiseFill(c, w, h, '#6b6c6d', 0.07, 26000, 2); const m = w / 30;
    for (let i = 0; i < 8; i++) { const x = (i < 4 ? 1.8 + i * 3.35 : 16.5 + (i - 4) * 3.35) * m; for (const q of [0.75, 2.45]) { const g = c.createLinearGradient(x + (q - 0.45) * m, 0, x + (q + 0.45) * m, 0); g.addColorStop(0, 'rgba(20,20,22,0)'); g.addColorStop(0.5, 'rgba(20,20,22,.2)'); g.addColorStop(1, 'rgba(20,20,22,0)'); c.fillStyle = g; c.fillRect(x + (q - 0.45) * m, 0, 0.9 * m, h); } }
    c.fillStyle = 'rgba(40,40,42,.3)'; c.fillRect(6.2 * m, 300, 2.6 * m, 210); c.fillRect(20.4 * m, 690, 1.8 * m, 260); /* patches */
    c.fillStyle = '#d8d6ce'; for (const s of [-1, 1]) for (let i = 1; i < 4; i++) for (const y of [0, h / 2]) c.fillRect((15 + s * (0.55 + i * 3.35)) * m - 3, y + 60, 6, h * 0.24);
    for (const x of [1.2, 28.8]) c.fillRect(x * m - 3, 0, 6, h); c.fillStyle = '#2f62b4'; for (const x of [4.95, 25.05]) c.fillRect(x * m - 11, 0, 5, h); /* the bus lane */
    c.fillStyle = '#d9a322'; for (const x of [14.75, 15.25]) c.fillRect(x * m - 3, 0, 6, h); c.fillStyle = '#8f8d88'; for (const x of [0, w - 0.4 * m]) c.fillRect(x, 0, 0.4 * m, h); }));
  /* a side street: 14 m across, 20 m along */
  TX.ytside = px(canvasTex(512, 512, (c, w, h) => { noiseFill(c, w, h, '#6e6f70', 0.07, 9000, 2); const m = w / 14; c.fillStyle = '#d9a322'; c.fillRect(w / 2 - 3, 0, 6, h); c.fillStyle = '#d8d6ce'; for (const x of [0.7, 13.3]) c.fillRect(x * m - 2, 0, 4, h); for (const x of [3.7, 10.3]) c.fillRect(x * m - 2, 30, 4, h * 0.4); c.fillStyle = '#918f8a'; for (const x of [0, w - 0.4 * m]) c.fillRect(x, 0, 0.4 * m, h); }), 8);
  TX.ytside0 = px(canvasTex(512, 512, (c, w, h) => { noiseFill(c, w, h, '#6b6c6d', 0.07, 9000, 2); }), 8);
  /* block paving for the pavements */
  TX.ytpave = px(canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8d8981'; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = -1; x < 16; x++) { const v = randi(-14, 12), r = y % 8 === 0 ? 14 : 0; c.fillStyle = `rgb(${146 + v + r},${140 + v},${130 + v - r})`; c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } }), 8);
  /* shop buildings: one floor by 12 m, a ribbon of windows between tiled bands; and the shop fronts on the ground */
  TX.ytshop = canvasTex(1024, 307, (c, w, h) => { noiseFill(c, w, h, '#c9c5bc', 0.04, 5000, 2); c.strokeStyle = 'rgba(80,76,70,.28)'; for (let x = 0; x < w; x += 51.2) c.strokeRect(x, -2, 51.2, h + 4); c.fillStyle = 'rgba(60,56,50,.35)'; c.fillRect(0, h - 6, w, 6);
    for (const [x, y, ww, hh] of FACADE.ytshop.win) { c.fillStyle = `rgb(${randi(50, 80)},${randi(72, 98)},${randi(92, 116)})`; c.fillRect(x, y, ww, hh); c.fillStyle = '#d4d8da'; for (const q of [0, 0.333, 0.667, 1]) c.fillRect(Math.round(x + clamp(q * ww - 3, 0, ww - 6)), y, 6, hh); c.fillRect(x, y, ww, 5); c.fillRect(x, y + hh - 5, ww, 5); c.fillRect(x, y + hh * 0.72, ww, 4); } });
  TX.ytfront = canvasTex(1024, 341, (c, w, h) => { c.fillStyle = '#75716a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 256; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a363e'); g.addColorStop(1, '#4c5c66'); c.fillStyle = g; c.fillRect(x + 12, 60, 232, h - 72); if (i === 2) { for (let y = 60; y < h - 12; y += 9) { c.fillStyle = '#9b9ea0'; c.fillRect(x + 12, y, 232, 7); } continue; } c.fillStyle = 'rgba(255,224,170,.22)'; c.fillRect(x + 30, 100, randi(60, 150), 120); c.fillStyle = '#c3c7c9'; for (const q of [12, 88, 164, 239]) c.fillRect(x + q, 60, 5, h - 72); c.fillRect(x + 12, 60, 232, 5); } c.fillStyle = '#b9b4a9'; c.fillRect(0, 0, w, 14); });
  /* 32 shop signs in one sheet: 4 across, 8 down */
  TX.ytsign = canvasTex(1024, 1024, (c, w, h) => { YT_SHOPS.forEach((n, i) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 128, bg = YG_SIGNC[(i * 5 + Math.floor(i / 4)) % YG_SIGNC.length], inv = i % 3 === 1; c.fillStyle = inv ? '#eeece6' : bg; c.fillRect(x, y, 256, 128); c.fillStyle = inv ? bg : '#ffffff'; c.font = signFont(60, n.length); c.textAlign = 'center'; c.textBaseline = 'middle'; const k = Math.min(1, 226 / c.measureText(n).width); c.save(); c.translate(x + 128, y + 66); c.scale(k, 1.25); c.fillText(n, 0, 0); c.restore(); }); });
  /* the lettering on the gable walls: the 32 block numbers over the 8 estates' names */
  TX.ytnum = canvasTex(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f4f3ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = signFont(56, 0); for (let i = 0; i < 32; i++) c.fillText(101 + i, (i % 8) * 128 + 64, Math.floor(i / 8) * 64 + 35); c.font = signFont(58, 0); YG_BRANDS.forEach((n, i) => c.fillText(n, (i % 4) * 256 + 128, 256 + Math.floor(i / 4) * 128 + 66)); });
  for (const k of ['A', 'B']) TX['ytlot' + k] = px(canvasTex(1536, 1536, (c, w) => ytLotDraw(c, w, k)), 8);
}
FACADE.ytshop = { px: [1024, 307], win: [[28, 52, 296, 176], [364, 52, 296, 176], [700, 52, 296, 176]], frame: 3, depth: 0.28, reveal: 0xa9a59c, room: [3, 1, 6], tileM: [12, 3.6], tile: [12, 3.6] };

/* ---------------- the estates ----------------
   towers of a lot: [u, v, turn, kind, floors over the estate's own]; u towards the boulevard, v along it.
   S a slab 38 long, V two slabs opened to the south, L a slab with a short wing */
const YT_LOT = {
  A: [[45, 44, 0, 'S', 0], [45, -1, 0, 'S', 0], [45, -46, 0, 'S', 0], [-6, 24, 0, 'V', 6], [-6, -26, 0, 'V', 7], [-55, 42, Math.PI / 2, 'S', 9], [-55, -4, Math.PI / 2, 'S', 7], [-46, -58, 0, 'S', 8]],
  B: [[46, 46, 0.6, 'S', 0], [46, -2, 0.6, 'V', 3], [44, -50, 0.6, 'S', 1], [-2, 50, 0.6, 'L', 2], [-2, -50, 0.6, 'S', 4], [-48, 46, 0.6, 'S', 2], [-50, -2, 0.6, 'V', 5], [-48, -50, 0.6, 'S', 1]] };
/* the ground of a lot from above: lawns, the ring road with parked cars, paths, a playground, a court, a pond. u right, v down */
function ytLotDraw(c, w, k) {
  const m = w / YT.S, X = (u) => (u + YT.S / 2) * m, R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(X(x), X(y), ww * m, hh * m); };
  noiseFill(c, w, w, '#5c6a3a', 0.09, 60000, 4); for (let i = 0; i < 260; i++) { c.fillStyle = pick(['rgba(122,116,70,.16)', 'rgba(46,62,30,.2)', 'rgba(96,110,52,.2)']); c.beginPath(); c.ellipse(rand(0, w), rand(0, w), rand(10, 60), rand(8, 34), rand(0, 3), 0, TAU); c.fill(); }
  const road = '#77787a', path = '#b3a994'; c.fillStyle = '#a39f95'; c.fillRect(0, 0, w, 2.4 * m); c.fillRect(0, w - 2.4 * m, w, 2.4 * m); c.fillRect(0, 0, 2.4 * m, w); c.fillRect(w - 2.4 * m, 0, 2.4 * m, w);
  /* the garden in the middle: winding paths */
  c.strokeStyle = path; c.lineCap = 'round'; c.lineWidth = 2.6 * m; const wind = (P) => { c.beginPath(); c.moveTo(X(P[0]), X(P[1])); for (let i = 2; i < P.length; i += 4) c.quadraticCurveTo(X(P[i]), X(P[i + 1]), X(P[i + 2]), X(P[i + 3])); c.stroke(); };
  const T = YT_LOT[k]; wind([20, 70, 28, 30, 16, 2, 8, -30, 20, -70]); wind([-72, 14, -30, 26, -4, 2, 30, -20, 72, -22]); wind([-34, 66, -26, 20, -36, -20, -30, -50, -20, -72]);
  /* the ring road and the bays along it, each with or without a car in it */
  const L = k === 'A' ? 69 : 66; c.strokeStyle = road; c.lineWidth = 5.5 * m; c.strokeRect(X(-L), X(k === 'A' ? -57 : -L), 2 * L * m, (k === 'A' ? 114 : 2 * L) * m); if (k === 'A') { R(19, -57, 5.5, 114, road); }
  const cars = ['#e6e6e4', '#2b2c30', '#8d9196', '#f2f2f0', '#5b1f1f', '#28344e', '#b9bcbe'], bays = (u, v, n, vert) => { for (let i = 0; i < n; i++) { const a = vert ? u : u + i * 2.6, b = vert ? v + i * 2.6 : v, bw = vert ? 5 : 2.6, bh = vert ? 2.6 : 5; R(a, b, bw, bh, '#6b6c6e'); c.strokeStyle = '#d5d3cc'; c.lineWidth = 0.14 * m; c.strokeRect(X(a), X(b), bw * m, bh * m); if (rnd() < 0.62) { R(a + 0.45, b + 0.4, bw - 0.9, bh - 0.8, pick(cars)); vert ? R(a + 1.5, b + 0.6, 0.8, bh - 1.2, '#1c232a') : R(a + 0.6, b + 1.5, bw - 1.2, 0.8, '#1c232a'); } } };
  bays(-66, -24, 12, true); bays(-66, 22, 10, true); if (k === 'A') { bays(24.6, 12, 7, true); bays(24.6, -34, 7, true); bays(-40, 51, 9, false); } else { bays(61 - 5, 18, 8, true); bays(-22, -63, 14, false); bays(-24, 58, 12, false); }
  /* a pale apron round every tower */
  for (const [u, v, r, kind] of T) { c.save(); c.translate(X(u), X(v)); c.rotate(-r); c.fillStyle = '#aaa69b'; if (kind === 'V') for (const s of [-1, 1]) { c.save(); c.rotate(-s * 0.5); c.fillRect(s > 0 ? -5 * m : -25 * m, -9 * m, 30 * m, 18 * m); c.restore(); } else c.fillRect(-21 * m, -9.5 * m, 42 * m, 19 * m); c.restore(); }
  /* the playground, the court, the pond */
  const [pu, pv] = k === 'A' ? [-30, 2] : [0, 2]; for (const [a, b, r, col] of [[0, 0, 9, '#c7703c'], [-5, 5, 6, '#d8b24a'], [5, -4, 5, '#4f86a8'], [1, 1, 3, '#e6ddc8']]) { c.fillStyle = col; c.beginPath(); c.arc(X(pu + a), X(pv + b), r * m, 0, TAU); c.fill(); }
  if (k === 'B') { R(-30, -14, 15, 26, '#3f6f58'); c.strokeStyle = '#e8e6de'; c.lineWidth = 0.18 * m; c.strokeRect(X(-29), X(-13), 13 * m, 24 * m); c.beginPath(); c.moveTo(X(-29), X(-1)); c.lineTo(X(-16), X(-1)); c.stroke(); c.fillStyle = '#4d6a74'; c.beginPath(); c.ellipse(X(24), X(20), 9 * m, 5 * m, 0.5, 0, TAU); c.fill(); c.strokeStyle = '#b9b3a4'; c.lineWidth = 0.8 * m; c.stroke(); }
}
const ytPlain = (name, color, rough = 0.8, metal = 0) => mat(name, { color, rough, metal });
/* a flat piece of ground: w across, l along, turned r; uv in tiles of tu x tv metres (0: one picture over the whole of it) */
function ytFlat(x, z, w, l, m, lift, o = {}) {
  const g = new THREE.PlaneGeometry(w, l); g.rotateX(-Math.PI / 2); if (o.r) g.rotateY(o.r); const uv = g.attributes.uv; for (let i = 0; i < 4; i++) { let u = uv.getX(i), v = uv.getY(i); if (o.fx) u = 1 - u; if (o.fz) v = 1 - v; uv.setXY(i, o.cell ? o.cell[0] + u * o.cell[2] : o.tu ? u * w / o.tu : u, o.cell ? o.cell[1] + v * o.cell[3] : o.tv ? v * l / o.tv : v); }
  if (!m.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -lift * 24; m.polygonOffsetUnits = -lift * 40; } const e = new THREE.Mesh(g, m); e.position.set(x, (o.y ?? YG.land) + lift, z); e.receiveShadow = true; G.staticRoot.add(e); return e;
}
/* a lettered panel standing on a wall: one cell of a sheet */
function ytPlate(x, y, z, w, h, ry, m, cell) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, cell[0] + uv.getX(i) * cell[2], cell[1] + uv.getY(i) * cell[3]); const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.rotation.y = ry; G.staticRoot.add(e); }
/* one straight run of flats: walls, painted gables with the block's number and the estate's name, stair cores, roof */
function ytWing(x, z, w, h, r, K, no, brand, o = {}) {
  const [ti, gc, rc] = K, m = ygAptMat(ti), d = 14, y0 = YG.land, c = Math.cos(r), s = Math.sin(r), at = (a, b) => [x + a * c + b * s, z - a * s + b * c], N = { collide: false, rotY: r }, id = ygAptN++;
  ygAptUv(addBox(x, y0, z, w, h, d, m, { tile: 1, rotY: r, collide: false }).geometry, ti, w, h, id, false);
  if (Math.abs(Math.sin(2 * r)) < 0.05) { const a = Math.abs(c) > 0.5; addCollider(x - (a ? w : d) / 2, y0, z - (a ? d : w) / 2, x + (a ? w : d) / 2, y0 + h, z + (a ? d : w) / 2); } else { const n = Math.ceil(w / 8); for (let i = 0; i < n; i++) { const [a, b] = at(-w / 2 + (i + 0.5) * w / n, 0), q = 7.6; addCollider(a - q, y0, b - q, a + q, y0 + h, b + q); } } /* turned slabs: a chain of upright boxes, so a grenade is not stopped in the empty corners */
  const gm = ytPlain('ytg' + gc, gc, 0.75), rm = ytPlain('ytr' + rc, rc, 0.7), num = ytNumMat(), st = ytPlain('ytstone', 0x7d776d, 0.85);
  for (const q of [-1, 1]) { if (o.skip === q) continue; const [a, b] = at(q * (w / 2 + 0.08), 0); addBox(a, y0, b, 0.16, h + 0.8, d + 0.1, gm, N); const [e, f] = at(q * (w / 2 + 0.2), 0), ry = r + q * Math.PI / 2, n = no % 32, bi = brand % 8; ytPlate(e, y0 + h - 5, f, 8, 4, ry, num, [(n % 8) / 8, 1 - (Math.floor(n / 8) + 1) / 8, 1 / 8, 1 / 8]); ytPlate(e, y0 + h - 10.5, f, 11, 5.5, ry, num, [(bi % 4) / 4, 0.25 - Math.floor(bi / 4) * 0.25, 0.25, 0.25]); }
  addBox(x, y0, z, w + 0.4, 3.1, d + 0.4, st, Object.assign({}, N)); /* the open ground floor's stone */
  for (const q of w > 30 ? [-0.27, 0.27] : [0]) { const [a, b] = at(q * w, -d / 2 - 0.9); addBox(a, y0, b, 5.4, h + 3.4, 2.4, rm, N); addBox(...((t) => [t[0], y0 + 3, t[1]])(at(q * w, -d / 2 - 2.12)), 1.5, h - 3, 0.1, ytPlain('ytcore', 0x33424e, 0.25, 0.3), N); const [e, f] = at(q * w, -1.5); addBox(e, y0 + h, f, 6.4, 3.4, 6, rm, o.flat ? { rotY: r } : N); }
  addBox(x, y0 + h, z, w + 0.5, 0.35, d + 0.5, rm, N); if (o.flat) return;
  for (const q of [-1, 1]) { addBox(...((t) => [t[0], y0 + h, t[1]])(at(0, q * d / 2)), w, 1.2, 0.3, rm, N); addBox(...((t) => [t[0], y0 + h, t[1]])(at(q * w / 2, 0)), 0.3, 1.2, d, rm, N); }
  if (no % 3 === 0) { const [a, b] = at(0, d / 2 - 0.4); addBox(a, y0 + h + 3.6, b, w * 0.9, 0.5, 2.6, gm, N); for (const q of [-0.4, -0.13, 0.13, 0.4]) addBox(...((t) => [t[0], y0 + h, t[1]])(at(q * w, d / 2 - 0.4)), 0.4, 3.6, 0.4, gm, N); } /* a pergola along the edge of the roof */
}
function ytNumMat() { return MATS.ytnum ||= new THREE.MeshStandardMaterial({ map: TX.ytnum, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }); }
/* one estate. mx, mz mirror the plan; sams: which front slabs carry missiles */
function ytEstate(cx, cz, k, i, o = {}) {
  const mx = o.mx ?? 1, mz = o.mz ?? 1, K = YT_LOOK[i % YT_LOOK.length], base = o.fl ?? 19 + (i * 5) % 4; ytFlat(cx, cz, YT.S, YT.S, mat('ytlot' + k, { map: 'ytlot' + k, rough: 0.95 }), 0.03, { fx: mx < 0, fz: mz > 0 });
  YT_LOT[k].forEach(([u, v, r, kind, up], n) => { const x = cx + mx * u, z = cz + mz * v, sam = o.sams && o.sams.includes(n), fl = Math.max(9, base + up + randi(-1, 2)), h = (sam ? 15 + (n * 2 + i) % 3 : fl) * YGA_FH, rr = r * mx * mz, no = i * 8 + n;
    if (kind === 'V') for (const s of [-1, 1]) { const a = rr + s * 0.5 * (mz > 0 ? 1 : -1), c = Math.cos(a), q = Math.sin(a); ytWing(x + s * 11 * c, z - s * 11 * q, 26, h - (s > 0 ? 3 * YGA_FH : 0), a, K, no, i, { skip: -s }); }
    else if (kind === 'L') { ytWing(x, z, 38, h, rr, K, no, i); const c = Math.cos(rr), q = Math.sin(rr); ytWing(x + 12 * c + 15 * q, z - 12 * q + 15 * c, 18, h - 4 * YGA_FH, rr + Math.PI / 2, K, no, i); }
    else ytWing(x, z, 38, h, rr, K, no, i, { flat: sam });
    if (sam) YT.sam.push([x + mx * 5, z, 38, 14, h, x]);
    if (o.fire && n === o.fire) { addEmitter(v3(x, YG.land + h * 0.6, z + mz * 8), 'fire', 2.2, 14); addEmitter(v3(x, YG.land + h + 3, z), 'smoke', 4, 2); } });
  if (o.trees === 0) return; const T = YT_LOT[k], free = (u, v) => !T.some(([a, b, r, kind]) => Math.hypot(u - a, v - b) < (kind === 'S' ? 22 : 26) && Math.abs((u - a) * Math.sin(r) + (v - b) * Math.cos(r)) < 13);
  for (let n = 0; n < (o.trees ?? 60); n++) { const edge = n % 2, u = edge ? pick([-1, 1]) * rand(71, 74) : rand(-60, 60), v = edge ? rand(-73, 73) : rand(-54, 54); if (edge || free(u, v)) ytTree(edge && n % 4 === 1 ? cx + v : cx + mx * u, edge && n % 4 === 1 ? cz + u : cz + mz * v, rand(0.75, 1.15)); }
}
/* ---------------- trees: one shape, thousands of them, drawn by the cell ---------------- */
function ytTree(x, z, s = 1) { (G.ytTrees ||= []).push([x, z, s]); }
function ytTreesDone() {
  const L = G.ytTrees; G.ytTrees = null; if (!L) return;
  const P = [], N = [], C = [], put = (g, dx, dy, dz, sx, sy, sz, col, round) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), e = p.getZ(i), j = round ? 1 + 0.16 * Math.sin(a * 7 + dx * 3) * Math.cos(e * 9 + b * 5 + dy) : 1; P.push(dx + a * sx * j, dy + b * sy * j, dz + e * sz * j); const l = Math.hypot(a, b, e) || 1; N.push(a / l, round ? b / l : 0, e / l); const t = round ? 0.62 + 0.38 * clamp(0.5 + b * 0.6, 0, 1) : 1; C.push(col[0] * t, col[1] * t, col[2] * t); } };
  put(new THREE.CylinderGeometry(0.13, 0.2, 3, 5, 1, true), 0, 1.5, 0, 1, 1, 1, [0.3, 0.22, 0.16], false); const gr = [0.2, 0.27, 0.12]; put(new THREE.IcosahedronGeometry(1, 1), 0, 4.3, 0, 2.3, 1.9, 2.3, gr, true); put(new THREE.IcosahedronGeometry(1, 0), 1.3, 3.5, 0.7, 1.6, 1.2, 1.5, gr, true); put(new THREE.IcosahedronGeometry(1, 0), -1.1, 3.7, -0.9, 1.6, 1.3, 1.6, gr, true);
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), 3)); const m = MATS.yttree ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), cells = new Map(), d = new THREE.Object3D(), col = new THREE.Color();
  for (const t of L) { const k = Math.floor(t[0] / 230) + ',' + Math.floor(t[1] / 230); (cells.get(k) || cells.set(k, []).get(k)).push(t); }
  for (const A of cells.values()) { const im = new THREE.InstancedMesh(g, m, A.length); A.forEach(([x, z, s], i) => { d.position.set(x, G.groundAt(x, z) - 0.05, z); d.rotation.set(0, rand(0, TAU), 0); d.scale.set(s, s * rand(0.85, 1.25), s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); rnd() < 0.2 ? col.setRGB(1.75, 1.15, 0.95) : col.setRGB(rand(0.85, 1.2), rand(0.85, 1.15), rand(0.8, 1.1)); im.setColorAt(i, col); }); im.receiveShadow = true; im.computeBoundingSphere(); G.world.add(im); }
}
/* some of the boulevard's trees are alight, some are already black poles; the ones nearest our line, where they are seen */
function ytBurnTrees() {
  const L = G.ytTrees, ch = MT.trunk(), bk = ytPlain('ytchar', 0x17130f, 1); let n = 0;
  for (let z = -1420; z > -1960; z -= rand(34, 58)) { const s = rnd() < 0.7 ? -1 : 1, x0 = YT.x + s * rand(22, 34); let bi = -1, bd = 90; L.forEach((t, i) => { const d = Math.hypot(t[0] - x0, t[1] - z); if (d < bd) { bd = d; bi = i; } }); if (bi < 0) continue; const [x, tz, q] = L[bi]; L.splice(bi, 1);
    const y = G.groundAt(x, tz); addMesh(new THREE.CylinderGeometry(0.1 * q, 0.24 * q, 4.6 * q, 6), bk, x, y + 2.3 * q, tz); for (let i = 0; i < 6; i++) addMesh(new THREE.CylinderGeometry(0.03, 0.08 * q, 2.4 * q, 5), bk, x + Math.sin(i * 1.05) * 0.7 * q, y + (2.6 + i * 0.35) * q, tz + Math.cos(i * 1.05) * 0.7 * q, { rot: [Math.cos(i * 1.05) * 0.8, 0, -Math.sin(i * 1.05) * 0.8] });
    if (n++ % 4 !== 3) { addEmitter(v3(x, y + 3.6 * q, tz), 'fire', 1.7, 14); if (n % 2) addEmitter(v3(x, y + 6 * q, tz), 'smoke', 2.6, 2.2); if (n % 3 === 1) ygSmoke(x, y + 5 * q, tz, { w: 7, h: 95, flames: 2, n: 8 }); } } void ch;
}
/* ---------------- shops ---------------- */
function ytShopMat() { const m = mat('ytshop', { map: 'ytshop', rough: 0.6 }); if (!m.userData.facade) { m.userData.facade = { kind: 'ytshop', spec: FACADE.ytshop, mask: facadeMask('ytshop') }; facadeDepth(m); } return m; }
/* a neighbourhood shop building: w along its front, d deep, fl floors over the shops; face: the way the front looks, 'x' or 'z' with a sign */
function ytShops(x, z, w, d, fl, ax, dir) {
  const y = YG.land, H = 4 + fl * 3.6, bw = ax === 'x' ? d : w, bd = ax === 'x' ? w : d, sm = MATS.ytsign ||= new THREE.MeshStandardMaterial({ map: TX.ytsign, emissive: 0xffffff, emissiveMap: TX.ytsign, emissiveIntensity: 0.22, roughness: 0.6 }), dk = ytPlain('ytstone', 0x7d776d, 0.85), rf = MT.concreteD(), N = { collide: false };
  const uv = (e, tw, th, h) => { const q = e.geometry.attributes.uv, sp = [bd, bd, 0, 0, bw, bw]; for (let f = 0; f < 6; f++) { let U = 1e-6, V = 1e-6; for (let i = f * 4; i < f * 4 + 4; i++) { U = Math.max(U, q.getX(i)); V = Math.max(V, q.getY(i)); } for (let i = f * 4; i < f * 4 + 4; i++) f === 2 || f === 3 ? q.setXY(i, 0.005, 0.02) : q.setXY(i, q.getX(i) / U * Math.max(1, Math.round(sp[f] / tw)), q.getY(i) / V * h / th); } };
  uv(addBox(x, y, z, bw, 4, bd, mat('ytfront', { map: 'ytfront', rough: 0.4, metal: 0.1 }), { tile: 1, collide: false }), 12, 4, 4); uv(addBox(x, y + 4, z, bw, fl * 3.6, bd, ytShopMat(), { tile: 1, collide: false }), 12, 3.6, fl * 3.6); addCollider(x - bw / 2, y, z - bd / 2, x + bw / 2, y + H, z + bd / 2);
  addBox(x, y + 3.9, z, bw + 0.9, 0.25, bd + 0.9, dk, N); addBox(x, y + H, z, bw + 0.3, 0.3, bd + 0.3, rf, N); for (const s of [-1, 1]) { addBox(x + s * bw / 2, y + H, z, 0.3, 1.1, bd, dk, N); addBox(x, y + H, z + s * bd / 2, bw, 1.1, 0.3, dk, N); }
  addBox(x + bw * 0.22, y + H, z - bd * 0.2, 4.5, 3, 4.5, dk, N); for (let i = 0; i < 4; i++) addBox(x - bw * 0.25 + (ax === 'x' ? 0 : i * 1.7), y + H + 0.3, z + bd * 0.1 + (ax === 'x' ? i * 1.7 : 0), 1.1, 1.3, 1.1, MT.metal(), N); addMesh(new THREE.CylinderGeometry(1.1, 1.1, 2, 12), ytPlain('yttank', 0xd9c23a, 0.6), x + bw * 0.22, y + H + 4, z - bd * 0.2);
  const ry = ax === 'x' ? dir * Math.PI / 2 : dir > 0 ? 0 : Math.PI, off = (ax === 'x' ? bw : bd) / 2 + 0.12, n = Math.max(2, Math.round(w / 7)); let q = randi(0, 31);
  for (let f = 0; f <= fl; f++) for (let i = 0; i < n; i++) { if (f && rnd() < 0.3) continue; q = (q + 5) % 32; const a = -w / 2 + (i + 0.5) * w / n, sw = Math.min(f ? 4.6 : 6, w / n - 0.5); ytPlate(ax === 'x' ? x + dir * (off + (f ? 0 : 0.4)) : x + a, y + (f ? 4 + (f - 1) * 3.6 + 3.2 : 3.45), ax === 'x' ? z + a : z + dir * (off + (f ? 0 : 0.4)), sw, f ? 1 : 1.15, ry, sm, [(q % 4) / 4 + 0.004, 1 - (Math.floor(q / 4) + 1) / 8 + 0.02, 0.242, 0.085]); }
}
/* the four blocks under the helicopter, right of the boulevard: shops, the school, shops, the park */
function ytRight() {
  const L = YG.land, x0 = -774, x1 = -640, xc = (x0 + x1) / 2, W = x1 - x0, pv = mat('ytpave', { map: 'ytpave', rough: 0.9 }), lot = mat('ytbay', { map: 'ytside0', color: 0xffffff, rough: 0.9 });
  YT.rows.forEach((zc, r) => { if (r === 1) { /* the school: three wings round a yard, its dirt field with a track */
      ytFlat(xc, zc, W, 150, mat('ytfield', { map: 'dirt', color: 0xffffff, rough: 1 }), 0.05, { tu: 9, tv: 9 }); for (const [x, z, w, d] of [[xc + 20, zc - 58, 76, 14], [x1 - 12, zc - 18, 14, 66]]) ytShops(x, z, w > d ? w : d, 14, 3, w > d ? 'z' : 'x', w > d ? 1 : -1);
      const tr = ytPlain('yttrack', 0xa4553a, 0.95); { const g = new THREE.RingGeometry(27, 33, 48); g.rotateX(-Math.PI / 2); g.scale(1, 1, 1.45); const e = new THREE.Mesh(g, tr); e.position.set(xc - 18, L + 0.05, zc + 10); e.receiveShadow = true; G.staticRoot.add(e); } for (const s of [-1, 1]) { addBox(xc - 18, L, zc + 10 + s * 32, 7, 2.4, 0.12, MT.metal(), { collide: false }); } for (let z = zc - 70; z < zc + 72; z += 7) { ytTree(x0 + 3, z, 0.9); ytTree(x1 - 3, z, 0.9); } return; }
    if (r === 3) { ytFlat(xc, zc, W, 150, mat('ytlotB', { map: 'ytlotB', rough: 0.95 }), 0.03); const g = new THREE.CircleGeometry(27, 36); g.rotateX(-Math.PI / 2); const e = new THREE.Mesh(g, mat('ygpond', { color: 0x58707a, rough: 0.15, metal: 0.3 })); e.position.set(xc, L + 0.06, zc); G.staticRoot.add(e); for (let i = 0; i < 210; i++) { const x = rand(x0 + 3, x1 - 3), z = rand(zc - 72, zc + 72); if (Math.hypot(x - xc, z - zc) > 33) ytTree(x, z, rand(0.8, 1.3)); } return; }
    ytFlat(xc, zc, W, 150, pv, 0.03, { tu: 4, tv: 4 }); ytFlat(xc - 6, zc, 64, 112, lot, 0.05, { tu: 8, tv: 8 }); const w = ytPlain('ytline', 0xd8d6ce, 0.8); for (const c of [-30, -8, 14]) for (let i = 0; i < 26; i++) addBox(xc + c, L + 0.06, zc - 34 + i * 2.7, 5, 0.03, 0.16, w, { collide: false, cast: false }); for (let i = 0; i < 26; i++) carProp(xc + pick([-30, -8, 14]), zc - 34 + Math.floor(rand(0, 25)) * 2.7 + 1.35, pick([-1, 1]) * Math.PI / 2 + rand(-0.05, 0.05), pick([0xe8e8e8, 0x2a2a2e, 0x8a8e94, 0x28344e, 0xf2f2f2]), rnd() < 0.2, rnd() < 0.08);
    for (let i = 0; i < 4; i++) { ytShops(x0 + 9.5, zc - 56 + i * 37, 34, 15, 2 + (i * 3 + r) % 4, 'x', -1); ytShops(x1 - 9.5, zc - 56 + i * 37, 34, 15, 3 + (i + r) % 3, 'x', 1); } for (const s of [-1, 1]) ytShops(xc, zc + s * 66, 60, 13, 3 + (r + (s > 0 ? 1 : 0)) % 3, 'z', s); });
}
/* ---------------- streets ---------------- */
function ytStreets() {
  const L = YG.land, big = mat('ytroad', { map: 'ytroad', rough: 0.88 }), side = mat('ytside', { map: 'ytside', rough: 0.88 }), pv = mat('ytpave', { map: 'ytpave', rough: 0.9 }), belt = mat('ytbelt', { map: 'ytlotA', color: 0x7f8a62, rough: 1 }), w = ytPlain('ytline', 0xd8d6ce, 0.8), plain = mat('ytcross', { map: 'ytside0', color: 0xffffff, rough: 0.9 }), pole = ytPlain('ytpole', 0x59606a, 0.5, 0.4), N = { collide: false, cast: false }, X = YT.x;
  const len = YT.z0 - YT.z1, zc = (YT.z0 + YT.z1) / 2; ytFlat(X, zc, 30, len, big, 0.1, { tv: 20 }); for (const s of [-1, 1]) { ytFlat(X + s * 28.5, zc, 19, len, mat('ytgrass', { map: 'grass', color: 0xb2ba86, rough: 1 }), 0.05, { tu: 7, tv: 7 }); ytFlat(X + s * 17, zc, 4, len, pv, 0.09, { tu: 4, tv: 4 }); ytFlat(X + s * 27, zc, 2.4, len, pv, 0.08, { tu: 4, tv: 4 }); addBox(X + s * 15.1, L, zc, 0.3, 0.24, len, MT.concrete(), { collide: false, cast: false, tile: 3 }); } void belt;
  for (const z of [...YT.cross, YT.z1]) { const end = z === YT.z1, x0 = -1335, x1 = -300, ww = end ? 18 : 14; for (const [a, b] of [[x0, X - 15], [X + 15, x1]]) { ytFlat((a + b) / 2, z, ww, b - a, side, 0.12, { r: Math.PI / 2, tv: 20 }); for (const s of [-1, 1]) ytFlat((a + b) / 2, z + s * (ww / 2 + 1.9), 3.8, b - a, pv, 0.1, { r: Math.PI / 2, tu: 4, tv: 4 }); }
    ytFlat(X, z, 30, ww + 14, plain, 0.12, { tu: 8, tv: 8 }); /* the crossing: zebra stripes on all four arms, stop lines, signals on their arms */
    for (const s of [-1, 1]) { if (end && s < 0) continue; for (let i = 0; i < 29; i++) addBox(X - 14 + i, L + 0.12, z + s * (ww / 2 + 4), 0.5, 0.02, 4, w, N); addBox(X + s * 7.5, L + 0.1, z + s * (ww / 2 + 8.6), 14, 0.03, 0.5, w, N); }
    for (const s of [-1, 1]) { for (let i = 0; i < 13; i++) addBox(X + s * 18.5, L + 0.13, z - 6 + i, 4, 0.02, 0.5, w, N); if (end) continue; const px = X + s * 16.2, pz = z - s * (ww / 2 + 2); addBox(px, L, pz, 0.26, 6.6, 0.26, pole, { collide: false }); addBox(px - s * 5, L + 6.3, pz, 10.4, 0.2, 0.2, pole, { collide: false }); for (const q of [4, 8.6]) addBox(px - s * q, L + 5.8, pz, 1.7, 0.6, 0.4, ytPlain('ytsig', 0x1c2024, 0.5), { collide: false }); } }
  /* lamps, and the belts of trees either side */
  for (let z = YT.z0 - 16; z > YT.z1 + 10; z -= 32) { if (YT.cross.some((c) => Math.abs(c - z) < 13)) continue; for (const s of [-1, 1]) { addBox(X + s * 15.9, L, z, 0.2, 9, 0.2, pole, { collide: false }); addBox(X + s * 14.2, L + 8.9, z, 3.6, 0.14, 0.2, pole, { collide: false }); addBox(X + s * 12.8, L + 8.75, z, 1, 0.14, 0.4, ytPlain('ytlamp', 0xe6e2d4, 0.4), { collide: false }); } }
  for (let z = YT.z0 - 4; z > YT.z1 + 12; z -= 5.2) { if (YT.cross.some((c) => Math.abs(c - z) < 12)) continue; for (const s of [-1, 1]) for (const q of [21.5, 24, 30.5, 34.5]) if (rnd() < 0.9) ytTree(X + s * (q + rand(-0.8, 0.8)), z + rand(-1.6, 1.6), rand(0.85, 1.3)); }
  for (const c of YT.cross) for (let x = -1330; x < -310; x += 11) if (Math.abs(x - X) > 40) for (const s of [-1, 1]) ytTree(x, c + s * 9.6, rand(0.65, 0.85));
  /* the ramp up to 영종대교 at the far end */
  { const x = YG.yjx, za = -1830, zb = -2050, ya = L - 0.6, yb = 28.4, l = Math.hypot(za - zb, yb - ya), a = Math.atan2(yb - ya, za - zb); addMesh(boxGeo(30, 1.6, l, 6), MT.concrete(), x, (ya + yb) / 2, (za + zb) / 2, { rot: [a, 0, 0] }); for (let z = za - 60; z > zb; z -= 40) { const y = lerp(ya, yb, (za - z) / (za - zb)); addBox(x, L, z, 24, Math.max(1, y - L - 0.6), 3, MT.concrete(), { collide: false, tile: 5 }); } ytFlat(x, za + 110, 30, 220, big, 0.1, { tv: 20 }); }
}
/* the whole north side: called with the terminal; hands the gunship its missile roofs */
function ytCity() {
  ytTex(); for (const [k, c] of [['ytline', 0xd8d6ce], ['ytblk', 0x2a2a2b], ['ytred', 0xa8382c]]) { const m = ytPlain(k, c, 0.8); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = k === 'ytblk' ? -5 : -8; } { const m = mat('t2line'); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -9; const f = mat('ytfield', { map: 'dirt', color: 0xffffff, rough: 1 }); f.color.setRGB(3, 2.6, 2.1); mat('ytgrass', { map: 'grass', color: 0xffffff, rough: 1 }).color.setRGB(2.9, 2.75, 1.65); } YT.sam = []; fixedDice('yeongjong', () => {
    ytStreets(); ytRight(); let i = 0;
    YT.left.forEach((x, c) => YT.rows.forEach((z, r) => { const A = c === 0; ytEstate(x, z, A ? 'A' : 'B', r + c * 2 + (c === 1 ? 1 : 0), { mx: 1, mz: r % 2 ? -1 : 1, sams: A ? [[1, 2], [0, 1, 2], [0, 1], []][r] : null, fl: A ? 16 + r % 3 : 21 + (i * 3) % 5, fire: [0, 4, 0, 6, 5, 0, 1, 0, 0, 3, 0, 0][i], trees: c === 2 ? 24 : 70 }); i++;
      if (A) for (const s of [-1, 1]) for (const [u, w] of [[57, 28], [25, 26]]) ytShops(x + u, z + s * 67, w, 12, 2 + (r + (u > 40 ? 1 : 0)) % 3, 'z', s); })); /* the shops of the crossing, at the corners of the first estates */
    YT.right.slice(0, 1).forEach((x, c) => YT.rows.forEach((z, r) => r && ytEstate(x, z, 'B', r * 2 + c + 1, { mx: -1, mz: r % 2 ? 1 : -1, fl: 18 + (r * 3 + c) % 5, trees: 26, fire: r + c === 2 ? 2 : 0 })));
    /* beside the runway and under its approach nothing stands tall: the airport's free-trade zone, long low warehouses, then woods and the approach lights */
    YT.rows.forEach((z, r) => { const x = -384; ytFlat(x, z, 150, 150, mat('ytpave', { map: 'ytpave', rough: 0.9 }), 0.03, { tu: 4, tv: 4 }); for (const s of [-1, 1]) yaHangar(x - 8, z + s * 40, 112, 40, 11 + ((r + (s > 0 ? 1 : 0)) % 3), { face: -s, open: (r * 2 + (s > 0 ? 3 : 1)) % 7, up: 0.05, sign: [['공항물류단지 A동', 'DHL'], ['한진 국제물류', 'CJ대한통운'], ['자유무역지역 3동', '우정사업본부'], ['쉥커코리아', '냉장창고']][r][s > 0 ? 1 : 0] }); for (let i = 0; i < 5; i++) truckProp(x - 50 + i * 22 + rand(-3, 3), z + pick([-1, 1]) * rand(6, 13), Math.PI / 2 + rand(-0.1, 0.1) + (rnd() < 0.5 ? Math.PI : 0), 0x4d5340, rnd() < 0.3); });
    { const lp = ytPlain('ytappr', 0xf0d8a8, 0.4), ps = ytPlain('ytpole', 0x59606a, 0.5, 0.4); for (let z = -1592; z > -2130; z -= 30) { addBox(YG.rx, YG.land, z, 0.3, 2.2, 0.3, ps, { collide: false }); addBox(YG.rx, YG.land + 2.1, z, z === -1892 ? 30 : 9, 0.16, 0.2, ps, { collide: false }); for (let i = -4; i <= 4; i += 2) addBox(YG.rx + i, YG.land + 2.2, z, 0.35, 0.3, 0.35, lp, { collide: false }); } }
    for (let n = 0; n < 620; n++) { const x = rand(-296, -26), z = rand(-1585, -2138); if (Math.abs(x - YG.rx) < 17 || Math.hypot(x + 208, z + 1795) < 48 || x > ygCx(z) - 34) continue; ytTree(x, z, rand(0.75, 1.3)); }
    YT.east.forEach((x, c) => YT.rows.slice(1).forEach((z, r) => ytEstate(x, z, 'B', r + c * 2, { mz: r % 2 ? 1 : -1, fl: 17 + (r + c * 2) % 6, trees: 14, fire: r === 1 && c === 0 ? 1 : 0 })));
    for (let n = 0; n < 260; n++) { const x = rand(-1290, -640), z = rand(-1296, -1378); if (Math.abs(x - YT.x) < 40 || (x < -960 && z > -1366)) continue; ytTree(x, z, rand(0.8, 1.4)); } /* the wood between the airport and the town */
    for (let n = 0; n < 26; n++) { const s = pick([-1, 1]), z = rand(YT.z0 - 90, YT.z1 + 30); if (!YT.cross.some((c) => Math.abs(c - z) < 18)) carProp(YT.x + s * 12, z, rand(-0.12, 0.12) + (rnd() < 0.2 ? 0.7 : 0), pick([0xe8e8e8, 0x2a2a2e, 0x8a8e94, 0x28344e]), rnd() < 0.45, rnd() < 0.14); }
    ytBurnTrees(); ytTreesDone(); });
  YT.sam.sort((a, b) => b[1] - a[1]); G.t2Sam = YT.sam.map(([x, z, w, d, h], i) => t2Sam(x, YG.land + h + 0.62, z, i)); for (const [, z, w, d, h, x] of YT.sam) { const m = MT.concrete(), y = YG.land + h; addBox(x, y - 0.2, z, w + 0.1, 0.82, d + 0.1, m, { tile: 4 }); for (const s of [-1, 1]) { addBox(x + s * w / 2, y + 0.35, z, 0.3, 0.9, d, m, { tile: 3 }); addBox(x, y + 0.35, z + s * d / 2, w, 0.9, 0.3, m, { tile: 3 }); } }
  ygSmoke(-1110, YG.land + 50, -1650, { w: 24, h: 260 }); ygSmoke(-1000, YG.land + 40, -2010, { w: 22, h: 240 });
}

/* ---------------- the airport's paving ----------------
   real aprons are poured in 7.5 m slabs with black sealed joints; over them, once every 120 m, a second picture: every slab its own
   shade, tyre tracks, rubber, oil under the stands. The two are multiplied in the shader, so neither is seen to repeat */
function ytPaveTex() {
  for (const [k, f] of [['ygapron', { map: 'ytslab', color: 0xd6d3cb, rough: 0.92 }], ['ygtaxi', { map: 'yttar', color: 0xc4c4c2, rough: 0.9 }], ['ygrunway', { map: 'ytrun', color: 0xffffff, rough: 0.85 }]]) if (TX.ytslab) { const m = mat(k, f); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = k === 'ygapron' ? -2 : -4; } if (TX.ytslab) return; const hi = (t) => { t.anisotropy = 16; return t; };
  /* concrete poured in one long sheet: an even grey, its joints only hairlines of old sealant (30 m to a repeat). No squares of colour:
     the unevenness is in ytwear, which knows nothing of the joints (2026-12-24 user: it looked like floor tiles) */
  TX.ytslab = hi(canvasTex(1536, 1536, (c, w, h) => { const m = w / 30; noiseFill(c, w, h, '#8f8e8a', 0.05, 90000, 2);
    for (let q = 0; q < 30; q += 7.5) { c.fillStyle = 'rgba(52,51,49,.42)'; c.fillRect(q * m, 0, 1.6, h); c.fillStyle = 'rgba(52,51,49,.26)'; c.fillRect(0, q * m, w, 1.4); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(48,47,45,.4)'; c.fillRect(q * m - rand(0, 2), rand(0, h), rand(2, 5), rand(4, 40)); } } }));
  /* 160 m of wear: clouds of lighter and darker, long streaks the way things roll (the same way as the runways), turning tyre marks, oil */
  TX.ytwear = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, w, h); const wrap = (f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.save(); c.translate(ox, oy); f(); c.restore(); } };
    for (let i = 0; i < 110; i++) { const x = rand(0, w), y = rand(0, h), r = rand(50, 230), v = i % 2 ? 158 : 92, a = rand(0.05, 0.13); wrap(() => { if (x + r < 0 || x - r > w || y + r < 0 || y - r > h) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${v},${v},${v - 2},${a})`); g.addColorStop(1, `rgba(${v},${v},${v - 2},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }); }
    for (let i = 0; i < 260; i++) { const x = rand(0, w), y = rand(0, h), l = rand(80, 500), t = rand(1, 7), v = rnd() < 0.6 ? 60 : 180; c.fillStyle = `rgba(${v},${v},${v},${rand(0.02, 0.07)})`; c.fillRect(x, y, t, l); c.fillRect(x, y - h, t, l); }
    for (let i = 0; i < 20; i++) { const x = rand(0, w), y = rand(0, h), a = rand(-0.2, 0.2) + (i % 4 === 0 ? 1.5 : 0), l = rand(160, 620), b = rand(-150, 150), al = rand(0.06, 0.16); for (const s of [-1, 1]) { c.strokeStyle = `rgba(34,34,36,${al})`; c.lineWidth = rand(1.6, 3.2); wrap(() => { c.beginPath(); c.moveTo(x + s * 9, y); c.quadraticCurveTo(x + s * 9 + b, y + l / 2, x + s * 9 + Math.sin(a) * l, y + Math.cos(a) * l); c.stroke(); }); } }
    for (let i = 0; i < 34; i++) { const x = rand(30, w - 30), y = rand(30, h - 30), r = rand(3, 14), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(26,24,22,${rand(0.12, 0.34)})`); g.addColorStop(1, 'rgba(26,24,22,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }, false); TX.ytwear.anisotropy = 8;
  /* 3 m of stones and grain, seen close to: what tells asphalt and concrete from a floor */
  TX.ytgrit = canvasTex(512, 512, (c, w, h) => { c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = randi(70, 190); c.fillStyle = `rgba(${v},${v},${v},.5)`; const r = rand(0.8, 2.6); c.fillRect(rand(0, w), rand(0, h), r, r * rand(0.6, 1.4)); } }, false); TX.ytgrit.anisotropy = 8;
  TX.yttar = hi(canvasTex(1024, 1024, (c, w, h) => { noiseFill(c, w, h, '#68696b', 0.07, 70000, 2); c.fillStyle = 'rgba(26,26,28,.35)'; c.fillRect(w / 2, 0, 2, h); }));
  /* the runway: 60 m across, 60 m along: black asphalt laid in long lanes, the paint, the rubber either side of the middle */
  TX.ytrun = hi(canvasTex(1024, 1024, (c, w, h) => { noiseFill(c, w, h, '#626365', 0.06, 60000, 2); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.018)' : 'rgba(0,0,0,.05)'; c.fillRect(i * w / 8, 0, w / 8, h); if (i !== 4) { c.fillStyle = 'rgba(20,20,22,.4)'; c.fillRect(i * w / 8, 0, 1.5, h); } } for (const x of [0.38, 0.62]) { const g = c.createLinearGradient((x - 0.13) * w, 0, (x + 0.13) * w, 0); g.addColorStop(0, 'rgba(18,18,20,0)'); g.addColorStop(0.5, 'rgba(18,18,20,.55)'); g.addColorStop(1, 'rgba(18,18,20,0)'); c.fillStyle = g; c.fillRect((x - 0.13) * w, 0, 0.26 * w, h); } for (let i = 0; i < 90; i++) { const x = (pick([0.38, 0.62]) + rand(-0.09, 0.09)) * w, y = rand(0, h), l = rand(120, 620), t = rand(2, 5); c.fillStyle = `rgba(14,14,16,${rand(0.06, 0.2)})`; c.fillRect(x, y, t, l); c.fillRect(x, y - h, t, l); }
    c.fillStyle = 'rgba(222,220,212,.88)'; c.fillRect(w / 2 - 8, 60, 16, h * 0.5); for (const x of [18, w - 34]) c.fillRect(x, 0, 16, h); for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(62,62,64,.5)'; c.fillRect(pick([w / 2 - 8, 18, w - 34]) + rand(0, 14), rand(0, h), rand(1, 4), rand(1, 7)); } }));
}
/* tile: metres one repeat of the first picture covers */
function ytWorn(m, tile) { if (m.userData.worn) return m; m.userData.worn = true; const t = TX.ytwear; return shaderPatch(m, (sh) => { sh.uniforms.wearMap = { value: t }; sh.uniforms.gritMap = { value: TX.ytgrit }; sh.fragmentShader = 'uniform sampler2D wearMap, gritMap;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nvec3 wearC = texture2D( wearMap, vMapUv * ${(tile / 160).toFixed(5)} ).rgb;\nvec3 gritC = texture2D( gritMap, vMapUv * ${(tile / 2.9).toFixed(4)} ).rgb;\ndiffuseColor.rgb *= wearC * 2.0 * ( 0.45 + 1.1 * gritC );`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( 0.52, roughnessFactor, smoothstep( 0.2, 0.46, wearC.r ) );'); }, 'ytworn2' + tile); }
const ytApronMat = () => { ytPaveTex(); return ytWorn(mat('ygapron', { map: 'ytslab', color: 0xd6d3cb, rough: 0.92 }), 30); };
const ytTaxiMat = () => { ytPaveTex(); return ytWorn(mat('ygtaxi', { map: 'yttar', color: 0xc4c4c2, rough: 0.9 }), 10); };
const ytRunMat = () => { ytPaveTex(); return ytWorn(mat('ygrunway', { map: 'ytrun', color: 0xffffff, rough: 0.85 }), 60); };
/* the paint on the apron: lead-in lines edged in black, stand numbers, the vehicles' road along the pier, no-parking hatching */
function ytApronPaint(cz) {
  const L = YG.land, y = mat('t2line', { color: 0xd9a81c, rough: 0.8 }), k = ytPlain('ytblk', 0x2a2a2b, 0.9), w = ytPlain('ytline', 0xd8d6ce, 0.8), r = ytPlain('ytred', 0xa8382c, 0.8), N = { collide: false, cast: false }, ln = (x, z, wx, wz, m, up = 0.034, ry = 0) => addBox(x, L + up, z, wx, 0.012, wz, m, Object.assign({ rotY: ry }, N));
  const yl = (x, z, wx, wz) => { ln(x, z, wx + 0.3, wz + 0.3, k, 0.03); ln(x, z, wx, wz, y, 0.036); };
  for (const s of [-1, 1]) { ln(-425 + s * 11, -900, 0.22, 686, y, 0.05); ln(-425 + s * 10.4, -900, 0.22, 686, y, 0.05); }
  for (const z of [-46, 0, 46, 92, -92]) yl(-466, cz + z, 60, 0.28);
  for (const x of [-503.5, -496]) for (let z = -1258; z < -608; z += 9) ln(x, z, 0.18, 6, w); ln(-505, -934, 0.3, 656, r, 0.033); ln(-494.4, -934, 0.3, 656, w, 0.033);
  for (const z of [-24, 24]) for (let i = 0; i < 9; i++) ln(-478 + i * 1.6, cz + z, 0.32, 7.4, r, 0.034, 0.7);
  const t = TX.ytstand ||= canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#d9a81c'; c.fillRect(0, 0, W, H); c.fillStyle = '#242424'; c.font = signFont(190, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('271', W / 2, H / 2 + 10); }); ytFlat(-486, cz + 3.6, 5, 2.5, MATS.ytstand ||= new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), 0.045, { r: -Math.PI / 2 });
}
