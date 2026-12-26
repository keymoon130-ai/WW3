/* =========================================================
   0막 「장악」 (테스트판) — 혁명 직후, 주석궁
   트럭 행렬 → 광장 (전차가 군중에 발포 → 분노한 군중이 전차를 덮쳐 승무원을 끌어냄, 기관총 진지는 군중이 덮치거나 내가 쏨)
   → 정문 (경비병 일부는 총을 내려놓고 문을 열어 줌, 나머지와 교전) → 대계단 홀 (혁명군이 쓰러져도 계속 올라감)
   → 조선중앙TV 스튜디오, 오광명: "동무들, 조선은 이제 하나요."
   주석궁은 사용자 참고 사진 기준: 흰 석조 열주, 탑 정면의 초상화, 넓은 광장과 인공기, 둥근 등이 겹겹이 달린 가로등,
   안은 붉은 목재 기둥 · 양쪽으로 갈라지는 대계단 · 샹들리에 · 대리석.
   ========================================================= */
const JK = { gateZ: -44, plinth: 4, door: -100, hall0: -102, hall1: -158, land: -131, gal: -146 };
/* the ground the crowd walks on: plaza, the broad steps, the plinth, inside the central flight, the landing, the side flights, the gallery */
function jkFloor(x, z) { const P4 = JK.plinth, ax = Math.abs(x);
  if (z > -86) return 0; if (z > -94) return ax < 65 ? Math.min(P4, (Math.floor((-86 - z) / 0.5) + 1) * 0.25) : 0;
  if (z > -112 || ax > 28) return P4;
  if (z > -128) return ax < 9 ? P4 + Math.min(6, Math.ceil((-112 - z) / (16 / 34)) * (6 / 34)) : P4;
  if (z > -146) { if (ax > 16) return P4; if (z < -134 && ax > 10) return JK.landY + Math.min(4.5, Math.ceil((-134 - z) / (12 / 26)) * (4.5 / 26)); return JK.landY; }
  return z > -158 ? JK.galY : P4; }
