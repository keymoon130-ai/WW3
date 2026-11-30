/* ================= 「작전명 쌍룡-인천」 world: 용유도 해변 → 인천공항 남쪽 도로 → 영종국제도시 → 청라하늘대교 → 청라 =================
   One frame along -z (the route runs "east" in the real world; the airport lies on our left, the sea on the right).
   Distances are compressed; the big landmarks are modelled with care: 인천공항 제1터미널 and 교통센터, 파라다이스시티,
   청라하늘대교 (two white portal towers + the leaning single pylon at the 영종 end), 영종대교 (half fallen into the strait). */
const YG = {
  water: -330, beachTop: -405, land: 1.6,               // waterline, top of the sand, height of the island
  road0: -455, air0: -520, air1: -1460, para: -1250,   // coast road, the airport stretch, 파라다이스시티
  city0: -1560, city1: -2150, barr: -1900,              // 영종국제도시 and its barricade
  br0: -2160, br1: -3250, deck: 26, pyl: -2390, t1: -2700, t2: -2960, // 청라하늘대교: ends, deck height, single pylon, the two portal towers
  ch0: -3250, end: -3420,                               // 청라
  rx: -160, tx: -700, tz: -1000, yjx: -1350,            // runway x, terminal centre, 영종대교 x
};
/* the road's centre line, x as a function of z, after the map: off the beach it swings out along the coast towards the sea,
   bends back round the south side of the airport, wanders through 영종국제도시 and straightens for the bridge (x = 0 there) */
const YG_RD = [[-440, 0], [-455, 0], [-560, 10], [-700, 46], [-850, 58], [-1000, 34], [-1150, -8], [-1300, -30], [-1450, -22], [-1600, 4], [-1750, 30], [-1880, 34], [-2030, 14], [-2160, 0], [-2200, 0]];
function ygCx(z) {
  const P = YG_RD; if (z >= P[0][0]) return P[0][1]; if (z <= P[P.length - 1][0]) return P[P.length - 1][1];
  let i = 0; while (i < P.length - 2 && z < P[i + 1][0]) i++;
  const p0 = P[Math.max(0, i - 1)][1], p1 = P[i][1], p2 = P[i + 1][1], p3 = P[Math.min(P.length - 1, i + 2)][1], t = (P[i][0] - z) / (P[i][0] - P[i + 1][0]);
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); // Catmull-Rom: smooth bends, no kinks
}
const ygYaw = (z) => Math.atan2(ygCx(z - 1) - ygCx(z + 1), -2); // heading of a box laid along the road at z
/* the island and the strait */
function ygBase(x, z) {
  const ax = Math.abs(x);
  if (z > YG.water) return Math.max(-7, -0.45 - (z - YG.water) * 0.03);
  if (z > YG.beachTop) return lerp(1.2, -0.45, smooth((z - YG.beachTop) / (YG.water - YG.beachTop)));
  if (z < YG.br0 - 30 && z > YG.br1 + 20) { const shore = Math.min(z - (YG.br1 + 20), (YG.br0 - 30) - z); return Math.max(-8, YG.land - Math.min(shore, 60) * 0.18); } // the strait
  let y = YG.land;
  if (z > -760 && ax > 210) y += Math.min(26, (ax - 210) * 0.16) * smooth(clamp((-z - 380) / 120, 0, 1)) * (1 + 0.25 * Math.sin(x * 0.02 + z * 0.015)); // the low wooded hills either side of the beach
  return y;
}
/* the deck of 청라하늘대교: climbs off 영종, runs level past the towers, comes down into 청라 */
function ygDeckY(z) { if (z > YG.br0 || z < YG.br1) return null; const up = smooth(clamp((YG.br0 - z) / 240, 0, 1)), dn = smooth(clamp((z - YG.br1) / 240, 0, 1)); return YG.land + (YG.deck - YG.land) * Math.min(up, dn); }

