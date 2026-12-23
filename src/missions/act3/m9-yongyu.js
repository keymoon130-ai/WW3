/* ========== MISSION 9 「작전명 쌍룡-인천」: 용유도 해변 상륙 → 인천공항 남쪽 도로 → 영종국제도시 → 청라하늘대교 → 청라 ==========
   About ten minutes: something big every minute or so, the vehicles never stand still for long, long distances skipped on a card. */

/* a gun firing from a ship and its round arcing across the sky to the target, smoke drawn behind it (the trail is the projectile's own) */
/* men told to hold a spot are not statues: once we are within reach each one is in the fight, shifts along his bit of cover, drops
   and comes up again, and keeps his eyes and gun on us. Roof men stay inside their roof (a.box), pillbox men in their slot */
function ygHoldAlive() {
  if (G.ygHold === G.token) return; G.ygHold = G.token; let acc = 0, tok = G.token;
  G.updaters.push((dt) => { if (G.token !== tok || G.mode === 'menu') return true; if ((acc += dt) < 0.7) return; acc = 0;
    for (const a of G.actors) { if (a.team !== 'enemy' || !a.alive || !a.hold || a.puppet) continue; const d = a.pos.distanceTo(P.pos); if (d > 240) continue;
      if (!a.home0) a.home0 = a.pos.clone(); if (a.state !== 'combat') { a.state = 'combat'; a.knownPos = P.pos.clone(); a.repath = rand(1, 4); } if (d < 200) a.knownPos = P.pos.clone();
      const r = a.slot ? 0.5 : a.box ? 1.6 : 2.6;
      if (Math.random() < 0.28) { const g = a.home0.clone().add(v3(rand(-r, r), 0, rand(-r * 0.6, r * 0.6))); if (a.box) { g.x = clamp(g.x, a.box[0], a.box[1]); g.z = clamp(g.z, a.box[2], a.box[3]); } a.goal = g; }
      if (Math.random() < (a.sees ? 0.22 : 0.4)) a.wantCrouch = !a.wantCrouch; } });
}
function ygShipShot(from, target, T = 6) {
  for (let i = 0; i < 4; i++) particle({ add: true, x: from.x, y: from.y, z: from.z, vx: rand(-3, 3), vy: rand(0, 2), vz: rand(-3, 3), life: 0.3, size: rand(6, 12), color: [1, 0.72, 0.4] });
  for (let i = 0; i < 6; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-2, 2), vy: rand(0.5, 2), vz: rand(-2, 2), life: 3, size: 2, size1: 7, alpha: 0.35, color: [0.75, 0.75, 0.72] });
  flashLight(from, 0xffa050, 60, 160, 0.2); SFX.shot('cannon', from);
  const g = 4, vel = v3((target.x - from.x) / T, (target.y - from.y + 0.5 * g * T * T) / T, (target.z - from.z) / T);
  return new Proj('naval', from.clone(), vel, { target, life: T + 3, noPlayer: true, noAlly: true }); // our own ships' fire never lands on us
}
/* where the fleet's shells land: the dune line while the boats run in; once we are ashore, only well inland, ahead of us and off the road */
function ygShipAim(z0, z1, xr) { if (!G.ygShipIn) return v3(rand(-xr, xr), YG.land + 2, rand(z0, z1)); const z = rand(-700, -600); let x = rand(-220, 220); if (Math.abs(x - ygCx(z)) < 70) x = ygCx(z) + Math.sign(x - ygCx(z) || 1) * rand(70, 160); return v3(x, G.groundAt(x, z) + 1, z); }
/* a beach-front pension that the attack helicopters bring down: kept whole until then, it lurches, sags and drops in a cloud of dust */
function ygFallingPension(x, z) {
  const grp = new THREE.Group(); grp.position.set(x, G.groundAt(x, z), z); G.world.add(grp); const w = 14, d = 11, h = 9.3;
  const wallM = mat('ygpwall', { color: 0xd8cfbf, rough: 0.9 }), roofM = mat('ygproof', { color: 0x3d6e8c, rough: 0.7 });
  const add = (geo, m, px, py, pz) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); me.castShadow = true; grp.add(me); return me; };
  const wg = facadeBays(boxGeo(w, h, d, 3), w, d, 3, 7); { const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) { const f = i >> 2; if (f !== 2 && f !== 3) uv.setY(i, i % 4 < 2 ? 3 : 0); } } add(wg, gsWallMat('cream'), 0, h / 2, 0); /* the same windowed walls as the restaurants */ add(boxGeo(w + 0.8, 0.5, d + 0.8), roofM, 0, h + 0.25, 0);
  for (let f = 1; f < 3; f++) add(boxGeo(w + 0.14, 0.17, d + 0.14), wallM, 0, f * 3.1, 0); for (let f = 0; f < 3; f++) for (let k = -2; k <= 2; k++) add(boxGeo(1.5, 0.08, 0.17), wallM, k * w / 5, 1.05 + f * 3.1, d / 2 + 0.085);
  const col = addCollider(x - w / 2, grp.position.y, z - d / 2, x + w / 2, grp.position.y + h, z + d / 2);
  signBoard(x, grp.position.y + 2.4, z + d / 2 + 0.1, '노을펜션', { w: 6, bg: '#1e5aa0', size: 60 });
  return { grp, col, fall: () => { const y0 = grp.position.y; G.shake += 0.8; SFX.explosion(grp.position.clone().add(v3(0, 4, 0)), 1.6);
    for (let i = 0; i < 60; i++) particle({ x: x + rand(-8, 8), y: y0 + rand(0, 8), z: z + rand(-7, 7), vx: rand(-4, 4), vy: rand(1, 6), vz: rand(-4, 4), life: rand(2, 4), size: rand(1.5, 3), size1: rand(6, 10), alpha: 0.6, color: [0.62, 0.58, 0.52], drag: 1.4 });
    let t = 0; G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / 2.2), e = k * k; grp.position.y = y0 - e * (h * 0.7); grp.rotation.z = e * 0.22; grp.rotation.x = e * 0.12; if (k >= 1) { col.max.y = y0 + h * 0.35; colliderMoved(col); for (let i = 0; i < 5; i++) rubble(x + rand(-6, 6), z + rand(-5, 5), rand(1, 1.6)); addEmitter(v3(x, y0 + 3, z), 'smoke', 3, 2.4); addEmitter(v3(x, y0 + 1, z), 'fire', 1.6, 14); return true; } }); } };
}
/* a barricade across the road the column cannot pass until it is blown away: kept off the static mesh so it can go */
function ygBarricade(z, o = {}) {
  const items = [], cols = [], ox = o.ox ?? 0, y = G.groundAt(ox, z);
  const add = (geo, m, px, py, pz, ry = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(px + ox, py, pz); me.rotation.y = ry; me.castShadow = true; G.world.add(me); items.push(me); return me; };
  for (let x = -13; x <= 13; x += 2.6) { if (Math.abs(x) < 0.6) continue; add(boxGeo(2.4, 0.9, 0.6, 2), MT.concrete(), x, y + 0.45, z); }
  for (const [x, r] of [[-8, 0.5], [7, -0.3]]) add(boxGeo(2.6, 3.2, 11, 2), MT.burnt(), x, y + 1.6, z - 4, r); // two burnt-out buses slewed across
  for (const [x, r] of [[-3, 0.8], [3.5, -0.6]]) add(boxGeo(1.8, 1.4, 4.3), MT.burnt(), x, y + 0.7, z - 1.5, r);
  cols.push(addCollider(ox - 14, y, z - 10, ox + 14, y + 3.2, z + 0.4));
  if (o.fire) addEmitter(v3(ox, y + 1.5, z - 3), 'fire', 2, 16);
  return { z, items, cols, alive: true, blow() { if (!this.alive) return; this.alive = false; for (const c of cols) { removeCollider(c); } for (const m of items) G.world.remove(m);
    for (const x of [-16.5, 16.5]) for (let k = 0; k < 3; k++) rubble(ox + x + rand(-0.8, 0.8), z - 2 - k * 3, rand(0.8, 1.2)); /* heaped on the verges, the lanes clear */ addEmitter(v3(ox, y + 2, z - 3), 'smoke', 4, 2.4); } };
}
/* the airlift: an Il-76 that has been sitting on the runway threshold all along, engines turning, beacon flashing. When we reach the
   airport road it starts its roll; gear down all the way. A pair of our KF-21s come in low off the sea and the leader's missile — its
   trail drawn across the sky — goes into the port outer engine. The engine burns and trails black; the dead wing drops, the aircraft
   slews left off the runway, sinks, and flies into the 공항신도시 tower block: a fireball, the floors above the impact lean over
   and slump, the block burns under its own column of smoke */
