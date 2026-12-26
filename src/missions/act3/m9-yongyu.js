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
  flashLight(from, 0xffa050, 60, 160, 0.2); if (!airBlow('navy-gun', from, { ref: 420, gain: 1.25, delay: Math.min(0.7, from.distanceTo(camera.position) / 1100), rate: rand(0.96, 1.04) })) SFX.shot('cannon', from);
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
/* the hovercraft, empty, go back for the second wave: the ramp comes up first, the fans spool up and the skirt fills (she rises off the
   sand in her own dust), she backs off the beach the way she came, swings her bow round to seaward while still sliding astern, as a craft
   on air does, and runs out to the ships. One after another, each at her own pace. After a start at the beach they are put there first */
const YG_HOV = [[67, -344], [116, -338], [-50, -348], [-112, -341]];
function ygHoverPark() {
  if (!G.ygHov || G.ygHov.tok !== G.token) G.ygHov = { tok: G.token, L: YG_HOV.map(([x, z]) => { const h = makeHover(); h.rotation.y = rand(-0.08, 0.08); h.position.set(x, Math.max(0.2, G.groundAt(x, z) + 0.3), z); h.userData.ramp.rotation.x = -2.05; for (const t of h.userData.tanks) t.root.visible = false; G.world.add(h); return h; }) };
}
function ygHoverOut(S) {
  ygHoverPark(); const L = G.ygHov.L; if (L.gone) return; L.gone = true;
  [0.4, 7.5, 3.2, 11].forEach((t0, i) => { const h = L[i]; if (!h || !h.parent) return; const u = h.userData, p = h.position, tok = G.token, y0 = p.y, yaw0 = h.rotation.y, dir = [1, -1, 1, -1][i], tR = rand(4.4, 5.4), r0 = u.ramp.rotation.x, vmax = rand(15, 18), snd = makeLoop('tilt');
    let t = -t0, fan = 6, vz = 0, w = 0, yaw = 0, lift = 0; h.out = true;
    G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') { snd.stop(); return true; } t += dt;
      const up = clamp(t / tR, 0, 1), k = up * up * (3 - 2 * up), go = t - tR - 1.4; /* she does not stir until the ramp is home */
      u.ramp.rotation.x = r0 * (1 - k) + (up >= 1 ? Math.exp(-(t - tR) * 5) * Math.sin((t - tR) * 22) * 0.02 : 0);
      fan = damp(fan, t < tR - 1.2 ? 9 : go < 0 ? 24 : 34, 0.7, dt); u.fan0.rotation.z += dt * fan; u.fan1.rotation.z += dt * fan; lift = damp(lift, t > tR - 1 ? 0.5 : 0, 0.9, dt);
      if (go > 0) { const turn = clamp((p.z + 306) / 14, 0, 1), left = Math.PI - yaw, want = turn * Math.min(0.3, left * 0.55); w = damp(w, want, 0.9, dt); yaw = Math.min(Math.PI, yaw + w * dt); /* clear of the shallows she comes about */
        const ahead = clamp((yaw - 2.2) / 0.9, 0, 1); vz = damp(vz, lerp(yaw > 0.4 ? 6.5 : 4.6, vmax, ahead), ahead > 0 ? 0.28 : 0.42, dt); p.z += vz * dt; }
      const wet = clamp((p.z + 338) / 18, 0, 1), gy = Math.max(0.2, G.groundAt(p.x, p.z) + 0.3); p.y = damp(p.y, lerp(gy, 0.2, wet) + lift * (1 - wet * 0.6) + Math.sin(t * 1.7 + i) * 0.05 * (0.3 + wet), 3, dt);
      h.rotation.y = yaw0 * (1 - yaw / Math.PI) + dir * yaw; h.rotation.z = damp(h.rotation.z, dir * w * 0.12 + Math.sin(t * 1.1 + i * 2) * 0.006 * wet, 1.4, dt); h.rotation.x = damp(h.rotation.x, (go > 0 && yaw < 1 ? -0.012 : 0.01) * Math.min(1, vz / 5) + Math.sin(t * 1.4 + i) * 0.006 * wet, 1.2, dt);
      snd.at(p, 75, 0.55 * clamp(fan / 30, 0.2, 1));
      if (t > tR - 1.5 && wet < 1 && p.distanceTo(camera.position) < 420 && Math.random() < dt * 30) { const s = Math.random() < 0.5 ? -1 : 1, a = h.rotation.y, lx = s * 9.5, lz = rand(-12, 13), c = Math.cos(a), q = Math.sin(a), sand = 1 - wet; particle({ x: p.x + lx * c + lz * q, y: gy + 0.2, z: p.z - lx * q + lz * c, vx: s * c * rand(4, 9), vy: rand(0.6, 2.2), vz: -s * q * rand(4, 9) + rand(-1, 1), life: rand(1.2, 2.2), size: rand(1.2, 2), size1: rand(4.5, 7), alpha: 0.32, color: [lerp(0.88, 0.7, sand), lerp(0.91, 0.64, sand), lerp(0.93, 0.52, sand)], drag: 1.3 }); }
      if (p.z > 230 && p.distanceTo(camera.position) > 700) { snd.stop(); G.world.remove(h); return true; } }); });
}
/* a barricade across the road the column cannot pass until it is blown away: kept off the static mesh so it can go */
function ygBarricade(z, o = {}) {
  const items = [], cols = [], ox = o.ox ?? 0, y = G.groundAt(ox, z);
  const add = (geo, m, px, py, pz, ry = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(px + ox, py, pz); me.rotation.y = ry; me.castShadow = true; G.world.add(me); items.push(me); return me; };
  const put = (k, px, py, pz, ry) => { const me = ygHulk(k); me.position.set(px + ox, py, pz); me.rotation.y = ry; G.world.add(me); items.push(me); };
  for (let x = -13; x <= 13; x += 2.6) { if (Math.abs(x) < 0.6) continue; add(boxGeo(2.4, 0.9, 0.6, 2), MT.concrete(), x, y + 0.45, z); }
  for (const [x, r] of [[-8, 0.5], [7, -0.3]]) put(0, x, y + 1.6, z - 4, r); // two burnt-out buses slewed across
  for (const [x, r, k] of [[-3, 0.8, 1], [3.5, -0.6, 2]]) put(k, x, y + 0.7, z - 2.6, r);
  cols.push(addCollider(ox - 14, y, z - 10, ox + 14, y + 3.2, z + 0.4, { bullet: false })); for (const m of items) shotCells(m, cols); /* nobody walks through; a round goes over the concrete and between the wrecks */
  if (o.fire) addEmitter(v3(ox, y + 1.5, z - 3), 'fire', 2, 16);
  return { z, items, cols, alive: true, blow(fast) { if (!this.alive) return; this.alive = false; if (ygDeckY(z) !== null) { ygBarBlast(this, fast); return; } for (const c of cols) { removeCollider(c); } for (const m of items) G.world.remove(m);
    for (const x of [-16.5, 16.5]) for (let k = 0; k < 3; k++) rubble(ox + x + rand(-0.8, 0.8), z - 2 - k * 3, rand(0.8, 1.2)); /* heaped on the verges, the lanes clear */ addEmitter(v3(ox, y + 2, z - 3), 'smoke', 4, 2.4); } };
}
/* the airlift: an Il-76 that has been sitting on the runway threshold all along, engines turning, beacon flashing. When we reach the
   airport road it starts its roll; gear down all the way. A pair of our KF-21s come in low off the sea and the leader's missile — its
   trail drawn across the sky — goes into the port outer engine. The engine burns and trails black; the dead wing drops, the aircraft
   slews left off the runway, sinks, and flies into the 공항신도시 tower block: a fireball, the floors above the impact lean over
   and slump, the block burns under its own column of smoke */