/* ---------------- textures ---------------- */
function ygTex() {
  if (TX.ygApt) return;
  // apartment tower: white render, a balcony band and a row of windows every 2.9 m floor, the odd window burnt out
  TX.ygApt = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#e9e7e1'; c.fillRect(0, 0, w, h);
    for (let f = 0; f < 16; f++) { const y = f * 32; c.fillStyle = '#d4d2cc'; c.fillRect(0, y + 22, w, 6); c.fillStyle = 'rgba(120,124,128,.5)'; c.fillRect(0, y + 21, w, 1);
      for (let k = 0; k < 4; k++) { const x = 10 + k * 62; c.fillStyle = Math.random() < 0.08 ? '#141210' : `rgb(${randi(70, 96)},${randi(84, 104)},${randi(98, 118)})`; c.fillRect(x, y + 6, 44, 15); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y + 6, 44, 1); } } });
  // glass curtain wall: blue panes, silver mullions, a sky sheen
  TX.ygGlass = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6f97b8'); g.addColorStop(0.55, '#3f6a8e'); g.addColorStop(1, '#88abc6'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(220,226,232,.75)'; c.fillRect(x, 0, 2, h); } for (let y = 0; y < h; y += 42) { c.fillStyle = 'rgba(210,216,222,.8)'; c.fillRect(0, y, w, 3); }
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,255,255,${rand(0.03, 0.1)})`; c.fillRect(rand(0, w), 0, rand(20, 60), h); } });
  // runway: grooved grey asphalt, the white centreline dashes
  TX.ygRunway = canvasTex(256, 512, (c, w, h) => { noiseFill(c, w, h, '#4a4b4d', 0.06, 12000, 2); c.fillStyle = 'rgba(30,30,32,.25)'; for (let x = 0; x < w; x += 24) c.fillRect(x + rand(-4, 4), 0, rand(4, 10), h);
    c.fillStyle = '#e8e6e0'; c.fillRect(w / 2 - 3, 40, 6, 180); c.fillRect(3, 0, 5, h); c.fillRect(w - 8, 0, 5, h); });
  // the terminal's long roof: pale green-grey metal standing seams
  TX.ygRoof = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8fb3a4'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(60,90,80,.35)'; c.fillRect(x, 0, 1, h); } for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${rand(0.02, 0.08)})`; c.fillRect(0, rand(0, h), w, rand(4, 20)); } });
}

/* ---------------- 인천공항 ---------------- */
/* an airliner: lathe fuselage, swept wings, two engines under them, the fin; 'burnt' leaves a black shell broken at the wing root */
function ygAirliner(x, z, yaw, o = {}) {
  const g = new THREE.Group(), L = o.L || 62, R = 2.9, burnt = !!o.burnt;
  const skin = burnt ? MT.burnt() : mat('ygjet', { color: 0xeef0f2, rough: 0.45, metal: 0.25 }), belly = burnt ? MT.burnt() : mat('ygjetb', { color: 0xa9b8c4, rough: 0.5, metal: 0.3 }), tail = burnt ? MT.burnt() : mat('ygjett', { color: o.tail ?? 0x1f5b8c, rough: 0.45 });
  const add = (geo, m, px, py, pz, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); me.rotation.set(rx, ry, rz); me.castShadow = true; g.add(me); return me; };
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30, zz = -L / 2 + t * L; let r = R; if (t < 0.1) r = R * Math.sqrt(Math.max(0.03, t / 0.1)); if (t > 0.78) r = R * (1 - (t - 0.78) / 0.22 * 0.82); prof.push(new THREE.Vector2(Math.max(0.2, r), zz)); }
  const fg = new THREE.LatheGeometry(prof, 20); fg.rotateX(Math.PI / 2); add(fg, skin, 0, 0, 0);
  if (!burnt) { add(new THREE.BoxGeometry(R * 2.02, 0.5, L * 0.72), tail, 0, -0.4, L * 0.02); add(new THREE.BoxGeometry(1.6, 0.5, 1.2), mat('ygjetw', { color: 0x1a2430, rough: 0.1, metal: 0.6 }), 0, 1.0, -L / 2 + 3.4); }
  for (const s of [-1, 1]) { const span = L * 0.48; const w = add(new THREE.BoxGeometry(span, 0.55, 8), belly, s * span / 2, -1.2, 2, 0, s * -0.42, s * 0.06); if (burnt && s > 0 && o.broken) { w.rotation.z = 0.35; w.position.y = -2.2; }
    add(new THREE.CylinderGeometry(1.25, 1.1, 5, 14), skin, s * L * 0.15, -2.6, -2, Math.PI / 2, 0, 0);
    add(new THREE.BoxGeometry(L * 0.16, 0.35, 4), belly, s * L * 0.08, 1.4, L / 2 - 4, 0, s * -0.5, 0); }
  add(new THREE.BoxGeometry(0.5, 9, 7), tail, 0, 5.2, L / 2 - 5, 0.45, 0, 0);
  g.position.set(x, YG.land + 4.2, z); g.rotation.y = yaw; if (burnt) { g.position.y -= 1.2; g.rotation.z = o.tilt ?? 0.08; }
  G.staticRoot.add(g);
  const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)); addCollider(x - (R * c + L / 2 * s), YG.land, z - (R * s + L / 2 * c), x + (R * c + L / 2 * s), YG.land + 7, z + (R * s + L / 2 * c));
  if (o.fire) { for (let i = 0; i < 3; i++) { const k = rand(-0.3, 0.3); addEmitter(v3(x + Math.sin(yaw) * L * k, YG.land + 4, z + Math.cos(yaw) * L * k), 'fire', 2.4, 20); } addEmitter(v3(x, YG.land + 12, z), 'smoke', 6, 2.2); }
  return g;
}
/* 제1여객터미널: a long building bowed in plan, its vaulted green roof, glass walls, two finger piers out to the apron with jet bridges;
   behind it the 교통센터, the silver stingray shell. Burning: fires along the roof, black columns of smoke */
