/* ========== MISSION 9 「작전명 쌍룡-인천」: 용유도 해변 상륙 → 인천공항 남쪽 도로 → 영종국제도시 → 청라하늘대교 → 청라 ==========
   About ten minutes: something big every minute or so, the vehicles never stand still for long, long distances skipped on a card. */

/* a gun firing from a ship and its round arcing across the sky to the target, smoke drawn behind it (the trail is the projectile's own) */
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
  const wallM = mat('ygpwall', { color: 0xd8cfbf, rough: 0.9 }), roofM = mat('ygproof', { color: 0x3d6e8c, rough: 0.7 }), winM = mat('ygpwin', { color: 0x202830, rough: 0.2, metal: 0.4 });
  const add = (geo, m, px, py, pz) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); me.castShadow = true; grp.add(me); return me; };
  add(boxGeo(w, h, d, 3), wallM, 0, h / 2, 0); add(boxGeo(w + 0.8, 0.5, d + 0.8), roofM, 0, h + 0.25, 0);
  for (let f = 0; f < 3; f++) for (let k = -1; k <= 1; k++) add(boxGeo(2.2, 1.4, 0.1), winM, k * 4, 1.6 + f * 3.1, d / 2 + 0.05);
  const col = addCollider(x - w / 2, grp.position.y, z - d / 2, x + w / 2, grp.position.y + h, z + d / 2);
  signBoard(x, grp.position.y + 2.4, z + d / 2 + 0.1, '노을펜션', { w: 6, bg: '#1e5aa0', size: 60 });
  return { grp, col, fall: () => { const y0 = grp.position.y; G.shake += 0.8; SFX.explosion(grp.position.clone().add(v3(0, 4, 0)), 1.6);
    for (let i = 0; i < 60; i++) particle({ x: x + rand(-8, 8), y: y0 + rand(0, 8), z: z + rand(-7, 7), vx: rand(-4, 4), vy: rand(1, 6), vz: rand(-4, 4), life: rand(2, 4), size: rand(1.5, 3), size1: rand(6, 10), alpha: 0.6, color: [0.62, 0.58, 0.52], drag: 1.4 });
    let t = 0; G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / 2.2), e = k * k; grp.position.y = y0 - e * (h * 0.7); grp.rotation.z = e * 0.22; grp.rotation.x = e * 0.12; if (k >= 1) { col.max.y = y0 + h * 0.35; for (let i = 0; i < 5; i++) rubble(x + rand(-6, 6), z + rand(-5, 5), rand(1, 1.6)); addEmitter(v3(x, y0 + 3, z), 'smoke', 3, 2.4); addEmitter(v3(x, y0 + 1, z), 'fire', 1.6, 14); return true; } }); } };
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
  return { z, items, cols, alive: true, blow() { if (!this.alive) return; this.alive = false; for (const c of cols) { const i = G.colliders.indexOf(c); if (i >= 0) G.colliders.splice(i, 1); } for (const m of items) G.world.remove(m);
    for (const x of [-16.5, 16.5]) for (let k = 0; k < 3; k++) rubble(ox + x + rand(-0.8, 0.8), z - 2 - k * 3, rand(0.8, 1.2)); /* heaped on the verges, the lanes clear */ addEmitter(v3(ox, y + 2, z - 3), 'smoke', 4, 2.4); } };
}
/* the airlift: an Il-76 rolling down the runway for the take-off it never makes. Gear down all the way; a pair of our KF-21s come
   in low off the sea, the leader looses a missile whose trail you can follow to the transport's starboard engine; the engine burns,
   a black trail behind it, it rolls into the dead wing and goes in off the runway's end */
