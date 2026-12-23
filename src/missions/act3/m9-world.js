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
  { const hd = Math.hypot(x - 235, (z + 650) * 0.85); if (hd < 175) y += 68 * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * hd / 175), 1.3) * (1 + 0.1 * Math.sin(x * 0.05) * Math.sin(z * 0.04)); } // the little wooded mountain behind the landing beach, as on the map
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
  /* more apartment facades so the blocks are not all one building: cream with brown frames, pale grey with deep glass balconies,
     warm white with pale-green glass, a newer tower in grey with full-height glazing */
  const aptVar = (key, wall, band, glass, cols, broke) => { TX[key] = canvasTex(256, 512, (c, w, h) => { c.fillStyle = wall; c.fillRect(0, 0, w, h);
    for (let f = 0; f < 16; f++) { const y = f * 32; c.fillStyle = band; c.fillRect(0, y + 22, w, 6);
      for (let k = 0; k < cols; k++) { const cw = (w - 16) / cols, x = 8 + k * cw + 3; c.fillStyle = Math.random() < broke ? '#141210' : glass(); c.fillRect(x, y + 4, cw - 6, 17); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y + 4, cw - 6, 1); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + (cw - 6) / 2, y + 4, 1, 17); } } }); };
  aptVar('ygApt1', '#ece2cf', '#b89a78', () => `rgb(${randi(64, 84)},${randi(72, 90)},${randi(84, 100)})`, 4, 0.07);
  aptVar('ygApt2', '#d9dcdf', '#9aa2aa', () => `rgb(${randi(34, 52)},${randi(52, 70)},${randi(78, 98)})`, 3, 0.08);
  aptVar('ygApt3', '#f3f1ea', '#cfd8cf', () => `rgb(${randi(80, 104)},${randi(108, 128)},${randi(108, 124)})`, 5, 0.06);
  aptVar('ygApt4', '#b9bec4', '#8c939a', () => `rgb(${randi(46, 66)},${randi(64, 82)},${randi(84, 104)})`, 2, 0.05);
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
    if (i % 5 === 2) ygSmoke(px + rand(-10, 10), YG.land + 22, pz, { w: rand(30, 40), h: rand(360, 440), flames: 9 }); // the terminal ablaze along its length, black columns into the clouds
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
    addEmitter(v3(ox + Rp - 210, YG.land + 30, cz + 20), 'smoke', 8, 2); ygSmoke(ox + Rp - 190, YG.land + 24, cz + 30, { w: 36, h: 400 }); }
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
  const lamp = mat('ygedge', { color: 0xfff3d0, emissive: 0xffe2a0, ei: 0.6 }); for (let z = YG.air0 + 40; z > YG.air1 - 60; z -= 30) for (const s of [-1, 1]) addBox(YG.rx + s * 31, YG.land, z, 0.4, 0.4, 0.4, lamp, { collide: false, cast: false });
  ygAirliner(YG.rx - 8, -820, 0.25, { burnt: true, fire: true, broken: true, tilt: 0.12 }); ygAirliner(YG.rx + 14, -1180, -0.4, { burnt: true, fire: true });
  ygSmoke(YG.rx - 8, YG.land + 2, -820, { w: 18, h: 300 }); ygSmoke(YG.rx + 14, YG.land + 2, -1180, { w: 18, h: 280 }); // the wrecks on the runway
  ygSmoke(YG.tx + 200, YG.land + 2, -880, { w: 26, h: 340 }); ygSmoke(YG.tx + 240, YG.land + 2, -1150, { w: 24, h: 320 }); // planes burning on the apron
  // the airport fuel farm beyond the terminal: round tanks, two of them gone up, the biggest column of all
  { const tm = mat('ygftank', { color: 0xd8d8d2, rough: 0.6 }), fx = YG.tx - 160, fz = -1330; for (let i = 0; i < 6; i++) { const x = fx + (i % 3) * 46, z = fz + Math.floor(i / 3) * 46, burnt = i === 1 || i === 4;
      addMesh(new THREE.CylinderGeometry(17, 17, burnt ? 7 : 16, 24), burnt ? MT.burnt() : tm, x, YG.land + (burnt ? 3.5 : 8), z); }
    ygSmoke(fx + 46, YG.land + 6, fz, { w: 48, h: 520, flames: 12, speed: 11 }); ygSmoke(fx + 46, YG.land + 6, fz + 46, { w: 40, h: 480, flames: 10, speed: 10 }); }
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
/* an apartment block, in one of several looks (o.tex picks a facade, o.shape 'slab' | 'step' | 'plus'): the facade, the block number
   painted big on the end walls, a coloured stripe up each end, a crown on the roof (a plant-room box, a gable frame, a lattice crown
   or a lit brand sign), sometimes a two-storey glass shop podium at the foot */
const YG_BRANDS = ['하늘채움', '오션시티', '센트럴힐', '바다마을', '스카이뷰', '리버포레', '하늘도시', '청라마루'];
const YG_NUMT = {};
const YG_NUMMAT = {}; function ygNumMat(n) { return YG_NUMMAT[n] ||= new THREE.MeshStandardMaterial({ map: ygNumTex(n), transparent: true, roughness: 0.8 }); }
function ygNumTex(n) { return YG_NUMT[n] ||= canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#4a5a6a'; c.font = signFont(96, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), w / 2, h / 2 + 4); }); }
let ygAptN = 0;
function ygApt(x, z, h, rot = 0, o = {}) {
  const ti = o.tex ?? randi(0, 4), key = ti ? 'ygApt' + ti : 'ygApt', m = mat('ygapt' + ti, { map: key, color: 0xffffff, rough: 0.8 }), w = o.w ?? (rot ? 34 : rand(30, 44)), d = o.d ?? 15;
  const uvFix = (me) => { const uv = me.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 16, uv.getY(i) / 46.4); }; // spans in metres → 16 m of width and 16 floors (46.4 m) per texture tile
  if (rot) { const me = addBox(x, YG.land, z, w, h, d, m, { tile: 1, rotY: rot, collide: false }); uvFix(me); const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)); addCollider(x - (w * c + d * s) / 2, YG.land, z - (w * s + d * c) / 2, x + (w * c + d * s) / 2, YG.land + h, z + (w * s + d * c) / 2);
    addBox(x, YG.land + h, z, w * 0.4, 3, d * 0.6, MT.concreteD(), { collide: false, rotY: rot }); if (o.fire) { addEmitter(v3(x, YG.land + h * rand(0.4, 0.8), z), 'fire', 2, 14); addEmitter(v3(x, YG.land + h + 4, z), 'smoke', 4, 2); } return; }
  const shape = o.shape ?? (Math.random() < 0.3 ? 'step' : 'slab'), y0 = YG.land; let top = h;
  if (shape === 'plus') { const a = Math.max(20, Math.min(w, 26)); for (const [bw, bd] of [[a, 13], [13, a]]) uvFix(addBox(x, y0, z, bw, h, bd, m, { tile: 1 })); }
  else if (shape === 'step') { const h2 = h * rand(0.72, 0.86), side = Math.random() < 0.5 ? -1 : 1; uvFix(addBox(x - side * w * 0.2, y0, z, w * 0.6, h, d, m, { tile: 1 })); uvFix(addBox(x + side * w * 0.3, y0, z, w * 0.4, h2, d, m, { tile: 1 })); }
  else uvFix(addBox(x, y0, z, w, h, d, m, { tile: 1 }));
  const n = 101 + (ygAptN++ % 28), hw = shape === 'plus' ? Math.max(20, Math.min(w, 26)) / 2 : w / 2;
  // the block number on both end walls, and the stripe of colour up the middle of each end
  const stripe = mat('ygstripe' + (n % 4), { color: [0x2f6aa8, 0x3a8a5a, 0xd07a2a, 0xa83a3a][n % 4], rough: 0.7 });
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), ygNumMat(n)); pl.position.set(x + s * (hw + 0.06), y0 + top - 6, z); pl.rotation.y = s * Math.PI / 2; G.staticRoot.add(pl); /* one material per number, merged with the static world */
    if (shape !== 'plus') addBox(x + s * (hw + 0.05), y0, z, 0.1, top - 9, 2.2, stripe, { collide: false, cast: false }); }
  // the crown
  const cr = Math.random(), roofY = y0 + (shape === 'step' ? h : top);
  if (cr < 0.3) addBox(x, roofY, z, hw * 0.8, 3, d * 0.6, MT.concreteD(), { collide: false });
  else if (cr < 0.55) { const fm = mat('ygcrown', { color: 0xe8e8e4, rough: 0.6 }); for (const s of [-1, 1]) addBox(x + s * hw * 0.25, roofY, z, hw * 0.62, 0.6, d + 0.6, fm, { collide: false, rotY: 0 }), addMesh(boxGeo(0.6, 6, d + 0.6), fm, x + s * hw * 0.55, roofY + 3, z, { rot: [0, 0, s * 0.5] }); }
  else if (cr < 0.8) { const fm = mat('ygcrown2', { color: 0xdfe3e6, rough: 0.5, metal: 0.3 }); for (let k = -2; k <= 2; k++) addBox(x + k * hw * 0.35, roofY, z + d / 2 - 0.3, 0.4, 7, 0.4, fm, { collide: false }); addBox(x, roofY + 7, z + d / 2 - 0.3, hw * 1.5, 0.5, 0.4, fm, { collide: false }); }
  else { const name = ygUniq(['파크', '힐스', '시티', '타운', '리버뷰', '오션뷰', '하임', '마을', '센트럴', '포레'], YG_PRE, ''); if (name) { const t = YG_NUMT['b' + name] ||= canvasTex(512, 128, (c, cw, ch) => { c.clearRect(0, 0, cw, ch); c.fillStyle = '#ffffff'; c.font = signFont(88, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, cw / 2, ch / 2 + 4); });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.4, hw * 0.35), new THREE.MeshStandardMaterial({ map: t, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.4 })); sm.position.set(x, roofY + 3, z + d / 2 + 0.2); G.world.add(sm); addBox(x, roofY, z, hw * 1.4, 1.2, 1, MT.concreteD(), { collide: false }); } }
  // a glass shop podium at the foot of some of them
  if (o.podium ?? Math.random() < 0.3) { addBox(x, y0, z, hw * 2 + 2, 6.4, d + 2, mat('ygpod', { map: 'ygGlass', color: 0xc8d4dc, rough: 0.2, metal: 0.3 }), { tile: 6 }); addBox(x, y0 + 6.4, z, hw * 2 + 2.4, 0.5, d + 2.4, MT.concreteD(), { collide: false }); }
  if (o.fire) { addEmitter(v3(x, y0 + h * rand(0.4, 0.8), z), 'fire', 2, 14); addEmitter(v3(x, y0 + h + 4, z), 'smoke', 4, 2); }
}

/* ---------------- 청라하늘대교 ---------------- */
/* white portal towers with their fans of stays, the single leaning pylon at the 영종 end, the deck on round piers, crash barriers */
/* one run of bridge parapet: a concrete kerb wall, steel posts every 2.5 m, a round top rail and a mid rail */
function ygPar(s, y, za, zb, parM, posts) { const L = za - zb, zc = (za + zb) / 2, ya = ygDeckY(za) ?? y, yb = ygDeckY(zb) ?? y, ym = (ya + yb) / 2, rx = Math.atan2(yb - ya, L);
  /* laid along the deck's rise, not level: each run is pitched to the deck so the joints meet and the line follows the curve */
  const run = (x, h, w, dy, m, tile) => addMesh(boxGeo(w, h, L + 0.1, tile), m, x, ym + dy + h / 2, zc, { rot: [rx, 0, 0] });
  run(s * 14.3, 0.45, 0.5, 0, parM, 2); run(s * 14.4, 0.35, 0.3, 0.45, parM, 2); run(s * 14.45, 0.1, 0.12, 1.25, MT.metal(), 0); run(s * 14.45, 0.06, 0.06, 0.98, MT.metal(), 0);
  for (let zz = za - 0.3; zz > zb; zz -= 2.5) posts.push([s * 14.45, (ygDeckY(zz) ?? y) + 0.8, zz]);
  for (let k = 0; k < 4; k++) { const z1 = za - k * L / 4, z2 = za - (k + 1) * L / 4, y1 = ygDeckY(z1) ?? y, y2 = ygDeckY(z2) ?? y; addCollider(s * 14.3 - 0.3, Math.min(y1, y2), z2, s * 14.45 + 0.2, Math.max(y1, y2) + 1.3, z1); } }