function ygTerminal() {
  const cx = YG.tx, cz = YG.tz, Rp = 520, arc = 1.05, N = 28; // centre of the plan circle is on the landside (−x); the building faces the runways (+x)
  const glass = mat('ygglass', { map: 'ygGlass', color: 0xb8cad8, rough: 0.15, metal: 0.4 }), roof = mat('ygroof', { map: 'ygRoof', color: 0xffffff, rough: 0.5, metal: 0.35, side: THREE.DoubleSide }), white = mat('ygwhite', { color: 0xdfe1e2, rough: 0.6 });
  const ox = cx - Rp; // plan-circle centre
  const vault = (len, rad, m) => { const g = new THREE.CylinderGeometry(rad, rad, len, 16, 1, true, -Math.PI / 2, Math.PI); g.rotateZ(Math.PI / 2); g.scale(1, 0.32, 1); return new THREE.Mesh(g, m); }; // a half-cylinder lying along x, flattened
  for (let i = 0; i < N; i++) { const a0 = -arc / 2 + (i / N) * arc, a1 = a0 + arc / N, am = (a0 + a1) / 2, seg = Rp * (arc / N) + 0.6;
    const px = ox + Math.cos(am) * Rp, pz = cz + Math.sin(am) * Rp, rot = -am; const grp = new THREE.Group(); grp.position.set(px, YG.land, pz); grp.rotation.y = rot; G.staticRoot.add(grp);
    const box = new THREE.Mesh(boxGeo(76, 20, seg, 12), glass); box.position.y = 10; grp.add(box); box.rotation.y = Math.PI / 2;
    const v = vault(seg + 0.4, 46, roof); v.position.y = 20; v.rotation.y = Math.PI / 2; grp.add(v);
    const eave = new THREE.Mesh(boxGeo(4, 0.8, seg), white); eave.position.set(42, 19.6, 0); grp.add(eave);
    if (i % 3 === 1) { addEmitter(v3(px + rand(-20, 20), YG.land + 26, pz), 'fire', rand(2, 3), 18); if (i % 6 === 1) addEmitter(v3(px, YG.land + 34, pz), 'smoke', rand(7, 10), 2.4); } }
  // two finger piers reaching out towards the runway, each with a vault and jet bridges along both sides
  for (const off of [-0.3, 0.3]) { const am = off, px = ox + Math.cos(am) * Rp, pz = cz + Math.sin(am) * Rp, len = 300, rot = -am;
    const grp = new THREE.Group(); grp.position.set(px, YG.land, pz); grp.rotation.y = rot; G.staticRoot.add(grp);
    const b = new THREE.Mesh(boxGeo(len, 12, 34, 10), glass); b.position.set(len / 2 + 30, 6, 0); grp.add(b);
    const v = vault(len, 22, roof); v.position.set(len / 2 + 30, 12, 0); grp.add(v);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const jb = new THREE.Mesh(boxGeo(3.4, 3.2, 22), white); jb.position.set(70 + k * 42, 5, s * 28); jb.rotation.y = s * 0.2; grp.add(jb); } }
  // the 교통센터 behind: a long silver shell like a stingray, glass under its lip
  { const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2), mat('ygsilver', { color: 0xc9cfd4, rough: 0.25, metal: 0.55 })); sh.scale.set(150, 26, 70); sh.position.set(ox + Rp - 210, YG.land + 6, cz); G.staticRoot.add(sh);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), glass); gl.scale.set(140, 7, 62); gl.position.set(ox + Rp - 210, YG.land + 3.5, cz); G.staticRoot.add(gl);
    addEmitter(v3(ox + Rp - 210, YG.land + 30, cz + 20), 'smoke', 8, 2); }
  // the apron: planes at the piers, most of them burnt out, a couple still burning; tankers and tugs scattered
  addBox(cx + 190, YG.land - 0.02, cz, 280, 0.05, 760, mat('ygapron', { map: 'concrete', color: 0xa9a7a0 }), { collide: false, cast: false, tile: 6 });
  for (const off of [-0.3, 0.3]) for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const am = off, px = ox + Math.cos(am) * Rp, pz = cz + Math.sin(am) * Rp; const fx = Math.cos(-am), fz = -Math.sin(-am);
    const d = 90 + k * 55, x = px + fx * d - fz * s * 58, z = pz + fz * d + fx * s * 58; if (Math.random() < 0.85) ygAirliner(x, z, -am + (s > 0 ? Math.PI / 2 : -Math.PI / 2), { burnt: Math.random() < 0.6, fire: Math.random() < 0.45, tail: pick([0x1f5b8c, 0x2a6a50, 0x8a2a2a]), broken: Math.random() < 0.4 }); }
}
/* the runway beside the road: a long grooved strip with its edge lights, the parallel taxiway, burning wrecks across it */
function ygRunway() {
  const len = YG.air0 - YG.air1 + 200, cz = (YG.air0 + YG.air1) / 2;
  const rw = addMesh(boxGeo(60, 0.05, len), mat('ygrunway', { map: 'ygRunway', color: 0xffffff, rough: 0.8 }), YG.rx, YG.land + 0.03, cz, { cast: false }); { const uv = rw.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * len / 60); }
  addBox(YG.rx - 110, YG.land - 0.01, cz, 23, 0.04, len, mat('ygtaxi', { map: 'asphalt', color: 0x8a8a88 }), { collide: false, cast: false, tile: 6 });
  addBox(YG.rx - 45, YG.land - 0.015, cz, 400, 0.02, len, mat('yggrass', { color: 0x6b6a4e, rough: 1 }), { collide: false, cast: false });
  const lamp = mat('ygedge', { color: 0xfff3d0, emissive: 0xffe2a0, ei: 0.6 }); for (let z = YG.air0 + 40; z > YG.air1 - 60; z -= 30) for (const s of [-1, 1]) addBox(YG.rx + s * 31, YG.land, z, 0.4, 0.4, 0.4, lamp, { collide: false, cast: false });
  ygAirliner(YG.rx - 8, -820, 0.25, { burnt: true, fire: true, broken: true, tilt: 0.12 }); ygAirliner(YG.rx + 14, -1180, -0.4, { burnt: true, fire: true });
  // the perimeter: concrete-footed security fence with a barbed top along the road
  const post = MT.metal(), mesh = mat('ygfence', { color: 0x8a9096, rough: 0.6, metal: 0.4, transparent: true, opacity: 0.35 });
  for (let z = YG.air0; z > YG.air1; z -= 20) { const za = z, zb = z - 20, xa = ygCx(za) - 24, xb = ygCx(zb) - 24, L = Math.hypot(xb - xa, 20);
    addMesh(boxGeo(0.06, 2.6, L), mesh, (xa + xb) / 2, YG.land + 1.3, (za + zb) / 2, { cast: false, rot: [0, Math.atan2(xb - xa, zb - za), 0] });
    for (let k = 0; k < 2; k++) addBox(lerp(xa, xb, k / 2), YG.land, za - k * 10, 0.12, 3.0, 0.12, post, { collide: false });
    addCollider(Math.min(xa, xb) - 0.2, YG.land, zb, Math.max(xa, xb) + 0.2, YG.land + 2.6, za, { bullet: false }); } // the fence follows the road's bends, 24 m off its centre
}

