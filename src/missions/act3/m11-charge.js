/* ========== 해빙, stage 1: the charge along the river bank ==========
   Everything runs toward +x (the river is on our left, -z). Two earth lines of theirs cross the bank; the gaps in them are the lanes:
   -24 our second section, -13 the K808, 5 the squad (and Cole's team at 10), 16 and 28 the K2s, 38 the Marines */
const TD = { L1: 43, L2: 80, L0: -55, spans: [[-34, -27.5], [-20.5, -17], [-9.5, 1.5], [19.5, 24.5], [31.5, 35], [41, 46]] };
/* wet earth: clods, stones, last year's grass */
const tdSoil = () => TD.soil || (TD.soil = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#6b5a47'; c.fillRect(0, 0, w, h); const dot = (x, y, r, f) => { c.fillStyle = f; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { if (x + a < -r || x + a > w + r || y + b < -r || y + b > h + r) continue; c.beginPath(); c.ellipse(x + a, y + b, r, r * 0.72, x, 0, 6.3); c.fill(); } };
  for (let i = 0; i < 90; i++) dot(rand(0, w), rand(0, h), rand(20, 70), `rgba(${pick(['52,42,32', '128,110,88', '70,58,46'])},${rand(0.06, 0.16)})`); for (let i = 0; i < 2600; i++) { const x = rand(0, w), y = rand(0, h), r = rand(1.2, 6); dot(x + 1, y + 1.4, r, 'rgba(24,18,13,.35)'); dot(x, y, r * 0.86, pick(['rgba(122,104,84,.5)', 'rgba(92,77,61,.6)', 'rgba(140,122,100,.35)'])); } c.lineWidth = 1; for (let i = 0; i < 900; i++) { const x = rand(0, w), y = rand(0, h), a = rand(0, 6.3); c.strokeStyle = pick(['rgba(150,132,92,.5)', 'rgba(60,48,34,.5)']); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); } }));
const tdEarth = () => MATS.tdEarth || (MATS.tdEarth = new THREE.MeshStandardMaterial({ map: tdSoil(), color: 0xc2b6a6, roughness: 0.95, side: THREE.DoubleSide })), tdMud = () => MATS.tdMud || (MATS.tdMud = new THREE.MeshStandardMaterial({ map: tdSoil(), color: 0x5a5148, roughness: 0.6, side: THREE.DoubleSide }));
/* April by the river: the snow going in patches off dark wet ground, meltwater in the hollows, the lanes the armour takes churned black.
   All by place, so nothing repeats */