/* a heavy jet leaving the ground, for whoever flies one: k = { v, ga, pi, air } carried between frames. It gathers speed with all wheels
   down, the nose comes up first while the main wheels still roll, only then does it lift, and the climb steepens slowly from nothing.
   Returns the distance it runs forward this frame; moves p.y and the nose. */
const AC_VR = 36, AC_VL = 46;
function acRoll(k, p, m, dt, acc = 6.2) {
  k.v = Math.min(76, (k.v || 0) + acc * (k.air ? 0.45 : 1) * dt); if (!k.air && k.v > AC_VL && (k.pi || 0) > 0.1) k.air = true;
  k.gv = damp(k.gv || 0, k.air ? 0.062 : 0, 1.6, dt); k.ga = Math.min(0.2, (k.ga || 0) + k.gv * dt); const want = k.air ? Math.max(0.13, Math.min(0.26, k.ga + 0.09)) : k.v > AC_VR ? 0.13 : 0; k.pv = damp(k.pv || 0, clamp((want - (k.pi || 0)) * 1.4, -0.09, 0.09), 2.4, dt); k.pi = (k.pi || 0) + k.pv * dt;
  p.y += k.v * Math.sin(k.ga) * dt; m.rotation.x = k.pi; k.bob = k.air ? 0 : Math.sin(k.v * 0.9 + p.z * 0.4) * 0.018 * Math.min(1, k.v / 20); return k.v * Math.cos(k.ga) * dt;
}
function ygTransportPark(o = {}) {
  const m = makeTransportMesh({ gear: true }).root; m.userData.noGuard = true; /* the helicopters' guard would push it straight up off the runway */ const p = v3(o.x ?? YG.rx - 110, YG.land + 3.2, o.z ?? -606); m.rotation.y = o.yaw || 0; m.position.copy(p); m.rotation.order = 'YXZ'; G.world.add(m);
  // the red anti-collision beacons, top and belly
  const bm = new THREE.MeshBasicMaterial({ color: 0xff2a1a }); const bcn = []; for (const y of [3.85, -2.95]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), bm); b.position.set(0, y, 2); m.add(b); bcn.push(b); }
  const st = { m, p, go: false, snd: makeLoop('engine'), bcn }; st.snd.set(o.hush ? 0.15 : 0.3, 0, 18); const tok = G.token;
  G.updaters.push(() => { if (G.token !== tok) { st.snd.stop(); return true; } if (st.go) return true; const on = (G.time % 1.2) < 0.12; for (const b of bcn) b.visible = on; st.snd.at(p, 120, 1.2, 18 + Math.sin(G.time * 0.7) * 0.5); });
  return st;
}
function ygTransportRun(S, o = {}) {
  const st = G.ygIl && G.ygIl.m.parent ? G.ygIl : ygTransportPark(); st.go = true; G.ygIl = st;
  const m = st.m, p = st.p, snd = st.snd, T = G.ygTower; snd.set(0.5, 0, 26);
  const roar = airVoice('roar', { loop: true, ref: 320 }); let fall = null, inb = null, up = null, wt = 0, fallT = 9.2; /* its own sounds (08d): the engines, then the missile, the hit and the burning fall, all from where it is */
  const engL = v3(-15.7, 1.0, -3.8); // port outer engine, in the plane's own frame
  const tk = { v: 4 }; let v = 4, t = 0, hit = 0, y0 = 0, d0 = 0, pr = null, launched = false, done = false, yawV = 0;
  // the fighters: coming up fast from BEHIND it, down the same runway heading, so the missile goes the way they are flying (2026-12-24 user)
  const jets = ((G.ap && G.ap.jets) || [0, 1].map(() => { const j = makeJetMesh(); j.root.scale.setScalar(1.05); j.root.visible = false; G.world.add(j.root); return j; })).map((j, k) => ({ j, k, vy: 0, roll: 0 }));
  let jt = -1; const JS = 235;
  /* straight and level behind it; once past, the leader pulls up and rolls away left, his wingman right */
  const fly = (dt) => { if (jt < 0) return; jt += dt; for (const q of jets) { const r = q.j.root; if (!r.visible) continue; if (hit && r.position.z < p.z - 60) { q.vy = Math.min(105, q.vy + dt * 46); q.roll = Math.min(1.15, q.roll + dt * 0.9); }
      const s = q.k ? 1 : -1; r.position.x += s * q.roll * 62 * dt; r.position.y += q.vy * dt; r.position.z -= JS * dt; r.rotation.order = 'YXZ'; r.rotation.set(Math.atan2(q.vy, JS), -s * q.roll * 0.27, -s * q.roll); if (q.voice) q.voice.update(r.position, dt); if (r.position.z < -3600 || r.position.y > 900) { r.visible = false; if (q.voice) { q.voice.stop(); q.voice = null; } } } };
  const fire = () => { const e = m.localToWorld(engL.clone()); for (let k = 0; k < 3; k++) particle({ add: true, x: e.x + rand(-1, 1), y: e.y + rand(-0.5, 0.5), z: e.z + rand(-1, 1), vy: rand(0.5, 2), life: rand(0.25, 0.55), size: rand(3, 5), size1: 1, alpha: 1, color: [1, 0.7, 0.3], color1: [0.9, 0.2, 0.02] });
    particle({ x: e.x, y: e.y, z: e.z, vx: rand(-0.5, 0.5), vy: rand(0.5, 1.5), vz: rand(-0.5, 0.5), life: rand(8, 12), size: 3, size1: 13, alpha: 0.8, color: [0.08, 0.07, 0.06], color1: [0.22, 0.21, 0.2], drag: 0.5 });
    if (Math.random() < 0.05) { const d = new THREE.Mesh(new THREE.BoxGeometry(rand(0.4, 1.4), 0.1, rand(0.4, 1.2)), MT.burnt()); d.position.copy(e); G.world.add(d); const dv = v3(rand(-4, 4), rand(-2, 3), rand(-2, 6)); let a = 0; G.updaters.push((d2) => { a += d2; dv.y -= 9.8 * d2; d.position.addScaledVector(dv, d2); d.rotation.x += d2 * 5; if (d.position.y < YG.land || a > 8) { G.world.remove(d); return true; } }); } };
  const impact = (at) => { done = true; G.ygIlDown = true; G.world.remove(m); snd.stop(); if (roar) roar.stop(0.02); if (fall) fall.stop(0.02); const own = airBlow('crash', at, { gain: 2.6, ref: 800 }); S.later(3, () => duckSfx(1, 3));
    // the fireball: a ripple of blasts through the floors, an orange ball rolling up into black, the whole block lit
    for (let k = 0; k < 5; k++) S.later(k * 0.22, () => { const q = at.clone().add(v3(rand(-8, 8), rand(-6, 6), rand(-6, 6))); explode(q, { noPlayer: true, size: k ? 11 : 20, dmg: 0, vdmg: 0, mute: own }); if (!own) SFX.explosion(q, k ? 2.5 : 4); });
    flashLight(at, 0xff9a40, 700, 1500, 1.1); G.shake += 0.35;
    for (let i = 0; i < 70; i++) { const a = rand(0, TAU), up = rand(-0.3, 1); particle({ add: i < 30, x: at.x + rand(-6, 6), y: at.y + rand(-6, 6), z: at.z + rand(-6, 6), vx: Math.cos(a) * rand(6, 22) + 8, vy: up * rand(6, 18), vz: Math.sin(a) * rand(6, 22), life: rand(2, 5), size: rand(16, 34), size1: rand(48, 84), alpha: 0.9, color: i < 30 ? [1, 0.6, 0.2] : [0.12, 0.1, 0.09], color1: [0.15, 0.13, 0.12], drag: 1.3, grav: -1 }); }
    // wreckage and concrete thrown out of the far side and down the face
    for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(boxGeo(rand(0.6, 3), rand(0.3, 1.5), rand(0.6, 3)), i % 2 ? MT.burnt() : MT.concrete()); d.position.copy(at); G.world.add(d); const dv = v3(rand(-22, 4), rand(-2, 14), rand(-12, 12)); let a = 0;
      G.updaters.push((d2) => { a += d2; dv.y -= 9.8 * d2; d.position.addScaledVector(dv, d2); d.rotation.x += d2 * 3; d.rotation.z += d2 * 2; if (d.position.y < YG.land + 0.3) { d.position.y = YG.land + 0.3; if (Math.random() < 0.3) addEmitter(d.position.clone(), 'fire', 0.8, 12, 30); return true; } if (a > 12) return true; }); }
    // the floors above the impact: they lurch, lean away from the blow and slump onto the floors below
    if (T) { const u = T.up, y0 = u.position.y; let a = 0; S.later(0.6, () => G.updaters.push((d2) => { a += d2; const k = Math.min(1, a / 5), e = k * k * (3 - 2 * k); u.rotation.x = e * -0.3; u.rotation.z = e * 0.1; u.position.y = y0 - e * 9; u.position.z = T.z - e * 4;
        if (Math.random() < 0.5) particle({ x: T.x + rand(-T.w / 2, T.w / 2), y: y0 + rand(-2, 2), z: T.z + rand(-T.d / 2, T.d / 2), vx: rand(-3, 3), vy: rand(0, 3), vz: rand(-3, 3), life: rand(3, 6), size: 4, size1: 14, alpha: 0.6, color: [0.55, 0.52, 0.48], drag: 1 }); if (k >= 1) return true; }));
      ygSmoke(T.x + 4, T.hitY, T.z, { w: 40, h: 520, flames: 14, speed: 11 }); ygSmoke(T.x, YG.land + 2, T.z + 10, { w: 22, h: 300, flames: 6 }); }
    S.later(3.2, () => S.sayBg('한지운 하사', '…건물에 그대로 처박혔다.', { dur: 2.4 })); };
  G.updaters.push((dt) => { if (G.mode !== 'play') { snd.stop(); for (const q of [roar, fall, inb, up]) if (q) q.stop(); return true; } if (o.hold && !tk.go) { wt += dt; if (o.hold() || wt > 10) tk.go = true; else { snd.at(p, 120, 1.2, 22); if (roar) { const q = smooth(clamp(wt / 4, 0, 1)); roar.at(p, 0.12 + 0.22 * q, 0.55 + 0.12 * q); } return; } } /* against the brakes, running up */
    t += dt; fly(dt); if (done) return !jets.some((q) => q.j.root.visible);
    if (!hit) { p.z -= acRoll(tk, p, m, dt, 6.6); v = tk.v; if (tk.air || v > 8) for (const s of [-1, 1]) if (rnd() < 0.4 && p.y < YG.land + 12) particle({ x: p.x + s * rand(8, 17), y: YG.land + 0.6, z: p.z + rand(4, 18), vx: s * rand(0, 3), vy: rand(0.5, 2), vz: rand(10, 22), life: rand(1, 2.4), size: rand(1.5, 3), size1: rand(6, 11), alpha: 0.24, color: [0.6, 0.58, 0.54], drag: 1.2 }); } // airborne well before the missile: it then sinks into the block, never climbs to it
    else { // hit: the port wing drops, the aircraft yaws into the dead engine and slides left, sinking towards the tower block
      fire(); const tp = T ? v3(T.x + 3, T.hitY, T.z + T.d / 2 + 1) : v3(p.x - 200, YG.land + 2, p.z - 300);
      v = Math.max(46, v - dt * 2.5); const want = Math.atan2(-(tp.x - p.x), -(tp.z - p.z)); yawV = clamp(angDiff(m.rotation.y, want) * 0.9, -0.38, 0.38); m.rotation.y += yawV * dt;
      p.x -= Math.sin(m.rotation.y) * v * dt; p.z -= Math.cos(m.rotation.y) * v * dt; const dist = Math.hypot(tp.x - p.x, tp.z - p.z); if (!d0) { d0 = dist; y0 = p.y; } { const u = clamp(1 - dist / d0, 0, 1); p.y = lerp(y0, tp.y, u) + 20 * Math.sin(Math.PI * Math.pow(u, 0.8)); } /* it still carries upward for a moment, hangs, and comes down on the town */
      m.rotation.z = Math.min(0.7, m.rotation.z + dt * 0.22) + Math.sin(t * 2.7) * 0.03; m.rotation.x += (-0.05 - m.rotation.x) * Math.min(1, dt * 0.8);
      if (dist < 7 || p.z < tp.z || t - hit > 16) { m.position.copy(p); impact(dist < 30 ? tp : p.clone()); return; /* not true: the two fighters are flown by this same loop and would hang where they are */ } }
    m.position.copy(p); snd.at(p, 120, 1.4, 26 + v * 0.4); { const q = clamp(v / 62, 0, 1); if (roar) roar.at(p, hit ? 0.5 : 0.34 * (1 - q) + 0.1, hit ? 0.92 : 0.67 + 0.3 * q); if (!hit) { if (!up && t < 1) up = airVoice('takeoff', { ref: 420, gain: 1.9, wet: 0.3 }); if (up) { up.at(p, 1); up.sync(t); } } else if (up) { up.stop(0.12); up = null; } }
    if (fall) { fall.at(p, 1); fall.sync(Math.min(8.4, (t - hit) * 8.5 / fallT)); }
    if (inb && pr) inb.at(pr.pos, 1); else if (launched && !hit && pr && pr.alive) { const e = m.localToWorld(engL.clone()), left = e.distanceTo(pr.pos) / Math.max(150, pr.vel.length() - v); if (left < 1.7) { inb = airVoice('inbound', { ref: 420, gain: 1.1, from: 1.7 - left }); if (inb) inb.at(pr.pos, 1); } }
    if (jt < 0 && p.y > YG.land + 7) { jt = 0; jets.forEach((q) => { q.j.root.position.set(p.x + 26 + q.k * 44, YG.land + 104 + q.k * 9, p.z + 930 + q.k * 90); q.j.root.visible = true; q.voice = jetVoice(); }); }
    if (!launched && jt > 0.8 && p.y > YG.land + 12 && jets[0].j.root.position.z - p.z < 820) { launched = true; /* loosed early enough to fly all the way there: it used to be cut short 400 m behind the plane */ const lead = jets[0].j.root, from = lead.localToWorld(v3(1.6, -0.6, -4));
      const aim = () => m.localToWorld(engL.clone());
      pr = new Proj('missile', from, aim().sub(from).normalize().multiplyScalar(JS + 40), { team: 'ally', guide: aim, turn: 7, accel: 380, vmax: 620, prox: true, life: 8 }); }
    if (launched && !hit && pr && (!pr.alive || pr.pos.distanceTo(m.localToWorld(engL.clone())) < 8 || p.z < -1090)) { if (pr.alive) pr.kill(); hit = t;
      const e = m.localToWorld(engL.clone()); if (inb) { inb.stop(0.02); inb = null; } const own = airBlow('hit', e, { gain: 1.3, ref: 520 }); explode(e, { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0, mute: own }); if (!own) SFX.explosion(e, 2); fall = airVoice('fall', { ref: 480, gain: 2.1, rate: 8.5 / fallT }); if (fall) { fall.at(p, 1); duckSfx(0.45, 0.8); } /* the fight goes quieter under it, so heads turn */ S.later(0.8, () => S.sayBg('윤하린 중사', '맞았습니다! 수송기 엔진에 불!', { dur: 2.2 })); } });
}
/* the fleet comes east through the strait: 세종대왕 with two frigates and four fast patrol boats, already through under 영종대교 when we
   come out over the water, right beneath us as the bridge goes behind them. The big ships bend in and heave to off the 청라 shore, west
   of 청라하늘대교, and shell the positions there; the patrol boats run on under the bridge. Built with the mission (ygFleetPark), hidden */