function ygTransportRun(S) {
  const m = makeTransportMesh().root; const p = v3(YG.rx + 10, YG.land + 3.2, -640); m.position.copy(p); m.rotation.order = 'YXZ'; G.world.add(m); const snd = makeLoop('engine'); snd.set(0.5, 0, 26);
  // landing gear: four-wheel main bogies under each fairing, the twin nose wheel under the glazed chin
  { const tyre = mat('il76tyre', { color: 0x1a1a1a, rough: 0.9 }), strut = mat('il76strut', { color: 0x8a8e90, rough: 0.4, metal: 0.6 }), wg = new THREE.CylinderGeometry(0.62, 0.62, 0.45, 14);
    const wheel = (x, z) => { const w = new THREE.Mesh(wg, tyre); w.rotation.z = Math.PI / 2; w.position.set(x, -2.58, z); m.add(w); };
    for (const s of [-1, 1]) { for (const z of [-2.4, -0.6, 1.2, 3.0]) { wheel(s * 2.55, z); wheel(s * 3.25, z); } const leg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 6), strut); leg.position.set(s * 2.9, -2.15, 0.3); m.add(leg); }
    for (const x of [-0.35, 0.35]) wheel(x, -18.2); const nl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 0.2), strut); nl.position.set(0, -1.9, -18.2); m.add(nl); }
  const engL = v3(15.7, 1.0, -3.8); // starboard outer engine, in the plane's own frame
  let v = 6, t = 0, hit = 0, pr = null, launched = false, done = false; const fallV = v3();
  // the fighters: in from the sea on the right, low over the runway, out past it
  const jets = [0, 1].map((k) => { const j = makeJetMesh(); j.root.scale.setScalar(1.05); G.world.add(j.root); return { j, a: v3(YG.rx + 820 + k * 40, 70 + k * 8, -560 + k * 60), b: v3(YG.rx - 900 + k * 40, 150, -1700 + k * 60) }; });
  let jt = -1; const JS = 230;
  G.updaters.push((dt) => { if (G.mode !== 'play') { snd.stop(); for (const q of jets) G.world.remove(q.j.root); return true; } t += dt;
    if (!hit) { v = Math.min(64, v + dt * 4.0); p.z -= v * dt; if (p.z < -1010) { p.y += Math.max(0, v - 52) * 0.5 * dt; m.rotation.x = Math.min(0.13, m.rotation.x + dt * 0.06); } }
    else { // hit: the starboard wing drops, the nose drops, it slides off to the right as it falls
      v = Math.max(34, v - dt * 4); p.z -= v * dt; fallV.y -= 5.5 * dt; p.y += fallV.y * dt; p.x += (t - hit) * 2.2 * dt; m.rotation.z = Math.max(-0.95, m.rotation.z - dt * 0.32); m.rotation.x = Math.max(-0.35, m.rotation.x - dt * 0.12);
      const e = m.localToWorld(engL.clone()); for (let k = 0; k < 2; k++) particle({ add: true, x: e.x + rand(-1, 1), y: e.y + rand(-0.5, 0.5), z: e.z + rand(0, 2), vy: rand(0.5, 2), life: rand(0.25, 0.5), size: rand(2.5, 4), size1: 1, alpha: 1, color: [1, 0.7, 0.3], color1: [0.9, 0.2, 0.02] });
      particle({ x: e.x, y: e.y, z: e.z + 3, vx: rand(-0.5, 0.5), vy: rand(0.5, 1.5), vz: rand(-0.5, 0.5), life: rand(7, 11), size: 2.5, size1: 11, alpha: 0.75, color: [0.1, 0.09, 0.08], color1: [0.25, 0.24, 0.23], drag: 0.5 });
      if (Math.random() < 0.06) { const d = new THREE.Mesh(new THREE.BoxGeometry(rand(0.4, 1.4), 0.1, rand(0.4, 1.2)), MT.burnt()); d.position.copy(e); G.world.add(d); const dv = v3(rand(-4, 4), rand(-2, 3), rand(-2, 6)); let dt0 = 0; G.updaters.push((d2) => { dt0 += d2; dv.y -= 9.8 * d2; d.position.addScaledVector(dv, d2); d.rotation.x += d2 * 5; if (d.position.y < YG.land || dt0 > 8) { G.world.remove(d); return true; } }); }
      if (p.y < YG.land + 2.5 && !done) { done = true; explode(p.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 6, dmg: 0, vdmg: 0 }); SFX.explosion(p, 3); G.shake += 0.5;
        for (let k = 0; k < 4; k++) { const q = p.clone().add(v3(rand(-15, 15), 1, rand(-20, 20))); addEmitter(q, 'fire', rand(3, 4.5), 22); addEmitter(q.clone().add(v3(0, 6, 0)), 'smoke', rand(6, 9), 2.4); }
        m.traverse((o) => { if (o.isMesh) o.material = MT.burnt(); }); p.y = YG.land + 1.2; m.rotation.set(-0.06, m.rotation.y + 0.4, -0.5); m.position.copy(p); snd.stop();
        S.later(1.2, () => S.radio('보라매 1', '스플래시 원. 적 수송기 격추 확인.', { dur: 2.6 })); for (const q of jets) G.world.remove(q.j.root); return true; } }
    m.position.copy(p); snd.at(p, 120, 1.4, 26 + v * 0.4);
    // the fighters' run: they start when the transport is rolling fast; the leader fires as it lifts
    if (jt < 0 && p.z < -880) { jt = 0; jets.forEach((q) => { q.voice = jetVoice(); }); }
    if (jt >= 0) { jt += dt; for (const q of jets) { const L = q.a.distanceTo(q.b), k = Math.min(1, jt * JS / L); q.j.root.position.lerpVectors(q.a, q.b, k); q.j.root.lookAt(q.b); q.j.root.rotateY(Math.PI); if (q.voice) q.voice.update(q.j.root.position, dt); if (k >= 1 && q.voice) { q.voice.stop(); q.voice = null; } } }
    if (!launched && jt > 2.2) { launched = true; const lead = jets[0].j.root, from = lead.localToWorld(v3(1.6, -0.6, -1));
      const aim = () => m.localToWorld(engL.clone());
      pr = new Proj('missile', from, aim().sub(from).normalize().multiplyScalar(160), { team: 'ally', guide: aim, turn: 4, accel: 120, vmax: 340, prox: true, life: 8 });
      S.radio('보라매 1', '보라매 1, 표적 포착. 폭스 쓰리!', { dur: 2.4 }); }
    if (launched && !hit && pr && (!pr.alive || pr.pos.distanceTo(m.localToWorld(engL.clone())) < 6)) { if (pr.alive) pr.kill(); hit = t; fallV.set(0, 2, 0);
      const e = m.localToWorld(engL.clone()); explode(e, { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0 }); SFX.explosion(e, 2); S.later(0.8, () => S.sayBg('한지운 하사', '맞았다! 수송기 엔진에 불붙었다!', { dur: 2.4 })); } });
}
/* attack helicopters and the troop lift crossing the beach low, one of the lift shot down into the sea */
function ygHeloWave(S, z0) {
  airPass('cobra', [-60, 30, z0 + 260], [-40, 34, -900], { speed: 50, rockets: [[-12, -410], [52, -410], [80, -474]] });
  airPass('cobra', [70, 28, z0 + 300], [90, 32, -900], { speed: 50, rockets: [[20, -440], [-60, -470]] });
  const lift = [];
  [[-100, 0], [-60, 30], [-20, 10], [20, 40], [60, 20]].forEach(([x, dz], i) => { const v = new Vehicle('heli', x, z0 + 320 + dz, { team: 'ally', armed: false, invuln: i !== 2, y: 22, path: [[x, 20, z0 + 100], [x * 0.8, 24, -300], [x * 0.6, 30, -700], [x * 0.5, 40, -1400]], speed: 38 }); lift.push(v); });
  S.later(5.5, () => { const v = lift[2]; if (!v || !v.alive) return; const from = v3(30, 4, -430); new Proj('missile', from, v.pos.clone().sub(from).normalize().multiplyScalar(140), { team: 'enemy', life: 4 });
    S.later(Math.max(0.4, from.distanceTo(v.pos) / 140), () => { if (v.alive) v.die(); S.radio('항공 통제', '수리온 3번기 피격! 추락한다! 추락한다!', { dur: 2.6 }); }); });
  return lift;
}