function ygTransportPark() {
  const m = makeTransportMesh().root; const p = v3(YG.rx + 10, YG.land + 3.2, -640); m.position.copy(p); m.rotation.order = 'YXZ'; G.world.add(m);
  // landing gear: four-wheel main bogies under each fairing, the twin nose wheel under the glazed chin
  { const tyre = mat('il76tyre', { color: 0x1a1a1a, rough: 0.9 }), strut = mat('il76strut', { color: 0x8a8e90, rough: 0.4, metal: 0.6 }), wg = new THREE.CylinderGeometry(0.62, 0.62, 0.45, 14);
    const wheel = (x, z) => { const w = new THREE.Mesh(wg, tyre); w.rotation.z = Math.PI / 2; w.position.set(x, -2.58, z); m.add(w); };
    for (const s of [-1, 1]) { for (const z of [-2.4, -0.6, 1.2, 3.0]) { wheel(s * 2.55, z); wheel(s * 3.25, z); } const leg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 6), strut); leg.position.set(s * 2.9, -2.15, 0.3); m.add(leg); }
    for (const x of [-0.35, 0.35]) wheel(x, -18.2); const nl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 0.2), strut); nl.position.set(0, -1.9, -18.2); m.add(nl); }
  // the red anti-collision beacons, top and belly
  const bm = new THREE.MeshBasicMaterial({ color: 0xff2a1a }); const bcn = []; for (const y of [3.4, -2.9]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), bm); b.position.set(0, y, 2); m.add(b); bcn.push(b); }
  const st = { m, p, go: false, snd: makeLoop('engine'), bcn }; st.snd.set(0.3, 0, 18); const tok = G.token;
  G.updaters.push(() => { if (G.token !== tok) { st.snd.stop(); return true; } if (st.go) return true; const on = (G.time % 1.2) < 0.12; for (const b of bcn) b.visible = on; st.snd.at(p, 120, 1.2, 18 + Math.sin(G.time * 0.7) * 0.5); });
  return st;
}
function ygTransportRun(S) {
  const st = G.ygIl && G.ygIl.m.parent ? G.ygIl : ygTransportPark(); st.go = true; G.ygIl = st;
  const m = st.m, p = st.p, snd = st.snd, T = G.ygTower; snd.set(0.5, 0, 26);
  const engL = v3(-15.7, 1.0, -3.8); // port outer engine, in the plane's own frame
  let v = 4, t = 0, hit = 0, pr = null, launched = false, done = false, yawV = 0;
  // the fighters: in from the sea on the right, low over the runway, out past it
  const jets = [0, 1].map((k) => { const j = makeJetMesh(); j.root.scale.setScalar(1.05); j.root.visible = false; G.world.add(j.root); return { j, a: v3(YG.rx + 820 + k * 40, 70 + k * 8, -560 + k * 60), b: v3(YG.rx - 900 + k * 40, 150, -1700 + k * 60) }; });
  let jt = -1; const JS = 230;
  const fire = () => { const e = m.localToWorld(engL.clone()); for (let k = 0; k < 3; k++) particle({ add: true, x: e.x + rand(-1, 1), y: e.y + rand(-0.5, 0.5), z: e.z + rand(-1, 1), vy: rand(0.5, 2), life: rand(0.25, 0.55), size: rand(3, 5), size1: 1, alpha: 1, color: [1, 0.7, 0.3], color1: [0.9, 0.2, 0.02] });
    particle({ x: e.x, y: e.y, z: e.z, vx: rand(-0.5, 0.5), vy: rand(0.5, 1.5), vz: rand(-0.5, 0.5), life: rand(8, 12), size: 3, size1: 13, alpha: 0.8, color: [0.08, 0.07, 0.06], color1: [0.22, 0.21, 0.2], drag: 0.5 });
    if (Math.random() < 0.05) { const d = new THREE.Mesh(new THREE.BoxGeometry(rand(0.4, 1.4), 0.1, rand(0.4, 1.2)), MT.burnt()); d.position.copy(e); G.world.add(d); const dv = v3(rand(-4, 4), rand(-2, 3), rand(-2, 6)); let a = 0; G.updaters.push((d2) => { a += d2; dv.y -= 9.8 * d2; d.position.addScaledVector(dv, d2); d.rotation.x += d2 * 5; if (d.position.y < YG.land || a > 8) { G.world.remove(d); return true; } }); } };
  const impact = (at) => { done = true; G.world.remove(m); snd.stop(); for (const q of jets) G.world.remove(q.j.root);
    // the fireball: a ripple of blasts through the floors, an orange ball rolling up into black, the whole block lit
    for (let k = 0; k < 5; k++) S.later(k * 0.22, () => { const q = at.clone().add(v3(rand(-8, 8), rand(-6, 6), rand(-6, 6))); explode(q, { noPlayer: true, size: k ? 5 : 9, dmg: 0, vdmg: 0 }); SFX.explosion(q, k ? 2.5 : 4); });
    flashLight(at, 0xff9a40, 400, 900, 0.9); G.shake += 0.35;
    for (let i = 0; i < 70; i++) { const a = rand(0, TAU), up = rand(-0.3, 1); particle({ add: i < 30, x: at.x + rand(-6, 6), y: at.y + rand(-6, 6), z: at.z + rand(-6, 6), vx: Math.cos(a) * rand(6, 22) + 8, vy: up * rand(6, 18), vz: Math.sin(a) * rand(6, 22), life: rand(1.5, 4), size: rand(10, 24), size1: rand(30, 55), alpha: 0.9, color: i < 30 ? [1, 0.6, 0.2] : [0.12, 0.1, 0.09], color1: [0.15, 0.13, 0.12], drag: 1.3, grav: -1 }); }
    // wreckage and concrete thrown out of the far side and down the face
    for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(boxGeo(rand(0.6, 3), rand(0.3, 1.5), rand(0.6, 3)), i % 2 ? MT.burnt() : MT.concrete()); d.position.copy(at); G.world.add(d); const dv = v3(rand(-22, 4), rand(-2, 14), rand(-12, 12)); let a = 0;
      G.updaters.push((d2) => { a += d2; dv.y -= 9.8 * d2; d.position.addScaledVector(dv, d2); d.rotation.x += d2 * 3; d.rotation.z += d2 * 2; if (d.position.y < YG.land + 0.3) { d.position.y = YG.land + 0.3; if (Math.random() < 0.3) addEmitter(d.position.clone(), 'fire', 0.8, 12, 30); return true; } if (a > 12) return true; }); }
    // the floors above the impact: they lurch, lean away from the blow and slump onto the floors below
    if (T) { const u = T.up, y0 = u.position.y; let a = 0; S.later(0.6, () => G.updaters.push((d2) => { a += d2; const k = Math.min(1, a / 5), e = k * k * (3 - 2 * k); u.rotation.z = e * 0.32; u.rotation.x = e * -0.08; u.position.y = y0 - e * 9; u.position.x = T.x - e * 4;
        if (Math.random() < 0.5) particle({ x: T.x + rand(-T.w / 2, T.w / 2), y: y0 + rand(-2, 2), z: T.z + rand(-T.d / 2, T.d / 2), vx: rand(-3, 3), vy: rand(0, 3), vz: rand(-3, 3), life: rand(3, 6), size: 4, size1: 14, alpha: 0.6, color: [0.55, 0.52, 0.48], drag: 1 }); if (k >= 1) return true; }));
      ygSmoke(T.x + 4, T.hitY, T.z, { w: 30, h: 480, flames: 10, speed: 10 }); ygSmoke(T.x, YG.land + 2, T.z + 10, { w: 22, h: 300, flames: 6 }); }
    S.later(1.6, () => S.radio('보라매 1', '스플래시 원. 적 수송기 격추 확인.', { dur: 2.6 }));
    S.later(3.2, () => S.sayBg('한지운 하사', '…아파트에 그대로 처박혔다.', { dur: 2.4 }));
    S.later(6, () => S.sayBg('박도현 중위', '앞만 봐! 멈추지 않는다!', { dur: 2.2 })); };
  G.updaters.push((dt) => { if (G.mode !== 'play' || done) { if (!done) snd.stop(); for (const q of jets) if (!done) G.world.remove(q.j.root); return true; } t += dt;
    if (!hit) { v = Math.min(64, v + dt * (v < 10 ? 2.2 : 4.0)); p.z -= v * dt; if (p.z < -800) { p.y = Math.min(YG.land + 58, p.y + Math.max(0, v - 40) * 1.25 * dt); m.rotation.x = Math.min(0.17, m.rotation.x + dt * 0.08); } } // airborne well before the missile: it then sinks into the block, never climbs to it
    else { // hit: the port wing drops, the aircraft yaws into the dead engine and slides left, sinking towards the tower block
      fire(); const tp = T ? v3(T.x + T.w / 2 + 1, T.hitY, T.z) : v3(p.x - 200, YG.land + 2, p.z - 300);
      v = Math.max(46, v - dt * 2.5); const want = Math.atan2(-(tp.x - p.x), -(tp.z - p.z)); yawV = clamp(angDiff(m.rotation.y, want) * 0.9, -0.38, 0.38); m.rotation.y += yawV * dt;
      p.x -= Math.sin(m.rotation.y) * v * dt; p.z -= Math.cos(m.rotation.y) * v * dt; const dist = Math.hypot(tp.x - p.x, tp.z - p.z); p.y += (tp.y - p.y) * Math.min(1, dt * v / Math.max(dist, 1));
      m.rotation.z = Math.min(0.7, m.rotation.z + dt * 0.22) + Math.sin(t * 2.7) * 0.03; m.rotation.x += (-0.05 - m.rotation.x) * Math.min(1, dt * 0.8);
      if (dist < 7 || p.x < tp.x || t - hit > 16) { m.position.copy(p); impact(dist < 30 ? tp : p.clone()); return true; } }
    m.position.copy(p); snd.at(p, 120, 1.4, 26 + v * 0.4);
    // the fighters' run: they start when the transport is rolling fast; the leader fires as it lifts
    if (jt < 0 && p.z < -720) { jt = 0; jets.forEach((q) => { q.j.root.visible = true; q.voice = jetVoice(); }); }
    if (jt >= 0) { jt += dt; for (const q of jets) { const L = q.a.distanceTo(q.b), k = Math.min(1, jt * JS / L); q.j.root.position.lerpVectors(q.a, q.b, k); q.j.root.lookAt(q.b); q.j.root.rotateY(Math.PI); if (q.voice) q.voice.update(q.j.root.position, dt); if (k >= 1 && q.voice) { q.voice.stop(); q.voice = null; } } }
    if (!launched && jt > 0.8 && p.y > YG.land + 38) { launched = true; /* hit high, so it can only come down into the block */ const lead = jets[0].j.root, from = lead.localToWorld(v3(1.6, -0.6, -1));
      const aim = () => m.localToWorld(engL.clone());
      pr = new Proj('missile', from, aim().sub(from).normalize().multiplyScalar(160), { team: 'ally', guide: aim, turn: 7, accel: 380, vmax: 620, prox: true, life: 8 });
      S.radio('보라매 1', '보라매 1, 표적 포착. 폭스 쓰리!', { dur: 2.4 }); }
    if (launched && !hit && pr && (!pr.alive || pr.pos.distanceTo(m.localToWorld(engL.clone())) < 8 || p.z < -1180)) { if (pr.alive) pr.kill(); hit = t;
      const e = m.localToWorld(engL.clone()); explode(e, { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0 }); SFX.explosion(e, 2); S.later(0.8, () => S.sayBg('윤하린 중사', '맞았습니다! 수송기 엔진에 불!', { dur: 2.2 })); } });
}
/* the fleet comes in through the strait from the west of 영종도, under the broken 영종대교: 세종대왕 with two frigates and four fast
   patrol boats. The big ships come up and heave to right beside 청라하늘대교, broadside to the 청라 shore, and shell the enemy
   positions there — the gun flashes, the rounds arcing over the bridge, VLS missiles going up off the deck; the patrol boats race
   round them strafing the waterfront */
function ygFleet(S, mine) {
  const ships = [], hand = [];
  /* the big ships each follow a gentle curve (a quadratic Bezier) from the west of the strait, through the gap in 영종대교, bending in towards
     the 청라 shore; how far along it they are is tied to how far the column has got, eased so they slow and settle as we come off the bridge */
  const prog = (dl = 0) => (G.yjDownT ? clamp((G.time - G.yjDownT - 3 - dl) / 90, 0, 1) : 0); // they hold west of 영종대교 until it is down, then come through the gap one after another
  const bez = (c, u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; return v3(a * c[0][0] + b * c[1][0] + d * c[2][0], 0, a * c[0][1] + b * c[1][1] + d * c[2][1]); };
  const add = (obj, curve, sp, kind, sc = 1) => { obj.scale.setScalar(sc); obj.position.copy(curve ? bez(curve, 0) : v3()); obj.rotation.order = 'YXZ'; obj.rotation.y = -Math.PI / 2; G.world.add(obj); const s = { obj, curve, sp, v: 0, kind, ph: rand(0, 9), wp: 0, sc, e: 0, dl: 0 }; ships.push(s); return s; };
  const sj = makeSejong('991', { speed: 9 }); add(sj, [[-1520, -2800], [-800, -2810], [-250, -2985]], 16, 'dd', 1.5); // half again the size of life: this is the moment
  const ffs = [[[-1900, -2720], [-1150, -2760], [-700, -2640]], [[-2050, -2900], [-1200, -2905], [-820, -3200]]].map((c, i) => { const f = add(makeDaegu(['818', '821'][i], { speed: 8 }), c, 15, 'ff', 1.2); f.dl = 14 + i * 13; return f; }); /* the frigates follow her in, well spread (400-600 m between ships), not huddled round the bridge */
  const loop = [v3(-150, 0, -2470), v3(-150, 0, -2930), v3(-640, 0, -2930), v3(-640, 0, -2470)];
  const x0 = 700 - Math.max(0, YG.br0 + 330 - mine.pos.z) * 2.1; const pkgs = [0, 1, 2, 3].map((i) => { const s = add(makePKMR(i % 2 ? '212' : '211', { speed: 18, rockets: -0.9, lift: 0.35 }), null, 20, 'pkg'); s.obj.position.set(x0 + i * rand(30, 45), 0, -2330 - i * 30 + rand(-8, 8)); s.obj.rotation.y = Math.PI / 2; s.wp = i; s.sp = rand(19, 21); return s; }); /* already under way from the east, at a steady patrol-boat lick, timed to be off our left as we come onto the bridge */
  // the 청라 waterfront positions the guns are laid on: sandbagged gun pits with men in them, along the shore beside the road
  const tgts = []; for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1, x = s * rand(70, 250), z = rand(-3285, -3264), y = G.groundAt(x, z);
    sandbags(x, z + 2.5, 5, 0); addBox(x, y, z, 2.4, 0.9, 2.4, MT.dark(), { collide: false }); addMesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 6), MT.dark(), x, y + 1.6, z - 1.2, { rot: [-0.9, 0, 0] });
    ygHoldAlive(); for (let j = 0; j < 3; j++) enemy(x + rand(-2.5, 2.5), z - rand(0, 2.5), { tag: 'cs', hold: true, view: 220, crouch: true, kind: j ? 'rifle' : 'heavy' });
    tgts.push({ p: v3(x, y + 1, z), hits: 0 }); }
  const shoot = (from, T) => { const t = pick(tgts.filter((q) => q.hits < 3)) || pick(tgts); const aim = t.p.clone().add(v3(rand(-6, 6), 0, rand(-6, 6))); const tt = clamp(from.distanceTo(aim) / 160, 2.5, 6); ygShipShot(from, aim, tt);
    S.later(tt, () => { t.hits++; if (t.hits === 2) { addEmitter(t.p.clone().add(v3(0, 1, 0)), 'fire', 1.6, 16); addEmitter(t.p.clone().add(v3(0, 3, 0)), 'smoke', 3, 2.2); } }); };
  let t = 0, firing = false, told = false;
  G.updaters.push((dt) => { if (G.mode !== 'play') return true; t += dt; const cam = camera.position;
    for (const s of ships) { const o = s.obj, p = o.position;
      if (s.kind === 'pkg') { /* steady west, once the column is on its way to the bridge: under it, along our left towards 영종대교, and easing off short of it */ const go = mine.pos.z < YG.br0 + 330 && p.x > -1080 - s.wp * 45; s.v = s.v ?? 0; s.v = go ? (s.v < 1 ? s.sp : s.v) : lerp(s.v, 0, Math.min(1, dt * 0.3)); p.x -= s.v * dt; o.rotation.y = Math.PI / 2; s.roll = 0; }
      else { const u = prog(s.dl), e = 1 - (1 - u) * (1 - u); /* already making way as they come through, easing to a stop off the 청라 shore */ s.e = e; const np = bez(s.curve, e), ahead = bez(s.curve, Math.min(1, e + 0.01)), back = bez(s.curve, Math.max(0, e - 0.01)); s.v = np.distanceTo(p) / Math.max(dt, 1e-4); p.x = np.x; p.z = np.z;
        const want = Math.atan2(-(ahead.x - back.x), -(ahead.z - back.z)); const turn = clamp(angDiff(o.rotation.y, want), -0.15 * dt, 0.15 * dt); o.rotation.y += turn; s.roll = lerp(s.roll || 0, -turn / Math.max(dt, 1e-4) * 0.6, Math.min(1, dt)); }
      shipWay(o, s.v / (s.kind === 'pkg' ? 14 : 7)); p.y = Math.sin(t * 0.6 + s.ph) * (s.kind === 'pkg' ? 0.35 : 0.2); o.rotation.z = Math.sin(t * 0.45 + s.ph) * (s.kind === 'pkg' ? 0.04 : 0.012) + (s.roll || 0); o.rotation.x = Math.sin(t * 0.37 + s.ph * 2) * (s.kind === 'pkg' ? 0.02 : 0.006); // heel into the turns, pitch to the swell
      // bow wave and wake while under way, only where it can be seen
      if (s.v > 1.5 && p.distanceToSquared(cam) < 1400 * 1400 && Math.random() < (s.kind === 'pkg' ? 0.9 : 0.6)) { const L = s.obj.userData.L / 2 * s.sc, fx = -Math.sin(o.rotation.y), fz = -Math.cos(o.rotation.y);
        for (const sx of [-1, 1]) particle({ x: p.x + fx * L + fz * sx * 3, y: 0.5, z: p.z + fz * L - fx * sx * 3, vx: fz * sx * rand(2, 5), vy: rand(1.5, 4), vz: -fx * sx * rand(2, 5), life: 1.4, size: L > 50 ? 2.5 : 1.2, size1: L > 50 ? 7 : 3, alpha: 0.55, color: [0.9, 0.93, 0.95], grav: 4 });
        particle({ x: p.x - fx * L + rand(-3, 3), y: 0.3, z: p.z - fz * L + rand(-3, 3), life: 5, size: L > 50 ? 5 : 2.5, size1: L > 50 ? 14 : 6, alpha: 0.4, color: [0.92, 0.95, 0.96], drag: 2 }); } }
    if (!told && ships[0].e > 0.08) { told = true; S.radio('구축함 세종대왕', '세종대왕, 해협 진입. 호위함 둘, 고속정 넷 동행. 청라 해안 적 진지 사격 개시한다.', { dur: 4 }); }
    if (!firing && ships[0].e > 0.55) { firing = true;
      hand.push(S.every(2.2, () => { const g = sj.localToWorld(sj.userData.gun.clone()); shoot(g); flashLight(g, 0xffa050, 160, 320, 0.25); for (let i = 0; i < 10; i++) particle({ x: g.x, y: g.y, z: g.z, vx: rand(-3, 3), vy: rand(0, 3), vz: rand(-3, 3), life: rand(3, 5), size: 4, size1: 16, alpha: 0.45, color: [0.8, 0.8, 0.78], drag: 0.8 }); SFX.explosion(g, 1.2); }));
      for (const f of ffs) hand.push(S.every(rand(3.2, 4), () => { if (f.obj.position.x > -1500) shoot(f.obj.localToWorld(f.obj.userData.gun.clone())); }));
      hand.push(S.every(12, () => { for (let q = 0; q < 3; q++) S.later(q * 0.45, () => { const from = sj.localToWorld(sj.userData.cells[q % 2].clone().add(v3(rand(-1.5, 1.5), 0.6, q * 2.2))), far = v3(rand(-400, 400), 2, rand(-4300, -3800)); for (let i = 0; i < 14; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-4, 4), vy: rand(0, 4), vz: rand(-4, 4), life: rand(2, 4), size: 3, size1: 12, alpha: 0.6, color: [0.85, 0.85, 0.82], drag: 1 }); flashLight(from, 0xffc080, 80, 200, 0.3); for (let i = 0; i < 10; i++) particle({ add: true, x: from.x, y: from.y, z: from.z, vx: rand(-3, 3), vy: rand(4, 12), vz: rand(-3, 3), life: 0.6, size: rand(3, 6), color: [1, 0.8, 0.5] });
        SFX.shot('rpg', from); new Proj('missile', from, v3(0, 70, 0), { team: 'ally', guide: () => far, turn: 1.2, accel: 70, vmax: 280, life: 16, noPlayer: true }); }); })); // a ripple of three from the VLS
      hand.push(S.every(1.6, () => { const b = pick(pkgs).obj.position; if (b.x < -700) return; const t2 = pick(tgts).p; for (let i = 0; i < 6; i++) S.later(i * 0.08, () => tracer(v3(b.x, 3, b.z), t2.clone().add(v3(rand(-8, 8), rand(0, 3), rand(-8, 8))), [1, 0.55, 0.3], 520)); })); } });
  return { sj, stop() { for (const h of hand) S.stop(h); } };
}
/* the war in the sky going on around us the whole time, never announced: pairs of fighters crossing high, flights of our helicopters
   moving up the coast, now and then far off one of our gunships putting a missile into one of theirs, which goes down trailing smoke */