function ygFleetPark() {
  const put = (o, sc) => { o.scale.setScalar(sc); o.rotation.order = 'YXZ'; o.rotation.y = -Math.PI / 2; o.position.set(-1180, 0, -2400); o.visible = false; G.world.add(o); return o; };
  const R = { sj: put(makeSejong('991', { speed: 9 }), 1.15), ff: ['818', '821'].map((n) => put(makeDaegu(n, { speed: 8 }), 1.1)), pk: [0, 1, 2, 3].map((i) => put(makePKMR(i % 2 ? '212' : '211', { speed: 18, rockets: -0.9, lift: 0.35 }), 1.1)) };
  ygBreakPark(R.ff[1]); R.slabs = ygSlabsPark(); return R;
}
function ygFleet(S, late = 0) {
  const ships = [], hand = [], F = (G.ap && G.ap.fleet) || ygFleetPark(), t0 = G.time - late;
  /* each big ship along a gentle curve (a quadratic Bezier), fast at first, eased so they slow and settle */
  const prog = (dl = 0) => clamp((G.time - t0 - dl) / 80, 0, 1);
  const bez = (c, u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; return v3(a * c[0][0] + b * c[1][0] + d * c[2][0], 0, a * c[0][1] + b * c[1][1] + d * c[2][1]); };
  const add = (obj, curve, sp, kind) => { obj.visible = true; if (curve) obj.position.copy(bez(curve, 0)); const s = { obj, curve, sp, v: 0, kind, ph: rand(0, 9), wp: 0, sc: obj.scale.x, e: 0, dl: 0, at: (T) => { const u = clamp((G.time + T - t0 - s.dl) / 80, 0, 1); return bez(curve, 1 - (1 - u) * (1 - u)); } /* where she will be T seconds on */ }; ships.push(s); return s; };
  const sj = F.sj; add(sj, [[-1230, -2395], [-520, -2430], [-262, -2985]], 16, 'dd');
  const ffs = [[[-1290, -2530], [-900, -2560], [-640, -2850]], [[-1330, -2660], [-1100, -2740], [-880, -3060]]].map((c, i) => { const f = add(F.ff[i], c, 15, 'ff'); f.dl = i * 4; return f; }); /* well spread, not huddled */
  const pkgs = F.pk.map((o, i) => { const s = add(o, null, 22, 'pkg'); o.position.set(-1120 - i * rand(38, 52) + late * 22, 0, (i % 2 ? -2250 : -2310) + rand(-4, 4)); /* down the middle of a span of 청라하늘대교, never at a pier */ o.rotation.y = -Math.PI / 2; s.wp = i; s.sp = rand(21, 23.5); s.v = s.sp; return s; });
  // the 청라 waterfront positions the guns are laid on: sandbagged gun pits with men in them, along the shore beside the road
  const tgts = []; for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1, x = s * rand(70, 250), z = rand(-3285, -3264), y = G.groundAt(x, z);
    sandbags(x, z + 2.5, 5, 0); addBox(x, y, z, 2.4, 0.9, 2.4, MT.dark(), { collide: false }); addMesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 6), MT.dark(), x, y + 1.6, z - 1.2, { rot: [-0.9, 0, 0] });
    ygHoldAlive(); for (let j = 0; j < 3; j++) S.later(3 + k * 0.5 + j * 0.15, () => enemy(x + rand(-2.5, 2.5), z - rand(0, 2.5), { tag: 'cs', hold: true, view: 220, crouch: true, kind: j ? 'rifle' : 'heavy' }));
    tgts.push({ p: v3(x, y + 1, z), hits: 0 }); }
  const shoot = (from, T) => { const t = pick(tgts.filter((q) => q.hits < 3)) || pick(tgts); const aim = t.p.clone().add(v3(rand(-6, 6), 0, rand(-6, 6))); const tt = clamp(from.distanceTo(aim) / 160, 2.5, 6); ygShipShot(from, aim, tt);
    S.later(tt, () => { t.hits++; if (t.hits === 2) { addEmitter(t.p.clone().add(v3(0, 1, 0)), 'fire', 1.6, 16); addEmitter(t.p.clone().add(v3(0, 3, 0)), 'smoke', 3, 2.2); } }); };
  let t = 0, firing = false, told = false;
  G.updaters.push((dt) => { if (G.mode !== 'play') return true; t += dt; const cam = camera.position;
    for (const s of ships) { const o = s.obj, p = o.position, w = ygRide(s, dt); if (s.hit) { p.y = w[0]; o.rotation.x = w[1] * 0.6; o.rotation.z = w[2] * 0.6; continue; }
      if (s.kind === 'pkg') { /* steady east at a patrol boat's lick, under the bridge and on out of the strait */ const go = p.x < 640 - s.wp * 60; s.v = go ? s.sp : lerp(s.v, 0, Math.min(1, dt * 0.3)); p.x += s.v * dt; p.z += Math.sin(t * 0.22 + s.ph) * dt * 2.2; o.rotation.y = -Math.PI / 2 + Math.cos(t * 0.22 + s.ph) * -0.08; s.roll = 0; }
      else { const u = prog(s.dl), e = 1 - (1 - u) * (1 - u); /* already making way as they come through, easing to a stop off the 청라 shore */ s.e = e; const np = bez(s.curve, e), ahead = bez(s.curve, Math.min(1, e + 0.01)), back = bez(s.curve, Math.max(0, e - 0.01)); s.v = np.distanceTo(p) / Math.max(dt, 1e-4); p.x = np.x; p.z = np.z;
        const want = Math.atan2(-(ahead.x - back.x), -(ahead.z - back.z)); const turn = clamp(angDiff(o.rotation.y, want), -0.15 * dt, 0.15 * dt); o.rotation.y += turn; s.roll = lerp(s.roll || 0, -turn / Math.max(dt, 1e-4) * 0.6, Math.min(1, dt)); }
      shipWay(o, s.v / (s.kind === 'pkg' ? 14 : 7)); p.y = w[0] + Math.sin(t * 0.6 + s.ph) * (s.kind === 'pkg' ? 0.35 : 0.2); o.rotation.z = Math.sin(t * 0.45 + s.ph) * (s.kind === 'pkg' ? 0.04 : 0.012) + (s.roll || 0) + w[2]; o.rotation.x = w[1] + Math.sin(t * 0.37 + s.ph * 2) * (s.kind === 'pkg' ? 0.02 : 0.006); // heel into the turns, pitch to the swell
      // bow wave and wake while under way, only where it can be seen
      if (s.v > 1.5 && p.distanceToSquared(cam) < 1400 * 1400 && Math.random() < (s.kind === 'pkg' ? 0.9 : 0.6)) { const L = s.obj.userData.L / 2 * s.sc, fx = -Math.sin(o.rotation.y), fz = -Math.cos(o.rotation.y);
        for (const sx of [-1, 1]) particle({ x: p.x + fx * L + fz * sx * 3, y: 0.5, z: p.z + fz * L - fx * sx * 3, vx: fz * sx * rand(2, 5), vy: rand(1.5, 4), vz: -fx * sx * rand(2, 5), life: 1.4, size: L > 50 ? 2.5 : 1.2, size1: L > 50 ? 7 : 3, alpha: 0.55, color: [0.9, 0.93, 0.95], grav: 4 });
        particle({ x: p.x - fx * L + rand(-3, 3), y: 0.3, z: p.z - fz * L + rand(-3, 3), life: 5, size: L > 50 ? 5 : 2.5, size1: L > 50 ? 14 : 6, alpha: 0.4, color: [0.92, 0.95, 0.96], drag: 2 }); } }
    if (!told && ships[0].e > 0.42 && G.yjDownT && !G.ygTalk) { told = true; S.radio('구축함 세종대왕', '세종대왕, 청라 해안 적 진지에 사격 개시한다.', { dur: 4 }); }
    if (!firing && ships[0].e > 0.55) { firing = true;
      hand.push(S.every(2.2, () => { const g = sj.localToWorld(sj.userData.gun.clone()); shoot(g); for (let i = 0; i < 10; i++) particle({ x: g.x, y: g.y, z: g.z, vx: rand(-3, 3), vy: rand(0, 3), vz: rand(-3, 3), life: rand(3, 5), size: 4, size1: 16, alpha: 0.45, color: [0.8, 0.8, 0.78], drag: 0.8 }); }));
      for (const f of ffs) hand.push(S.every(rand(3.2, 4), () => { if (f.obj.position.x > -1500 && !f.hit) shoot(f.obj.localToWorld(f.obj.userData.gun.clone())); }));
      hand.push(S.every(12, () => { for (let q = 0; q < 3; q++) S.later(q * 0.45, () => { const from = sj.localToWorld(sj.userData.cells[q % 2].clone().add(v3(rand(-1.5, 1.5), 0.6, q * 2.2))), far = v3(rand(-400, 400), 2, rand(-4300, -3800)); for (let i = 0; i < 14; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-4, 4), vy: rand(0, 4), vz: rand(-4, 4), life: rand(2, 4), size: 3, size1: 12, alpha: 0.6, color: [0.85, 0.85, 0.82], drag: 1 }); flashLight(from, 0xffc080, 80, 200, 0.3); for (let i = 0; i < 10; i++) particle({ add: true, x: from.x, y: from.y, z: from.z, vx: rand(-3, 3), vy: rand(4, 12), vz: rand(-3, 3), life: 0.6, size: rand(3, 6), color: [1, 0.8, 0.5] });
        if (!airBlow('navy-launch', from, { ref: 480, gain: 1.3, rate: rand(0.96, 1.05) })) SFX.shot('rpg', from); navyFlight(new Proj('missile', from, v3(0, 70, 0), { team: 'ally', guide: () => far, turn: 1.2, accel: 70, vmax: 280, life: 16, noPlayer: true })); }); })); // a ripple of three from the VLS
      hand.push(S.every(1.6, () => { const b = pick(pkgs).obj.position; if (b.x < -700) return; const t2 = pick(tgts).p; for (let i = 0; i < 6; i++) S.later(i * 0.08, () => tracer(v3(b.x, 3, b.z), t2.clone().add(v3(rand(-8, 8), rand(0, 3), rand(-8, 8))), [1, 0.55, 0.3], 520)); })); } });
  if (late) { const n = ffs[1]; n.obj.position.copy(bez(n.curve, 0.32)); { const a = bez(n.curve, 0.33), b = bez(n.curve, 0.31); n.obj.rotation.y = Math.atan2(-(a.x - b.x), -(a.z - b.z)); } ygBreakShip(n, true); ygShipFire(ffs[0]); } /* started here: she was hit when the span went */
  return { sj, ffs, slabs: F.slabs, stop() { for (const h of hand) S.stop(h); } };
}
/* the war in the sky going on around us the whole time, never announced: pairs of fighters crossing high, flights of our helicopters
   moving up the coast, now and then far off one of our gunships putting a missile into one of theirs, which goes down trailing smoke */