defMission({
  cardAt: 'manual', id: 'm9', act: '3막 · 반격', num: '미션 9', title: '작전명 쌍룡-인천',
  dateText: '2032년 3월 15일 05:40', dateShort: '2032.03.15', place: '영종도 · 용유도 해변 → 인천공항 → 청라하늘대교', placeShort: '영종도', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x7d858e, 0xa5a9ae, 0xc0beb8], glow: 0xd8a878, glowDir: [0.3, 0.05, 1], fog: 0x9a9fa5, fogD: 0.0021, hemi: [0xc8ccd2, 0x6a665e, 1.0], sun: [0xf0d8c0, 0.95], sunDir: [0.3, 0.35, 1], snow: 0, viewDist: 220, battle: 0.45, windSnd: 0.6, exposure: 1.12, flashes: 0.25, flashDir: [0, -1] }, // an overcast grey morning, as in the reference photos
  loadout: { weapons: ['rifle', 'pistol'], nades: 4 },
  bounds: [-170, YG.end - 60, 180, 900],
  build(S) { buildYongyu(); G.inY = G.groundAt; G.ygPension = ygFallingPension(80, YG.road0 - 18); G.ygCol = null; G.ygShipIn = false; G.ddFire = null; G.vehWalls = true; G.swayMul = 2.4; G.vehSlope = true; },
  phases: [
    /* --- 1. 서해: 상륙함에서 해안까지 --- */
    {
      setup(S) { S.player(0, 200, 0, 0.4); },
      async run(S) {
        const LX = -20, LZ = 430; const lhd = makeLHD(); lhd.position.set(LX, 0, LZ); G.world.add(lhd); const STERN = LZ - lhd.userData.L / 2;
        const dds = []; for (const [x, z] of [[-260, 720], [-140, 800], [140, 760], [280, 700], [420, 820]]) { const d = makeShip(150, 18, 12); d.position.set(x, 0, z); d.rotation.y = rand(-0.3, 0.3) + Math.PI / 2; G.world.add(d); dds.push(d); }
        // the fleet's guns: every shot a real round arcing in over the beach, its smoke left hanging across the sky
        const navalFire = S.every(1.4, () => { const d = pick(dds); const p = d.position.clone().add(v3(rand(-40, 40), 14, 0)); ygShipShot(p, ygShipAim(-560, -420, 200), rand(5, 7)); });
        const acvs = []; G.crushers = [];
        for (let i = 0; i < 12; i++) { const col = (i % 3) - 1, row = Math.floor(i / 3); const a = makeACV(0x5b6150, `${3}-${String(i + 1).padStart(2, '0')}`); a.root.position.set(LX + col * 6.6, -0.35, STERN + 9 + row * 11.5); G.world.add(a.root);
          { const base = [-128, -96, -64, -36, -12, 6, 30, 54, 80, 104, 128, 150][i], c = base + rand(-9, 9); /* not a parade: each boat its own line, speed, landfall and angle — never into a hovercraft's lane */
            a.beachLane = i === 4 || [67, 116, -50, -112].some((hx) => Math.abs(c - hx) < 12.2) ? base : c; }
          a.stopZ = i === 4 ? -362 : -362 + rand(-10, 9); a.vmax = i === 4 ? 9 : rand(7.4, 10.6); a.yawT = i === 4 ? 0 : rand(-0.2, 0.2); a.lane = LX + col * 6.6; a.state = 'dock'; a.t0 = row * 2.4 + (col + 1) * 0.3; a.sp = 0; a.moving = false; acvs.push(a); G.crushers.push(a); }
        const mine = acvs[4]; mine.mine = true; acvInterior(mine, 6);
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
          await S.cam(v3(LX + 1.5, 5.2, STERN + 68), v3(LX, 2.5, STERN - 20), 0); S.fade(0, 1.5);
          go = true;
          await S.say('마이어스 대령', '전 부대, 작전 개시. 쌍룡, 물에서 나온다.', { radio: true, dur: 3.2 });
          await S.cam(v3(LX - 1.5, 4.0, STERN + 40), v3(LX, 2, STERN - 30), 4, (t) => t);
          await S.cam(v3(LX + 26, 1.8, STERN - 22), v3(LX, 1.5, STERN + 2), 0); S.camFov(52);
          await S.say('상륙함 통제', '만조 0540. 함미문 개방. 1제대 출수, 출수, 출수!', { radio: true, dur: 3 });
          await S.cam(v3(LX + 22, 2.4, STERN - 34), v3(LX, 1, STERN - 8), 5, (t) => t);
          await S.fade(1, 0.5); T += 30;
          acvs.forEach((a, i) => { a.lane = a.beachLane; a.state = 'sea'; a.moving = true; a.sp = a.vmax; a.root.position.set(a.lane, -0.35, a === mine ? 262 : 236 + rand(0, 62)); a.root.rotation.set(0, (a.yawT || 0) * 1.6, 0); });
          hovers.forEach((h, i) => { h.position.set(HOVX[i], 0.2, 272 + rand(0, 70)); h.rotation.y = h.userData.yawT = rand(-0.08, 0.08); h.userData.stopZ = [-344, -338, -348, -341][i]; });
          for (let i = 0; i < 6; i++) { const b = makeShip(60, 10, 6); b.position.set(-260 + i * 100, 0, 330 + rand(-30, 30)); b.rotation.y = Math.PI / 2; G.world.add(b); }
          // the assault ship comes up past the wave; the destroyer 율곡이이 runs in on the right flank, firing
          lhd.rotation.y = Math.PI; lhd.position.set(-185, 0, 763); if (lhd.userData.gate) lhd.userData.gate.rotation.x = 0;
          G.lhdRun = { v: 24 }; const lhdSnd = makeLoop('engine'); let horned = false;
          G.updaters.push((dt) => { if (G.mode !== 'play') { lhdSnd.stop(); return true; } const R = G.lhdRun; const p = lhd.position; if (p.z < -20) R.v = Math.max(0, R.v - dt * 5); p.z -= R.v * dt; lhdSnd.at(p.clone().add(v3(0, 0, -100)), 120, 1.4, 22);
            const bow = v3(p.x, 0.3, p.z - 148); if (R.v > 2 && Math.random() < 0.7) for (const sx of [-1, 1]) particle({ x: bow.x + sx * rand(2, 9), y: 0.4, z: bow.z + rand(0, 12), vx: sx * rand(3, 8), vy: rand(1.5, 4), vz: rand(0, 4), life: 1.6, size: 1.5, size1: 5, alpha: 0.55, color: [0.9, 0.93, 0.95], grav: 3 });
            if (!horned && p.z < 690) { horned = true; tone({ dur: 3.2, f: 82, type: 'sawtooth', gain: 0.18, att: 0.15, wet: 0.7 }); tone({ dur: 3.2, f: 123, type: 'sawtooth', gain: 0.1, att: 0.15, wet: 0.7 }); } });
          const dd = makeDestroyer('992'); dd.position.set(205, 0, 250); G.world.add(dd); dds.push(dd);
          const ddShot = () => ygShipShot(dd.localToWorld(dd.userData.gun.clone()), ygShipAim(-470, -420, 140), 4.5);
          G.updaters.push((dt) => { if (G.mode !== 'play') return true; const p = dd.position; if (p.z > -110) p.z -= 11 * dt; else if (dd.rotation.y > -Math.PI / 2) dd.rotation.y = Math.max(-Math.PI / 2, dd.rotation.y - dt * 0.15); });
          G.ddFire = S.every(2.6, ddShot);
          S.fade(0, 0.6);
          S.camFov(56); await S.cam(v3(-152, 3.2, 430), v3(-182, 20, 620), 0);
          S.later(0.6, () => S.say('상륙함 통제', '독도함, 증속. 제2제대 엄호 위치로.', { radio: true, dur: 2.8 }));
          await S.cam(v3(-150, 3.6, 392), v3(-190, 28, 470), 6.5, (t) => t);
          await S.cam(v3(292, 14, 236), v3(205, 10, 168), 0); S.camFov(50);
          ddShot(); S.later(1.4, () => S.say('구축함 율곡이이', '율곡이이, 해안 사격 개시. 모래언덕 진지 제압한다.', { radio: true, dur: 3 }));
          await S.cam(v3(286, 11, 168), v3(200, 10, 96), 4.5, (t) => t);
          await S.cam(v3(40, 30, 205), v3(0, 0, 60), 0); S.camFov(58);
          S.later(1.2, () => { for (let i = 0; i < 3; i++) S.later(i * 0.45, () => jetPass([-90 + i * 30, 40, 520], [-60 + i * 30, 60, -900], { speed: 260 })); });
          await S.cam(v3(10, 16, 95), v3(0, 2, -120), 6, (t) => t);
          await S.say('박도현 중위', '1소대! 램프 내려가면 나만 보고 뛴다! 모래언덕까지 멈추지 마라!', { radio: true, dur: 3.2 });
          await S.fade(1, 0.4);
        });
        { const ls = []; lhd.traverse((o) => { if (o.isLight) ls.push(o); }); for (const l of ls) l.parent.remove(l); }
        // inside our ACV, then up through the hatch to see it all
        P.ride = { obj: mine.root, off: [-1.05, 0.3, 3.75] }; P.locked = true; P.noFire = true; P.yaw = Math.PI - 0.55; P.pitch = 0.04; P.hideVM = true;
        S.fade(0, 0.8); S.hint('상륙장갑차 안 · 마우스로 둘러보기', 4);
        const eng = makeLoop('engine'); eng.set(0.45, 0, 4);
        await S.say('리선우 병장', '…하느님, 부처님, 아무나 좀 들어주시오.', { dur: 2.8 });
        await S.say('서한준', '하사님, 손이 안 멈춥니다.', { dur: 2.4 });
        await S.say('한지운 하사', '괜찮다. 내 등만 보고 뛰어.', { dur: 2.6 });
        await S.say('박도현 중위', '서한준! 해치 열고 바깥 봐라!', { dur: 2.2 });
        SFX.metal(mine.root.position.clone().add(v3(0, 2.4, 1)));
        if (mine.turret) mine.turret.position.x = 1.05; { const y0 = P.yaw; S.tween(1.0, (k) => { P.ride.off[0] = lerp(-1.05, -0.25, k); P.ride.off[1] = lerp(0.3, 1.32, k); P.ride.off[2] = lerp(3.75, 1.0, k); P.yaw = lerp(y0, 0.55, k); P.pitch = lerp(P.pitch, 0.02, k); }); }
        P.hideVM = false; G.bossMusic = true; G.musicMin = 0.7;
        // the helicopters come in low over us: gunships for the dune line, the troop lift, one of them hit
        S.later(2, () => ygHeloWave(S, mine.root.position.z));
        const ping = S.every(0.35, () => { if (Math.random() < 0.55) { SFX.metal(mine.root.position.clone().add(v3(rand(-1.5, 1.5), 2, rand(-3, 3)))); if (Math.random() < 0.2) G.shake += 0.08; } });
        const geysers = S.every(0.7, () => { const mp = mine.root.position; const p = v3(mp.x + rand(-60, 60), 0, mp.z + rand(-70, 20)); FX.splash(p, rand(2.5, 4.5)); SFX.explosion(p, 0.8); if (p.distanceTo(mp) < 22) G.shake += 0.4; });
        const mg = S.every(0.12, () => { const mp = mine.root.position; const from = v3(pick([-12, 52]) + rand(-2, 2), YG.land + 2.6, -410); const to = v3(mp.x + rand(-14, 14), rand(0, 3), mp.z + rand(-25, 15)); tracer(from, to, [1, 0.5, 0.3], 450); if (Math.random() < 0.3) FX.splash(to, 0.2); });
        // shore batteries answering: their rounds arc out over us into the sea, trails and all
        const shore = S.every(2.2, () => { const mp = mine.root.position; const from = v3(rand(-200, 200), YG.land + 30, rand(-620, -540)); const t = v3(mp.x + rand(-80, 80), 0, mp.z + rand(-40, 60)); const T = 4.5; new Proj('naval', from, v3((t.x - from.x) / T, (t.y - from.y + 0.5 * 4 * T * T) / T, (t.z - from.z) / T), { target: t, life: T + 2, team: 'enemy', noPlayer: true }); });
        await S.until(() => mine.root.position.z < -30);
        S.radio('항공 통제', '선제 타격 들어간다. 해안선에서 머리 숙여라.', { dur: 2.6 });
        const wave = (dx, delay) => S.later(delay, () => { const mp = mine.root.position;
          [[0, 0], [-34, 26], [34, 26], [-68, 52], [68, 52]].forEach(([ox, oz], j) => { const x = mp.x + dx + ox; const tx = [x - 30, x - 10, x + 10, x + 30].map((bx) => [bx + rand(-6, 6), -420 - rand(0, 40)]);
            jetPass([x, 85 + j * 3, mp.z + 520 + oz], [x + rand(-20, 20), 120, -1400], { speed: 230, bombs: tx, noPlayer: true, dmg: 0 }); }); });
        wave(0, 1.5); wave(-90, 7); wave(80, 12); S.missionCard(2.2); // the title as the first fighters scream over the hatch
        await S.until(() => mine.root.position.z < -110);
        await S.say('박도현 중위', '모래언덕 위 적이다! 사격 개시!', { dur: 2 });
        P.noFire = false; P.locked = false; S.hint('해치 밖 · 모래언덕 위 적에게 사격할 수 있어요', 4);
        S.later(2, () => S.radio('상륙장갑차 3-06', '좌측 3-06, 피격! 침수된다!', { dur: 2.4 }));
        S.later(2.2, () => { const v = acvs[7]; v.sunk = true; v.moving = false; const vp = v.root.position.clone(); explode(vp.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0 }); addEmitter(vp.clone().add(v3(0, 1, 0)), 'fire', 1.6, 20, 16); addEmitter(vp.clone().add(v3(0, 3, 0)), 'smoke', 2, 3, 30); S.tween(6, (k) => { v.root.position.y = -0.35 - k * 3.5; v.root.rotation.z = k * 0.6; }); G.shake += 0.6; });
        await S.until(() => mine.root.position.z < -290);
        await S.say('박도현 중위', '머리 숙여! 상륙한다! 램프 내려가면 바로 뛰어!', { dur: 2.4 });
        S.tween(0.6, (k) => { P.ride.off[0] = lerp(-0.25, 0, k); P.ride.off[1] = lerp(1.32, 0.05, k); P.ride.off[2] = lerp(1.0, 2.6, k); });
        P.yaw = Math.PI; P.noFire = true; P.hideVM = true;
        await S.until(() => mine.state === 'beached');
        G.shake += 0.6; SFX.metal(mine.root.position); await S.wait(0.6);
        await S.tween(0.9, (k) => { mine.ramp.rotation.x = k * 1.32; }, (t) => t * t);
        if (mine.redLight) mine.redLight.intensity = 0;
        S.stop(ping); S.stop(mg); S.stop(geysers); S.stop(shore); eng.stop();
        G.bossMusic = null; G.musicMin = 0.5; S.later(20, () => { G.musicMin = 0; });
        const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' };
        const mp = mine.root.position; const rearZ = mp.z + 6.5;
        if (mine.interior) mine.root.remove(mine.interior);
        P.ride = null; P.locked = false; P.noFire = false; P.hideVM = false;
        S.player(mp.x + 0.8, rearZ + 1.2, 0, 0); P.pos.y = G.groundAt(P.pos.x, P.pos.z);
        squad(S, [{ key: 'park', name: names.park, x: mp.x - 0.8, z: rearZ }, { key: 'lee', name: names.lee, x: mp.x + 2, z: rearZ + 0.6 }, { key: 'yoon', name: names.yoon, x: mp.x - 2, z: rearZ + 0.8 }, { key: 'han', name: names.han, x: mp.x + 0.4, z: rearZ + 2 }]);
        acvs.forEach((a) => { if (a.sunk || a === mine) return; S.later(rand(0.3, 2.4), () => { if (a.state !== 'beached') return; S.tween(0.9, (k) => { a.ramp.rotation.x = k * 1.32; }); const ap = a.root.position;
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
        for (const bx of [-12, 52]) for (let i = 0; i < 3; i++) enemy(bx - 1.5 + i * 1.5, -413, { tag: 'pill' + bx, kind: i === 1 ? 'heavy' : 'rifle', hold: true, view: 140, hp: 160, acc: 1.1 });
        for (let i = 0; i < 30; i++) enemy(rand(-125, 145), -414 + rand(-1.5, 1.5), { tag: 'dune', hold: true, view: 130, crouch: Math.random() < 0.6, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' });
        const pr = S.pressure({ from: [[-130, -500], [-70, -505], [-25, -500], [30, -505], [110, -500], [150, -495]], ahead: 25, to: () => [rand(-110, 130), rand(-430, -415)], tag: 'dune', max: 28, every: 0.8, heavy: 0.3 });
        // riflemen and MG teams on the restaurant roofs along the coast road, firing down over the dune line
        for (const s of G.ygShopPos || []) { if (Math.abs(s.x) < 26) continue; for (let k = 0; k < (Math.random() < 0.45 ? 2 : 1); k++) enemy(s.x + rand(-s.w / 3, s.w / 3), s.z + rand(-s.d / 4, s.d / 4), { y: s.y, tag: 'roof', hold: true, view: 170, crouch: Math.random() < 0.4, kind: Math.random() < 0.3 ? 'heavy' : 'rifle', acc: 0.9 }); }
        // two of their IFVs dug in on the coast road at either end of the beach, until our tanks find them
        const ifvs = [[-112, -455], [136, -455]].map(([x, z]) => new Vehicle('bmp', x, z, { team: 'enemy', armed: true, hp: 500, yaw: Math.PI, reload: 2.2, range: 160 }));
        ifvs.forEach((v, i) => S.later(20 + i * 6, () => { if (!v.alive) return; v.die(); S.sayBg('기갑 소대', i ? '우측 해안도로 장갑차 격파!' : '좌측 해안도로 장갑차 격파!', { dur: 2 }); }));
        for (let i = 0; i < 26; i++) { const a = ally(rand(-110, 120), rand(-352, -338), { hp: 90 }); beachRun(a, -392); }
        G.hitMul = 0.7; G.ygShipIn = true; // we are ashore: the fleet lifts its fire inland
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
        const mgFire = S.every(0.08, () => { const nx = pick([-12, 52]); if (!aliveEnemies('pill' + nx).length) return; const from = v3(nx + rand(-1, 1), YG.land + 2.6, -411); const to = v3(rand(-80, 90), rand(0.2, 1.6), rand(-395, -350)); tracer(from, to, [1, 0.55, 0.3], 480); if (Math.random() < 0.15) FX.dust(to, 2, [0.6, 0.56, 0.5], 0.3); });
        S.later(16, () => { for (const nx of [-12, 52]) S.later(nx < 0 ? 0 : 2.2, () => { const p = v3(nx, YG.land + 1.5, -410); explode(p, { noPlayer: true, size: 2.6, radius: 6, dmg: 900, delayed: false }); addEmitter(p.clone().add(v3(0, 2, 0)), 'smoke', 3, 2.2); S.sayBg('기갑 소대', nx < 0 ? '좌측 토치카 격파!' : '우측 토치카 격파!', { dur: 2 }); }); });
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
        pr.stop(); S.stop(mgFire);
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
        { const t0 = G.time; S.obj('K808 집결 대기'); await S.until(() => col.every((v) => v.pi >= (v.path ? v.path.length : 0)) || G.time - t0 > 90); } // never re-route one still on its way up off the beach: it would turn into the pensions
        const mine = col[3]; for (const v of col) { v.o.yieldPeople = false; v.o.noDetour = true; v.stopped = true; }
        for (const k of ['park', 'yoon']) giEmbark(S, S.sq[k], mine); for (const k of ['lee', 'han']) giEmbark(S, S.sq[k], col[2]);
        await giBoard(S, mine, [0.45, 2.05, 1.0]);
        S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = 2;
        for (const a of G.actors) if (a.alive && a.team === 'ally' && hiddenFromView(a.pos)) a.remove();
        G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
        // drive: every vehicle down its lane to a given z, keeping its place in the column
        const side = (v) => v.pos.x - ygCx(v.pos.z) < 0, lanes = col.map((v) => (side(v) ? -6.5 : 6.5)), order = col.map((v) => col.filter((o) => side(o) === side(v) && o.pos.z < v.pos.z).length);
        /* down the lane, following the road's bends: a point every 12 m on the curve */
        const driveTo = (z, sp = 9) => col.forEach((v, i) => { const end = z + order[i] * 22, pts = []; for (let zz = v.pos.z - 12; zz > end; zz -= 12) pts.push(v3(ygCx(zz) + lanes[i], 0, zz)); pts.push(v3(ygCx(end) + lanes[i], 0, end)); v.path = pts; v.pi = 0; v.speed = sp; v.stopped = false; });
        S.obj('인천공항 남쪽 도로 돌파 — 영종으로');
        S.env({ fogD: 0.0013 }); driveTo(YG.air1 - 40);
        S.hint('K808 해치 기관총 · 매복조를 하나라도 쓰러뜨리면 후속 차량이 처리해요 · <kbd>2</kbd> 대공미사일', 6);
        // cover where the ambushes wait: wrecks on the verge, the airport's ground equipment behind the fence
        const grp = [[16, -660, 4], [-34, -800, 5], [17, -960, 4], [-34, -1120, 5], [17, -1330, 5]].map(([x, z, n]) => { const c = ygCx(z); carProp(c + Math.sign(x) * (Math.abs(x) - 1.6), z + 6, 0.3 + ygYaw(z), 0x4a5560, true); if (x > 0) carProp(c + x + 2, z + 9.5, -0.2 + ygYaw(z), 0x6a2a2a, true, true); return { x: c + x, z, n, w: 1.4 }; });
        const amb = ambushRun(S, mine, grp);
        S.later(3, () => S.radio('사령부', '쌍룡-고성, 해안 확보. 동부 축선 순조롭다.', { dur: 2.8 }));
        S.until(() => mine.pos.z < -560).then(() => { S.sayBg('윤하린 중사', '왼쪽! 인천공항입니다… 다 불타고 있습니다.', { dur: 2.8 }); ygTransportRun(S); });
        S.until(() => mine.pos.z < -900).then(() => S.threat('heli', { x: -500, z: -1300, path: [[-200, 40, -1100], [-60, 36, -950], [60, 40, -1150], [-40, 38, -1300]], line: '공격 헬기! 활주로 쪽입니다!' }));
        S.until(() => mine.pos.z < -1180).then(() => S.sayBg('리선우 병장', '오른쪽 저 유리 건물… 파라다이스시티 아이가?', { dur: 2.6 }));
        await S.until(() => mine.pos.z < YG.air1 + 20);
        S.stop(amb);
        // the long stretch past 신불IC to 영종IC goes by on a card; the column is drawn up again at the edge of the new town
        await S.fade(1, 0.8);
        for (const a of aliveEnemies()) a.remove();
        await S.black(['10분 후', '영종IC · 영종국제도시'], 2.6);
        { const dz = (YG.city0 - 40) - mine.pos.z; col.forEach((v, i) => { v.pos.z += dz; v.pos.x = ygCx(v.pos.z) + lanes[i]; v.yaw = ygYaw(v.pos.z) + Math.PI; v.m.root.position.copy(v.pos); v.m.root.rotation.y = v.yaw; v.stopped = true; }); }
        S.fade(0, 1);
        S.radio('박도현 중위', '영종 시가지다. 고층 아파트 옥상 조심해라!', { dur: 2.8 });
        // the town: a barricade across the boulevard; the column halts short of it and the strike opens it
        const bx = ygCx(YG.barr), bar = ygBarricade(YG.barr, { fire: true, ox: bx });
        for (let i = 0; i < 10; i++) enemy(bx + rand(-12, 12), YG.barr - rand(4, 14), { tag: 'barr', hold: true, view: 140, crouch: Math.random() < 0.5, kind: Math.random() < 0.3 ? 'heavy' : 'rifle' });
        driveTo(YG.barr + 30);
        const amb2 = ambushRun(S, mine, [[30, -1640, 4], [-30, -1760, 4]].map(([x, z, n]) => ({ x: ygCx(z) + x, z, n, w: 1.4 })));
        await S.until(() => mine.pi >= mine.path.length || (mine.cs || 0) < 0.3 && mine.pos.z < YG.barr + 80);
        S.stop(amb2);
        G.strikeMode = 'air'; S.give('desig');
        await S.say('박도현 중위', '바리케이드다! 서한준, 표적지시기! 공군 불러서 길 열어!', { dur: 3 });
        S.hint('<kbd>4</kbd> 표적지시기 · 바리케이드를 조준하고 <kbd>좌클릭</kbd>', 6);
        S.obj('표적지시기로 바리케이드 공습', v3(bx, YG.land + 2, YG.barr - 4));
        G.onExplode = (pos) => { if (bar.alive && Math.abs(pos.z - (YG.barr - 4)) < 20 && Math.abs(pos.x - bx) < 22 && pos.y < YG.land + 8) { bar.blow(); for (const a of aliveEnemies('barr')) a.hurt(9999, null); } };
        { const t0 = G.time; await S.until(() => !bar.alive || G.time - t0 > 30); }
        if (bar.alive) { jetPass([-600, 90, YG.barr], [600, 100, YG.barr], { speed: 280, bombs: [[bx - 6, YG.barr - 4], [bx + 6, YG.barr - 4]], noPlayer: true, dmg: 0 }); await S.wait(3.2); bar.blow(); for (const a of aliveEnemies('barr')) a.hurt(9999, null); } // nobody called it in: the flight on station does it anyway
        G.onExplode = null; G.strikeMode = null; S.take('desig');
        await S.say('박도현 중위', '길 열렸다! 다리까지 멈추지 마라!', { dur: 2.4 });
        // 청라하늘대교: never stop; 세종대왕 in the channel firing over us at the 청라 shore; the deck charges at the second tower
        driveTo(YG.end - 10); S.obj('청라하늘대교 돌파 — 청라로');
        const sj = makeDestroyer('991'); sj.position.set(260, 0, -2780); sj.rotation.y = -Math.PI / 2 + 0.3; G.world.add(sj);
        let sjFire = null;
        S.until(() => mine.pos.z < YG.br0 + 60).then(() => { S.env({ fogD: 0.0011 });
          S.radio('구축함 세종대왕', '세종대왕, 청라 해안 사격 개시. 다리 위 아군 머리 위로 넘긴다.', { dur: 3.2 });
          sjFire = S.every(2.4, () => ygShipShot(sj.localToWorld(sj.userData.gun.clone()), v3(pick([-1, 1]) * rand(70, 260), YG.land + 2, rand(YG.end - 140, YG.end - 320)), 5.5)); }); // well beyond where the column stops
        const bridgeBar = ygBarricade(-2610);
        S.until(() => mine.pos.z < YG.br0 - 120).then(() => { S.radio('윤하린 중사', '다리 위에 바리케이드! 세종대왕, 사격 요청!', { dur: 2.6 }); S.later(2.2, () => { const t = v3(0, YG.deck + 1, -2614); ygShipShot(sj.localToWorld(sj.userData.gun.clone()), t, 3.6); S.later(3.6, () => { bridgeBar.blow(); S.sayBg('한지운 하사', '날아갔다! 세종대왕 고맙다!', { dur: 2 }); }); }); });
        S.until(() => mine.pos.z < YG.pyl - 60).then(() => S.threat('heli', { x: 600, z: -3200, path: [[200, 70, -2900], [60, 60, -2700], [-120, 70, -2900], [40, 66, -3100]], line: '공격 헬기! 다리 오른쪽입니다!' }));
        const amb3 = ambushRun(S, mine, [[12, -2520, 4], [-12, -2830, 5]].map(([x, z, n]) => { carProp(Math.sign(x) * 12.6, z + 6, 0.2, 0x777777, true); return { x, z, n, w: 1.2 }; }));
        S.until(() => mine.pos.z < YG.t1 + 40).then(() => {
          S.radio('사령부', '적 공병이 두 번째 주탑 상판에 폭약 설치 중! 아군 전투기 진입한다!', { dur: 3 });
          const saps = []; for (let i = 0; i < 4; i++) saps.push(enemy(pick([-11, 11]) + rand(-1, 1), YG.t2 - 18 - rand(0, 8), { tag: 'sap', hold: true, view: 120, crouch: true }));
          S.later(5, () => { jetPass([300, 40, YG.t2 + 400], [-300, 60, YG.t2 - 900], { speed: 300 }); for (let i = 0; i < 30; i++) S.later(0.8 + i * 0.03, () => { const t = v3(rand(-12, 12), YG.deck + 0.3, YG.t2 - 10 - i * 1.2); tracer(t.clone().add(v3(40, 40, 60)), t, [1, 0.7, 0.4], 600); FX.dust(t, 3, [0.6, 0.56, 0.5], 0.4); });
            S.later(1.6, () => { for (const a of saps) if (a.alive) a.hurt(9999, null); S.sayBg('리선우 병장', '공병 정리됐슴다! 다리 안 무너진다!', { dur: 2.4 }); });
            // one stay parts with a crack and whips across the sky
            S.later(2.2, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 60, 5), mat('ygcab', { color: 0xe8ebee })); c.position.set(17, YG.deck + 40, YG.t2 - 30); G.world.add(c); SFX.metal(c.position); G.shake += 0.4; let t = 0; G.updaters.push((dt) => { t += dt; c.rotation.x = Math.sin(t * 3) * 0.6 * Math.exp(-t * 0.6) + t * 0.1; c.position.y = YG.deck + 40 - t * 4; if (t > 6) { G.world.remove(c); return true; } }); }); }); });
        S.until(() => mine.pos.z < YG.t2 - 80).then(() => S.sayBg('윤하린 중사', '청라 진입! 다리 다 건넜습니다!', { dur: 2.4 }));
        await S.until(() => mine.pi >= mine.path.length || mine.pos.z < YG.end + 10);
        S.stop(amb3); S.stop(regen); if (sjFire) S.stop(sjFire); G.hitMul = 1;
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos) || a.pos.distanceTo(P.pos) > 60) a.remove();
        await S.until(() => (mine.cs || 0) < 0.4);
        S.take('k21mg'); await giDismount(S, mine);
      },
    },
    /* --- 4. 청라: 다음 목표는 경인고속도로 --- */
    {
      setup(S) { S.player(-6, YG.end + 8, 0); },
      async run(S) {
        await S.say('박도현 중위', '청라 확보. 전원 집결!', { dur: 2.4 });
        await S.cut(async () => {
          const fd = scene.fog.density; scene.fog.density = 0.0008;
          await S.cam(v3(30, YG.land + 14, YG.end + 60), v3(0, 70, YG.t1), 0); S.camFov(52); S.music('sad');
          await S.radio('사령부', '쌍룡-인천, 영종도 확보 확인. 인천공항 장악, 청라 교두보 확보.', { dur: 3.4 });
          S.cam(v3(-20, YG.land + 20, YG.end + 40), v3(YG.yjx, 30, -2800), 7, (t) => t * t * (3 - 2 * t)); // round to the strait, 영종대교 broken in it, the airport smoke beyond
          await S.say('윤하린 중사', '…영종대교가 끊어졌습니다.', { dur: 2.8 });
          await S.say('리선우 병장', '공항이 아직도 타고 있슴다.', { dur: 2.6 });
          await S.radio('수도방위사령부', '전 제대 재편성 후 5일 뒤 서인천IC 집결. 경인고속도로로 서울 진격한다.', { dur: 4 });
          await S.say('박도현 중위', '서울까지 30킬로미터다. 오늘은 여기서 쉰다.', { dur: 3.2 });
          await S.fade(1, 2.5); scene.fog.density = fd;
        });
      },
    },
  ],
});