function ygSkyBridge() {
  const white = mat('ygbw', { color: 0xf2f2ee, rough: 0.5 }), deckM = mat('ygdeck', { map: 'road', color: 0xffffff }), cab = mat('ygcab', { color: 0xe8ebee, rough: 0.4, metal: 0.4 }), under = mat('ygdecku', { color: 0xbdbdb8, rough: 0.7 });
  const z0 = YG.br0, z1 = YG.br1, W = 29; const posts = [], parM = mat('ygparapet', { map: 'concrete', color: 0xd8d8d2, rough: 0.85 });
  // the deck as ribbons that follow its profile; the girder under it
  for (const sd of [-1, 1]) roadRibbon(() => sd * 7, () => 13, z1, z0, { y: undefined, lift: 0.06, step: 6, mat: MT.roadDiv(sd < 0) });
  for (let z = z0; z > z1; z -= 20) { const y = ygDeckY(z - 10); addMesh(boxGeo(W, 2.4, 20.2), under, 0, y - 1.25, z - 10, { cast: true, rot: [Math.atan2((ygDeckY(z - 20) ?? y) - (ygDeckY(z) ?? y), 20), 0, 0] });
    for (const s of [-1, 1]) { if (s > 0 && z - 20 < YG_UD.lz && z > YG_UD.lz) { ygPar(s, y, z, YG_UD.lz + 0.8, parM, posts); ygPar(s, y, YG_UD.lz - 0.8, z - 20, parM, posts); } else ygPar(s, y, z, z - 20, parM, posts); } // (a gap in the right-hand parapet where the inspection ladder goes over the side)
    { const ya = ygDeckY(z) ?? y, yb = ygDeckY(z - 20) ?? y, ym = (ya + yb) / 2, rot = [Math.atan2(yb - ya, 20), 0, 0]; addMesh(boxGeo(0.82, 0.32, 20.2, 2), parM, 0, ym + 0.16, z - 10, { rot }); addMesh(boxGeo(0.38, 0.6, 20.2, 2), parM, 0, ym + 0.62, z - 10, { rot }); addMesh(boxGeo(0.06, 0.5, 20.2), mat('ygglare', { color: 0x4a5a4a, rough: 0.8 }), 0, ym + 1.17, z - 10, { rot }); } } // the median: a jersey-profile concrete wall with a glare screen on top, pitched with the deck
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), MT.metal(), posts.length), o = new THREE.Object3D(); posts.forEach(([px, py, pz], i) => { o.position.set(px, py, pz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; G.world.add(im); }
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
/* 영종대교 across the water to the north: a self-anchored suspension span and its truss approaches. It stands whole until the
   enemy blows it as we come onto 청라하늘대교 (G.yjCollapse): charges ripple along the main span, the deck breaks into sections that
   drop into the strait, the cables part and their pull drags the second tower over into the sea, great columns of water and smoke.
   After that the torn ends, the debris and the trailing cables (built now, hidden) are what is left. Far off, so drawn in its own haze */
function ygYeongjongBridge() {
  const fogC = new THREE.Color(G.env.fog), haze = (c, k = 0.42) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(fogC, k), roughness: 0.7, fog: false });
  const white = haze(0xe8e8e2), grey = haze(0x9a9a96, 0.5), x = YG.yjx, za = -2050, zb = -3550, zt1 = -2600, zt2 = -3000, H = 26, TH = 105;
  const broken = new THREE.Group(); broken.visible = false; G.world.add(broken); const mid = new THREE.Group(); G.world.add(mid);
  const t2 = new THREE.Group(); t2.position.set(x, 0, zt2); G.world.add(t2); // the second tower, pivoting at its foot
  const deck = (z0, z1, par = G.world) => { const g = new THREE.Group(); const m = new THREE.Mesh(boxGeo(30, 6, z0 - z1), grey); m.position.set(x, H, (z0 + z1) / 2); g.add(m); const t = new THREE.Mesh(boxGeo(30, 1, z0 - z1), white); t.position.set(x, H + 3.4, (z0 + z1) / 2); g.add(t); par.add(g); return g; };
  deck(za, zt1 + 40); deck(zt2 - 40, zb); // the approaches
  const midSecs = []; for (let k = 0; k < 6; k++) { const z0 = zt1 + 40 - k * 80, z1 = Math.max(zt2 - 40, z0 - 80), g = new THREE.Group(); g.position.set(x, H, (z0 + z1) / 2); const m = new THREE.Mesh(boxGeo(30, 6, z0 - z1), grey); g.add(m); const t = new THREE.Mesh(boxGeo(30, 1, z0 - z1), white); t.position.y = 3.4; g.add(t); mid.add(g); midSecs.push(g); } // the main span in six sections, each pivoting on its own centre
  const dark = haze(0x4a4846, 0.45), rust = haze(0x6a4a36, 0.45), add = (geo, m, px, py, pz, rx = 0, ry = 0, rz = 0, par = broken) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  // the torn ends that will be left: sections hinged off each approach, girders and rebar out of the break
  for (const [z0, s] of [[zt1 + 40, -1], [zt2 - 40, 1]]) {
    let pz = z0, py = H; const segs = s < 0 ? [[26, 0.22, 0.04], [24, 0.55, -0.07], [30, 1.05, 0.11]] : [[22, 0.3, -0.05], [34, 0.8, 0.08]];
    for (const [len, a, roll] of segs) { const dz = Math.cos(a) * len, dy = Math.sin(a) * len, cz = pz + s * dz / 2, cy = py - dy / 2; add(boxGeo(30 - Math.random() * 4, 5, len), grey, x + rand(-1.5, 1.5), cy - 1, cz, s * a, 0, roll); add(boxGeo(26, 0.6, len * 0.9), dark, x, cy + 1.7, cz, s * a, 0, roll * 1.5); pz += s * dz; py -= dy; if (py < -2) break; }
    for (let k = 0; k < 9; k++) { const gx = x - 13 + k * 3.25, gl = rand(5, 16), ga = rand(0.15, 1.1); add(boxGeo(0.5, 1.6, gl), rust, gx, H - 2 - Math.sin(ga) * gl / 2, z0 + s * Math.cos(ga) * gl / 2, s * ga, rand(-0.15, 0.15), rand(-0.2, 0.2)); }
    for (let k = 0; k < 24; k++) add(boxGeo(0.12, 0.12, rand(2, 5)), rust, x + rand(-14, 14), H + rand(-1, 2), z0 + s * rand(0.5, 2), s * rand(0.2, 1.3), rand(-0.4, 0.4), 0); }
  // what came down: lumps of deck in the water, clear of the lane the ships take through the gap (z -2690..-2930)
  for (let i = 0; i < 16; i++) { let zz = rand(zt2 - 20, zt1 + 20); if (zz < -2690 && zz > -2930) zz = zz > -2810 ? rand(-2690, zt1 + 20) : rand(zt2 - 20, -2930); const big = i < 8, l = big ? rand(16, 40) : rand(4, 10);
    add(boxGeo(big ? rand(14, 30) : rand(3, 8), big ? 5 : rand(1.5, 3), l), Math.random() < 0.7 ? grey : dark, x + rand(-30, 30), big ? rand(-3, 2) : rand(-1, 0.6), zz, rand(-0.7, 0.7) + (big && Math.random() < 0.4 ? 1.2 : 0), rand(-0.6, 0.6), rand(-0.4, 0.4)); }
  // piers and the first tower stand throughout; the second tower is its own piece
  for (let z = za; z > zb; z -= 70) { if (z < zt1 + 30 && z > zt2 - 30) continue; const p = new THREE.Mesh(boxGeo(6, H + 8, 6), white); p.position.set(x, (H - 8) / 2, z); G.world.add(p); }
  for (const s of [-1, 1]) { const t = new THREE.Mesh(boxGeo(5, TH + 8, 6), white); t.position.set(x + s * 13, (TH - 8) / 2, zt1); G.world.add(t); const u = new THREE.Mesh(boxGeo(5, TH + 8, 6), white); u.position.set(s * 13, (TH - 8) / 2, 0); t2.add(u); }
  { const b = new THREE.Mesh(boxGeo(32, 4, 6), white); b.position.set(x, TH - 6, zt1); G.world.add(b); const c = new THREE.Mesh(boxGeo(32, 4, 6), white); c.position.set(0, TH - 6, 0); t2.add(c); }
  // main cables and hangers: over the approaches (stay), over the main span (go with it), and the snapped lengths left trailing (hidden till then)
  const hang = { keep: [], mid: [], torn: [] };
  const cable = (pts, kind, par) => { const curve = new THREE.CatmullRomCurve3(pts); par.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.9, 6, false), white));
    for (let i = 1; i < 34; i++) { const p = curve.getPoint(i / 34); if (kind === 'torn') { if (Math.random() < 0.6) hang.torn.push([p.x + rand(-1, 1), p.y, p.z, rand(4, 14), rand(-0.3, 0.3)]); } else if (p.y > H + 5) hang[kind].push([p.x, p.y, p.z, p.y - (H + 3.4), 0]); } };
  for (const s of [-1, 1]) { cable([v3(x + s * 13, TH, zt1), v3(x + s * 13, H + 30, (zt1 + za) / 2 + 120), v3(x + s * 13, H + 4, za + 40)], 'keep', G.world); cable([v3(x + s * 13, TH, zt2), v3(x + s * 13, H + 30, (zt2 + zb) / 2 - 120), v3(x + s * 13, H + 4, zb - 40)], 'keep', G.world);
    cable([v3(x + s * 13, TH, zt1), v3(x + s * 13, H + 8, (zt1 + zt2) / 2), v3(x + s * 13, TH, zt2)], 'mid', mid);
    cable([v3(x + s * 13, TH, zt1), v3(x + s * 13 + s * 8, 50, zt1 - 90), v3(x + s * 13 + s * 14, 2, zt1 - 150)], 'torn', broken); }
  const inst = (list, par) => { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 4), white, Math.max(1, list.length)), o = new THREE.Object3D(); list.forEach(([hx, hy, hz, len, tilt], i) => { o.position.set(hx, hy - len / 2, hz); o.rotation.set(tilt, 0, tilt * 0.5); o.scale.set(1, len, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); par.add(im); };
  inst(hang.keep, G.world); inst(hang.mid, mid); inst(hang.torn, broken);
  G.yjBridge = { x, zt1, zt2, H, TH, mid, midSecs, broken, t2 };
}
/* the blowing of 영종대교 */
function ygYjCollapse(S) {
  const B = G.yjBridge; if (!B || B.down) return; B.down = true; G.yjDownT = G.time;
  /* first the det cord: a ripple of small white pops running the length of the span and up the towers, then the real thing */
  for (let k = 0; k < 16; k++) S.later(k * 0.04, () => { const p = v3(B.x + rand(-13, 13), B.H + rand(-3, 4), B.zt1 + 40 - k * 30); flashLight(p, 0xfff0d0, 600, 900, 0.12); for (let i = 0; i < 14; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, vx: rand(-14, 14), vy: rand(-6, 14), vz: rand(-14, 14), life: rand(0.2, 0.5), size: rand(3, 6), size1: 1, alpha: 1, color: [1, 0.95, 0.8], color1: [1, 0.5, 0.1] }); });
  S.later(0.75, () => ygYjBlow(S));
}
/* the span going up: in slow motion for a moment, a white flash, a dome of condensation and a ring racing out over the water; the sound
   and the pressure wave reach us after the light; burning wreckage rains into the strait on long smoke trails */