function jkMarble() { return mat('jkmarble3', { map: 'concrete', color: 0xf2eee4, rough: 0.82, emissive: 0x6a665e, ei: 0.1 }); }
function buildPalace() {
  const W = jkMarble(), gold = mat('rvgold', { color: 0xc8a040, rough: 0.4, metal: 0.3, emissive: 0x3a2a08, ei: 0.4 }), dark = MT.dark(), P4 = JK.plinth;
  /* the plinth and the broad steps up to it */
  addBox(0, 0, -129.5, 240, P4, 71, W, { tile: 6 });
  for (let i = 0; i < 16; i++) addBox(0, 0, -86.25 - i * 0.5 - 0.25, 130, i * 0.25 + 0.25, 0.5, W, { tile: 3, cast: false });
  /* the main block: front wall with the door, side walls of the hall, the solid wings, cornice and frieze */
  const H = 18, top = P4 + H;
  addBox(-42, P4, JK.door - 1, 76, H, 2, W, { tile: 5 }); addBox(42, P4, JK.door - 1, 76, H, 2, W, { tile: 5 }); addBox(0, P4 + 9.5, JK.door - 1, 8, H - 9.5, 2, W, { tile: 3 });
  for (const sx of [-1, 1]) { addBox(sx * 29, P4, (JK.hall0 + JK.hall1) / 2 - 1, 2, H, 58, W, { tile: 5 }); addBox(sx * 55, P4, -131, 50, H, 58, W, { tile: 6 }); }
  addBox(0, P4, JK.hall1 - 2, 60, H, 2, W, { tile: 5 });
  addBox(0, top, -130, 164, 0.9, 64, W, { tile: 6 });
  addBox(0, top - 1.6, JK.door - 2.6, 166, 1.2, 3.2, W, { collide: false, tile: 6 }); addBox(0, top - 0.4, JK.door - 2.2, 168, 0.5, 4, mat('jkcorn', { color: 0xd8d6d0, rough: 0.6 }), { collide: false });
  for (let x = -80; x <= 80; x += 2.2) addBox(x, top - 2.8, JK.door - 1.1, 0.5, 1.0, 0.3, W, { collide: false, cast: false });
  /* the colonnade: square pillars before the front wall */
  for (let x = -78; x <= 78; x += 4.4) { if (Math.abs(x) < 5) continue; addBox(x, P4, JK.door + 2.2, 1.3, H - 2.2, 1.3, W, { tile: 2 }); addBox(x, P4, JK.door + 2.2, 1.8, 0.5, 1.8, W, { collide: false }); addBox(x, top - 2.7, JK.door + 2.2, 1.8, 0.5, 1.8, W, { collide: false }); }
  addBox(0, top - 2.2, JK.door + 2.2, 164, 0.6, 2.4, W, { collide: false });
  /* the lower side wings and the tower with its two stepped tiers */
  for (const sx of [-1, 1]) { addBox(sx * 98, P4, -128, 36, 12, 50, W, { tile: 5 }); addBox(sx * 98, P4 + 12, -128, 37, 0.8, 51, W, { collide: false }); }
  addBox(0, top + 0.9, -132, 56, 7, 46, W, { tile: 5 }); addBox(0, top + 7.9, -132, 58, 0.8, 48, W, { collide: false }); addBox(0, top + 8.7, -132, 48, 4, 38, W, { tile: 4 }); addBox(0, top + 12.7, -132, 50, 0.7, 40, W, { collide: false }); addBox(0, top + 13.4, -132, 30, 2.4, 22, W, { tile: 3 });
  for (let x = -26; x <= 26; x += 3.2) addBox(x, top + 0.9, -108.9, 0.9, 7, 0.4, W, { collide: false });
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 8), new THREE.MeshStandardMaterial({ map: rvPortraitTex(false), roughness: 0.6 })); pm.position.set(0, top + 4.6, -108.6); G.world.add(pm); JK.outPortrait = pm;
    addBox(0, top + 0.4, -108.75, 7.2, 8.8, 0.2, gold, { collide: false }); }
  { const g0 = G.groundAt; G.groundAt = () => top + 15.8; flagPole(0, -132, 12, 'nk'); G.groundAt = g0; }
  /* the front doors (bronze, two leaves on hinges) */
  JK.doors = []; const bronze = mat('jkbronze2', { map: 'metal', color: 0x6a4a2a, rough: 0.6, metal: 0.35 });
  for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * 4, P4, JK.door - 0.1); G.world.add(g); const leaf = new THREE.Mesh(new THREE.BoxGeometry(4, 9.4, 0.3), bronze); leaf.position.set(-sx * 2, 4.7, 0); leaf.castShadow = true; g.add(leaf);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.05), gold); b.position.set(-sx * 2, 1.2 + k * 2.3, 0.18); g.add(b); }
    g.userData.col = addCollider(Math.min(sx * 4, 0), P4, JK.door - 0.4, Math.max(sx * 4, 0), P4 + 9.4, JK.door + 0.2); g.userData.sx = sx; JK.doors.push(g); }
  /* ---- the hall inside: marble floor, double staircase, red pillars, chandeliers ---- */
  const floorM = mat('jkfloor2', { map: 'concrete', color: 0x9a9084, rough: 0.5 }), wallM = mat('jkwall2', { map: 'concrete', color: 0xd9c9a2, rough: 0.85 }), step = mat('jkstep2', { map: 'concrete', color: 0x6e6a62, rough: 0.7 }), rail = mat('jkrail2', { color: 0x2a2420, rough: 0.6, metal: 0.25 }),
    redW = mat('jkred2', { map: 'wood', color: 0x8a2a1c, rough: 0.6 }), ceil = mat('jkceil2', { map: 'concrete', color: 0xf2ead8, rough: 0.8, emissive: 0xfff2d8, ei: 0.18 });
  addBox(0, P4 - 0.02, (JK.hall0 + JK.hall1) / 2, 56, 0.04, 56, floorM, { collide: false, cast: false, tile: 14 });
  for (const sx of [-1, 1]) addBox(sx * 27.95, P4, (JK.hall0 + JK.hall1) / 2, 0.1, H, 56, wallM, { collide: false, cast: false });
  addBox(0, P4, JK.hall1 + 0.05, 56, H, 0.1, wallM, { collide: false, cast: false }); addBox(0, top - 0.4, (JK.hall0 + JK.hall1) / 2, 56, 0.3, 56, ceil, { collide: false, cast: false });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) addBox(-18 + i * 12, top - 0.5, -110 - j * 13, 8, 0.12, 8, basicMat('jklite', 0xfff6e6), { collide: false, cast: false });
  /* the central flight: floor (y 4, z -112) up to the landing (y 10, z -128) */
  const nC = 34, r1 = 6 / nC, run1 = 16 / nC;
  for (let i = 0; i < nC; i++) addBox(0, P4, -112 - i * run1 - run1 / 2, 18, (i + 1) * r1, run1 + 0.01, step, { tile: 1, cast: false });
  addBox(0, P4, -137, 32, 6, 18, step, { tile: 2 });
  JK.landY = P4 + 6;
  /* the two side flights: from the landing back up to the gallery (y 14.5) */
  const nS = 26, r2 = 4.5 / nS, run2 = 12 / nS;
  for (const sx of [-1, 1]) for (let i = 0; i < nS; i++) addBox(sx * 13, JK.landY, -134 - i * run2 - run2 / 2, 6, (i + 1) * r2, run2 + 0.01, step, { tile: 1, cast: false });
  JK.galY = JK.landY + 4.5;
  addBox(0, P4, -152, 56, JK.galY - P4, 12, wallM, { tile: 3 });
  /* balustrades: along both sides of the central flight, the landing edge, the side flights, the gallery front */
  const bal = (x0, y0, z0, x1, y1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, L), rail); m.position.set(cx, cy + 1.0, cz); m.lookAt(x1, y1 + 1.0, z1); G.staticRoot.add(m);
    const n = Math.max(2, Math.floor(L / 0.45)); for (let k = 0; k <= n; k++) { const t = k / n; addBox(lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t), 0.05, 1.0, 0.05, rail, { collide: false, cast: false }); } };
  for (const sx of [-1, 1]) { bal(sx * 9, P4, -112, sx * 9, JK.landY, -128); bal(sx * 10, JK.landY, -134, sx * 10, JK.galY, -146); bal(sx * 16, JK.landY, -134, sx * 16, JK.galY, -146); bal(sx * 16, JK.landY, -128, sx * 16, JK.landY, -134); }
  bal(-10, JK.galY, -146.2, 10, JK.galY, -146.2); bal(-27.5, JK.galY, -146.2, -16, JK.galY, -146.2); bal(16, JK.galY, -146.2, 27.5, JK.galY, -146.2);
  for (const sx of [-1, 1]) { addCollider(sx * 9 - 0.1, P4, -128, sx * 9 + 0.1, JK.landY + 1.1, -112, { bullet: false }); addCollider(sx * 16 - 0.1, JK.landY, -146, sx * 16 + 0.1, JK.galY + 1.1, -128, { bullet: false }); addCollider(sx * 10 - 0.1, JK.landY, -146, sx * 10 + 0.1, JK.galY + 1.1, -140, { bullet: false }); }
  addCollider(-10, JK.galY, -146.4, 10, JK.galY + 1.1, -146.0, { bullet: false }); addCollider(-27.5, JK.galY, -146.4, -16, JK.galY + 1.1, -146.0, { bullet: false }); addCollider(16, JK.galY, -146.4, 27.5, JK.galY + 1.1, -146.0, { bullet: false });
  /* the red wooden pillars with gold bands and hanging cords, flanking the central flight */
  for (const sx of [-1, 1]) for (const z of [-116, -124]) { addBox(sx * 11.5, P4, z, 2.1, H, 2.1, redW, { tile: 1 }); for (const y of [P4 + 0.3, P4 + 3.2, top - 2.2]) addBox(sx * 11.5, y, z, 2.3, 0.35, 2.3, gold, { collide: false });
    for (const k of [-0.5, 0.5]) addMesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), gold, sx * 11.5 + k, top - 4.2, z + 1.08, { cast: false }); addMesh(new THREE.ConeGeometry(0.16, 0.5, 8), gold, sx * 11.5, top - 5.6, z + 1.12, { cast: false }); G.covers.push(v3(sx * 11.5, 0, z + 1.6)); }
  /* palms in pots and the emblem slab at the foot of the stair */
  for (const sx of [-1, 1]) { addMesh(new THREE.CylinderGeometry(0.4, 0.3, 0.7, 10), mat('jkpot', { color: 0x2a2826, rough: 0.4 }), sx * 6.5, P4 + 0.35, -109, {}); for (let k = 0; k < 7; k++) addMesh(new THREE.ConeGeometry(0.25, 1.5, 4), mat('jkpalm', { color: 0x2c5a2a, rough: 0.9 }), sx * 6.5 + Math.cos(k) * 0.4, P4 + 1.4, -109 + Math.sin(k) * 0.4, { rot: [Math.cos(k) * 0.6, 0, Math.sin(k) * 0.6] }); }
  addBox(0, P4, -109.5, 5, 0.5, 2.6, redW, {}); addBox(0, P4 + 0.5, -109.5, 3.6, 0.04, 1.8, gold, { collide: false });
  /* chandeliers: a gold ring, glowing bulbs, a chain. The one over the landing can be shot down */
  JK.chand = [];
  for (const [cx, cz, big] of [[-14, -110, 0], [14, -110, 0], [-20, -138, 0], [20, -138, 0], [0, JK.land, 1]]) { const g = new THREE.Group(); g.position.set(cx, top - (big ? 5 : 3.2), cz); G.world.add(g); const R = big ? 2.4 : 1.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.08, 6, 24), gold); ring.rotation.x = Math.PI / 2; g.add(ring); const ring2 = ring.clone(); ring2.scale.setScalar(0.6); ring2.position.y = 0.7; g.add(ring2);
    for (let k = 0; k < (big ? 16 : 10); k++) { const a = (k / (big ? 16 : 10)) * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), basicMat('jkbulb', 0xfff0c8)); b.position.set(Math.cos(a) * R, 0.15, Math.sin(a) * R); g.add(b); }
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, big ? 4.6 : 2.8, 5), gold); chain.position.y = big ? 2.4 : 1.5; g.add(chain); glow(0, 0.3, 0, 0xffe0a0, R * 3.2, g); JK.chand.push(g);
    if (big) { JK.bigChand = g; const ref = { onShot: () => jkDropChandelier(g) }; JK.chandCol = addCollider(cx - R, g.position.y - 0.3, cz - R, cx + R, g.position.y + 4.7, cz + R, { ref, move: false }); } }
  /* the portrait hung from the gallery over the landing */
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.5), new THREE.MeshStandardMaterial({ map: rvPortraitTex(false), roughness: 0.6, side: THREE.DoubleSide })); pm.position.set(0, JK.galY - 3.4, -145.9); G.world.add(pm); const fr = new THREE.Mesh(new THREE.BoxGeometry(5.8, 7.1, 0.2), gold); fr.position.set(0, JK.galY - 3.4, -146.05); G.world.add(fr); JK.hallPortrait = [pm, fr]; }
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 12), new THREE.MeshStandardMaterial({ map: rvBannerTex(sx < 0 ? '위대한김전성동지만세' : '조선로동당만세'), roughness: 0.9 })); b.position.set(sx * 27.8, P4 + 8, -120); b.rotation.y = -sx * Math.PI / 2; G.staticRoot.add(b); }
}
function jkDropChandelier(g) {
  if (g.userData.down) return; g.userData.down = true; removeCollider(JK.chandCol);
  SFX.metal(g.position); let v = 0, t = 0; const y1 = JK.landY + 0.2;
  G.updaters.push((dt) => { t += dt; v += 9.8 * dt; g.position.y -= v * dt; g.rotation.z += dt * 0.6; if (g.position.y <= y1) { g.position.y = y1; g.rotation.z = 0.25;
      FX.sparks(g.position.clone().add(v3(0, 0.5, 0)), 30); FX.dust(g.position, 16, [0.7, 0.65, 0.55], 0.8); SFX.explosion(g.position, 0.5); G.shake += 0.3;
      for (const a of G.actors) if (a.alive && a.team === 'enemy' && Math.abs(a.pos.y - JK.landY) < 1.5 && Math.hypot(a.pos.x - g.position.x, a.pos.z - g.position.z) < 3.6) a.hurt(999, PT);
      return true; } });
}
/* the plaza and the boulevard: granite, lantern posts, flags, balustrades with bushes, apartment blocks along the avenue */
function buildPlaza() {
  newWorld(); G.groundAt = () => 0; G.noMusic = true;
  buildTerrain(1600, 8, 'concrete', 5, 0xc6c2b8, 0, 100);
  addBox(0, 0, 20, 184, 0.03, 128, mat('jkpave2', { map: 'concrete', color: 0xc8c4ba, rough: 0.92 }), { collide: false, tile: 22 });
  roadStrip(0, 320, 30, 480, 0);
  for (const sx of [-1, 1]) for (let z = -30; z <= 70; z += 20) rvLantern(sx * 44, z, 10);
  for (const sx of [-1, 1]) for (let z = 110; z <= 520; z += 30) rvLantern(sx * 17, z, 9);
  for (let x = -80; x <= 80; x += 9) if (Math.abs(x) > 12) flagPole(x, -80, 7.5, 'nk');
  for (const sx of [-1, 1]) { rvBalustrade(sx * 92, -40, sx * 92, 82); rvBalustrade(sx * 20, 82, sx * 92, 82); }
  /* apartment blocks along the boulevard, people on the balconies */
  JK.balc = [];
  for (const sx of [-1, 1]) for (let z = 120; z < 540; z += rand(46, 60)) { const h = rand(24, 48), w = rand(30, 42); building(sx * (40 + rand(0, 8)), z, 22, w, h, { hue: pick([40, 60, 30, 200]), lit: 0.02, broken: 0 });
    for (let k = 0; k < 6; k++) JK.balc.push([sx * 28.6, rand(3, h - 3), z + rand(-w / 2 + 2, w / 2 - 2), sx]); }
  rvCityRing(0, 0, 260, 600, 70); rvPyramidTower(1100, -1500);
  /* the fence and the gate across the plaza, guard posts */
  const fM = mat('jkfence', { color: 0x2a2c2e, rough: 0.5, metal: 0.4 });
  for (const [a, b] of [[-92, -8], [8, 92]]) { addCollider(a, 0, JK.gateZ - 0.1, b, 3, JK.gateZ + 0.1, { bullet: false }); addBox((a + b) / 2, 2.8, JK.gateZ, b - a, 0.12, 0.12, fM, { collide: false }); addBox((a + b) / 2, 0.2, JK.gateZ, b - a, 0.12, 0.12, fM, { collide: false });
    for (let x = a; x <= b; x += 0.4) addBox(x, 0, JK.gateZ, 0.05, 3, 0.05, fM, { collide: false, cast: false }); for (let x = a; x <= b; x += 6) addBox(x, 0, JK.gateZ, 0.6, 3.4, 0.6, jkMarble(), {}); }
  JK.gate = [];
  for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * 8, 0, JK.gateZ); G.world.add(g); const b0 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 0.14), fM); b0.position.set(-sx * 4, 2.9, 0); g.add(b0); const b1 = b0.clone(); b1.position.y = 0.3; g.add(b1);
    for (let x = 0.2; x < 8; x += 0.35) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.1, 0.05), fM); bar.position.set(-sx * x, 1.55, 0); g.add(bar); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16), mat('rvgold', {})); st.position.set(-sx * 4, 1.8, 0.1); st.rotation.x = Math.PI / 2; g.add(st);
    g.userData.col = addCollider(Math.min(sx * 8, 0), 0, JK.gateZ - 0.1, Math.max(sx * 8, 0), 3, JK.gateZ + 0.1, { bullet: false }); g.userData.sx = sx; JK.gate.push(g); }
  for (const sx of [-1, 1]) { addBox(sx * 11, 0, JK.gateZ - 1.5, 1.6, 5, 1.6, jkMarble(), {}); addMesh(new THREE.SphereGeometry(0.6, 10, 8), mat('rvlan', {}), sx * 11, 5.5, JK.gateZ - 1.5); }
  /* the machine-gun nests in front of the fence */
  JK.nests = [v3(-17, 0, -35), v3(17, 0, -35)]; for (const n of JK.nests) sandbagRing(n.x, n.z, 2.4, Math.PI);
  for (const [x, z] of [[-12, -78], [12, -78], [-5, -79.5], [5, -79.5]]) { sandbagRing(x, z - 0.3, 1.7, Math.PI); G.covers.push(v3(x, 0, z - 0.6)); }
  buildPalace();
  /* the TV studio (far off, reached by a cut) */
  jkStudio();
}
function jkStudio() {
  const X = 640, Z = 0; JK.st = v3(X, 0, Z);
  const wallM = mat('jkstw', { color: 0x1a2230, rough: 0.7 }), flM = mat('jkstf', { color: 0x14161a, rough: 0.4 }), blue = mat('jkstb', { color: 0x1c4c9a, rough: 0.5, emissive: 0x0a2050, ei: 0.4 });
  room(X, Z, 22, 16, 7, [{ side: 's', at: 7, w: 2, y0: 0, y1: 2.4 }], { mat: wallM });
  addBox(X, 0, Z, 22, 0.05, 16, flM, { collide: false });
  addBox(X, 0, Z - 7.7, 14, 5.5, 0.2, blue, {}); { const f = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshStandardMaterial({ map: canvasTex(240, 160, (g, w, h) => drawFlag(g, w, h, 'nk')), roughness: 0.8 })); f.position.set(X - 4, 3.3, Z - 7.55); G.world.add(f); }
  rvSlogan(X + 2.4, 4.6, Z - 7.55, 8, 0.9, '조선중앙텔레비죤', 0, '#0d2a5c');
  addBox(X, 0, Z - 4.6, 3.6, 0.78, 1.2, mat('jkdesk', { color: 0xdedad0, rough: 0.3 }), {}); addBox(X, 0.78, Z - 4.6, 3.8, 0.06, 1.4, mat('jkdesk2', { color: 0x2a2c30, rough: 0.3 }), { collide: false });
  addBox(X, 0, Z - 3.6, 0.6, 0.48, 0.55, mat('jkchair', { color: 0x222222 }), { collide: false });
  JK.tally = [];
  for (const [cx, cz] of [[X - 4, Z + 2], [X, Z + 3], [X + 4, Z + 2]]) { addBox(cx, 0, cz, 0.5, 1.3, 0.5, MT.dark(), { collide: false }); addBox(cx, 1.3, cz, 0.5, 0.55, 0.9, mat('jkcam', { color: 0x3a3c40, rough: 0.4 }), { collide: false }); const t = addMesh(new THREE.SphereGeometry(0.06, 8, 6), basicMat('jktally0', 0x330000), cx, 1.95, cz - 0.3, { dynamic: true }); JK.tally.push(t); }
  for (let i = -2; i <= 2; i++) { addBox(X + i * 4, 6.2, Z - 1, 0.6, 0.4, 0.6, MT.dark(), { collide: false }); glow(X + i * 4, 6.0, Z - 1, 0xfff4e0, 1.5); }
  addBox(X + 9.2, 0, Z + 2.5, 2.6, 1, 5, mat('jkcon', { color: 0x2a2c30, rough: 0.6 }), {});
  for (let k = 0; k < 4; k++) addBox(X + 9.2, 1.0, Z + 0.8 + k * 1.1, 0.8, 0.55, 0.06, mat('jkmon', { color: 0x203040, emissive: 0x3a5a7a, ei: 0.6 }), { collide: false, rotY: Math.PI / 2 });
  /* the ceiling with its lighting grid: a closed room, no sky */
  addBox(X, 7, Z, 22.5, 0.3, 16.5, mat('jkstc', { color: 0x15171a, rough: 0.9 }), { collide: false });
  for (let i = -2; i <= 2; i++) addBox(X + i * 4, 6.5, Z, 0.08, 0.08, 15, MT.dark(), { collide: false, cast: false });
  for (let j = -1; j <= 1; j++) addBox(X, 6.5, Z + j * 5, 21, 0.08, 0.08, MT.dark(), { collide: false, cast: false });
  for (const [cx, cz] of [[X - 6, Z + 5], [X - 2, Z + 6], [X + 5, Z + 6.5]]) addBox(cx, 0.01, cz, 0.06, 0.02, 4, mat('jkcable', { color: 0x111111 }), { collide: false, cast: false, rotY: rand(-0.6, 0.6) });
  for (const [lx, lz, li] of [[X - 3, Z + 1, 26], [X + 3, Z + 1, 26], [X, Z - 6, 10]]) { const L = new THREE.PointLight(0xfff0dc, li, 16, 1.6); L.position.set(lx, 5.6, lz); G.world.add(L); }
}