function ygWarSky(S) {
  /* (9-4 step 8) run by the sky war: its own three scenes as before (jets now leave contrails through the sky war's jets), plus now and
     then a dogfight, flak over 청라 or a jet low over the rooftops; the trails and the smoke of what falls stay in the sky */
  const ev = (r) => () => {
    const c = camera.position, a = rand(-Math.PI * 0.75, Math.PI * 0.75), fx = -Math.sin(P.yaw + a), fz = -Math.cos(P.yaw + a), sx = -fz, sz = fx;
    const at = (along, side, y) => [c.x + fx * along + sx * side, y, c.z + fz * along + sz * side];
    if (r < 0.45) { // a pair of fighters, high, crossing
      const d = rand(300, 700), y = rand(140, 320), dir = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < 2; k++) S.later(k * 0.5, () => jetPass(at(d + k * 40, -dir * 1400, y + k * 10), at(d + k * 40 + rand(-200, 200), dir * 1400, y + k * 10 + rand(-30, 30)), { speed: rand(220, 280), noPlayer: true, dmg: 0 }));
    } else if (r < 0.75) { // a flight of three of ours, low and steady along the coast
      const d = rand(450, 800), y = rand(55, 90), dir = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < 3; k++) { const dk = k * rand(22, 40) + rand(-6, 6), s = at(d + dk, -dir * (900 + k * rand(20, 60)), y + k * rand(2, 7)), e = at(d + dk + rand(-30, 30), dir * 1100, y + k * 4 + rand(-6, 6)); /* a loose flight, not a drill line */ if (skyB(s[0], s[2], 45) + 6 > s[1]) continue; /* never out of the side of a tower */ const v = new Vehicle('heli', s[0], s[2], { team: 'ally', armed: false, invuln: true, y: s[1], path: [e], speed: rand(40, 46) }); S.later(60, () => { if (v.alive) v.remove(); }); }
    } else { // far off: one of theirs, one of ours, a missile trail between them, theirs going down
      const d = rand(650, 950), y = rand(70, 110), dir = Math.random() < 0.5 ? 1 : -1;
      const s = at(d, -dir * 800, y), e = at(d + rand(-150, 150), dir * 900, y + rand(-10, 20)); const foe = new Vehicle('aheli', s[0], s[2], { team: 'enemy', armed: false, y: s[1], path: [e], speed: 32, hp: 200 });
      S.later(rand(5, 8), () => { if (!foe.alive) return; const from = v3(foe.pos.x - fx * 260 + sx * dir * -200, foe.pos.y + 25, foe.pos.z - fz * 260 + sz * dir * -200);
        airPass('cobra', [from.x - sx * dir * 300, from.y, from.z - sz * dir * 300], [from.x + sx * dir * 500, from.y + 10, from.z + sz * dir * 500], { speed: 55 });
        S.later(1.2, () => { if (!foe.alive) return; new Proj('missile', from, foe.pos.clone().sub(from).normalize().multiplyScalar(140), { team: 'ally', guide: () => foe.pos, turn: 5, accel: 120, vmax: 300, prox: true, life: 6, noPlayer: true });
          S.later(2.6, () => { if (foe.alive) foe.die(); }); }); });
      S.later(70, () => { if (foe.alive) foe.remove(); });
    } };
  return S.skyWar('yg', { every: [7, 12], first: 4, until: () => G.phaseI >= 3, events: { jets: 4, heli: 0, strike: 0, flight: { fn: ev(0.6), w: 3 }, heliKill: { fn: ev(0.9), w: 2 }, dogfight: 1.5, flak: 1, low: 1 } }).h;
}
/* attack helicopters and the troop lift crossing the beach low, one of the lift shot down into the sea */
function ygHeloWave(S, z0) {
  airPass('cobra', [-60, 30, z0 + 260], [-40, 34, -900], { speed: 50, rockets: [[-12, -410], [52, -410], [80, -474]] });
  airPass('cobra', [70, 28, z0 + 300], [90, 32, -900], { speed: 50, rockets: [[20, -440], [-60, -470]] });
  const lift = [];
  [[-100, 0], [-60, 30], [-20, 10], [20, 40], [60, 20]].forEach(([x, dz], i) => { const j = () => rand(-5, 5); const v = new Vehicle('heli', x + j(), z0 + 320 + dz, { team: 'ally', armed: false, invuln: i !== 2, y: 22 + rand(-2, 3), path: [[x + j(), 20 + rand(-2, 2), z0 + 100], [x * 0.8 + j(), 24 + rand(-3, 3), -300], [x * 0.6 + j(), 30 + rand(-3, 4), -700], [x * 0.5, 40, -1400], [x * 0.5 - 200, 90, -2600], [x * 0.5 - 600, 140, -4200]], speed: rand(36.5, 39.5) }); lift.push(v); S.later(150, () => { if (v.alive) v.remove(); }); }); // they fly on inland and away; nobody hangs in the sky
  S.later(5.5, async () => { const v0 = lift[2]; if (v0 && v0.alive) await whenSeen(() => (v0.alive ? v0.pos : null), 12); /* hit where we can see it */ const v = lift[2]; if (!v || !v.alive) return; const from = v3(30, 4, -430); new Proj('missile', from, v.pos.clone().sub(from).normalize().multiplyScalar(140), { team: 'enemy', life: 4 });
    S.later(Math.max(0.4, from.distanceTo(v.pos) / 140), () => { if (v.alive) v.die(); S.radio('항공 통제', '헬릭스 2-3 피격! 추락한다! 추락한다!', { dur: 2.6 }); }); });
  return lift;
}