function ygYjBlow(S) {
  const B = G.yjBridge;
  S.slowmo(0.35, 1.1); S.white(0.9); G.shake += 0.6;
  /* the fireball has to read from a kilometre and more away: a wall of flame the length of the span, rolling up into a black mushroom */
  for (let k = 0; k < 6; k++) { const p = v3(B.x + rand(-8, 8), B.H, B.zt1 - 20 - k * 70);
    for (let i = 0; i < 50; i++) particle({ add: i < 26, x: p.x + rand(-15, 15), y: p.y + rand(-4, 10), z: p.z + rand(-25, 25), vx: rand(-30, 30), vy: rand(8, 60), vz: rand(-30, 30), life: rand(2.5, 5), size: rand(40, 80), size1: rand(150, 280), alpha: 0.95, color: i < 26 ? [1, 0.62, 0.22] : [0.1, 0.08, 0.07], color1: i < 26 ? [0.6, 0.12, 0.02] : [0.13, 0.12, 0.11], drag: 0.9, grav: -3 }); }
  ygSmoke(B.x, B.H, (B.zt1 + B.zt2) / 2, { w: 170, h: 760, flames: 5, speed: 22 });
  { const fb = [], geo = new THREE.SphereGeometry(1, 20, 12); for (let k = 0; k < 6; k++) { const hotC = k % 2 ? 0xff7a20 : 0xffb050, m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hotC, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      m.position.set(B.x + rand(-10, 10), B.H + rand(0, 12), B.zt1 - 10 - k * 75 + rand(-15, 15)); G.world.add(m); fb.push({ m, r: rand(130, 200), d: k * 0.05, up: rand(30, 60) }); }
    let t = 0; G.updaters.push((dt) => { t += dt; let live = false; for (const f of fb) { const k = clamp((t - f.d) / 3.4, 0, 1); if (k < 1) live = true; const e = 1 - Math.pow(1 - k, 3); f.m.scale.set(f.r * (0.2 + e * 0.8), f.r * (0.25 + e * 1.1), f.r * (0.2 + e * 0.8)); f.m.position.y += f.up * dt; f.m.material.opacity = 0.95 * Math.pow(1 - k, 1.6); f.m.material.color.lerp(new THREE.Color(0x5a1a04), dt * 0.6); }
      if (!live) { for (const f of fb) G.world.remove(f.m); return true; } }); }
  { const c = v3(B.x, B.H, (B.zt1 + B.zt2) / 2), dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: 0xf4f2ee, transparent: true, opacity: 0.5, depthWrite: false, fog: false })), ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    dome.position.copy(c); dome.scale.set(1, 0.55, 1); ring.position.set(c.x, 0.6, c.z); ring.rotation.x = -Math.PI / 2; G.world.add(dome, ring); let t = 0;
    G.updaters.push((dt) => { t += dt; const a = Math.min(1, t / 1.1), b = Math.min(1, t / 3.2); dome.scale.set(30 + 260 * Math.sqrt(a), (30 + 260 * Math.sqrt(a)) * 0.55, 30 + 260 * Math.sqrt(a)); dome.material.opacity = 0.5 * (1 - a); ring.scale.setScalar(20 + 900 * b); ring.material.opacity = 0.7 * (1 - b);
      if (b >= 1) { G.world.remove(dome, ring); return true; } }); }
  // the pressure wave gets here a couple of seconds after the light: the boom, the bridge under us bucking, the air thick for a moment
  SFX.explosion(camera.position.clone().add(v3(-50, 4, -10)), 5); G.shake += 1.2; /* the crack comes with the flash (game time, not physics: the player must not miss it) */
  S.later(0.3, () => { G.shake += 3.2; SFX.explosion(camera.position.clone().add(v3(-40, 0, -10)), 5); SFX.explosion(camera.position.clone().add(v3(-80, 6, 20)), 5); S.blur(5, 0.05); S.later(0.15, () => S.blur(0, 1.2));
    const cp = camera.position; for (let i = 0; i < 70; i++) particle({ x: cp.x - rand(40, 120), y: cp.y + rand(-6, 14), z: cp.z + rand(-60, 60), vx: rand(60, 90), vy: rand(-1, 2), vz: rand(-6, 6), life: rand(1.5, 2.6), size: rand(8, 16), size1: rand(20, 40), alpha: 0.22, color: [0.72, 0.68, 0.62], drag: 1.2 }); });
  // burning wreckage thrown out over the strait, some of it our way, each piece on its own smoke trail, a splash where it lands
  const hot = mat('ygwreckhot', { color: 0x2a2420, rough: 0.9, emissive: 0xff5a10, ei: 0.6 });
  for (let i = 0; i < 46; i++) S.later(rand(0, 0.5), () => { const big = i < 12, p = v3(B.x + rand(-14, 14), B.H + rand(0, 6), rand(B.zt2 + 20, B.zt1 - 20)), v = v3(rand(-30, 55) + (big ? 15 : 0), rand(35, 80), rand(-50, 50)), sz = big ? rand(6, 12) : rand(1.5, 4);
    const m = new THREE.Mesh(debGeo(big ? 'plate' : 'lump'), big ? hot : MT.burnt()); m.scale.set(sz, sz * rand(0.45, 0.8), sz * rand(0.8, 2)); m.position.copy(p); G.world.add(m); const sp = v3(rand(-3, 3), rand(-3, 3), rand(-3, 3)); let t = 0, tr = 0;
    G.updaters.push((dt) => { t += dt; v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += sp.x * dt; m.rotation.y += sp.y * dt; m.rotation.z += sp.z * dt; tr -= dt;
      if (tr <= 0) { tr = big ? 0.05 : 0.09; particle({ x: m.position.x, y: m.position.y, z: m.position.z, vy: 1, life: big ? 4 : 2.5, size: big ? 6 : 3, size1: big ? 18 : 9, alpha: 0.7, color: [0.09, 0.08, 0.07], drag: 0.6 }); if (big) particle({ add: true, x: m.position.x, y: m.position.y, z: m.position.z, life: 0.35, size: 7, size1: 2, alpha: 1, color: [1, 0.6, 0.2], color1: [0.8, 0.2, 0.02] }); }
      if (m.position.y < 0.5) { FX.splash(v3(m.position.x, 0, m.position.z), big ? 4 : 1.5); if (big) { for (let k = 0; k < 24; k++) particle({ x: m.position.x + rand(-4, 4), y: 1, z: m.position.z + rand(-4, 4), vy: rand(14, 30), life: rand(2, 3.5), size: 5, size1: 12, alpha: 0.7, color: [0.9, 0.93, 0.95], grav: 9, drag: 0.4 }); } G.world.remove(m); return true; } if (t > 14) { G.world.remove(m); return true; } }); });
  const at = (z, y = B.H) => v3(B.x + rand(-10, 10), y, z);
  const column = (p, big = 1) => { FX.splash(p, 6 * big); for (let i = 0; i < 60 * big; i++) particle({ x: p.x + rand(-12, 12) * big, y: 1, z: p.z + rand(-12, 12) * big, vx: rand(-4, 4), vy: rand(22, 48) * big, vz: rand(-4, 4), life: rand(3, 5), size: rand(6, 12), size1: rand(14, 26), alpha: 0.75, color: [0.9, 0.93, 0.95], grav: 9, drag: 0.4 }); SFX.explosion(p, 3); };
  // the charges go along the span, the flash of each before its sound
  /* a wall of fire along the whole span at once, then the rest of the charges rippling through it: huge, bright enough to light the strait */
  for (let k = 0; k < 9; k++) S.later(k * 0.16, () => { const p = at(B.zt1 + 40 - k * 45); explode(p, { noPlayer: true, size: 26, dmg: 0, vdmg: 0 }); explode(p.clone().add(v3(0, 14, rand(-10, 10))), { noPlayer: true, size: 16, dmg: 0, vdmg: 0 }); flashLight(p, 0xffa050, 2600, 4200, 1.2); for (let i = 0; i < 70; i++) particle({ add: i < 30, x: p.x, y: p.y, z: p.z, vx: rand(-34, 34), vy: rand(-4, 34), vz: rand(-34, 34), life: rand(3, 6), size: rand(24, 40), size1: rand(70, 120), alpha: 0.9, color: i < 30 ? [1, 0.6, 0.2] : [0.12, 0.1, 0.09], color1: [0.15, 0.14, 0.13], drag: 1, grav: -1 }); });
    S.later(1.9, () => { G.shake += 1.2; });
  S.later(0.5, () => { B.mid.children.filter((c) => !c.isGroup).forEach((c) => (c.visible = false)); B.broken.visible = true; }); // the main cables part; the torn ends are what is left
  // the six sections of the span drop one after another, tipping as they go, and hit the sea
  B.midSecs.forEach((sec, i) => { const d = rand(0.3, 1.6) + i * 0.25, tilt = rand(-0.6, 0.6), roll = rand(-0.25, 0.25); let t = 0, hit = false; S.later(d, () => G.updaters.push((dt) => { t += dt; const fall = 0.5 * 9.8 * t * t; sec.position.y = B.H - Math.min(fall, B.H + 14); sec.rotation.x = Math.min(1, t / 2.4) * tilt; sec.rotation.z = Math.min(1, t / 2.4) * roll;
      if (!hit && B.H - fall < 1) { hit = true; const mz = sec.position.z; column(v3(B.x, 0, mz), 1.4); explode(v3(B.x + rand(-6, 6), 4, mz), { noPlayer: true, size: 14, dmg: 0, vdmg: 0 }); flashLight(v3(B.x, 10, mz), 0xff8a30, 1400, 2400, 0.6); ygSmoke(B.x + rand(-8, 8), 2, mz, { w: 40, h: 380, fire: false, alpha: 0.7 }); } if (fall > B.H + 14) return true; })); });
  // the pull of the parted cables brings the second tower over, slowly then fast, into the strait
  let tt = 0, down = false; S.later(2.4, () => G.updaters.push((dt) => { tt += dt; const k = Math.min(1, tt / 7), e = k * k * k; B.t2.rotation.x = e * 1.42; B.t2.position.y = -e * 6;
    if (!down && e > 0.9) { down = true; column(v3(B.x, 0, B.zt2 + 70), 1.6); G.shake += 0.5; ygSmoke(B.x, 2, B.zt2 + 60, { w: 60, h: 460, fire: false, alpha: 0.75 }); }
    if (k >= 1) return true; }));
  ygSmoke(B.x, B.H, B.zt1 + 40, { w: 34, h: 420, flames: 6 }); ygSmoke(B.x, B.H, B.zt2 - 40, { w: 30, h: 400, flames: 5 });
}

/* ---------------- under 청라하늘대교 at the first tower: the inspection hatch and ladder off the shoulder, the grated catwalk under
   the girders, the pier cap and bearings — and the charges the enemy's engineers have strapped to it ---------------- */
const YG_UD = { lx: 15.0, lz: -2652, x0: -13.6, x1: 15.7, z0: -2645, z1: -2694 };
/* under 청라하늘대교 at the first tower: the ladder over the side through a gap in the parapet, outside the deck's edge; below, a
   cramped space between the deck's underside and a grated floor, cut up by the girder webs and the cross-diaphragms into narrow
   passages with low doorways; the pier cap at the far end — and somewhere in there, the charges, its red light and its beeping
   the only way to find them. Dark: the work lamps are out */