/* a helicopter passing through: at the end of its line it flies on the way it is heading, over whatever is there, and is taken away only when it is
   far off or out of sight. (They came to a hover at the end of the line, and the timer that took them away dies with the phase that made them) */
function ygFlyOn(v, far = 1700) {
  const tok = G.token; v.o.onArrive = () => { const x = v.pos.x - Math.sin(v.yaw) * 500, z = v.pos.z - Math.cos(v.yaw) * 500; v.path.push(v3(x, Math.max(v.pos.y, G.groundAt(x, z) + 45, skyB(x, z, 60) + 25), z)); };
  G.updaters.push(() => { if (G.token !== tok || !v.alive) return true; const d = v.pos.distanceTo(camera.position); if (d > far || (d > 700 && v.pi > 0 && hiddenFromView(v.pos))) { v.remove(); return true; } }); return v;
}
/* our armour goes on by the south road, one behind the other, firing as it goes; gone once it is far down it */
function ygColGo(S, v) {
  if (v.onward || !v.alive) return; v.onward = true; v.o.anchor = false; const s = v.pos.x < ygCx(Math.min(v.pos.z, -458)) ? -6.5 : 6.5, pts = [];
  if (v.path && v.pi < v.path.length) pts.push(...v.path.slice(v.pi)); else if (v.pos.z > -420) { const gx = v.pos.x < 0 ? -24 : 39; pts.push(v3(gx, 0, -390), v3(gx, 0, -452), v3(s, 0, -459)); } else if (v.pos.z > -462) pts.push(v3(s, 0, -459));
  for (let z = Math.min(v.pos.z, pts.length ? pts[pts.length - 1].z : v.pos.z, -470) - 14; z > YG.air1; z -= 14) pts.push(v3(ygCx(z) + s, 0, z));
  v.path = pts; v.pi = 0; v.stopped = false; v.speed = 8; v.o.noDetour = true; v.o.yieldPeople = true; const tok = G.token;
  let t = 0; G.updaters.push((dt) => { if (G.token !== tok || !v.alive) return true; if ((t += dt) < 1) return; t = 0; if (v.pos.z < -760 && v.pos.distanceTo(P.pos) > 280) { v.remove(); return true; } });
}
/* the first four halt on the coast road only as long as we are still down on the beach, covering us; as we come up through the dunes they roll on,
   and the two that fired from the sand come up behind them */