/* ---------------- 파라다이스시티 ---------------- */
/* a glass tower bowed in plan, its upper floors stepping back one after another on the high end, the stone colonnade and the flags out front */
function ygParadise(x, z) {
  const glass = mat('ygparag', { map: 'ygGlass', color: 0xd0dde8, rough: 0.12, metal: 0.45 }), stone = mat('ygstone', { color: 0xd8d4cc, rough: 0.7 });
  const H = 56, R = 120, arc = 0.62, N = 20, ocx = x + R; // bowed toward the road
  for (let i = 0; i < N; i++) { const a = Math.PI - arc / 2 + (i + 0.5) / N * arc, seg = R * arc / N + 0.4, px = ocx + Math.cos(a) * R, pz = z + Math.sin(a) * R;
    const h = H - Math.max(0, (i - N * 0.55)) * 3.2; // the stepped crown at one end
    const m = new THREE.Mesh(boxGeo(22, h, seg, 10), glass); m.position.set(px, YG.land + h / 2, pz); m.rotation.y = -a; m.castShadow = true; G.staticRoot.add(m);
    if (i > N * 0.55) { const lip = new THREE.Mesh(boxGeo(23, 0.6, seg), stone); lip.position.set(px, YG.land + h, pz); lip.rotation.y = -a; G.staticRoot.add(lip); } }
  addCollider(x - 14, YG.land, z - 40, x + 14, YG.land + H, z + 40);
  addBox(x - 16, YG.land, z, 10, 8, 60, glass, { tile: 10 }); addBox(x - 21, YG.land + 8, z, 14, 0.8, 64, stone, { collide: false });
  for (let k = -2; k <= 2; k++) addBox(x - 27, YG.land, z + k * 12, 1.6, 8, 1.6, stone, { collide: false }); // the colonnade
  for (let k = 0; k < 3; k++) flagPole(x - 34, z - 20 + k * 4, 11, 'kr');
  signBoard(x - 11.2, YG.land + H - 6, z, 'PARADISE CITY', { w: 22, bg: '#1c2a38', fg: '#e8e0c8', ry: -Math.PI / 2, size: 54 });
  for (let k = 0; k < 10; k++) pine(x - 40 + rand(-3, 3), z - 50 + k * 10, rand(1, 1.3), false);
}