function ygUnderDeck() {
  const D = YG.deck, y = D - 4.6, U = YG_UD, top = D - 2.45; U.y = y; U.top = D + 0.08;
  const steel = mat('ygudsteel', { color: 0x5e6266, rough: 0.55, metal: 0.5 }), rustM = mat('ygudrust', { color: 0x6a4a36, rough: 0.8 }), grate = mat('ygudgrate', { color: 0x44474a, rough: 0.6, metal: 0.4 }), yel = mat('ygudyel', { color: 0xd8b028, rough: 0.6 }), conc = mat('ygudconc', { map: 'concrete', color: 0x9a9890 });
  // the ladder down the outside of the deck edge
  for (const s of [-1, 1]) addBox(U.lx, y, U.lz + s * 0.28, 0.06, D - y + 1.3, 0.06, yel, { collide: false });
  for (let h = y + 0.3; h < D + 1.2; h += 0.3) addBox(U.lx, h, U.lz, 0.04, 0.035, 0.56, yel, { collide: false });
  addBox(U.lx - 0.35, D - 0.05, U.lz, 0.7, 0.1, 1.2, grate, { collide: false }); // the little landing at the top
  // the floor: grating right across, a rail along the open outer edge
  addBox((U.x0 + U.x1) / 2, y - 0.12, (U.z0 + U.z1) / 2, U.x1 - U.x0, 0.12, U.z0 - U.z1, grate, { tile: 2 });
  addBox(U.x1, y, (U.z0 + U.z1) / 2, 0.08, 1.1, U.z0 - U.z1, steel, { collide: true }); addBox((U.x0 + U.x1) / 2, y, U.z0, U.x1 - U.x0, 1.1, 0.08, steel, { collide: true }); addBox(U.x0, y, (U.z0 + U.z1) / 2, 0.08, 1.1, U.z0 - U.z1, steel, { collide: true });
  // the girder webs running along the bridge, floor to deck, each with two low gaps; the cross-diaphragms, each with one
  const h = top - y, web = (x, za, zb) => addBox(x, y, (za + zb) / 2, 0.3, h, za - zb, steel, { collide: true });
  for (const [x, gaps] of [[9.5, [-2652, -2683]], [3.5, [-2667, -2690]], [-2.5, [-2650, -2675]], [-8.5, [-2662, -2688]]]) { let za = U.z0; for (const gz of gaps) { web(x, za, gz + 0.65); za = gz - 0.65; } web(x, za, U.z1); }
  const dia = (z, xa, xb) => addBox((xa + xb) / 2, y, z, xa - xb, h, 0.3, steel, { collide: true });
  for (const [z, gx] of [[-2661, 6.5], [-2672, 0.5], [-2682, -5.5]]) /* the one way through: ladder bay → over → down → over → down → over → down → across to the charges (the other web gaps are dead ends) */ { dia(z, U.x1 - 0.1, gx + 0.65); dia(z, gx - 0.65, U.x0 + 0.1); }
  for (let z = U.z0; z > U.z1; z -= 3) addBox(0.5, top - 0.35, z, U.x1 - U.x0, 0.35, 0.25, steel, { collide: false }); // the stiffeners overhead
  // clutter: cable trays, pipes, a dead lamp, rust streaks
  for (let i = 0; i < 18; i++) addBox(rand(U.x0 + 1, U.x1 - 1), top - rand(0.5, 0.8), rand(U.z1 + 1, U.z0 - 1), rand(0.2, 0.4), 0.12, rand(2, 5), i % 2 ? rustM : steel, { collide: false });
  // the pier cap at the tower and its bearings
  addBox(0, y - 3, -2697, 29, 5.6, 6, conc, { tile: 3 }); for (const x of [-9, -3, 3, 9]) addBox(x, y + 2.6, -2697, 1.6, 0.5, 1.6, steel, { collide: false });
  // the charges, far in on the cap's face behind the last web: blocks taped in rows, det cord, the timer box, a red beacon
  const g = new THREE.Group(); g.position.set(-11.2, y + 1.1, -2693.85); G.world.add(g);
  const c4 = mat('ygc4', { color: 0xc8b890, rough: 0.9 }), tape = mat('ygtape', { color: 0x2a2a28, rough: 0.8 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const b = new THREE.Mesh(boxGeo(0.26, 0.09, 0.12), c4); b.position.set(-0.45 + c * 0.3, -0.15 + r * 0.13, 0); g.add(b); const tb = new THREE.Mesh(boxGeo(0.03, 0.1, 0.13), tape); tb.position.set(-0.45 + c * 0.3, -0.15 + r * 0.13, 0); g.add(tb); }
  const box = new THREE.Mesh(boxGeo(0.28, 0.2, 0.1), mat('ygdet', { color: 0x30332c, rough: 0.6 })); box.position.set(0.05, 0.28, 0.03); g.add(box);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshBasicMaterial({ color: 0x9cff7a })); lcd.position.set(0.05, 0.3, 0.085); g.add(lcd);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff1a10 })); led.position.set(0.16, 0.34, 0.085); g.add(led);
  for (const [cl, x0] of [[0xd02020, -0.3], [0x2050d0, 0], [0xe0d020, 0.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.32, 4), mat('ygwire' + cl, { color: cl })); w.position.set(x0 * 0.5, 0.12, 0.08); w.rotation.z = x0 * 1.4; g.add(w); }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2010 })); beacon.position.set(-0.55, 0.32, 0.05); g.add(beacon);
  G.ygBomb = { g, led, lcd, beacon, pos: g.position.clone() };
}
/* ---------------- 용유도 해변 ---------------- */
/* a Korean seaside restaurant: two or three floors of render facing the beach, the ground floor all glass with the fish tanks
   behind it and more tanks out on the pavement, a big lit sign across the front in loud colours, a striped awning, a tall
   vertical sign on the corner, a billboard on the roof, red parasols and plastic tables out front. War has been through: the
   odd window blown out, a sign hanging off one bracket, a few of them burning */
const YG_SHOPS = [['바다향 횟집', '활어회 · 매운탕', '#d42a2a'], ['용유 조개구이', '조개구이 · 조개찜', '#1f5fb8'], ['갯벌 칼국수', '바지락 칼국수 · 해물파전', '#e8a21a'], ['선녀바위 회센타', '자연산 활어 · 단체석', '#1b8a4c'],
  ['왕산 조개찜', '조개찜 · 가리비', '#c2185b'], ['해돋이 횟집', '산지직송 활어', '#e05a14'], ['은빛 수산', '회 · 대게 · 킹크랩', '#0d7c9c'], ['노을 조개구이', '무한리필 조개구이', '#7b2fa8'],
  ['마시안 회타운', '활어회 · 물회', '#d42a2a'], ['대박 조개구이', '조개구이 · 장어구이', '#f0c020'], ['파도 횟집', '광어 · 우럭 · 도다리', '#1f5fb8'], ['용유 해물탕', '해물탕 · 해물찜', '#1b8a4c']];