function ygColRun(S, col, col2) {
  const tok = G.token; let up = false, n = 0, t = 0;
  G.updaters.push((dt) => { if (G.token !== tok || G.mode === 'menu') return true; up = up || P.pos.z < -404 || G.phaseI !== 1; if (!up || (t -= dt) > 0) return;
    const at = (v) => v.pi >= v.path.length || G.phaseI !== 1, a = col.filter((v) => v.alive && !v.onward).sort((p, q) => p.pos.z - q.pos.z), v = a.find(at) || (!a.length && col2.find((q) => q.alive && !q.onward && at(q)));
    if (v) { ygColGo(S, v); n++; t = rand(2.6, 4); } if (n && col.length >= 4 && !a.length && !col2.some((q) => q.alive && !q.onward)) return true; });
}
function ygWarSky(S) {
  /* (9-4 step 8) run by the sky war: its own three scenes as before (jets now leave contrails through the sky war's jets), plus now and
     then a dogfight, flak over 청라 or a jet low over the rooftops; the trails and the smoke of what falls stay in the sky */
  const ev = (r) => () => {
    const c = camera.position, a = rand(-Math.PI * 0.75, Math.PI * 0.75), fx = -Math.sin(P.yaw + a), fz = -Math.cos(P.yaw + a), sx = -fz, sz = fx;
    const at = (along, side, y) => [c.x + fx * along + sx * side, y, c.z + fz * along + sz * side];
    if (r < 0.45) { // a pair of fighters, high, crossing
      const d = rand(300, 700), y = rand(140, 320), dir = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < 2; k++) S.later(k * 0.5, () => jetPass(at(d + k * 40, -dir * 1400, y + k * 10), at(d + k * 40 + rand(-200, 200), dir * 1400, y + k * 10 + rand(-30, 30)), { speed: rand(220, 280), noPlayer: true, dmg: 0, pool: true }));
    } else if (r < 0.75) { // a flight of three of ours, low and steady along the coast
      const d = rand(450, 800), y = rand(55, 90), dir = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < 3; k++) { const dk = k * rand(22, 40) + rand(-6, 6), s = at(d + dk, -dir * (900 + k * rand(20, 60)), y + k * rand(2, 7)), e = at(d + dk + rand(-30, 30), dir * 1100, y + k * 4 + rand(-6, 6)); /* a loose flight, not a drill line */ if (skyB(s[0], s[2], 45) + 6 > s[1]) continue; /* never out of the side of a tower */ const v = new Vehicle('heli', s[0], s[2], { team: 'ally', armed: false, invuln: true, y: s[1], path: [e], speed: rand(40, 46) }); ygFlyOn(v); }
    } else { // far off: one of theirs, one of ours, a missile trail between them, theirs going down
      const d = rand(650, 950), y = rand(70, 110), dir = Math.random() < 0.5 ? 1 : -1;
      const s = at(d, -dir * 800, y), e = at(d + rand(-150, 150), dir * 900, y + rand(-10, 20)); for (const q of [s, e]) q[1] = Math.max(q[1], skyB(q[0], q[2], 45) + 18); const foe = new Vehicle('aheli', s[0], s[2], { team: 'enemy', armed: false, y: s[1], path: [e], speed: 32, hp: 200 }); ygFlyOn(foe);
      S.later(rand(5, 8), () => { if (!foe.alive) return; const from = v3(foe.pos.x - fx * 260 + sx * dir * -200, foe.pos.y + 25, foe.pos.z - fz * 260 + sz * dir * -200);
        airPass('cobra', [from.x - sx * dir * 300, from.y, from.z - sz * dir * 300], [from.x + sx * dir * 500, from.y + 10, from.z + sz * dir * 500], { speed: 55 });
        S.later(1.2, () => { if (!foe.alive) return; new Proj('missile', from, foe.pos.clone().sub(from).normalize().multiplyScalar(140), { team: 'ally', guide: () => foe.pos, turn: 5, accel: 120, vmax: 300, prox: true, life: 6, noPlayer: true });
          S.later(2.6, () => { if (foe.alive) foe.die(); }); }); });
    } };
  return S.skyWar('yg', { every: [7, 12], first: 4, until: () => G.phaseI >= 7, events: { jets: 4, heli: 0, strike: 0, flight: { fn: ev(0.6), w: 3 }, heliKill: { fn: ev(0.9), w: 2 }, dogfight: 1.5, flak: 1, low: 1 } }).h;
}
/* attack helicopters and the troop lift crossing the beach low, one of the lift shot down into the sea */
function ygHeloWave(S, z0) {
  airPass('cobra', [-60, 30, z0 + 260], [-40, 34, -900], { speed: 50, rockets: [[-12, -410], [52, -410], [80, -474]] });
  airPass('cobra', [70, 28, z0 + 300], [90, 32, -900], { speed: 50, rockets: [[20, -440], [-60, -470]] });
  const lift = [];
  [[-100, 0], [-60, 30], [-20, 10], [20, 40], [60, 20]].forEach(([x, dz], i) => { const j = () => rand(-5, 5); const v = new Vehicle('heli', x + j(), z0 + 320 + dz, { team: 'ally', armed: false, invuln: i !== 2, y: 22 + rand(-2, 3), path: [[x + j(), 20 + rand(-2, 2), z0 + 100], [x * 0.8 + j(), 24 + rand(-3, 3), -300], [x * 0.6 + j(), 30 + rand(-3, 4), -700], [x * 0.5, 40, -1400], [x * 0.5 - 200, 90, -2600], [x * 0.5 - 600, 140, -4200]], speed: rand(36.5, 39.5) }); lift.push(v); ygFlyOn(v); }); // they fly on inland and away; nobody hangs in the sky
  S.later(5.5, async () => { const v0 = lift[2]; if (v0 && v0.alive) await whenSeen(() => (v0.alive ? v0.pos : null), 12); /* hit where we can see it */ const v = lift[2]; if (!v || !v.alive) return; const from = v3(30, 4, -430); new Proj('missile', from, v.pos.clone().sub(from).normalize().multiplyScalar(140), { team: 'enemy', life: 4 });
    S.later(Math.max(0.4, from.distanceTo(v.pos) / 140), () => { if (v.alive) v.die(); S.radio('항공 통제', '헬릭스 2-3 피격! 추락한다! 추락한다!', { dur: 2.6 }); }); });
  return lift;
}

