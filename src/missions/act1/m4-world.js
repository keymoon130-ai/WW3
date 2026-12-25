/* ================= 「늑대의 이름」 map: the abandoned factory above Musan =================
   Everything stands where it is put (nothing is scattered). North is -z, and we come from the south:
     z 150  the ridge we look down from          z 104..58  the open snow under two searchlights
     z 58   the wire, a hole cut in it at x -14  z 50..0    the truck yard, its lane along x 0
     z -26  the hall's south wall, its rubbish containers and a fire drum in front of it
   The lane: in at the east gate (70, -12), round to face south along x 0, out at the south gate (0, 58) and away east at z 98. */
const WFM = { hole: [-14, 58], hall: [10, -39, 44, 26], docs: [27, -36.5], towers: [[-34, 53]], gateW: [-70, 10], bins: [[-11.6, -24.3], [-8.2, -24.3]], drum: [4, -20.4], dark: [-13.6, -22.6], gen: [-19.4, -24], lit: [],
  /* work lights nobody has switched on yet: under the hall's eaves, on the gantry, over the gates */
  flood: [[-9, 8.3, -25.5], [1, 8.3, -25.5], [14, 8.3, -25.5], [27, 8.3, -25.5], [19, 9.9, 6.6], [37, 9.9, 6.6], [19, 9.9, 43.4], [28, 9.9, 43.4], [-5, 3.7, 57.6], [5, 3.7, 57.6], [-35.6, 5.6, 28], [-18, 5.7, 38], [8.5, 5.7, 44], [9, 5.7, 6]] };
