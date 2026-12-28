/* =====================================================================
   「작전명 쌍룡-고성」 world: 강원 고성 거진 — the beach, 거진항, the old town packed tight with
   two- and three-storey brick and concrete houses (green-painted flat roofs, water tanks, jars, blue tin roofs),
   three streets and the alleys between them, and 7번 국도 on its viaduct along the back of the town.
   Axes: the sea is +z, inland is -z; the coast runs along x (+x = north, toward 대진 and the enemy's supply).
   ===================================================================== */
const GS = {
  wl: 10, road: -36, // waterline z; coastal road centre z
  B: -262, C: -372, // the two cross streets (z of their centre lines)
  VZ: -455, deck: 17.3, // 7번 국도 viaduct centre line and deck top (absolute y)
  pier0: 135, cutA: 105, cutB: 165, // the pier we blow and the two spans either side of it
  span: 30, vx0: -705, vx1: 345,
};
/* the corridors nothing may be built on: streets, our two alleys, the lot under the viaduct */
const GS_KEEP = [
  [-400, -46, 400, 60], // beach, coastal road and its pavement
  [-6.5, -470, 6.5, -40], // 거진 main street (큰길)
  [-400, -269, 400, -255], // 중앙로 (cross street B)
  [-400, -379, 400, -365], // 7번국도 앞길 (cross street C)
  [-400, -480, 400, -430], // under and either side of the viaduct
  // alley 1: off the main street east, north, a jog east, north again to street B
  [6.5, -189.6, 31.6, -186.4], [28.4, -215, 31.6, -186.4], [28.4, -216.6, 45.6, -213.4], [42.4, -255, 45.6, -213.4],
  // alley 2: off street B north, a jog east, north to street C
  [94.4, -312, 97.6, -269], [94.4, -313.6, 111.6, -310.4], [108.4, -365, 111.6, -310.4],
  [62, -431, 86, -418], // the 4-storey house with the outside steel stair (the squad watches the column from its roof)
  [100, -430, 190, -379], // the open lot in front of the viaduct (the checkpoint, where the charges go in)
  [-185, -78, -118, -46], // 거진항 위판장 (fish market shed)
  [-60, -142, -30, -118], // 거진초교 운동장 corner (a yard, not houses)
];
const GS_ROADS = [[-6.5, -470, 6.5, -40], [-400, -269, 400, -255], [-400, -379, 400, -365], [-400, -46, 400, -26]];
function gsGround(x, z) {
  let y;
  const sh = G.gsSh || 0; /* m9h's beach is that much wider (its waterline at 10 + sh) */
  if (z > -10) y = z < 10 + sh ? 0.6 - (z + 10) * 0.91 / (20 + sh) : -0.31 - (z - 10 - sh) * 0.0455; // the sand down into the sea
  else if (z > -30) y = lerp(0.6, 2.0, smooth((-10 - z) / 20));
  else y = 2.0 + (-30 - z) * 0.01; // the town, rising gently inland
  // the hills behind the town; the 46번 valley (x 30..95) stays low and rises slowly to meet the ramp
  if (z < -480) { const k = smooth(clamp((-480 - z) / 150, 0, 1)), cor = clamp((Math.abs(x - 98) - 24) / 40, 0, 1);
    y += k * cor * 46 * (0.62 + 0.38 * Math.sin(x * 0.011 + 1.3)) + Math.max(0, -480 - z) * 0.028 * (1 - cor); }
  // 거진 headland with the lighthouse, north of the beach
  { const d = Math.hypot((x - 300) * 0.8, z + 40); if (d < 120) y = Math.max(y, lerp(y, 34, smooth(1 - d / 120))); }
  return y;
}
/* the way we go: anything within ~30 m of it is built to be fought over (parapets that stop rounds, balconies, roof clutter) */
const GS_ROUTE = [[0, 10], [0, -190], [30, -188], [30, -215], [44, -215], [44, -262], [96, -262], [96, -312], [110, -312], [110, -372], [150, -372], [135, -455]];
function gsRouteD(x, z) { let d = 1e9; for (let i = 0; i < GS_ROUTE.length - 1; i++) { const [ax, az] = GS_ROUTE[i], [bx, bz] = GS_ROUTE[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; }
const gsTownY = (z) => 2.0 + (-30 - z) * 0.01;
/* a flat slab laid on the town's slope (the ground only rises along z there) */
function gsFlat(x0, z0, x1, z1, m, dy = 0.02, tile = 0) {
  const w = x1 - x0, d = z1 - z0, zc = (z0 + z1) / 2; const yc = gsTownY(zc) + dy;
  return addMesh(boxGeo(w, 0.06, d, tile), m, (x0 + x1) / 2, yc, zc, { rot: [Math.atan(0.01), 0, 0], cast: false });
}
/* ---------------- textures: facades that read as this kind of town ---------------- */
const GS_TX = {};
function gsFacadeTex(kind) {
  return GS_TX[kind] ||= canvasTex(256, 256, (c, w, h) => {
    const brick = kind.startsWith('brick');
    if (brick) { const base = kind === 'brick2' ? [96, 58, 44] : [138, 74, 56]; c.fillStyle = `rgb(${base})`; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? -10 : 0; x < w; x += 20) { const v = rand(-16, 16); c.fillStyle = `rgb(${base[0] + v},${base[1] + v * 0.6},${base[2] + v * 0.5})`; c.fillRect(x + 1, y + 1, 18, 6); }
      c.fillStyle = 'rgba(40,30,25,.08)'; for (let i = 0; i < 6; i++) c.fillRect(rand(0, w), 0, rand(3, 10), h); }
    else { const base = { white: '#e6e3da', cream: '#ddd2b6', grey: '#b9b6ae', mint: '#bcd2c8', tile: '#d8cdb8' }[kind] || '#e0ddd4'; c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${rand(0.02, 0.06)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3)); }
      if (kind === 'tile') { c.strokeStyle = 'rgba(120,100,80,.25)'; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }
      // rain streaks from the sills
      for (let i = 0; i < 5; i++) { const x = rand(0, w), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(60,55,50,.18)'); g.addColorStop(1, 'rgba(60,55,50,0)'); c.fillStyle = g; c.fillRect(x, rand(0, h * 0.5), rand(2, 6), h); } }
    // one window per bay: the frame and two sliding sashes; what is behind the glass, the grille, the broken ones: world/facade.js, window by window
    const wx = 70, wy = 70, ww = 116, wh = 96, sash = Math.random() < 0.3 ? '#8a6a4a' : '#d4d8da', mid = Math.random() < 0.5 ? 0 : 3;
    c.fillStyle = brick ? '#d8d4cc' : '#9a9a96'; c.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    c.fillStyle = '#46525c'; c.fillRect(wx, wy, ww, wh); c.fillStyle = 'rgba(200,220,235,.2)'; c.fillRect(wx, wy, ww, 10);
    c.fillStyle = sash; c.fillRect(wx, wy, ww, 4); c.fillRect(wx, wy + wh - 5, ww, 5); c.fillRect(wx, wy, 4, wh); c.fillRect(wx + ww - 4, wy, 4, wh); c.fillRect(wx + ww / 2 - 4 + mid, wy, 7, wh); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(wx + ww / 2 + 3 + mid, wy + 4, 1.5, wh - 9);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(wx - 8, wy + wh + 6, ww + 16, 6); // the sill's shadow
  });
}
const GS_WALLS = ['brick', 'brick', 'brick2', 'white', 'white', 'cream', 'grey', 'tile', 'mint'];
const GS_WM = {}; const gsWallMat = (k) => GS_WM[k] ||= facadeGs(new THREE.MeshStandardMaterial({ map: gsFacadeTex(k), roughness: 0.9 }), k.startsWith('brick'));
const gsWallPlain = (k) => GS_WM['p' + k] ||= new THREE.MeshStandardMaterial({ map: gsFacadeTex(k), roughness: 0.9 }); /* for pieces of wall: no windows in them */
const GS_M = {
  roof: () => mat('gsroofg', { color: 0x5f7f4e, rough: 0.85 }), roofW: () => mat('gsroofgw', { color: 0x768a64, rough: 0.9 }),
  para: () => mat('gspara', { color: 0xd9d5cb, rough: 0.9, map: 'concrete' }), paraB: () => mat('gsparab', { color: 0x9a5640, rough: 0.9, map: 'brick' }),
  tin: () => mat('gstin', { color: 0x3a78b8, map: 'container', rough: 0.55, metal: 0.35 }), tinR: () => mat('gstinr', { color: 0xa8432e, map: 'container', rough: 0.6, metal: 0.3 }),
  wall: () => mat('gsfence', { map: 'brick', color: 0xb8b0a6, rough: 1 }), alley: () => mat('gsalley', { map: 'concrete', color: 0x9c9a94 }),
  walk: () => mat('gswalk', { map: 'concrete', color: 0xb09a8a }), curb: () => mat('gscurb', { color: 0xc8c6c0, map: 'concrete' }),
  jar: () => mat('gsjar', { color: 0x3a2a20, rough: 0.35, metal: 0.1 }), pole: () => mat('gspole', { color: 0x8e8c86, map: 'concrete' }), wire: () => mat('gswire', { color: 0x1a1a1a, rough: 1 }),
  shutter: () => mat('gsshut', { color: 0x8a8e90, map: 'container', rough: 0.5, metal: 0.4 }),
};
const GS_TANKC = [0x2f74b8, 0x2f74b8, 0xe0b02a, 0xb83a2a, 0x3a8a5a];
/* shop names on the signs: a small east-coast fishing town; every one used once */
const GS_SHOPS = ['거진수산', '동해식당', '고성약국', '대진철물', '거진다방', '해맞이슈퍼', '명태식당', '고성반점', '제일미용실', '거진정육점', '우리분식', '새마을금고',
  '동해부동산', '거진세탁소', '청기와식당', '황태해장국', '털게찜', '건어물상회', '삼척상회', '대성철공소', '고성축협', '거진의원', '바다슈퍼', '거진이발관', '오징어순대',
  '물회전문', '항구식당', '거진문구', '태백식육점', '금강제과', '양지다방', '남북수산', '설악전자', '거진꽃집', '대게직판장', '진부령식당', '화진포횟집', '북천슈퍼', '거진우체국',
  '반암상회', '자산철물', '해오름민박', '송지호모텔', '거진교회', '중앙통닭', '거진농약사', '현대카센터', '동광사진관', '고성수협', '해동한의원', '은하노래방', '거진PC방'];
const GS_SIGNC = ['#1e5aa0', '#c8282a', '#2a8a4a', '#e0a020', '#7b2fa8', '#0d7c9c', '#ffffff', '#f2e6c8'];
function gsSign(name, col, w, h) {
  const light = col === '#ffffff' || col === '#f2e6c8' || col === '#e0a020'; const key = 'gssign' + name;
  if (!GS_TX[key]) GS_TX[key] = canvasTex(512, 112, (c, cw, ch) => { c.fillStyle = col; c.fillRect(0, 0, cw, ch); c.fillStyle = light ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.85)'; c.fillRect(0, 0, cw, 5); c.fillRect(0, ch - 5, cw, 5);
    c.font = signFont(70); c.textAlign = 'center'; c.textBaseline = 'middle'; const s = Math.min(1, 470 / c.measureText(name).width); c.save(); c.translate(cw / 2, ch / 2 + 3); c.scale(s, 1); c.fillStyle = light ? '#b01818' : '#ffffff'; c.fillText(name, 0, 0); c.restore(); });
  const m = new THREE.MeshStandardMaterial({ map: GS_TX[key], emissive: 0xffffff, emissiveMap: GS_TX[key], emissiveIntensity: 0.18, roughness: 0.6 }); m.userData.gsSign = true; return m;
}
/* the shop signs of the whole town on one sheet and in one mesh (each was a picture, a material and a draw of its own); run once the town stands */
function gsSignSheet() {
  if (G.wsNoMerge) return; const L = G.world.children.filter((o) => o.isMesh && o.material.userData.gsSign); if (L.length < 2) return; const T = [...new Set(L.map((o) => o.material.map))], w = 512, h = 112, R = Math.ceil(T.length / 4);
  const sheet = canvasTex(w * 4, h * R, (c) => { T.forEach((t, i) => c.drawImage(t.image, (i % 4) * w, Math.floor(i / 4) * h)); }), geos = [];
  for (const o of L) { const i = T.indexOf(o.material.map), g = o.geometry.toNonIndexed(), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, ((i % 4) * w + 1 + u.getX(k) * (w - 2)) / (w * 4), 1 - (Math.floor(i / 4) * h + 1 + (1 - u.getY(k)) * (h - 2)) / (h * R)); o.updateMatrix(); g.clearGroups(); g.applyMatrix4(o.matrix); geos.push(g); G.world.remove(o); }
  const me = new THREE.Mesh(concatGeos(geos), new THREE.MeshStandardMaterial({ map: sheet, emissive: 0xffffff, emissiveMap: sheet, emissiveIntensity: 0.18, roughness: 0.6 })); G.world.add(me);
}
/* ---------------- one house: body, the flat green roof with its parapet and clutter, or a blue tin roof ---------------- */
function gsHouse(x0, z0, x1, z1, o = {}) {
  const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; if (w < 3.2 || d < 3.2) return null;
  const y = Math.min(G.groundAt(x0, z1), G.groundAt(x1, z1), G.groundAt(x0, z0), G.groundAt(x1, z0)) - 0.15; // sunk into the slope, never floating
  const fl = o.fl ?? (w * d < 40 ? randi(1, 2) : pick([2, 2, 2, 3, 3, 3, 4])), h = fl * 3.0 + 0.3, wk = o.wall || pick(GS_WALLS), wm = gsWallMat(wk);
  const body = addBox(x, y, z, w, h, d, wm, { tile: 3, collide: o.collide !== false }); facadeBays(body.geometry, w, d, 3, Math.floor(Math.abs(x * 7.3 + z * 3.1)));
  const top = y + h; const info = { x0, z0, x1, z1, x, z, y, top, fl, w, d, flat: true, wk };
  const roofKind = o.roof || (Math.random() < 0.72 ? 'flat' : Math.random() < 0.75 ? 'tin' : 'tinR');
  if (roofKind === 'flat') {
    addBox(x, top, z, w + 0.1, 0.12, d + 0.1, Math.random() < 0.7 ? GS_M.roof() : GS_M.roofW(), { collide: false, cast: false });
    const pm = wk.startsWith('brick') ? GS_M.paraB() : GS_M.para(), ph = 0.95, pt = 0.2;
    addBox(x, top, z0 + pt / 2, w, ph, pt, pm, { collide: false }); addBox(x, top, z1 - pt / 2, w, ph, pt, pm, { collide: false });
    addBox(x0 + pt / 2, top, z, pt, ph, d - pt * 2, pm, { collide: false }); addBox(x1 - pt / 2, top, z, pt, ph, d - pt * 2, pm, { collide: false });
    if (o.far || o.bare) return info;
    if (gsRouteD(x, z) < 34) { // the parapets stop bullets for whoever is up there
    addCollider(x0, top, z0, x1, top + ph, z0 + pt, { move: false }); addCollider(x0, top, z1 - pt, x1, top + ph, z1, { move: false });
    addCollider(x0, top, z0, x0 + pt, top + ph, z1, { move: false }); addCollider(x1 - pt, top, z0, x1, top + ph, z1, { move: false }); }
    // water tanks, the jar terrace, a stair hut, a dish, washing lines
    const clut = info.clut = [], nT = Math.random() < 0.75 ? randi(1, 2) : 0;
    for (let i = 0; i < nT; i++) { const r = rand(0.55, 0.8), tx = x + rand(-w / 2 + 1, w / 2 - 1), tz = z + rand(-d / 2 + 1, d / 2 - 1); clut.push([tx, tz, r + 0.2]); addMesh(new THREE.CylinderGeometry(r, r, r * 2.2, 12), mat('gstank' + (i + nT) % 5, { color: GS_TANKC[(i + nT + randi(0, 4)) % 5], rough: 0.55 }), tx, top + 0.15 + r * 1.1, tz); addMesh(boxGeo(r * 2.2, 0.3, r * 2.2), MT.metal(), tx, top + 0.15, tz, { cast: false }); }
    if (Math.random() < 0.45) { const jx = x + rand(-w / 4, w / 4), jz = z + rand(-d / 4, d / 4); clut.push([jx + 0.8, jz + 0.8, 1.5]); for (let i = 0; i < randi(3, 7); i++) { const s = rand(0.28, 0.45); const jm = addMesh(new THREE.SphereGeometry(s, 8, 6), GS_M.jar(), jx + (i % 3) * 0.8, top + 0.1 + s * 0.9, jz + Math.floor(i / 3) * 0.8, { cast: true }); jm.scale.y = 1.25; } }
    if (fl >= 2 && Math.random() < 0.55) { const sx = x0 + 1.4, sz = z0 + 1.4; clut.push([sx, sz, 1.7]); addBox(sx, top, sz, 2.4, 2.4, 2.4, wm, { tile: 3, collide: false }); addBox(sx, top + 2.4, sz, 2.7, 0.12, 2.7, GS_M.para(), { collide: false }); addCollider(sx - 1.2, top, sz - 1.2, sx + 1.2, top + 2.4, sz + 1.2); }
    if (Math.random() < 0.25) addMesh(new THREE.CylinderGeometry(0.45, 0.1, 0.18, 10), mat('gsdish', { color: 0xdcdcd8, rough: 0.5 }), x1 - 1, top + 1.2, z1 - 1, { rot: [0.9, rand(0, 3), 0] });
    if (Math.random() < 0.3) { clut.push([x - 1, z1 - 1.2, 1], [x + 1, z1 - 1.2, 1]); for (const s of [-1, 1]) addBox(x + s * 1.6, top, z1 - 1.2, 0.06, 1.7, 0.06, MT.metal(), { collide: false }); addMesh(boxGeo(3.2, 0.02, 0.02), GS_M.wire(), x, top + 1.65, z1 - 1.2, { cast: false }); for (let i = 0; i < 3; i++) addMesh(boxGeo(0.5, 0.6, 0.02), mat('gscloth' + i, { color: [0xd8d8e0, 0x6a7ab8, 0xc86a5a][i], rough: 1, side: THREE.DoubleSide }), x - 1 + i * 0.9, top + 1.3, z1 - 1.2, { cast: false }); }
    info.flat = true;
  } else {
    // a low-pitched corrugated tin roof over a parapet-less house: the blue (or rusty red) roofs that dot the town
    const rm = roofKind === 'tin' ? GS_M.tin() : GS_M.tinR(), pitch = 0.2, along = w >= d, half = (along ? d : w) / 2 + 0.4, slope = half / Math.cos(pitch);
    for (const s of [-1, 1]) { if (along) addMesh(boxGeo(w + 0.8, 0.1, slope, 2), rm, x, top + Math.tan(pitch) * half / 2, z + s * half / 2, { rot: [s * pitch, 0, 0] }); else addMesh(boxGeo(slope, 0.1, d + 0.8, 2), rm, x + s * half / 2, top + Math.tan(pitch) * half / 2, z, { rot: [0, 0, -s * pitch] }); }
    if (along) for (const s of [-1, 1]) addMesh(new THREE.CylinderGeometry(0.01, Math.tan(pitch) * half, 0.1, 3), gsWallPlain(wk), x + s * w / 2, top + Math.tan(pitch) * half / 2, z, { rot: [0, 0, s * Math.PI / 2], cast: false });
    info.flat = false;
  }
  if (o.far) return info;
  if (fl >= 2 && Math.random() < 0.3 && gsRouteD(x, z) < 30) info.balc = true;
  (G.gsB ||= []).push(info); return info;
}
/* a balcony on the face toward a street or alley (n/s/e/w), at the second floor, with a rail; someone can stand on it */
function gsBalcony(b, side) {
  const y = b.y + 3.0, dep = 1.1, rm = MT.metal();
  if (side === 's' || side === 'n') { const z = side === 's' ? b.z1 + dep / 2 : b.z0 - dep / 2, L = Math.min(b.w - 1, 5); addBox(b.x, y, z, L, 0.18, dep, GS_M.para(), { collide: false }); addCollider(b.x - L / 2, y - 0.3, z - dep / 2, b.x + L / 2, y + 0.18, z + dep / 2, { bullet: false });
    addBox(b.x, y + 0.18, z + (side === 's' ? dep / 2 : -dep / 2), L, 1.0, 0.06, rm, { collide: false }); return v3(b.x, y + 0.2, z); }
  const x = side === 'e' ? b.x1 + dep / 2 : b.x0 - dep / 2, L = Math.min(b.d - 1, 5); addBox(x, y, b.z, dep, 0.18, L, GS_M.para(), { collide: false }); addCollider(x - dep / 2, y - 0.3, b.z - L / 2, x + dep / 2, y + 0.18, b.z + L / 2, { bullet: false });
  addBox(x + (side === 'e' ? dep / 2 : -dep / 2), y + 0.18, b.z, 0.06, 1.0, L, rm, { collide: false }); return v3(x, y + 0.2, b.z);
}
/* the shopfront on a street-facing ground floor: a shutter or glass, the sign board over it */
function gsShopfront(b, side) {
  const name = GS_SHOPS[(G.gsShopI = (G.gsShopI ?? -1) + 1)]; if (!name) return; const col = pick(GS_SIGNC);
  const along = side === 'n' || side === 's', L = (along ? b.w : b.d) - 0.6, sh = 1.0, sy = b.y + 3.0;
  const sm = gsSign(name, col, L, sh); const off = 0.32;
  const pos = side === 's' ? v3(b.x, sy, b.z1 + off) : side === 'n' ? v3(b.x, sy, b.z0 - off) : side === 'e' ? v3(b.x1 + off, sy, b.z) : v3(b.x0 - off, sy, b.z);
  const ry = side === 's' ? 0 : side === 'n' ? Math.PI : side === 'e' ? Math.PI / 2 : -Math.PI / 2;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(L, sh), sm); sign.position.copy(pos); sign.rotation.y = ry; G.world.add(sign);
  const box = addMesh(boxGeo(along ? L : 0.5, sh + 0.12, along ? 0.5 : L), mat('gssignbox', { color: 0xe8e6e0, rough: 0.6 }), pos.x - (side === 'e' ? 0.27 : side === 'w' ? -0.27 : 0), sy, pos.z - (side === 's' ? 0.27 : side === 'n' ? -0.27 : 0), { cast: false });
  gsShopBays(b, side, Math.random() < 0.4); // the ground floor behind: bays of glass, doors, shutters (m9b-dress.js)
  if (Math.random() < 0.35) { const vs = gsSign(name.slice(0, 4), col, 0.6, 2.4); const v = new THREE.Mesh(boxGeo(0.12, 2.4, 0.7), vs); v.position.set(pos.x + (along ? (Math.random() < 0.5 ? -1 : 1) * (L / 2 - 0.3) : 0) + (side === 'e' ? 0.4 : side === 'w' ? -0.4 : 0), sy + 2.2, pos.z + (along ? (side === 's' ? 0.4 : -0.4) : (Math.random() < 0.5 ? -1 : 1) * (L / 2 - 0.3))); v.rotation.y = along ? Math.PI / 2 : 0; G.world.add(v); }
}
/* rectangle minus rectangle: the parts of r outside k */
function gsSub(r, k) {
  const [x0, z0, x1, z1] = r, [a0, b0, a1, b1] = k; if (a0 >= x1 || a1 <= x0 || b0 >= z1 || b1 <= z0) return [r];
  const out = []; if (a0 > x0) out.push([x0, z0, a0, z1]); if (a1 < x1) out.push([a1, z0, x1, z1]);
  const mx0 = Math.max(x0, a0), mx1 = Math.min(x1, a1); if (b0 > z0) out.push([mx0, z0, mx1, b0]); if (b1 < z1) out.push([mx0, b1, mx1, z1]); return out;
}
const gsNearRoad = (x, z, m = 1.2) => GS_ROADS.some(([a0, b0, a1, b1]) => x > a0 - m && x < a1 + m && z > b0 - m && z < b1 + m);
const gsNearKeep = (x, z, m = 1.2) => GS_KEEP.some(([a0, b0, a1, b1]) => x > a0 - m && x < a1 + m && z > b0 - m && z < b1 + m);
/* the town: lots row by row, cut around every street and alley, a house on each piece */
function gsTown() {
  G.gsB = []; G.gsShopI = -1;
  const near = (x, z) => gsRouteD(x, z) < 70;
  for (let z = -46; z > -430;) { const dz = rand(9, 13.5); const zb = z - dz;
    for (let x = -190; x < 230;) { const dx = rand(7.5, 12.5); let pieces = [[x, zb, x + dx, z]];
      for (const k of GS_KEEP) pieces = pieces.flatMap((p) => gsSub(p, k));
      for (const p of pieces) { if (p[2] - p[0] < 3.4 || p[3] - p[1] < 3.4) continue;
        const ins = (v, k) => (gsNearKeep(...(k ? [v, (p[1] + p[3]) / 2] : [(p[0] + p[2]) / 2, v]), 0.6) ? 0 : rand(0.15, 0.7)); // flush on a street or alley, a little gap between neighbours
        const r = [p[0] + ins(p[0], 1), p[1] + ins(p[1], 0), p[2] - ins(p[2], 1), p[3] - ins(p[3], 0)];
        const cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2, isNear = near(cx, cz);
        if (isNear && Math.random() < 0.07 && r[2] - r[0] > 7 && r[3] - r[1] > 7) { gsYard(r); continue; }
        const b = gsHouse(r[0], r[1], r[2], r[3], { ...(G.gbTall && z === -46 && r[0] > 3 && r[0] < 11 ? { fl: 4, roof: 'flat', wall: G.gbTall } : null) /* m9h: the corner house the gunship pulls down */, far: !isNear, collide: cx > -95 && cx < 215 });
        if (!b || !isNear) continue;
        // which faces look onto a street (shops) or an alley (balconies)
        const faces = { s: [cx, r[3] + 1.6], n: [cx, r[1] - 1.6], e: [r[2] + 1.6, cz], w: [r[0] - 1.6, cz] };
        let shop = false; for (const s in faces) { const [fx, fz] = faces[s]; if (!shop && gsNearRoad(fx, fz, 0) && Math.random() < 0.8) { gsShopfront(b, s); shop = true; } else if (b.balc && gsNearKeep(fx, fz, 0) && !b.bal) { b.bal = gsBalcony(b, s); b.balS = s; } } }
      x += dx; }
    z = zb; }
  gsDressTown();
}
/* a walled yard: brick fence round it, a single-storey house with a blue tin roof, the jar terrace */
function gsYard(r) {
  const [x0, z0, x1, z1] = r, wm = GS_M.wall(), h = 1.8, y = (x, z) => G.groundAt(x, z) - 0.1;
  for (const [ax, az, bx, bz] of [[x0, z1, x1, z1], [x0, z0, x1, z0], [x0, z0, x0, z1], [x1, z0, x1, z1]]) { const L = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, alongX = Math.abs(bx - ax) > 0.1;
    const gate = gsNearKeep(mx + (alongX ? 0 : (ax === x0 ? -1.5 : 1.5)), mz + (alongX ? (az === z1 ? 1.5 : -1.5) : 0), 0) ? 2.2 : 0;
    if (gate) { const s = (L - gate) / 2; for (const k of [-1, 1]) { const cx = alongX ? mx + k * (gate / 2 + s / 2) : mx, cz = alongX ? mz : mz + k * (gate / 2 + s / 2); addBox(cx, y(cx, cz), cz, alongX ? s : 0.22, h, alongX ? 0.22 : s, wm, { tile: 2 }); }
      addBox(alongX ? mx : mx, y(mx, mz), mz, alongX ? gate : 0.08, 2.0, alongX ? 0.08 : gate, mat('gsgate', { color: 0x2e5a7a, map: 'metal', metal: 0.4 }), { collide: false }); } /* the steel gate, open */
    else addBox(mx, y(mx, mz), mz, alongX ? L : 0.22, h, alongX ? 0.22 : L, wm, { tile: 2 }); }
  const w = x1 - x0, d = z1 - z0; gsHouse(x0 + 1, z0 + 1, x0 + Math.min(w - 1.5, 9), z0 + Math.min(d - 3, 6.5), { fl: 1, roof: Math.random() < 0.7 ? 'tin' : 'tinR', wall: pick(['white', 'cream', 'grey']) });
  const jx = x1 - 2, jz = z1 - 2; addBox(jx, y(jx, jz), jz, 2.6, 0.4, 1.8, GS_M.para(), { collide: false }); for (let i = 0; i < 6; i++) { const s = rand(0.3, 0.42); const m = addMesh(new THREE.SphereGeometry(s, 8, 6), GS_M.jar(), jx - 0.9 + (i % 3) * 0.9, y(jx, jz) + 0.4 + s, jz - 0.4 + Math.floor(i / 3) * 0.8); m.scale.y = 1.25; }
  G.covers.push(v3(x0 + 1.2, 0, z1 - 1.2), v3(x1 - 1.2, 0, z0 + 1.2));
}
/* ---------------- streets ---------------- */
function gsStreet(x0, z0, x1, z1, alongX) {
  const asp = MT.asphalt(), walk = GS_M.walk(), curb = GS_M.curb(), yel = mat('gsyel', { color: 0xe0b020, rough: 0.6 }), wht = mat('gswht', { color: 0xe8e8e2, rough: 0.6 });
  if (alongX) { const zc = (z0 + z1) / 2; gsFlat(x0, z0 + 2, x1, z1 - 2, asp, 0.03, 6); gsFlat(x0, z0, x1, z0 + 2, walk, 0.1, 2); gsFlat(x0, z1 - 2, x1, z1, walk, 0.1, 2);
    for (const zz of [zc - 0.12, zc + 0.12]) gsFlat(x0, zz - 0.06, x1, zz + 0.06, yel, 0.045); }
  else { const xc = (x0 + x1) / 2; gsFlat(x0 + 2, z0, x1 - 2, z1, asp, 0.03, 6); gsFlat(x0, z0, x0 + 2, z1, walk, 0.1, 2); gsFlat(x1 - 2, z0, x1, z1, walk, 0.1, 2);
    for (const xx of [xc - 0.12, xc + 0.12]) gsFlat(xx - 0.06, z0, xx + 0.06, z1, yel, 0.045); }
}
function gsCrosswalk(x, z, alongX, w = 8) { const wht = mat('gswht', { color: 0xe8e8e2, rough: 0.6 }); for (let i = -3; i <= 3; i++) { if (alongX) gsFlat(x + i * 1.0 - 0.25, z - 2.2, x + i * 1.0 + 0.25, z + 2.2, wht, 0.045); else gsFlat(x - 2.2, z + i * 1.0 - 0.25, x + 2.2, z + i * 1.0 + 0.25, wht, 0.045); } }
/* concrete utility poles with crossarms, and the sagging wires between them */
function gsPoles(pts) {
  const pm = GS_M.pole(), wm = GS_M.wire(); let prev = null;
  for (const [x, z] of pts) { const y = G.groundAt(x, z); addBox(x, y, z, 0.28, 9.5, 0.28, pm, { tile: 2 }); addBox(x, y + 8.7, z, 1.8, 0.12, 0.12, MT.metal(), { collide: false }); addMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 8), mat('gstrans', { color: 0x7a7c78, metal: 0.4 }), x + 0.35, y + 7.6, z, { cast: false });
    if (prev) { const [px, pz, py] = prev; for (const off of [-0.7, 0, 0.7]) { const a = v3(px + off, py + 8.75, pz), b = v3(x + off, y + 8.75, z), m = a.clone().lerp(b, 0.5); m.y -= 0.6; for (const [p, q] of [[a, m], [m, b]]) { const L = p.distanceTo(q), mid = p.clone().lerp(q, 0.5); const me = addMesh(new THREE.CylinderGeometry(0.018, 0.018, L, 3), wm, mid.x, mid.y, mid.z, { cast: false }); me.quaternion.setFromUnitVectors(v3(0, 1, 0), q.clone().sub(p).normalize()); } } }
    prev = [x, z, y]; }
}
/* alley floor and clutter: gas bottles, basins, a scooter, crates, a few planters */
function gsAlley(x0, z0, x1, z1) {
  gsFlat(x0, z0, x1, z1, GS_M.alley(), 0.04, 3);
  const L = Math.max(x1 - x0, z1 - z0), alongX = x1 - x0 > z1 - z0, n = Math.floor(L / 7);
  for (let i = 0; i < n; i++) { const t = (i + rand(0.2, 0.8)) / n, side = Math.random() < 0.5 ? -1 : 1;
    const px = alongX ? x0 + (x1 - x0) * t : (x0 + x1) / 2 + side * ((x1 - x0) / 2 - 0.35), pz = alongX ? (z0 + z1) / 2 + side * ((z1 - z0) / 2 - 0.35) : z0 + (z1 - z0) * t, y = G.groundAt(px, pz); const r = Math.random();
    if (r < 0.3) { for (let k = 0; k < randi(1, 3); k++) addMesh(new THREE.CylinderGeometry(0.17, 0.17, 1.15, 8), mat('gslpg', { color: pick([0x6a6e72, 0x2c5a9a]), rough: 0.5, metal: 0.3 }), px + (alongX ? k * 0.38 : 0), y + 0.58, pz + (alongX ? 0 : k * 0.38)); }
    else if (r < 0.5) addMesh(new THREE.CylinderGeometry(0.42, 0.3, 0.28, 10), mat('gsbasin', { color: pick([0xc82a2a, 0x2a6ac8]), rough: 0.5 }), px, y + 0.14, pz);
    else if (r < 0.65) { addBox(px, y, pz, 0.5, 0.42, 0.7, mat('gscrate', { color: 0x2a6a3a, rough: 0.7 }), { collide: false }); addBox(px, y + 0.42, pz, 0.5, 0.42, 0.7, mat('gscrate2', { color: 0x2a4ea8, rough: 0.7 }), { collide: false }); }
    else if (r < 0.75) { const g = new THREE.Group(); g.position.set(px, y, pz); g.rotation.y = alongX ? 0.15 : Math.PI / 2 + 0.15; G.world.add(g); const bm = mat('gsscoot', { color: pick([0xc8c8c4, 0xb82a2a, 0x2a2a2a]), rough: 0.4, metal: 0.3 }); for (const s of [-0.6, 0.6]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 10), MT.dark()); wh.rotation.z = Math.PI / 2; wh.position.set(0, 0.25, s); g.add(wh); } const bd = new THREE.Mesh(boxGeo(0.4, 0.5, 1.2), bm); bd.position.y = 0.55; g.add(bd); const box = new THREE.Mesh(boxGeo(0.45, 0.4, 0.45), mat('gsdelbox', { color: 0xe8e4d8 })); box.position.set(0, 1.0, 0.4); g.add(box); }
    else addMesh(new THREE.CylinderGeometry(0.3, 0.22, 0.45, 8), mat('gspot', { color: 0x8a5a3a, rough: 0.9 }), px, y + 0.22, pz); }
}
/* ---------------- the sea front: beach, sea wall with gaps, the coastal road, 거진항 ---------------- */
function gsSeafront() {
  const conc = mat('gsseawall', { map: 'concrete', color: 0xa8a49a });
  // the sea wall along the top of the beach, gaps where the boats' lanes and the tanks come up
  const gaps = [[-44, -20], [-9, 9], [30, 54]];
  for (let x = -260; x < 280; x += 6) { if (gaps.some(([a, b]) => x + 3 > a && x + 3 < b)) continue; const y = G.groundAt(x + 3, -27); addBox(x + 3, y - 0.5, -27, 6, 1.5, 0.8, conc, { tile: 2 }); G.covers.push(v3(x + 3, 0, -25.6)); }
  for (const [a, b] of gaps) for (const x of [a, b]) { const y = G.groundAt(x, -27); addBox(x, y - 0.5, -27, 0.9, 1.7, 1.0, conc); }
  gsStreet(-400, -46, 400, -26, true); gsCrosswalk(0, -36, false);
  // tetrapods heaped at the east end, by the breakwater; the anti-landing junk across the sand
  for (let i = 0; i < 40; i++) { const x = rand(-150, 170), z = rand(-18, 6); if (gaps.some(([a, b]) => x > a - 4 && x < b + 4) || Math.abs(x) < 26) continue; crushable(x, z, Math.random() < 0.5 ? 'hedgehog' : 'tetra'); }
  for (const z of [-6, -16]) for (let x = -140; x < 160; x += rand(15, 24)) if (Math.random() < 0.7 && !gaps.some(([a, b]) => x > a - 6 && x < b + 6)) crushable(x, z, 'wire', { len: rand(8, 12) });
  // 거진항: two breakwaters, the red and white lighthouses on their heads, boats in the basin and pulled up on the slip
  const bw = mat('gsbreak', { map: 'concrete', color: 0xb4b0a6 });
  addBox(-150, -1.2, 70, 10, 4, 160, bw, { tile: 3 }); addBox(-205, -1.2, 150, 110, 4, 10, bw, { tile: 3 });
  for (let i = 0; i < 70; i++) { const z = rand(-10, 150); crushable(-143 + rand(-1, 3), z, 'tetra'); }
  const lh = (x, z, col) => { const y = 2.8; addMesh(new THREE.CylinderGeometry(1.3, 1.7, 12, 14), mat('gslh' + col, { color: col, rough: 0.5 }), x, y + 6, z); addMesh(new THREE.CylinderGeometry(1.0, 1.0, 1.4, 10), MT.glass(), x, y + 12.7, z); addMesh(new THREE.ConeGeometry(1.4, 1.2, 10), mat('gslh' + col, {}), x, y + 14, z); };
  lh(-150, 148, 0xc8302a); lh(-255, 150, 0xf0f0ea);
  for (const [x, z, r] of [[-180, 40, 0.3], [-196, 60, -0.2], [-172, 92, 0.1], [-212, 104, 2.9], [-188, 122, 3.2]]) gsBoat(x, z, r, true);
  for (const [x, z, r] of [[-104, -2, 1.3], [-92, 4, 1.6], [-120, 2, 1.1]]) gsBoat(x, z, r, false);
  // the fish market shed at the head of the harbour
  { const x = -151, z = -62, y = G.groundAt(x, z) - 0.1; addBox(x, y, z, 60, 6.5, 28, gsWallMat('white'), { tile: 3 }); for (const s of [-1, 1]) addMesh(boxGeo(62, 0.14, 15.4, 2), GS_M.tin(), x, y + 7.6, z + s * 7.2, { rot: [s * 0.18, 0, 0] });
    const sm = gsSign('거진항 수산물 위판장', '#1e5aa0', 20, 2.2); const s = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.2), sm); s.position.set(x, y + 5.2, z + 14.05); G.world.add(s);
    for (let i = 0; i < 14; i++) addBox(x - 26 + i * 4, y, z + 16, 0.9, 0.4, 0.6, mat('gsfishbox', { color: pick([0x2a6ac8, 0xd8d8d2, 0xc82a2a]) }), { collide: false }); }
  // the school yard: a fence and the dirt pitch
  gsFlat(-60, -142, -30, -118, mat('gsdirt', { map: 'dirt', color: 0xa89a80 }), 0.04, 4);
  fence(-60, -118, -30, -118, 2.2); fence(-60, -142, -60, -118, 2.2);
  // the lighthouse up on the headland
  { const x = 300, z = -40, y = G.groundAt(x, z); addMesh(new THREE.CylinderGeometry(2.2, 2.8, 18, 16), mat('gslhw', { color: 0xf2f0ea, rough: 0.5 }), x, y + 9, z); addMesh(new THREE.CylinderGeometry(1.8, 1.8, 2.2, 12), MT.glass(), x, y + 19.1, z); addMesh(new THREE.ConeGeometry(2.4, 2, 12), mat('gslhr', { color: 0xb82a22 }), x, y + 21.2, z); }
  for (let i = 0; i < 60; i++) { const a = rand(0, TAU), r = rand(20, 110); const x = 300 + Math.cos(a) * r, z = -40 + Math.sin(a) * r * 0.8; if (z > -10 && x < 260) continue; pine(x, z, rand(1.1, 1.8), false); }
}
function gsBoat(x, z, rot, afloat) {
  const g = new THREE.Group(); g.position.set(x, afloat ? -0.4 : G.groundAt(x, z) + 0.1, z); g.rotation.set(0, rot, afloat ? 0 : 0.14); G.world.add(g);
  const hull = mat('gsboat' + (Math.abs(Math.round(x)) % 3), { color: [0x2a5fa8, 0xe8e6e0, 0x2a8a6a][Math.abs(Math.round(x)) % 3], rough: 0.6 }), white = mat('gsboatw', { color: 0xf0eeea, rough: 0.6 });
  const h = new THREE.Mesh(boxGeo(3.2, 1.6, 9), hull); h.position.y = 0.8; h.castShadow = true; g.add(h);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.2, 4), hull); bow.rotation.set(-Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.6); bow.position.set(0, 0.9, -6); g.add(bow);
  const wh = new THREE.Mesh(boxGeo(2.2, 2, 2.4), white); wh.position.set(0, 2.6, 1.6); g.add(wh); const win = new THREE.Mesh(boxGeo(2.25, 0.5, 1.8), MT.glass()); win.position.set(0, 3.1, 1.4); g.add(win);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5, 6), white); mast.position.set(0, 4.4, -0.8); g.add(mast);
  for (let i = 0; i < 5; i++) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 5), mat('gssquidlamp', { color: 0xfff6d8, emissive: 0xfff0c0, ei: 0.2 })); lamp.position.set(0, 3.6, -3.5 + i * 0.8); g.add(lamp); } // the squid boats' lamp string
  { const cast = new Set(g.children.filter((o) => o.castShadow).map((o) => o.material)); mergeLocal(g); for (const o of g.children) o.castShadow = cast.has(o.material); plainJoin(g); }
  if (afloat) { let t = rand(0, 9); G.updaters.push((dt) => { t += dt; g.position.y = -0.4 + Math.sin(t * 0.9) * 0.12; g.rotation.z = Math.sin(t * 0.7) * 0.05; if (G.mode !== 'play' && G.mode !== 'pause') return true; }); }
  else addCollider(x - 2.4, g.position.y, z - 4.8, x + 2.4, g.position.y + 1.8, z + 4.8);
}
/* ---------------- 7번 국도 viaduct and the 46번 ramp ---------------- */
const GS_RAMP = [[36, -460], [62, -466], [80, -480], [91, -503], [97, -536], [100, -578], [101, -630], [102, -700]];
function gsRampLen() { let L = 0; for (let i = 0; i < GS_RAMP.length - 1; i++) L += Math.hypot(GS_RAMP[i + 1][0] - GS_RAMP[i][0], GS_RAMP[i + 1][1] - GS_RAMP[i][1]); return L; }
function gsRampAt(d) { for (let i = 0; i < GS_RAMP.length - 1; i++) { const [ax, az] = GS_RAMP[i], [bx, bz] = GS_RAMP[i + 1], L = Math.hypot(bx - ax, bz - az); if (d <= L || i === GS_RAMP.length - 2) { const t = clamp(d / L, 0, 1); return [ax + (bx - ax) * t, az + (bz - az) * t]; } d -= L; } }
function gsRampY(d) { const L = gsRampLen(), e = GS_RAMP[GS_RAMP.length - 1]; return lerp(GS.deck, G.groundAt(e[0], e[1]) + 0.1, smooth(clamp((d - 30) / (L - 30), 0, 1))); }
/* the deck height for vehicles: the main deck, the ramp, else the ground */
function gsDeckY(x, z) {
  if (Math.abs(z - GS.VZ) < 10.5 && x > GS.vx0 && x < GS.vx1) { if (G.gsCut && x > GS.cutA && x < GS.cutB) return G.groundAt(x, z); return GS.deck; }
  let best = 1e9, bd = 0, acc = 0; for (let i = 0; i < GS_RAMP.length - 1; i++) { const [ax, az] = GS_RAMP[i], [bx, bz] = GS_RAMP[i + 1], vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz, L = Math.sqrt(L2), t = clamp(((x - ax) * vx + (z - az) * vz) / L2, 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bd = acc + t * L; } acc += L; }
  if (best < 5.5) return gsRampY(bd);
  return G.groundAt(x, z);
}
function gsViaduct() {
  const conc = mat('gsvconc', { map: 'concrete', color: 0xb8b4aa }), dark = mat('gsvconcd', { map: 'concrete', color: 0x8e8a82 }), asp = MT.asphalt(), wht = mat('gswht', { color: 0xe8e8e2, rough: 0.6 }), yel = mat('gsyel', { color: 0xe0b020, rough: 0.6 });
  const D = GS.deck, Z = GS.VZ, spans = {};
  const span = (xa, xb, parent) => { const g = new THREE.Group(); g.position.set((xa + xb) / 2, 0, Z); (parent || G.staticRoot).add(g); const L = xb - xa;
    const B = (w, h, d, m, x, y, z, tile = 3) => { const me = new THREE.Mesh(boxGeo(w, h, d, tile), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
    B(L, 0.45, 21, conc, 0, D - 0.22, 0); B(L, 0.03, 19.6, asp, 0, D + 0.01, 0, 6); // slab and wearing course
    for (const s of [-1, 1]) { if (s < 0 && xa >= 45 && xa < 105) continue; B(L, 1.05, 0.5, conc, 0, D + 0.5, s * 10.2); B(L, 0.08, 0.12, MT.metal(), 0, D + 1.12, s * 10.2); } // parapets with a steel top rail (none on the north edge where the 46 ramp peels off)
    B(L, 0.85, 0.6, conc, 0, D + 0.42, 0); // the central barrier
    for (const zz of [-5, 5]) for (let k = 0; k < L / 12; k++) B(4, 0.02, 0.14, wht, -L / 2 + 6 + k * 12, D + 0.035, zz, 0); // lane dashes
    for (const s of [-1, 1]) B(L, 0.02, 0.14, yel, 0, D + 0.035, s * 0.55, 0);
    for (const zz of [-7.5, -2.5, 2.5, 7.5]) B(L, 1.6, 1.1, dark, 0, D - 1.25, zz); // the box girders under
    if (Math.round(xa) % 60 === 0) for (const s of [-1, 1]) { B(0.22, 9, 0.22, MT.metal(), 0, D + 4.5, s * 10.2, 0); B(0.2, 0.15, 2.2, MT.metal(), 0, D + 8.9, s * 9.2, 0); }
    return g; };
  const pier = (x, parent) => { const g = new THREE.Group(); g.position.set(x, 0, Z); (parent || G.staticRoot).add(g); const gy = G.groundAt(x, Z) - 0.5, H = D - 2.05 - gy;
    for (const zz of [-4, 4]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, H, 14), conc); c.position.set(0, gy + H / 2, zz); c.castShadow = true; g.add(c); }
    const cap = new THREE.Mesh(boxGeo(2.6, 1.6, 19, 3), conc); cap.position.set(0, D - 2.85, 0); cap.castShadow = true; g.add(cap); return g; };
  for (let x = GS.vx0; x < GS.vx1; x += GS.span) { const xb = x + GS.span; if (x === GS.cutA || x === GS.pier0) { mergeLocal(spans[x] = span(x, xb, G.world)); continue; } span(x, xb); }
  for (let x = GS.vx0 + GS.span; x < GS.vx1; x += GS.span) { if (x === GS.pier0) { G.gsPier = pier(x, G.world); continue; } pier(x);
    for (const zz of [-4, 4]) addCollider(x - 1, G.groundAt(x, Z) - 1, Z + zz - 1, x + 1, D - 2, Z + zz + 1); G.covers.push(v3(x, 0, Z + 6), v3(x, 0, Z - 6)); }
  for (const zz of [-4, 4]) G.gsPierCols = (G.gsPierCols || []).concat([addCollider(GS.pier0 - 1, G.groundAt(GS.pier0, Z) - 1, Z + zz - 1, GS.pier0 + 1, D - 2, Z + zz + 1)]);
  G.gsSpans = [spans[GS.cutA], spans[GS.pier0]];
  // the deck as a floor up top (someone up there stands on it; nobody can climb up)
  addCollider(GS.vx0, D - 0.45, Z - 10.5, GS.cutA, D, Z + 10.5, { bullet: false }); addCollider(GS.cutB, D - 0.45, Z - 10.5, GS.vx1, D, Z + 10.5, { bullet: false });
  G.gsCutCol = addCollider(GS.cutA, D - 0.45, Z - 10.5, GS.cutB, D, Z + 10.5, { bullet: false });
  // the road signs over the deck
  for (const [x, t1, t2, ry] of [[-150, '7 속초 · 간성', '46 진부령 · 서울', 0], [250, '7 대진 · 통일전망대', '거진 · 거진항', Math.PI]]) { const s = signBoard(x, D + 6.3, Z + (ry ? -10 : 10), t1, { w: 9, bg: '#1d6a3a', size: 54, ry }); signBoard(x, D + 4.0, Z + (ry ? -10 : 10), t2, { w: 9, bg: '#1d6a3a', size: 54, ry }); addBox(x - 4.6, D, Z + (ry ? -10.6 : 10.6), 0.3, 7.6, 0.3, MT.metal(), { collide: false }); addBox(x + 4.6, D, Z + (ry ? -10.6 : 10.6), 0.3, 7.6, 0.3, MT.metal(), { collide: false }); }
  // the 46번 ramp: short spans along the curve, single columns, down into the valley
  const L = gsRampLen();
  for (let d = 26; d < L - 10; d += 9) { const [ax, az] = gsRampAt(d), [bx, bz] = gsRampAt(d + 9), ya = gsRampY(d), yb = gsRampY(d + 9); const mx = (ax + bx) / 2, mz = (az + bz) / 2, my = (ya + yb) / 2, ry = Math.atan2(bx - ax, bz - az), len = Math.hypot(bx - ax, bz - az) + 0.25, rx = Math.atan2(yb - ya, len);
    const g = new THREE.Group(); g.position.set(mx, my, mz); g.rotation.order = 'YXZ'; g.rotation.set(-rx, ry, 0); G.staticRoot.add(g);
    for (const [w, h, dd, m, y, x] of [[10, 0.45, len, conc, -0.22, 0], [9.4, 0.03, len, asp, 0.01, 0], [0.45, 1.0, len, conc, 0.5, -4.9], [0.45, 1.0, len, conc, 0.5, 4.9], [6, 1.3, len, dark, -1.1, 0]]) { const me = new THREE.Mesh(boxGeo(w, h, dd, 3), m); me.position.set(x, y, 0); me.castShadow = true; g.add(me); }
    const gy = G.groundAt(mx, mz); if (my - gy > 2.5 && Math.round(d) % 27 < 9) addMesh(new THREE.CylinderGeometry(1.1, 1.2, my - gy - 1.5, 12), conc, mx, gy + (my - gy - 1.5) / 2, mz); }
  // the embankment walls along the town side, the fence and the lot under the deck
  gsFlat(-400, -480, 400, -430, mat('gsgravel', { map: 'dirt', color: 0x8e887a }), 0.03, 5);
}
/* ---------------- the hills, the forest on them, the smoke of the war beyond ---------------- */
const GS_SM = {};
/* every puff and flame of every column in one draw (it was a sprite each: some two hundred draws over the town). They are laid down far to near, as
   the sprites were; the blend is premultiplied, so a puff covers what is behind it and a flame only adds its light */