const JK_NOS = [247, 583, 816], jkStarTex = () => RV_TEX.kpa || (RV_TEX.kpa = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c4201a'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.fill();
    g.fillStyle = '#c4201a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 19 : 46, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); })), jkNumTex = (n) => TX['jkNum' + n] || (TX['jkNum' + n] = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#e8e4d8'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 34); })); /* made on the loading screen (warm) */
/* the KPA marking on a tank's flanks and turret: a red star in a white disc with a red ring, and a hull number */
function jkStar(v) {
  const tx = jkStarTex();
  const num = jkNumTex(JK_NOS[JK.starN = ((JK.starN ?? -1) + 1) % JK_NOS.length]);
  const sm = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), nm = new THREE.MeshBasicMaterial({ map: num, transparent: true, depthWrite: false });
  for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), sm); d.position.set(sx * 1.76, 1.0, -0.9); d.rotation.y = sx * Math.PI / 2; v.m.root.add(d);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), nm); n.position.set(sx * 1.76, 1.0, 0.4); n.rotation.y = sx * Math.PI / 2; v.m.root.add(n);
    if (v.m.turret) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), sm); t.position.set(sx * 1.24, 0.32, 0.1); t.rotation.y = sx * Math.PI / 2; v.m.turret.add(t); } }
}
/* off a truck bed: to the side boards, a jump down to the road (knees taking it), a step away — never a drop through the air in one frame */
function jkHop(a, T, then) { if (!a || !a.alive || !a.pp) return; const p0 = a.pos.clone(), sy = Math.sin(T.rotation.y), cy = Math.cos(T.rotation.y), lx = a.pp.rx || 0, side = lx < 0 ? -1 : 1;
  const out = v3(T.position.x + cy * side * 2.1 + sy * (a.pp.rz || 0), 0, T.position.z - sy * side * 2.1 + cy * (a.pp.rz || 0)); a.pp.ride = null; rvPup(a, 'idle', { y: p0.y }); let t = 0;
  G.updaters.push((dt) => { if (!a.alive || !a.pp) return true; t += dt; const k = clamp(t / 0.75, 0, 1); a.pos.x = lerp(p0.x, out.x, k); a.pos.z = lerp(p0.z, out.z, k); a.pp.y = lerp(p0.y, 0, k * k) + Math.sin(k * Math.PI) * 0.35; a.yaw = Math.atan2(-(out.x - p0.x), -(out.z - p0.z));
    if (k >= 1) { a.pp.y = null; if (then) then(); return true; } }); }