function wfGround(x, z) {
  const field = clamp((z - 62) / 8, 0, 1), up = smooth(clamp((z - 110) / 40, 0, 1)), back = smooth(clamp((z - 153) / 26, 0, 1));
  let y = field * (Math.sin(x * 0.21 + z * 0.09) * 0.16 + Math.sin(z * 0.27 - x * 0.06) * 0.12) * (1 - up * 0.5);
  y -= Math.exp(-(((z - 143) / 6) ** 2)) * 1.5 * Math.exp(-(((x + 9) / 14) ** 2)); y += up * (15 + Math.sin(x * 0.045 + 0.6) * 2.4 + Math.sin(x * 0.11) * 0.9) - back * 7;
  y -= up * (1 - clamp((z - 140) / 12, 0, 1)) * 1.6 * Math.exp(-((x + 11) / 5) * ((x + 11) / 5)); /* the gully we go down by */
  { const road = Math.exp(-(((z - 98) / 5) ** 2)) * clamp(x / 14, 0, 1); y *= 1 - road; }
  return y + wfNorth(x, z);
}
/* a rubbish container of the flat-lidded kind: pressed sides, two lids, wheels, a skirt of snow */
function wfBin(x, z, rot, col) {
  const y = G.groundAt(x, z), g = new THREE.Group(), C = mat('wfBin' + col, { map: 'container', color: col, rough: 0.8, metal: 0.2 }), D = mat('wfBinD', { color: 0x1b1d1c, rough: 0.9 }), sn = MT.snowM(); g.position.set(x, y, z); g.rotation.y = rot; G.staticRoot.add(g);
  mk(g, boxGeo(2.9, 1.15, 1.35, 1.4), C, 0, 0.78, 0); mk(g, boxGeo(3.0, 0.09, 1.45), D, 0, 0.2, 0); mk(g, boxGeo(3.0, 0.08, 0.09), C, 0, 1.36, 0.7); mk(g, boxGeo(3.0, 0.08, 0.09), C, 0, 1.36, -0.7);
  for (const s of [-1, 1]) { mk(g, boxGeo(1.42, 0.06, 1.42), D, s * 0.74, 1.46 + (s > 0 ? 0.1 : 0), 0, s > 0 ? -0.14 : 0); mk(g, boxGeo(0.1, 0.16, 0.7), D, s * 1.5, 0.95, 0); for (const q of [-0.5, 0.5]) mk(g, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), D, s * 1.2, 0.11, q, 0, 0, Math.PI / 2); for (let i = -1; i < 2; i++) mk(g, boxGeo(0.06, 1.0, 0.05), C, s * 0.72 + i * 0.4, 0.76, 0.69); }
  mk(g, boxGeo(1.3, 0.1, 1.2), sn, -0.74, 1.53, 0.04); mk(g, boxGeo(0.55, 0.42, 0.45), D, 1.0, 1.62, 0.2, 0.2, 0.5, 0.1);
  const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)); addCollider(x - 1.5 * c - 0.72 * s, y, z - 0.72 * c - 1.5 * s, x + 1.5 * c + 0.72 * s, y + 1.5, z + 0.72 * c + 1.5 * s, {});
}
/* a searchlight tower: braced angle-iron legs, a planked platform with a rail and a tin roof; returns the lamp (its head turns) */
function wfTower(x, z) {
  const y = G.groundAt(x, z), H = 8.2, g = new THREE.Group(), st = mat('wfIron', { map: 'metal', color: 0x6a6d6a, rough: 0.7, metal: 0.3 }), wd = MT.wood(), rod = (a, b, r = 0.045) => { const d = v3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 5), st); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); g.add(m); };
  g.position.set(x, y, z); G.staticRoot.add(g); const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, h) => v3(c[i % 4][0] * lerp(1.7, 1.05, h / H), h, c[i % 4][1] * lerp(1.7, 1.05, h / H));
  for (let i = 0; i < 4; i++) { rod(at(i, 0), at(i, H), 0.075); for (let k = 0; k < 3; k++) { const a = k * H / 3, b = a + H / 3; rod(at(i, a), at(i + 1, b)); rod(at(i, b), at(i + 1, b)); } rod(v3(c[i][0] * 1.4, H, c[i][1] * 1.4), v3(c[i][0] * 1.4, H + 2.4, c[i][1] * 1.4)); const n = c[(i + 1) % 4]; for (const h of [0.55, 1.05]) rod(v3(c[i][0] * 1.4, H + h, c[i][1] * 1.4), v3(n[0] * 1.4, H + h, n[1] * 1.4), 0.03); }
  mk(g, boxGeo(3, 0.12, 3, 1), wd, 0, H, 0); mk(g, boxGeo(3.3, 0.08, 3.3, 1.5), MT.rust(), 0, H + 2.45, 0, 0.08); mk(g, boxGeo(3.2, 0.1, 3.2), MT.snowM(), 0, H + 2.54, 0, 0.08);
  for (let i = 0; i < 20; i++) mk(g, boxGeo(0.42, 0.035, 0.035), st, 0, 0.35 + i * 0.4, 1.7 - i * 0.032); for (const s of [-1, 1]) rod(v3(s * 0.21, 0, 1.72), v3(s * 0.21, H + 0.9, 1.08), 0.022);
  for (const [a, b] of c) addCollider(x + a * 1.55 - 0.15, y, z + b * 1.55 - 0.15, x + a * 1.55 + 0.15, y + H, z + b * 1.55 + 0.15, {});
  const h = new THREE.Group(); h.position.set(x, y + H + 1.35, z + 1.55); h.rotation.order = 'YXZ'; G.world.add(h); const dk = mat('wfLampB', { color: 0x202322, rough: 0.7, metal: 0.3 });
  mk(h, new THREE.CylinderGeometry(0.42, 0.34, 0.5, 20), dk, 0, 0, 0, Math.PI / 2); mk(h, new THREE.TorusGeometry(0.42, 0.04, 6, 22), dk, 0, 0, -0.26); mk(h, new THREE.CircleGeometry(0.4, 22), basicMat('wfLens', 0xeaf2ff), 0, 0, -0.262, 0, Math.PI); for (const s of [-1, 1]) mk(h, boxGeo(0.05, 0.7, 0.08), dk, s * 0.48, -0.2, 0);
  return h;
}
/* a lamp on a post or a wall: the shade, a warm glow under it, and a patch of light lying on the snow */
function wfLamp(x, y, z, size = 7, post = true, col = 0xffb868) {
  const gy = G.groundAt(x, z); if (post) { addMesh(new THREE.CylinderGeometry(0.06, 0.09, y, 7), MT.metal(), x, gy + y / 2, z); addCollider(x - 0.12, gy, z - 0.12, x + 0.12, gy + y, z + 0.12, {}); }
  addMesh(new THREE.ConeGeometry(0.34, 0.24, 14, 1, true), MT.metal(), x, gy + y + 0.08, z, { cast: false }); WFM.lit.push(glow(x, gy + y - 0.06, z, col, 2.1));
  const p = new THREE.Mesh(vg('wfpool', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), wfPoolMat()); p.position.set(x, gy + 0.06, z); p.scale.set(size * 2, 1, size * 2); G.world.add(p); WFM.lit.push(p); (G.noAO = G.noAO || []).push(p);
}
const wfPoolMat = () => MATS.wfPool || (MATS.wfPool = new THREE.MeshBasicMaterial({ map: (GLOWTEX || glow(0, -50, 0).material.map), color: 0xc98a4a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
function wfPallet(x, z, n, rot = 0) { const y = G.groundAt(x, z); for (let i = 0; i < n; i++) addBox(x + Math.sin(i * 5.1) * 0.05, y + i * 0.15, z, 1.25, 0.13, 1.05, MT.wood(), { rotY: rot + Math.sin(i * 3.7) * 0.05, collide: false, tile: 1 }); addCollider(x - 0.62, y, z - 0.55, x + 0.62, y + n * 0.15, z + 0.55, {}); }
/* a snow bank: a long low hump, soft at the ends */
function wfBank(x, z, L, h, rot = 0) { const y = G.groundAt(x, z), g = new THREE.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI / 2); addMesh(g, MT.snowM(), x, y - 0.12, z, { rot: [0, rot, 0], cast: false }).scale.set(L / 2, h + 0.12, Math.min(1.5, 0.7 + h)); const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)), a = L * 0.4, b = 0.55; addCollider(x - a * c - b * s, y - 0.2, z - b * c - a * s, x + a * c + b * s, y + h * 0.8, z + b * c + a * s, {}); }
function wfPine(x, z, h, k) { const y = G.groundAt(x, z), bark = mat('wfBark', { color: 0x2b231c, rough: 1 }), nd = mat('wfNeedle', { color: 0x1c2a22, rough: 1 }), sn = MT.snowM(); addMesh(new THREE.CylinderGeometry(0.06, 0.2, h, 6), bark, x, y + h / 2, z); for (let i = 0; i < 6; i++) { const a = i / 6, r = (1 - a) * h * 0.26 + 0.18, yy = y + h * (0.2 + a * 0.76); addMesh(new THREE.ConeGeometry(r, h * 0.24, 8, 1), nd, x, yy, z, { rot: [0.05 * Math.sin(k + i), k + i * 1.3, 0.05 * Math.cos(k * 2 + i)] }); if (i % 2) addMesh(new THREE.ConeGeometry(r * 0.72, h * 0.13, 8, 1), sn, x, yy + h * 0.05, z, { rot: [0, k + i, 0], cast: false }); } addCollider(x - 0.2, y, z - 0.2, x + 0.2, y + h, z + 0.2, {}); }