function tdGround() { return MATS.tdGround || (MATS.tdGround = shaderPatch(new THREE.MeshStandardMaterial({ map: tdSoil(), roughness: 1 }), (s) => { s.vertexShader = 'varying vec3 vTd;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTd = position;');
  s.fragmentShader = `varying vec3 vTd; float tdWet = 0.0;
float th(vec2 p) { p = fract(p * vec2(0.1031, 0.1137) + 0.07); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float tn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + vec2(1, 1)), f.x), f.y); }
` + s.fragmentShader.replace('#include <map_fragment>', `vec2 p_ = vTd.xz; vec3 a_ = texture2D(map, p_ * 0.23).rgb, b_ = texture2D(map, p_.yx * 0.061 + 0.3).rgb; float n1 = tn(p_ * 0.045), n2 = tn(p_ * 0.17 + 7.0), n3 = tn(p_ * 0.8), n4 = tn(p_ * 3.1);
  float fight = smoothstep(-70.0, -20.0, p_.x) * (1.0 - smoothstep(96.0, 140.0, p_.x)) * smoothstep(-37.0, -28.0, p_.y) * (1.0 - smoothstep(40.0, 58.0, p_.y));
  float d_ = min(min(abs(p_.y - 16.0), abs(p_.y - 28.0)), abs(p_.y + 13.0)), lane = fight * exp(-pow((abs(d_) - 1.35) * 1.7, 2.0)) * (0.55 + 0.45 * n2);
  float sn = n1 * 0.36 + n2 * 0.3 + n3 * 0.22 + n4 * 0.12 - fight * 0.03 - lane * 0.3, sk = smoothstep(0.475, 0.525, sn), rim = smoothstep(0.42, 0.49, sn);
  a_ = mix(vec3(dot(a_, vec3(0.34))), a_, 0.72); vec3 soil = a_ * (0.55 + b_ * 1.1) * mix(1.0, 0.62, rim) * (1.0 - lane * 0.45), snow = vec3(0.70, 0.73, 0.77) * (0.86 + 0.16 * n3 + 0.1 * n4);
  tdWet = (1.0 - sk) * smoothstep(0.62, 0.74, tn(p_ * 0.11 + 31.0) + n3 * 0.08); soil = mix(soil, soil * 0.42, tdWet);
  diffuseColor.rgb *= mix(soil, snow, sk);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.93, 0.16, tdWet);'); }, 'tdGround')); }
/* the hills on both banks: one folded ring of ridges in the woods-and-snow of the coast hills (the old cones stood like a hedgehog) */
function tdHills() { const N = 420, R = 34, q = [], ix = [], cx = 60, cz = -70; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, r = 300 + 1100 * Math.pow(j / R, 1.35), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, k = smooth(clamp((r - 300) / 420, 0, 1)), east = 1 - 0.55 * Math.exp(-Math.pow(angDiff(0.28, a) * 2.4, 2)), riv = smooth(clamp((Math.abs(z - cz) - 45) / 160, 0, 1)); q.push(x, G.groundAt(clamp(x, -380, 500), clamp(z, -510, 370)) - 1.5 + (24 + 215 * k) * (0.2 + 0.75 * rgShape(x * 0.62 + 900, z * 0.62 - 400) + 0.16 * rgN(x / 60, z / 60)) * k * east * lerp(0.12, 1, riv), z); }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); { const n = g.attributes.normal; if (n.getY(N * 8) < 0) { g.setIndex(ix.map((_, i) => ix[i - i % 3 + 2 - i % 3])); g.computeVertexNormals(); } }
  const m = new THREE.Mesh(g, MATS.ridge || (MATS.ridge = rgMat(false))); m.castShadow = m.receiveShadow = false; m.userData.noMerge = m.userData.keepFar = true; m.frustumCulled = false; G.world.add(m); (G.noAO ||= []).push(m); }
/* a thrown-up bank of earth along z, its slope toward the west (dir 1) or the east (-1), planks holding it up behind */
function tdBerm(x, z0, z1, dir = 1) {
  const PR = [[-2.3, -0.3], [-1.5, 0.38], [-0.7, 0.92], [0.0, 1.12], [0.6, 1.04], [0.78, -0.3]], n = Math.max(3, Math.round((z1 - z0) / 1.1)), pos = [], uv = [], ix = [];
  for (let i = 0; i <= n; i++) { const e = Math.min(i, n - i), k = e === 0 ? 0.25 : e === 1 ? 0.82 : 1, z = lerp(z0, z1, i / n); PR.forEach(([a, h], j) => { const px = x + dir * (a * (0.8 + 0.2 * k) + (j && j < 5 ? rand(-0.12, 0.12) : 0)); pos.push(px, G.groundAt(px, z) + (h > 0 ? h * k + rand(-0.07, 0.07) : h), z + rand(-0.15, 0.15)); uv.push(a * 0.5, z * 0.4); }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < PR.length - 1; j++) { const a = i * PR.length + j, b = a + PR.length; if (dir > 0) ix.push(a, b, a + 1, b, b + 1, a + 1); else ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); addMesh(g, tdEarth(), 0, 0, 0);
  const m = Math.max(1, Math.round((z1 - z0) / 2.4)), w = (z1 - z0) / m; for (let i = 0; i < m; i++) { const zc = z0 + (i + 0.5) * w, y = G.groundAt(x, zc); addCollider(x + (dir > 0 ? -1.4 : -0.85), y - 0.3, zc - w / 2, x + (dir > 0 ? 0.85 : 1.4), y + 1.02, zc + w / 2); addMesh(boxGeo(0.06, 0.95, w * 0.96, 1), MT.wood(), x + dir * 0.82, y + 0.45, zc, { rot: [0, 0, dir * rand(-0.03, 0.05)] }); G.covers.push(v3(x + dir * 1.6, 0, zc)); }
}
/* a shell hole: a low torn lip round black earth (nobody has to climb it) */
const TDLIP = () => TD.lip || (TD.lip = new THREE.LatheGeometry([[0.8, 0.02], [1.2, 0.19], [1.55, 0.27], [1.9, 0.2], [2.5, 0.07], [3.1, -0.08]].map(([a, b]) => new THREE.Vector2(a, b)), 14)), TDIN = () => TD.inn || (TD.inn = new THREE.LatheGeometry([[0.01, 0.04], [0.7, 0.05], [1.25, 0.14]].map(([a, b]) => new THREE.Vector2(a, b)), 12));
function tdCrater(x, z, s = 1) { const y = G.groundAt(x, z), r = [0, rand(0, TAU), 0]; for (const [g, m] of [[TDLIP(), tdEarth()], [TDIN(), tdMud()]]) { const q = addMesh(g.clone(), m, x, y, z, { rot: r, cast: false }); q.scale.set(s, 0.8 + s * 0.25, s * rand(0.85, 1.1)); } }
/* the lattice mast by the headquarters: a round takes its foot and it comes down across the tank teeth */
function tdMast(x, z) {
  const y = G.groundAt(x, z), g = new THREE.Group(), H = 19, m = mat('tdMast', { color: 0x8b4a3a, rough: 0.7, metal: 0.3 }), bar = (a, b, r) => { const d = b.clone().sub(a), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 5), m); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); g.add(q); };
  const at = (k, i) => { const w = lerp(0.75, 0.24, k / 10), a = (i + 0.5) * Math.PI / 2; return v3(Math.cos(a) * w, k / 10 * H, Math.sin(a) * w); };
  for (let k = 0; k < 10; k++) for (let i = 0; i < 4; i++) { bar(at(k, i), at(k + 1, i), 0.045); bar(at(k, i), at(k + 1, (i + 1) % 4), 0.022); bar(at(k + 1, i), at(k + 1, (i + 1) % 4), 0.022); }
  for (const [h, a] of [[15, 0.4], [16.6, 2.4], [13, 4.1]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.28, 14), mat('tdDish', { color: 0xb9bcb8, rough: 0.6 })); d.position.set(Math.cos(a) * 0.7, h, Math.sin(a) * 0.7); d.rotation.set(Math.PI / 2, 0, a); g.add(d); }
  mergeLocal(g); g.position.set(x, y, z); G.world.add(g); const col = addCollider(x - 0.8, y, z - 0.8, x + 0.8, y + 6, z + 0.8); let down = false;
  return { fall(now) { if (down) return; down = true; removeCollider(col); const E = Math.PI / 2 - 0.045, lay = () => { g.rotation.x = E; for (let i = 0; i < 6; i++) addCollider(x - 0.7, y, z + 1 + i * 3, x + 0.7, y + 0.85, z + 4 + i * 3); }; if (now) return lay();
    explode(v3(x, y + 0.8, z), { noPlayer: true, noAlly: true, size: 1.6, dmg: 60, radius: 5 }); SFX.metal(g.position); let w = 0.04, a = 0, n = 0, c = 0.5; const tok = G.token;
    G.updaters.push((dt) => { if (G.token !== tok) return true; if ((c -= dt) < 0) { c = 0.55; if (a < 1.2) SFX.metal(v3(x, 6, z + a * 8)); } w += (0.06 + Math.sin(a) * 0.75) * dt; a += w * dt; if (a > E) { a = E; if (n++ > 1 || w < 0.25) { lay(); return true; } if (n === 1) { G.shake += clamp(1.1 - P.pos.distanceTo(v3(x, 0, z + 10)) / 90, 0.1, 1); SFX.explosion(v3(x, 0, z + 10), 0.8); for (let i = 0; i < 10; i++) FX.dust(v3(x + rand(-1, 1), y + 0.3, z + i * 1.9), 5, [0.45, 0.4, 0.34], 0.7); } w *= -0.2; } g.rotation.x = a; g.rotation.z = Math.sin(a * 3) * 0.02; }); } };
}
function tdDress() {
  for (const [a, b] of [[-34, -17], [-9.5, 1.5], [19.5, 24.5], [31.5, 35], [41, 46]]) tdBerm(TD.L0, a, b);
  for (const x of [TD.L1, TD.L2]) for (const [a, b] of TD.spans) { tdBerm(x, a, b); if (b - a > 3.4) wire(x - 6.5, a, x - 6.5, b); }
  sandbags(48.5, 10.6, 2.6, Math.PI / 2); sandbags(85.4, 9.8, 2.6, Math.PI / 2);
  /* concrete teeth: this is as far as the armour goes; men pass on the river side */
  { const g = new THREE.ConeGeometry(0.95, 1.25, 4); g.rotateY(Math.PI / 4); for (let i = 0; i < 17; i++) for (const r of [0, 1]) { const x = 96.5 + r * 2.4, z = 9.5 + i * 2.2 + r * 1.1, y = G.groundAt(x, z); addMesh(g.clone(), MT.concrete(), x, y + 0.6, z, { rot: [rand(-0.05, 0.05), rand(-0.1, 0.1), 0] }); addCollider(x - 0.6, y, z - 0.6, x + 0.6, y + 1.15, z + 0.6); } }
  tankWreck(8, -4.5, 1.9, true); tankWreck(66, 38.5, 1.2, false); truckProp(24, 23, 1.2, 0x5c6156, true); truckProp(121, 15, 0.4, 0x5c6156); truckProp(187, -15, -0.4, 0x5c6156, true); rubble(66, -5, 1.2); rubble(-14, 21, 1);
  for (const [x, z, s] of [[-38, -4, 1.1], [-30, 9, 0.8], [-22, -20, 1.4], [-18, 1, 1], [-6, 12, 1.2], [-3, -10, 0.9], [4, 34, 1.5], [12, 8, 1.1], [19, -1, 0.8], [22, -23, 1.3], [28, 12, 1], [31, 3, 0.9], [34, -9, 0.8], [52, -4, 1.3], [54, 10, 0.9], [60, -20, 1.2], [63, 6, 1], [69, -11, 0.8], [71, 11, 1.2], [89, -2, 1], [92, -22, 1.1], [-44, 26, 1.3], [38, 40, 1.4], [90, 36, 1.2]]) tdCrater(x, z, s);
  for (let i = 0; i < 16; i++) { const x = rand(-70, 100), z = rand(48, 60); bareTree(x, z, rand(0.8, 1.3)); }
  { let t = 0; const L = [[126, 34, 1.5], [178, 14, 1.8], [150, 70, 1.2], [70, -122, 1.3], [210, -130, 1.6]]; G.updaters.push((dt) => { if ((t -= dt) > 0) return; t = 0.55; for (const [x, z, b] of L) skyPuff(v3(x + rand(-1.5, 1.5), G.groundAt(x, z) + rand(1, 3), z + rand(-1.5, 1.5)), { v: v3(rand(0.6, 1.4), rand(2.4, 3.8), rand(-0.4, 0.2)), life: rand(17, 24), s0: 3 * b, s1: 17 * b, c: [0.09, 0.085, 0.08], a: 0.42 }); }); for (const [x, z, b] of L) addEmitter(v3(x, G.groundAt(x, z) + 0.8, z), 'fire', b * 1.3, 12); }
  for (const [x, z, s] of [[-34, 38, 0.7], [16, 40, 0.6], [51, -30, 0.7], [95, 47, 0.8]]) { addEmitter(v3(x, G.groundAt(x, z) + 0.3, z), 'fire', s, 12); addEmitter(v3(x, G.groundAt(x, z) + 1, z), 'smoke', s, 2.5); }
  /* what a winter's front leaves lying: stones and clods, boards, boxes, helmets, dead grass; nothing in it is big enough to stop on */
  for (let i = 0; i < 230; i++) { const x = rand(-66, 104), z = rand(-35, 46), y = G.groundAt(x, z), s = rand(0.1, 0.34), k = i % 6; if (k < 3) addMesh(boxGeo(s * 1.5, s, s * 1.2, 1), k ? tdMud() : MT.concreteD(), x, y + s * 0.2, z, { rot: [rand(-0.5, 0.5), rand(0, 3), rand(-0.5, 0.5)], cast: false }); else if (k === 3) addMesh(boxGeo(rand(0.8, 2), 0.05, 0.16, 1), MT.wood(), x, y + 0.05, z, { rot: [rand(-0.06, 0.06), rand(0, 3), rand(-0.08, 0.08)], cast: false }); }
  G.tdMast = tdMast(104, 10); if (G.phaseI > 0) G.tdMast.fall(true);
}
/* what comes over our heads: a rocket's streak and the burst; ours by default. near: how close to us a burst may come */
function tdShell(x, z, o = {}) { const y = G.groundAt(x, z), p = v3(x, y + 0.3, z); if (o.streak) tracer(p.clone().add(v3(-150, 95, 40)), p, [1, 0.62, 0.3], 330); S_later(o.streak ? 0.5 : 0, () => { explode(p, { noPlayer: true, noAlly: !o.foe, size: o.size ?? rand(1.7, 2.9), radius: 6, dmg: o.dmg ?? 160, vdmg: 0 });
  { const big = o.foe ? 0.7 : 1; for (let i = 0; i < 16; i++) { const a = rand(0, TAU), h = rand(0.4, 3.2); particle({ x, y: y + 0.4, z, vx: Math.cos(a) * h * big, vy: rand(9, 22) * big, vz: Math.sin(a) * h * big, life: rand(1.1, 2.1), size: rand(0.5, 1.1), size1: rand(1.6, 3), alpha: 0.75, color: pick([[0.13, 0.11, 0.09], [0.2, 0.17, 0.14], [0.09, 0.08, 0.07]]), drag: 0.7, grav: 13 }); } } /* the earth goes up in a column */
  for (let i = 0; i < 2; i++) skyPuff(v3(x + rand(-2, 2), y + 1.5, z + rand(-2, 2)), { v: v3(rand(-0.3, 0.9), rand(0.8, 2.2), rand(-0.3, 0.3)), life: rand(9, 16), s0: 2.4, s1: rand(9, 14), c: i ? [0.2, 0.18, 0.16] : [0.42, 0.38, 0.33], a: 0.42 }); }); }
const S_later = (t, f) => (t > 0 ? setGameTimeout(f, t) : f());
const tdM = { end: false }; /* the music is over (we are inside) */
async function tdCharge(S) {
  tdM.end = false;
  const Q = ['park', 'han', 'lee'], go = { on: false }, X = () => P.pos.x; for (const k of [...Q, 'cole', 'reyes']) { const a = S.sq[k]; a.follow = null; a.hold = true; a.wantCrouch = true; a.home = a.pos.clone(); a.noShoot = true; a.yaw = -Math.PI / 2; a.m.root.rotation.y = a.yaw; }
  S.obj('포격이 걷힐 때까지 엎드려 대기');
  /* the others: a section of ours by the water, the Marines on the far right */
  const line = (z, n, team, style, sp) => S.bgTroops({ team, style, n, at: [-59.5, z], spread: sp, crouch: true, yaw: -Math.PI / 2, delay: [0, 1.6], handoff: 0, path: [[-59.5, z, { wait: 24.6, crouch: true }], [-10, z, { run: true }], [30, z, { run: true, wait: 13, crouch: true, fire: [46, 1.3, z + 4] }], [66, z, { run: true, wait: 13, crouch: true, fire: [84, 1.3, z + 3] }], [92, z, { run: true, wait: 1e9, crouch: true, fire: [118, 3, -9], end: 'hold' }]] });
  const rok = line(-24, 13, 'ally', 'rok', 1.35), mar = line(38, 13, 'ally', 'usmc', 1.35); void rok; void mar;
  const mates = []; for (let i = 0; i < 3; i++) { const a = ally(-57.3, 9.5 + i * 2.2 + 11, { style: 'usmc', hp: 160 }); a.hold = true; a.wantCrouch = true; a.noShoot = true; mates.push(a); }
  const arm = S.armorPush([{ type: 'tank', x: -74, z: 16, yaw: -Math.PI / 2, speed: 5.2, path: [[89, 16]] }, { type: 'tank', x: -80, z: 28, yaw: -Math.PI / 2, speed: 5.0, path: [[87, 28]] }, { type: 'k21', x: -76, z: -13, yaw: -Math.PI / 2, speed: 5.2, path: [[88, -13]] }], { dir: 1, axis: 'x', lead: 12 }); G.armorHold = true; G.tdArm = arm; for (const v of arm) v.o.noDetour = true;
  /* their two lines; the men lie low under the fire and come up when it lifts */
  const E1 = [[44.9, -8], [44.9, -5.4], [44.9, -2.6], [44.9, 0.4], [50, 10], [50, 11.4], [44.9, 21], [44.9, 23.4], [44.9, -18.6], [44.9, 33]], E2 = [[81.9, -8.4], [81.9, -5], [81.9, -2], [81.9, 0.6], [86.9, 9.3], [86.9, 10.8], [81.9, 21.6], [81.9, -18.8], [81.9, 33.2]];
  const men = (L, tag, x0) => L.map(([x, z], i) => enemy(x, z, { tag, kind: i % 4 === 1 ? 'heavy' : 'rifle', view: 95, hold: true, yaw: Math.PI / 2, acc: 0.8, y: undefined }));
  men(E1, 'f1'); const bmp = new Vehicle('bmp', 62, 22, { yaw: Math.PI / 2, hp: 260, reload: 5 }); bmp.o.noDetour = true;
  /* the barrage: rockets and shells on both lines and the ground between, thick, then walking back */
  let sh = 0, T0 = G.time; const bar = S.every(0.08, () => { const t = G.time - T0; if (t > 34.4) return true; if ((sh -= 0.08) > 0) return; sh = t < 2 ? 0.45 : rand(0.1, 0.27); /* it starts almost on top of us and walks away: the open ground first, then the first line, then the second */ const u = clamp(t / 32, 0, 1), xm = lerp(-14, 88, u * u); let x, z; do { x = Math.min(104, xm + rand(-17, 26)); z = rand(-32, 44); } while (z < -4 && z > -34 && x > 98 || Math.hypot(x - 62, z - 22) < 9 || Math.hypot(x - 104, z - 10) < 7); tdShell(x, z, { streak: Math.random() < 0.45, dmg: 0, size: rand(2, 3.3) }); G.shake = Math.max(G.shake, 0.2 + 0.3 * clamp(1 - (x + 60) / 90, 0, 1)); }); void bar;
  /* and now and then a whole battery lands together, in a wall across our front */
  for (const [t, x] of [[4.2, -20], [8.4, -8], [12.6, 12], [16.4, 34], [20.2, 60]]) S.later(t, () => { for (let i = 0; i < 7; i++) { const z = -28 + i * 11 + rand(-3, 3), px = x + rand(-4, 4); if (Math.hypot(px - 62, z - 22) > 9) S_later(i * 0.09 + rand(0, 0.07), () => tdShell(px, z, { dmg: 0, size: rand(2.4, 3.6) })); } });
  /* the user's track (2026-12-26), laid on the scene: its quiet start under the talk in the dirt, the great blow at 44.9 s on the word to charge, the last climb as the mast falls,
     and nothing at all once we are through the door */
  const M = 'm11-charge.mp3', goM = musicCue(M, 44.8), topM = musicCue(M, 158.1); /* nothing while they lie waiting: it starts as they go (user, 2026-12-26) */
  const at = (t) => S.until(() => G.time - T0 >= t); S.sq.lee.faceYaw = -Math.PI / 2;
  await at(2.2); await S.say('리선우 병장', '강이 녹았습네다. 석 달 전엔 저 위를 걸어서 넘어왔는데 말입네다.', { dur: 3 });
  await S.say('한지운 하사', '석 달 전 그 강이다, 한준아. 이번엔 끝내러 왔다.', { dur: 2.8 });
  await S.say('리선우 병장', '강만 건너면 회령입네다. …우리 집입네다.', { dur: 2.6 });
  await S.banter([['한지운 하사', '끝나면 뭐 할 거냐.'], ['리선우 병장', '땅굴 메울 겁네다.'], ['한지운 하사', '…몇 개 남았는데.'], ['리선우 병장', '…열한 개 빼고 다입네다.', { gap: 1.1 }]]);
  await S.radio('에단 콜 하사', '콜이다. 동해에서 여기까지 왔다. 이번엔 같이 간다, 한 하사.', { dur: 2.8 });
  await S.radio('한지운 하사', '강변 건물이 적 지휘본부입니다. 볼코프 신호, 거기서 잡힙니다.', { dur: 3 });
  await at(29.4); await S.say('박도현 중위', '포격 걷히면 바로 뛴다. 콜 하사 팀은 우측, 우린 전차 왼쪽. 연기 속에서 멈추지 마라!', { dur: 3.4 });
  await at(33); S.sayBg('포병대', '마지막 탄착이다. 이제 여러분 차례다. 행운을 빈다.', { dur: 2.4, radio: true });
  /* smoke across the open ground, thick where they would be looking from */
  for (let i = 0; i < 34; i++) S.later(rand(0, 5), () => skyPuff(v3(rand(4, 40), rand(0.5, 2.5), rand(-30, 42)), { v: v3(rand(-1.2, -0.2), rand(0.1, 0.5), rand(-0.4, 0.4)), life: rand(16, 27), s0: 5, s1: rand(13, 19), c: [0.66, 0.65, 0.63], a: 0.4 }));
  await at(24.2); G.armorHold = false; for (const a of [...Q.map((k) => S.sq[k]), S.sq.cole, S.sq.reyes, ...mates]) { a.noShoot = false; a.hold = false; a.wantCrouch = false; }
  S.sayBg('박도현 중위', '지금이다! 3분대, 돌격!', { dur: 2.2, act: 'beckon' }); goM(0.75); duckSfx(0.7, 1.5); S.later(14, () => duckSfx(1, 5)); G.musicMin = 0.6; go.on = true;
  allyTeam(S, 0, -56, 11, [[-14, 11, { w: 5, hold: 0.2 }], [29, 11, { w: 6, hold: 5 }], [56, 11, { w: 5, hold: 1 }], [70, 11, { w: 6, hold: 5 }], [91, 5, { w: 5, hold: 3 }]], { men: [S.sq.cole, S.sq.reyes, ...mates], fast: true, lead: 30 });
  /* theirs answer: mortars walk across the open ground round us, never onto us */
  let mt = 1.6; S.every(0.1, () => { if (G.phaseI !== 0 || X() > 88) return true; if ((mt -= 0.1) > 0) return; mt = X() < 26 ? rand(0.5, 1.2) : rand(2.2, 4.2); const z = P.pos.z + pick([-1, 1]) * rand(8, 21), x = X() + rand(4, 34); if (Math.abs(z - 16) < 5 || Math.abs(z - 28) < 5 || Math.abs(z + 13) < 5 || x > 92) return; SFX.incoming && Math.random() < 0.3 && SFX.incoming(v3(x, 0, z)); tdShell(x, z, { size: rand(0.9, 1.4), dmg: 0, foe: true }); });
  S.until(() => X() > -30).then(() => S.sayBg('박도현 중위', '멈추지 마! 계속 뛰어!', { dur: 1.8 })); S.until(() => X() > 2).then(() => S.sayBg('한지운 하사', '연기 속이다! 앞사람 등만 봐!', { dur: 2 }));
  const pull = (tag, x) => { for (const a of aliveEnemies(tag)) { a.hold = false; S.route(a, [[x + rand(-2, 2), clamp(a.pos.z, -19, 1), { run: true }]], { force: true }); } }; /* the ones left fall back on the next line */
  S.until(() => X() > 20 || S.sq.park.pos.x > 28).then(() => { men(E2, 'f2'); });
  S.until(() => X() > 62 || S.sq.park.pos.x > 70).then(() => S.later(3, () => { G.tdMast.fall(); if (G.phaseI === 0 && !tdM.end) topM(0.85, 0.15); S.sayBg('한지운 하사', '통신탑 넘어간다! 놈들 이제 귀먹었어!', { dur: 2.6 }); }));
  S.until(() => arm.some((v) => v.pos.x > 85)).then(() => S.radio('전차장', '용치에 막혔다. 여기서 엄호한다. 보병, 건물을 부탁한다.', { dur: 2.8 }));
  await S.lead('park', [
    [-40, 4, { run: true }], [-8, 3, { run: true }], [14, 4, { run: true }], [33, 5, { run: true, fight: 'f1', leave: 3, fightMax: 13, crouch: true, say: ['박도현 중위', '1선이다! 둑 위로 사격!'], bg: true, fn: () => pull('f1', 78) }],
    [47, 5, { run: true }], [58, 3, { run: true }], [71, 4, { run: true, crouch: true, fight: 'f2', leave: 3, fightMax: 13, say: ['박도현 중위', '2선! 여기만 넘으면 본부다!'], bg: true, fn: () => { pull('f1', 104); pull('f2', 104); } }],
    [84, 3, { run: true }], [91, -8, { run: true }], [99.5, -14.5, { crouch: true }],
  ], { follow: ['han', 'lee'], label: '박도현 중위를 따라 강변 지휘본부로 돌격', call: '서한준! 멈추지 마라!', waitDist: 26 });
  for (const t of ['f1', 'f2']) for (const a of aliveEnemies(t)) if (a.pos.distanceTo(P.pos) > 14 || !hasLOS(P.eyePos, a.eye(v3()))) a.die(); G.musicMin = 0; tdM.end = true; duckSfx(1, 1); stopMusic(0.3);
}