/* ---------------- 영종국제도시 ---------------- */
/* a white apartment tower: rendered walls with balcony bands, a dark roof plant, the block number high up on the gable */
function ygApt(x, z, h, rot = 0, o = {}) {
  const m = mat('ygapt', { map: 'ygApt', color: 0xffffff, rough: 0.8 }), w = o.w ?? 34, d = o.d ?? 15;
  const me = addBox(x, YG.land, z, w, h, d, m, { tile: 1, rotY: rot, collide: !rot }); if (rot) { const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)); addCollider(x - (w * c + d * s) / 2, YG.land, z - (w * s + d * c) / 2, x + (w * c + d * s) / 2, YG.land + h, z + (w * s + d * c) / 2); }
  { const uv = me.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 16, uv.getY(i) / 46.4); } // spans in metres → 16 m of width and 16 floors (46.4 m) per texture tile
  addBox(x, YG.land + h, z, w * 0.4, 3, d * 0.6, MT.concreteD(), { collide: false, rotY: rot });
  if (o.fire) { addEmitter(v3(x, YG.land + h * rand(0.4, 0.8), z), 'fire', 2, 14); addEmitter(v3(x, YG.land + h + 4, z), 'smoke', 4, 2); }
}

/* ---------------- 청라하늘대교 ---------------- */
/* white portal towers with their fans of stays, the single leaning pylon at the 영종 end, the deck on round piers, crash barriers */
function ygSkyBridge() {
  const white = mat('ygbw', { color: 0xf2f2ee, rough: 0.5 }), deckM = mat('ygdeck', { map: 'road', color: 0xffffff }), cab = mat('ygcab', { color: 0xe8ebee, rough: 0.4, metal: 0.4 }), under = mat('ygdecku', { color: 0xbdbdb8, rough: 0.7 });
  const z0 = YG.br0, z1 = YG.br1, W = 29;
  // the deck as ribbons that follow its profile; the girder under it
  for (const sd of [-1, 1]) roadRibbon(() => sd * 7, () => 13, z1, z0, { y: undefined, lift: 0.06, step: 6 });
  for (let z = z0; z > z1; z -= 20) { const y = ygDeckY(z - 10); addMesh(boxGeo(W, 2.4, 20.2), under, 0, y - 1.25, z - 10, { cast: true, rot: [Math.atan2((ygDeckY(z - 20) ?? y) - (ygDeckY(z) ?? y), 20), 0, 0] });
    for (const s of [-1, 1]) { addBox(s * 14.2, y, z - 10, 0.5, 1.1, 20.2, white, { collide: true, tile: 2 }); addBox(s * 14.2, y + 1.1, z - 10, 0.15, 0.12, 20.2, MT.metal(), { collide: false }); } // barriers: nobody walks off
    addBox(0, y, z - 10, 0.7, 0.9, 20.2, MT.concrete(), { collide: false, tile: 2 }); }
  // round piers down to the water every 60 m away from the towers
  for (let z = z0 - 60; z > z1 + 40; z -= 60) { if (Math.abs(z - YG.t1) < 60 || Math.abs(z - YG.t2) < 60 || Math.abs(z - YG.pyl) < 40) continue; const y = ygDeckY(z); for (const s of [-1, 1]) addMesh(new THREE.CylinderGeometry(2.2, 2.6, y + 8, 14), white, s * 8, (y - 8) / 2 - 1.3, z, { cast: true }); addBox(0, y - 4.4, z, 22, 1.8, 5, white, { collide: false }); }
  // the two portal towers: legs outside the deck, a deep cross beam at the top (where the observation deck sits on the first)
  const tower = (z, h) => { const y0 = -6; for (const s of [-1, 1]) { addBox(s * 17.5, y0, z, 4.2, h - y0, 5.6, white, { tile: 4 }); addBox(s * 17.5, y0, z, 9, 6, 12, white, { collide: false }); }
    addBox(0, h - 7, z, 39.2, 7, 6, white, { collide: false, tile: 3 }); if (z === YG.t1) { addBox(0, h - 9.5, z, 30, 2.6, 7, mat('ygobs', { color: 0x223040, rough: 0.1, metal: 0.6 }), { collide: false }); } // the glazed observation deck
    addBox(0, ygDeckY(z) - 3.5, z, 39, 2.8, 6, white, { collide: false });
    // stays: fans from each leg down to both edges of the deck, either side of the tower
    for (const s of [-1, 1]) for (const dir of [-1, 1]) for (let k = 1; k <= 11; k++) { const zz = z + dir * k * 15.5, yt = h - 10 - k * 3.6, ya = ygDeckY(zz) + 0.6; const a = v3(s * 17.5, yt, z), b = v3(s * 14.6, ya, zz); const L = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, L, 5), cab); c.position.copy(mid); c.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); G.staticRoot.add(c); } };
  tower(YG.t1, 180); tower(YG.t2, 150);
  // the single pylon at the 영종 end, leaning back towards the island, with one plane of stays to the span
  { const z = YG.pyl, h = 110, lean = 0.16; const g = new THREE.Mesh(boxGeo(5, h, 7, 4), white); g.position.set(0, h / 2 - 4, z + Math.sin(lean) * h / 2); g.rotation.x = lean; g.castShadow = true; G.staticRoot.add(g);
    const top = v3(0, h - 6, z + Math.sin(lean) * h); for (let k = 1; k <= 12; k++) for (const s of [-1, 1]) { const zz = z - k * 13, b = v3(s * 1.2, ygDeckY(zz) + 0.6, zz), a = top.clone().add(v3(s * 0.6, -k * 2.8, 0)); const L = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, L, 5), cab); c.position.copy(mid); c.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); G.staticRoot.add(c); } }
  // lamp posts along the median
  for (let z = z0 - 10; z > z1; z -= 40) { const y = ygDeckY(z); addBox(0, y + 0.9, z, 0.22, 8.5, 0.22, MT.metal(), { collide: false }); for (const s of [-1, 1]) addBox(s * 1.6, y + 9.2, z, 3.2, 0.1, 0.1, MT.metal(), { collide: false }); }
}
/* 영종대교 across the water to the north: a self-anchored suspension span and its truss approaches; the middle has gone into the
   strait — the deck torn off at both ends, a main cable hanging in the sea. Far off, so it is drawn through a haze of its own */