/* tanks fire into the crowd; then the crowd goes over them */
function jkTankShot(S, v, C, aim) {
  const tp = v.m.turret ? v.m.turret.getWorldPosition(v3()) : v.pos.clone().add(v3(0, 2, 0)); const dir = aim.clone().sub(tp).normalize(); const mz = tp.clone().addScaledVector(dir, 5).add(v3(0, 0.3, 0));
  FX.muzzle && FX.muzzle(mz, dir, 3); SFX.shot('cannon', mz); G.shake += 0.4; flashLight(mz, 0xffb060, 80, 40, 0.25);
  S.later(0.08, () => { explode(aim.clone().setY(0.5), { size: 2.2, radius: 5, dmg: 0, noPlayer: true }); for (const i of C.near(aim.x, aim.z, 7.5)) { const q = C.p[i]; C.kill(i, v3(q.x - aim.x, 0, q.z - aim.z).normalize()); } for (const i of C.near(aim.x, aim.z, 16)) C.later(i, 'cower', 0.5); });
}
function jkCoax(S, v, C, dur) { let t = 0; return S.every(0.09, () => { t += 0.09; if (t > dur || !v.alive) return true; const tp = v.m.turret ? v.m.turret.getWorldPosition(v3()).add(v3(0, 0.4, 0)) : v.pos.clone(); const hit = rvShootCrowd(C, tp, 70); if (hit) SFX.shot('mg', tp); }); }
function jkTurret(v, worldYaw, rate = 0.8) { let done = false; G.updaters.push((dt) => { if (!v.m.turret || done) return true; const want = worldYaw - v.yaw, c = v.m.turret.rotation.y, d = angDiff(c, want); v.m.turret.rotation.y = c + clamp(d, -rate * dt, rate * dt); if (Math.abs(d) < 0.01) done = true; }); }
/* someone climbing a hull: run to the side, haul up, stand on the deck, then bring the crowbar down on the hatch */
function jkClimb(a, v, side, along, deckY, then) {
  const yaw = v.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const foot = [v.pos.x + rx * side * 2.6 + fx * along, v.pos.z + rz * side * 2.6 + fz * along], deck = [v.pos.x + rx * side * 1.1 + fx * along, v.pos.z + rz * side * 1.1 + fz * along];
  rvGo(a, [foot], { mode: 'run', speed: rand(4.6, 5.6), arrive: (x) => { rvPup(x, 'climb', { dur: 0.9, face: v3(v.pos.x, 0, v.pos.z) }); const y0 = x.pos.y; let t = 0;
    G.updaters.push((dt) => { if (!x.alive) return true; t += dt; const k = smooth(clamp(t / 0.9, 0, 1)); x.pp.y = y0 + (deckY - y0) * k; x.pos.x = lerp(foot[0], deck[0], k); x.pos.z = lerp(foot[1], deck[1], k); if (t >= 0.9) { if (then) then(x); return true; } }); } });
}