defMission({
  warmMen: [['enemy', { armband: true }]], warm(W) { W.obj(makeSejong('992', { speed: 8 })); W.mat(mat('m7leg', { map: 'rok' })); }, cardAt: 'manual', id: 'm9', act: '3막 · 반격', num: '미션 7', title: '작전명 쌍룡-인천',
  dateText: '2032년 3월 15일 05:40', dateShort: '2032.03.15', place: '영종도 · 용유도 해변 → 인천공항 제2터미널 → 청라하늘대교', placeShort: '영종도', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x7d858e, 0xa5a9ae, 0xc0beb8], glow: 0xd8a878, glowDir: [0.3, 0.05, 1], fog: 0x9a9fa5, fogD: 0.0021, hemi: [0xc8ccd2, 0x6a665e, 1.0], sun: [0xf0d8c0, 0.95], sunDir: [0.3, 0.35, 1], snow: 0, viewDist: 220, battle: 0.45, windSnd: 0.6, exposure: 1.12, flashes: 0.65, flashDir: [0, -1] }, // an overcast grey morning, as in the reference photos; the guns flickering under the cloud
  loadout: { weapons: ['rifle', 'pistol'], nades: 4 },
  bounds: [-170, YG.end - 60, 180, 900],
  build(S) { k8Ready(); buildYongyu(); G.inY = G.groundAt; G.ygPension = ygFallingPension(80, YG.road0 - 18); G.ygCol = null; G.yjDownT = 0; G.ygBridgeBar = null; G.ygFleetRun = null; G.ygIlDown = G.ygIl2Down = false; icnBuild(S); G.ygShipIn = false; G.ddFire = null; G.vehWalls = true; G.swayMul = 2.4; G.vehSlope = true; },
  phases: [
    /* --- 1. 서해: 상륙함에서 해안까지 --- */
    {
      setup(S) { S.player(0, 200, 0, 0.4); },
      async run(S) { { const fg = MUSIC.fileGain; MUSIC.fileGain = 0.05; S.music('m9-hatch.mp3'); MUSIC.fileGain = fg; } /* (2026-12-19 user) the track runs from the start, barely there inside the hull, and swells when the hatch opens */
        const LX = -20, LZ = 430; const lhd = makeDokdo('6111', { speed: 12, gate: 1.75 }); shipWay(lhd, 0); lhd.rotation.y = Math.PI; lhd.position.set(LX, 0, LZ); G.world.add(lhd); const STERN = LZ - lhd.userData.L / 2;
        const dds = []; for (const [x, z, k] of [[-430, 1080, 'd'], [40, 1330, 'm'], [180, 1050, 'd'], [350, 1160, 'd'], [540, 1090, 's']]) { const d = k === 'm' ? makeDokdo('6112', { speed: 0 }) : k === 's' ? makeSejong('993', { speed: 0 }) : makeDaegu(['818', '821', '819'][dds.length % 3], { speed: 0 }); d.position.set(x, 0, z); d.rotation.y = rand(-0.3, 0.3) + Math.PI / 2; G.world.add(d); dds.push(d); }
        // the fleet's guns: every shot a real round arcing in over the beach, its smoke left hanging across the sky
        const navalFire = S.every(1.4, () => { const d = pick(dds); const p = d.position.clone().add(v3(rand(-40, 40), 14, 0)); ygShipShot(p, ygShipAim(-560, -420, 200), rand(6, 8)); });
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
          for (const h of hovers) { if (h.out) continue; const hp = h.position, sz = h.userData.stopZ ?? -344; h.cs = lerp(h.cs || 0, hp.z > sz ? Math.min(9.5, (hp.z - sz) * 0.7 + 0.3) : 0, Math.min(1, dt * 0.6)); if (hp.z > sz || h.cs > 0.05) hp.z = Math.max(sz, hp.z - h.cs * dt); hp.y = hp.z > -340 ? 0.2 + Math.sin(T * 2) * 0.1 : Math.max(0.2, G.groundAt(hp.x, hp.z) + 0.3); h.userData.fan0.rotation.z += dt * 30; h.userData.fan1.rotation.z += dt * 30;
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
          { const pk = [-262, -150, -82, 20, 160, 262].map((x, i) => { const b = makePKMR(i % 2 ? '212' : '211', { speed: 12 }); b.position.set(x, 0, 330 + rand(-26, 26)); b.rotation.y = rand(-0.06, 0.06); G.world.add(b); return { b, v: rand(6.5, 8.5), zs: rand(110, 190), ph: rand(0, 9) }; }); let tt = 0;
            G.updaters.push((dt) => { if (G.mode !== 'play') return true; tt += dt; for (const q of pk) { const p = q.b.position; q.v = damp(q.v, p.z > q.zs ? q.v : 0, p.z > q.zs ? 0 : 0.35, dt); p.z -= q.v * dt; p.y = Math.sin(tt * 0.9 + q.ph) * 0.2; q.b.rotation.z = Math.sin(tt * 0.7 + q.ph) * 0.03; shipWay(q.b, q.v / 7); } }); }
          /* the assault ship comes up behind the wave and holds a good 1.3 km off the beach, the destroyer about a kilometre off, side on, firing: the sea is shallow here
             (2026-12-25 user: she used to run in to 250 m) */
          lhd.rotation.y = 0; shipWay(lhd, 1); lhd.position.set(-185, 0, 1303); lhd.userData.gate.rotation.x = 0;
          G.lhdRun = { v: 16 }; const lhdSnd = makeLoop('engine'); let horned = false;
          G.updaters.push((dt) => { if (G.mode !== 'play') { lhdSnd.stop(); return true; } const R = G.lhdRun; const p = lhd.position; if (p.z < 1170) R.v = Math.max(0, R.v - dt * 0.8); p.z -= R.v * dt; shipWay(lhd, R.v / 12); lhdSnd.at(p.clone().add(v3(0, 0, -100)), 120, 1.4, 22);
            const bow = v3(p.x, 0.3, p.z - 98); if (R.v > 2 && Math.random() < 0.7) for (const sx of [-1, 1]) particle({ x: bow.x + sx * rand(2, 9), y: 0.4, z: bow.z + rand(0, 12), vx: sx * rand(3, 8), vy: rand(1.5, 4), vz: rand(0, 4), life: 1.6, size: 1.5, size1: 5, alpha: 0.55, color: [0.9, 0.93, 0.95], grav: 3 });
            if (!horned && p.z < 1262) { horned = true; tone({ dur: 3.2, f: 82, type: 'sawtooth', gain: 0.18, att: 0.15, wet: 0.7 }); tone({ dur: 3.2, f: 123, type: 'sawtooth', gain: 0.1, att: 0.15, wet: 0.7 }); } });
          const dd = makeSejong('992', { speed: 8 }); dd.position.set(205, 0, 880); G.world.add(dd); dds.push(dd);
          const ddShot = () => ygShipShot(dd.localToWorld(dd.userData.gun.clone()), ygShipAim(-470, -420, 140), 6.5);
          G.updaters.push((dt) => { if (G.mode !== 'play') return true; const p = dd.position; if (p.z > 730) p.z -= (p.z > 790 ? 9 : Math.max(1.5, 9 * (p.z - 730) / 60)) * dt; else if (dd.rotation.y > -Math.PI / 2) dd.rotation.y = Math.max(-Math.PI / 2, dd.rotation.y - dt * 0.15); });
          G.ddFire = S.every(2.6, ddShot);
          S.fade(0, 0.6);
          S.camFov(56); await S.cam(v3(-152, 3.2, 1030), v3(-182, 20, 1220), 0);
          S.later(0.6, () => S.say('상륙함 통제', '독도함, 증속. 제2제대 엄호 위치로.', { radio: true, dur: 2.8 }));
          await S.cam(v3(-150, 3.6, 992), v3(-190, 28, 1070), 6.5, (t) => t);
          await S.cam(v3(292, 14, 881), v3(205, 10, 813), 0); S.camFov(50);
          ddShot(); S.later(1.4, () => S.say('함포 통제', '전 상륙 제대, 함포 사격 개시. 해안선 모래언덕 진지에 떨어진다.', { radio: true, dur: 3.2 }));
          await S.cam(v3(286, 11, 813), v3(200, 10, 741), 4.5, (t) => t);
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
        await S.banter([['리선우 병장', '…하느님, 부처님, 아무나 좀 들어주십시오.', { dur: 2.8 }], ['윤하린 중사', '부처님은 바다 담당 아니실걸.'], ['리선우 병장', '그럼 바다는 누가 담당입네까.'], ['윤하린 중사', '지금은 운전병.', { gap: 0.9 }], ['리선우 병장', '…내려 주십쇼.', { gap: 0.9 }]]);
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
        const [hA, hB, hC, hD] = hovers; G.ygHov = { L: hovers, tok: G.token }; // x 67, 116, -50, -112
        /* through the middle of each gap in the dune line (trenches and pillboxes either side), lined up well before it so the hull
           never swings wide into a pillbox: x 39 between the trench and the right pillbox, x -24 between the left pillbox and the trench */
        const col = [
          tank(offDeck(hA, -3), [[46, -376], [39, -390], [39, -455], [6.5, -458], [ygCx(-490) + 6.5, -490], [ygCx(-515) + 6.5, -515]]),
          tank(offDeck(hC, 3), [[-30, -374], [-24, -388], [-24, -455], [-6.5, -458], [ygCx(-500) - 6.5, -500], [ygCx(-530) - 6.5, -530]]),
        ];
        // the second tank on each craft follows it off and fires up the beach from the sand until we are over the dunes, then comes up behind the rest
        const col2 = [];
        S.later(6, () => { for (const [h, lx, tx] of [[hA, 3, 74], [hC, -3, -58]]) { const d = offDeck(h, lx); const v = tank(d, [[tx, -382]]); v.o.anchor = true; col2.push(v); } });
        for (const h of [hB, hD]) for (const t of h.userData.tanks) t.root.visible = false; /* these two brought the K808s: on deck from the start, they wait their turn */
        const kk = [k808(offDeck(hB, 0), [[100, -380], [100, -455], [6.5, -456], [ygCx(-490) + 6.5, -490]]), k808(offDeck(hD, 0), [[-80, -380], [-80, -455], [-6.5, -456], [ygCx(-480) - 6.5, -480]])]; for (const v of kk) v.speed = 0;
        S.later(4, () => { for (const v of kk) { v.speed = 3.2; col.push(v); } S.later(3, () => { for (const v of col) v.speed = 6.5; }); G.ygCol = col; }); ygColRun(S, col, col2);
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
        await S.say('박도현 중위', '해안도로 확보! 전원 집결!', { dur: 2 });
      },
    },
    /* --- 3..7: 천둥 -> 제2터미널 -> 계류장 -> 북쪽 도로 -> 상판 (m9-airport.js) --- */
    ...icnPhases,
    /* --- 4. 청라하늘대교 위: 기갑여단 통과 --- */
    {
      setup(S) { S.player(13.2, -2648, Math.PI / 2 - 0.5, YG.deck + 0.1); },
      async run(S) {
        G.ygUnder = false; handsSet(null); if (G.ygBridgeBar) G.ygBridgeBar.blow(true);
        ygYjGone(); if (!G.ygFleetRun) G.ygFleetRun = ygFleet(S, 60); // restarted here: 영종대교 is already down, the fleet at its station
        S.obj(''); G.hitMul = 1; for (const a of aliveEnemies()) a.remove();
        // what is left of our column drives on to 청라 first, then the brigade comes over the bridge we kept: K2s, K9s, the K808s and K21s
        for (const v of G.vehicles) if (v.alive && v.team === 'ally' && !v.air) { v.path = [v3(v.pos.x, 0, YG.end - 1200)]; v.pi = 0; v.speed = 12; v.stopped = false; v.o.noDetour = true; }
        const lanes = [-10, -4, 4, 8.2], kinds = ['tank', 'k9', 'k808', 'tank', 'k21', 'tank'];
        lanes.forEach((lx, li) => { for (let k = 0; k < 6; k++) S.later(k * 2.4 + li * 0.6, () => { const z = -2260 - rand(0, 10), kind = kinds[(k + li) % kinds.length], path = [[lx, YG.end - 600]];
          const v = kind === 'k808' || kind === 'k21' ? S.allyBMP(lx, z, 0, { k808: kind === 'k808', invuln: true, speed: 12, sam: false, rpg: false, armed: false, path }) : new Vehicle('tank', lx, z, { team: 'ally', armed: false, invuln: true, speed: kind === 'k9' ? 11 : 12, path, k9: kind === 'k9', color: 0x5c6046, yieldPeople: false });
          v.o.noDetour = true; v.o.yieldPeople = false; }); });
        // and over it all the helicopters, flight after flight, low
        for (let f = 0; f < 5; f++) S.later(4 + f * 3, () => { for (let k = 0; k < 4; k++) S.later(rand(0, 1.2), () => { const x = -120 + f * 50 + k * 14 + rand(-6, 6), y = 55 + k * 5 + f * 4 + rand(-4, 4); const v = new Vehicle('heli', x, -2150 - k * 18 - rand(0, 20), { team: 'ally', armed: false, invuln: true, y, path: [[x + rand(-15, 15), y + rand(-5, 5), -2700], [x * 0.6 + rand(-30, 30), y + 10 + rand(-8, 8), -4200]], speed: rand(39, 45) }); ygFlyOn(v, 2600); }); });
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
/* the defusal. Find it by ear and by its light, in the dark between the girders, against the clock; then kneel to it (bombDefuse, 03c-bomb.js):
   the lid, the yellow wire, the blue one, a moment's quiet, and the second circuit */
async function ygDefuse(S) {
  const B = G.ygBomb, T = 95; const pips = {}; let found = false;
  S.obj('기폭 장치를 찾아 해체 — 경고음을 따라가라'); G.objPos = G.testMode ? B.pos.clone() : null; /* no marker: find it by ear (the test bot gets one) */ G.timerEnd = G.time + T; G.timerLabel = '기폭까지';
  const lite = holdLight(); if (lite) { lite.position.copy(B.pos).add(v3(0, 0.5, 0.7)); lite.color.set(0xff2010); lite.distance = 9; lite.decay = 2; }
  let ready = false; S.use(B.pos.clone(), '기폭 장치 해체', 2.4, { mark: false }).then(() => { ready = true; }, () => {});
  await S.until(() => {
    const left = G.timerEnd - G.time; const d = P.pos.distanceTo(B.pos); B.lcd.set(left);
    if (!found && d < 9) { found = true; S.sayBg('서한준', '찾았다… 교좌 옆이다!', { dur: 2 }); S.obj('기폭 장치 해체', B.pos); }
    const near = clamp(1 - d / 40, 0, 1); /* the pips keep the clock's time (bombPip): louder, not quicker, as you close on it */
    if (bombPip(pips, left)) tone({ dur: 0.07, f: 2350, type: 'square', gain: 0.03 + near * near * 0.17 });
    B.led.visible = B.beacon.visible = pips.lit; if (lite) lite.intensity = pips.lit ? 1 + near * 3 : 0.1;
    return ready || left <= 0; });
  const until = Math.max(G.timerEnd, ready ? G.time + 26 : 0); /* reached at all: always time enough to do it, if the hands do not stop */ G.timerEnd = null; S.obj(''); G.objPos = null; B.beacon.visible = false; if (lite) { lite.color.set(0xffd9b0); lite.intensity = 1.6; }
  const L = { open: ['윤하린 중사', '서한준, 덮개부터 뜯어. 상자는 기울이지 마!', { radio: true, dur: 2.6 }], wires: ['윤하린 중사', '노란 선 먼저, 다음이 파란 선. 빨간 선은 절대 건드리지 마!', { radio: true, dur: 3.4 }], first: ['서한준', '노란 선 절단!', { dur: 1.2 }], wrong: ['서한준', '이런, 순서가…!', { dur: 1.4 }], red: ['윤하린 중사', '빨간 선이었어?! 시간이 줄어든다, 서둘러!', { radio: true, dur: 2.2 }], quiet: ['서한준', '…멈췄나?', { dur: 1.3 }], second: ['윤하린 중사', '이중 회로다! 뇌관을 뽑아! 당장!', { radio: true, dur: 2.4 }], slip: ['서한준', '빠져라, 제발…!', { dur: 1.4 }], done: ['서한준', '…하아. 해체 완료.', { dur: 2 }] };
  const ok = ready && await bombDefuse(S, B, { until, floor: B.floor + 0.02, say: (k) => { if (L[k]) S.sayBg(...L[k]); } });
  if (lite) releaseLight(lite); if (!ok) { explode(B.pos.clone(), { size: 8, radius: 14, dmg: 999 }); S.fail('청라하늘대교 폭파 — 기폭 장치를 해체하지 못했습니다'); await S.until(() => false); }
}

/* admin (Ctrl+O+P) T in 인천: straight to the run onto 청라하늘대교, already in the hatch; 영종대교 goes up within about 15 seconds */
addEventListener('keydown', (e) => {
  if (!G.mission || G.mission.id !== 'm9' || !G.admin || e.code !== 'KeyT' || e.repeat || G.mode !== 'play' || G.paused) return;
  if (G.phaseI > 5 || G.ygJumped === G.token) return;
  G.ygJump = true; G.ygCol = null; toast('영종대교 붕괴 직전으로 이동'); startMission(G.missionIdx, 5);
}, true);