function ygYeongjongBridge() {
  const fogC = new THREE.Color(G.env.fog), haze = (c, k = 0.42) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(fogC, k), roughness: 0.7, fog: false });
  const white = haze(0xe8e8e2), grey = haze(0x9a9a96, 0.5), x = YG.yjx, za = -2050, zb = -3550, zt1 = -2600, zt2 = -3000, H = 26, TH = 105;
  const deck = (z0, z1) => { const m = new THREE.Mesh(boxGeo(30, 6, z0 - z1), grey); m.position.set(x, H, (z0 + z1) / 2); G.world.add(m); const t = new THREE.Mesh(boxGeo(30, 1, z0 - z1), white); t.position.set(x, H + 3.4, (z0 + z1) / 2); G.world.add(t); };
  deck(za, zt1 + 40); deck(zt2 - 40, zb); // the approaches still stand
  // the broken ends: deck sections hanging down into the water
  for (const [z, s] of [[zt1 + 40, -1], [zt2 - 40, 1]]) { const m = new THREE.Mesh(boxGeo(30, 6, 90), grey); m.position.set(x, H - 20, z + s * 40); m.rotation.x = s * 0.55; G.world.add(m); }
  for (let z = za; z > zb; z -= 70) { if (z < zt1 + 30 && z > zt2 - 30) continue; const p = new THREE.Mesh(boxGeo(6, H + 8, 6), white); p.position.set(x, (H - 8) / 2, z); G.world.add(p); }
  for (const zt of [zt1, zt2]) for (const s of [-1, 1]) { const t = new THREE.Mesh(boxGeo(5, TH + 8, 6), white); t.position.set(x + s * 13, (TH - 8) / 2, zt); G.world.add(t); }
  for (const zt of [zt1, zt2]) { const b = new THREE.Mesh(boxGeo(32, 4, 6), white); b.position.set(x, TH - 6, zt); G.world.add(b); }
  // main cables: from each tower top back to the deck anchors still in place; across the gone middle only a snapped length trailing into the sea
  const cable = (pts) => { const curve = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.9, 6, false), white); G.world.add(m); };
  for (const s of [-1, 1]) { cable([v3(x + s * 13, TH, zt1), v3(x + s * 13, H + 30, (zt1 + za) / 2 + 120), v3(x + s * 13, H + 4, za + 40)]); cable([v3(x + s * 13, TH, zt2), v3(x + s * 13, H + 30, (zt2 + zb) / 2 - 120), v3(x + s * 13, H + 4, zb - 40)]);
    cable([v3(x + s * 13, TH, zt1), v3(x + s * 13 + s * 8, 50, zt1 - 90), v3(x + s * 13 + s * 14, 2, zt1 - 150)]); }
  for (const zt of [zt1, zt2]) addEmitter(v3(x, H + 4, zt + (zt === zt1 ? 30 : -30)), 'smoke', 8, 1.6);
}