/* the yard's diesel generator on its skid: housing with louvres, a panel on the end we come to, exhaust, cable to the hall */
function wfGen(x, z) {
  const y = G.groundAt(x, z), g = new THREE.Group(), C = mat('wfGenC', { map: 'metal', color: 0x59634e, rough: 0.8, metal: 0.1 }), D = mat('wfBinD', { color: 0x1b1d1c, rough: 0.9 }); g.position.set(x, y, z); G.staticRoot.add(g);
  mk(g, boxGeo(2.7, 0.18, 1.15), D, 0, 0.12, 0); mk(g, boxGeo(2.5, 1.15, 1.05, 1.4), C, 0, 0.8, 0); mk(g, boxGeo(2.6, 0.07, 1.15), C, 0, 1.4, 0); mk(g, boxGeo(2.3, 0.09, 0.95), MT.snowM(), -0.1, 1.46, 0); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) mk(g, boxGeo(0.95, 0.03, 0.05), D, -0.55, 0.55 + i * 0.1, s * 0.53, 0.5 * s);
  mk(g, new THREE.CylinderGeometry(0.05, 0.05, 0.7, 10), MT.rust(), -0.85, 1.75, 0.25); mk(g, boxGeo(0.05, 0.6, 0.7), D, 1.27, 0.95, 0); for (let i = 0; i < 3; i++) mk(g, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), mat('wfDial', { color: 0xc8c8bc, rough: 0.6 }), 1.3, 1.08, -0.2 + i * 0.2, 0, 0, Math.PI / 2); mk(g, boxGeo(0.05, 0.16, 0.06), mat('wfRed', { color: 0x9a2018, rough: 0.6 }), 1.32, 0.82, 0.1);
  for (let i = 0; i < 6; i++) addMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.32, 6), D, x + 1.8 + i * 1.02, G.groundAt(x + 1.8 + i, z) + 0.03, z - 1.0 - i * 0.12 + Math.sin(i * 2) * 0.05, { rot: [0, 0.1 * Math.sin(i * 2.3), Math.PI / 2], cast: false }); addCollider(x - 1.36, y, z - 0.6, x + 1.36, y + 1.5, z + 0.6, {});
}
function buildFactory() {
  WFM.lit.length = 0;
  G.groundAt = wfGround; { const t = buildTerrain(520, 200, 'snowdirt', 8).geometry.attributes; for (let i = 0; i < t.uv.count; i++) if (t.position.getZ(i) < WFO.lip) t.uv.setY(i, (t.position.getZ(i) - (WFO.top - t.position.getY(i))) / 8); } /* down the cliff the snow is laid along its face, not stretched */ buildMountains(600, 30, 0x5a626c, 60, 140, true, 0, 0, (x, z) => z < -300 && Math.abs(x) < 290); const g0 = (x, z) => G.groundAt(x, z);
  /* the wire: gates south (x 0), west (z 10) and east (z -12); the hole at x -14 with its cut flap folded back */
  fence(-70, 58, -15, 58, 3); fence(-13, 58, -5, 58, 3); fence(5, 58, 70, 58, 3); fence(70, -6, 70, 58, 3); fence(70, -90, 70, -18, 3); fence(-70, -90, WFO.gap[0], -90, 3); fence(WFO.gap[1], -90, 70, -90, 3); fence(-70, -90, -70, 4, 3); fence(-70, 16, -70, 58, 3);
  for (let i = 0; i < 4; i++) addMesh(boxGeo(1.9, 0.025, 0.025), MT.metal(), -14, g0(-14, 58) + 1.25 + i * 0.5, 58, { cast: false }); for (let i = 0; i < 4; i++) addMesh(boxGeo(0.02, 0.02, 1.2), MT.metal(), -15 + i * 0.06, g0(-15, 57) + 0.3 + i * 0.26, 57.45, { rot: [0.2, 0.25, 0], cast: false });
  for (const [x, z, a] of [[-5, 58, 0], [5, 58, 0], [70, -6, 1], [70, -18, 1], [-70, 4, 1], [-70, 16, 1]]) addBox(x, g0(x, z), z, 0.45, 3.4, 0.45, MT.concrete(), { tile: 1.5 });
  /* the hall and its lit room at the east end */
  const [hx, hz, hw, hd] = WFM.hall; room(hx, hz, hw, hd, 9, [{ side: 's', at: -12, w: 4, y1: 4 }, { side: 'w', at: 6, w: 3, y1: 3.2 }, { side: 'n', at: WFO.hole[0] - hx, w: 2.6, y1: 3 }, { side: 'n', at: 14, w: 3, y1: 3.2 }], { mat: MT.brick(), roofMat: MT.rust(), floor: true, tile: 3 });
  for (let i = 0; i < 8; i++) { const x = -9 + i * 5.4; if (Math.abs(x + 2) < 2.6) continue; addMesh(boxGeo(2.6, 1.5, 0.06), basicMat(i % 3 === 1 ? 'wfWinL' : 'wfWinD', i % 3 === 1 ? 0xb98a48 : 0x0e1318), x, 6.6, hz + hd / 2 + 0.15, { cast: false }); addMesh(boxGeo(2.8, 0.12, 0.3), MT.snowM(), x, 5.82, hz + hd / 2 + 0.2, { cast: false }); for (const s of [-0.65, 0, 0.65]) addMesh(boxGeo(0.06, 1.5, 0.08), MT.metal(), x + s, 6.6, hz + hd / 2 + 0.17, { cast: false }); }
  wfHall(); wfOutside();
  /* round it: two brick sheds, a store, the office block, the chimney, a gantry crane over the yard's east side */
  room(-42, -52, 18, 14, 6, [{ side: 'e', at: 0, w: 3, y1: 3.4 }, { side: 'n', at: 0, w: 2, y1: 2.6 }], { mat: MT.brick(), roofMat: MT.rust(), tile: 3 }); room(-44, 28, 16, 12, 6, [{ side: 'e', at: 0, w: 3, y1: 3.4 }], { mat: MT.brick(), roofMat: MT.rust(), tile: 3 }); room(48, 28, 14, 12, 5, [{ side: 'w', at: 0, w: 3, y1: 3.4 }], { mat: MT.concrete(), roofMat: MT.rust() });
  fixedDice('wolfFactory', () => building(52, -60, 16, 14, 14, { hue: 30, lit: 0, broken: 0.6 })); addMesh(new THREE.CylinderGeometry(1.4, 2, 34, 14), MT.brick(), -55, 17, -70); addCollider(-57, 0, -72, -53, 34, -68, {}); for (const y of [30, 32.4]) addMesh(new THREE.CylinderGeometry(1.62, 1.66, 0.4, 14), MT.concreteD(), -55, y, -70);
  for (const z of [6, 44]) for (const x of [19, 37]) addBox(x, g0(x, z), z, 0.7, 9, 0.7, MT.rust(), { tile: 2 }); for (const z of [6, 44]) addBox(28, 9, z, 19, 0.9, 0.7, MT.rust(), { tile: 2, collide: false }); for (const x of [19, 37]) addBox(x, 9.2, 25, 0.5, 0.5, 38, MT.rust(), { tile: 2, collide: false }); addBox(28, 9.7, 22, 18.4, 1.0, 1.4, MT.rust(), { tile: 2, collide: false }); addBox(25, 8.6, 22, 1.2, 1.1, 1.8, MT.metal(), { collide: false }); addMesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 5), MT.metal(), 25, 6.4, 22);
  for (const [x, z, r, c] of [[-24, 46, 0, 0x5a3a2a], [-27.4, 46, 0, 0x3a4a5a], [-24, 34, Math.PI / 2, 0x4a4a3a], [26, 40, Math.PI / 2, 0x3a4a5a], [28, 33, 0, 0x5a3a2a], [31.4, 33, 0, 0x4a4a3a], [-30, 6, 0, 0x5a3a2a], [-33.4, 6, 0, 0x4a4a3a], [-22, -40, 0, 0x3a4a5a], [50, 4, Math.PI / 2, 0x5a3a2a], [44, -30, 0, 0x4a4a3a]]) container(x, z, r, c);
  for (const [x, z, r] of [[30, 15, Math.PI / 2 + 0.06], [31, 21.4, Math.PI / 2 - 0.04], [-36, 41, 0.05], [58, 40, 0.08], [-50, 2, Math.PI / 2]]) truckProp(x, z, r, 0x5c6156);
  /* beside the hole: a stack of pipes under snow (our first cover), pallets, reels; along the lane crates and drums; then the bins */
  { const y = g0(-9, 51.5), pm = mat('wfPipe', { map: 'rust', color: 0xe0d0c4, rough: 0.95, metal: 0 }); for (const [n, h] of [[5, 0], [4, 1], [3, 2]]) for (let i = 0; i < n; i++) addMesh(new THREE.CylinderGeometry(0.26, 0.26, 6.2, 12), pm, -9.2, y + 0.26 + h * 0.45, 51.5 + (i - (n - 1) / 2) * 0.54, { rot: [0, 0, Math.PI / 2] }); addMesh(boxGeo(6, 0.12, 1.7), MT.snowM(), -9.2, y + 1.47, 51.5, { cast: false }); addCollider(-12.3, y, 50.15, -6.1, y + 1.5, 52.85, {}); }
  wfPallet(-16.6, 50.5, 7); wfPallet(-5.2, 30.2, 6, 0.2); wfPallet(-5.6, 12.4, 8); wfPallet(6.6, 18.4, 5, 0.3); for (const [x, z, s] of [[-6.4, 28.4, 1.1], [-6.5, 14.0, 1.0], [7.4, 38.2, 1.2], [8.7, 38.6, 1.0], [7.9, 38.4 - 1.3, 0.8], [-5.2, -7.6, 1.3], [-6.7, -7.9, 1.2], [-5.9, -9.2, 1.0], [12.8, -21.8, 1.1]]) crate(x, z, s, Math.sin(x * 9) * 0.15); for (const [x, z] of [[-4.4, 28.8], [-7.3, 12.7], [6.2, 36.8], [-7.6, -9.4], [-15.6, -24.9], [-16.3, -25.0], [10.6, -24.7], [11.3, -24.9]]) barrel(x, z);
  WFM.bins.forEach(([x, z], i) => wfBin(x, z, i ? 0.03 : -0.04, i ? 0x3c4a3c : 0x4a4438)); addBox(-14.6, g0(-14.6, -25), -25.2, 1.1, 1.9, 1.0, MT.concrete(), { tile: 1.4 });
  for (const [x, z, L, h, r] of [[-21, 53, 9, 0.7, 0], [-14, -14.5, 7, 0.55, 0.15], [9, 54.6, 8, 0.7, 0.05], [-20, 20, 9, 0.6, 1.5], [-20.4, 92, 6, 0.5, 0.2], [-8.4, 84, 5, 0.42, -0.25], [-18.8, 75, 5.5, 0.46, 0.15], [-7.6, 69, 6, 0.5, 0.1], [-29, 82, 8, 0.6, 0.3], [6, 78, 9, 0.55, -0.1]]) wfBank(x, z, L, h, r);
  /* the ridge: pines either side of the place we lie, rocks at its lip */
  for (const [x, z, h, k] of [[-17.5, 151, 9, 1], [-21, 146, 7.5, 2], [-24, 155, 10, 3], [6, 153, 8.5, 4], [11, 148, 10, 5], [16, 154, 9, 6], [-31, 149, 9, 7], [24, 150, 8, 8], [-20, 134, 7, 9], [4, 136, 8, 10], [13, 131, 7, 11], [-28, 128, 8, 12], [22, 139, 9, 13], [-40, 141, 10, 14], [36, 146, 9, 15], [-34, 116, 7, 16], [30, 121, 8, 17], [-13, 158, 9, 18], [0, 160, 10, 19]]) wfPine(x, z, h, k);
  for (const [x, z, s] of [[-14.2, 148.6, 0.9], [2.6, 149.2, 1.1], [-15.6, 149.4, 0.6], [3.9, 148.2, 0.7]]) { const m = addMesh(new THREE.DodecahedronGeometry(s, 0), MT.concreteD(), x, g0(x, z) + s * 0.2, z, { rot: [x, z, s] }); m.scale.y = 0.6; const w = addMesh(new THREE.SphereGeometry(s * 0.85, 10, 5, 0, TAU, 0, Math.PI / 2), MT.snowM(), x, g0(x, z) + s * 0.45, z, { cast: false }); w.scale.y = 0.4; addCollider(x - s * 0.8, g0(x, z), z - s * 0.8, x + s * 0.8, g0(x, z) + s * 0.75, z + s * 0.8, {}); }
  WFM.flood.forEach(([x, y, z], i) => { if (i > 10) return; addBox(x, y - 0.16, z + (i > 7 && i < 10 ? 0.12 : -0.1), 0.62, 0.36, 0.16, mat('wfBinD', {}), { collide: false }); addBox(x, y - 0.12, z + (i > 7 && i < 10 ? 0.03 : -0.01), 0.52, 0.27, 0.03, mat('wfGlassD', { color: 0x59636b, rough: 0.25 }), { collide: false, cast: false }); });
  wfGen(...WFM.gen); ghBrush();
  /* light: few lamps, so the dark between them is somewhere to be */
  for (const [x, y, z, s] of [[8.5, 5.5, 44, 7], [9, 5.5, 6, 8], [-18, 5.5, 38, 5], [40, 5.5, -4, 8], [-36, 5, 18, 6], [56, 5, 20, 7]]) wfLamp(x, y, z, s); wfLamp(-2, 4.8, -25.5, 4.5, false); wfLamp(22, 4.8, -25.5, 5, false); for (const [x, z] of [[-5, 58], [5, 58]]) glow(x, g0(x, z) + 3.6, z, 0xff5030, 0.9);
  /* the fire drum and what the men sit on */
  { const [x, z] = WFM.drum, y = g0(x, z); addMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.88, 16, 1, true), mat('wfDrum', { map: 'rust', color: 0x8a6a54, rough: 0.95, side: THREE.DoubleSide }), x, y + 0.44, z); addMesh(new THREE.CircleGeometry(0.28, 14), basicMat('wfEmber', 0xff6a20), x, y + 0.7, z, { rot: [-Math.PI / 2, 0, 0], cast: false }); addCollider(x - 0.3, y, z - 0.3, x + 0.3, y + 0.9, z + 0.3, {}); addBox(5.4, y, -18.9, 0.7, 0.45, 0.45, MT.wood(), { rotY: 0.7, collide: false, tile: 1 }); }
}