/* every sign on the map has its own name: a prefix and a trade, drawn without repeats (G.ygNames is reset per build) */
const YG_PRE = ['하늘', '영종', '바다', '은하', '새솔', '한빛', '푸른', '큰길', '해오름', '솔빛', '다온', '미소', '새봄', '온누리', '가람', '늘봄', '소담', '다정', '용유', '마시안', '선녀', '을왕', '왕산', '노을', '파도', '갯벌', '등대', '갈매기', '은빛', '대박', '해돋이', '물빛', '섬마을', '삼목', '운서', '중산', '청라', '해든', '도담', '한울'];
function ygUniq(types, pre = YG_PRE, sep = ' ') { const used = (G.ygNames ||= new Set()); for (let i = 0; i < 80; i++) { const n = pick(pre) + sep + pick(types); if (!used.has(n)) { used.add(n); return n; } } return null; }
const YG_SEA = [['횟집', '활어회 · 매운탕'], ['조개구이', '조개구이 · 조개찜'], ['칼국수', '바지락 칼국수 · 해물파전'], ['회센타', '자연산 활어 · 단체석'], ['조개찜', '조개찜 · 가리비'], ['수산', '회 · 대게 · 킹크랩'], ['물회', '물회 · 회덮밥'], ['장어구이', '장어구이 · 조개구이'], ['해물탕', '해물탕 · 해물찜']];
const YG_TRADES = ['약국', '내과', '치과', '부동산', '편의점', '치킨', '카페', '마트', '세탁소', '꽃집', '김밥', '분식', '안경원', '미용실', '헬스', '노래방', 'PC방', '정육점', '반찬가게', '베이커리', '태권도', '수학학원', '영어학원', '한의원', '소아과', '문구', '철물점', '떡집', '정형외과', '피자'];
let ygShopN = 0;
function ygShopTex(name, sub, col, fl) {
  return canvasTex(512, 160 * fl, (c, w, h) => {
    const wall = pick(['#ece6da', '#f2efe8', '#e4dccb', '#dfe4e6']); c.fillStyle = wall; c.fillRect(0, 0, w, h);
    const gH = 160; // the ground floor: dark glass, the lit fish tanks behind it, the door
    c.fillStyle = '#1d2428'; c.fillRect(0, h - gH + 50, w, gH - 50);
    for (let k = 0; k < 3; k++) { const x = 20 + k * 120; c.fillStyle = '#4fb7c9'; c.fillRect(x, h - 70, 100, 52); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, h - 70, 100, 6); c.fillStyle = '#2d7f92'; for (let f = 0; f < 6; f++) c.fillRect(x + rand(6, 86), h - rand(26, 62), rand(10, 18), 4); }
    c.fillStyle = '#9aa2a6'; c.fillRect(392, h - gH + 54, 4, gH - 54); c.fillStyle = '#2a3236'; c.fillRect(400, h - gH + 58, 90, gH - 58); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(404, h - gH + 62, 40, gH - 66);
    for (let x = 0; x < w; x += 128) { c.fillStyle = '#9aa2a6'; c.fillRect(x, h - gH + 50, 4, gH - 50); }
    // the floors above: windows with frames, a balcony rail on some, the odd one blown in; a second sign on the first floor up
    for (let f = 1; f < fl; f++) { const y0 = h - gH - f * 160; c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(0, y0 + 150, w, 10);
      for (let k = 0; k < 3; k++) { const x = 30 + k * 160; const broke = Math.random() < 0.22; c.fillStyle = '#c8ccce'; c.fillRect(x - 5, y0 + 30, 130, 90); c.fillStyle = broke ? '#0e0c0b' : `rgb(${randi(60, 90)},${randi(80, 104)},${randi(100, 124)})`; c.fillRect(x, y0 + 35, 120, 80); if (!broke) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y0 + 35, 120, 5); c.fillStyle = '#c8ccce'; c.fillRect(x + 58, y0 + 35, 4, 80); } else { c.fillStyle = 'rgba(20,18,16,.5)'; c.fillRect(x - 10, y0 + 10, 140, 26); } }
      if (f === 1 && Math.random() < 0.6) { c.fillStyle = pick(['#fff3c4', '#ffffff', '#ffe0e0']); c.fillRect(20, y0 + 122, 300, 26); c.fillStyle = '#c21818'; c.font = signFont(24, 1); c.fillText(pick(['2층 단체석 완비', '주차 가능 · 단체 환영', '오션뷰 2층 홀', '포장 · 택배 가능']), 30, y0 + 143); } }
  });
}
function ygSignTex(name, sub, col, fi = randi(0, 2)) {
  return canvasTex(1024, 192, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8);
    const light = col === '#f0c020' || col === '#e8a21a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = signFont(118, fi);
    const s = Math.min(1, 900 / c.measureText(name).width); c.save(); c.translate(w / 2, 82); c.scale(s, 1); c.lineWidth = 10; c.strokeStyle = light ? '#7a1010' : 'rgba(0,0,0,.35)'; c.strokeText(name, 0, 0); c.fillStyle = light ? '#b01010' : '#ffffff'; c.fillText(name, 0, 0); c.restore();
    c.font = signFont(36, 1); c.fillStyle = light ? '#3a1a00' : '#fff6a0'; c.fillText(sub, w / 2, 160); });
}
function ygVertTex(name, col, fi = 0) {
  const ch = name.replace(/\s/g, '').slice(0, 5);
  return canvasTex(128, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#ffffff'; c.font = signFont(88, fi); c.textAlign = 'center'; c.textBaseline = 'middle'; const n = ch.length; for (let i = 0; i < n; i++) c.fillText(ch[i], w / 2, 20 + (h - 40) * (i + 0.5) / n); });
}
function ygShop(x, z, o = {}) {
  const kind = pick(YG_SEA), name = ygUniq([kind[0]]) || ygUniq(YG_SEA.map((k) => k[0])) || '횟집', sub = kind[1], col = pick(YG_SIGNC); ygShopN++;
  const w = o.w ?? rand(11, 15), d = o.d ?? rand(9, 11.5), fl = o.fl ?? (Math.random() < 0.6 ? 3 : 2), h = fl * 3.3, y = G.groundAt(x, z), fz = z + d / 2, id = 'ygshop' + ygShopN;
  const sideM = mat('ygshopside' + (ygShopN % 3), { color: pick([0xe8e2d4, 0xdcd6c8, 0xe6e8e6]), rough: 0.9, map: 'concrete' });
  addBox(x, y, z, w, h, d, sideM, { tile: 3 }); (G.ygShopPos ||= []).push({ x, z, y: y + h, w, d });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ygShopTex(name, sub, col, fl), roughness: 0.75 })); front.position.set(x, y + h / 2, fz + 0.03); front.receiveShadow = true; G.world.add(front);
  // roof: a parapet and the water tank, maybe a rooftop billboard
  addBox(x, y + h, z, w + 0.3, 0.7, d + 0.3, MT.concreteD(), { collide: false, tile: 2 });
  addBox(x - w / 4, y + h + 0.7, z - d / 5, 1.6, 1.3, 1.6, mat('ygtank', { color: 0x3b7fb0, rough: 0.6 }), { collide: false });
  const fi = randi(0, 2), signT = ygSignTex(name, sub, col, fi), signM = new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.45, roughness: 0.5 });
  if (Math.random() < 0.5) { const bw = Math.min(w - 1, 9), bb = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw * 0.1875), signM); bb.position.set(x, y + h + 1.9, z + d / 4); G.world.add(bb); for (const s of [-1, 1]) addBox(x + s * bw * 0.4, y + h + 0.35, z + d / 4 - 0.3, 0.12, 1.6, 0.12, MT.metal(), { collide: false }); }
  // the big sign across the front over the ground floor, sticking out from the wall; one in four hangs off a bracket
  const sw = w - 0.4, sh = Math.min(1.9, sw * 0.1875 * 1.25), sign = new THREE.Group(); sign.position.set(x, y + 3.75, fz + 0.3); G.world.add(sign);
  const box = new THREE.Mesh(boxGeo(sw, sh, 0.45), mat('ygsignbox', { color: 0xf4f4f2, rough: 0.6 })); sign.add(box);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.1, sh - 0.1), signM); face.position.z = 0.235; sign.add(face);
  if (Math.random() < 0.25) { sign.rotation.z = pick([-1, 1]) * rand(0.12, 0.3); sign.position.y -= 0.5; }
  // a striped awning under it
  const awT = canvasTex(256, 64, (c, aw, ah) => { const a = pick([col, '#d42a2a', '#1f5fb8']); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : a; c.fillRect(i * 16, 0, 16, ah); } c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, ah - 10, aw, 10); });
  const aw = new THREE.Mesh(boxGeo(sw, 0.06, 2.2), new THREE.MeshStandardMaterial({ map: awT, roughness: 0.8 })); aw.position.set(x, y + 2.65, fz + 1.15); aw.rotation.x = 0.32; aw.castShadow = true; G.world.add(aw);
  // the tall vertical sign on the corner
  const vT = ygVertTex(name, col, fi), vM = new THREE.MeshStandardMaterial({ map: vT, emissive: 0xffffff, emissiveMap: vT, emissiveIntensity: 0.35, roughness: 0.5 });
  const vx = x + (Math.random() < 0.5 ? -1 : 1) * (w / 2 - 0.2), vs = new THREE.Mesh(boxGeo(0.35, Math.min(h - 1, 6), 1.3), [vM, vM, MT.metal(), MT.metal(), MT.metal(), MT.metal()]); vs.position.set(vx, y + 1 + Math.min(h - 1, 6) / 2 + 0.6, fz + 0.75); /* sticks straight out from the wall: read from along the street */ G.world.add(vs);
  // fish tanks out on the pavement, red parasols and plastic tables
  const tankM = mat('ygaqua', { color: 0x7fd4e0, rough: 0.05, metal: 0.1, transparent: true, opacity: 0.55 }), frameM = mat('ygaquaf', { color: 0x8a9296, rough: 0.4, metal: 0.6 });
  for (let k = 0; k < randi(1, 2); k++) { const tx = x - w / 2 + 1.4 + k * 2.1; addBox(tx, y, fz + 0.7, 1.9, 0.5, 1, frameM, { collide: false }); addBox(tx, y + 0.5, fz + 0.7, 1.8, 0.95, 0.9, tankM, { collide: false }); }
  const uc = pick([0xd42a2a, 0xc81e1e, 0xd42a2a, 0x1f5fb8]), umM = mat('ygumb' + uc, { color: uc, rough: 0.7, side: THREE.DoubleSide }), tabM = mat('ygtable', { color: 0xf2f2ee, rough: 0.6 }), chM = mat('ygchair', { color: 0xd8382a, rough: 0.6 });
  for (let k = 0; k < randi(2, 3); k++) { const ux = x - w / 2 + 3 + k * (w - 4) / 2.5 + rand(-0.6, 0.6), uz = fz + rand(3.2, 4.6); if (Math.random() < 0.2) { addMesh(new THREE.ConeGeometry(1.4, 0.55, 10, 1, true), umM, ux + 1, y + 0.3, uz, { rot: [1.5, rand(0, 3), 0.3] }); continue; } // knocked over
    addMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 5), MT.metal(), ux, y + 1.15, uz); addMesh(new THREE.ConeGeometry(1.45, 0.55, 10, 1, true), umM, ux, y + 2.3, uz);
    addBox(ux, y + 0.7, uz, 0.9, 0.05, 0.9, tabM, { collide: false }); addBox(ux, y, uz, 0.06, 0.7, 0.06, tabM, { collide: false });
    for (const [cx, cz] of [[0.75, 0], [-0.75, 0], [0, 0.75]]) addBox(ux + cx + rand(-0.1, 0.1), y, uz + cz, 0.42, 0.42, 0.42, chM, { collide: false, rotY: rand(-0.4, 0.4) }); }
  if (o.fire || Math.random() < 0.18) { addEmitter(v3(x + rand(-w / 3, w / 3), y + 4.8, fz + 0.5), 'fire', 1.2, 14); addEmitter(v3(x, y + h + 1, fz), 'smoke', 2, 2.2); }
}
/* a small fishing boat left on the sand at low water: blue hull, white wheelhouse, a mast and the net drum */
function ygBoat(x, z, rot, heel = 0.12) {
  const g = new THREE.Group(); g.position.set(x, G.groundAt(x, z) + 0.2, z); g.rotation.set(0, rot, heel); G.world.add(g);
  const hull = mat('ygboathull', { color: 0x2a5fa8, rough: 0.6 }), white = mat('ygboatw', { color: 0xf0eeea, rough: 0.6 }), red = mat('ygboatr', { color: 0xb82a22, rough: 0.7 });
  const shape = new THREE.Shape(); shape.moveTo(-1.4, 0); shape.lineTo(1.4, 0); shape.lineTo(1.6, 1.4); shape.lineTo(-1.6, 1.4); shape.closePath();
  const hg = new THREE.ExtrudeGeometry(shape, { depth: 7, bevelEnabled: false }); hg.translate(0, 0, -3.5);
  const h = new THREE.Mesh(hg, hull); h.castShadow = true; g.add(h);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 4, 1), hull); bow.rotation.set(-Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.62); bow.position.set(0, 0.85, -5); g.add(bow);
  const strip = new THREE.Mesh(boxGeo(3.3, 0.2, 7.05), red); strip.position.set(0, 1.35, 0); g.add(strip);
  const wh = new THREE.Mesh(boxGeo(2.2, 1.8, 2.2), white); wh.position.set(0, 2.3, 1.2); wh.castShadow = true; g.add(wh);
  const win = new THREE.Mesh(boxGeo(2.25, 0.5, 1.6), MT.glass()); win.position.set(0, 2.8, 1.0); g.add(win);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5, 6), white); mast.position.set(0, 4, -0.6); g.add(mast);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.6, 10), mat('ygdrum', { color: 0xd88a1a, rough: 0.7 })); drum.rotation.z = Math.PI / 2; drum.position.set(0, 1.9, -2.2); g.add(drum);
  addCollider(x - 2.2, g.position.y - 0.2, z - 4.2, x + 2.2, g.position.y + 1.6, z + 4.2);
}

/* ---------------- the country either side of the road: so the near ground is never an empty field ----------------
   kept clear of the lanes, the verge where the ambushes wait (up to ~36 m out) and the airport fence on the left */