defMission({
  warmMen: [...RV_CLOTH, ...RV_HANBOK].map((c) => ['rok', { civ: c, unarmed: true }]), warm(W) { W.tex(jkStarTex(), ...JK_NOS.map(jkNumTex)); }, id: 'jk', act: '0막 · 혁명 (테스트)', num: '0-2', title: '장악', civHands: true, noChatter: true,
  dateText: RV_DATE + ' 12:40', dateShort: '2031.09.09', place: '평양 · 주석궁', placeShort: '평양 주석궁', who: '김선철 · 혁명파', whoShort: '김선철',
  foe: 'kpa', foeText: '호위사령부 · 평양방어사령부 전차대',
  env: RV_ENV, loadout: { weapons: ['nkpistol'], nades: 0 },
  bounds: [-120, -160, 120, 560],
  build(S) {
    buildPlaza(); JK.trucks = []; JK.mine = null;
    const C = (JK.crowd = new RvCrowd(3600, { floor: jkFloor, tripMul: 0.5, blockers: () => { const out = []; for (const T of JK.trucks || []) out.push(...rvTruckSolids(T)); return out; } }));
    /* the plaza filling: people streaming down the boulevard and in from both sides toward the fence */
    for (let i = 0; i < 2300; i++) { const x = rand(-86, 86), z = rand(-26, 78); const k = C.add(x, z, { mode: 'walk', yaw: Math.PI * 0 }); C.set(k, 'walk', { to: [x * 0.8 + rand(-4, 4), rand(-24, 10)], then: Math.random() < 0.5 ? 'throng' : 'stand', speed: rand(0.7, 1.3) }); }
    for (const b of JK.balc) for (let k = 0; k < 2; k++) C.add(b[0] + b[3] * rand(-0.2, 0.2), b[2] + (k ? 0.9 : -0.9) + rand(-0.3, 0.3), { y: b[1], mode: 'stand', fixed: true, yaw: b[3] > 0 ? Math.PI / 2 : -Math.PI / 2 });
    for (const b of JK.balc) addBox(b[0] + b[3] * 0.3, b[1] - 0.2, b[2], 1.4, 0.2, 4, jkMarble(), { collide: false });
    for (let i = 0; i < 400; i++) { const sx = pick([-1, 1]), z = rand(100, 520), k = C.add(sx * rand(10, 15), z, { mode: 'stand', yaw: sx > 0 ? Math.PI / 2 : -Math.PI / 2 }); if (Math.random() < 0.5) C.set(k, 'throng'); }
    /* the convoy: five flatbeds of men with crowbars, not in step, me in the third */
    for (let i = 0; i < 5; i++) { const T = rvTruck(rand(-4.5, 4.5) * (i % 2 ? 1 : -1) * 0.6, 300 + i * rand(16, 22), 0, pick([0x3c4434, 0x4a4a3a, 0x3a4040])); T.rotation.y = rand(-0.05, 0.05); JK.trucks.push(T);
      for (let k = 0; k < 8; k++) { const a = rvRebel(0, 0, { bar: k % 3 !== 0, passive: true, noShoot: true, hero: true }); rvPup(a, k % 4 === 0 ? 'throng' : 'idle', { ride: T, rx: (k % 2 ? 0.72 : -0.72) + rand(-0.1, 0.1), ry: 1.31, rz: -1.3 + Math.floor(k / 2) * 1.2, yawOff: rand(-0.6, 0.6) }); (T.men = T.men || []).push(a); } }
    JK.mine = JK.trucks[2];
    JK.oh = rvRebel(0, 0, { name: '오광명', hero: true, invuln: true, color: 0x33363a, passive: true, noShoot: true }); rvPup(JK.oh, 'idle', { ride: JK.mine, rx: -0.6, ry: 1.31, rz: 2.0, yawOff: Math.PI });
  },
  phases: [
    /* the ride in: the boulevard, people on every balcony, a portrait thrown from a window */
    {
      setup(S) { P.ride = { obj: JK.mine, off: [0.5, 1.31, 1.6] }; P.yaw = 0; },
      async run(S) {
        S.clock(RV_DATE, '12:40');
        JK.trucks.forEach((T, i) => rvDrive(T, [[T.position.x * 0.7, 240], [T.position.x * 0.5 + (i % 2 ? 4 : -4), 150], [(i - 2) * 6 + rand(-1.5, 1.5), 96 + i * rand(4, 7)]], rand(8.5, 9.5)));
        await S.wait(2.5);
        rvPup(JK.oh, 'give', { ride: JK.mine, rx: -0.4, ry: 1.31, rz: 2.0, yawOff: Math.PI, face: null });
        await S.say('오광명', '이걸로 바꾸라우.', { dur: 1.8 });
        S.give('ak'); rvPup(JK.oh, 'idle', { ride: JK.mine, rx: -0.6, ry: 1.31, rz: 2.0, yawOff: Math.PI });
        await S.wait(1.5);
        await S.say('오광명', '총 가진 동무들 앞으로. 나머지는 뒤에서 밀라우.', { dur: 3.2 });
        /* a man on a balcony tears a portrait off the wall and drops it */
        await S.until(() => JK.mine.position.z < 270);
        { const b = JK.balc.filter((q) => q[2] < JK.mine.position.z - 30 && q[2] > JK.mine.position.z - 90).sort((a, b) => b[1] - a[1])[0] || [28, 20, 260, 1];
          const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshStandardMaterial({ map: rvPortraitTex(false), side: THREE.DoubleSide })); pm.position.set(b[0] - b[3] * 0.8, b[1] + 1.2, b[2]); G.world.add(pm); let vy = 0, t = 0;
          G.updaters.push((dt) => { t += dt; vy -= 9.8 * dt * 0.55; pm.position.y += vy * dt; pm.position.x -= b[3] * dt * 1.5; pm.rotation.x += dt * 2.4; pm.rotation.z += dt * 1.1; if (pm.position.y < 0.05) { pm.position.y = 0.03; pm.rotation.set(-Math.PI / 2, 0, rand(0, 3)); return true; } }); }
        await S.until(() => JK.mine.position.z < 130);
        S.clock(RV_DATE, '12:47');
        await S.until(() => JK.mine.position.z < 112);
        await S.wait(2);
        /* off the back of the truck into the crowd */
        handsSet('ladder'); HANDS.dir = -1; const o0 = P.ride.off.slice(), y0 = P.yaw;
        await S.tween(1.4, (k) => { P.ride.off = [lerp(o0[0], 0.2, k), lerp(1.31, 0, smooth(k)) + Math.sin(k * Math.PI) * 0.2, lerp(o0[2], 4.4, smooth(k))]; P.yaw = y0 + angDiff(y0, JK.mine.rotation.y) * k; });
        handsSet(null); P.ride = null; P.vel.set(0, 0, 0);
        for (const T of JK.trucks) for (const a of T.men || []) { const tx = rand(-20, 20); S.later(rand(0, 3), () => jkHop(a, T, () => rvGo(a, [[tx, rand(10, 40)]], { mode: 'run', speed: rand(3.5, 4.8), then: a.crowbar ? 'throng' : 'idle' }))); }
        jkHop(JK.oh, JK.mine, null);
      },
    },
    /* the plaza: the tanks come across and fire into the crowd; the crowd goes over them; the guns at the fence */
    {
      setup(S) { S.player(2, 92, 0); JK.oh.pp && (JK.oh.pp.ride = null); JK.oh.pos.set(0, 0, 95); for (const T of JK.trucks) { T.position.z = Math.max(T.position.z, 98); for (const a of T.men || []) { a.pp.ride = null; a.pp.y = null; a.pos.set(rand(-20, 20), 0, rand(20, 60)); rvPup(a, a.crowbar ? 'throng' : 'idle'); } } },
      async run(S) {
        const C = JK.crowd, oh = JK.oh;
        rvFree(oh); oh.passive = false; oh.noShoot = false; oh.follow = { offset: [-2.5, 3] };
        S.obj('광장으로', [0, 40]);
        await S.say('오광명', '정문까지 간다! 붙으라우!', { dur: 2.2 });
        /* armed revolutionaries (real fighters) among the crowd */
        JK.fighters = []; for (let i = 0; i < 8; i++) { const a = rvRebel(rand(-14, 14), rand(30, 60), { hero: Math.random() < 0.3 }); a.goTo = v3(rand(-20, 20), 0, rand(-22, -8)); JK.fighters.push(a); }
        /* the guns at the fence open on the crowd at once */
        const nestG = JK.nests.map((n) => { const g = rvGuard(n.x, n.z - 0.4, { kind: 'heavy', hold: true, tag: 'mg', yaw: 0 }); g.state = 'combat'; return g; });
        for (const n of JK.nests) for (const sx of [-1, 1]) { const g = rvGuard(n.x + sx * 1.6, n.z - 1, { hold: true, tag: 'mg' }); g.state = 'combat'; nestG.push(g); }
        const mass = rvMassacre(S, nestG, C, 999, 0.22);
        await S.until(() => P.pos.z < 62);
        /* two tanks out of the side road, across the front of the crowd */
        const t1 = new Vehicle('tank', 78, -22, { team: 'enemy', armed: false, invuln: true, speed: 7.5, noDetour: true, yaw: Math.PI / 2, color: 0x4a5236, noMark: true }); jkStar(t1); t1.path = [v3(60, 0, -22), v3(24, 0, -20)]; t1.pi = 0;
        const t2 = new Vehicle('tank', 96, -28, { team: 'enemy', armed: false, invuln: true, speed: 7, noDetour: true, yaw: Math.PI / 2, color: 0x4a5236, noMark: true }); jkStar(t2); t2.path = [v3(80, 0, -28), v3(40, 0, -27), v3(-16, 0, -24)]; t2.pi = 0;
        JK.tanks = [t1, t2];
        for (const i of C.near(30, -20, 40)) C.later(i, 'run', 1, { to: [C.p[i].x + rand(-10, 10), rand(10, 30)], then: 'stand' });
        S.sayBg('혁명군', '전차다!');
        { const t0 = G.time; await S.until(() => G.time - t0 > 13 || (t2.pi >= t2.path.length - 1 && t2.pos.distanceTo(t2.path[t2.path.length - 1]) < 3)); }
        await S.wait(1.5);
        /* turrets round to the crowd; the main guns; the coaxial guns sweep */
        jkTurret(t1, Math.PI + 0.25); jkTurret(t2, Math.PI - 0.2);
        await S.wait(2.6);
        jkTankShot(S, t1, C, v3(24 + rand(-6, 6), 0, 18)); S.later(1.4, () => jkTankShot(S, t2, C, v3(-14 + rand(-6, 6), 0, 22)));
        const cx1 = jkCoax(S, t1, C, 6), cx2 = jkCoax(S, t2, C, 6);
        await S.wait(6.5);
        /* a moment where nobody moves; then one man picks up a crowbar from the ground and walks at the tank, and everyone follows */
        duckSfx(0.25, 0.8); S.stop(mass);
        for (let i = 0; i < C.n; i++) if (C.p[i].alive && C.p[i].mode !== 'dead') C.later(i, 'stand', 0.8);
        await S.wait(2.4);
        duckSfx(1, 1.5); S.sayBg('혁명군', '죽여라!!'); SFX.cheer(v3(0, 1, 10), 5); S.later(1.2, () => SFX.cheer(v3(-20, 1, 0), 5));
        const ring = (v, n0) => { let n = 0; for (const i of C.near(v.pos.x, v.pos.z, 45)) { if (n > n0) break; n++; const a = rand(0, TAU), r = rand(3.6, 9); C.later(i, 'run', 1.2, { to: [v.pos.x + Math.cos(a) * r, v.pos.z + Math.sin(a) * r], then: 'throng', speed: rand(1.4, 1.8) }); } };
        ring(t1, 260); ring(t2, 260);
        /* the near men: up onto the hulls, crowbars on the hatches */
        const bar = []; for (const T of JK.trucks) for (const a of T.men || []) if (a.crowbar && a.alive) bar.push(a);
        const box1 = new THREE.Box3().setFromObject(t1.m.root), deckY = box1.min.y + (box1.max.y - box1.min.y) * 0.55;
        bar.slice(0, 14).forEach((a, k) => { const v = k % 2 ? t2 : t1; S.later(k * 0.35, () => jkClimb(a, v, k % 4 < 2 ? 1 : -1, rand(-1.6, 1.4), deckY, (x) => rvPup(x, 'swing', { face: v3(v.pos.x, 0, v.pos.z), period: rand(0.8, 1.1), onHit: () => { SFX.metal(v.pos.clone().add(v3(0, 2, 0))); } }))); });
        await S.wait(6);
        /* a hatch goes; a crewman is hauled out, thrown down, and does not get up */
        for (const v of [t1, t2]) { const tp = v.m.turret ? v.m.turret.getWorldPosition(v3()) : v.pos.clone(); const crew = rvGuard(tp.x, tp.z, { passive: true, noShoot: true, hold: true, y: box1.max.y - 0.6 }); crew.noHit = true; if (crew.m.gun) crew.m.gun.visible = false; rvPup(crew, 'hands', { y: box1.max.y - 0.6 }); crew.tag = 'crew';
          S.later(1.2, () => { let t = 0; const side = 1, fx = Math.cos(v.yaw) * 3.4, fz = -Math.sin(v.yaw) * 3.4; const p0 = crew.pos.clone(); G.updaters.push((dt) => { t += dt; const k = clamp(t / 1.1, 0, 1); crew.pp.y = lerp(p0.y, 0, k * k) + Math.sin(k * Math.PI) * 1.2; crew.pos.x = p0.x + fx * k * side; crew.pos.z = p0.z + fz * k * side; if (k >= 1) { rvPup(crew, 'cower', { y: 0 }); crew.pos.y = 0; crew.noHit = false; return true; } }); });
          S.later(2.6, () => { const near = bar.filter((a) => a.alive && a.pp && a.pp.mode !== 'swing').slice(0, 3); near.forEach((a) => rvGo(a, [[crew.pos.x + rand(-1, 1), crew.pos.z + rand(-1, 1) + 1.1]], { mode: 'run', speed: 5, arrive: (x) => rvPup(x, 'swing', { face: v3(crew.pos.x, 0, crew.pos.z), period: rand(0.8, 1.0), onHit: () => { if (crew.alive) { SFX.melee(); crew.hurt(34, x); } } }) })); S.later(5, () => { if (crew.alive) { crew.pos.y = 0; crew.pp.y = 0; rvFree(crew); crew.hurt(999, null); } }); }); }
        S.later(3, () => { v3(); for (const v of [t1, t2]) v.armed = false; });
        /* the guns at the fence: I take them, or the crowd does */
        S.obj('기관총 진지 제압', JK.nests[0].clone().add(v3(0, 1, 0)));
        S.sayBg('오광명', '저 기관총! 진지부터 잡으라우!');
        const nestRush = S.later(22, () => { for (const g of nestG) if (g.alive) { const men = bar.filter((a) => a.alive && a.pp && a.pp.mode === 'throng').slice(0, 3); men.forEach((a, k) => rvGo(a, [[g.pos.x + rand(-1.2, 1.2), g.pos.z + 1.3]], { mode: 'run', speed: 5.2, arrive: (x) => rvPup(x, 'swing', { face: v3(g.pos.x, 0, g.pos.z), onHit: () => { if (g.alive) { SFX.melee(); g.hurt(45, x); } } }) })); for (const i of C.near(g.pos.x, g.pos.z + 12, 18).slice(0, 80)) C.later(i, 'run', 1, { to: [g.pos.x + rand(-5, 5), g.pos.z + rand(1.5, 6)], then: 'throng', speed: 1.7 }); } });
        await S.until(() => !nestG.some((g) => g.alive));
        S.stop(mass);
      },
    },
    /* the gate: some guards lay their rifles down and open it, the rest fight */
    {
      setup(S) { S.player(0, -10, 0); },
      async run(S) {
        const C = JK.crowd; S.checkpoint();
        const gz = JK.gateZ - 5;
        const guards = []; for (let i = 0; i < 8; i++) { const g = rvGuard(-7 + i * 2, gz + rand(-1, 1), { hold: true, tag: 'gate', passive: true, noShoot: true }); rvPup(g, 'idle', { face: 0 }); guards.push(g); }
        S.obj('정문', [0, JK.gateZ + 2]);
        await S.until(() => P.pos.z < JK.gateZ + 26);
        /* four of them: a look at each other, down on a knee, the rifle on the stones, hands up */
        const quit = [guards[1], guards[3], guards[4], guards[6]], loyal = guards.filter((g) => !quit.includes(g));
        quit.forEach((g, k) => S.later(k * 0.5, () => rvPup(g, 'kneel', { face: 0, onDrop: (a) => { if (a.m.gun) a.m.gun.visible = false; const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.95), mat('gunM', {})); r.position.set(a.pos.x + 0.3, 0.04, a.pos.z - 0.6); r.rotation.y = 0.3; G.world.add(r); a.team = 'civ'; a.noHit = false; } })));
        await S.wait(3.4);
        S.sayBg('경비병', '…쏘지 마시오! 문 엽니다!');
        /* two of them walk to the gate, take hold of the leaves near the middle and walk them open (their hands stay on the bars) */
        const [ga, gb] = [quit[1], quit[2]], hold = (g, k) => { const sx = g.userData.sx, th = -sx * 1.55 * k, lx = -sx * 4.2, lz = -0.55; return v3(g.position.x + lx * Math.cos(th) + lz * Math.sin(th), 0, g.position.z - lx * Math.sin(th) + lz * Math.cos(th)); };
        const [gL, gR] = JK.gate[0].userData.sx < 0 ? JK.gate : [JK.gate[1], JK.gate[0]], pA = hold(gL, 0), pB = hold(gR, 0);
        rvGo(ga, [[pA.x, pA.z - 0.6], [pA.x, pA.z]], { speed: 1.5, then: 'push', extra: { face: Math.PI, y: 0 } }); rvGo(gb, [[pB.x, pB.z - 0.6], [pB.x, pB.z]], { speed: 1.5, then: 'push', extra: { face: Math.PI, y: 0 } });
        await S.until(() => (!ga.pp.path || !ga.pp.path.length) && (!gb.pp.path || !gb.pp.path.length)); await S.wait(0.6);
        SFX.metal(v3(0, 1.5, JK.gateZ));
        await S.tween(4, (k) => { const e = smooth(k); for (const g of JK.gate) g.rotation.y = -g.userData.sx * 1.55 * e; for (const [a, g] of [[ga, gL], [gb, gR]]) if (a.alive && a.pp) { const p = hold(g, e); a.pos.x = p.x; a.pos.z = p.z; a.pp.face = Math.atan2(-(g.position.x - a.pos.x), -(g.position.z - a.pos.z)) + Math.PI * 0.5 * -g.userData.sx * 0; } });
        for (const g of JK.gate) { removeCollider(g.userData.col); const sx = g.userData.sx; addCollider(sx * 8 - 0.12, 0, JK.gateZ - 8.2, sx * 8 + 0.12, 3, JK.gateZ, { bullet: false }); }
        /* the loyal ones: the officer shoots the man at the left leaf in the back, then they fall back to the sandbags at the palace steps and fight from there */
        const off = loyal[0]; if (ga.alive) { tracer(rvMuzzle(off), ga.chest(v3())); SFX.shot('enemy', off.pos); rvFree(ga); ga.blast = v3(0, 0, 0.6); ga.hurt(999, off); }
        S.sayBg('경비병', '배신자 놈!');
        const spots = [[-12, -77.5], [12, -77.5], [-5, -79], [5, -79]];
        loyal.forEach((g, k) => { rvFree(g); g.passive = false; g.noShoot = false; g.hold = true; g.acc = 0.55; g.state = 'combat'; const sp = spots[k % spots.length]; g.route = null; g.goal = v3(sp[0] + rand(-1, 1), 0, sp[1] + 0.3); g.home = g.goal.clone(); });
        for (let i = 0; i < 5; i++) S.later(3 + i * 1.2, () => { const g = rvGuard(rand(-4, 4), JK.door + 2, { y: JK.plinth, tag: 'gate', acc: 0.5, hold: true }); g.state = 'combat'; g.goal = v3(pick([-12, 12, -5, 5]) + rand(-1.5, 1.5), 0, rand(-80, -78)); g.home = g.goal.clone(); });
        /* if they hold out, the crowd goes for them too */
        S.later(28, () => { for (const g of aliveEnemies('gate')) for (const i of C.near(g.pos.x, g.pos.z + 20, 30).slice(0, 60)) C.later(i, 'run', 1, { to: [g.pos.x + rand(-3, 3), g.pos.z + rand(1, 4)], then: 'throng', speed: 1.8 }); });
        S.later(36, () => { for (const g of aliveEnemies('gate')) { g.hurt(999, null); } });
        S.obj('정문 경비대 제압', [0, JK.gateZ - 6]);
        S.sayBg('오광명', '문 열렸다! 들어가라우!');
        /* the crowd pours through the open gate */
        const pour = S.every(0.5, () => { const L = C.near(0, JK.gateZ + 14, 30).slice(0, 40); for (const i of L) C.set(i, 'run', { path: [[rand(-6, 6), JK.gateZ + 2], [rand(-6, 6), JK.gateZ - 4], [rand(-50, 50), rand(-60, -80)]], then: 'throng', speed: rand(1.5, 1.9) }); });
        await S.until(() => aliveEnemies('gate').length === 0);
        S.stop(pour);
      },
    },
    /* the palace doors, the stair hall: they keep going up the stairs into the guns */
    {
      setup(S) { S.player(0, -60, 0); },
      async run(S) {
        const C = JK.crowd; S.checkpoint();
        S.obj('주석궁 정문', [0, JK.door + 3]);
        await S.until(() => P.pos.z < -84);
        /* men at the doors, shoulders to the bronze; the leaves give */
        const pushers = []; for (let i = 0; i < 8; i++) { const a = rvRebel(rand(-3.6, 3.6), JK.door + 1.2 + rand(0, 0.6), { bar: true, passive: true, noShoot: true }); a.pos.y = JK.plinth; rvPup(a, 'push', { face: Math.PI * 0, y: JK.plinth }); pushers.push(a); }
        await S.until(() => P.pos.z < -92);
        S.sayBg('혁명군', '하나, 둘, 밀라!'); SFX.metal(v3(0, 6, JK.door));
        await S.tween(2.8, (k) => { for (const g of JK.doors) g.rotation.y = -g.userData.sx * 1.4 * smooth(k) * (k < 0.2 ? 0.3 : 1); });
        for (const g of JK.doors) { removeCollider(g.userData.col); }
        /* and everybody comes in: the plaza empties up the steps and through the doors, a jam in the doorway, the hall floor filling wall to wall */
        const flood = S.every(0.35, () => { let n = 0; for (let i = 0; i < C.n && n < 26; i++) { const q = C.p[i]; if (!q.alive || q.gone || q.fixed || q.inPal || q.x < -60 || q.x > 60) continue; if (q.z > 80) continue; q.inPal = true; n++;
          const gate = q.z > JK.gateZ + 0.5 ? [[rand(-6, 6), JK.gateZ + 3], [rand(-6, 6), JK.gateZ - 4]] : [];
          C.set(i, 'run', { path: gate.concat([[rand(-14, 14), rand(-82, -85)], [rand(-6, 6), -95], [rand(-3.2, 3.2), -98.6], [rand(-3, 3), -103.5], [rand(-24, 24), rand(-104, -110.5)]]), then: Math.random() < 0.6 ? 'throng' : 'cheer', speed: rand(1.3, 1.8) }); } });
        JK.flood = flood;
        /* inside: the guard on the landing and the gallery; the waves of us going up */
        const H = []; const P4 = JK.plinth;
        for (const [x, z, y, heavy] of [[-6, -129, JK.landY, 0], [6, -129.5, JK.landY, 0], [0, -132, JK.landY, 1], [-3, -130, JK.landY, 0], [-22, -148, JK.galY, 0], [-8, -148.5, JK.galY, 1], [8, -148.5, JK.galY, 0], [22, -148, JK.galY, 0], [-14, -149, JK.galY, 0], [14, -149, JK.galY, 0], [0, -149.5, JK.galY, 0], [-25, -152, JK.galY, 0]]) {
          const g = rvGuard(x, z, { y, hold: true, tag: 'hall', kind: heavy ? 'heavy' : 'rifle', acc: 0.7 }); g.state = 'combat'; g.yaw = 0; H.push(g); }
        S.obj('대계단 홀 장악', [0, -128]);
        await S.until(() => P.pos.z < JK.door - 1.5);
        S.sayBg('오광명', '위층! 기둥 뒤로 붙으라우!');
        S.hint('붉은 기둥 뒤에 숨어서 엄호 · 착륙참 위의 <b>샹들리에</b>를 쏘면 떨어집니다', 6);
        for (const a of pushers) { rvGo(a, [[a.pos.x, JK.door - 6], [rand(-7, 7), -112], [rand(-7, 7), -127]], { mode: 'run', speed: rand(4.5, 5.6), then: 'throng' }); }
        /* the waves: men with crowbars and men with rifles run up the central flight; the guns cut them down on the steps; more come */
        let sent = 0; const wave = S.every(0.55, () => { if (sent > 90) return true; sent++; const bar = Math.random() < 0.65; const a = rvRebel(rand(-3.5, 3.5), JK.door + 1, { bar, passive: bar, noShoot: bar, hero: false }); a.pos.y = P4;
          if (bar) rvGo(a, [[a.pos.x + rand(-1, 1), JK.door - 6], [rand(-7, 7), -112], [rand(-7, 7), -127], [pick([-13, 13]) + rand(-1.5, 1.5), -134], [pick([-13, 13]), -147]], { mode: 'run', speed: rand(4.6, 5.8), then: 'throng' });
          else a.route = { pts: [{ x: rand(-6, 6), z: JK.door - 6, run: true }, { x: pick([-11.5, 11.5]) + rand(-0.4, 0.4), z: pick([-118, -126]) + 1.6, run: true, wait: rand(3, 6) }, { x: rand(-6, 6), z: -127, run: true }], i: 0, waitT: 0 }; });
        /* the guns pick off the men on the stairs: they fall back down the steps; the ones behind climb over them */
        const cut = S.every(0.3, () => { const gs = H.filter((g) => g.alive); if (!gs.length) return true; const g = pick(gs); const vic = G.actors.filter((a) => a.alive && a.team === 'ally' && a.pos.z < -108 && a.pos.z > -128 && !a.hero && a.name !== '오광명'); if (!vic.length) return;
          const a = pick(vic); const f = rvMuzzle(g); tracer(f, a.chest(v3())); SFX.shot(g.kind === 'heavy' ? 'mg' : 'enemy', f); if (Math.random() < 0.7) { rvFree(a); a.blast = v3(0, 0, 0.8); a.hurt(999, g); } });
        const shout = S.every(4.5, () => { if (!H.some((g) => g.alive)) return true; S.sayBg('혁명군', pick(['계속 가라!', '멈추지 말라!', '올라가라우!', '밀라, 밀라!'])); SFX.cheer(v3(0, P4 + 1, -110), 2.5); });
        /* if it drags on, the weight of people does it: the landing and the gallery are rushed */
        S.later(80, () => { for (const g of aliveEnemies('hall')) g.hurt(999, null); });
        await S.until(() => aliveEnemies('hall').length === 0);
        S.stop(wave); S.stop(cut); S.stop(shout);
        /* the crowd goes up: the central flight, the landing, the side flights to the gallery */
        for (let i = 0; i < C.n; i++) { const q = C.p[i]; if (!q.alive || q.gone || !q.inPal || q.z > -101 || Math.random() < 0.35) continue; const sx = Math.random() < 0.5 ? -1 : 1, top = Math.random() < 0.55;
          S.later(rand(0, 6), () => C.set(i, 'run', { path: [[rand(-6, 6), -111], [rand(-6.5, 6.5), -127]].concat(top ? [[sx * 13 + rand(-1.5, 1.5), -133.5], [sx * 13 + rand(-1.5, 1.5), -147.2], [sx * rand(17, 26), rand(-148, -155)]] : [[rand(-14, 14), rand(-129, -140)]]), then: 'cheer', speed: rand(1.2, 1.6) })); }
        /* the portrait over the landing: its cords go, it falls, slides and tumbles down the flight to the floor */
        S.sayBg('혁명군', '…다 잡았다!');
        { const [pm, fr] = JK.hallPortrait; let t = 0; const path = [[JK.galY - 3.4, -145.9, 0], [JK.landY + 0.4, -136, 1.4], [JK.landY + 0.3, -128.5, 1.57], [P4 + 0.4, -112, 1.57], [P4 + 0.1, -106, 1.57]];
          G.updaters.push((dt) => { t += dt; const T = t / 3.2; const s = clamp(T * (path.length - 1), 0, path.length - 1.001), i = Math.floor(s), k = s - i; const a = path[i], b = path[i + 1];
            for (const o of [pm, fr]) { o.position.y = lerp(a[0], b[0], k); o.position.z = lerp(a[1], b[1], k); o.rotation.x = -lerp(a[2], b[2], k) + Math.sin(t * 9) * 0.05 * (1 - T); }
            if (Math.random() < 0.2) SFX.impact(pm.position); return T >= 1; }); }
        for (const a of G.actors) if (a.alive && a.team === 'ally' && a.pp) rvPup(a, 'cheer', { face: 0 });
        await S.wait(4);
        await S.say('오광명', '…방송국. 인민들한테 알려야 해.', { dur: 2.6 });
        await S.fade(1, 1.6);
      },
    },
    /* the studio: he sits at the desk, the red light comes on */
    {
      setup(S) {},
      async run(S) {
        const st = JK.st; for (const a of G.actors.slice()) if (a.team !== 'ally' || a.name !== '오광명') { if (a.puppet) rvFree(a); }
        if (JK.flood) S.stop(JK.flood);
        S.fade(1, 0.01); P.bounds = null; P.ride = null; S.player(st.x + 0.6, st.z + 3.6, 0); P.locked = true; P.noFire = true; S.take('ak'); S.take('nkpistol');
        const oh = JK.oh; rvFree(oh); oh.alive = true; oh.invuln = true; oh.pos.set(st.x + 7, 0, st.z + 10); oh.yaw = 0; if (oh.m.gun) oh.m.gun.visible = true; oh.passive = true; oh.noShoot = true; oh.follow = null; oh.route = null;
        await S.black(['조선중앙텔레비죤', RV_DATE + ' 13:20'], 2.6);
        const tech = rvRebel(st.x - 3, st.z + 3.4, { color: 0xd8d6cc, passive: true, noShoot: true, unarmed: true }); rvPup(tech, 'idle', { face: v3(st.x, 0, st.z - 4) });
        S.fade(0, 1.6);
        /* he comes in through the studio door, past the cameras, round the desk */
        rvGo(oh, [[st.x + 7, st.z + 6.6], [st.x + 4, st.z - 1.6], [st.x + 0.2, st.z - 3.2], [st.x, st.z - 3.6]], { speed: 1.25, then: 'idle', extra: { face: Math.PI } });
        { const t0 = G.time; await S.until(() => !oh.pp || !oh.pp.path || !oh.pp.path.length || G.time - t0 > 12); } await S.wait(0.4);
        if (oh.pp && oh.pp.path && oh.pp.path.length) { oh.pos.set(st.x, 0, st.z - 3.6); oh.pp.path = null; }
        /* the rifle on the desk, the chair, down into it, forearms on the desk, eyes on the lens */
        if (oh.m.gun) oh.m.gun.visible = false; { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.95), mat('gunM', {})); r.position.set(st.x + 1.1, 0.88, st.z - 4.5); r.rotation.y = 1.3; G.world.add(r); }
        rvPup(oh, 'desk', { face: Math.PI, y: 0, look: 0.1 }); await S.wait(1.4);
        rvPup(tech, 'count', { face: v3(oh.pos.x, 0, oh.pos.z) });
        await S.say('기술원', '셋… 둘…', { dur: 2 });
        for (const t of JK.tally) t.material = basicMat('jktally1', 0xff2020);
        await S.wait(1.4);
        oh.pp.look = 0; await S.wait(0.8);
        await S.say('오광명', '동무들, 조선은 이제 하나요.', { dur: 3.6 });
        await S.wait(1.2);
        await S.fade(1, 0.4);
        await S.wait(1.5);
        P.locked = false;
      },
    },
  ],
});
