/* ================= 수도: 국회대로 into 여의도, laid out from the real map =================
   The streets, the river and the blocks of 여의도 are OpenStreetMap's (© OpenStreetMap contributors, ODbL), metre for metre, turned so that
   국회의사당 looks down -z and 의사당대로 runs away from its gate along x = -872: 여의2교 over 샛강, 국회대로 along the front of the grounds,
   국회의원회관, 국회도서관, KBS and the office blocks across the road each stand where they do. Only the bend between the expressway's end and
   당산동 is ours (one even curve, 220 m radius). */
const YD = {
  x: -872, road: -2216, gate: -2172,
  /* the bed of 샛강 and the shore of the 한강 (the river is to the left of the line a → b) */
  ch: [[-300, -2900], [-325, -2660], [-350, -2323], [-363, -2199], [-415, -2060], [-480, -1900], [-580, -1650], [-660, -1480], [-760, -1330]],
  shore: [[-884, -1076], [-1607, -2148]], sp: [-1245, -1612], br: [2374, 2518], /* br: where the bridge is, in metres of the line */
  bld: [[-580,-2388,144,102,20],[-703,-2037,49,115,40],[-1035,-2035,64,85,28],[-594,-2482,57,86,4],[-1218,-2057,47,72,12],[-631,-1981,78,37,40],[-631,-2091,78,37,40],[-1118,-2035,31,81,35],[258,-2212,49,45,43],[-959,-2272,32,58,40],[-559,-2170,65,27,8],[-787,-2314,30,58,41],[-958,-2408,34,49,42],[-740,-2386,29,57,42],[-1028,-2269,29,56,40],[-578,-2303,107,15,15],[-1085,-2485,52,29,42],[-781,-2373,46,31,41],[-780,-2413,43,33,40],[-1022,-2484,53,23,40],[-1153,-2347,38,31,40],[-963,-2341,24,48,42],[-785,-2453,35,32,40],[35,-2330,30,37,31],[-958,-2486,42,26,40],[-645,-2470,28,38,4],[-780,-2489,46,23,42],[-782,-2254,39,27,40],[-624,-2270,73,14,15],[-957,-2453,39,25,40],[-1141,-2292,16,60,34],[-737,-2433,28,33,40],[-1074,-2408,20,46,40],[175,-2054,30,29,101],[172,-2213,28,31,107],[145,-2274,29,29,102],[-740,-2494,23,36,40],[-1165,-2303,19,43,41],[131,-2085,28,29,96],[226,-2108,29,28,107],[126,-2161,28,29,102],[-1260,-2130,32,25,8],[-68,-2412,20,40,47],[-168,-2255,20,38,54],[-555,-2271,54,14,15],[-678,-2392,20,37,40],[-1097,-2412,18,41,40],[-128,-2097,22,32,72],[-1074,-2344,22,30,40],[-1141,-2035,16,41,40],[-1030,-2412,15,43,40],[-30,-2344,19,33,36],[-1226,-2281,16,39,41],[-739,-2256,25,24,12],[-1010,-2423,20,29,41],[-1012,-2346,16,36,40],[-741,-2305,30,19,42],[-158,-2210,21,26,38],[-739,-2324,30,18,40],[-127,-1932,20,27,50],[264,-2145,24,22,92],[-30,-2254,31,17,53],[266,-2055,21,24,93],[-1096,-2345,16,31,40],[-1035,-2451,17,29,40],[-141,-2027,21,23,50],[-1074,-2452,16,30,40],[207,-2212,14,34,14],[-1095,-2452,16,29,40],[-100,-1978,25,18,40],[-650,-2302,25,17,6],[-1206,-2315,19,22,32],[-1206,-2292,19,22,34],[-1163,-2266,19,21,42],[-1206,-2268,18,22,38],[-1013,-2453,18,22,40],[67,-2257,23,17,32],[-744,-2463,21,18,40],[-744,-2285,21,18,40],[-744,-2344,21,18,42],[98,-2014,18,21,51],[-1077,-2315,15,25,40],[43,-2060,19,19,14],[-1009,-2394,18,20,40],[-147,-2407,18,20,11],[-136,-2059,18,20,51],[47,-2204,21,17,14],[-101,-2371,16,22,14],[-87,-2038,16,21,41],[11,-2250,16,21,34],[-1140,-2248,25,13,40],[0,-2387,17,19,45],[164,-1943,20,15,14],[90,-2341,20,15,7],[68,-2329,18,16,14],[-115,-1904,14,20,32],[-36,-2304,14,20,58],[58,-2142,19,14,40],[71,-2201,19,14,43],[10,-2183,15,17,27],[90,-2038,17,14,38]],
};
/* 국회대로's centre line from the expressway's end to the gate of the grounds and a little past it */
function ydRoute() {
  const o = [[0, -1440], [0, -1955]], R = 220, th = 1.381; for (let i = 1; i < 24; i++) { const t = th * i / 24; o.push([-R * (1 - Math.cos(t)), -1955 - R * Math.sin(t)]); }
  return o.concat([[-178, -2170.7], [-225.4, -2179.8], [-293, -2190.7], [-433.9, -2206.8], [-463.6, -2210.9], [-492.7, -2215], [-608.9, -2216], [-873, -2216], [-1000, -2216]]);
}
function ydLineD(L, x, z) { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; }
/* metres out from the 한강's bank (negative: on land) */
function ydOff(x, z) { const [[ax, az], [bx, bz]] = YD.shore, L = Math.hypot(bx - ax, bz - az), fx = (bx - ax) / L, fz = (bz - az) / L; return (x - ax) * fz - (z - az) * fx; }
/* the river frame: u metres out over the water from the look-out on the bank, w metres along it. Laid out as if the water were to -x of (-228, -2556) */
const YDR = (() => { const [[ax, az], [bx, bz]] = YD.shore, L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L; return { a: Math.atan2(nz, -nx), nx, nz }; })();
function ydRv(x, z, y = 0) { const dx = x + 228, dz = z + 2556, c = -YDR.nx, s = -YDR.nz; return v3(YD.sp[0] + dx * c - dz * s, y, YD.sp[1] + dx * s + dz * c); }
const ydRvYaw = (yaw) => yaw - Math.atan2(-YDR.nz, -YDR.nx);
/* how far below the streets the ground lies here: the park-like banks of 샛강, the 한강 */
function ydGround(x, z, g) {
  if (z < -1400 && x < -240 && x > -840) { const d = ydLineD(YD.ch, x, z); if (d < 62 && giRoadDist(x, z) > 17.5) g = Math.min(g, -3.2 * (1 - smooth(clamp((d - 20) / 40, 0, 1)))); }
  if (x < -300 && z < -900) { const u = ydOff(x, z); if (u > 4) g = Math.min(g, -9 * smooth(clamp((u - 4) / 14, 0, 1)) * smooth(clamp((720 - u) / 40, 0, 1)) * smooth(clamp((-950 - z) / 60, 0, 1))); }
  return g;
}
/* a strip laid along the line between two offsets from its middle, from s0 to s1 (metres from 신월IC). wall: [height, half width] makes a kerb or barrier of it */
function ydStrip(s0, s1, la, lb, m, y = 0.05, o = {}) {
  const n = Math.max(1, Math.round((s1 - s0) / (o.step || 5))), pos = [], uv = [], idx = [], prof = o.h ? [[la, 0, 0], [la, o.h, 0.3], [lb, o.h, 0.7], [lb, 0, 1]] : [[la, 0, 0], [(la + lb) / 2, 0, 0.5], [lb, 0, 1]], K = o.at || ((s, l) => cpAt(CPX + s, l));
  for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); for (const [l, h, u] of prof) { const p = K(s, l); pos.push(p.x, (o.h ? 0 : 0) + y + h, p.z); uv.push(o.tu ? l / o.tu : u, s / (o.tv || 20)); } if (i < n) for (let j = 0; j < prof.length - 1; j++) { const a = i * prof.length + j, b = a + prof.length; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.castShadow = !!o.h && o.h > 0.5; G.staticRoot.add(q); return q;
}
/* a straight two-way avenue of 여의도 with its own pavements, from (x0, z0) to (x1, z1) */
function ydAve(x0, z0, x1, z1, half, y = 0.045, med = true) {
  const L = Math.hypot(x1 - x0, z1 - z0), fx = (x1 - x0) / L, fz = (z1 - z0) / L, at = (s, l) => ({ x: x0 + fx * s - fz * l, z: z0 + fz * s + fx * l }), con = mat('ydwalk', { map: 'concrete', color: 0x8b8880, rough: 0.95 });
  ydStrip(0, L, -half, -0.4, MT.roadDiv(true), y, { at, step: 40 }); ydStrip(0, L, 0.4, half, MT.roadDiv(false), y, { at, step: 40 }); if (med) ydStrip(4, L - 4, -0.4, 0.4, con, 0, { at, h: 0.2, step: 60, tv: 4 });
  for (const sd of [-1, 1]) { ydStrip(0, L, sd < 0 ? -half - 7 : half + 0.2, sd < 0 ? -half - 0.2 : half + 7, con, 0.1, { at, step: 60, tu: 4, tv: 4 }); ydStrip(0, L, sd * (half + 0.12) - 0.12, sd * (half + 0.12) + 0.12, MT.concrete(), 0, { at, h: 0.16, step: 60, tv: 4 }); }
}
/* a block of the map as the tower that stands on it: the grounds' own buildings keep their real height, the streets climb away from them */
function ydTower(x, z, w, d, h) {
  if (z > -2200) { if (w > 40 && d > 80 && x < YD.x) { ytTower(x, z, w, d, h, { kind: 1, shape: 'box', low: true }); addBox(x, h - 1.2, z, w + 2, 1.6, d + 2, ytStone(), { collide: false }); addBox(x, h + 0.4, z, w - 6, 0.3, d - 6, mat('ydlibG', { color: 0x4f8a5a, rough: 0.9 }), { collide: false, cast: false }); } /* 국회도서관 and its green roof */
    else ytTower(x, z, w, d, h, { kind: h > 30 ? 5 : 1, shape: 'box', low: h < 30, fire: rnd() < 0.3 }); return; }
  const R = Math.min(w, d), far = clamp((-2230 - z) / 280, 0, 1); if (h <= 20) { ytTower(x, z, w, d, Math.max(12, Math.round(h * 1.4 / 4) * 4), { kind: pick([2, 3]), low: true }); return; }
  const H = Math.round(Math.min(58 + 62 * smooth(far) + rand(-8, 22), R * 4.4) / 4) * 4, big = R > 27; ytTower(x, z, w, d, H, { kind: pick([0, 0, 1, 2, 3, 4, 4]), shape: big ? pick(['box', 'round', 'cut', 'step', 'slope', 'twin']) : pick(['box', 'box', 'round', 'cut', 'slope']), fire: rnd() < 0.24 });
}
/* what stands further in: the blocks up to the park, and over them the heads everybody knows, about where they are on the map */
function ydSkyline() {
  fixedDice('ydsky', () => {
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = YD.x + sd * (62 + i * 58 + rand(-5, 5)), z = -2592 - j * 66 + rand(-6, 6), w = rand(28, 40), d = rand(30, 42); if (x > -505 || x < -1290) continue; ytTower(x, z, w, d, Math.round((104 + j * 14 + rand(-16, 24)) / 4) * 4, { kind: pick([0, 1, 2, 3, 4, 4]), shape: pick(['box', 'round', 'cut', 'step', 'slope', 'twin']), fire: rnd() < 0.16 }); }
    for (let i = 0; i < 40; i++) ytBG(YD.x + rand(-430, 330), rand(-3060, -2890));
    ytTower(-992, -3212, 46, 46, 244, { kind: 4, shape: 'cut' }); /* 전경련회관 */
    ytTower(-1318, -3222, 52, 48, 284, { kind: 0, shape: 'slope' }); ytTower(-1262, -3262, 44, 44, 200, { kind: 0, shape: 'slope' }); ytTower(-1250, -3196, 42, 42, 184, { kind: 0, shape: 'slope', fire: true }); /* IFC */
    ytParc(-1500, -3152, 58, 332); ytParc(-1594, -3150, 54, 256); /* 파크원, the taller one nearer to IFC; behind them 더현대서울, low, its red masts through the roof */
    ytTower(-1545, -3268, 128, 150, 36, { kind: 1, low: true }); for (const a of [-1, 1]) for (let i = 0; i < 4; i++) addBox(-1545 + a * 40, 0, -3325 + i * 38, 1.6, 60, 1.6, mat('ytRedCol'), { collide: false });
    for (const s of [-1, 1]) ytTower(-1779 + s * 34, -3112, 44, 44, 134, { kind: 5, shape: 'cut' }); /* LG 트윈타워 */
  });
}
const ytBG = (x, z) => { if (Math.abs(x - YD.x) > 30) bareTree(x, z, rand(1.2, 1.7)); }; /* 여의도공원 */
function buildGukhoe() {
  const con = mat('ydwalk', { map: 'concrete', color: 0x8b8880, rough: 0.95 }), gtZone = (x, z, r = 0) => x > -215 - r && x < -8 + r && z < -1570 + r && z > -1852 - r, L = giLen(), J = 2956 - CPX, b0 = YD.br[0] - CPX, b1 = YD.br[1] - CPX;
  /* the road itself: two carriageways of four lanes, one even ribbon with no corners in it, a low barrier down the middle, kerbs and pavements */
  for (const [a, b] of [[0, J - 27], [J + 27, L - 4]]) { ydStrip(a, b, -15, -0.9, MT.roadDiv(true)); ydStrip(a, b, 0.9, 15, MT.roadDiv(false)); }
  ydStrip(8, J - 34, -0.35, 0.35, MT.concrete(), 0, { h: 0.85, tv: 4 }); ydStrip(0, J - 30, -0.95, 0.95, con, 0.045, { tu: 4, tv: 4 });
  for (const sd of [-1, 1]) { const w = (a, b, s0, s1, y, o) => ydStrip(s0, s1, Math.min(sd * a, sd * b), Math.max(sd * a, sd * b), o && o.h ? MT.concrete() : con, y, { tu: 4, tv: 4, ...o }); const s0 = 1985 - CPX; w(15.1, 15.4, s0, b0, 0, { h: 0.16 }); w(15.1, 15.4, b1, J - 27, 0, { h: 0.16 }); w(15.4, 27, s0, b0 - 4, 0.1); w(15.4, 25, b1 + 4, J - 27, 0.1); }
  /* 여의2교: parapets with a rail on, and the walls of its approaches down to the water */
  for (const sd of [-1, 1]) { const a = sd * 16.1, r = (o0, o1, y, o, m) => ydStrip(b0 - 4, b1 + 4, Math.min(a + sd * o0, a + sd * o1), Math.max(a + sd * o0, a + sd * o1), m || MT.concrete(), y, { tv: 4, ...o }); r(0, 0.4, 0, { h: 0.75 }); r(0.12, 0.24, 1.05, { h: 0.1 }, MT.metal()); r(-1.1, 0, 0.12, { tu: 4 }, con); r(0.2, 0.9, -4.2, { h: 4.1 }, MT.concreteD());
    for (let s = b0; s <= b1; s += 4) { const p = cpAt(CPX + s, a + sd * 0.18); addBox(p.x, 0.7, p.z, 0.08, 0.4, 0.08, MT.metal(), { collide: false }); } for (let s = b0 + 8; s < b1; s += 18) { const p = cpAt(CPX + s, sd * 17.4); addBox(p.x, -4, p.z, 1.6, 3.6, 1.6, MT.concrete(), { collide: false, tile: 2 }); } }
  /* the streets of 여의도: the crossing before the grounds, 의사당대로, 은행로, 여의서로 */
  addMesh(new THREE.PlaneGeometry(56, 40).rotateX(-Math.PI / 2), mat('ydasph', { map: 'road', color: 0xffffff }), YD.x, 0.056, YD.road, { cast: false }); addMesh(new THREE.PlaneGeometry(46, 14).rotateX(-Math.PI / 2), mat('ydasph'), YD.x, 0.06, YD.road + 26, { cast: false });
  { const n = 15, q = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 4).rotateX(-Math.PI / 2), mat('ydzebra', { color: 0xd8d8d0, rough: 0.9 }), n * 4), M = new THREE.Matrix4(), R = new THREE.Matrix4().makeRotationY(Math.PI / 2); let k = 0; for (let i = 0; i < n; i++) { const o = (i - 7) * 1.9; for (const s of [-1, 1]) { q.setMatrixAt(k++, M.makeTranslation(YD.x + s * 25.2, 0.07, YD.road + o).multiply(R)); } q.setMatrixAt(k++, M.makeTranslation(YD.x + o * 1.2, 0.07, YD.road - 18.4)); q.setMatrixAt(k++, M.makeTranslation(YD.x + o * 1.1, 0.075, YD.road + 18.4)); } q.receiveShadow = true; q.frustumCulled = false; G.world.add(q); }
  ydAve(YD.x, YD.road - 21, YD.x, -2900, 22); ydAve(-915, -2530, -1330, -2530, 8, 0.045, false); ydAve(-829, -2530, -470, -2530, 8, 0.045, false);
  { const p = [[-493, -2198], [-507, -2158], [-527, -2104], [-555, -2018], [-586, -1938], [-633, -1816], [-681, -1692], [-705, -1629], [-737, -1589]]; for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], l = Math.hypot(bx - ax, bz - az); roadStrip((ax + bx) / 2, (az + bz) / 2, 11, l + 5, Math.atan2(bx - ax, bz - az)); } }
  for (const [x0, x1, z0, z1] of [[-846, -478, -2516, -2241], [-1330, -898, -2516, -2241], [-846, -478, -2760, -2544], [-1330, -898, -2760, -2544]]) addBox((x0 + x1) / 2, -0.03, (z0 + z1) / 2, x1 - x0, 0.09, z1 - z0, con, { tile: 5, collide: false, cast: false });
  /* 신월IC: the ramps peel off left and right where the expressway ends */
  for (const sd of [-1, 1]) roadStrip(sd * 24, GI.bank - 40, 8, 90, sd * 0.35);
  hwSign(GI.bank + 30, '신월 IC', '국회대로 · 여의도 →'); hwSign(GI.bank - 160, '국회대로', '목동 · 여의도 6km');
  /* lamps along both kerbs; burnt cars on the pavement's edge, never in the lanes */
  fixedDice('ydstreet', () => {
    for (let d = 20; d < J - 34; d += 34) for (const sd of [-1, 1]) { const on = d > b0 - 6 && d < b1 + 6, p = giAt(d, sd * (on ? 15.7 : 16.3)); if (gtZone(p.x, p.z)) continue; addBox(p.x, 0, p.z, 0.22, 9, 0.22, MT.metal(), { collide: false }); const q = giAt(d, sd * 14.6); addMesh(boxGeo(0.5, 0.14, 0.3), mat('lamphead', { color: 0x2a2c2e, rough: 0.5, metal: 0.5 }), q.x, 9, q.z, { cast: false }); }
    for (let i = 0; i < 34; i++) { const d = rand(30, J - 60), p = giAt(d, pick([-1, 1]) * rand(17.6, 21)); if (gtZone(p.x, p.z, 4) || (p.z < GT.z0 + 4 && p.z > -1965) || (d > b0 - 14 && d < b1 + 14)) continue; carProp(p.x, p.z, rand(0, 6.28), 0x4a5560, true, rnd() < 0.2); }
    /* 목동's towers and low streets along the straight; then the blocks as they stand on the map */
    const free = (x, z, r) => !gtZone(x, z, r) && giRoadDist(x, z) > 24 + r && !(x < -60 && z > -1900 && x < -260) && !YD.bld.some(([a, b, w, e]) => Math.abs(x - a) < w / 2 + r + 3 && Math.abs(z - b) < e / 2 + r + 3) && x > -240; const placed = [];
    const put = (x, z, w, d, h, o) => { const r = Math.max(w, d) / 2; if (!free(x, z, r) || placed.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r + 4)) return; placed.push([x, z, r]); building(x, z, w, d, h, o); };
    for (let d = 0; d < 640; d += 9) for (const sd of [-1, 1]) { const p = giAt(d, sd * rand(36, 150)); if (d < 440) put(p.x, p.z, rand(14, 18), rand(36, 46), rand(40, 58), { hue: pick([200, 210, 40]), lit: 0.04, broken: 0.5, fire: rnd() < 0.3 ? 2 : 0 }); else put(p.x, p.z, rand(16, 26), rand(16, 26), rand(8, 22), { hue: pick([30, 20, 40]), lit: 0.03, broken: 0.5, fire: rnd() < 0.3 ? 1 : 0 }); }
    for (const [x, z, w, d, h] of YD.bld) { if (x < -480) { ydTower(x, z, w, d, h); continue; } building(x, z, w, d, h, { hue: h < 25 ? pick([40, 200]) : pick([210, 200, 210, 40]), lit: 0.04, broken: 0.4, fire: rnd() < 0.25 ? (h < 90 ? 2 : 1) : 0 }); }
    /* bare cherry trees along 여의서로 and the banks, pines in the grounds */
    for (let z = -2110; z < -1700; z += 24) { const x = lerp(-525, -678, (z + 2110) / 410); bareTree(x - 12, z, rand(1.1, 1.5)); }
    for (let d = b1 + 20; d < J - 40; d += 26) for (const sd of [-1, 1]) { const p = giAt(d, sd * 20.5), s = rand(1, 1.35); (rnd() < 0.3 ? ytBurnTree : bareTree)(p.x, p.z, s); }
    for (let z = -2262; z > -2840; z -= 24) for (const sd of [-1, 1]) { const s = rand(1, 1.35), x = YD.x + sd * 25; if (Math.abs(z + 2530) < 14) continue; (rnd() < 0.28 && z > -2700 ? ytBurnTree : bareTree)(x, z, s); }
    for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const z = -2142 + i * 20; pine(YD.x + sd * 60 + rand(-2, 2), z, rand(1.3, 1.8), false); if (i % 2) bareTree(YD.x + sd * 68, z + 8, rand(1, 1.4)); }
  });
  for (const [d, sd] of GI.amb5) { if (d > b0 - 14) continue; const a = giAt(d - 5, sd * 16.4), b = giAt(d - 8.5, sd * 18.6), q = giAt(d - 4, sd * 16.4), ry = Math.atan2(q.x - a.x, q.z - a.z); carProp(a.x, a.z, ry + 0.3 * sd, 0x4a5560, true); carProp(b.x, b.z, ry - 0.2 * sd, 0x6a2a2a, true, true); }
  /* the grounds of 국회: the wall and the gate on 국회대로, a drive down each side of the lawn, the fountain */
  { const st = mat('asstone', { map: 'concrete', color: 0xd2cdc0, rough: 0.85 }), x = YD.x, z0 = YD.gate, zf = AS.front, rail = MT.metal(), pv = mat('aspave', { map: 'concrete', color: 0x9a978e, rough: 0.95 });
    for (const sd of [-1, 1]) { addBox(x + sd * 17, 0, z0, 2.4, 4.4, 2.4, st, { tile: 2 }); addBox(x + sd * 17, 4.4, z0, 3, 0.5, 3, st, { tile: 2, collide: false }); const w = 110; addBox(x + sd * (18.2 + w / 2), 0, z0, w, 0.7, 0.5, st, { tile: 3 }); for (const y of [1.0, 2.1]) addBox(x + sd * (18.2 + w / 2), y, z0, w, 0.07, 0.07, rail, { collide: false }); { const n = Math.floor(w / 0.8), q = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.7, 0.05), rail, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) q.setMatrixAt(i, M.makeTranslation(x + sd * (18.8 + i * 0.8), 1.5, z0)); q.frustumCulled = false; G.world.add(q); } }
    const ga = mat('ydasph'), dr = (cx, cz, w, d, y) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 8, u.getY(i) * d / 20); return addMesh(g, ga, cx, y, cz, { cast: false }); };
    dr(x, z0 + 14, 104, 30, 0.05); for (const sd of [-1, 1]) dr(x + sd * 40, (z0 + 28 + zf - 74) / 2, 15, zf - 74 - z0 - 28, 0.05); dr(x, zf - 82, 104, 18, 0.05); addBox(x, -0.02, zf - 40, 116, 0.07, 68, pv, { tile: 5, collide: false, cast: false });
    for (const sd of [-1, 1]) for (const e of [32, 48]) addBox(x + sd * e, 0, (z0 + 30 + zf - 92) / 2, 0.3, 0.16, zf - 92 - z0 - 30, st, { tile: 2, collide: false });
    /* the fountain at the head of the lawn: dry, one side of its basin broken in */
    { const c = new THREE.Group(); c.position.set(x, 0, z0 + 48); const p = mk(c, new THREE.TorusGeometry(9, 0.45, 8, 40), st, 0, 0.35, 0, Math.PI / 2); void p; mk(c, new THREE.CylinderGeometry(8.8, 8.8, 0.1, 40), mat('ydbasin', { color: 0x33383a, rough: 0.4 }), 0, 0.12, 0); mk(c, new THREE.CylinderGeometry(1.1, 1.7, 2.6, 8), st, 0, 1.3, 0); mk(c, new THREE.CylinderGeometry(2.6, 2.2, 0.4, 16), st, 0, 2.7, 0); for (const q of c.children) q.castShadow = q.receiveShadow = true; G.world.add(c); addCollider(x - 7.5, 0, z0 + 40.5, x + 7.5, 0.9, z0 + 55.5); addCollider(x - 1.6, 0, z0 + 46.4, x + 1.6, 2.9, z0 + 49.6); }
    /* what the last three weeks left on it: craters, a lorry on its side of the lawn, sandbagged posts facing the gate */
    for (const [a, b, r] of [[-14, 78, 3.4], [11, 96, 2.6], [-6, 122, 3], [18, 140, 2.2], [-20, 146, 2.6]]) addMesh(new THREE.CircleGeometry(r * 1.5, 18).rotateX(-Math.PI / 2), mat('ydcrat', { color: 0x1d1814, rough: 1 }), x + a, 0.03, z0 + b, { cast: false });
    for (const [a, b] of [[-16, 88], [16, 92], [0, 118], [-20, 152], [20, 156]]) sandbagWall(x + a, z0 + b, 4.4, 0); truckProp(x - 24, z0 + 118, 0.5, 0x5c6156, true); tankWreck(x + 22, z0 + 74, 2.5, true); }
  /* the water */
  { const c = YD.ch; for (let i = 0; i < c.length - 1; i++) { const [ax, az] = c[i], [bx, bz] = c[i + 1], l = Math.hypot(bx - ax, bz - az); const w = waterPlane((ax + bx) / 2, (az + bz) / 2, 46, l + 14, -2.2 - (i % 2) * 0.01, 0x34464e, false); w.rotation.y = Math.atan2(bx - ax, bz - az); } }
  { const w = waterPlane(0, 0, 760, 1500, -3, 0x34464e, false); w.position.set(YD.sp[0] + YDR.nx * 372, -3, YD.sp[1] + YDR.nz * 372); w.rotation.y = Math.atan2(YD.shore[1][0] - YD.shore[0][0], YD.shore[1][1] - YD.shore[0][1]); }
  /* the look-out on the 한강: the promenade behind the grounds, its rail, a lamp or two; and the far bank */
  { const a = -Math.atan2(-YDR.nz, -YDR.nx), put = (x, z, w, h, d, m, y, o) => { const p = ydRv(x, z); return addBox(p.x, y, p.z, w, h, d, m, { rotY: a, collide: false, ...o }); }; put(-221, -2556, 20, 0.07, 260, con, -0.02, { tile: 4, cast: false }); for (const y of [0.42, 0.76, 1.12]) put(-231.7, -2556, y > 1 ? 0.12 : 0.05, y > 1 ? 0.07 : 0.05, 260, MT.metal(), y); put(-231.7, -2556, 0.5, 0.18, 260, MT.concrete(), 0, { tile: 2 });
    const n = 108, q = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 1.1, 0.09), MT.metal(), n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const p = ydRv(-231.7, -2686 + i * 2.4); q.setMatrixAt(i, M.makeRotationY(a).setPosition(p.x, 0.6, p.z)); } q.frustumCulled = false; G.world.add(q); for (let i = 0; i < 7; i++) put(-213, -2668 + i * 36, 0.25, 9, 0.25, MT.metal(), 0); 
    fixedDice('ydfar', () => { for (let i = 0; i < 64; i++) { const p = ydRv(rand(-1090, -960), -2556 + rand(-620, 620)); building(p.x, p.z, rand(20, 40), rand(20, 40), rand(40, 130), { y: -1, hue: 210, lit: 0.06, broken: 0.3, fire: rnd() < 0.3 ? 2 : 0 }); } for (let i = 0; i < 12; i++) { const p = ydRv(rand(-1080, -960), -2556 + rand(-600, 600), rand(30, 90)); addEmitter(p, 'smoke', 4, 1.5); } }); }
  /* boards on the way in */
  for (const [s, t, sub] of [[2060, '당산 · 여의도', '여의도 1km'], [2352, '여의2교', '샛강'], [2640, '여의도', '국회의사당 · 63빌딩'], [2880, '← 국회의사당', '의사당대로 · KBS →']]) { const d = s - CPX, p = giAt(d, 17.6), q = giAt(d - 5, 17.6), ry = Math.atan2(q.x - p.x, q.z - p.z); addBox(p.x, 0, p.z, 0.3, 5.2, 0.3, MT.metal(), { collide: false }); signBoard(p.x, 5.4, p.z, t, { w: 6, bg: t === '여의2교' ? '#1e3a5a' : '#1e6a3c', sub, ry }); }
  buildAssembly(); ydSkyline();
  hg63('charred', { x: -1560, z: -3560, /* on its true bearing from the gate (it stands 900 m further off), clear of 파크원 */ yaw: -2.29, metal: 0.2 });
  giTunnel();
}