function ygCountry() {
  const R = (z) => ygCx(z); // road centre
  // power poles along the right verge with three sagging wires; a 송전탑 line striding across the fields
  { const pts = []; for (let z = YG.road0 - 24; z > YG.air1; z -= 34) { if ([-660, -800, -960, -1120, -1330].some((az) => Math.abs(z - (az + 8)) < 10)) continue; pts.push(v3(R(z) + 17, 0, z)); } /* not where the ambush wrecks lie */
    const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.17, 10, 6), MT.concreteD(), pts.length), am = new THREE.InstancedMesh(boxGeo(2.4, 0.14, 0.14), MT.metal(), pts.length), wm = new THREE.InstancedMesh(boxGeo(0.035, 0.035, 1), MT.dark(), pts.length * 3), o = new THREE.Object3D();
    pts.forEach((p, i) => { p.y = G.groundAt(p.x, p.z); o.position.set(p.x, p.y + 5, p.z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); o.position.y = p.y + 9.3; o.rotation.y = ygYaw(p.z); o.updateMatrix(); am.setMatrixAt(i, o.matrix);
      const q = pts[i + 1]; for (let k = 0; k < 3; k++) { if (!q) { o.scale.set(0, 0, 0); o.updateMatrix(); wm.setMatrixAt(i * 3 + k, o.matrix); continue; } const off = (k - 1) * 1.0, a = v3(p.x + off, p.y + 9.4, p.z), b = v3(q.x + off, G.groundAt(q.x, q.z) + 9.4, q.z), L = a.distanceTo(b);
        o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.35, (a.z + b.z) / 2); o.rotation.set(0, 0, 0); o.scale.set(1, 1, L); o.lookAt(b.x, b.y - 0.35, b.z); o.updateMatrix(); wm.setMatrixAt(i * 3 + k, o.matrix); } });
    for (const im of [pm, am, wm]) { im.castShadow = true; G.world.add(im); } }
  { const leg = mat('ygpylon', { color: 0x9aa0a4, rough: 0.6, metal: 0.4 }), tw = [];
    for (let z = -760; z > -1520; z -= 250) { const x = R(z) + 250, y = G.groundAt(x, z), H = 46, g = new THREE.Group(); g.position.set(x, y, z); G.staticRoot.add(g); /* merged with the static world */ tw.push(v3(x, y + H - 2, z));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(boxGeo(0.4, H + 1, 0.4), leg); l.position.set(sx * 2.6, H / 2, sz * 2.6); l.rotation.set(sz * 0.055, 0, -sx * 0.055); g.add(l); }
      for (let k = 1; k < 7; k++) { const hy = k * H / 7, wd = 5.2 * (1 - hy / H * 0.62); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(boxGeo(wd + 0.4, 0.2, 0.2), leg); b.position.y = hy; b.rotation.y = r; g.add(b); const b2 = b.clone(); b2.rotation.set(0, r, 0.75); b2.scale.x = 1.25; b2.position.y = hy - H / 14; g.add(b2); } }
      for (const [ay, aw] of [[H - 2, 18], [H - 9, 14]]) { const a = new THREE.Mesh(boxGeo(aw, 0.5, 0.6), leg); a.position.y = ay; g.add(a); } }
    for (let i = 0; i < tw.length - 1; i++) for (const ox of [-8.5, 8.5]) { const a = tw[i].clone().add(v3(ox, 0, 0)), b = tw[i + 1].clone().add(v3(ox, 0, 0)), m = a.clone().lerp(b, 0.5); m.y -= 9; G.world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 16, 0.08, 4, false), MT.dark())); } }
  // a filling station at the edge of the beach town, its canopy, pumps and the price pole
  { const z = -575, x = R(z) + 50, y = G.groundAt(x, z), red = mat('ygoil', { color: 0xd12a26, rough: 0.5 }), wht = mat('ygoilw', { color: 0xf2f2f0, rough: 0.5 });
    addBox(x, y - 0.02, z, 34, 0.06, 30, mat('ygoilpad', { map: 'concrete', color: 0xb8b6b0 }), { collide: false, cast: false, tile: 4 });
    addBox(x, y + 5.2, z, 22, 1.1, 14, wht, { collide: false }); addBox(x, y + 5.9, z, 22.2, 0.35, 14.2, red, { collide: false });
    for (const sx of [-7, 7]) for (const sz of [-4, 4]) addBox(x + sx, y, z + sz, 0.5, 5.2, 0.5, wht, { collide: true });
    for (const sx of [-7, 7]) for (const sz of [-1.2, 1.2]) { addBox(x + sx, y, z + sz * 2.4, 1.1, 1.9, 0.8, wht, { collide: true }); addBox(x + sx, y + 1.0, z + sz * 2.4 + Math.sign(sz) * 0.41, 0.8, 0.5, 0.02, red, { collide: false }); }
    building(x + 13, z - 1, 9, 12, 4, { hue: 200, lit: 0.05, broken: 0.6 }); signBoard(x + 8.45, y + 3, z - 1, '주유소 · 편의점', { w: 6, bg: '#d12a26', size: 56, ry: -Math.PI / 2 });
    addBox(x - 15, y, z + 12, 0.5, 9, 0.5, MT.metal(), { collide: true }); signBoard(x - 15, y + 8, z + 12, '휘발유 1,989', { w: 4, bg: '#1b3f7a', size: 50, ry: -Math.PI / 2 });
    carProp(x - 2, z + 3, 0.1, 0xf2f2f2, true, true); addEmitter(v3(x + 4, y + 7, z), 'smoke', 3, 2.2); }
  // the farmland on the sea side past the town: plots of turned earth, rows of 비닐하우스, farmhouses with coloured roofs, a warehouse or two
  const soil = mat('ygsoil', { map: 'dirt', color: 0x9a8a74, rough: 1 }), film = mat('ygfilm', { color: 0xeef2f2, rough: 0.35, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: true }), torn = mat('ygfilmt', { color: 0xd8dcdc, rough: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), hoop = MT.metal();
  const ghGeo = new THREE.CylinderGeometry(3.2, 3.2, 1, 14, 1, true, -Math.PI / 2, Math.PI); ghGeo.rotateX(-Math.PI / 2); ghGeo.rotateY(Math.PI / 2); // a half tube lying along x, open side down
  /* every greenhouse's film and hoops go into one mesh per material once the rows are laid out (they were some 230 draws, each hoop its own) */
  const ghF = [], ghT = [], ghH = [], ghHoop = new THREE.TorusGeometry(3.2, 0.04, 4, 12, Math.PI);
  const house = (x, z) => { const w = rand(8, 11), d = rand(7, 9), h = rand(2.8, 3.4), y = G.groundAt(x, z); building(x, z, w, d, h, { hue: pick([30, 40, 20]), lit: 0.02, broken: 0.35 });
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.5, 0); sh.lineTo(w / 2 + 0.5, 0); sh.lineTo(0, 2.2); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 1, bevelEnabled: false }); rg.translate(0, 0, -(d + 1) / 2);
    const rc = pick([0x2f5f9a, 0xa83a2a, 0x3f7a4a, 0x2f5f9a, 0xc86a2a]); addMesh(rg, mat('ygroof' + rc, { color: rc, rough: 0.6 }), x, y + h + 0.6, z); if (Math.random() < 0.15) { addEmitter(v3(x, y + h + 1, z), 'fire', 1.4, 14); addEmitter(v3(x, y + h + 3, z), 'smoke', 2.5, 2.2); } };
  for (let z = -850; z > -1480; z -= rand(38, 52)) { if (Math.abs(z - YG.para) < 140) continue; // (from the mountain's foot on; 파라다이스시티 keeps its grounds)
    const x0 = R(z) + 52; // past the pine belt
    if (Math.random() < 0.75) { const w = rand(30, 60), d = rand(26, 50); addBox(x0 + 20 + w / 2, G.groundAt(x0 + 20 + w / 2, z) - 0.02, z, w, 0.12, d, soil, { collide: false, cast: false, tile: 3 }); }
    const n = randi(3, 6), gx = x0 + rand(90, 120); for (let k = 0; k < n; k++) { const gz = z - 10 + k * 7.4, L = rand(26, 36), y = G.groundAt(gx, gz); (Math.random() < 0.15 ? ghT : ghF).push(ghGeo.clone().applyMatrix4(new THREE.Matrix4().makeScale(L, 1, 1).setPosition(gx, y, gz)));
      for (let j = 0; j <= 4; j++) ghH.push(ghHoop.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(gx - L / 2 + j * L / 4, y, gz))); }
    if (Math.random() < 0.7) house(x0 + rand(8, 26), z - rand(14, 22)); house(x0 + rand(140, 200), z + rand(-15, 15)); if (Math.random() < 0.4) house(x0 + rand(210, 260), z + rand(-15, 15));
    if (Math.random() < 0.3) { const wx = x0 + rand(60, 80), wz = z + 30; building(wx, wz, 24, 16, 7, { hue: 210, lit: 0, broken: 0.3 }); addBox(wx, G.groundAt(wx, wz) + 7, wz, 25, 0.5, 17, mat('ygshed', { color: 0x5f7f9a, rough: 0.5, metal: 0.4 }), { collide: false }); }
    for (let k = 0; k < 7; k++) { const tx = x0 + rand(0, 280), tz = z + rand(-20, 20); pine(tx, tz, rand(1, 1.6), false); }
    if (Math.random() < 0.5) { const cx = x0 + rand(20, 160), cz = z + rand(-30, 30), y = G.groundAt(cx, cz); addMesh(new THREE.CylinderGeometry(3.2, 2.2, 0.4, 12), mat('ygcrater', { color: 0x3a342c, rough: 1 }), cx, y + 0.05, cz, { cast: false }); addEmitter(v3(cx, y + 1, cz), 'smoke', 1.5, 2); } }
  for (const [list, m] of [[ghF, film], [ghT, torn], [ghH, hoop]]) if (list.length) { const g = concatGeos(list.map((q) => (q.index ? q.toNonIndexed() : q))); g.computeBoundingSphere(); G.world.add(new THREE.Mesh(g, m)); }
  // inside the airport fence: the ground equipment caught in the open, approach-light masts and antenna rows, burnt-out fuel bowsers
  { const red = mat('ygant', { color: 0xc8382a, rough: 0.6 });
    for (let z = YG.air0 - 40; z > YG.air1 + 40; z -= rand(55, 85)) { const x = rand(R(z) - 90, YG.rx + 45), y = G.groundAt(x, z), k = Math.random();
      if (k < 0.35) truckProp(x, z, rand(-0.6, 0.6), 0xd8d8d0, true);
      else if (k < 0.6) { for (let j = 0; j < 4; j++) addBox(x + j * 2.6, y, z, 1.4, 0.9, 2.8, mat('ygcart', { color: 0x4a6a8a, rough: 0.6 }), { collide: false, rotY: rand(-0.2, 0.2) }); }
      else if (k < 0.8) { for (let j = 0; j < 8; j++) addBox(x + j * 3, y, z, 0.25, 3.2, 0.25, j % 2 ? red : MT.metal(), { collide: false }); addBox(x + 10.5, y + 3.2, z, 22, 0.3, 0.3, MT.metal(), { collide: false }); }
      else { addBox(x, y, z, 6, 2.4, 3, mat('ygtug', { color: 0xe0b020, rough: 0.6 }), { collide: false }); addEmitter(v3(x, y + 2, z), 'smoke', 1.5, 2); } } }  // the wooded mountain behind the beach: thick with pines, a few bare rocks
  for (let i = 0; i < 150; i++) { const a = rand(0, Math.PI * 2), r = 150 * Math.sqrt(Math.random()), x = 235 + Math.cos(a) * r, z = -650 + Math.sin(a) * r / 0.85; if (x - R(z) < 42) continue; pine(x, z, rand(1.2, 1.9), false); }
  for (let i = 0; i < 14; i++) { const x = 235 + rand(-90, 90), z = -650 + rand(-90, 90); if (x - R(z) < 50) continue; addMesh(new THREE.DodecahedronGeometry(rand(1.5, 3.5), 0), mat('ygrock', { color: 0x7a766e, rough: 1 }), x, G.groundAt(x, z) + 0.6, z, { rot: [rand(0, 3), rand(0, 3), 0] }); }
}

/* ---------------- columns of black smoke climbing hundreds of metres, seen from anywhere on the map ----------------
   the ordinary emitters stop beyond 400 m and only rise a few tens of metres; these are a conveyor of big soft sprites rising
   up a column that leans downwind and spreads as it climbs, with a roaring orange base of flame where the fire is */
let YG_SMOKE_T = null, YG_FLAME_T = null;
function ygSmoke(x, y, z, o = {}) {
  if (!YG_SMOKE_T) { YG_SMOKE_T = canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 14; i++) { const px = rand(34, 94), py = rand(34, 94), r = rand(18, 34), g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
    YG_FLAME_T = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 36, 0, 32, 36, 30); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.35, 'rgba(255,160,50,.9)'); g.addColorStop(0.7, 'rgba(220,60,10,.45)'); g.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
  const n = o.n ?? 18, H = o.h ?? 320, W = o.w ?? 30, sp = o.speed ?? 9, fogC = new THREE.Color(G.env.fog), wd = v3(1, 0, -0.35).normalize(), col = { base: v3(x, y, z), parts: [], flames: [] };
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: YG_SMOKE_T, color: 0x222222, transparent: true, depthWrite: false, fog: false, rotation: rand(0, TAU) }); const s = new THREE.Sprite(m); s.renderOrder = 2; G.world.add(s); col.parts.push({ s, p0: i / n + rand(-0.01, 0.01), j: v3(rand(-1, 1), 0, rand(-1, 1)), sp: rand(-0.04, 0.04) }); } /* (18 big sprites, not 30: they all overdraw) */
  if (o.fire !== false) for (let i = 0; i < Math.min(5, o.flames ?? 5); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: YG_FLAME_T, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); G.world.add(s); col.flames.push({ s, ox: rand(-W * 0.45, W * 0.45), oz: rand(-W * 0.45, W * 0.45), ph: rand(0, 10), k: rand(0.5, 1.1) }); }
  const lo = new THREE.Color(0.32, 0.1, 0.02), mid = new THREE.Color(0.008, 0.007, 0.006), hi = new THREE.Color(0.03, 0.03, 0.032), tmp = new THREE.Color();
  col.update = (t) => {
    for (const q of col.parts) { const p = (q.p0 + t * sp / H) % 1, hgt = p * H, drift = Math.pow(p, 1.6) * H * (o.lean ?? 0.55), sz = W * (0.7 + p * 3.6);
      q.s.position.set(x + wd.x * drift + q.j.x * W * 0.25 * (1 + p * 2), y + hgt, z + wd.z * drift + q.j.z * W * 0.25 * (1 + p * 2)); q.s.scale.setScalar(sz); q.s.material.rotation += q.sp * 0.016;
      if (p < 0.1) tmp.copy(lo).lerp(mid, p / 0.1); else tmp.copy(mid).lerp(hi, (p - 0.1) / 0.9); tmp.lerp(fogC, 0.03 + p * p * 0.18); q.s.material.color.copy(tmp);
      q.s.material.opacity = Math.min(1, p / 0.04) * Math.pow(1 - p, 0.8) * (o.alpha ?? 0.95); }
    for (const f of col.flames) { const fl = 0.75 + 0.25 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + f.ph * 2); f.s.position.set(x + f.ox, y + W * 0.25 * f.k * fl, z + f.oz); f.s.scale.set(W * 0.7 * f.k * fl, W * 0.95 * f.k * fl, 1); f.s.material.opacity = 0.75 * fl; } };
  if (!G.ygSmokes || G.ygSmokes.token !== G.token) { G.ygSmokes = []; G.ygSmokes.token = G.token; let t = 0; G.updaters.push((dt) => { if (G.mode !== 'play' && G.mode !== 'pause') return true; t += dt; for (const c of G.ygSmokes) c.update(t); }); }
  G.ygSmokes.push(col); col.update(0); return col;
}