/* ---------------- 용유도 해변 ---------------- */
/* a beach-front pension: two or three floors of render, a coloured roof, a sign for the raw-fish restaurant on the ground floor */
function ygPension(x, z, o = {}) {
  const w = o.w ?? rand(10, 15), d = o.d ?? rand(9, 12), fl = o.fl ?? randi(2, 3), h = fl * 3.1;
  building(x, z, w, d, h, { hue: pick([30, 40, 200, 20]), lit: 0.02, broken: 0.5 });
  addBox(x, G.groundAt(x, z) + h + 0.6, z, w + 0.8, 0.5, d + 0.8, mat('ygroofc' + (o.col ?? 0), { color: pick([0x3d6e8c, 0xa04434, 0x4e7a46, 0x8a6a3a]), rough: 0.7 }), { collide: false });
  signBoard(x, G.groundAt(x, z) + 2.4, z + d / 2 + 0.06, o.sign ?? pick(['바다횟집', '용유펜션', '조개구이', '해변식당', '갯벌체험', '노을펜션']), { w: Math.min(w - 1, 7), bg: pick(['#c8282a', '#1e5aa0', '#e0a020', '#2a8a4a']), size: 60 });
}

/* ---------------- the whole map ---------------- */
function buildYongyu() {
  ygTex(); G.groundAt = ygBase;
  buildTerrain(5200, 470, 'sand', 6, 0xc4bca6, 0, -1500);
  waterPlane(0, -1500, 6000, 5200, 0, 0x3a5866, true); G.waterY = 0;
  buildMountains(2600, 30, 0x5a6458, 60, 160, false, 0, -1500);
  { const base = G.groundAt; G.groundAt = (x, z) => { const d = ygDeckY(z); return d !== null && Math.abs(x) < 14.4 ? d : base(x, z); }; } // the bridge deck is the ground for whoever is on it
  // the beach: wet sand, foam, the junk of a fight; the dune line where the defenders dug in
  landingDressing({ xMin: -150, xMax: 160, zWater: YG.water - 4, zWall: YG.beachTop, smokeZ: -440 });
  for (const [x, z] of [[-12, -410], [52, -410]]) { const y = G.groundAt(x, z); addBox(x, y, z - 2, 9, 2.6, 6, mat('ygpill', { map: 'concrete', color: 0x86827a }), { tile: 2 }); addBox(x, y + 1.3, z + 1.05, 6, 0.5, 0.1, MT.dark(), { collide: false }); } // two pillboxes on the dune
  for (let i = 0; i < 5; i++) duneTrench(-130 + i * 60, -90 + i * 60, -414);
  for (let i = 0; i < 26; i++) crushable(rand(-120, 130), rand(-392, -350), pick(['hedgehog', 'tooth', 'tetra']));
  for (let i = 0; i < 12; i++) crushable(-130 + i * 23, -398, 'wire', { len: 18 });
  // the pension strip along the coast road
  roadStrip(0, YG.road0, 10, 360, Math.PI / 2);
  for (let x = -150; x < 160; x += rand(17, 24)) { if (Math.abs(x) < 16 || (x > 64 && x < 98)) continue; ygPension(x, YG.road0 - 16 - rand(0, 4), { col: Math.round(x) }); } // (the gap at x 64..98 is the pension that comes down in the fight)
  for (let x = -160; x < 170; x += 40) addBox(x, G.groundAt(x, YG.road0 - 6.5), YG.road0 - 6.5, 0.2, 7, 0.2, MT.metal(), { collide: false }); // lamps on the town side of the coast road, clear of the lanes the armour comes up
  // the main road north-east, bending after the map: two carriageways and a median, lamps both sides
  for (const s of [-1, 1]) roadRibbon((z) => ygCx(z) + s * 6.5, () => 11, YG.br0 - 4, YG.road0 + 4, { lift: 0.06, step: 5 });
  for (let z = YG.road0 - 10; z > YG.br0 + 10; z -= 20) addBox(ygCx(z - 10), YG.land, z - 10, 0.6, 0.8, 20.4, MT.concrete(), { collide: false, tile: 3, rotY: ygYaw(z - 10) });
  for (let z = YG.road0 - 20; z > YG.br0; z -= 36) for (const s of [-1, 1]) addBox(ygCx(z) + s * 13.5, YG.land, z, 0.22, 9, 0.22, MT.metal(), { collide: false });
  ygRunway(); ygTerminal(); ygParadise(ygCx(YG.para) + 92, YG.para);
  // pine belts and low scrub off the road
  for (let i = 0; i < 160; i++) { const z = rand(YG.air1, YG.road0 - 30), s = Math.random() < 0.6 ? 1 : -1, x = ygCx(z) + (s > 0 ? rand(20, 34) : -rand(30, 40)); if (Math.random() < 0.7) pine(x, z, rand(0.9, 1.3), false); } // the right verge, and beyond the fence on the left
  // 영종국제도시: white towers in blocks either side of the bending boulevard, its paved verges
  for (let z = YG.city0 - 20; z > YG.city1 + 40; z -= rand(48, 60)) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const zz = z + rand(-8, 8), x = ygCx(zz) + s * (46 + k * 55 + rand(-6, 6)); ygApt(x, zz, rand(70, 105), 0, { fire: Math.random() < 0.2 }); }
  roadRibbon((z) => ygCx(z), () => 60, YG.city1, YG.city0, { lift: 0.03, step: 6, mat: MT.concrete() });
  // 청라 across the strait: towers along the shore, the city lit by fires
  for (let i = 0; i < 70; i++) { const x = rand(-420, 420), z = rand(YG.ch0 - 60, YG.ch0 - 520); if (Math.abs(x) < 26) continue; ygApt(x, z, rand(60, 150), 0, { fire: Math.random() < 0.25, w: rand(28, 40) }); }
  for (const s of [-1, 1]) roadStrip(s * 6.5, (YG.br1 + YG.end - 200) / 2, 11, YG.br1 - YG.end + 200);
  ygSkyBridge(); ygYeongjongBridge();
}