function gsSmokeBatch() {
  if (GS_SM.me && GS_SM.me.parent === G.world) return GS_SM.me; const CAP = 900, geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), at = (k, z) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(CAP * z), z).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); return a; };
  geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv); geo.setAttribute('normal', q.attributes.normal); const A = { p: at('iP', 3), s: at('iS', 4), c: at('iC', 4) }; geo.instanceCount = 0;
  const m = new THREE.MeshBasicMaterial({ map: GS_SM.t, transparent: true, depthWrite: false, fog: false, premultipliedAlpha: true });
  m.onBeforeCompile = (sh) => { sh.uniforms.tFire = { value: GS_SM.f };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iP; attribute vec4 iS, iC; varying vec4 vC; varying float vF;').replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(iP, 1.0); vec2 qq = position.xy * iS.xy; float sc = cos(iS.z), ss = sin(iS.z); mvPosition.xy += vec2(sc * qq.x - ss * qq.y, ss * qq.x + sc * qq.y); gl_Position = projectionMatrix * mvPosition; vC = iC; vF = iS.w;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tFire; varying vec4 vC; varying float vF;').replace('#include <map_fragment>', 'diffuseColor *= (vF > 0.5 ? texture2D(tFire, vMapUv) : texture2D(map, vMapUv)) * vC;').replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\ngl_FragColor.a *= 1.0 - vF;'); };
  m.customProgramCacheKey = () => 'gssmoke'; const me = new THREE.Mesh(geo, m); me.frustumCulled = false; me.renderOrder = 2; me.userData.A = A; me.userData.shSkip = true; me.userData.CAP = CAP; G.world.add(me); (G.noAO ||= []).push(me); return GS_SM.me = me;
}
function gsSmokeDraw() {
  const me = gsSmokeBatch(), { p, s, c } = me.userData.A, L = GS_SM.L ||= [], e = camera.matrixWorldInverse.elements; L.length = 0;
  for (const C of G.gsSmokes) for (const K of [C.parts, C.flames]) for (const { s: q } of K) if (q.op > 0.002) { q.d = e[2] * q.position.x + e[6] * q.position.y + e[10] * q.position.z; L.push(q); }
  L.sort((a, b) => a.d - b.d); const n = Math.min(L.length, me.userData.CAP);
  for (let i = 0; i < n; i++) { const q = L[i], j = i * 4; p.array[i * 3] = q.position.x; p.array[i * 3 + 1] = q.position.y; p.array[i * 3 + 2] = q.position.z; s.array[j] = q.scale.x; s.array[j + 1] = q.scale.y; s.array[j + 2] = q.rot; s.array[j + 3] = q.fire || 0; c.array[j] = q.color.r; c.array[j + 1] = q.color.g; c.array[j + 2] = q.color.b; c.array[j + 3] = Math.min(1, q.op); }
  me.geometry.instanceCount = n; p.needsUpdate = s.needsUpdate = c.needsUpdate = true;
}
function gsSmoke(x, y, z, o = {}) {
  if (!GS_SM.t) { GS_SM.t = canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 14; i++) { const px = rand(34, 94), py = rand(34, 94), r = rand(18, 34), g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
    GS_SM.f = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 36, 0, 32, 36, 30); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.35, 'rgba(255,160,50,.9)'); g.addColorStop(0.7, 'rgba(220,60,10,.45)'); g.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
  const n = o.n ?? 16, H = o.h ?? 260, W = o.w ?? 24, sp = o.speed ?? 8, fogC = new THREE.Color(G.env.fog), wd = v3(-1, 0, -0.3).normalize(), col = { parts: [], flames: [] };
  for (let i = 0; i < n; i++) { const s = { position: v3(), scale: v3(1, 1, 1), rot: rand(0, TAU), color: new THREE.Color(), op: 0 }; col.parts.push({ s, p0: i / n, j: v3(rand(-1, 1), 0, rand(-1, 1)), sp: rand(-0.04, 0.04) }); }
  if (o.fire !== false) for (let i = 0; i < Math.min(4, o.flames ?? 3); i++) { const s = { position: v3(), scale: v3(1, 1, 1), rot: 0, color: new THREE.Color(1, 1, 1), op: 0, fire: 1 }; col.flames.push({ s, ox: rand(-W * 0.4, W * 0.4), oz: rand(-W * 0.4, W * 0.4), ph: rand(0, 10), k: rand(0.5, 1.1) }); }
  const lo = new THREE.Color(0.32, 0.1, 0.02), mid = new THREE.Color(0.009, 0.008, 0.007), hi = new THREE.Color(0.035, 0.035, 0.037), tmp = new THREE.Color();
  col.update = (t) => {
    for (const q of col.parts) { const p = (q.p0 + t * sp / H) % 1, hgt = p * H, drift = Math.pow(p, 1.6) * H * (o.lean ?? 0.5), sz = W * (0.7 + p * 3.4);
      q.s.position.set(x + wd.x * drift + q.j.x * W * 0.25 * (1 + p * 2), y + hgt, z + wd.z * drift + q.j.z * W * 0.25 * (1 + p * 2)); q.s.scale.setScalar(sz); q.s.rot += q.sp * 0.016;
      if (p < 0.1) tmp.copy(lo).lerp(mid, p / 0.1); else tmp.copy(mid).lerp(hi, (p - 0.1) / 0.9); tmp.lerp(fogC, 0.03 + p * p * 0.2); q.s.color.copy(tmp);
      q.s.op = Math.min(1, p / 0.04) * Math.pow(1 - p, 0.8) * (o.alpha ?? 0.92) * (col.k ?? 1); }
    for (const f of col.flames) { const fl = 0.75 + 0.25 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + f.ph * 2); f.s.position.set(x + f.ox, y + W * 0.25 * f.k * fl, z + f.oz); f.s.scale.set(W * 0.7 * f.k * fl, W * 0.95 * f.k * fl, 1); f.s.op = 0.75 * fl * (col.k ?? 1); } };
  if (!G.gsSmokes || G.gsSmokes.token !== G.token) { G.gsSmokes = []; G.gsSmokes.token = G.token; let t = 0; G.updaters.push((dt) => { if (G.mode !== 'play' && G.mode !== 'pause') return true; t += dt; for (const c of G.gsSmokes) c.update(t); gsSmokeDraw(); }); }
  G.gsSmokes.push(col); col.update(0); gsSmokeBatch(); return col;
}
function gsHills() {
  /* hills from the shore plain south and north of the map, from behind the town inside it; the 46번 valley stays open between them */
  { const far = (x) => smooth(clamp((Math.abs(x) - 460) / 260, 0, 1)), val = (x, a, b) => smooth(clamp((Math.abs(x - 98) - a) / b, 0, 1)); /* val: 0 on the ramp's own road, which nothing may cover */
    coastRidges({ left: G.gbWide ? 226 : 470, /* seen from the air (m9h) the town's bare slab ran on past its last house */ start: (x) => lerp(lerp(-760, -500, val(x, 34, 50)), -215 - 60 * Math.sin(x * 0.004 + 1), far(x)),
      gain: (x, z) => lerp(clamp((-540 - z) / 300, 0.12, 1), 1, far(x)) * lerp(lerp(0.12, 0.75, clamp((-900 - z) / 700, 0, 1)), 1, val(x, 45, 190)) }); }
  for (let i = 0; i < 260; i++) { const x = rand(-420, 420), z = rand(-700, -485); const cor = Math.abs(x - 98) < 28; if (cor && Math.random() < 0.8) continue; pine(x, z, rand(1.2, 2.0), false); }
  for (let i = 0; i < 40; i++) { const x = rand(-420, 420), z = rand(-480, -440); if (Math.abs(z - GS.VZ) < 14 || Math.random() < 0.5) continue; pine(x, z, rand(0.9, 1.4), false); }
  // the war beyond the ridge: smoke from the 간성 side, burning in the hills
  gsSmoke(-380, G.groundAt(-380, -820) - 4, -820, { h: 380, w: 34, flames: 2 }); gsSmoke(240, G.groundAt(240, -760) - 4, -760, { h: 320, w: 26 }); gsSmoke(-160, G.groundAt(-160, -620) - 3, -620, { h: 220, w: 18, flames: 2 }); gsSmoke(420, 10, -300, { h: 260, w: 22 });
}
/* ---------------- the whole map ---------------- */
function buildGoseongTown() {
  G.gsSh = G.gbWide || 0; const sh = G.gsSh; G.groundAt = gsGround; G.gsB = []; G.gsCut = false; G.gsShopI = -1;
  { const t = buildTerrain(1800, 280, 'sand', 6, 0xc4bca4, 0, -150); t.material = t.material.clone(); beachWet(t.material, { y: -0.3, a: 0.55, sea: 0x2c566a, z: [-20, 60 + sh], join: true }); ridgeGround(t.material, -474); }
  G.gsWater = waterPlane(0, 420 + sh, 2400, 820, -0.3, 0x24485a, true, 10 + sh); Object.assign(G.gsWater.material, { transparent: false, opacity: 1 }); /* opaque: see-through, it was darker over the ground's sheet than past its edge (x ±900), a line across the sea */ seaJoin(G.gsWater.material, 0x2c566a, 10 + sh, 46 + sh); G.waterY = -0.3; G.noWade = true;
  gsFlat(-400, -480, 400, -46, mat('gstownground', { map: 'concrete', color: 0x8a8882 }), 0.01, 6); // pavement and packed earth under the whole town
  gsSeafront();
  gsStreet(-6.5, -470, 6.5, -46, false); gsStreet(-400, -269, 400, -255, true); gsStreet(-400, -379, 400, -365, true);
  for (const z of [GS.B, GS.C]) { gsCrosswalk(0, z + 6, false); gsCrosswalk(0, z - 6, false); gsCrosswalk(9.5, z, true); gsCrosswalk(-9.5, z, true); }
  gsAlley(6.5, -189.6, 31.6, -186.4); gsAlley(28.4, -215, 31.6, -186.4); gsAlley(28.4, -216.6, 45.6, -213.4); gsAlley(42.4, -255, 45.6, -213.4);
  gsAlley(94.4, -312, 97.6, -269); gsAlley(94.4, -313.6, 111.6, -310.4); gsAlley(108.4, -365, 111.6, -310.4);
  gsTown();
  // poles: the main street, the cross streets, and up both alleys
  const ms = []; for (let z = -52; z > -460; z -= 26) ms.push([5.9, z]); gsPoles(ms); const ms2 = []; for (let z = -64; z > -460; z -= 26) ms2.push([-5.9, z]); gsPoles(ms2);
  for (const zc of [GS.B, GS.C]) { const a = []; for (let x = -180; x < 200; x += 27) a.push([x, zc + 6.1]); gsPoles(a); }
  gsPoles([[8, -188], [20, -188.2], [30, -197], [30, -208], [44, -224], [44, -240], [44, -254]]); gsPoles([[96, -272], [96, -290], [96, -308], [110, -324], [110, -342], [110, -362]]);
  gsPoles([[-150, -30], [-120, -30], [-90, -30], [-60, -30], [-30, -30], [0, -30], [30, -30], [60, -30], [90, -30], [120, -30], [150, -30]].map(([x, z]) => [x, -44.7]));
  // the bus stop and the 읍사무소 sign at the top of the main street
  signBoard(7.2, G.groundAt(7, -60) + 3.2, -60, '거진읍 · 거진항', { w: 4.4, bg: '#1d4f8a', size: 52, ry: -Math.PI / 2 });
  signBoard(-7.2, G.groundAt(-7, GS.B + 9) + 4.2, GS.B + 9, '중앙로 · 거진시장', { w: 4.4, bg: '#1d4f8a', size: 50, ry: Math.PI / 2 });
  signBoard(7.2, G.groundAt(7, GS.C + 9) + 4.2, GS.C + 9, '7번국도 · 속초 · 대진', { w: 5, bg: '#1d6a3a', size: 48, ry: -Math.PI / 2 });
  gsViaduct(); gsHills(); gsStairHouse();
  // parked and burnt cars along the streets (clear of the lanes the armour uses)
  for (let z = -70; z > -440; z -= rand(14, 26)) { const s = Math.random() < 0.5 ? -1 : 1; if (Math.abs(z - GS.B) < 12 || Math.abs(z - GS.C) < 12) continue; carProp(s * 4.75, z, rand(-0.05, 0.05), pick([0xd8d8d4, 0x2a2a2a, 0x8a8e92, 0x6a1a1a, 0x1a3a6a]), Math.random() < 0.3, Math.random() < 0.12, s); }
  for (const zc of [GS.B, GS.C]) for (let x = -170; x < 200; x += rand(13, 24)) { if (Math.abs(x) < 14 || Math.abs(x - 44) < 8 || Math.abs(x - 96) < 8 || Math.abs(x - 110) < 8) continue; const sd = pick([-1, 1]); carProp(x, zc + sd * 5, Math.PI / 2 + rand(-0.06, 0.06), pick([0xd8d8d4, 0x2a2a2a, 0x8a8e92, 0x6a1a1a, 0x1a3a6a]), Math.random() < 0.35, Math.random() < 0.1, -sd); }
  busProp(-28, GS.C - 3.5, Math.PI / 2 + 0.2, 0x2f6a46, true); truckProp(64, GS.B + 3.6, Math.PI / 2 - 0.1, 0x5c6156, true);
  // the checkpoint in the lot under the viaduct: sandbags, a truck, crates of shells, and the containers they use for cover
  for (const [x, z, L, r] of [[122, -414, 6, 0], [150, -420, 6, 0.3], [170, -404, 5, Math.PI / 2], [132, -392, 5, 0.1]]) sandbags(x, z, L, r);
  container(160, -440, Math.PI / 2, 0x2a4a6a); container(116, -436, 0.1, 0x8a3b2a); truckProp(178, -428, Math.PI / 2, 0x5c6156, false);
  for (let i = 0; i < 5; i++) crate(140 + i * 1.3, -432, 1.1, rand(0, 0.3));
  // smoke over the town: a burning block at the far end of the main street, the harbour fuel shed
  gsSmoke(-24, 9, -300, { h: 200, w: 14, flames: 3 }); gsSmoke(-170, 6, -62, { h: 160, w: 12, flames: 2 });
  for (const [x, z] of [[-40, -150], [60, -330], [-90, -240], [140, -200]]) addEmitter(v3(x, gsTownY(z) + 9, z), 'smoke', 2.6, 2.2);
  gsSignSheet();
}