/* ---------------- 영종국제도시 and 청라 street level: so the boulevard is a city, not towers on an empty pavement ---------------- */
const YG_STORES = ['하늘도시 약국', '편의점 24시', '영종 부동산', '바른 치과', 'PC방', '하늘 치킨', '카페 바다', '영종 마트', '태권도장', '수학 학원', '김밥천국', '하나 내과', '세탁소', '헬스클럽', '노래방', '꽃집'];
const YG_SIGNC = ['#1e5aa0', '#c8282a', '#2a8a4a', '#e0a020', '#7b2fa8', '#e05a14', '#0d7c9c', '#c2185b'];
const YG_SIGNM = {}; /* sign materials cached by name: a city of signs from a couple of dozen textures */
function ygSign(x, y, z, w, ry) { const name = ygUniq(YG_TRADES); if (!name) return; const bg = pick(YG_SIGNC), key = name + bg;
  if (!YG_SIGNM[key]) { const t = canvasTex(512, 128, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = '#fff'; g.font = signFont(66, name.length); g.textAlign = 'center'; g.textBaseline = 'middle'; const k = Math.min(1, 480 / g.measureText(name).width); g.save(); g.translate(cw / 2, ch / 2 + 4); g.scale(k, 1); g.fillText(name, 0, 0); g.restore(); }); YG_SIGNM[key] = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, side: THREE.DoubleSide }); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), YG_SIGNM[key]); m.position.set(x, y, z); m.rotation.y = ry; G.staticRoot.add(m); }
function ygStoreBlock(x, z, s, w, d) {
  // a low commercial block facing the boulevard: four or five floors, every floor's front hung with signs, one burnt out
  const fl = randi(3, 5), h = fl * 3.4, y = G.groundAt(x, z); building(x, z, d, w, h, { hue: pick([30, 200, 40, 210]), lit: 0.04, broken: 0.45 });
  const fx = x - s * (d / 2 + 0.08), ry = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  for (let f = 0; f < fl; f++) { const n = f === 0 ? 2 : (Math.random() < 0.55 ? 1 : 0); /* fewer signs, none repeated */ for (let k = 0; k < n; k++) { const sw = w / n - 0.6, oz = -w / 2 + (k + 0.5) * w / n; ygSign(fx - s * 0.02, y + 2.6 + f * 3.4, z + oz, Math.min(sw, 7.5), ry); } }
  addBox(x - s * (d / 2 + 1.2), y + 3.2, z, 2.4, 0.15, w, MT.concreteD(), { collide: false }); // the canopy over the shop fronts
  if (Math.random() < 0.25) { addEmitter(v3(fx - s * 0.5, y + 4, z), 'fire', 1.4, 14); addEmitter(v3(x, y + h + 2, z), 'smoke', 3, 2.2); }
}
function ygCityFill(rows) {
  const amb = [[30, -1640], [-30, -1760]];
  // street trees on both pavements and bus shelters, cars left at the kerb (burnt, some still burning)
  for (let z = YG.city0 - 8; z > YG.city1 + 10; z -= 18) for (const s of [-1, 1]) { const c = ygCx(z); if (Math.abs(z - YG.barr) < 16) continue; bareTree(c + s * 19.5, z + rand(-2, 2), rand(1.1, 1.4)); }
  for (let z = YG.city0 - 60; z > YG.city1 + 40; z -= 150) for (const s of [-1, 1]) { const c = ygCx(z), x = c + s * 16.5, y = G.groundAt(x, z); addBox(x, y + 2.5, z, 2, 0.15, 5, MT.metal(), { collide: false }); addBox(x + s * 0.9, y, z, 0.08, 2.5, 5, MT.glass(), { collide: false }); signBoard(x, y + 2.9, z + 2.6, '버스정류장', { w: 2.2, bg: '#1e5aa0', size: 60 }); }
  for (let i = 0; i < 22; i++) { const z = rand(YG.city1 + 30, YG.city0 - 20), s = Math.random() < 0.5 ? -1 : 1; if (Math.abs(z - YG.barr) < 20) continue; carProp(ygCx(z) + s * rand(16.5, 24), z, ygYaw(z) + rand(-0.5, 0.5), pick([0xe8e8e8, 0x2a2a2e, 0x8a8e94, 0x6e1e1e]), Math.random() < 0.6, Math.random() < 0.2); }
  // shop blocks in the gaps between the tower rows, fronts to the street; never where an ambush waits
  rows.sort((a, b) => b - a); for (let i = 0; i < rows.length - 1; i++) { const z1 = rows[i], z2 = rows[i + 1], gap = z1 - z2 - 15; if (gap < 28) continue; const zm = (z1 + z2) / 2;
    for (const s of [-1, 1]) { if (amb.some(([ax, az]) => Math.sign(ax) === s && Math.abs(az - zm) < 22) || Math.abs(zm - YG.barr) < 22) continue; ygStoreBlock(ygCx(zm) + s * 40, zm, s, Math.min(gap - 12, 26), 12); } }
  // a park with a pond on one side, the 하늘도시 landmark clock tower at the crossing
  { const z = (YG.city0 + YG.city1) / 2 + 60, x = ygCx(z) - 240, y = G.groundAt(x, z); addMesh(new THREE.CylinderGeometry(26, 26, 0.1, 30), mat('ygpond', { color: 0x58707a, rough: 0.15, metal: 0.3 }), x, y + 0.08, z, { cast: false }); for (let i = 0; i < 24; i++) { const a = rand(0, TAU), r = rand(30, 44); bareTree(x + Math.cos(a) * r, z + Math.sin(a) * r, rand(1.1, 1.5)); } }
  ygSmoke(ygCx(-1700) + 150, YG.land + 60, -1700, { w: 24, h: 260 }); ygSmoke(ygCx(-2000) - 160, YG.land + 70, -2000, { w: 22, h: 240 });
}
function ygCheongnaFill() {
  const z0 = YG.ch0 - 10, z1 = YG.end - 1300; // the city runs on well past where the column stops, into the haze: no road ending in a field
  roadRibbon(() => 0, () => 90, z1, z0, { lift: 0.025, step: 8, mat: MT.concrete() }); // the paved city floor either side of the road
  addBox(0, YG.land, (z0 + z1) / 2, 0.8, 0.85, z0 - z1, MT.concrete(), { collide: false, tile: 3 }); // the median
  // cross streets at the blocks' ends, two-way, carrying on out of sight left and right
  for (const zc of [YG.end - 140, YG.end - 520, YG.end - 900]) { roadStrip(0, zc, 22, 1200, Math.PI / 2, undefined, {}); for (const s of [-1, 1]) for (let x = 60; x < 600; x += rand(70, 95)) ygApt(s * x, zc - 40 - rand(0, 20), rand(50, 120), 0, { d: 14 }); }
  for (let z = z0 - 10; z > z1; z -= 18) for (const s of [-1, 1]) bareTree(s * 18.5, z + rand(-2, 2), rand(1.1, 1.4));
  for (let z = z0 - 30; z > z1 + 20; z -= rand(44, 58)) for (const s of [-1, 1]) { if ([YG.end - 140, YG.end - 520, YG.end - 900].some((zc) => Math.abs(z - zc) < 30)) continue; if (Math.random() < 0.8) ygStoreBlock(s * 33, z, s, rand(18, 26), 12); } // (not across the cross streets)
  for (let i = 0; i < 16; i++) { const z = rand(z1, z0), s = Math.random() < 0.5 ? -1 : 1; carProp(s * rand(14.5, 15.5), z, rand(-0.15, 0.15), pick([0xe8e8e8, 0x2a2a2e, 0x8a8e94]), Math.random() < 0.5, Math.random() < 0.15); }
  for (const [x, z] of [[-140, -3560], [190, -3640], [-60, -3800], [260, -3520]]) ygSmoke(x, YG.land + 50, z, { w: 22, h: 260 });
}

/* ---------------- the 영종 shore either side of the bridge approach: more of the new town, out to the strait and towards 영종대교 ---------------- */
function ygShoreTown() {
  for (let z = -1620; z > YG.br0 + 4; z -= rand(80, 100)) for (let x = -300; x > -1260; x -= rand(85, 110)) { // (clear of the town park west of the boulevard)
    if (Math.random() < 0.25) continue; const zz = Math.max(YG.br0 + 14, z + rand(-12, 12)); ygApt(x + rand(-10, 10), zz, rand(55, 115), 0, { fire: Math.random() < 0.15, d: 14 }); }
  for (let z = -1640; z > YG.br0 + 4; z -= rand(95, 120)) for (let x = 262; x < 780; x += rand(95, 120)) { if (Math.random() < 0.35) continue; ygApt(x + rand(-10, 10), Math.max(YG.br0 + 14, z + rand(-12, 12)), rand(50, 100), 0, { d: 14 }); }
  // the waterfront promenade along the strait: a paved strip, pines, lamp posts
  for (const s of [-1, 1]) { addBox(s * 640, YG.land - 0.01, YG.br0 - 12, 1240, 0.05, 14, MT.concrete(), { collide: false, cast: false, tile: 6 }); for (let x = 40; x < 1260; x += rand(26, 40)) { pine(s * x, YG.br0 - 4 - rand(0, 10), rand(1.1, 1.5), false); } }
}

/* ---------------- 공항신도시: the apartment blocks west of the runway that the burning transport flies into ----------------
   the first tower is built in two parts, split at the floor the aircraft hits, so its top can lean over and slump after the impact */
