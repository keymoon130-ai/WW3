/* ---------- 세종문화회관 on the west side of 세종대로, from the photo looking west across the avenue: the small hall to the south under a
   flat cantilevered roof with four ornamental panels between slim columns, the great hall in the middle behind eight tall square columns
   under a deep eave that flares outward (a dark frieze with the name along its foot), a white upper mass and the fly tower behind, a lower
   wing to the north. state: 'intact' (the sample), 'burn' (남쪽으로, 2032-02-11: the great hall on fire, three columns broken, a bay of
   the eave sagging onto a stub), 'charred' (북쪽으로, six weeks later: the same damage, gutted and black, a thin smoke still rising).
   Local frame: x across (+x = east, toward the avenue; the front of the colonnade is x = 0 at d = -103), z along (+z = south). ---------- */
function hgSejongHall(state = 'intact') {
  rtInit(); const T = RT.total, s0 = RT.V[4] + 690, Y = rtAt(T - 20).yaw, O = rtAt(s0 + 153, -103);
  const cY = Math.cos(Y), sY = Math.sin(Y), W = (lx, lz) => [O.x + lx * cY + lz * sY, O.z - lx * sY + lz * cY];
  const dmg = state !== 'intact', burn = state === 'burn';
  const g = new THREE.Group(); g.position.set(O.x, 0, O.z); g.rotation.y = Y; G.staticRoot.add(g);
  /* ---- materials (few: stone, burnt stone, glass, ornament, soot, fire glow / gutted interior) ---- */
  const stoneTex = HGT.sjStone || (HGT.sjStone = canvasTex(256, 256, (c, w, h) => { noiseFill(c, w, h, '#e6e1d6', 0.035, 1400, 2);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const k = rand(-6, 6); c.fillStyle = `rgba(${200 + k},${194 + k},${182 + k},.35)`; c.fillRect(x + 1, y + 1, 62, 30); }
    c.fillStyle = 'rgba(120,112,100,.38)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 1.5); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < w; x += 64) c.fillRect(x, y, 1.5, 32);
    for (let i = 0; i < 26; i++) { const x = rand(0, w); c.fillStyle = `rgba(90,84,74,${rand(0.03, 0.08)})`; c.fillRect(x, rand(0, h * 0.5), rand(2, 6), rand(40, 200)); } }));
  stoneTex.anisotropy = 8;
  const stone = hgMat('sjStone', { color: 0xffffff, rough: 0.85 }); stone.map = stoneTex;
  const stoneB = hgMat('sjStoneB', { color: 0x575552, rough: 0.95 }); stoneB.map = stoneTex;
  const glass = hgMat('sjGlass', { color: 0xffffff, rough: 0.22, metal: 0.4 }); glass.map = HGT.sjGlass || (HGT.sjGlass = canvasTex(128, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3e4a52'); gr.addColorStop(1, '#1e262c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(6, 0, 30, h); c.fillStyle = '#8c8880'; for (let x = 0; x <= w; x += 64) c.fillRect(x - 3, 0, 6, h); for (let y = 0; y <= h; y += 128) c.fillRect(0, y - 3, w, 6); }));
  /* ornament sheet: top strip = the frieze (dark slate, a running pattern, the name in the middle), lower half = one lattice panel */
  const orn = hgMat('sjOrn', { color: 0xffffff, rough: 0.8 }); orn.map = HGT.sjOrn || (HGT.sjOrn = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#34383a'; c.fillRect(0, 0, w, 64); c.strokeStyle = 'rgba(210,205,190,.55)'; c.lineWidth = 2;
    for (let x = 8; x < w; x += 28) { if (Math.abs(x - w / 2) < 150) continue; c.strokeRect(x, 18, 18, 28); c.beginPath(); c.moveTo(x + 9, 18); c.lineTo(x + 9, 46); c.stroke(); }
    c.fillStyle = '#e8e2d2'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('세 종 문 화 회 관', w / 2, 34);
    c.fillStyle = '#e8e0cc'; c.fillRect(0, 128, 512, 384); c.strokeStyle = '#7a2418'; c.lineWidth = 14; c.strokeRect(24, 152, 464, 336);
    c.fillStyle = '#b8401e'; c.beginPath(); c.arc(256, 320, 112, 0, TAU); c.fill(); c.fillStyle = '#e8c070'; c.beginPath(); c.arc(256, 320, 74, 0, TAU); c.fill();
    c.strokeStyle = '#7a2418'; c.lineWidth = 6; for (let a = 0; a < 8; a++) { const t = a / 8 * TAU; c.beginPath(); c.moveTo(256 + Math.cos(t) * 40, 320 + Math.sin(t) * 40); c.lineTo(256 + Math.cos(t) * 150, 320 + Math.sin(t) * 150); c.stroke(); }
    c.fillStyle = '#7a2418'; c.beginPath(); c.arc(256, 320, 30, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(122,36,24,.6)'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.strokeRect(48 + i * 6, 176 + i * 6, 416 - i * 12, 288 - i * 12); } }));
  const soot = HGM.sjSoot || (HGM.sjSoot = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    alphaMap: canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = rand(-10, w), ww = rand(14, 46), top = rand(0, h * 0.55), gr = c.createLinearGradient(0, h, 0, top); gr.addColorStop(0, `rgba(255,255,255,${rand(0.5, 0.85)})`); gr.addColorStop(0.55, `rgba(255,255,255,${rand(0.2, 0.4)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x + ww / 2, h, ww / 2, h - top, 0, Math.PI, TAU); c.fill(); } }, false) }));
  const glow = burn ? (HGM.sjGlow || (HGM.sjGlow = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, map: canvasTex(128, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.3, '#ff9a30'); gr.addColorStop(0.75, '#a03410'); gr.addColorStop(1, '#2a0c04'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(20,8,4,${rand(0.2, 0.6)})`; c.fillRect(rand(0, w), rand(0, h * 0.7), rand(4, 18), rand(10, 60)); } c.fillStyle = '#141010'; for (let x = 0; x <= w; x += 64) c.fillRect(x - 3, 0, 6, h); for (let y = 0; y <= h; y += 128) c.fillRect(0, y - 3, w, 6); }) })))
    : hgMat('sjGutted', { color: 0x161412, rough: 1 });
  const rebar = MT.dark();
  /* ---- builders ---- */
  const add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (o.rx) me.rotation.x = o.rx; if (o.ry) me.rotation.y = o.ry; if (o.rz) me.rotation.z = o.rz; me.castShadow = o.cast ?? true; me.receiveShadow = true; (o.parent || g).add(me); return me; };
  /* a box from x0..x1, y0..y1, z0..z1 whose top edges flare out (f: {px, nx, pz, nz} metres) */
  const box = (m, x0, x1, y0, y1, z0, z1, f = null, o = {}) => { const w = x1 - x0, h = y1 - y0, d = z1 - z0, geo = hgBoxUV(w, h, d, o.tu || 3, o.tv || 1.5);
    if (f) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const x = p.getX(i), z = p.getZ(i); p.setX(i, x + (x > 0 ? f.px || 0 : -(f.nx || 0))); p.setZ(i, z + (z > 0 ? f.pz || 0 : -(f.nz || 0))); } geo.computeVertexNormals(); }
    return add(geo, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o); };
  /* a flat quad facing +x at x, from z0..z1, y0..y1 (uv window u0 v0 u1 v1); n = -1 faces -x */
  const quadX = (m, x, z0, z1, y0, y1, uv = [0, 0, 1, 1], o = {}) => { const [u0, v0, u1, v1] = uv, pos = [x, y0, z1, x, y0, z0, x, y1, z0, x, y1, z1], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    return add(geo, m, 0, 0, 0, Object.assign({ cast: false }, o)); };
  /* colliders: a local rectangle as a ring of thin world boxes (the building is turned 34 deg; one box round it all would reach far past its walls) */
  const ring = (x0, x1, z0, z1, y0, y1, t = 1.2) => { const seg = (ax, az, bx, bz, nx, nz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 2.5));
      for (let i = 0; i < n; i++) { const a0 = i / n, a1 = (i + 1) / n, px = ax + (bx - ax) * a0, pz = az + (bz - az) * a0, qx = ax + (bx - ax) * a1, qz = az + (bz - az) * a1; solid([[px, pz], [qx, qz], [qx + nx * t, qz + nz * t], [px + nx * t, pz + nz * t]], y0, y1); } };
    seg(x1, z0, x1, z1, -1, 0); seg(x0, z0, x0, z1, 1, 0); seg(x0, z0, x1, z0, 0, 1); seg(x0, z1, x1, z1, 0, -1); };
  const solid = (pts, y0, y1) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [lx, lz] of pts) { const [wx, wz] = W(lx, lz); a = Math.min(a, wx); b = Math.max(b, wx); c = Math.min(c, wz); d = Math.max(d, wz); } addCollider(a, y0, c, b, y1, d, {}); };
  const solidR = (x0, x1, z0, z1, y0, y1) => solid([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1);
  /* ===== the small hall (south) ===== */
  box(stone, -40, -6, 0, 14, 25, 57); box(stone, -38, -14, 15.8, 21, 28, 54);
  box(glass, -6.2, -5.9, 0.2, 5.2, 26, 56, null, { tu: 3, tv: 5 });
  box(stone, -6.2, -5.8, 5.2, 6.4, 25.5, 56.5);
  for (let i = 0; i < 4; i++) { const zc = 29.5 + i * 7; quadX(orn, -5.75, zc - 2.5, zc + 2.5, 7, 11.6, [0.02, 0.02, 0.48, 0.73]); }
  for (let i = 0; i < 5; i++) { const z = 26 + i * 7; box(stone, -2.6, -1.6, 0, 14, z - 0.5, z + 0.5); solidR(-2.6, -1.6, z - 0.5, z + 0.5, 0, 14); }
  box(stone, -42, 0.6, 14, 15.8, 22.5, 59, { px: 0.3, nx: 0.3, pz: 0.3, nz: 0.3 }, { tu: 4, tv: 2 });
  ring(-40, -6, 25, 57, 0, 21); ring(-42, 0.6, 22.5, 59, 14, 15.8, 0.8);
  /* ===== links ===== */
  box(glass, -30, -8, 0, 9, 19, 25, null, { tu: 3, tv: 4.5 }); box(stone, -31, -7, 9, 10, 18.5, 25.5); ring(-30, -8, 19, 25, 0, 10);
  box(glass, -30, -8, 0, 8, -33, -29, null, { tu: 3, tv: 4 }); box(stone, -31, -7, 8, 9, -33.5, -28.5); ring(-30, -8, -33, -29, 0, 9);
  /* ===== the north wing ===== */
  box(stone, -40, -6, 0, 11, -58, -33); box(stone, -41, -4.5, 11, 11.8, -59, -32);
  for (const [y0, y1] of [[3.2, 5], [6.8, 8.6]]) box(glass, -6.15, -5.85, y0, y1, -57, -34, null, { tu: 3, tv: y1 - y0 });
  ring(-40, -6, -58, -33, 0, 11.8);
  /* ===== the great hall ===== */
  box(stone, -36, -10.2, 0, 22.8, -29, 19); /* (its face stands back of the lobby glass: the lobby has depth, the fire shows in it) */ box(stone, -34, -10, 22.8, 30, -27, 17); box(stone, -31, -15, 30, 41, -16, 4, { px: -0.4, nx: -0.4, pz: -0.4, nz: -0.4 });
  /* the lobby glass behind the colonnade; burning: the bays where fire shows through, charred: the gutted black */
  const bays = dmg ? [[-17, -9], [-5, 13]] : [];
  { let z = -28; for (const [a, b] of bays.concat([[18, 18]])) { if (a > z) box(glass, -9.25, -8.95, 0.2, 16, z, a, null, { tu: 3, tv: 8 }); z = b; } }
  for (const [a, b] of bays) { box(stone, -9.2, -9, 0, 0.3, a, b); quadX(glow, -9.6, a, b, 0.3, 15.4, [0, 0, (b - a) / 6, 1]); }
  box(stone, -9.4, -8.8, 16, 18.4, -28.5, 18.5);
  ring(-36, -9, -29, 19, 0, 30); ring(-31, -15, -16, 4, 22.8, 41);
  /* upper mass: a band of tall slits across its front; some glowing */
  for (let i = 0; i < 9; i++) { const zc = -23 + i * 4.8, lit = dmg && i >= 2 && i <= 6; if (lit) quadX(glow, -9.97, zc - 1.1, zc + 1.1, 24, 28.6, [0, 0, 0.4, 0.9]); else box(glass, -10.15, -9.9, 24, 28.6, zc - 1.1, zc + 1.1, null, { tu: 2.2, tv: 4.6 }); }
  /* the eight columns: which ones are broken, and where */
  const colZ = Array.from({ length: 8 }, (_, i) => -27 + i * 44 / 7), CW = 1.7, cx0 = -1.8 - CW / 2, cx1 = -1.8 + CW / 2;
  const broken = dmg ? { 1: 7.4, 4: 2.6, 5: 13.0 } : {};
  colZ.forEach((z, i) => { const h = broken[i] ?? 18.5, m = broken[i] != null ? stoneB : stone; box(m, cx0, cx1, 0, h, z - CW / 2, z + CW / 2, null, { tu: 1.7, tv: 3 }); solidR(cx0, cx1, z - CW / 2, z + CW / 2, 0, h);
    if (broken[i] != null) { /* the jagged break: chips of the shaft standing at odd angles, the core showing dark */
      for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(rand(0.5, 0.9), rand(0.4, 1.2), rand(0.5, 0.9)), stoneB, -1.8 + rand(-0.45, 0.45), h + rand(0.1, 0.4), z + rand(-0.45, 0.45), { rx: rand(-0.4, 0.4), rz: rand(-0.4, 0.4), ry: rand(0, 3) });
      for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.06, rand(0.8, 1.6), 0.06), rebar, -1.8 + rand(-0.6, 0.6), h + 0.6, z + rand(-0.6, 0.6), { rx: rand(-0.5, 0.5), rz: rand(-0.5, 0.5), cast: false }); } });
  /* the eave: a deep slab whose outer edges flare up and out; damaged, the front bay over columns 4-5 has broken away and hangs down onto the stub */
  const EY0 = 18.5, EY1 = 22.8, ZN = -32, ZS = 22, BZ0 = -4.6, BZ1 = 6.6;
  /* the frieze runs along the front (+x face): a quad there carries the band itself */
  const friezeFace = (z0, z1) => { const me = quadX(orn, 2.42, z0, z1, EY0 - 1.1, EY0, [(ZS - z1) / (ZS - ZN), 0.875, (ZS - z0) / (ZS - ZN), 1]); return me; };
  if (!dmg) { box(stone, -37, 2.5, EY0, EY1, ZN, ZS, { px: 2.6, pz: 2.0, nz: 2.0 }, { tu: 4, tv: 2 }); box(stone, 1.6, 2.4, EY0 - 1.1, EY0, ZN + 0.5, ZS - 0.5); friezeFace(ZN + 0.5, ZS - 0.5); }
  else {
    box(stone, -37, -12, EY0, EY1, ZN, ZS, { pz: 2.0, nz: 2.0 }, { tu: 4, tv: 2 });
    box(stone, -12, 2.5, EY0, EY1, ZN, BZ0, { px: 2.6, nz: 2.0 }, { tu: 4, tv: 2 }); box(stone, -12, 2.5, EY0, EY1, BZ1, ZS, { px: 2.6, pz: 2.0 }, { tu: 4, tv: 2 });
    for (const [a, b] of [[ZN + 0.5, BZ0], [BZ1, ZS - 0.5]]) { box(stone, 1.6, 2.4, EY0 - 1.1, EY0, a, b); friezeFace(a, b); }
    /* the broken bay: hinged at the back of the break, its front down on column 5's stub; rebar across the crack, the soffit torn */
    const hinge = new THREE.Group(); hinge.position.set(-12, EY1, 0); hinge.rotation.z = -0.4; g.add(hinge);
    box(stone, 0.2, 14.4, EY0 - EY1 - 0.2, -0.2, BZ0 + 0.25, BZ1 - 0.25, { px: 2.2 }, { tu: 4, tv: 2, parent: hinge });
    box(rebar, 13.6, 14.4, EY0 - EY1 - 1.3, EY0 - EY1 - 0.2, BZ0 + 0.6, BZ1 - 0.6, null, { parent: hinge }); /* the frieze, scorched black */
    for (let k = 0; k < 14; k++) add(new THREE.BoxGeometry(rand(0.8, 2.2), 0.07, 0.07), rebar, rand(-0.6, 0.8), rand(-3.8, -0.4), rand(BZ0 + 0.4, BZ1 - 0.4), { ry: rand(-0.3, 0.3), rz: rand(-0.6, 0.6), cast: false, parent: hinge });
    for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(rand(0.6, 1.6), rand(0.5, 1.4), rand(0.6, 1.6)), stoneB, rand(-0.5, 1), rand(-4, -0.5), rand(BZ0, BZ1), { rx: rand(-1, 1), ry: rand(0, 3), rz: rand(-1, 1), parent: hinge });
    /* the chunk's own colliders: three boxes stepping down along it */
    for (let k = 0; k < 3; k++) { const x0 = -12 + k * 4.8, x1 = x0 + 4.8, yTop = EY1 - Math.sin(0.4) * (x1 - -12); solidR(x0, x1, BZ0, BZ1, Math.max(0, yTop - 4.6), yTop); }
  }
  /* soffit under the eave, between the lobby glass and the frieze (torn open over the break) */
  for (const [a, b] of dmg ? [[ZN + 0.8, BZ0], [BZ1, ZS - 0.8]] : [[ZN + 0.8, ZS - 0.8]]) box(stone, -9, 1.7, EY0 - 0.25, EY0, a, b, null, { tu: 2, tv: 2 });
  ring(-37, 2.5, ZN, ZS, EY0 - 1.1, EY1, 0.8);
  /* the pale stone apron in front of the steps */
  box(stone, -0.9, 9, 0, 0.1, -31, 21, null, { tu: 3, tv: 3, cast: false });
  if (dmg) {
    /* column 1 snapped at 7 m: its upper shaft lies out across the apron toward the avenue, cracked in two */
    const z1 = colZ[1], fy = 0.36, piece = (a0, len, rz) => { const pg = new THREE.Group(); pg.position.set(-0.4 + a0 * Math.cos(fy), CW / 2, z1 + 0.6 - a0 * Math.sin(fy)); pg.rotation.y = fy; pg.rotation.z = rz; g.add(pg); box(stoneB, 0, len, -CW / 2, CW / 2, -CW / 2, CW / 2, null, { tu: 1.7, tv: 3, parent: pg }); };
    piece(0, 5.6, 0.05); piece(5.75, 4.9, -0.04);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 10.5 - 0.2, lx = -0.4 + a * Math.cos(fy), lz = z1 + 0.6 - a * Math.sin(fy); solidR(lx - 0.9, lx + 0.9, lz - 0.9, lz + 0.9, 0, CW); }
    /* rubble: under the break, round the stubs, a spill of slab and glass out onto the apron */
    for (const [lx, lz, s] of [[1.2, colZ[4] + 0.4, 1.2], [3.6, colZ[5] - 1.2, 1.0], [0.4, colZ[1] - 1.6, 0.7], [-5.5, 1.5, 1.1], [5.6, 2.4, 0.6]]) { const [x, z] = W(lx, lz); rubble(x, z, s); }
    for (let k = 0; k < 26; k++) { const lx = rand(-6, 8), lz = rand(-8, 10), s = rand(0.2, 0.7); add(new THREE.BoxGeometry(s * rand(1, 2), s * 0.6, s * rand(1, 2)), Math.random() < 0.7 ? stoneB : stone, lx, 0.1 + s * 0.25, lz, { ry: rand(0, 3), rx: rand(-0.3, 0.3), cast: false }); }
    /* soot: up over the burning bays, the slits, the underside and front of the eave, the stubs */
    for (const [a, b] of bays) quadX(soot, -8.7, a - 0.5, b + 0.5, 12, 18.4, [0, 0, (b - a) / 7, 1]);
    quadX(soot, -9.85, -14, 10, 26.5, 30.4, [0, 0, 3, 1]);
    for (const [a, b] of [[ZN + 1, BZ0], [BZ1, ZS - 1]]) quadX(soot, 2.46, a, b, EY0 - 1.15, EY0 - 0.2, [0, 0.4, (b - a) / 5, 1]);
    for (const z of [colZ[3], colZ[6]]) quadX(soot, -0.92, z - 0.85, z + 0.85, 12, 18.4, [0, 0, 0.3, 1]);
    for (const k of [1, 4, 5]) { const z = colZ[k]; quadX(soot, -0.92, z - 0.85, z + 0.85, 0, broken[k], [0, 0, 0.3, 1]); }
    if (state === 'charred') { quadX(soot, -5.75, 28, 54, 4, 12.5, [0, 0, 4, 1]); quadX(soot, 2.46, ZN + 1, ZS - 1, EY0 - 1.15, EY0, [0, 0, 8, 1]); }
  }
  /* ===== fire (남쪽으로) ===== */
  if (burn) {
    const F = [[-9.2, 0.5, -13, 7], [-9.2, 0.5, 0, 9], [-9.2, 0.5, 9, 8], [-9.6, 9, 4, 7], [-6, 17.5, 1, 11], [-3, 14, 3, 7], [-10.2, 24, -8, 6], [-10.2, 24, 2, 7], [-10.2, 24, 9, 5.5], [-22, 30, -4, 9], [-26, 15.8, 38, 6], [-12, 22.8, -18, 5], [-7, 22.8, -2, 12], [-3, 22, 4, 9], [-14, 30, 8, 10], [-28, 41, -8, 7]];
    const ft = HGT.sjFlame || (HGT.sjFlame = canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = w / 2 + rand(-18, 18), gr = c.createRadialGradient(x, h * 0.8, 4, x, h * 0.62, h * 0.55); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.3, 'rgba(255,160,50,.9)'); gr.addColorStop(0.7, 'rgba(210,60,12,.45)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(x - rand(30, 50), h); c.quadraticCurveTo(x - rand(10, 40), h * rand(0.35, 0.55), x + rand(-12, 12), h * rand(0.02, 0.15)); c.quadraticCurveTo(x + rand(10, 40), h * rand(0.35, 0.55), x + rand(30, 50), h); c.closePath(); c.fill(); } }));
    const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    const fg = new THREE.PlaneGeometry(1, 1); fg.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(fg, fm, F.length * 2); im.frustumCulled = false; G.world.add(im); (G.noAO = G.noAO || []).push(im);
    const pts = F.map(([lx, ly, lz, s]) => { const [x, z] = W(lx, lz); return [x, ly, z, s, rand(0, TAU)]; });
    for (const [x, y, z, s] of pts) { addEmitter(v3(x, y + s * 0.3, z), 'fire', s * 0.5, 14); }
    { const [x, z] = W(-6, 1); addEmitter(v3(x, 24, z), 'smoke', 6, 3); hgSmokeCol(v3(x, 26, z), { h: 170, r: 22, period: 34, drift: [0.3, -0.2] }); } { const [x, z] = W(-22, -4); addEmitter(v3(x, 41, z), 'smoke', 5, 2.5); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = v3(), sc = v3(), cam = camera.position;
    G.updaters.push(() => { if (G.mode !== 'play') return; let n = 0;
      for (const [x, y, z, s, ph] of pts) { const yaw = Math.atan2(cam.x - x, cam.z - z); for (let k = 0; k < 2; k++) { const f = 1 + 0.2 * Math.sin(G.time * (8 + k * 3) + ph + k) + 0.1 * Math.sin(G.time * 21 + ph * 2);
          e.set(0, yaw + (k ? 0.5 : -0.35), 0); q.setFromEuler(e); p.set(x + (k ? 0.4 : -0.4) * Math.cos(yaw), y, z - (k ? 0.4 : -0.4) * Math.sin(yaw)); sc.set(s * (k ? 0.5 : 0.62) * (1 + 0.08 * Math.sin(G.time * 6 + ph)), s * f * (k ? 0.8 : 1), 1); M.compose(p, q, sc); im.setMatrixAt(n++, M); } }
      im.instanceMatrix.needsUpdate = true; const fl = 0.85 + 0.12 * Math.sin(G.time * 9.3) + 0.06 * Math.sin(G.time * 23.1); glow.color.setRGB(fl, fl * 0.9, fl * 0.8); });
  } else if (state === 'charred') { const [x, z] = W(-6, 1); addEmitter(v3(x, 23, z), 'smoke', 1.6, 0.8); }
}