defMission({
  cardAt: 'manual', id: 'm9', act: '3막 · 반격', num: '미션 8', title: '작전명 쌍룡-인천',
  dateText: '2032년 3월 15일 05:40', dateShort: '2032.03.15', place: '영종도 · 용유도 해변 → 인천공항 → 청라하늘대교', placeShort: '영종도', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x7d858e, 0xa5a9ae, 0xc0beb8], glow: 0xd8a878, glowDir: [0.3, 0.05, 1], fog: 0x9a9fa5, fogD: 0.0021, hemi: [0xc8ccd2, 0x6a665e, 1.0], sun: [0xf0d8c0, 0.95], sunDir: [0.3, 0.35, 1], snow: 0, viewDist: 220, battle: 0.45, windSnd: 0.6, exposure: 1.12, flashes: 0.65, flashDir: [0, -1] }, // an overcast grey morning, as in the reference photos; the guns flickering under the cloud
  loadout: { weapons: ['rifle', 'pistol'], nades: 4 },
  bounds: [-170, YG.end - 60, 180, 900],
  build(S) { k8Ready(); buildYongyu(); G.inY = G.groundAt; G.ygPension = ygFallingPension(80, YG.road0 - 18); G.ygCol = null; G.yjDownT = 0; G.ygPkgRun = false; G.ygIl = ygTransportPark(); G.ygShipIn = false; G.ddFire = null; G.vehWalls = true; G.swayMul = 2.4; G.vehSlope = true; },
  phases: [
    /* --- 1. 서해: 상륙함에서 해안까지 --- */
    {
      setup(S) { S.player(0, 200, 0, 0.4); },
      async run(S) { { const fg = MUSIC.fileGain; MUSIC.fileGain = 0.05; S.music('m9-hatch.mp3'); MUSIC.fileGain = fg; } /* (2026-12-19 user) the track runs from the start, barely there inside the hull, and swells when the hatch opens */
        const LX = -20, LZ = 430; const lhd = makeDokdo('6111', { speed: 12, gate: 1.75 }); shipWay(lhd, 0); lhd.rotation.y = Math.PI; lhd.position.set(LX, 0, LZ); G.world.add(lhd); const STERN = LZ - lhd.userData.L / 2;
        const dds = []; for (const [x, z, k] of [[-300, 720, 'd'], [-60, 830, 'm'], [140, 760, 'd'], [280, 700, 'd'], [420, 820, 's']]) { const d = k === 'm' ? makeDokdo('6112', { speed: 0 }) : k === 's' ? makeSejong('993', { speed: 0 }) : makeDaegu(['818', '821', '819'][dds.length % 3], { speed: 0 }); d.position.set(x, 0, z); d.rotation.y = rand(-0.3, 0.3) + Math.PI / 2; G.world.add(d); dds.push(d); }
        // the fleet's guns: every shot a real round arcing in over the beach, its smoke left hanging across the sky
        const navalFire = S.every(1.4, () => { const d = pick(dds); const p = d.position.clone().add(v3(rand(-40, 40), 14, 0)); ygShipShot(p, ygShipAim(-560, -420, 200), rand(5, 7)); });
        const acvs = []; G.crushers = [];
        for (let i = 0; i < 12; i++) { const col = (i % 3) - 1, row = Math.floor(i / 3); const a = makeACV(0x5b6150, `${3}-${String(i + 1).padStart(2, '0')}`); a.root.position.set(LX + col * 4.2, -0.35, STERN + 9 + row * 11.5); G.world.add(a.root);
          { const base = [-128, -96, -64, -36, -12, 6, 30, 54, 80, 104, 128, 150][i], c = base + rand(-9, 9); /* not a parade: each boat its own line, speed, landfall and angle — never into a hovercraft's lane */
            a.beachLane = i === 4 || [67, 116, -50, -112].some((hx) => Math.abs(c - hx) < 12.2) ? base : c; }
          a.stopZ = i === 4 ? -362 : -362 + rand(-10, 9); a.vmax = i === 4 ? 9 : rand(7.4, 10.6); a.yawT = i === 4 ? 0 : rand(-0.2, 0.2); a.lane = LX + col * 4.2; a.state = 'dock'; a.t0 = row * 2.4 + (col + 1) * 0.3; a.sp = 0; a.moving = false; acvs.push(a); G.crushers.push(a); }
        const mine = acvs[4]; mine.mine = true; acvInterior(mine, 6, 'rok', ['박도현 중위', '한지운 하사', '리선우 병장', '윤하린 중사']);
        const HOVX = [67, 116, -50, -112]; const hovers = HOVX.map((x, i) => { const h = makeHover(); h.position.set(x, 0, 260 + i * 18); G.world.add(h); return h; });
        const sea = makeLoop('sea'); sea.set(0.35);
        let T = 0, go = false; const STOP = -362;
        G.updaters.push((dt) => { if (G.mode !== 'play') return true; T += dt; if (!go) return;
          for (const a of acvs) { if (a.sunk) continue; const r = a.root, p = r.position;
            if (a.state === 'beached') { if (a.bump > 0) { a.rx0 ??= r.rotation.x; a.bump = Math.max(0, a.bump - dt * 0.9); r.rotation.x = a.rx0 + a.bump * Math.sin((1 - a.bump) * 14) * 0.06; } continue; } /* settling on its springs */
            if (a.state === 'dock') { if (T < a.t0) continue; a.state = 'exit'; a.moving = true; }
            if (a.state === 'exit') { a.sp = Math.min(6, a.sp + dt * 3); p.z -= a.sp * dt; if (p.z < STERN + 1) { a.state = 'drop'; a.dropT = 0; FX.splash(p.clone().add(v3(0, 0, -4)), 3); } }
            else if (a.state === 'drop') { a.dropT += dt; p.z -= a.sp * dt; const k = Math.min(1, a.dropT / 1.2); p.y = -0.35 - Math.sin(k * Math.PI) * 1.4; r.rotation.x = -Math.sin(k * Math.PI) * 0.22; if (Math.random() < 0.6) particle({ x: p.x + rand(-1.5, 1.5), y: 0.2, z: p.z - 4, vx: rand(-2, 2), vy: rand(2, 5), vz: rand(-3, 0), life: 1.1, size: 0.6, size1: 2, alpha: 0.6, color: [0.88, 0.92, 0.94], grav: 6 }); if (k >= 1) a.state = 'sea'; }
            else if (a.state === 'sea') { const ground = G.groundAt(p.x, p.z); const onLand = ground > -0.2;
              // weight: full power across the water, the tracks bite on the sand and drag the speed off, it rolls to a stop and rocks on its suspension
              const rem = p.z - a.stopZ, want = (a === mine ? G.myAcvSpeed ?? 9 : a.vmax) * (onLand ? clamp(rem / 14, 0.12, 0.75) : 1);
              a.sp = lerp(a.sp, want, dt * (want < a.sp ? 1.6 : 0.8));
              if (onLand && !a.landed) { a.landed = true; a.bump = 1; G.shake += a === mine ? 0.35 : 0; FX.dust(p.clone().add(v3(0, 0.5, -4)), 4, [0.72, 0.68, 0.6], 0.6); }
              if (rem > 0.3) p.z -= a.sp * dt; else { a.state = 'beached'; a.moving = false; a.bump = Math.max(a.bump || 0, 0.8); }
              p.x = lerp(p.x, a.lane, Math.min(1, dt * 0.25)); r.rotation.y = lerp(r.rotation.y, a.yawT || 0, Math.min(1, dt * 0.4));
              a.bump = Math.max(0, (a.bump || 0) - dt * 0.9); const rock = a.bump * Math.sin((1 - a.bump) * 14) * 0.06;
              p.y = onLand ? ground : -0.35 + Math.sin(T * 1.5 + a.lane) * 0.12; r.rotation.x = (onLand ? -Math.atan2(G.groundAt(p.x, p.z - 3) - G.groundAt(p.x, p.z + 3), 6) : Math.sin(T * 1.2 + a.lane) * 0.03) + rock; r.rotation.z = onLand ? 0 : Math.sin(T * 0.9 + a.lane) * 0.03;
              for (const w of a.wheels) w.rotation.x -= a.sp * dt / 0.62;
              // the bow wave and the spray thrown up the sides: the boats ploughing in, as they should look
              if (!onLand && Math.random() < 0.6) for (const sx of [-1, 1]) particle({ x: p.x + sx * rand(1.2, 1.8), y: 0.2, z: p.z - 4.2, vx: sx * rand(1.5, 3.5), vy: rand(1.5, 4), vz: rand(-1, 1), life: 1, size: 0.5, size1: 1.8, alpha: 0.55, color: [0.88, 0.92, 0.94], grav: 6 }); } }
          for (const h of hovers) { const hp = h.position, sz = h.userData.stopZ ?? -344; h.cs = lerp(h.cs || 0, hp.z > sz ? Math.min(9.5, (hp.z - sz) * 0.7 + 0.3) : 0, Math.min(1, dt * 0.6)); if (hp.z > sz || h.cs > 0.05) hp.z = Math.max(sz, hp.z - h.cs * dt); hp.y = hp.z > -340 ? 0.2 + Math.sin(T * 2) * 0.1 : Math.max(0.2, G.groundAt(hp.x, hp.z) + 0.3); h.userData.fan0.rotation.z += dt * 30; h.userData.fan1.rotation.z += dt * 30;
            if (hp.z > -344 && Math.random() < 0.7) for (let k = 0; k < 2; k++) particle({ x: hp.x + rand(-6, 6), y: 0.6, z: hp.z + rand(-10, 10), vx: rand(-5, 5), vy: rand(1.5, 4), vz: rand(3, 8), life: 1.6, size: 1, size1: 4, alpha: 0.5, color: [0.86, 0.9, 0.93], grav: 2 }); } // the skirt throwing up a wall of spray
        });
        S.fade(1, 0);
        await S.cut(async () => {
          G.cut.expo = 1.75; S.camFov(60);
          await S.cam(v3(LX + 1.5, 5.2, STERN + 56), v3(LX, 2.5, STERN - 20), 0); S.fade(0, 1.5);
          go = true;
          await S.say('마이어스 대령', '전 부대, 작전 개시. 쌍룡, 물에서 나온다.', { radio: true, dur: 3.2 });
          await S.cam(v3(LX - 1.5, 4.0, STERN + 40), v3(LX, 2, STERN - 30), 4, (t) => t);
          await S.cam(v3(LX + 26, 1.8, STERN - 22), v3(LX, 1.5, STERN + 2), 0); S.camFov(52);
          await S.say('상륙함 통제', '만조 0540. 함미문 개방. 1제대 출수, 출수, 출수!', { radio: true, dur: 3 });
          await S.cam(v3(LX + 22, 2.4, STERN - 34), v3(LX, 1, STERN - 8), 5, (t) => t);
          await S.fade(1, 0.5); T += 30;
          acvs.forEach((a, i) => { a.lane = a.beachLane; a.state = 'sea'; a.moving = true; a.sp = a.vmax; a.root.position.set(a.lane, -0.35, a === mine ? 262 : 236 + rand(0, 62)); a.root.rotation.set(0, (a.yawT || 0) * 1.6, 0); });
          hovers.forEach((h, i) => { h.position.set(HOVX[i], 0.2, 272 + rand(0, 70)); h.rotation.y = h.userData.yawT = rand(-0.08, 0.08); h.userData.stopZ = [-344, -338, -348, -341][i]; });
/* fast patrol boats in with the wave, between the boats' lanes; they stop short of the shallows */
          { const pk = [-262, -150, -82, 20, 160, 262].map((x, i) => { const b = makePKMR(i % 2 ? '212' : '211', { speed: 12 }); b.position.set(x, 0, 330 + rand(-26, 26)); b.rotation.y = rand(-0.06, 0.06); G.world.add(b); return { b, v: rand(6.5, 8.5), zs: rand(20, 90), ph: rand(0, 9) }; }); let tt = 0;
            G.updaters.push((dt) => { if (G.mode !== 'play') return true; tt += dt; for (const q of pk) { const p = q.b.position; q.v = damp(q.v, p.z > q.zs ? q.v : 0, p.z > q.zs ? 0 : 0.35, dt); p.z -= q.v * dt; p.y = Math.sin(tt * 0.9 + q.ph) * 0.2; q.b.rotation.z = Math.sin(tt * 0.7 + q.ph) * 0.03; shipWay(q.b, q.v / 7); } }); }
          // the assault ship comes up past the wave; the destroyer 율곡이이 runs in on the right flank, firing
          lhd.rotation.y = 0; shipWay(lhd, 1); lhd.position.set(-185, 0, 763); lhd.userData.gate.rotation.x = 0;
          G.lhdRun = { v: 24 }; const lhdSnd = makeLoop('engine'); let horned = false;
          G.updaters.push((dt) => { if (G.mode !== 'play') { lhdSnd.stop(); return true; } const R = G.lhdRun; const p = lhd.position; if (p.z < -20) R.v = Math.max(0, R.v - dt * 5); p.z -= R.v * dt; shipWay(lhd, R.v / 12); lhdSnd.at(p.clone().add(v3(0, 0, -100)), 120, 1.4, 22);
            const bow = v3(p.x, 0.3, p.z - 98); if (R.v > 2 && Math.random() < 0.7) for (const sx of [-1, 1]) particle({ x: bow.x + sx * rand(2, 9), y: 0.4, z: bow.z + rand(0, 12), vx: sx * rand(3, 8), vy: rand(1.5, 4), vz: rand(0, 4), life: 1.6, size: 1.5, size1: 5, alpha: 0.55, color: [0.9, 0.93, 0.95], grav: 3 });
            if (!horned && p.z < 690) { horned = true; tone({ dur: 3.2, f: 82, type: 'sawtooth', gain: 0.18, att: 0.15, wet: 0.7 }); tone({ dur: 3.2, f: 123, type: 'sawtooth', gain: 0.1, att: 0.15, wet: 0.7 }); } });
          const dd = makeSejong('992', { speed: 8 }); dd.position.set(205, 0, 250); G.world.add(dd); dds.push(dd);
          const ddShot = () => ygShipShot(dd.localToWorld(dd.userData.gun.clone()), ygShipAim(-470, -420, 140), 4.5);
          G.updaters.push((dt) => { if (G.mode !== 'play') return true; const p = dd.position; if (p.z > -110) p.z -= 11 * dt; else if (dd.rotation.y > -Math.PI / 2) dd.rotation.y = Math.max(-Math.PI / 2, dd.rotation.y - dt * 0.15); });
          G.ddFire = S.every(2.6, ddShot);
          S.fade(0, 0.6);
          S.camFov(56); await S.cam(v3(-152, 3.2, 430), v3(-182, 20, 620), 0);
          S.later(0.6, () => S.say('상륙함 통제', '독도함, 증속. 제2제대 엄호 위치로.', { radio: true, dur: 2.8 }));
          await S.cam(v3(-150, 3.6, 392), v3(-190, 28, 470), 6.5, (t) => t);
          await S.cam(v3(292, 14, 236), v3(205, 10, 168), 0); S.camFov(50);
          ddShot(); S.later(1.4, () => S.say('함포 통제', '전 상륙 제대, 함포 사격 개시. 해안선 모래언덕 진지에 떨어진다.', { radio: true, dur: 3.2 }));
          await S.cam(v3(286, 11, 168), v3(200, 10, 96), 4.5, (t) => t);
          await S.cam(v3(40, 30, 205), v3(0, 0, 60), 0); S.camFov(58);
          S.later(1.2, () => { for (let i = 0; i < 3; i++) S.later(i * 0.45, () => jetPass([-90 + i * 30, 40, 520], [-60 + i * 30, 60, -900], { speed: 260 })); });
          await S.cam(v3(10, 16, 95), v3(0, 2, -120), 6, (t) => t);
          await S.say('박도현 중위', '1소대! 램프 내려가면 나만 보고 뛴다! 모래언덕까지 멈추지 마라!', { radio: true, dur: 3.2 });
          await S.fade(1, 0.4);
        });
        { const ls = []; lhd.traverse((o) => { if (o.isLight) ls.push(o); }); for (const l of ls) l.intensity = 0; } /* switched off, not removed: a change in the number of lights recompiles every shader (a two-second stall) */
        // inside our ACV, then up through the hatch to see it all
        P.ride = { obj: mine.root, off: ACV_ME.slice() }; P.locked = true; P.noFire = true; P.yaw = Math.PI + 0.42; P.pitch = 0.04; P.hideVM = true;
        S.fade(0, 0.8); S.hint('상륙장갑차 안 · 마우스로 둘러보기', 4);
        const eng = makeLoop('engine'); eng.set(0.45, 0, 4);
        await S.say('리선우 병장', '…하느님, 부처님, 아무나 좀 들어주십시오.', { dur: 2.8 });
        await S.say('서한준', '하사님, 손이 안 멈춥니다.', { dur: 2.4 });
        await S.say('한지운 하사', '괜찮다. 내 등만 보고 뛰어.', { dur: 2.6 });
        await S.say('박도현 중위', '서한준! 해치 열고 바깥 봐라!', { dur: 2.2 });
        SFX.metal(mine.root.position.clone().add(v3(0, 2.4, 1)));
        if (mine.turret) mine.turret.position.x = 1.05; { const y0 = P.yaw; S.tween(1.0, (k) => { P.ride.off[0] = lerp(ACV_ME[0], -0.25, k); P.ride.off[1] = lerp(ACV_ME[1], 1.32, k); P.ride.off[2] = lerp(ACV_ME[2], 1.0, k); P.yaw = lerp(y0, 0.55, k); P.pitch = lerp(P.pitch, 0.02, k); }); } S.missionCard(3); { S.music('m9-hatch.mp3'); musicGain(0.75, 1.6); duckSfx(0.6, 2); S.later(16, () => duckSfx(1, 5)); } /* (2026-12-19 user: music drowned all else) swells from almost nothing to a little under the old level; the fight is turned down less */ /* the hatch open and the whole landing laid out in front of us: the music comes in over a fight turned down for it (the user's own track, made with Suno) */ // the title two seconds after 서한준 is up through the hatch and looking out
        P.hideVM = false; G.bossMusic = true; G.musicMin = 0.7;
        // the helicopters come in low over us: gunships for the dune line, the troop lift, one of them hit
        S.later(2, () => ygHeloWave(S, mine.root.position.z));
        const ping = S.every(0.35, () => { if (Math.random() < 0.55) { SFX.metal(mine.root.position.clone().add(v3(rand(-1.5, 1.5), 2, rand(-3, 3)))); if (Math.random() < 0.2) G.shake += 0.08; } });
        /* the run in is not safe: shells walking through the boats, now and then one close enough to throw the sea over the hatch, each burst lighting the water */
        const geysers = S.every(0.55, () => { const mp = mine.root.position; const near = Math.random() < 0.18; const p = near ? v3(mp.x + pick([-1, 1]) * rand(8, 16), 0, mp.z + rand(-14, 6)) : v3(mp.x + rand(-60, 60), 0, mp.z + rand(-70, 20)); FX.splash(p, near ? 6 : rand(2.5, 4.5)); SFX.explosion(p, near ? 1.6 : 0.8); flashLight(p.clone().add(v3(0, 2, 0)), 0xffb070, near ? 60 : 30, near ? 120 : 80, 0.2); if (p.distanceTo(mp) < 22) G.shake += near ? 0.7 : 0.4;
          if (near) for (let i = 0; i < 40; i++) particle({ x: p.x, y: 1, z: p.z, vx: (mp.x - p.x) * rand(0.2, 0.5), vy: rand(6, 14), vz: (mp.z - p.z) * rand(0.2, 0.5), life: 1.6, size: 0.8, size1: 2.6, alpha: 0.7, color: [0.85, 0.9, 0.93], grav: 9 }); });
        const mg = S.every(0.12, () => { const mp = mine.root.position; const from = v3(pick([-12, 52]) + rand(-2, 2), YG.land + 2.6, -410); const to = v3(mp.x + rand(-14, 14), rand(0, 3), mp.z + rand(-25, 15)); tracer(from, to, [1, 0.5, 0.3], 450); if (Math.random() < 0.3) FX.splash(to, 0.2); });
        // shore batteries answering: their rounds arc out over us into the sea, trails and all
        const shore = S.every(2.2, () => { const mp = mine.root.position; const from = v3(rand(-200, 200), YG.land + 30, rand(-620, -540)); const t = v3(mp.x + rand(-80, 80), 0, mp.z + rand(-40, 60)); const T = 4.5; new Proj('naval', from, v3((t.x - from.x) / T, (t.y - from.y + 0.5 * 4 * T * T) / T, (t.z - from.z) / T), { target: t, life: T + 2, team: 'enemy', noPlayer: true }); });
        await S.until(() => mine.root.position.z < -30);
        S.radio('항공 통제', '선제 타격 들어간다. 해안선에서 머리 숙여라.', { dur: 2.6 });
        const wave = (dx, delay) => S.later(delay, () => { const mp = mine.root.position;
          [[0, 0], [-34, 26], [34, 26], [-68, 52], [68, 52]].forEach(([ox, oz], j) => { const x = mp.x + dx + ox; const tx = [x - 30, x - 10, x + 10, x + 30].map((bx) => [bx + rand(-6, 6), -420 - rand(0, 40)]);
            jetPass([x, 85 + j * 3, mp.z + 520 + oz], [x + rand(-20, 20), 120, -1400], { speed: 230, bombs: tx, noPlayer: true, dmg: 0 }); }); });
        wave(0, 1.5); wave(-90, 7); wave(80, 12);
        await S.until(() => mine.root.position.z < -110);
        await S.say('박도현 중위', '모래언덕 위 적이다! 사격 개시!', { dur: 2 });
        P.noFire = false; P.locked = false; S.hint('해치 밖 · 모래언덕 위 적에게 사격할 수 있어요', 4);
        // two more boats lost on the way in: one hit and burning, one stopped dead and sinking with men going over the side
        const lose = (v, msg, who) => { if (!v || v.sunk || v === mine) return; v.sunk = true; v.moving = false; const vp = v.root.position.clone(); explode(vp.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 3, dmg: 0, vdmg: 0 }); flashLight(vp.clone().add(v3(0, 4, 0)), 0xff9040, 90, 160, 0.5); addEmitter(vp.clone().add(v3(0, 1, 0)), 'fire', 1.8, 20, 18); addEmitter(vp.clone().add(v3(0, 3, 0)), 'smoke', 2.4, 3, 30); S.tween(7, (k) => { v.root.position.y = -0.35 - k * 3.2; v.root.rotation.z = k * -0.5; v.root.rotation.x = k * 0.2; }); G.shake += 0.4; S.radio(who, msg, { dur: 2.4 }); };
        S.until(() => mine.root.position.z < -60).then(() => S.later(0.6, () => lose(acvs[2], '3-03 직격! 3-03 직격! 화재 발생!', '상륙장갑차 3-03')));
        S.until(() => mine.root.position.z < -210).then(() => lose(acvs[10], '3-11 기동 불능! 침수 중! 전원 하차해서 해안까지 헤엄쳐라!', '상륙장갑차 3-11'));
        S.later(2, () => S.radio('상륙장갑차 3-06', '좌측 3-06, 피격! 침수된다!', { dur: 2.4 }));
        S.later(2.2, () => { const v = acvs[7]; v.sunk = true; v.moving = false; const vp = v.root.position.clone(); explode(vp.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0 }); addEmitter(vp.clone().add(v3(0, 1, 0)), 'fire', 1.6, 20, 16); addEmitter(vp.clone().add(v3(0, 3, 0)), 'smoke', 2, 3, 30); S.tween(6, (k) => { v.root.position.y = -0.35 - k * 3.5; v.root.rotation.z = k * 0.6; }); G.shake += 0.6; });
        await S.until(() => mine.root.position.z < -290);
        await S.say('박도현 중위', '머리 숙여! 상륙한다! 램프 내려가면 바로 뛰어!', { dur: 2.4 });
        S.tween(0.6, (k) => { P.ride.off[0] = lerp(-0.25, ACV_ME[0], k); P.ride.off[1] = lerp(1.32, ACV_ME[1], k); P.ride.off[2] = lerp(1.0, ACV_ME[2], k); }); /* back down onto our seat, eyes on the ramp */
        { const y0 = P.yaw, p0 = P.pitch; P.locked = true; S.tween(0.8, (k) => { P.yaw = y0 + angDiff(y0, Math.PI + 0.25) * smooth(k); P.pitch = lerp(p0, 0, k); }); } P.noFire = true; P.hideVM = true;
        await S.until(() => mine.state === 'beached');
        G.shake += 0.6; SFX.metal(mine.root.position); await S.wait(0.6);
        const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' };
        const mp = mine.root.position; const rearZ = mp.z + 6.5;
        await S.tween(0.9, (k) => { mine.ramp.rotation.x = k * 1.9; }, (t) => t * t); /* all the way down: past level until its lip bites into the sand */
        if (mine.redLight) mine.redLight.userData.I = 0;
        /* they go out past us, each up off his seat and down the ramp; as he steps off he is the squad man from there on */
        { const keys = [null, null, 'yoon', 'lee', 'han', 'park']; acvFileOut(S, mine, [[4.2, 9.2], [-4.4, 9.4], [-2.2, 9.6], [2.6, 10.2], [0.6, 10.8], [-2.4, 8.2]], (j, wp) => { const k = keys[j], y = G.groundAt(wp.x, wp.z); if (!k) { beachRun(ally(wp.x, wp.z, { hp: 110, yaw: Math.PI }), -392); return; }
            const had = S.sq[k]; if (had && had.alive && G.actors.includes(had)) return; squad(S, [{ key: k, name: names[k], x: wp.x, z: wp.z }]); const a = S.sq[k]; if (a) { a.pos.y = y; a.yaw = Math.PI; a.m.root.rotation.y = Math.PI; } }); }
        await S.wait(3.2); /* the lieutenant is off the ramp before we come down it */
        S.stop(ping); S.stop(mg); S.stop(geysers); S.stop(shore); eng.stop();
        G.bossMusic = null; G.musicMin = 0.5; S.later(20, () => { G.musicMin = 0; });
        /* out the back on our own feet: up off the bench, along the troop compartment and down the ramp onto the sand behind the others */
        { const root = mine.root, from = P.ride.off.slice(), foot = root.worldToLocal(v3(mp.x + 0.8, G.groundAt(mp.x + 0.8, rearZ + 1.2), rearZ + 1.2)), mid = [from[0] * 0.5, from[1] + 0.05, (from[2] + foot.z) * 0.5]; P.hideVM = false; P.crouchOn = true;
          await S.tween(1.5, (k) => { const a = k < 0.5 ? from : mid, b = k < 0.5 ? mid : [foot.x, foot.y, foot.z], u = k < 0.5 ? k * 2 : (k - 0.5) * 2; for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(a[j], b[j], u); P.bob += 0.2; if (k > 0.6) P.yaw = lerp(Math.PI, Math.PI * 2, smooth((k - 0.6) / 0.4)); }, (k) => k); SFX.step(false); } /* turning inland as the feet hit the sand */
        const out = P.pos.clone(); if (mine.out) mine.out();
        P.ride = null; P.locked = false; P.noFire = false; P.hideVM = false; P.crouchOn = false;
        setPlayer(out.x, out.z, P.yaw); P.pos.y = G.groundAt(P.pos.x, P.pos.z);
        acvs.forEach((a) => { if (a.sunk || a === mine) return; S.later(rand(0.3, 2.4), () => { if (a.state !== 'beached') return; S.tween(0.9, (k) => { a.ramp.rotation.x = k * 1.9; }); const ap = a.root.position;
          const men = []; for (let k = 0; k < 4; k++) men.push(ally(ap.x + rand(-1.2, 1.2), ap.z + 7 + k, { hp: 90 }));
          S.later(rand(0.4, 1.4), () => { for (const m of men.slice(0, randi(0, 2))) { if (!m.alive) continue; FX.blood(m.chest(v3())); m.die(); } }); for (const m of men) beachRun(m, -392); }); });
        S.later(0.35, () => S.sayBg('박도현 중위', '나가! 나가! 엎드려서 장애물 뒤로!', { dur: 2.4 }));
        G.acvs = acvs; G.boats = { hovers, sea, navalFire, token: G.token };
      },
    },
    /* --- 2. 용유도 해변: 모래언덕 진지 → 해안도로 --- */
    {
      setup(S) { S.player(4, -352, 0); },
      async run(S) {
        const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' };
        if (!S.sq.park || !S.sq.park.alive) squad(S, [{ key: 'park', name: names.park, x: P.pos.x + 0.5, z: P.pos.z - 2.5 }, { key: 'lee', name: names.lee, x: P.pos.x - 1.5, z: P.pos.z - 1 }, { key: 'yoon', name: names.yoon, x: P.pos.x + 1.5, z: P.pos.z - 1 }, { key: 'han', name: names.han, x: P.pos.x, z: P.pos.z + 1 }]);
        // defenders: the two pillboxes on the dune, riflemen in the trench line, more coming down between the pensions
        for (const bx of [-12, 52]) for (let i = 0; i < 3; i++) enemy(bx - 1.5 + i * 1.5, -413, { tag: 'pill' + bx, kind: i === 1 ? 'heavy' : 'rifle', hold: true, view: 140, hp: 160, acc: 1.1 }).slot = true;
        ygHoldAlive();
        for (let i = 0; i < 30; i++) enemy(rand(-125, 145), -414 + rand(-1.5, 1.5), { tag: 'dune', hold: true, view: 130, crouch: Math.random() < 0.6, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' });
        /* the beach is wider than our stretch of it (battle zone, 9-4 step 6): left and right of us the other assault sections are ashore
           on the sand fighting the same trench line, more of theirs keep coming down from the pensions and the hotels behind the coast
           road, and the whole width burns and fires. The way we go up the dune, the lanes the tanks and K808s drive, 2소대 2분대's line
           and the pension the gunships bring down are kept clear (avoid); the defenders above stay as they were (the lead fights them). */
        S.battleZone('yg', { front: -414, mortX: [-250, 250],
          enemy: { near: 16, far: 60, activeCap: 14, killP: 0.06, nearBand: [[-200, -92, -28, -3], [-68, -44, -28, -3], [18, 29, -28, -3], [49, 58, -28, -3], [110, 200, -28, -3]], farBand: [[-260, 260, -230, -76]] },
          ally: { far: 40, handoff: 22, killP: 0.15, band: [[-250, -145, 22, 58], [168, 250, 22, 58]] },
          srcBand: { enemy: [[-260, 260, -250, -80]], ally: [[-260, -150, 30, 76], [170, 260, 30, 76]] },
          sources: [[-215, 74], [-175, 76], [-240, 70], [190, 74], [230, 72], [210, 76]].map((at) => ({ side: 'ally', at })),
          avoid: [[-42, 16, -150, 90], [-20, 66, -300, -140], [-85, 105, -48, -34], [-122, -102, -50, -30], [126, 146, -50, -30], [58, 104, -95, -40],
            [-88, -72, -50, 40], [-120, -76, 38, 80], [92, 108, -50, 40], [96, 124, 38, 80], [31, 47, -50, 45], [44, 72, 38, 80], [60, 92, -45, 80], [-66, -46, 25, 80]],
          wrecks: [[-160, -42, 'truck', 1.5], [175, -44, 'truck', -1.4]], smoke: [[-150, -130], [170, -150], [-60, -210]] });
        // riflemen and MG teams on the restaurant roofs along the coast road, firing down over the dune line
        for (const s of G.ygShopPos || []) { if (Math.abs(s.x) < 26) continue; for (let k = 0; k < (Math.random() < 0.45 ? 2 : 1); k++) enemy(s.x + rand(-s.w / 3, s.w / 3), s.z + rand(-s.d / 4, s.d / 4), { y: s.y, tag: 'roof', hold: true, view: 170, crouch: Math.random() < 0.4, kind: Math.random() < 0.3 ? 'heavy' : 'rifle', acc: 0.9 }).box = [s.x - s.w / 2 + 0.9, s.x + s.w / 2 - 0.9, s.z - s.d / 2 + 0.9, s.z + s.d / 2 - 0.9]; }
        // two of their IFVs dug in on the coast road at either end of the beach, until our tanks find them
        const ifvs = [[-112, -455], [136, -455]].map(([x, z]) => new Vehicle('bmp', x, z, { team: 'enemy', armed: true, hp: 500, yaw: Math.PI, reload: 2.2, range: 160 }));
        ifvs.forEach((v, i) => S.later(20 + i * 6, () => { if (!v.alive) return; v.die(); S.sayBg('기갑 소대', i ? '우측 해안도로 장갑차 격파!' : '좌측 해안도로 장갑차 격파!', { dur: 2 }); }));
        /* the other sections fight the same fight: they hit what they shoot at, and the dune shoots back at them */
        for (let i = 0; i < 26; i++) { const a = ally(rand(-110, 120), rand(-352, -338), { hp: 90, acc: 2.6 }); beachRun(a, -392); }
        G.coverPairs = true; /* our section goes to ground two to an obstacle */
        /* 2소대 2분대 on our right: their own assault on the dune line through the open ground right of the right pillbox (the tanks
           take the gaps at x 39 and -24, the K808s run up x 100), bounding cover to cover, into the trench once the pillbox is gone */
        const right = allyTeam(S, 6, 86, -347, [[88, -366, { w: 10 }], [86, -384, { w: 9 }], [84, -398, { w: 8, gate: () => !aliveEnemies('pill52').length }], [82, -414, { w: 10 }], [76, -432, { w: 9 }], [66, -444, { w: 8 }]], { lead: 30, acc: 1.9, hp: 420 });
        /* they do not just sit in the trench: men shift along it to fresh firing spots, and when we reach the gap a section comes down from the pensions to throw us back */
        const shift = S.every(2.6, () => { const a = pick(aliveEnemies('dune').filter((e) => !e.rush && e.pos.z < -405 && e.pos.z > -425)); if (!a) return; const nx = clamp(a.pos.x + pick([-1, 1]) * rand(6, 16), -125, 145); a.goal = v3(nx, 0, -414 + rand(-1.2, 1.2)); a.home = a.goal.clone(); a.wantCrouch = false; });
        S.until(() => P.pos.z < -384).then(() => { if (G.phaseI !== 1) return; S.sayBg('윤하린 중사', '언덕 너머 역습! 펜션 쪽에서 내려온다!', { dur: 2.4 }); for (let i = 0; i < 7; i++) S.later(i * 0.45, () => { const e = enemy(rand(-46, 14), -468 + rand(-5, 5), { tag: 'dune', rush: true, acc: 0.8 }); e.state = 'combat'; e.knownPos = P.pos.clone(); }); });
        /* their other ally kills on the beach: a man of ours with a clear line drops a defender now and then, with his tracer */
        const others = S.every(2.2, () => { const us = G.actors.filter((a) => a.alive && a.team === 'ally' && (!a.name || a.fireTeam !== undefined) && a.pos.z > -430); const them = aliveEnemies('dune').filter((e) => !hiddenFromView(e.pos) || Math.random() < 0.5); if (!us.length || !them.length) return;
          const a = pick(us), e = them.sort((p, q) => p.pos.distanceTo(a.pos) - q.pos.distanceTo(a.pos))[0]; if (e.pos.distanceTo(a.pos) > 95) return; const f = a.m.muzzle ? a.m.muzzle.getWorldPosition(v3()) : a.chest(v3()); if (!rayWorld(f, e.chest(v3()).sub(f).normalize(), f.distanceTo(e.chest(v3())) - 0.6).c) { tracer(f, e.chest(v3())); SFX.shot('rifle', f); if (Math.random() < 0.55) e.hurt(999, a); } });
        G.hitMul = 0.7; G.ygShipIn = true; // we are ashore: the fleet lifts its fire inland
        if (!G.ygSky || G.ygSky.tok !== G.token) { G.ygSky = { h: ygWarSky(S), tok: G.token }; } // the background air war, from here to 청라
        // the hovercraft: tanks off first, up through the gaps in the trench line onto the coast road; then the K808s we ride on
        let hovers = G.boats && G.boats.token === G.token ? G.boats.hovers.filter((h) => h.parent === G.world) : [];
        if (hovers.length < 4) { for (const h of hovers) G.world.remove(h); hovers = [67, 116, -50, -112].map((x, i) => { const h = makeHover(); h.userData.stopZ = [-344, -338, -348, -341][i]; h.rotation.y = rand(-0.08, 0.08); h.position.set(x, Math.max(0.2, G.groundAt(x, h.userData.stopZ) + 0.3), h.userData.stopZ); G.world.add(h); return h; }); }
        for (const h of hovers) { h.position.z = h.userData.stopZ ?? -344; h.position.y = Math.max(0.2, G.groundAt(h.position.x, h.position.z) + 0.3); h.updateMatrixWorld(true); if (h.userData.ramp) h.userData.ramp.rotation.x = -2.05; } // the bow ramp down on the sand
        /* the armour drives off the craft: the height under a track is the cargo deck, then the ramp down to the sand, then the beach */
        const deckY = (h) => (x, z) => { const l = h.worldToLocal(v3(x, 0, z)), gy = G.groundAt(x, z); if (Math.abs(l.x) > 6.6 || l.z > 12.5) return gy;
          if (l.z > -12.6) return Math.max(gy, h.position.y + 1.98); if (l.z > -15.8) return Math.max(gy, h.position.y + lerp(1.98, 0.45, (-12.6 - l.z) / 3.2)); return gy; };
        const offDeck = (h, lx) => { const t = h.userData.tanks.find((m) => Math.abs(m.root.position.x - lx) < 0.5); if (t) t.root.visible = false; const s = h.localToWorld(v3(lx, 0, 0.4)), o = h.localToWorld(v3(lx, 0, -24)); return { s, o, yFn: deckY(h), yaw: h.rotation.y }; };
        const tank = (d, path) => new Vehicle('tank', d.s.x, d.s.z, { team: 'ally', armed: true, invuln: true, speed: 3.2, path: [[d.o.x, d.o.z], ...path], color: 0x4f5539, reload: 5, range: 170, accurate: true, yieldPeople: false, yFn: d.yFn, yaw: d.yaw });
        const k808 = (d, path) => { const v = S.allyBMP(d.s.x, d.s.z, d.yaw, { k808: true, invuln: true, speed: 3.2, sam: false, rpg: false, path: [[d.o.x, d.o.z], ...path] }); v.o.yieldPeople = false; v.o.yFn = d.yFn; v.pos.y = d.yFn(v.pos.x, v.pos.z); v.m.root.position.copy(v.pos); return v; };
        const [hA, hB, hC, hD] = hovers; // x 67, 116, -50, -112
        /* through the middle of each gap in the dune line (trenches and pillboxes either side), lined up well before it so the hull
           never swings wide into a pillbox: x 39 between the trench and the right pillbox, x -24 between the left pillbox and the trench */
        const col = [
          tank(offDeck(hA, -3), [[46, -376], [39, -390], [39, -455], [6.5, -458], [ygCx(-490) + 6.5, -490], [ygCx(-515) + 6.5, -515]]),
          tank(offDeck(hC, 3), [[-30, -374], [-24, -388], [-24, -455], [-6.5, -458], [ygCx(-500) - 6.5, -500], [ygCx(-530) - 6.5, -530]]),
        ];
        // the second tank on each craft follows it off and stays on the sand, firing up the beach
        S.later(6, () => { for (const [h, lx, tx] of [[hA, 3, 74], [hC, -3, -58]]) { const d = offDeck(h, lx); const v = tank(d, [[tx, -382]]); v.o.anchor = true; } });
        for (const h of [hB, hD]) for (const t of h.userData.tanks) t.root.visible = false; /* these two brought the K808s: on deck from the start, they wait their turn */
        const kk = [k808(offDeck(hB, 0), [[100, -380], [100, -455], [6.5, -456], [ygCx(-490) + 6.5, -490]]), k808(offDeck(hD, 0), [[-80, -380], [-80, -455], [-6.5, -456], [ygCx(-480) - 6.5, -480]])]; for (const v of kk) v.speed = 0;
        S.later(4, () => { for (const v of kk) { v.speed = 3.2; col.push(v); } S.later(3, () => { for (const v of col) v.speed = 6.5; }); G.ygCol = col; });
        S.later(1, () => S.radio('기갑 소대', '공기부양정 접안! 전차 하차, 모래언덕 틈으로 올라간다!', { dur: 3 }));
        // the dune MG keeps the beach pinned until the armour knocks the pillboxes out
        // mortars walking up and down the sand while we are on it: never right on top of us, often close enough to hurt, and they take our men
        const mortars = S.every(2.3, () => { if (P.pos.z < -445) return; let p = null; for (let k = 0; k < 8; k++) { const q = v3(P.pos.x + rand(-40, 40), 0, P.pos.z + rand(-40, 25)); if (Math.hypot(q.x - P.pos.x, q.z - P.pos.z) > (Math.random() < 0.2 ? 6.5 : 10)) { p = q; break; } } if (!p) return; p.y = G.groundAt(p.x, p.z);
          S.later(0.7, () => { explode(p.clone().add(v3(0, 0.4, 0)), { radius: 5, dmg: 45, size: 1.4 }); flashLight(p.clone().add(v3(0, 2, 0)), 0xffa050, 55, 90, 0.25); }); });
        const mgFire = S.every(0.08, () => { const nx = pick([-12, 52]); if (!aliveEnemies('pill' + nx).length) return; const from = v3(nx + rand(-1, 1), YG.land + 2.6, -411); const to = v3(rand(-80, 90), rand(0.2, 1.6), rand(-395, -350)); tracer(from, to, [1, 0.55, 0.3], 480); if (Math.random() < 0.15) FX.dust(to, 2, [0.6, 0.56, 0.5], 0.3); if (Math.random() < 0.18) flashLight(from, 0xffc070, 14, 34, 0.06); }); // the pillbox guns' muzzle flash lights the dune
        S.later(16, () => { for (const nx of [-12, 52]) S.later(nx < 0 ? 0 : 2.2, () => { const p = v3(nx, YG.land + 1.5, -410); explode(p, { noPlayer: true, size: 2.6, radius: 6, dmg: 900, delayed: false }); for (const a of aliveEnemies('pill' + nx)) a.hurt(9999, null); /* the crew inside goes with it (they sit up to 3 m back in the slot, outside the blast radius) */ addEmitter(p.clone().add(v3(0, 2, 0)), 'smoke', 3, 2.2); S.sayBg('기갑 소대', nx < 0 ? '좌측 토치카 격파!' : '우측 토치카 격파!', { dur: 2 }); }); });
        // the gunships' rockets bring the pension down in front of us
        S.later(24, () => { airPass('cobra', [140, 30, -150], [-200, 36, -700], { speed: 55, rockets: [[80, -474]] }); S.later(4, () => { if (G.ygPension) G.ygPension.fall(); S.sayBg('윤하린 중사', '건물 무너진다! 엎드려!', { dur: 2 }); }); });
        for (const [t, who, line] of [[5, '해병 2대대', '2대대 상륙! 을왕리 쪽 해변 확보 중!'], [13, '상륙함 통제', '2제대 출수 개시! 해안까지 4분!'], [30, '해병 2대대', '위생병! 위생병 어디 있어!']]) S.later(t, () => S.radio(who, line, { dur: 2.6 }));
        await S.lead('park', [
          [-2, -357, { run: true, say: ['박도현 중위', '장애물 뒤로! 뛰어!'], bg: true }],
          [-6, -372, { crouch: true, fight: 'dune', leave: 14, fightMax: 10 }],
          [-20, -392, { run: true, say: ['박도현 중위', '토치카 날아갔다! 언덕 틈으로!'], bg: true, until: () => !aliveEnemies('pill-12').length || G.time > 300 }],
          [-20, -420, { run: true, fight: 'dune', leave: 8, fightMax: 12 }],
          [-14, -448, { run: true }],
        ], { follow: ['lee', 'yoon', 'han'], label: '박도현 중위를 따라 해안도로로', waitDist: 16 });
        S.zoneEnd('yg'); S.stop(mgFire); S.stop(mortars); S.stop(shift); S.stop(others); G.coverPairs = false;
        // beach secured: the ships cease fire (the 율곡이이 and the fleet were still shelling)
        if (G.boats && G.boats.token === G.token && G.boats.navalFire) S.stop(G.boats.navalFire); if (G.ddFire) { S.stop(G.ddFire); G.ddFire = null; }
        S.later(1, () => S.radio('함포 통제', '해안 확보 확인. 함포 사격 중지, 사격 중지.', { dur: 2.6 }));
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos)) a.remove();
        await S.say('박도현 중위', '해안도로 확보! K808 탑승! 공항 남쪽 도로로 영종까지 밀고 간다!', { dur: 3.2 });
      },
    },
    /* --- 3. 차량 돌파: 공항 남쪽 도로 → (영종IC) → 영종국제도시 → 청라하늘대교 → 청라 --- */
    {
      setup(S) { S.player(-3, -462, 0); },
      async run(S) {
        // the column: two tanks ahead, the K808s behind; on a restart it stands ready on the road
        let col = G.ygCol && G.ygCol.every((v) => v.alive) && G.token ? G.ygCol : null;
        if (!col) { for (const v of [...G.vehicles]) if (v.team === 'ally' && !v.air) v.remove(); col = [
          new Vehicle('tank', ygCx(-515) + 6.5, -515, { team: 'ally', armed: true, invuln: true, speed: 0, color: 0x4f5539, reload: 5, range: 170, accurate: true, yieldPeople: false }),
          new Vehicle('tank', ygCx(-530) - 6.5, -530, { team: 'ally', armed: true, invuln: true, speed: 0, color: 0x4f5539, reload: 5, range: 170, accurate: true, yieldPeople: false }),
          S.allyBMP(ygCx(-490) + 6.5, -490, 0, { k808: true, invuln: true, speed: 0, sam: false, rpg: false }), S.allyBMP(ygCx(-480) - 6.5, -480, 0, { k808: true, invuln: true, speed: 0, sam: false, rpg: false })]; }
        const J = G.ygJump; G.ygJump = false;
        if (!J) { const t0 = G.time; S.obj('K808 집결 대기'); await S.until(() => col.every((v) => v.pi >= (v.path ? v.path.length : 0)) || G.time - t0 > 90); } // never re-route one still on its way up off the beach: it would turn into the pensions
        const mine = col[3]; for (const v of col) { v.o.yieldPeople = false; v.o.noDetour = true; v.stopped = true; }
        if (J) { /* admin jump: the column already on the road a few hundred metres short of 청라하늘대교, us in the hatch */
          G.ygJumped = G.token; const zs = [YG.br0 + 70, YG.br0 + 56, YG.br0 + 110, YG.br0 + 96];
          col.forEach((v, i) => { const z = zs[i], x = ygCx(z) + (i % 2 ? -6.5 : 6.5); v.pos.set(x, G.groundAt(x, z), z); v.yaw = Math.atan2(ygCx(z + 1) - ygCx(z - 1), 2); v.path = null; v.pi = 0; v.cs = 0; v.m.root.position.copy(v.pos); v.m.root.rotation.y = v.yaw; if (v.syncCol) v.syncCol(); });
          for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
          for (const a of [...G.actors]) if (a.alive && a.pos.z > YG.br0 + 260) a.remove();
          P.ride = { obj: mine.m.root, off: [0.45, 2.05, 1.0] }; P.yaw = mine.yaw; P.pitch = -0.05;
        } else {
        for (const k of ['park', 'yoon']) giEmbark(S, S.sq[k], mine); for (const k of ['lee', 'han']) giEmbark(S, S.sq[k], col[2]);
        await giBoard(S, mine, [0.45, 2.05, 1.0]); }
        S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = 2;
        for (const a of G.actors) if (a.alive && a.team === 'ally' && hiddenFromView(a.pos)) a.remove();
        G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
        // drive: every vehicle down its lane to a given z, keeping its place in the column
        const side = (v) => v.pos.x - ygCx(v.pos.z) < 0, lanes = col.map((v) => (side(v) ? -6.5 : 6.5)), order = col.map((v) => col.filter((o) => side(o) === side(v) && o.pos.z < v.pos.z).length);
        /* down the lane, following the road's bends: a point every 12 m on the curve */
        const driveTo = (z, sp = 9) => col.forEach((v, i) => { const end = z + order[i] * 22, pts = []; for (let zz = v.pos.z - 12; zz > end; zz -= 12) pts.push(v3(ygCx(zz) + lanes[i], 0, zz)); pts.push(v3(ygCx(end) + lanes[i], 0, end)); v.path = pts; v.pi = 0; v.speed = sp; v.stopped = false; });
        S.obj('인천공항 남쪽 도로 돌파 — 영종으로');
        S.env({ fogD: 0.0013 }); driveTo(YG.end - 10); // one run, airport road to 청라, no cut on the way
        if (!J) {
        S.hint('K808 해치 기관총 · 매복조를 하나라도 쓰러뜨리면 후속 차량이 처리해요 · <kbd>3</kbd> 대공미사일', 6);
        // cover where the ambushes wait: wrecks on the verge, the airport's ground equipment behind the fence
        const grp = [[16, -660, 4], [-34, -800, 5], [17, -960, 4], [-34, -1120, 5], [17, -1330, 5]].map(([x, z, n]) => { const c = ygCx(z); carProp(c + Math.sign(x) * (Math.abs(x) - 1.6), z + 6, 0.3 + ygYaw(z), 0x4a5560, true); if (x > 0) carProp(c + x + 2, z + 9.5, -0.2 + ygYaw(z), 0x6a2a2a, true, true); return { x: c + x, z, n, w: 1.4 }; });
        const amb = ambushRun(S, mine, grp);
        S.later(3, () => S.radio('사령부', '쌍룡-고성, 해안 확보. 동부 축선 순조롭다.', { dur: 2.8 }));
        S.until(() => mine.pos.z < -560).then(() => { S.sayBg('윤하린 중사', '왼쪽! 인천공항입니다… 다 불타고 있습니다.', { dur: 2.8 }); ygTransportRun(S); });
        S.until(() => mine.pos.z < -900).then(() => S.threat('heli', { x: -500, z: -1300, path: [[-200, 40, -1100], [-60, 36, -950], [60, 40, -1150], [-40, 38, -1300]], line: '공격 헬기! 활주로 쪽입니다!' }));
        S.until(() => mine.pos.z < -1180).then(() => S.sayBg('리선우 병장', '오른쪽 저 유리 건물… 파라다이스시티 아닙네까?', { dur: 2.6 }));
        await S.until(() => mine.pos.z < YG.air1 + 20);
        S.stop(amb);
        // no cut: the column runs straight on from the airport road into 영종국제도시
        S.radio('박도현 중위', '영종 시가지다. 고층 아파트 옥상 조심해라!', { dur: 2.8 });
        /* the town: their infantry dug in round the crossing, packed along both pavements, in the shop fronts and behind wrecks and
           sandbags — the column slows to a crawl through it and the hatch gun does the work (no air strike, no halt) */
        const kz = YG.barr, kc = ygCx(kz);
        for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = kz + 30 - k * 20, x = kc + s * rand(15.5, 17); sandbags(x, z, 4, Math.PI / 2); }
        ygHoldAlive(); for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, z = kz + rand(-40, 45), x = ygCx(z) + s * rand(16.5, 30); enemy(x, z, { tag: 'kz', hold: Math.random() < 0.7, view: 150, crouch: Math.random() < 0.5, kind: Math.random() < 0.25 ? 'heavy' : 'rifle', acc: 0.8 }); }
        S.until(() => mine.pos.z < kz + 150).then(() => { S.sayBg('윤하린 중사', '교차로에 적 보병 다수! 양쪽 인도입니다!', { dur: 2.4 }); for (const v of col) v.speed = 4.5; });
        S.until(() => mine.pos.z < kz - 60 || (aliveEnemies('kz').length < 4 && mine.pos.z < kz + 40)).then(() => { for (const v of col) v.speed = 10; S.sayBg('박도현 중위', '뚫었다! 다리까지 밟아!', { dur: 2.2 }); });
        const amb2 = ambushRun(S, mine, [[30, -1640, 4], [-30, -1760, 4]].map(([x, z, n]) => ({ x: ygCx(z) + x, z, n, w: 1.4 })));
        S.until(() => mine.pos.z < kz - 80).then(() => { S.stop(amb2); for (const a of aliveEnemies('kz')) if (hiddenFromView(a.pos)) a.remove(); });
        }
        // 청라하늘대교: never stop; 세종대왕 in the channel firing over us at the 청라 shore; the deck charges at the second tower
        S.until(() => mine.pos.z < YG.br0 + 200).then(() => S.obj('청라하늘대교 돌파 — 청라로'));
        const fleet = ygFleet(S, mine), sj = fleet.sj; // 세종대왕 and her escorts sailing in through the strait
        S.until(() => mine.pos.z < YG.br0 + 60).then(() => S.env({ fogD: 0.0011 }));
        const bridgeBar = ygBarricade(-2610); G.ygBridgeBar = bridgeBar;
        S.until(() => mine.pos.z < YG.pyl - 60).then(() => S.threat('heli', { x: 600, z: -3200, path: [[200, 70, -2900], [60, 60, -2700], [-120, 70, -2900], [40, 66, -3100]], line: '공격 헬기! 다리 오른쪽입니다!' }));
        const amb3 = ambushRun(S, mine, [[12, -2470, 4]].map(([x, z, n]) => { carProp(Math.sign(x) * 12.6, z + 6, 0.2, 0x777777, true); return { x, z, n, w: 1.2 }; }));
        // the engineers' covering party already on the deck beyond the barricade, dug in round the first tower
        ygHoldAlive(); const D = YG.deck; for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * rand(2, 12.8), z = rand(-2622, -2690); enemy(x, z, { y: D + 0.05, tag: 'deck', hold: Math.random() < 0.75, view: 160, crouch: Math.random() < 0.5, kind: Math.random() < 0.3 ? 'heavy' : 'rifle' }); }
        for (const [x, z] of [[-9, -2628], [6, -2632], [-4, -2660], [10, -2668]]) sandbags(x, z, 3.2, 0);
        // as the column comes onto the bridge, 영종대교 off to the left goes up
        // out over the water, the patrol boats tear past on our left towards 영종대교 — eyes follow them — and then it goes
        await S.until(() => mine.pos.z < YG.br0 - 50);
        G.ygPkgRun = true; await S.wait(2.2);
        await S.say('한지운 하사', '야 저거 보이냐? 해군이다 해군 ㅋㅋ 땅개들이 해군을 보다니', { dur: 3.4 });
        ygYjCollapse(S);
        await S.wait(3.6);
        await S.say('한지운 하사', 'ㅁ...뭐야... 씨발...', { dur: 2.6 });
        await S.radio('인천상륙작전사령부', '선봉 제대 수신하라! 퇴각 중인 적이 교량 폭파를 개시해 방금 영종대교가 완파되었다! 청라하늘대교 하부 거더에도 시한식 폭약이 확인된다! 즉시 하차해 폭약을 해체하거나, 불가능할 시 교량 밖으로 즉시 후퇴하라, 이상!', { dur: 9 });
        driveTo(-2586, 9);
        await S.until(() => mine.pos.z < -2540 && (mine.cs || 0) < 0.4 || mine.pi >= mine.path.length);
        S.stop(amb3); S.take('k21mg'); await giDismount(S, mine);
        { const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' }, b = mine.pos.clone().add(v3(Math.sin(mine.yaw) * 6, 0, Math.cos(mine.yaw) * 6));
          squad(S, ['park', 'lee', 'yoon', 'han'].map((k, i) => ({ key: k, name: names[k], x: b.x + (i - 1.5) * 1.3, z: b.z + rand(-0.5, 0.5), o: { y: D + 0.05 } }))); followMode(S, ['park', 'han', 'lee', 'yoon']); }
        await S.say('박도현 중위', '후퇴는 없다, 우리가 뚫는다! 상판 엄호 병력을 제압하겠다! 전원 엄폐하고 사격 개시!', { dur: 3.6 });
        // nobody goes below until every one of them on the deck is down
        /* the section off the K808 behind ours goes up the right side of the deck while we take the left: a fight on both sides of the road */
        { const b2 = mine.pos.clone().add(v3(Math.sin(mine.yaw) * 14, 0, Math.cos(mine.yaw) * 14)); allyTeam(S, 4, 9.5, b2.z, [[10, -2606, { w: 4 }], [9.5, -2622, { w: 4 }], [9, -2640, { w: 4 }], [8.5, -2660, { w: 4 }]], { y: D + 0.05, lead: 26, acc: 1.8, hp: 150, until: () => !aliveEnemies('deck').length }); }
        const cnt = S.every(0.5, () => { const n = aliveEnemies('deck').length; S.obj(`상판 적 엄호 병력 제압 (남은 적 ${n})`); if (!n) return true; });
        bridgeBar.blow(); /* the column's lead tank shoves the barricade aside as we dismount */
        await S.until(() => aliveEnemies('deck').length === 0);
        S.stop(cnt); S.stop(regen);
        await S.say('박도현 중위', '상판 적 병력 제압 완료! 점검 계단을 타고 하부 거더 구조물로 하강한다, 이상!', { radio: true, dur: 3.6 });
        // down the inspection ladder: both hands on the rails, hand under hand
        // the squad holds the deck at the barricade; nobody follows us onto the ladder
        for (const k of ['park', 'han', 'lee', 'yoon']) { const a = S.sq[k]; if (a && a.alive) { a.follow = null; a.hold = true; S.route(a, [[rand(-6, 6), rand(-2620, -2632)]]); } }
        const U = YG_UD; await S.use(v3(14.4, U.top + 1, U.lz), '난간 틈의 점검 사다리로 하강', 2.6);
        await ygLadder(S, U.top, U.y, -1);
        S.player(14.9, U.lz - 1.4, Math.PI / 2, U.y + 0.02); S.flashlight(true);
        await S.radio('박도현 중위', '서한준, 하부는 시야가 없다. 소리 듣고 찾아라. 시간 없다!', { dur: 3.2 });
        // the charges: the beeping quickens as you close on them and as the clock runs down; hold E to work the wiring
        await ygDefuse(S);
        await S.say('박도현 중위', '하부 거더 및 교각 폭약 해체 완료! 기폭 회로 완전 차단했다! 교량 하중 이상 무, 후속 기갑여단 통과하라, 이상!', { radio: true, dur: 5.2 });
        S.music('advance'); G.bossMusic = true; G.musicMin = 0.8;
        await S.use(v3(14.9, U.y + 1, U.lz), '사다리로 상판 복귀', 2.2); S.flashlight(false);
        await ygLadder(S, U.y, U.top, 1);
        S.player(13.6, -2648.5, Math.PI / 2 - 0.5, U.top); // the fleet keeps firing on 청라's shore through what follows
      },
    },
    /* --- 4. 청라하늘대교 위: 기갑여단 통과 --- */
    {
      setup(S) { S.player(13.2, -2648, Math.PI / 2 - 0.5, YG.deck + 0.1); },
      async run(S) {
        G.ygUnder = false; handsSet(null); if (G.ygBridgeBar) G.ygBridgeBar.blow();
        { const B = G.yjBridge; if (B && !B.down) { B.down = true; B.mid.visible = false; B.broken.visible = true; B.t2.rotation.x = 1.42; B.t2.position.y = -6; G.yjDownT = G.time - 200; } } // restarted here: 영종대교 is already down
        S.obj(''); G.hitMul = 1; for (const a of aliveEnemies()) a.remove();
        // what is left of our column drives on to 청라 first, then the brigade comes over the bridge we kept: K2s, K9s, the K808s and K21s
        for (const v of G.vehicles) if (v.alive && v.team === 'ally' && !v.air) { v.path = [v3(v.pos.x, 0, YG.end - 1200)]; v.pi = 0; v.speed = 12; v.stopped = false; v.o.noDetour = true; }
        const lanes = [-10, -4, 4, 8.2], kinds = ['tank', 'k9', 'k808', 'tank', 'k21', 'tank'];
        lanes.forEach((lx, li) => { for (let k = 0; k < 6; k++) S.later(k * 2.4 + li * 0.6, () => { const z = -2260 - rand(0, 10), kind = kinds[(k + li) % kinds.length], path = [[lx, YG.end - 600]];
          const v = kind === 'k808' || kind === 'k21' ? S.allyBMP(lx, z, 0, { k808: kind === 'k808', invuln: true, speed: 12, sam: false, rpg: false, armed: false, path }) : new Vehicle('tank', lx, z, { team: 'ally', armed: false, invuln: true, speed: kind === 'k9' ? 11 : 12, path, k9: kind === 'k9', color: 0x5c6046, yieldPeople: false });
          v.o.noDetour = true; v.o.yieldPeople = false; }); });
        // and over it all the helicopters, flight after flight, low
        for (let f = 0; f < 5; f++) S.later(4 + f * 3, () => { for (let k = 0; k < 4; k++) S.later(rand(0, 1.2), () => { const x = -120 + f * 50 + k * 14 + rand(-6, 6), y = 55 + k * 5 + f * 4 + rand(-4, 4); new Vehicle('heli', x, -2150 - k * 18 - rand(0, 20), { team: 'ally', armed: false, invuln: true, y, path: [[x + rand(-15, 15), y + rand(-5, 5), -2700], [x * 0.6 + rand(-30, 30), y + 10 + rand(-8, 8), -4200]], speed: rand(39, 45) }); }); });
        S.later(9, () => { for (let i = 0; i < 4; i++) S.later(i * 0.5, () => jetPass([-80 + i * 40, 110, -1900], [-40 + i * 40, 140, -4800], { speed: 260, noPlayer: true, dmg: 0 })); });
        await S.wait(26);
        await S.radio('인천상륙작전사령부', '전 제대 내륙 상륙 후 재정비하라. 다음 목표는 서울이다.', { dur: 4.4 });
        await S.wait(1.5);
        await S.fade(1, 3.5);
      },
    },
  ],
});
/* down or up the inspection ladder: hand over hand on the rails, the view going down (dir -1) or up (+1) the rungs */
async function ygLadder(S, y0, y1, dir) {
  const U = YG_UD, a = new THREE.Object3D(); a.position.set(U.lx + 0.36, 0, U.lz); G.world.add(a); // outside the deck's edge, face to the rungs
  P.ride = { obj: a, off: [0, y0, 0] }; P.locked = true; P.noFire = true; P.yaw = Math.PI / 2; P.pitch = dir < 0 ? -0.35 : 0.35;
  handsSet('ladder'); HANDS.dir = dir; SFX.metal(a.position.clone().add(v3(0, y0, 0)));
  if (dir < 0) G.ygUnder = true;
  await S.tween(Math.abs(y1 - y0) / 1.3, (k) => { P.ride.off[1] = lerp(y0, y1, k); if (Math.random() < 0.04) SFX.metal(a.position.clone().add(v3(0, P.ride.off[1], 0))); });
  if (dir > 0) G.ygUnder = false;
  handsSet(null); P.ride = null; P.locked = false; P.noFire = false; G.world.remove(a);
}
/* the defusal. Find it by ear and by its light, in the dark between the girders, against the clock. Then hold E: nine seconds of
   working the loom, and as you work it fights you — the beeping louder and faster, the lights flashing harder, the edges of the
   screen pulsing red — until it is screaming like the second before it goes; then the snip, and silence. Let go and you lose ground */