function ygAirportTown() {
  const m = mat('ygapt', { map: 'ygApt', color: 0xffffff, rough: 0.8 });
  const uvFix = (geo) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 16, uv.getY(i) / 46.4); return geo; };
  const x = -400, z = -1440, w = 30, d = 14, h = 88, hy = 44;
  const lo = new THREE.Mesh(uvFix(boxGeo(w, hy, d, 1)), m); lo.position.set(x, YG.land + hy / 2, z); lo.castShadow = lo.receiveShadow = true; G.world.add(lo);
  const up = new THREE.Group(); up.position.set(x, YG.land + hy, z); G.world.add(up);
  const um = new THREE.Mesh(uvFix(boxGeo(w, h - hy, d, 1)), m); um.position.y = (h - hy) / 2; um.castShadow = true; up.add(um);
  const roof = new THREE.Mesh(boxGeo(w * 0.4, 3, d * 0.6), MT.concreteD()); roof.position.y = h - hy + 1.5; up.add(roof);
  addCollider(x - w / 2, YG.land, z - d / 2, x + w / 2, YG.land + h, z + d / 2);
  G.ygTower = { up, x, z, w, d, h, hitY: YG.land + hy };
  for (const [ax, az, ah] of [[-455, -1440, 70], [-400, -1500, 80], [-455, -1505, 74], [-510, -1470, 62]]) ygApt(ax, az, ah, 0, { w: 30, d: 14 });
  for (let i = 0; i < 10; i++) bareTree(-430 + rand(-60, 60), -1472 + rand(-12, 12), rand(1.1, 1.4));
}

/* ---------------- the whole map ---------------- */
function buildYongyu() {
  ygTex(); G.groundAt = ygBase; G.ygShopPos = []; G.ygNames = new Set();
  const terr = buildTerrain(5200, 470, 'sand', 6, 0xc4bca6, 0, -1500);
  /* the ground: sand only on the beach; inland it turns to March grass, dead and brown in patches, with bare earth showing through.
     one mesh, blended in its own shader by a per-vertex weight (x = inland, y = how much bare earth) */
  { const g = terr.geometry, p = g.attributes.position, bl = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); bl[i * 2] = smooth(clamp((YG.beachTop - 22 - z) / 34, 0, 1)); bl[i * 2 + 1] = clamp(0.35 + 0.45 * Math.sin(x * 0.013 + z * 0.021) * Math.sin(x * 0.031 - z * 0.017) + 0.2 * Math.sin(x * 0.11 + z * 0.07), 0, 0.85); }
    g.setAttribute('aBl', new THREE.BufferAttribute(bl, 2));
    const mt = terr.material.clone(), gT = tex('grass'), dT = tex('dirt'); 
    shaderPatch(mt, (sh) => { sh.uniforms.gMap = { value: gT }; sh.uniforms.dMap = { value: dT };
      sh.vertexShader = 'attribute vec2 aBl;\nvarying vec2 vBl;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvBl = aBl;');
      sh.fragmentShader = 'uniform sampler2D gMap;\nuniform sampler2D dMap;\nvarying vec2 vBl;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        'vec4 sC = texture2D( map, vMapUv );',
        'vec3 gC = texture2D( gMap, vMapUv * 0.62 ).rgb * vec3( 4.0, 3.5, 2.3 );',
        'vec3 dC = texture2D( dMap, vMapUv * 0.8 ).rgb * vec3( 3.3, 3.0, 2.6 );',
        'diffuseColor.rgb = mix( diffuseColor.rgb * sC.rgb, mix( gC, dC, vBl.y ), vBl.x );'].join('\n')); }, 'ygground');
    beachWet(mt, { y: 0, a: 0.4, sea: 0x1e3a5c, z: [-400, -300] }); terr.material = mt; }
  /* the sea: one calm grey-green sheet that catches the sky, its surface broken by two layers of ripples drifting different ways */
  { const rip = (n, a, b) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = 'rgb(128,128,255)'; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = randi(a, b); c.fillStyle = `rgba(${v},${randi(a, b)},255,.55)`; c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(4, 22), rand(1, 3), rand(-0.3, 0.3), 0, Math.PI * 2); c.fill(); } }, false);
    const n1 = rip(1100, 100, 156), n2 = rip(500, 112, 144); n1.repeat.set(420, 360); n2.repeat.set(90, 80);
    const wm = new THREE.MeshStandardMaterial({ color: 0x1e3a5c, roughness: 0.2, metalness: 0.08, normalMap: n1, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: null });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 5200), wm); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -1500); sea.receiveShadow = true; G.world.add(sea);
    shaderPatch(wm, (sh) => { sh.uniforms.n2 = { value: n2 }; sh.uniforms.n2o = { value: n2.offset }; sh.fragmentShader = 'uniform sampler2D n2;\nuniform vec2 n2o;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', [
      'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN2 = texture2D( n2, vNormalMapUv * 0.2143 + n2o ).xyz * 2.0 - 1.0;', /* a second, broader swell under the ripples */
      'mapN = normalize( vec3( mapN.xy + mapN2.xy * 0.8, mapN.z ) ); mapN.xy *= normalScale;', 'normal = normalize( tbn * mapN );'].join('\n')); }, 'ygsea');
    G.updaters.push((dt) => { n1.offset.x += dt * 0.006; n1.offset.y += dt * 0.003; n2.offset.x -= dt * 0.002; n2.offset.y += dt * 0.004; }); }
  G.waterY = 0; G.noWade = true;
  buildMountains(2600, 30, 0x5a6458, 60, 160, false, 0, -1500, (x, z, w) => z + w > -330); // none out on the open sea, where the fleet comes from
  { const base = G.groundAt; G.groundAt = (x, z) => { const d = ygDeckY(z); return d !== null && Math.abs(x) < 14.4 && !(G.ygUnder && x > -13.8 && x < 15.9 && z < -2644 && z > -2700) ? d : base(x, z); }; } // under the deck (G.ygUnder) the catwalk's grating is the floor // the bridge deck is the ground for whoever is on it
  // the beach: wet sand, foam, the junk of a fight; the dune line where the defenders dug in
  landingDressing({ xMin: -150, xMax: 160, zWater: YG.water - 4, zWall: YG.beachTop, smokeZ: -440, wash: true });
  /* the other sections' landing: amphibians burning in the shallows out at both ends of the beach (on their own random numbers, so the
     rest of the beach comes out as it always has) */
  { const r0 = Math.random; let k = 0.37; Math.random = () => (k = ((k * 9301 + 0.4929) * 1.37) % 1); const nc = G.covers.length; try { for (const [x, z, r] of [[-205, -338, 0.6], [226, -342, -0.45], [-245, -350, 2.4]]) acvWreck(x, z, r); } finally { Math.random = r0; G.covers.length = nc; } } /* (not cover points: nobody of ours goes that far out) */
  for (const [x, z] of [[-12, -410], [52, -410]]) { const y = G.groundAt(x, z); addBox(x, y, z - 2, 9, 2.6, 6, mat('ygpill', { map: 'concrete', color: 0x86827a }), { tile: 2 }); addBox(x, y + 1.3, z + 1.05, 6, 0.5, 0.1, MT.dark(), { collide: false }); } // two pillboxes on the dune
  for (let i = 0; i < 5; i++) duneTrench(-130 + i * 60, -90 + i * 60, -414);
  for (let i = 0; i < 30; i++) crushable(rand(-120, 130), rand(-392, -350), pick(['hedgehog', 'tooth', 'tetra']), { s: rand(1.5, 1.9) }); /* big enough for two men to get down behind */
  for (let i = 0; i < 12; i++) crushable(-130 + i * 23, -398, 'wire', { len: 18 });
  // the pension strip along the coast road
  roadStrip(0, YG.road0, 10, 360, Math.PI / 2);
  // the restaurant row facing the beach across the coast road (the gap at x 64..98 is the pension that comes down in the fight)
  for (let x = -150; x < 160; x += rand(17, 22)) { if (Math.abs(x) < 16 || (x > 64 && x < 98)) continue; const d = rand(9, 11.5); ygShop(x, YG.road0 - 15 - d / 2 - rand(0, 2), { d });
    if (Math.random() < 0.55) carProp(x + rand(-4, 4), YG.road0 - 9.8, rand(-0.12, 0.12), pick([0xe8e8e8, 0x2a2a2e, 0x8a8e94, 0x6e1e1e, 0xf2f2f2]), Math.random() < 0.25, Math.random() < 0.1); } // nose-in at the kerb
  // behind them a white condo hotel either side of the road, balconies all the way up; the wooded hills round the bay
  for (const [x, w] of [[-92, 50], [96, 56]]) { ygApt(x, -522, 27, 0, { w, d: 14 }); for (let f = 1; f < 9; f++) addBox(x, YG.land + f * 2.9, -522 + 7.4, w, 0.18, 1.3, mat('ygbalc', { color: 0xf4f4f0, rough: 0.7 }), { collide: false }); }
  for (let i = 0; i < 90; i++) { const s = Math.random() < 0.5 ? -1 : 1, x = s * rand(222, 420), z = rand(-380, -740); pine(x, z, rand(1.1, 1.7), false); }
  ygBoat(-154, -380, 0.5, 0.16); ygBoat(170, -376, -0.35, -0.12); ygBoat(-162, -396, 1.3, 0.2); // out at the ends of the beach, clear of every boat's lane
  for (let x = -160; x < 170; x += 40) addBox(x, G.groundAt(x, YG.road0 - 6.5), YG.road0 - 6.5, 0.2, 7, 0.2, MT.metal(), { collide: false }); // lamps on the town side of the coast road, clear of the lanes the armour comes up
  // the main road north-east, bending after the map: two carriageways and a median, lamps both sides
  for (const s of [-1, 1]) roadRibbon((z) => ygCx(z) + s * 6.5, () => 11, YG.br0 - 4, YG.road0 + 4, { lift: 0.06, step: 5, mat: MT.roadDiv(s < 0) });
  for (let z = YG.road0 - 10; z > YG.br0 + 10; z -= 20) addBox(ygCx(z - 10), YG.land, z - 10, 0.6, 0.8, 20.4, MT.concrete(), { collide: false, tile: 3, rotY: ygYaw(z - 10) });
  for (let z = YG.road0 - 20; z > YG.br0; z -= 36) for (const s of [-1, 1]) addBox(ygCx(z) + s * 13.5, YG.land, z, 0.22, 9, 0.22, MT.metal(), { collide: false });
  ygRunway(); ygTerminal(); ygParadise(ygCx(YG.para) + 92, YG.para); ygCountry(); ygAirportTown(); ygShoreTown();
  // pine belts and low scrub off the road
  for (let i = 0; i < 160; i++) { const z = rand(YG.air1, YG.road0 - 30), s = Math.random() < 0.6 ? 1 : -1, x = ygCx(z) + (s > 0 ? rand(20, 34) : -rand(30, 40)); if (Math.random() < 0.7) pine(x, z, rand(0.9, 1.3), false); } // the right verge, and beyond the fence on the left
  // 영종국제도시: white towers in blocks either side of the bending boulevard, its paved verges
  const rows = []; for (let z = YG.city0 - 20; z > YG.city1 + 40; z -= rand(48, 60)) { rows.push(z); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const zz = z + rand(-5, 5), x = ygCx(zz) + s * (46 + k * 55 + rand(-6, 6)); ygApt(x, zz, rand(70, 105), 0, { fire: Math.random() < 0.2 }); } }
  roadRibbon((z) => ygCx(z), () => 60, YG.city1, YG.city0, { lift: 0.03, step: 6, mat: MT.concrete() });
  ygCityFill(rows);
  // 청라 across the strait: towers along the shore, the city lit by fires
  for (let i = 0; i < 70; i++) { const x = rand(-420, 420), z = rand(YG.ch0 - 60, YG.ch0 - 520); if (Math.abs(x) < 62 || [YG.end - 140, YG.end - 520, YG.end - 900].some((zc) => Math.abs(z - zc) < 36)) continue; ygApt(x, z, rand(60, 150), 0, { fire: Math.random() < 0.25, w: rand(28, 40) }); }
  for (const s of [-1, 1]) roadStrip(s * 6.5, (YG.br1 + YG.end - 1300) / 2, 11, YG.br1 - YG.end + 1300, 0, undefined, { mat: MT.roadDiv(s < 0) }); // on through 청라 out of sight
  ygCheongnaFill(); ygSkyBridge(); ygUnderDeck(); ygYeongjongBridge(); G.ygUnder = false;
}