/* the house at the edge of the lot with its outside steel stair: one long flight up the lot side, a landing at the corner, a short
   flight up the west side to the roof, the way a lot of houses here reach their rooftop. From up there the deck of 7번 국도 is at eye level. */
function gsStairHouse() {
  const x0 = 66, z0 = -430, x1 = 82, z1 = -420, info = gsHouse(x0, z0, x1, z1, { fl: 4, roof: 'flat', wall: 'white', bare: true }); if (!info) return;
  // only the water tanks and a jar terrace on this roof, on the south side, so nothing stands between the parapet and the viaduct
  for (const [tx, tz, c] of [[78.5, -422.2, 0], [76.6, -422.0, 2]]) { addMesh(new THREE.CylinderGeometry(0.7, 0.7, 1.55, 12), mat('gstank' + c, { color: GS_TANKC[c], rough: 0.55 }), tx, info.top + 0.92, tz); addMesh(boxGeo(1.55, 0.3, 1.55), MT.metal(), tx, info.top + 0.15, tz, { cast: false }); }
  for (let i = 0; i < 6; i++) { const sj = 0.3 + (i % 3) * 0.05, jm = addMesh(new THREE.SphereGeometry(sj, 8, 6), GS_M.jar(), 72 + (i % 3) * 0.8, info.top + 0.1 + sj * 0.9, -421.6 - Math.floor(i / 3) * 0.8); jm.scale.y = 1.25; }
  const top = info.top, pt = 0.2, ph = 0.95;
  addCollider(x0, top, z0, x1, top + ph, z0 + pt); addCollider(x0, top, z1 - pt, x1, top + ph, z1);
  addCollider(x0, top, z0, x0 + pt, top + ph, z1); addCollider(x1 - pt, top, z0, x1, top + ph, z1);
  const steel = mat('gsstair', { color: 0x3c5a48, rough: 0.6, metal: 0.25 }), tread = mat('gstread', { color: 0x4a4e4a, rough: 0.7, metal: 0.3 });
  const g = G.groundAt(80, -431), H = top + 1.0, rise = 0.222, run = 0.38;
  // flight 1: along the north face, going west, from the lot up to the corner landing
  const zA = -431.6, zB = -430.2, xS = 82.6, n1 = Math.round((xS - x0) / run), h1 = g + n1 * rise;
  for (let k = 1; k <= n1; k++) { const h = g + k * rise, cx = xS - (k - 0.5) * run; addBox(cx, h - 0.06, (zA + zB) / 2, run + 0.02, 0.06, zB - zA, tread, { collide: false, cast: false }); addCollider(cx - run / 2, h - 0.25, zA, cx + run / 2, h, zB); }
  { const len = Math.hypot(xS - x0, h1 - g), ang = Math.atan2(h1 - g, xS - x0), mx = (xS + x0) / 2, my = (g + h1) / 2; for (const [zz, y, hh] of [[zA - 0.05, -0.15, 0.22], [zA - 0.05, 0.95, 0.05]]) { const m = addMesh(boxGeo(len, hh, 0.06), steel, mx, my + y, zz); m.rotation.z = -ang; } }
  // the corner landing
  const lx0 = x0 - 1.8, lz1 = z0 + 0.2; addBox(lx0 + 0.9, h1 - 0.12, (zA + lz1) / 2, 1.8, 0.12, lz1 - zA, tread, { collide: false, cast: false }); addCollider(lx0, h1 - 0.3, zA, x0, h1, lz1);
  // flight 2: along the west face, going north (−x side of the house), to the top landing over the parapet
  const xA = lx0 + 0.2, xB = x0, n2 = Math.max(4, Math.round((H - h1) / rise)), r2 = (H - h1) / n2, zS = lz1;
  for (let k = 1; k <= n2; k++) { const h = h1 + k * r2, cz = zS + (k - 0.5) * run; addBox((xA + xB) / 2, h - 0.06, cz, xB - xA, 0.06, run + 0.02, tread, { collide: false, cast: false }); addCollider(xA, h - 0.25, cz - run / 2, xB, h, cz + run / 2); }
  const zT = zS + n2 * run;
  { const len = Math.hypot(zT - zS, H - h1), ang = Math.atan2(H - h1, zT - zS), m = addMesh(boxGeo(0.06, 0.22, len), steel, xA - 0.05, (h1 + H) / 2 - 0.15, (zS + zT) / 2); m.rotation.x = -ang; const r = addMesh(boxGeo(0.05, 0.05, len), steel, xA - 0.05, (h1 + H) / 2 + 0.95, (zS + zT) / 2); r.rotation.x = -ang; }
  { const rail = (x, y, z, w, d) => addBox(x, y + 0.925, z, w || 0.05, 0.05, d || 0.05, steel, { collide: false }); /* and level ones round the two landings */
    rail((lx0 + x0) / 2, h1, zA - 0.05, x0 - lx0, 0); rail(lx0 - 0.03, h1, (zA + zS) / 2, 0, zS - zA); rail(lx0 - 0.03, H, zT + 0.7, 0, 1.4); rail((lx0 + x0 + 0.2) / 2, H, zT + 1.44, x0 + 0.2 - lx0, 0); }
  // the top landing and the walkway over the parapet, the step down onto the roof
  addBox((lx0 + x0 + 1.0) / 2, H - 0.12, zT + 0.7, x0 + 1.0 - lx0, 0.12, 1.4, tread, { collide: false, cast: false }); addCollider(lx0, H - 0.3, zT, x0 + 0.2, H, zT + 1.4);
  addBox(x0 + 0.6, top, zT + 0.7, 0.8, 0.5, 1.4, tread, { collide: false, cast: false }); addCollider(x0 + 0.2, top, zT, x0 + 1.0, top + 0.5, zT + 1.4);
  // rails you can't step off: the outer side of flight 1 and the landing, the outer side of flight 2, the far end of the top landing
  addCollider(lx0, g + 0.7, zA - 0.12, xS, H + 1.1, zA, { bullet: false }); addCollider(lx0 - 0.12, h1, zA, lx0, H + 1.1, zT + 1.4, { bullet: false }); addCollider(lx0, H, zT + 1.4, x0 + 0.2, H + 1.1, zT + 1.52, { bullet: false });
  for (const [px, pz, py] of [[lx0, zA, h1], [x0 - 0.1, zA, h1], [lx0, zS, h1], [lx0, zT, H], [lx0, zT + 1.4, H], [lx0, (zS + zT) / 2, (h1 + H) / 2], [(x0 + xS) / 2, zA, (g + h1) / 2]]) addBox(px, g, pz, 0.12, py + 0.96 - g, 0.12, steel, { collide: false });
  G.gsStair = { top, g, h1, H, roof: [x0 + 3, zT + 0.7], path: [[xS + 0.8, -430.9], [x0 + 0.4, -430.9], [lx0 + 0.9, -430.4], [lx0 + 0.9, zT - 0.3], [lx0 + 0.9, zT + 0.7], [x0 + 0.6, zT + 0.7], [x0 + 3, zT + 0.7]] };
}