async function ygDefuse(S) {
  const B = G.ygBomb, T = 80, HOLD = 9; let prog = 0, holding = false, acc = 0, done = false, lt = G.time;
  S.obj('기폭 장치를 찾아 해체 — 경고음을 따라가라'); G.objPos = G.testMode ? B.pos.clone() : null; /* no marker: find it by ear (the test bot gets one) */ G.timerEnd = G.time + T; G.timerLabel = '기폭까지';
  const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;bottom:26%;transform:translateX(-50%);width:300px;height:12px;border:1px solid rgba(255,255,255,.6);background:rgba(0,0,0,.4);z-index:9;display:none'; const fill = document.createElement('div'); fill.style.cssText = 'height:100%;width:0;background:#e8c040'; bar.appendChild(fill);
  const lab = document.createElement('div'); lab.style.cssText = 'position:absolute;left:0;right:0;top:-22px;text-align:center;font:600 13px var(--f-mono);color:#fff;text-shadow:0 1px 2px #000'; lab.textContent = 'E 길게 눌러 배선 절단'; bar.appendChild(lab); document.body.appendChild(bar);
  const red = document.createElement('div'); red.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;background:radial-gradient(ellipse at center, rgba(255,0,0,0) 45%, rgba(220,0,0,.75) 100%)'; document.body.appendChild(red);
  const lite = holdLight(); if (lite) { lite.position.copy(B.pos).add(v3(0, 0.6, 0.6)); lite.color.set(0xff2010); lite.distance = 9; lite.decay = 2; }
  let found = false;
  try {
    await S.until(() => {
      const dt = Math.max(0, G.time - lt), left = G.timerEnd - G.time; lt = G.time; const d = P.pos.distanceTo(B.pos), near = d < 2.4;
      if (left <= 0) return true;
      if (!found && d < 9) { found = true; S.sayBg('서한준', '찾았다… 교좌 옆이다!', { dur: 2 }); S.obj('기폭 장치 해체 — 장치 앞에서 E 길게 누르기', B.pos); }
      // the pips: quicker as you get close and as the clock runs down; once you are working the wires, louder and quicker still
      const urg = Math.min(1, clamp(1 - d / 40, 0, 1) * 0.5 + clamp(1 - left / T, 0, 1) * 0.3 + prog * 0.9), iv = lerp(1.0, 0.035, urg); acc += dt;
      if (acc >= iv) { acc = 0; tone({ dur: Math.min(0.08, iv * 0.6), f: 2300 + urg * 1100, type: 'square', gain: 0.04 + urg * 0.22 }); B.led.visible = true; B.beacon.visible = true; if (lite) lite.intensity = 1 + urg * 5; }
      else if (acc > Math.min(0.05, iv * 0.5)) { B.led.visible = false; B.beacon.visible = false; if (lite) lite.intensity = 0.1; }
      red.style.opacity = (prog > 0 ? prog * 0.85 * (0.55 + 0.45 * Math.abs(Math.sin(G.time * (6 + prog * 18)))) : 0).toFixed(3);
      if (prog > 0.6 && Math.random() < prog * 0.1) G.shake += 0.03;
      const want = near && (K.KeyE || G.testMode);
      if (want && !holding) { holding = true; handsSet('defuse'); } if (!want && holding) { holding = false; handsSet(null); }
      bar.style.display = near ? 'block' : 'none';
      prog = holding ? Math.min(1, prog + dt / HOLD) : Math.max(0, prog - dt * 0.12); HANDS.k = prog;
      if (holding && Math.random() < 0.12 + prog * 0.3) particle({ add: true, x: B.pos.x + rand(-0.1, 0.1), y: B.pos.y + 0.2, z: B.pos.z + 0.1, vx: rand(-1, 1), vy: rand(0, 1.5), vz: rand(0, 1), life: 0.25, size: 0.05, color: [1, 0.6, 0.3] });
      fill.style.width = (prog * 100).toFixed(0) + '%'; fill.style.background = prog > 0.75 ? '#e84030' : '#e8c040';
      if (prog >= 1) { done = true; return true; } });
  } finally { bar.remove(); red.remove(); G.timerEnd = null; }
  handsSet(null); if (lite) releaseLight(lite);
  if (!done) { explode(B.pos.clone(), { size: 8, radius: 14, dmg: 999 }); S.fail('청라하늘대교 폭파 — 기폭 장치를 해체하지 못했습니다'); return; }
  // the snip: a blue spark, the display dies — and then nothing; the quiet is the loudest thing yet
  for (let i = 0; i < 30; i++) particle({ add: true, x: B.pos.x, y: B.pos.y + 0.25, z: B.pos.z + 0.1, vx: rand(-2, 2), vy: rand(0, 3), vz: rand(-0.5, 2), life: rand(0.2, 0.5), size: 0.06, color: [0.5, 0.75, 1] });
  flashLight(B.pos.clone().add(v3(0, 0.3, 0.3)), 0x80b0ff, 8, 6, 0.25); SFX.metal(B.pos); B.led.visible = false; B.beacon.visible = false; B.lcd.material.color.set(0x111111);
  S.obj(''); await S.wait(1.6);
}

/* admin (Ctrl+O+P) T in 인천: straight to the run onto 청라하늘대교, already in the hatch; 영종대교 goes up within about 15 seconds */
addEventListener('keydown', (e) => {
  if (!G.mission || G.mission.id !== 'm9' || !G.admin || e.code !== 'KeyT' || e.repeat || G.mode !== 'play' || G.paused) return;
  if (G.phaseI > 2 || G.ygJumped === G.token) return;
  G.ygJump = true; G.ygCol = null; toast('영종대교 붕괴 직전으로 이동'); startMission(G.missionIdx, 2);
}, true);
