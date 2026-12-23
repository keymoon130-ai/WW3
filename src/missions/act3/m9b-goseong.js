/* ========== MISSION 10 「작전명 쌍룡-고성」: 고성 거진 해안 상륙 → 해안 마을 → 큰길 전차 진격 → 골목·큰길 돌파 → 7번 국도 교량 폭파 ==========
   The same morning as Incheon, the east wing: US Marines (we are 에단 콜) land at 거진, fight up through the old town with
   ROK Marine K2s until the lead tank is killed in the main street, go on through the alleys and cross streets, and drop the
   7번 국도 viaduct the enemy's supply runs down. It ends watching our armour go past on the viaduct and the sky full of ours. */

const GS_NAMES = { lopez: '로페즈 중위', reyes: '레예스 상병', miller: '밀러 일병', brooks: '브룩스 하사' };
/* the squad, wherever they are needed on a restart (never popped in where we can see) */
function gsSq(S, x, z) {
  squad(S, [
    { key: 'lopez', name: GS_NAMES.lopez, x: x + 0.8, z: z - 2.2, o: { style: 'usmc' } },
    { key: 'reyes', name: GS_NAMES.reyes, x: x - 1.6, z: z + 0.6, o: { style: 'usmc', kind: 'heavy' } },
    { key: 'miller', name: GS_NAMES.miller, x: x + 1.8, z: z + 1.0, o: { style: 'usmc' } },
    { key: 'brooks', name: GS_NAMES.brooks, x: x - 0.4, z: z + 2.2, o: { style: 'usmc' } },
  ]);
}
const GS_FOL = ['reyes', 'miller', 'brooks'];
/* a ship's gun: the flash out at sea and the round arcing in with its smoke behind it */
function gsShipShot(from, target, T = 6) {
  for (let i = 0; i < 4; i++) particle({ add: true, x: from.x, y: from.y, z: from.z, vx: rand(-3, 3), vy: rand(0, 2), vz: rand(-3, 3), life: 0.3, size: rand(6, 12), color: [1, 0.72, 0.4] });
  for (let i = 0; i < 6; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-2, 2), vy: rand(0.5, 2), vz: rand(-2, 2), life: 3, size: 2, size1: 7, alpha: 0.35, color: [0.75, 0.75, 0.72] });
  flashLight(from, 0xffa050, 60, 160, 0.2); SFX.shot('cannon', from);
  const g = 4, vel = v3((target.x - from.x) / T, (target.y - from.y + 0.5 * g * T * T) / T, (target.z - from.z) / T);
  return new Proj('naval', from.clone(), vel, { target, life: T + 3, noPlayer: true, noAlly: true });
}
/* where the fleet's rounds land once we are ashore: the hills and the far ends of the coast, never the streets we are in */
function gsShipAim() { const z = rand(-760, -560); let x = rand(-420, 420); if (Math.abs(x - 98) < 60) x += x < 98 ? -80 : 80; return v3(x, G.groundAt(x, z) + 1, z); }
/* a visible rocket: the motor's flame and smoke along the way, the hit when it gets there */
function gsRocket(from, to, onHit, sp = 70) {
  const m = new THREE.Mesh(PROJ_MESH.rocket, mat('gunM', { color: 0x1a1b1c })); m.position.copy(from); G.world.add(m); const L = from.distanceTo(to); let t = 0;
  SFX.shot('rpg', from); FX.muzzle(from, to.clone().sub(from).normalize(), 2); for (let i = 0; i < 10; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-1.5, 1.5), vy: rand(0, 1.5), vz: rand(-1.5, 1.5), life: 1.6, size: 0.6, size1: 2.4, alpha: 0.5, color: [0.78, 0.77, 0.74] });
  G.updaters.push((dt) => { t += dt; const k = Math.min(1, t * sp / L); const p = from.clone().lerp(to, k); p.y += Math.sin(k * Math.PI) * 0.6; m.position.copy(p); m.lookAt(to); FX.smokeTrail(p, 1.2, m); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.06, size: 0.7, color: [1, 0.7, 0.3] });
    if (k >= 1 || G.mode !== 'play') { G.world.remove(m); if (k >= 1) onHit(to); return true; } });
}
/* the lead tank killed in the street: the hit, the turret thrown off, the ammunition cooking off, the fire and the black smoke */
function gsTankKill(S, v) {
  const p = v.pos.clone(); v.invuln = false; v.die(); v.stopped = true; v.path = null;
  explode(p.clone().add(v3(0, 1.6, 0)), { radius: 10, dmg: 160, vdmg: 0, size: 3.4, noPlayer: true });
  flashLight(p.clone().add(v3(0, 4, 0)), 0xffb060, 220, 120, 0.9); G.shake += 1.6; G.ringT = 3; S.blur(3, 0); S.later(0.15, () => S.blur(0, 1.6));
  for (let i = 0; i < 60; i++) particle({ add: i < 24, x: p.x, y: p.y + 2, z: p.z, vx: rand(-14, 14), vy: rand(4, 22), vz: rand(-14, 14), life: rand(0.8, 2.2), size: rand(1.2, 3.2), size1: rand(3, 7), alpha: 0.9, color: i < 24 ? [1, 0.6, 0.25] : [0.18, 0.16, 0.15], grav: 9, drag: 0.6 });
  // the turret leaves the hull: up, turning over, down on the far pavement
  const tu = v.m.turret; if (tu) { const w = tu.getWorldPosition(v3()); const q = tu.getWorldQuaternion(new THREE.Quaternion()); G.world.attach(tu); let t = 0; const vel = v3(rand(-2.5, -1.2), 13, rand(-3, -1)), spin = v3(rand(-2, 2), rand(-3, 3), rand(1.5, 3));
    G.updaters.push((dt) => { t += dt; vel.y -= 14 * dt; tu.position.addScaledVector(vel, dt); tu.rotation.x += spin.x * dt; tu.rotation.y += spin.y * dt; tu.rotation.z += spin.z * dt; FX.smokeTrail(tu.position, 2);
      const gy = G.groundAt(tu.position.x, tu.position.z) + 0.6; if (tu.position.y < gy && vel.y < 0) { tu.position.y = gy; FX.dust(tu.position, 18, [0.4, 0.37, 0.33], 1.4); SFX.metal(tu.position); SFX.explosion(tu.position, 0.6); G.shake += 0.4; addEmitter(tu.position.clone().add(v3(0, 0.5, 0)), 'fire', 0.8, 16, 60); return true; } if (G.mode !== 'play') return true; }); }
  // cook-off: the rounds going in the hull, every one a jet of flame out of the hatches
  for (let i = 0; i < 9; i++) S.later(0.6 + i * rand(0.35, 0.8), () => { const q = p.clone().add(v3(rand(-1, 1), 2.4, rand(-2, 2))); FX.explosion(q, rand(0.6, 1.1)); SFX.explosion(q, 0.7); flashLight(q, 0xffa040, 60, 40, 0.2); for (let k = 0; k < 8; k++) particle({ add: true, x: q.x, y: q.y, z: q.z, vx: rand(-2, 2), vy: rand(8, 16), vz: rand(-2, 2), life: 0.5, size: 1.4, size1: 0.3, color: [1, 0.75, 0.3], grav: 4 }); G.shake += 0.15; });
  gsSmoke(p.x, p.y + 1.5, p.z, { h: 140, w: 7, flames: 2, speed: 6 });
  // the men walking beside it
  for (const a of G.actors) if (a.alive && a.team === 'ally' && !a.hero && a.pos.distanceTo(p) < 7) { FX.blood(a.chest(v3())); a.die(); }
}
/* the riflemen on the roofs and balconies along a stretch of street or alley: up on the parapet over it, looking down */
function gsRoofMen(tag, ax, az, bx, bz, n, o = {}) {
  const out = []; const segD = (x, z) => { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
  const cand = (G.gsB || []).filter((b) => b.flat && segD(b.x, b.z) < (o.r ?? 24) && segD(b.x, b.z) > 3).sort(() => Math.random() - 0.5);
  /* a man is only put where rounds from the street can reach his chest: from a few points along the line we come up (a house behind
     a taller one, or one whose near edge faces away, would leave him shooting at us with nothing we could do about it) */
  const seen = (x, y, z) => { for (let k = 0; k <= 8; k++) { const f = k / 8, px = ax + (bx - ax) * f, pz = az + (bz - az) * f; for (const off of [0, -6, 6]) { const ox = px + (bz === az ? 0 : off), oz = pz + (bz === az ? off : 0);
    const o = v3(ox, G.groundAt(ox, oz) + 1.6, oz); if (floorAt(ox, oz, o.y - 1.3) > o.y - 1.2) continue; const d = v3(x, y, z).sub(o), L = d.length(); d.normalize(); const r = rayWorld(o, d, L); if (!(r.c && r.t < L - 0.35)) return true; } } return false; };
  for (const b of cand) { if (out.length >= n) break; if (b.used) continue;
    // the roof edge nearest the street
    const vx = bx - ax, vz = bz - az, t = clamp(((b.x - ax) * vx + (b.z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), sx = ax + vx * t, sz = az + vz * t;
    const ex = clamp(sx, b.x0 + 0.42, b.x1 - 0.42), ez = clamp(sz, b.z0 + 0.42, b.z1 - 0.42); /* right up against the parapet and standing to fire over it: crouched 0.8 m back they were out of reach of every round from the street */
    if (!seen(ex, b.top + 1.35, ez)) continue; b.used = true;
    out.push(enemy(ex, ez, { y: b.top + 0.02, tag, hold: true, view: 140, crouch: false, kind: Math.random() < 0.25 ? 'heavy' : 'rifle', acc: 0.85, yaw: Math.atan2(-(sx - ex), -(sz - ez)) }));
    if (b.bal && out.length < n && Math.random() < 0.6) out.push(enemy(b.bal.x, b.bal.z, { y: b.bal.y, tag, hold: true, view: 120, kind: 'rifle', acc: 0.8 })); }
  /* a man behind a parapet ducks when he is hit at or suppressed, then comes back up to fire: he never stays down out of reach */
  const tok = G.token; G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') return true; let any = false;
    for (const a of out) { if (!a.alive) continue; any = true; if (!a.wantCrouch) { a._duck = 0; continue; } a._duck = (a._duck || 0) + dt; if (a._duck > (a._up ??= rand(1.4, 3.2))) { a.wantCrouch = false; a.supp = 0; a._duck = 0; a._up = rand(1.4, 3.2); } }
    return !any; });
  return out;
}
/* men waiting round a corner or in a yard, who come out when we get close: never made in plain view */
function gsAmbush(S, tag, at, spots, n, r = 14) {
  S.until(() => Math.hypot(P.pos.x - at[0], P.pos.z - at[1]) < r).then(() => { let k = 0;
    for (const [x, z] of spots.sort(() => Math.random() - 0.5)) { if (k >= n) break; const p = v3(x, G.groundAt(x, z), z); if (!hiddenFromView(p) && p.distanceTo(P.pos) < 40) continue; k++; enemy(x, z, { tag, rush: Math.random() < 0.5, goTo: [at[0] + rand(-3, 3), at[1] + rand(-3, 3)], view: 60, kind: Math.random() < 0.3 ? 'heavy' : 'rifle' }); } });
}
/* another fireteam of ours working its own way up, cover to cover, fighting whatever it meets */
function gsTeam(S, n, x, z, pts, o = {}) {
  const men = []; for (let i = 0; i < n; i++) men.push(ally(x + rand(-2.5, 2.5), z + rand(-2.5, 2.5), { style: 'usmc', hp: o.hp ?? 140 }));
  (async () => { for (const [px, pz, hold] of pts) { if (!men.some((m) => m.alive)) return;
      men.forEach((m, i) => { if (!m.alive) return; S.later(rand(0, 1.4), () => { if (!m.alive) return; const c = coverNear(px + rand(-3, 3), pz + rand(-3, 3), 5); m.goTo = c; m.o.speed = rand(4.2, 5); m.wantCrouch = false; }); });
      const t0 = G.time; await S.until(() => G.time - t0 > 14 || men.filter((m) => m.alive && m.goTo && m.pos.distanceTo(m.goTo) > 2).length === 0);
      for (const m of men) if (m.alive) { m.goTo = null; m.wantCrouch = true; m.home = m.pos.clone(); }
      await S.wait(hold ?? rand(2.5, 5)); } })();
  return men;
}
/* the background war: jets high and low, our helicopters going over in their own lines, the fleet's guns at sea */
function gsWarSky(S) {
  let next = 3;
  return S.every(1, () => { if (G.cut || --next > 0) return; next = randi(7, 12); const r = Math.random(), c = camera.position;
    if (r < 0.4) { const y = rand(120, 260), z = rand(-700, -200), dir = Math.random() < 0.5 ? 1 : -1; for (let k = 0; k < 2; k++) S.later(k * rand(0.4, 0.9), () => jetPass([-dir * 1400, y + k * 14, z + k * 30], [dir * 1400, y + rand(-20, 30), z + rand(-120, 120)], { speed: rand(220, 270), noPlayer: true, dmg: 0 })); }
    else if (r < 0.75) { const x0 = rand(-260, 260); for (let k = 0; k < randi(2, 4); k++) S.later(k * rand(0.6, 1.6), () => airPass(Math.random() < 0.4 ? 'osprey' : 'cobra', [x0 + k * rand(18, 30), rand(38, 70), 700 + rand(0, 80)], [x0 + rand(-160, 160), rand(50, 90), -1300], { speed: rand(40, 52), tilt: 0.9 })); }
    else { const n = randi(3, 6); for (let k = 0; k < n; k++) S.later(k * 0.25, () => { const fx = rand(-500, 500), fz = rand(500, 800); gsShipShot(v3(fx, 10, fz), gsShipAim(), rand(6, 8)); }); } });
}
/* the landing's own air: something of ours over the beach every few seconds while the boats go in and the Marines fight up off the sand.
   Gunship pairs come in over the boats and rocket the waterfront, F-35Bs bomb the town behind it, Ospreys and Super Stallions lift
   the next wave inland, a pair of Cobras runs the length of the beach. Every pass its own height, speed, spacing and line */
/* the radio after a shoot-down: it waits for the missile to be on its way (a few seconds), not ahead of what we see */
function gsLandAir(S) {
  if (G.gsAir && G.gsAir.tok === G.token && G.updaters.includes(G.gsAir.h)) return G.gsAir;
  let next = 1, last = -1, downs = 0, lastDown = G.time - 25, safe = 0, pend = 0;
  /* now and then an Osprey (only an Osprey, 2026-12-18 user) is taken by a shoulder-fired missile from the town: at most six a landing, 25 s apart */
  /* (2026-12-18 user: seen more, mostly early on the beach, not too many) the first three on the beach most likely carry a missile,
     28 s and two safe flights apart; then now and then; five a landing at most. Counted when the missile actually flies (only when she is in sight) */
  /* (2026-12-18 user: "I never saw one fall") one is only sent while our view takes in the beach or the sea (in the ACV hatch, or looking
     along the shore), one at a time; it crosses that view low over the sand (cr below) and is only hit while it is ON screen. Downs at least
     28 s apart (later 40) with two Osprey flights getting through in between; counted when the missile flies */
  const mp = () => { if (P.pos.z < -50 && downs < 3) return null; if (pend && G.time - pend < 40) return null; pend = 0;
    if (downs >= 5 || G.time - lastDown < (downs < 3 ? 28 : 40) || safe < (downs ? 2 : 0) || Math.random() > (downs < 3 ? 0.9 : 0.45)) { safe++; return null; } safe = 0; pend = G.time;
    return { manpads: true, onLaunch: () => { downs++; lastDown = G.time; pend = 0; }, onDown: true }; }; /* (2026-12-18 user) no radio or shouts about it at all: it is just seen */
  const shore = () => { const live = aliveEnemies().filter((e) => e.pos.z < -30 && e.pos.z > -130 && Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) > 28);
    return live.length && Math.random() < 0.6 ? pick(live) : [rand(-110, 120), rand(-48, -70)]; };
  const inland = () => { let x = rand(-260, 260); if (Math.abs(x) < 30) x += Math.sign(x || 1) * 40; return [x, rand(-170, -440)]; };
  /* (9-4 step 8) run by the sky war: the landing's own passes are its main business every 3-6 s; now and then a dogfight far inland, flak
     over the town or a jet low over the roofs, and the trails, contrails and wreck smoke stay in the sky */
  const landing = () => {
    let r; do r = downs < 3 && P.pos.z > -50 && (downs === 0 || Math.random() < 0.35) ? 2 : randi(0, 4); /* the first one as soon as we are on the beach */ while (r === last && downs >= 3 && Math.random() < 0.8); last = r; /* Ospreys more often until three have gone down */
    const bx = P.pos.x + rand(-140, 140), sea = Math.max(P.pos.z, 0) + rand(520, 720);
    if (r === 0) { // two Cobras in over the boats, rockets into the houses on the front
      const n = Math.random() < 0.3 ? 3 : 2; for (let k = 0; k < n; k++) S.later(k * rand(0.5, 1.4), () => { const x = bx + k * rand(14, 26) * (k % 2 ? -1 : 1), y = rand(24, 40);
        airPass('cobra', [x, y, sea + k * rand(10, 40)], [x + rand(-90, 90), y + rand(4, 14), -900], Object.assign({ speed: rand(47, 56), rockets: [shore(), shore()] })); }); }
    else if (r === 1) { // F-35Bs low and fast, bombs on the town behind the beach
      const n = randi(2, 3), x0 = rand(-200, 200), y0 = rand(70, 120); for (let k = 0; k < n; k++) S.later(k * rand(0.35, 0.8), () => { const [tx, tz] = inland(), [ux, uz] = inland();
        jetPass([x0 + k * rand(25, 45), y0 + k * rand(6, 14), sea + 300], [tx + rand(-60, 60), y0 + rand(20, 50), -1600], { speed: rand(230, 270), bombs: [[tx, tz], [ux, uz]], noPlayer: true, dmg: 0, pool: true }); }); }
    else if (r === 2) { // the next wave lifting inland: Ospreys, staggered
      const n = randi(2, 4), x0 = rand(-260, 220); for (let k = 0; k < n; k++) S.later(k * rand(0.8, 2.2), () => { const y = rand(48, 86), x = x0 + k * rand(20, 36) + rand(-8, 8);
        const m0 = k === n - 1 ? mp() : null; /* no radio call for it (2026-12-18 user) */
        /* the one that will be hit flies down the beach, low over the sand and the surf, and is hit there (o.beach), so it falls on the
           open beach or into the sea where it is seen - not over the town where the houses hide it (2026-12-18 user) */
        /* (2026-12-18 user: "just make it blow when it passes over the beach") the one to be hit comes in from the sea close by us, and the
           missile meets it as it crosses the sand (o.beach: launched over the surf on the way in) */
        const cr = m0 ? (() => { const xb = P.pos.x + pick([-1, 1]) * rand(25, 80), yb = rand(34, 46); m0.beach = [-20, 70];
          return [[xb, yb, Math.max(P.pos.z, 0) + rand(480, 600)], [xb + rand(-60, 60), yb + rand(4, 12), -1300]]; })() : null;
        airPass('osprey', cr ? cr[0] : [x, y, sea + k * rand(20, 60)], cr ? cr[1] : [x + rand(-180, 60), y + rand(4, 18), -1300], Object.assign({ tilt: rand(0.8, 1.05), speed: rand(40, 50) }, m0 || {})); }); }
    else if (r === 3) { // a pair of Cobras along the beach, low over the surf, raking the front as they go
      const dir = Math.random() < 0.5 ? 1 : -1, z0 = rand(18, 60); for (let k = 0; k < 2; k++) S.later(k * rand(0.7, 1.3), () => { const y = rand(20, 32), z = z0 + k * rand(10, 22);
        airPass('cobra', [-dir * 700, y, z], [dir * 700, y + rand(2, 10), z + rand(-40, 30)], { speed: rand(46, 54), rockets: [shore(), shore(), shore()] }); }); }
    else { // jets high over the whole landing, and a gunship pair off at the edge of sight
      const y = rand(150, 260), z = rand(-600, 200), dir = Math.random() < 0.5 ? 1 : -1; for (let k = 0; k < randi(2, 4); k++) S.later(k * rand(0.3, 0.8), () => jetPass([-dir * 1500, y + k * 12, z + k * 40], [dir * 1500, y + rand(-20, 30), z + rand(-150, 150)], { speed: rand(240, 290), noPlayer: true, dmg: 0, pool: true }));
      const x0 = rand(-500, -250) * dir; for (let k = 0; k < 2; k++) S.later(1 + k * 0.9, () => airPass('cobra', [x0 + k * 22, rand(30, 46), 600], [x0 + rand(-100, 100), 40, -900], { speed: rand(46, 52) })); } };
  const W = S.skyWar('gs', { every: [3, 6], first: 1, front: [0, -1], events: { landing: { fn: landing, rep: true }, jets: 0, heli: 0, strike: 0, dogfight: 1, flak: 1, low: 1 } });
  return (G.gsAir = { h: W.h, tok: G.token });
}
/* the town past the main street, zone by zone: the men of every zone from the one we start in onward are placed at once (so the
   ones further up are already there when we come round the corner), each zone only once per mission start */
function gsZones(S, from) {
  if (!G.gsZ || G.gsZ.tok !== G.token) G.gsZ = { tok: G.token };
  const Z = G.gsZ, order = ['a1', 'b', 'c'], k0 = order.indexOf(from);
  for (const z of order.slice(k0)) { if (Z[z]) continue; Z[z] = true;
    if (z === 'a1') {
    gsRoofMen('a1', 8, -188, 30, -188, 4, { r: 10 }); gsRoofMen('a1', 30, -188, 30, -215, 3, { r: 10 }); gsRoofMen('a1', 44, -215, 44, -255, 5, { r: 10 });
    gsAmbush(S, 'a1', [30, -196], [[30, -214], [36, -215], [44, -222], [44, -230]], 3, 9);
    gsAmbush(S, 'a1', [44, -228], [[44, -252], [44, -246], [56, -262], [30, -262]], 3, 10);
    }
    if (z === 'b') {
    gsRoofMen('b', -10, GS.B, 120, GS.B, 12, { r: 18 });
    const bMen = []; for (let i = 0; i < 12; i++) bMen.push(enemy(rand(52, 150), GS.B + pick([-1, 1]) * rand(4.6, 6.2), { tag: 'b', view: 130, crouch: Math.random() < 0.6, kind: Math.random() < 0.3 ? 'heavy' : 'rifle' }));
    const bPr = S.pressure({ from: [[160, GS.B - 3], [180, GS.B + 3], [130, -290], [70, -292], [-20, GS.B], [80, -236]], ahead: -60, to: () => [rand(50, 120), GS.B + pick([-1, 1]) * rand(4, 6)], tag: 'b', max: 14, every: 1.4, heavy: 0.25 });
      Z.bPr = bPr;
    gsRoofMen('a2', 96, -270, 96, -312, 4, { r: 10 }); gsRoofMen('a2', 110, -312, 110, -365, 5, { r: 10 });
    gsAmbush(S, 'a2', [96, -290], [[96, -310], [104, -312], [110, -320], [110, -326]], 3, 10);
    gsAmbush(S, 'a2', [110, -334], [[110, -358], [110, -352], [124, -372], [96, -372]], 3, 10);
    }
    if (z === 'c') {
    gsRoofMen('c', 60, GS.C, 190, GS.C, 10, { r: 18 });
    for (let i = 0; i < 10; i++) enemy(rand(118, 190), GS.C + pick([-1, 1]) * rand(4.6, 6.2), { tag: 'c', view: 130, crouch: Math.random() < 0.6, kind: Math.random() < 0.3 ? 'heavy' : 'rifle' });
    } }
}
/* the hovercraft's tanks are ROK Marine K2s: swap the generic deck tanks for K2 meshes at the same places */
function gsHoverK2(h) { for (const t of h.userData.tanks) { const k = makeK2Mesh(); k.root.position.copy(t.root.position); h.add(k.root); h.remove(t.root); t.root = k.root; } }
/* a craft's deck, then its ramp, then the sand: the height under a tank driving off */
function gsDeckOff(h) { return (x, z) => { const l = h.worldToLocal(v3(x, 0, z)), gy = G.groundAt(x, z); if (Math.abs(l.x) > 6.6 || l.z > 12.5) return gy; if (l.z > -12.6) return Math.max(gy, h.position.y + 1.98); if (l.z > -15.8) return Math.max(gy, h.position.y + lerp(1.98, 0.45, (-12.6 - l.z) / 3.2)); return gy; }; }
/* a tank reversing down the main street, its front armour still towards them (the vehicles only know forwards: sent to a point behind it,
   it used to turn round in the street and put its nose into a house). Waits for anyone standing behind it */
function gsBackOff(v, zTo) { const tok = G.token; let s = 0, t = -0.7; v.path = null; v.stopped = true; G.updaters.push((dt) => { if (G.token !== tok || !v.alive || v.path) return true; if ((t += dt) < 0) return; /* the driver finds reverse */
  const left = zTo - v.pos.z, fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), in2 = (q) => { const x = q.x - v.pos.x, z = q.z - v.pos.z, b = -(x * fx + z * fz); return b > 0 && b < 8 && Math.abs(x * -fz + z * fx) < 2.5; };
  const want = left < 0.1 || in2(P.pos) || G.actors.some((a) => a.alive && in2(a.pos)) ? 0 : Math.min(2.8, Math.sqrt(2 * 0.9 * left)); s += clamp(want - s, -3 * dt, 1.1 * dt); v.yaw += clamp(angDiff(v.yaw, 0), -0.12 * dt, 0.12 * dt) * Math.min(1, s); v.pos.x -= fx * s * dt; v.pos.z -= fz * s * dt; return left < 0.1 && s < 0.02; }); }
function gsK2(x, z, path, o = {}) { return new Vehicle('tank', x, z, Object.assign({ k2: true, team: 'ally', armed: true, invuln: true, speed: 3.4, path, reload: 5, range: 160, accurate: true, yieldPeople: false, noDetour: true, yaw: 0 }, o)); }
/* the two K2s, wherever they should be on a restart */
function gsTanks(S, a, b) {
  if (G.gsT && G.gsT.tok === G.token && G.gsT.list.every((v) => v.alive || v.dead)) return G.gsT.list;
  const list = [gsK2(-1.0, a, null), gsK2(1.0, b, null)]; G.gsT = { tok: G.token, list }; return list;
}

defMission({
  id: 'm9b', act: '3막 · 반격', num: '미션 9', title: '작전명 쌍룡-고성',
  dateText: '2032년 3월 15일 06:50', dateShort: '2032.03.15', place: '동해 · 강원도 고성 거진', placeShort: '고성', who: '에단 콜 하사 · 미 해병대', whoShort: '에단 콜',
  env: { sky: [0x6e7884, 0x9aa0a6, 0xb8b2a8], glow: 0xe8b080, glowDir: [0.15, 0.08, 1], fog: 0x969ba0, fogD: 0.0032, hemi: [0xc0c6cc, 0x5e5a52, 0.95], sun: [0xf2d6b8, 0.9], sunDir: [0.25, 0.32, 1], snow: 0, viewDist: 170, battle: 0.45, windSnd: 0.55, exposure: 1.1, flashes: 0.55, flashDir: [0, -1] },
  allyStyle: 'usmc', loadout: { weapons: ['usrifle', 'pistol'], nades: 4 },
  cardAt: 'manual', // the title card types itself in three seconds after our head comes up out of the hatch
  bounds: [-78, -505, 208, 330],
  build(S) { cobraReady(); k2Ready(); buildGoseongTown(); G.gsT = null; G.swayMul = 1.6; G.vehSlope = true; },
  phases: [
    /* --- 1. 상륙: 상륙장갑차 안 → 해치 → 해안 → 램프 --- */
    {
      setup(S) { S.player(0, 300, 0); },
      async run(S) { { const fg = MUSIC.fileGain; MUSIC.fileGain = 0.05; S.music('m9b-landing.mp3'); MUSIC.fileGain = fg; } /* (2026-12-19 user) the track runs from the start, barely there inside the hull, and swells when the hatch opens */
        // the fleet off the coast: the big deck, the destroyers firing, the landing ships
        { const lhd = makeMakinIsland({ speed: 2 }); lhd.position.set(-120, 0, 980); lhd.rotation.y = 0.3; G.world.add(lhd); }
        const dds = []; for (const [x, z, r] of [[-330, 620, 1.4], [-60, 760, 1.7], [260, 640, 1.3], [470, 820, 1.9]]) { const d = makeBurke(['125', '83', '86', '88'][dds.length], { speed: 2 }); d.position.set(x, 0, z); d.rotation.y = r; G.world.add(d); dds.push(d); }
        const fleet = S.every(1.3, () => { const d = pick(dds); const from = d.position.clone().add(v3(rand(-40, 40), 12, 0)); const tgt = G.gsAshore ? gsShipAim() : v3(rand(-150, 180), 0, rand(-130, -60)); tgt.y = G.groundAt(tgt.x, tgt.z) + 1; gsShipShot(from, tgt, rand(5, 7)); });
        G.gsFleet = { h: fleet, tok: G.token };
        // nine ACVs, each on its own line and speed; two hovercraft with the K2s behind them
        const acvs = []; G.crushers = [];
        const LANES = [-112, -84, -58, -14, 2, 20, 70, 96, 124];
        LANES.forEach((lx, i) => { const a = makeACV(0x6a6448, `B-${21 + i}`, { us: 1, gun30: i === 1 || i === 7 }); const mine = i === 4; const x = mine ? lx : lx + rand(-6, 6);
          a.root.position.set(x, -0.35, mine ? 300 : 280 + rand(-30, 60)); a.root.rotation.y = mine ? 0 : rand(-0.12, 0.12); G.world.add(a.root);
          Object.assign(a, { lane: x, stopZ: mine ? 2 : rand(-1, 6), vmax: mine ? 9 : rand(7.6, 10.4), sp: 0, state: 'sea', moving: true, yawT: mine ? 0 : rand(-0.18, 0.18), mine }); acvs.push(a); G.crushers.push(a); });
        const mine = acvs[4]; acvInterior(mine, 6);
        // the men in the back are Marines: re-dress the seated figures
        mine.men = mine.men.map((m) => { const n = makeSoldierMesh('usmc'); n.root.position.copy(m.root.position); n.root.rotation.copy(m.root.rotation); poseSoldier(n, { crouch: 1, aim: 0, moving: false }, 1); m.root.parent.add(n.root); m.root.parent.remove(m.root); return n; });
        const hov = [-32, 42].map((x, i) => { const h = makeHover({ us: 1 }); gsHoverK2(h); h.position.set(x + rand(-2, 2), 0.2, 360 + i * 40); h.rotation.y = rand(-0.06, 0.06); h.userData.stopZ = [3, 5][i]; G.world.add(h); return h; });
        G.gsBoats = { acvs, hov, tok: G.token };
        let T = 0;
        G.updaters.push((dt) => { if (G.mode !== 'play') return true; T += dt;
          for (const a of acvs) { if (a.sunk) continue; const r = a.root, p = r.position;
            if (a.state === 'beached') { if (a.bump > 0) { a.rx0 ??= r.rotation.x; a.bump = Math.max(0, a.bump - dt * 0.9); r.rotation.x = a.rx0 + a.bump * Math.sin((1 - a.bump) * 14) * 0.06; } continue; }
            const ground = G.groundAt(p.x, p.z), onLand = ground > -0.25, rem = p.z - a.stopZ;
            const want = (a.mine ? G.gsMySp ?? a.vmax : a.vmax) * (onLand ? clamp(rem / 12, 0.12, 0.7) : 1); a.sp = lerp(a.sp, want, dt * (want < a.sp ? 1.6 : 0.8));
            if (onLand && !a.landed) { a.landed = true; a.bump = 1; if (a.mine) G.shake += 0.35; FX.dust(p.clone().add(v3(0, 0.5, -4)), 4, [0.72, 0.68, 0.6], 0.6); }
            if (rem > 0.3) p.z -= a.sp * dt; else { a.state = 'beached'; a.moving = false; a.bump = Math.max(a.bump || 0, 0.8); }
            p.x = lerp(p.x, a.lane, Math.min(1, dt * 0.25)); r.rotation.y = lerp(r.rotation.y, a.yawT, Math.min(1, dt * 0.4));
            a.bump = Math.max(0, (a.bump || 0) - dt * 0.9); const rock = a.bump * Math.sin((1 - a.bump) * 14) * 0.06;
            p.y = onLand ? ground : -0.35 + Math.sin(T * 1.5 + a.lane) * 0.14; r.rotation.x = (onLand ? -Math.atan2(G.groundAt(p.x, p.z - 3) - G.groundAt(p.x, p.z + 3), 6) : Math.sin(T * 1.2 + a.lane) * 0.035) + rock; r.rotation.z = onLand ? 0 : Math.sin(T * 0.9 + a.lane) * 0.035;
            for (const w of a.wheels) w.rotation.x -= a.sp * dt / 0.62;
            if (!onLand && Math.random() < 0.6) for (const sx of [-1, 1]) particle({ x: p.x + sx * rand(1.2, 1.8), y: 0.2, z: p.z - 4.2, vx: sx * rand(1.5, 3.5), vy: rand(1.5, 4), vz: rand(-1, 1), life: 1, size: 0.5, size1: 1.8, alpha: 0.55, color: [0.88, 0.92, 0.94], grav: 6 }); }
          for (const h of hov) { const hp = h.position, sz = h.userData.stopZ; h.cs = lerp(h.cs || 0, hp.z > sz ? Math.min(10, (hp.z - sz) * 0.6 + 0.3) : 0, Math.min(1, dt * 0.6)); if (hp.z > sz) hp.z = Math.max(sz, hp.z - h.cs * dt); hp.y = Math.max(0.2, G.groundAt(hp.x, hp.z) + 0.3) + (hp.z > 12 ? Math.sin(T * 2 + hp.x) * 0.1 : 0); h.userData.fan0.rotation.z += dt * 30; h.userData.fan1.rotation.z += dt * 30;
            if (h.cs > 1 && Math.random() < 0.7) for (let k = 0; k < 2; k++) particle({ x: hp.x + rand(-7, 7), y: 0.6, z: hp.z + rand(-11, 11), vx: rand(-5, 5), vy: rand(1.5, 4), vz: rand(3, 8), life: 1.6, size: 1, size1: 4, alpha: 0.5, color: [0.86, 0.9, 0.93], grav: 2 }); } });
        // inside our ACV: red light, the men either side, us at the front of the bench
        P.ride = { obj: mine.root, off: [-1.05, 0.3, -0.5] }; P.locked = true; P.noFire = true; P.yaw = Math.PI - 0.5; P.pitch = 0.02; P.hideVM = true;
        const eng = makeLoop('engine'); eng.set(0.45, 0, 4); const sea = makeLoop('sea'); sea.set(0.3); G.gsSea = sea;
        S.hint('상륙장갑차 안 · 마우스로 둘러보기', 4);
        const ping = S.every(0.4, () => { if (Math.random() < 0.5) { SFX.metal(mine.root.position.clone().add(v3(rand(-1.5, 1.5), 2, rand(-3, 3)))); if (Math.random() < 0.2) G.shake += 0.06; } });
        await S.wait(1.6);
        await S.say('로페즈 중위', '블루 투, 해안까지 3분. 램프 내려가면 방파제까지 안 멈춘다.', { dur: 3.2 });
        await S.say('레예스 상병', '인천 쪽은 벌써 붙었답니다. 무전이 난리입니다.', { dur: 2.8 });
        await S.say('밀러 일병', '하사님, 여기 원래 북한 땅이었습니까?', { dur: 2.4 });
        await S.say('에단 콜', '반만. 휴전선이 저 산 바로 너머였어.', { dur: 2.8 });
        await S.say('로페즈 중위', '에단 콜, 해치 열고 해안 봐라.', { dur: 2.2 });
        // up through the hatch: the whole landing at once
        SFX.metal(mine.root.position.clone().add(v3(0, 2.4, 1))); if (mine.turret) mine.turret.position.x = 1.05;
        { const y0 = P.yaw; S.tween(1.0, (k) => { P.ride.off[0] = lerp(-1.05, -0.25, k); P.ride.off[1] = lerp(0.3, 1.32, k); P.ride.off[2] = lerp(-0.5, 1.0, k); P.yaw = lerp(y0, 0.12, k); P.pitch = lerp(0.02, 0.03, k); }); }
        P.hideVM = false; G.bossMusic = true; G.musicMin = 0.7; S.missionCard(1.0 + 3); { S.music('m9b-landing.mp3'); musicGain(0.75, 1.6); duckSfx(0.6, 2); S.later(16, () => duckSfx(1, 5)); } /* (2026-12-19 user: music drowned all else) swells from almost nothing to a little under the old level; the fight is turned down less */ /* (2026-12-19 user's own Suno track) the landing music comes in as the head comes up out of the hatch, over a fight turned down for it, as in 인천 */ /* the hatch tween is 1 s: head out, then three seconds of the beach before the card */
        // the Cobras go in over us and rocket the waterfront; the troop lift behind them; one of ours hit on the way in
        S.later(1.5, () => { airPass('cobra', [-40, 32, mine.root.position.z + 240], [-60, 36, -900], { speed: 50, rockets: [[-24, -48], [30, -50]] }); airPass('cobra', [58, 28, mine.root.position.z + 280], [40, 32, -900], { speed: 52, rockets: [[60, -52], [-4, -70]] }); S.radio('바이퍼 2-1', '바이퍼 2-1, 해안도로 건물 로켓 사격. 블루 투, 머리 숙여.', { dur: 3 }); });
        S.later(6, () => { for (const [x, d, y] of [[-150, 0, 62], [-112, 40, 70], [-180, 70, 58]]) airPass('osprey', [x, y, 760 + d], [x - 80, y + 10, -1200 + d], { tilt: 0.9, speed: rand(42, 48) }); S.radio('레드 플라이트', '레드 플라이트, 내륙 강하 지점으로. 7번 국도 서쪽.', { dur: 2.8 }); });
        S.later(13, () => gsLandAir(S));
        S.later(10, () => { for (let k = 0; k < 3; k++) S.later(k * rand(0.3, 0.7), () => jetPass([-300 + k * 40, 70 + k * 8, 700], [-200 + k * 60, 110, -1400], { speed: 250, bombs: [[-180 + k * 30, -560], [-140 + k * 30, -600]], noPlayer: true, dmg: 0 })); });
        const geysers = S.every(0.6, () => { const mp = mine.root.position; const near = Math.random() < 0.16; const p = near ? v3(mp.x + pick([-1, 1]) * rand(9, 16), 0, mp.z + rand(-14, 6)) : v3(mp.x + rand(-70, 70), 0, mp.z + rand(-70, 20)); if (p.z < 14) return; FX.splash(p, near ? 6 : rand(2.5, 4.5)); SFX.explosion(p, near ? 1.5 : 0.8); flashLight(p.clone().add(v3(0, 2, 0)), 0xffb070, near ? 60 : 30, near ? 120 : 80, 0.2); if (p.distanceTo(mp) < 22) G.shake += near ? 0.6 : 0.35;
          if (near) for (let i = 0; i < 40; i++) particle({ x: p.x, y: 1, z: p.z, vx: (mp.x - p.x) * rand(0.2, 0.5), vy: rand(6, 14), vz: (mp.z - p.z) * rand(0.2, 0.5), life: 1.6, size: 0.8, size1: 2.6, alpha: 0.7, color: [0.85, 0.9, 0.93], grav: 9 }); });
        const mg = S.every(0.12, () => { const mp = mine.root.position; const from = v3(pick([-26, 18, 62]) + rand(-2, 2), 5 + rand(0, 4), -50); const to = v3(mp.x + rand(-16, 16), rand(0, 3), mp.z + rand(-25, 15)); tracer(from, to, [1, 0.5, 0.3], 450); if (Math.random() < 0.3 && to.z > 12) FX.splash(to, 0.2); });
        const ours = S.every(0.25, () => { const a = pick(acvs); if (a.sunk || a.mine || !a.turret) return; const from = a.root.position.clone().add(v3(0, 3, -3)); tracer(from, v3(rand(-120, 140), rand(3, 9), rand(-70, -46)), [1, 0.85, 0.4], 520); });
        S.until(() => mine.root.position.z < 150).then(() => { const v = acvs[2]; if (v.sunk) return; v.sunk = true; const vp = v.root.position.clone(); explode(vp.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 3, dmg: 0, vdmg: 0 }); flashLight(vp.clone().add(v3(0, 4, 0)), 0xff9040, 90, 160, 0.5); addEmitter(vp.clone().add(v3(0, 1, 0)), 'fire', 1.8, 20, 18); addEmitter(vp.clone().add(v3(0, 3, 0)), 'smoke', 2.4, 3, 30); S.tween(7, (k) => { v.root.position.y = -0.35 - k * 3.2; v.root.rotation.z = k * -0.5; }); G.shake += 0.4; S.radio('상륙장갑차 B-23', 'B-23 피격! 침수된다! 전원 이탈!', { dur: 2.4 }); });
        S.radio('마이어스 대령', '쌍룡 동쪽 날개, 상륙 개시. 7번 국도를 끊는다.', { dur: 3.2 });
        await S.until(() => mine.root.position.z < 70);
        await S.say('로페즈 중위', '머리 숙여! 내려와! 곧 닿는다!', { dur: 2.2 });
        S.tween(0.7, (k) => { P.ride.off[0] = lerp(-0.25, -1.05, k); P.ride.off[1] = lerp(1.32, 0.3, k); P.ride.off[2] = lerp(1.0, -0.5, k); });
        { const y0 = P.yaw; S.tween(0.8, (k) => { P.yaw = lerp(y0, Math.PI, k); }); } P.hideVM = true;
        await S.until(() => mine.state === 'beached');
        G.shake += 0.6; SFX.metal(mine.root.position); S.stop(mg); S.stop(geysers); S.stop(ours); S.stop(ping); eng.stop(); G.gsAshore = true;
        await S.say('로페즈 중위', '램프 내린다! 나가, 나가, 나가!', { dur: 1.6, wait: 0.6 });
        // the ramp all the way down onto the sand
        await S.tween(1.1, (k) => { mine.ramp.rotation.x = k * 1.32; }, (t) => t * t); G.shake += 0.3; SFX.metal(mine.root.position.clone().add(v3(0, 0, 6))); FX.dust(mine.root.localToWorld(v3(0, 0.2, 6.3)), 8, [0.72, 0.68, 0.6], 0.6);
        if (mine.redLight) mine.redLight.userData.I = 0;
        // everyone runs out down the ramp, nearest first; we go out behind them
        const order = [5, 4, 3, 2, 1, 0], keys = ['lopez', 'reyes', 'miller', 'brooks', null, null], outs = [[1.4, 13], [-1.8, 12.4], [2.6, 11.6], [-0.4, 14.2], [3.6, 10.6], [-3.2, 10.8]];
        order.forEach((mi, j) => { const m = mine.men[mi]; if (!m) return; const p0 = m.root.position.clone(); let walk = 0;
          S.later(j * 0.32, () => { m.root.rotation.y = Math.PI; const a = v3(0, p0.y, p0.z), b = v3(0, 0.25, 6.4), c = v3(outs[j][0], G.groundAt(mine.root.position.x + outs[j][0], mine.root.position.z + outs[j][1]) - mine.root.position.y, outs[j][1]); let t = 0;
            G.updaters.push((dt) => { t += dt; walk += dt * 9; const T1 = 0.35, T2 = T1 + (6.4 - p0.z) / 5.2, T3 = T2 + 1.2;
              if (t < T1) m.root.position.lerpVectors(p0, a, t / T1); else if (t < T2) m.root.position.lerpVectors(a, b, (t - T1) / (T2 - T1)); else m.root.position.lerpVectors(b, c, Math.min(1, (t - T2) / (T3 - T2)));
              poseSoldier(m, { moving: true, speed: 5.4, walk, crouch: t < T2 ? 0.35 : 0.1, aim: 0.3 }, dt);
              if (t >= T3) { const wp = mine.root.localToWorld(m.root.position.clone()); m.root.parent.remove(m.root); const k = keys[j];
                if (k) { /* the squad man takes over exactly where the figure is */ const ac = S.sq[k] || null; if (ac && !ac._out) { ac._out = true; ac.pos.set(wp.x, G.groundAt(wp.x, wp.z), wp.z); ac.lastPos.copy(ac.pos); ac.m.root.position.copy(ac.pos); ac.yaw = mine.root.rotation.y + Math.PI; ac.m.root.rotation.y = ac.yaw; ac.hold = false; ac.noShoot = false; ac.m.root.visible = true; } }
                else { const ac = ally(wp.x, wp.z, { style: 'usmc', hp: 120, yaw: mine.root.rotation.y + Math.PI }); beachRun(ac, -22); }
                return true; } if (G.mode !== 'play') return true; }); }); });
        // the squad is made the moment the first man is out (hidden until then, behind the hull)
        S.later(0.05, () => { if (!S.sq.lopez) { gsSq(S, mine.root.position.x, mine.root.position.z - 6); for (const k of ['lopez', 'reyes', 'miller', 'brooks']) { const a = S.sq[k]; a.pos.set(mine.root.position.x + rand(-1, 1), G.groundAt(mine.root.position.x, mine.root.position.z) , mine.root.position.z - 1); a.m.root.visible = false; a.hold = true; a.noShoot = true; } }
          S.every(0.1, () => { let done = true; for (const k of ['lopez', 'reyes', 'miller', 'brooks']) { const a = S.sq[k]; if (!a) continue; if (a._out) a.m.root.visible = true; else { done = false; a.m.root.visible = false; } } return done; }); });
        // us: up the aisle, down the ramp, onto the sand
        await S.wait(1.3);
        const R = P.ride; const off = (x, y, z, d) => { const f0 = R.off.slice(); return S.tween(d, (k) => { R.off[0] = lerp(f0[0], x, k); R.off[1] = lerp(f0[1], y, k); R.off[2] = lerp(f0[2], z, k); G.shake += 0.012; }, (t) => t); };
        await off(0, 0.55, 2.2, 0.7); await off(0, 0.55, 4.3, 0.45);
        const gy = G.groundAt(mine.root.position.x, mine.root.position.z + 8) - mine.root.position.y;
        await off(0, 0.2, 6.4, 0.4); await off(0.4, gy + 0.05, 9.0, 0.5);
        if (mine.interior) mine.root.remove(mine.interior);
        P.ride = null; P.locked = false; P.noFire = false; P.hideVM = false; P.pos.y = G.groundAt(P.pos.x, P.pos.z); P.vel.set(0, 0, 0);
        G.bossMusic = null; G.musicMin = 0.5; S.later(20, () => { G.musicMin = 0; });
        // the other boats open up and their men run for the wall
        acvs.forEach((a) => { if (a.sunk || a.mine) return; S.later(rand(0.2, 2.6), () => { if (a.state !== 'beached') return; S.tween(1.0, (k) => { a.ramp.rotation.x = k * 1.32; }); const ap = a.root.position;
          const men = []; for (let k = 0; k < 4; k++) men.push(ally(ap.x + rand(-1.2, 1.2), ap.z + 7 + k, { style: 'usmc', hp: 100 }));
          S.later(rand(0.4, 1.4), () => { for (const m of men.slice(0, randi(0, 1))) { if (!m.alive) continue; FX.blood(m.chest(v3())); m.die(); } }); for (const m of men) beachRun(m, -22); }); });
      },
    },
    /* --- 2. 해안과 해안 마을 --- */
    {
      setup(S) { S.player(3, 12, 0); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) { gsSq(S, P.pos.x, P.pos.z);
          if (G.mission.landed) G.mission.landed(S); else { const a = makeACV(0x6a6448, 'B-25', { us: 1 }); a.root.position.set(2, G.groundAt(2, 2), 2); a.ramp.rotation.x = 1.32; G.world.add(a.root); addCollider(0.4, -1, -2.6, 3.6, 2.4, 6.6); } }
        for (const k of ['lopez', 'reyes', 'miller', 'brooks']) { const a = S.sq[k]; if (a) { a.m.root.visible = true; a._out = true; } }
        if (!G.gsFleet || G.gsFleet.tok !== G.token) { G.gsAshore = true; G.gsFleet = { h: S.every(2.2, () => gsShipShot(v3(rand(-400, 400), 12, rand(560, 800)), gsShipAim(), rand(6, 8))), tok: G.token }; }
        G.gsAshore = true; G.gsSky = gsWarSky(S); G.hitMul = 0.75;
        const air = gsLandAir(S);
        // the defenders: the first row of houses over the coastal road, their roofs, a machine gun in sandbags at the corner of the main street
        for (const [x, L] of [[-30, 6], [18, 6], [44, 5], [-58, 5]]) sandbags(x, -45.2, L, 0);
        sandbagRing(-14, -50, 2.2, Math.PI / 2);
        for (let i = 0; i < 14; i++) { const x = rand(-70, 80); if (Math.abs(x) < 8) continue; enemy(x, -45 - rand(0, 1.5), { tag: 'sea', hold: Math.random() < 0.6, view: 140, crouch: Math.random() < 0.6, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' }); }
        const nest = [enemy(-14.6, -50, { tag: 'mg', kind: 'heavy', hold: true, view: 160, hp: 220, acc: 1.1 }), enemy(-13.2, -50.6, { tag: 'mg', hold: true, view: 140 })];
        gsRoofMen('sea', -90, -48, 90, -48, 12, { r: 16 });
        gsRoofMen('v1', 0, -60, 0, -120, 8, { r: 18 });
        for (let i = 0; i < 8; i++) enemy(pick([-1, 1]) * rand(4.5, 6), rand(-62, -118), { tag: 'v1', hold: Math.random() < 0.5, view: 110, crouch: true });
        const pr = S.pressure({ from: [[-30, -112], [26, -110], [-60, -96], [60, -100], [0, -140], [-45, -150], [45, -150]], to: () => [rand(-50, 50), rand(-60, -48)], tag: 'sea', max: 16, every: 1.1, heavy: 0.2, style: 'enemy2' });
        const mgFire = S.every(0.08, () => { if (!nest.some((a) => a.alive)) return true; const from = v3(-14.4, G.groundAt(-14, -50) + 1.4, -49.2); const to = v3(rand(-60, 70), rand(0.2, 1.6), rand(-24, 8)); tracer(from, to, [1, 0.55, 0.3], 480); if (Math.random() < 0.15) FX.dust(to, 2, [0.6, 0.56, 0.5], 0.3); if (Math.random() < 0.15) flashLight(from, 0xffc070, 14, 30, 0.06); });
        // mortars walking on the sand: never on top of us
        const mortars = S.every(2.6, () => { if (P.pos.z < -30) return; for (let k = 0; k < 8; k++) { const q = v3(P.pos.x + rand(-40, 40), 0, P.pos.z + rand(-10, 28)); if (Math.hypot(q.x - P.pos.x, q.z - P.pos.z) > 9 && q.z > -24) { q.y = G.groundAt(q.x, q.z); S.later(0.6, () => { explode(q.clone().add(v3(0, 0.4, 0)), { radius: 5, dmg: 40, size: 1.4 }); flashLight(q.clone().add(v3(0, 2, 0)), 0xffa050, 55, 90, 0.25); }); return; } } });
        for (let i = 0; i < 14; i++) { const a = ally(rand(-120, 130), rand(-4, 10), { style: 'usmc', hp: 110 }); beachRun(a, -22); }
        // the hovercraft come in and put the K2s ashore; the K2s grind up through the gaps onto the main street
        let hov = G.gsBoats && G.gsBoats.tok === G.token ? G.gsBoats.hov : null;
        if (!hov) { hov = [-32, 42].map((x, i) => { const h = makeHover({ us: 1 }); gsHoverK2(h); h.position.set(x, G.groundAt(x, [3, 5][i]) + 0.3, [3, 5][i]); h.userData.stopZ = [3, 5][i]; G.world.add(h); return h; }); }
        S.later(2, async () => { await S.until(() => hov.every((h) => h.position.z <= h.userData.stopZ + 0.4));
          for (const h of hov) S.tween(1.2, (k) => { h.userData.ramp.rotation.x = -2.05 * k; }); await S.wait(1.4); h_off(); });
        const h_off = () => { const [hA, hB] = hov; const tanks = [];
          const off = (h, lx, path, short) => { const t = h.userData.tanks.find((m) => Math.abs(m.root.position.x - lx) < 0.5); if (t) t.root.visible = false; const s = h.localToWorld(v3(lx, 0, 0.4)), o = h.localToWorld(v3(lx, 0, short ? -13 : -24)); return gsK2(s.x, s.z, [[o.x, o.z], ...path], { yFn: gsDeckOff(h), yaw: h.rotation.y, speed: short ? 2 : 5 }); };
          tanks.push(off(hA, -3, [[-32, -18], [-30, -31], [-14, -35.5], [-4, -36.5], [-1.0, -44], [-1.0, -50], [-1.0, -58]]));
          tanks.push(off(hB, 3, [[42, -18], [42, -31], [16, -35.5], [5, -36], [1.0, -43], [1.0, -47]])); /* up the middle of the coast road, then the turn: they used to cut the corner through the end houses */
          S.later(5, () => { const bt = [off(hA, 3, [], true), off(hB, -3, [], true)]; for (const v of bt) v.o.anchor = true; for (const v of tanks) v.o.pass = bt; }); // rolls just off the ramp and stops: never into the lane the first pair took // the second pair stays on the beach, firing up into the town
          for (const v of tanks) S.every(0.5, () => { if (v.pos.z < -40) { v.o.yFn = null; return true; } });
          G.gsT = { tok: G.token, list: tanks }; S.radio('한국 해병 전차', '흑표 1, 2호차 상륙. 큰길 입구로 올라간다.', { dur: 2.8 }); };
        S.later(4, () => S.radio('블루 원', '블루 원, 방파제 도착. 왼쪽 집들 정리한다.', { dur: 2.6 }));
        S.later(14, () => S.sayBg('레예스 상병', '기관총! 큰길 입구 왼쪽, 모래주머니!', { dur: 2.2 }));
        // if the gun at the corner is still going after a while, the gunships come back round for it
        S.later(30, () => { if (!nest.some((a) => a.alive)) return; S.radio('바이퍼 2-1', '바이퍼 2-1, 해안도로 기관총 진지 확인. 사격한다.', { dur: 2.6 }); airPass('cobra', [-160, 30, 120], [240, 36, -400], { speed: 50, rockets: [[-14, -50]] }); S.later(5, () => { for (const a of nest) if (a.alive) a.die(); }); });
        await S.lead('lopez', [
          [3, -4, { run: true, say: ['로페즈 중위', '방파제까지 뛰어! 멈추지 마!'], bg: true }],
          [4, -23, { crouch: true, fight: 'sea', leave: 8, fightMax: 22 }],
          [5, -33, { run: true, say: ['로페즈 중위', '도로 건넌다! 큰길 입구 첫 집!'], bg: true }],
          [5.2, -47, { crouch: true, fight: 'sea', leave: 3, fightMax: 18 }],
          [5, -68, { run: true, fight: 'v1', leave: 4, fightMax: 18 }],
          [5, -88, { crouch: true, fight: 'v1', leave: 1, fightMax: 18 }],
        ], { follow: GS_FOL, label: '로페즈 중위를 따라 해안 마을로', waitDist: 16 });
        S.stop(mortars); pr.stop(); S.stop(mgFire); S.stop(air.h); G.gsAir = null;
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos)) a.remove();
        { const t0 = G.time; await S.until(() => !G.gsT || G.gsT.list.some((v) => v.pos.z < -40) || G.time - t0 > 8); } /* the lead tank on the road is enough: the street push hands both on from wherever they are */
        await S.say('로페즈 중위', '해안 확보. 전차 붙었다. 전차 뒤에 붙어서 큰길로 올라간다.', { dur: 3.2 });
      },
    },
    /* --- 3. 큰길: 전차와 함께 진격 → 매복, 선두 전차 피격 --- */
    {
      setup(S) { S.player(5, -84, 0); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x, P.pos.z);
        if (!G.gsSky || !G.updaters.includes(G.gsSky)) G.gsSky = gsWarSky(S);
        G.gsAshore = true; G.hitMul = 0.75;
        // the tank already further up the street leads; the other follows in its tracks (a single file up a 13 m street)
        const tk = gsTanks(S, -60, -48).slice().sort((a, b) => a.pos.z - b.pos.z), t1 = tk[0], t2 = tk[1];
        const push = S.armorPush([{ v: t1, path: [...(t1.pos.z > -46 ? [[-1.0, -47]] : []), [0, -120], [0, -160], [-0.6, -199]], speed: 6.2 }, { v: t2, path: [...(t2.pos.z > -46 ? [[1.0, -47]] : []), [0.4, -100], [0.6, -140], [0.6, -166]], speed: 5.6 }], { lead: 16 }); /* fast enough to pass the squad and lead up the street (at 2.8 m/s they came 40 m behind and we waited at the top for them) */
        // the street ahead: men on the roofs and balconies either side, riflemen behind the parked cars, more coming down the side alleys
        gsRoofMen('v2', 0, -100, 0, -200, 14, { r: 20 });
        for (let i = 0; i < 10; i++) enemy(pick([-1, 1]) * rand(4.6, 6), rand(-115, -200), { tag: 'v2', hold: Math.random() < 0.5, view: 120, crouch: Math.random() < 0.6, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' });
        const pr = S.pressure({ from: [[-24, -150], [24, -160], [-30, -190], [20, -210], [0, -235], [-14, -230]], ahead: 30, to: () => [pick([-1, 1]) * rand(4.5, 6), rand(-150, -205)], tag: 'v2', max: 14, every: 1.4, heavy: 0.2 });
        // 블루 3 works up the other pavement, cover to cover
        const b3 = gsTeam(S, 5, -5, -82, [[-5, -104], [-5.5, -126], [-5, -148], [-5.5, -170], [-5, -186]]);
        S.later(3, () => S.radio('블루 3', '블루 3, 큰길 왼쪽으로 붙는다.', { dur: 2.2 }));
        S.later(10, () => S.sayBg('레예스 상병', '옥상! 2시 방향 옥상!', { dur: 2 }));
        /* the tank and the squad go up together: the lead tank holds when it gets more than 9 m ahead of the lieutenant, and he waits
           at each stop until the tank has come level (a few seconds at most) instead of running on up the street without it */
        const pace = S.every(0.1, () => { const L = S.sq.lopez; G.armorHold = !!(L && L.alive && t1.alive && t1.pos.z < L.pos.z - 9); });
        const tankUp = (z, cap = 6) => { let t0 = null; return () => { t0 ??= G.time; return !t1.alive || t1.pos.z < z + 3 || G.time - t0 > cap; }; };
        await S.lead('lopez', [
          [4.6, -104, { run: true, say: ['로페즈 중위', '전차 오른쪽! 옥상 보면서 간다!'], bg: true }],
          [4.6, -128, { crouch: true, until: tankUp(-128), fight: 'v2', leave: 8, fightMax: 8 }],
          [4.8, -152, { run: true, until: tankUp(-152), fight: 'v2', leave: 5, fightMax: 8 }],
          [4.6, -176, { crouch: true, until: tankUp(-176), fight: 'v2', leave: 3, fightMax: 8 }],
          [5.2, -184, { crouch: true }],
        ], { follow: GS_FOL, label: '전차와 함께 큰길 진격', waitDist: 16 });
        S.stop(pace); G.armorHold = false;
        { const tw = G.time + 5; await S.until(() => t1.pos.z < -194 || G.time > tw || !t1.alive); }
        // the ambush: two AT men, one on a roof up the street, one at the corner of 중앙로
        const roof = (G.gsB || []).filter((b) => b.flat && b.x < -6 && b.x > -22 && b.z < -214 && b.z > -246)[0];
        const a1p = roof ? v3(clamp(-6.5, roof.x0 + 0.8, roof.x1 - 0.8), roof.top, clamp(-226, roof.z0 + 0.8, roof.z1 - 0.8)) : v3(-8, G.groundAt(-8, -230) + 7, -230), a2p = v3(5.4, G.groundAt(5.4, -244), -244);
        const at1 = enemy(a1p.x, a1p.z, { y: a1p.y, tag: 'at', hold: true, kind: 'heavy', view: 160, noShoot: true }), at2 = enemy(a2p.x, a2p.z, { tag: 'at', hold: true, kind: 'heavy', view: 160, noShoot: true });
        S.sayBg('밀러 일병', 'RPG! 12시 옥상!', { dur: 1.6 }); await S.wait(0.8);
        gsRocket(at1.eye(v3()), t1.pos.clone().add(v3(0, 1.6, 0)), (p) => { explode(p, { radius: 3, dmg: 40, vdmg: 0, size: 1.4, noPlayer: true }); G.shake += 0.5; });
        await S.wait(0.9);
        gsRocket(at2.eye(v3()), t1.pos.clone().add(v3(0.4, 1.2, -0.5)), () => gsTankKill(S, t1));
        await S.wait(1.4);
        push.length = 0; gsBackOff(t2, -150); // the second tank backs off and keeps firing from there
        S.radio('한국 해병 전차', '1호차 피격! 1호차 피격! 2호차 후진한다!', { dur: 2.6 });
        await S.say('로페즈 중위', '전차 피격! 골목으로! 골목으로!', { dur: 2 });
        for (const a of [at1, at2]) if (a.alive) { a.o.noShoot = false; a.noShoot = false; }
        pr.stop();
        G.gsT1Dead = true;
      },
    },
    /* --- 4a. 골목 1 → 중앙로 모퉁이 (the old long phase is three now: each its own checkpoint) --- */
    {
      setup(S) { S.player(5.4, -184, -Math.PI / 2); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x, P.pos.z + 2);
        if (!G.gsSky || !G.updaters.includes(G.gsSky)) G.gsSky = gsWarSky(S);
        if (!G.gsT1Dead) { tankWreck(-1.0, -199, 0, true); gsSmoke(-1, G.groundAt(-1, -199) + 2, -199, { h: 140, w: 7, flames: 2, speed: 6 }); gsTanks(S, -150, -150); G.gsT1Dead = true; }
        G.gsAshore = true; G.hitMul = 0.8;
        gsZones(S, 'a1');
        // the main street is a killing ground now: their gun at the far end sweeps it
        const sweep = S.every(0.09, () => { if (P.pos.x > 8) return; const from = v3(rand(-2, 2), G.groundAt(0, -330) + 2.5, -330); const to = v3(rand(-6, 6), rand(0.3, 2), rand(-200, -150)); tracer(from, to, [1, 0.5, 0.3], 520); if (Math.abs(P.pos.x) < 6.5 && P.pos.z < -176 && Math.random() < 0.06) damagePlayer(9, from, false); });
        await S.lead('lopez', [
          [9, -187.6, { run: true }], [27, -188, { run: true, say: ['로페즈 중위', '붙어! 골목 모퉁이마다 확인!'], bg: true }],
          [30, -198, { crouch: true, fight: 'a1', leave: 1, fightMax: 10 }],
          [30, -212, { crouch: true }], [42, -215, { run: true }],
          [44, -230, { crouch: true, fight: 'a1', leave: 1, fightMax: 12 }],
          [44, -252, { crouch: true, say: ['로페즈 중위', '중앙로다! 교차로 엄호 받고 건넌다!'], bg: true, fight: 'a1', leave: 0, fightMax: 10 }],
        ], { follow: GS_FOL, label: '로페즈 중위를 따라 골목으로', waitDist: 13 });
        S.stop(sweep);
      },
    },
    /* --- 4b. 중앙로 건너기 → 골목 2 --- */
    {
      setup(S) { S.player(43.6, -249, Math.PI); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x, P.pos.z + 2);
        if (!G.gsSky || !G.updaters.includes(G.gsSky)) G.gsSky = gsWarSky(S);
        if (!G.gsT1Dead) { tankWreck(-1.0, -199, 0, true); gsSmoke(-1, G.groundAt(-1, -199) + 2, -199, { h: 140, w: 7, flames: 2, speed: 6 }); gsTanks(S, -150, -150); G.gsT1Dead = true; }
        G.gsAshore = true; G.hitMul = 0.8;
        gsZones(S, 'b');
        if (!G.gsZ.t1) { G.gsZ.t1 = true; gsTeam(S, 5, -8, GS.B + 5, [[14, GS.B + 5], [30, GS.B - 4], [48, GS.B + 4], [66, GS.B - 4], [84, GS.B + 4]]); S.radio('블루 원', '블루 원, 중앙로 서쪽에서 접근. 교차로에서 만난다.', { dur: 2.8 }); }
        let ifv = null; S.until(() => P.pos.z < -246).then(() => { ifv = new Vehicle('bmp', 210, GS.B + 2.5, { team: 'enemy', armed: true, hp: 500, yaw: Math.PI / 2, path: [[120, GS.B + 2.5]], speed: 4, reload: 2.6, range: 140 }); S.later(2, () => S.sayBg('레예스 상병', '장갑차! 중앙로 동쪽!', { dur: 2 }));
          S.later(9, () => { S.radio('바이퍼 2-1', '바이퍼 2-1 복귀. 중앙로 장갑차 확인, 사격한다.', { dur: 2.6 }); airPass('cobra', [-160, 34, GS.B - 40], [600, 40, GS.B + 30], { speed: 52, rockets: [ifv], vdmg: 900 }); }); });
        await S.lead('lopez', [
          [46, GS.B + 4, { crouch: true, fight: 'b', leave: 10, fightMax: 18 }],
          [66, GS.B + 4.6, { run: true }], [82, GS.B - 4.8, { crouch: true, fight: 'b', leave: 5, fightMax: 18 }],
          [96, GS.B - 5.5, { run: true, say: ['로페즈 중위', '다음 골목! 들어가!'], bg: true }],
          [96, -290, { run: true }], [96, -306, { crouch: true, fight: 'a2', leave: 1, fightMax: 10 }],
          [108, -312, { run: true }], [110, -334, { crouch: true }],
          [110, -356, { crouch: true, fight: 'a2', leave: 0, fightMax: 12 }],
        ], { follow: GS_FOL, label: '로페즈 중위를 따라 다음 골목으로', waitDist: 13 });
        if (G.gsZ.bPr) G.gsZ.bPr.stop();
      },
    },
    /* --- 4c. 7번국도 앞길 --- */
    {
      setup(S) { S.player(110, -352, Math.PI); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x, P.pos.z + 2);
        if (!G.gsSky || !G.updaters.includes(G.gsSky)) G.gsSky = gsWarSky(S);
        if (!G.gsT1Dead) { tankWreck(-1.0, -199, 0, true); gsSmoke(-1, G.groundAt(-1, -199) + 2, -199, { h: 140, w: 7, flames: 2, speed: 6 }); gsTanks(S, -150, -150); G.gsT1Dead = true; }
        G.gsAshore = true; G.hitMul = 0.8;
        gsZones(S, 'c');
        if (!G.gsZ.t3) { G.gsZ.t3 = true; gsTeam(S, 5, 60, GS.C + 5, [[80, GS.C + 5], [98, GS.C - 4], [116, GS.C + 4], [134, GS.C - 4]]); S.radio('블루 3', '블루 3, 7번국도 앞길 서쪽 도착. 엄호한다.', { dur: 2.6 }); }
        await S.lead('lopez', [
          [110, GS.C + 6, { crouch: true, say: ['로페즈 중위', '7번국도 앞길! 저 위가 고가다!'], bg: true, fight: 'c', leave: 8, fightMax: 18 }],
          [132, GS.C + 4, { run: true }], [148, GS.C - 5, { crouch: true, fight: 'c', leave: 3, fightMax: 16 }],
        ], { follow: GS_FOL, label: '로페즈 중위를 따라 7번국도 앞길로', waitDist: 13 });
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos) && a.pos.z > -360) a.remove();
      },
    },
    /* --- 5. 7번 국도: 교각에 폭약 → 보급 차량이 다리에 들어올 때 기폭 --- */
    {
      setup(S) { S.player(146, -381, 0); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x, P.pos.z + 2);
        if (!G.gsSky || !G.updaters.includes(G.gsSky)) G.gsSky = gsWarSky(S);
        G.gsAshore = true; G.hitMul = 0.8;
        // the checkpoint under the viaduct, and riflemen up on the deck shooting down
        for (let i = 0; i < 12; i++) enemy(rand(112, 185), rand(-440, -398), { tag: 'r7', view: 140, crouch: Math.random() < 0.6, kind: Math.random() < 0.3 ? 'heavy' : 'rifle', hold: Math.random() < 0.5 });
        for (let i = 0; i < 4; i++) enemy(rand(180, 240), GS.VZ + 8.5, { y: GS.deck + 0.02, tag: 'r7', hold: true, view: 160, kind: 'rifle', acc: 0.8 });
        // their supply on the viaduct: trucks running south over our heads the whole time
        const sup = []; const truck = (x, kind = 'truck') => { const v = new Vehicle(kind, x, GS.VZ + 4.5, { team: 'enemy', armed: kind !== 'truck', hp: kind === 'truck' ? 220 : 500, yaw: Math.PI / 2, path: [[GS.vx0 + 40, GS.VZ + 4.5]], speed: rand(8, 10), yFn: gsDeckY, noDetour: true, range: 120 }); v.pos.y = GS.deck; sup.push(v); return v; };
        const supRun = S.every(7, () => { if (G.gsBlowing) return true; truck(GS.vx1 - 5); for (const v of sup) if (v.alive && v.pos.x < GS.vx0 + 60) v.remove(); });
        S.later(1, () => truck(GS.vx1 - 5));
        await S.say('로페즈 중위', '저게 놈들 보급선이다. 7번 국도. 교각 하나 날리면 끝이야.', { dur: 3.2 });
        await S.lead('lopez', [
          [150, -392, { crouch: true, fight: 'r7', leave: 4, fightMax: 22, say: ['로페즈 중위', '검문소 정리한다! 위에도 있다, 다리 위!'], bg: true }],
          [140, -428, { run: true, fight: 'r7', leave: 1, fightMax: 16 }],
          [139, -444, { crouch: true }],
        ], { follow: GS_FOL, label: '로페즈 중위를 따라 고가 밑으로', waitDist: 14 });
        moveSq(S, 'reyes', 150, -440); moveSq(S, 'miller', 122, -440); moveSq(S, 'brooks', 118, -428);
        await S.say('로페즈 중위', '에단 콜, 폭약. 기둥 두 개에 하나씩. 레예스, 밀러, 엄호!', { dur: 3 });
        S.ammoCrate(126, -437);
        const back = S.pressure({ from: [[230, -410], [240, -440], [215, -395], [200, -470], [180, -480]], to: () => [rand(150, 185), rand(-440, -400)], tag: 'r7b', max: 9, every: 1.8, heavy: 0.25 });
        const charges = [];
        const plant = async (pos, face, n) => {
          S.obj(`7번 국도 교각에 폭약 설치 (${n}/2)`, pos.clone()); await S.use(pos, '폭약 설치', 2.2);
          P.locked = true; P.noFire = true; P.yaw = face; P.pitch = -0.35; handsSet('defuse'); SFX.metal(pos);
          await S.tween(2.6, (k) => { HANDS.k = k * 0.9; if (Math.random() < 0.05) SFX.metal(pos); });
          // the block on the column, the blinking light, the wire back
          const c = new THREE.Group(); c.position.set(pos.x, pos.y + 0.1, pos.z + (face === 0 ? -0.2 : 0.2)); G.world.add(c); const blk = new THREE.Mesh(boxGeo(0.5, 0.35, 0.25), mat('gsc4', { color: 0x6a6a52, rough: 0.8 })); c.add(blk);
          for (let k = 0; k < 2; k++) { const s = new THREE.Mesh(boxGeo(0.54, 0.04, 0.28), mat('gstape', { color: 0x2a2a2a })); s.position.y = -0.1 + k * 0.2; c.add(s); }
          const led = new THREE.Mesh(boxGeo(0.06, 0.06, 0.06), basicMat('gsled', 0xff2010)); led.position.set(0.15, 0.2, 0.13); c.add(led); S.every(0.6, () => { led.visible = !led.visible; if (G.gsCut) { c.visible = false; return true; } });
          charges.push(c); handsSet(null); P.locked = false; P.noFire = false; S.sayBg('에단 콜', n === 1 ? '하나 설치.' : '둘. 설치 완료.', { dur: 1.6 }); };
        await plant(v3(GS.pier0, G.groundAt(GS.pier0, GS.VZ + 5.6) + 1.1, GS.VZ + 5.6), 0, 1);
        await plant(v3(GS.pier0, G.groundAt(GS.pier0, GS.VZ - 2.4) + 1.1, GS.VZ - 2.4), 0, 2);
        await S.say('로페즈 중위', '좋아, 빠진다! 기폭 위치까지 뛰어!', { dur: 2 });
        back.stop();
        await S.lead('lopez', [[118, -412, { run: true }], [104, -386, { run: true }], [99, -384.5, { crouch: true }]], { follow: GS_FOL, label: '기폭 위치로 후퇴', waitDist: 14 });
        for (const [k, x, z] of [['lopez', 99, -384.5], ['reyes', 97, -381], ['miller', 98, -388], ['brooks', 96, -385]]) { moveSq(S, k, x, z); const a = S.sq[k]; if (a) { a.hold = true; a.home = v3(x, 0, z); } } /* the whole section holds the firing point, the lieutenant too (he wandered back east after the fight and took us with him) */
        // the column they run down the viaduct: wait for it to be on the span
        S.stop(supRun); for (const v of sup) if (v.alive) v.remove(); sup.length = 0;
        const col = [truck(GS.vx1 - 5, 'bmp'), truck(GS.vx1 + 20), truck(GS.vx1 + 42), truck(GS.vx1 + 66)]; col.forEach((v, i) => { v.speed = 7.5 - i * 0.2; v.pos.x = GS.vx1 - 5 + i * rand(18, 26); });
        const fuel = col[2]; G.gsFuel = fuel;
        await S.say('레예스 상병', '고가 위! 차량 종대! 장갑차 하나, 트럭 셋!', { dur: 2.4 });
        await S.say('로페즈 중위', '다리 위로 들어올 때까지 기다려... 기다려...', { dur: 2.6 });
        await S.until(() => col[0].pos.x < GS.cutB + 6 || !col[0].alive);
        await S.say('로페즈 중위', '지금! 날려!', { dur: 1.2, wait: 0.2 });
        S.obj('기폭');
        /* the firing device is in our hands: the F prompt goes wherever we are (pinned to the spot we stood on when the order came, it
           vanished the moment we took a step and left nothing to press) */
        await new Promise((res) => { const it = { pos: v3(), label: '기폭 장치 누르기', r: 3, res }; G.interactables.push(it); const d = v3();
          S.every(0.03, () => { if (!G.interactables.includes(it)) return true; camera.getWorldDirection(d); it.pos.copy(P.eyePos || camera.position).addScaledVector(d, 0.7); });
          S.hint('<kbd>F</kbd> 기폭 장치 누르기', 6); });
        handsSet('defuse'); HANDS.k = 0.93; await S.wait(0.35); handsSet(null);
        G.gsBlowing = true; for (const v of col) { v.speed = 0; v.stopped = true; }
        await gsBlow(S, col.filter((v) => v.pos.x > GS.cutA - 2 && v.pos.x < GS.cutB + 6));
        for (const v of col) if (v.alive) v.die();
        for (const k of ['lopez', 'reyes', 'miller', 'brooks']) if (S.sq[k]) S.sq[k].hold = false;
        for (const a of aliveEnemies()) if (a.pos.z < -395 || hiddenFromView(a.pos)) { if (a.pos.distanceTo(v3(GS.pier0, a.pos.y, GS.VZ)) < 60) a.die(); else a.remove(); }
        await S.say('밀러 일병', '...세상에.', { dur: 1.6 });
        await S.say('레예스 상병', '다리가 통째로 내려앉았습니다.', { dur: 2.2 });
        await S.radio('로페즈 중위', '블루 투. 7번 국도 교량 절단. 반복한다, 교량 절단.', { dur: 3 });
        await S.radio('마이어스 대령', '확인했다, 블루 투. 북쪽에서 내려오는 보급로는 끝났다.', { dur: 3 });
      },
    },
    /* --- 6. 마무리: 고가 위로 지나가는 우리 기갑, 하늘을 덮는 우리 항공 --- */
    {
      setup(S) { S.player(104, -392, Math.PI / 2); },
      async run(S) {
        if (!S.sq.lopez || !S.sq.lopez.alive) gsSq(S, P.pos.x - 2, P.pos.z + 2);
        if (!G.gsCut) { G.gsCut = true; gsBlown(); }
        for (const a of aliveEnemies()) a.remove();
        G.gsBlowing = true; G.hitMul = 0;
        // the column: K2s, ACVs, trucks, coming up 7번 국도 from the south and peeling off onto the 46 for 진부령 and Seoul — each its own speed and line
        const col = []; const t5 = G.time;
        S.until(() => (G.gsStair && P.pos.y > G.gsStair.g + 5) || G.time > t5 + 70).then(() => {
        const kinds = ['tank', 'acv', 'tank', 'acv', 'truck', 'tank', 'acv', 'acv', 'tank', 'truck', 'acv', 'tank'];
        const L = gsRampLen(); const rpts = []; for (let d = 0; d <= L; d += 14) rpts.push(gsRampAt(d)); rpts.push([102, -820]);
        let x = -150;
        kinds.forEach((k, i) => { x -= rand(26, 44); const lane = GS.VZ - 5 + rand(-0.6, 0.6);
          const o = { team: 'ally', armed: false, invuln: true, yaw: -Math.PI / 2, speed: rand(8.5, 10.5), yFn: gsDeckY, noDetour: true, yieldPeople: false, path: [[20, lane], ...rpts.map(([px, pz]) => [px + rand(-0.4, 0.4), pz])] };
          const v = k === 'tank' ? new Vehicle('tank', x, lane, Object.assign({ k2: true }, o)) : k === 'acv' ? new Vehicle('acv', x, lane, Object.assign({ color: 0x6a6448, num: `B-${30 + i}` }, o)) : new Vehicle('truck', x, lane, Object.assign({ color: 0x4d5340 }, o));
          v.pos.y = GS.deck; v.m.root.position.copy(v.pos); v.m.root.rotation.y = v.yaw; col.push(v); S.later(140, () => { if (v.alive) v.remove(); }); });
        // and the sky: jets low over the town, Cobras, Ospreys, the big lifts — no two on the same line or at the same time
        S.later(2, () => { for (let k = 0; k < 2; k++) S.later(k * 0.7, () => jetPass([-900, 60 + k * 10, -330 - k * 25], [1200, 90, -560 + k * 40], { speed: 240, noPlayer: true, dmg: 0 })); });
        S.later(6, () => { airPass('cobra', [-300, 36, -300], [700, 44, -700], { speed: 46 }); S.later(1.6, () => airPass('cobra', [-320, 42, -340], [700, 52, -640], { speed: 49 })); });
        S.later(11, () => { for (const [dx, dz, y, sp] of [[0, 0, 70, 44], [-40, 46, 78, 41], [36, 80, 64, 46], [-70, 120, 84, 43]]) airPass('osprey', [-600 + dx, y, -160 + dz], [900 + dx, y + 8, -760 + dz], { tilt: 0.95, speed: sp }); });
        S.later(19, () => { for (let k = 0; k < 4; k++) S.later(k * rand(0.3, 0.8), () => jetPass([600 - k * 30, 180 + k * 12, 600], [-700 + k * 60, 200, -1400], { speed: 280, noPlayer: true, dmg: 0 })); });
        S.later(24, () => { airPass('cobra', [200, 30, 200], [-200, 40, -900], { speed: 50 }); S.later(0.9, () => airPass('cobra', [226, 34, 230], [-180, 46, -900], { speed: 52 })); });
        });
        G.gsSky = null;
        await S.lead('lopez', [[104, -420, { say: ['로페즈 중위', '저 집 옥상. 올라간다.'], bg: true }], [100, -434.2], [90, -431.2], [86.5, -430.9, { fn: async () => { // the stair is one man wide: the others go up it in file behind the lieutenant, each to his own place at the parapet
          ['reyes', 'brooks', 'miller'].forEach((k, i) => S.later(1.0 + i * 1.3, () => S.route(k, [[90, -431.2], [86.5, -430.9], ...G.gsStair.path, [[71.0, -428.6], [76.2, -428.7], [78.6, -428.4]][i]]))); } }], ...G.gsStair.path.map(([x, z]) => [x, z]), [73.5, -428.7, { crouch: false }]], { follow: GS_FOL, label: '로페즈 중위에게', waitDist: 16 });
        S.obj(''); G.objPos = null; S.view('vista', 6); /* the long look from the roof: the haze thins over the overpass and the hills */
        await S.until(() => (col[0] && col[0].pos.x > 0) || G.time > t5 + 150);
        await S.say('레예스 상병', '저기, 고가 위. 전부 우리 쪽입니다.', { dur: 2.4 });
        await S.wait(3);
        await S.say('밀러 일병', '어디로 가는 겁니까?', { dur: 1.8 });
        await S.say('에단 콜', '46번 타고 진부령 넘어서, 서울. 인천 쪽이랑 만난다.', { dur: 3 });
        await S.wait(4);
        await S.say('로페즈 중위', '...잘했다, 다들.', { dur: 2 });
        await S.radio('마이어스 대령', '쌍룡 전 부대, 동·서 양쪽 상륙 성공. 지금부터 서울로 간다.', { dur: 3.6 });
        await S.wait(3);
        if (G.gsSea) G.gsSea.stop();
        await S.fade(1, 3);
      },
    },
  ],
});

/* ---------------- 7번 국도: the pier goes, both spans either side of it come down, and everything on them ---------------- */
function gsBlown() {
  // the end state, for a restart after the blast: the pier gone, the spans down at their broken ends
  const [sa, sb] = G.gsSpans || []; const drop = Math.atan2(GS.deck - G.groundAt(GS.pier0, GS.VZ) - 1.2, 30);
  if (G.gsPier) { G.gsPier.position.y = -9; G.gsPier.rotation.z = 0.5; }
  for (const [s, px, dir] of [[sa, GS.cutA, -1], [sb, GS.cutB, 1]]) { if (!s) continue; const pv = new THREE.Object3D(); pv.position.set(px, GS.deck, GS.VZ); G.world.add(pv); pv.attach(s); pv.rotation.z = dir * drop; }
  for (const c of G.gsPierCols || []) { removeCollider(c); }
  { removeCollider(G.gsCutCol); }
  gsSmoke(GS.pier0, G.groundAt(GS.pier0, GS.VZ) + 2, GS.VZ, { h: 300, w: 26, flames: 4, speed: 9 });
}
async function gsBlow(S, onSpan) {
  const base = v3(GS.pier0, G.groundAt(GS.pier0, GS.VZ), GS.VZ), top = v3(GS.pier0, GS.deck, GS.VZ);
  G.gsCut = true;
  // the charges: a white flash at the foot of the pier, time slows, the light over everything
  for (const dz of [5.6, -2.4]) { const p = v3(GS.pier0, base.y + 1.2, GS.VZ + dz); flashLight(p, 0xfff0d0, 900, 260, 0.8); for (let i = 0; i < 40; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, vx: rand(-30, 30), vy: rand(-2, 26), vz: rand(-30, 30), life: rand(0.4, 1), size: rand(2, 6), size1: 0.5, color: [1, 0.85, 0.6], drag: 1.2 }); }
  S.white(0.9); G.shake += 2.4; G.ringT = 4; S.blur(4, 0); S.later(0.25, () => S.blur(0, 2.4));
  G.timeScale = 0.4;
  // the fireball: big glowing spheres swelling up the pier and along the deck, the condensation dome
  const balls = []; const fbM = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), fbM(i < 4 ? 0xffe0a0 : 0xff8a30)); m.position.set(GS.pier0 + rand(-26, 26), base.y + rand(2, GS.deck - base.y + 14), GS.VZ + rand(-12, 12)); G.world.add(m); (G.noAO ||= []).push(m); balls.push({ m, r: rand(16, 34), d: rand(0, 0.7), up: rand(5, 12) }); }
  // the pillar of fire: a column of flame climbing far above the deck, then the smoke rolling over the top of it like a mushroom
  const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1, 1, 20, 1, true), fbM(0xff9a40)); pil.position.copy(base); G.world.add(pil); (G.noAO ||= []).push(pil);
  const pil2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 1, 16, 1, true), fbM(0xfff0c0)); pil2.position.copy(base); G.world.add(pil2); (G.noAO ||= []).push(pil2);
  const capM = new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1, transparent: true, opacity: 0, depthWrite: false }), caps = [];
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), capM); G.world.add(c); (G.noAO ||= []).push(c); caps.push({ c, a: (i / 9) * TAU, r: rand(10, 24), s: rand(14, 24) }); }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), fbM(0xff6a20)); G.world.add(glow); (G.noAO ||= []).push(glow);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, fog: false })); dome.position.copy(base); G.world.add(dome); (G.noAO ||= []).push(dome);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: 0xd8d0c0, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.copy(base).add(v3(0, 0.4, 0)); G.world.add(ring); (G.noAO ||= []).push(ring);
  let t = 0; G.updaters.push((dt) => { t += dt;
    for (const b of balls) { const k = clamp((t - b.d) / 2.8, 0, 1); b.m.scale.setScalar(b.r * (0.2 + 0.8 * Math.sqrt(k))); b.m.material.opacity = k > 0 ? (1 - k * k) * 0.95 : 0; b.m.position.y += dt * b.up; b.m.material.color.lerp(new THREE.Color(0x6a1a06), dt * 0.6); }
    { const k = clamp(t / 1.4, 0, 1); dome.scale.setScalar(6 + k * 90); dome.material.opacity = 0.4 * (1 - k); } { const k = clamp(t / 3.2, 0, 1); ring.scale.setScalar(6 + k * 260); ring.material.opacity = 0.75 * (1 - k); }
    { const h = 105 * Math.sqrt(clamp(t / 2.2, 0, 1)), f = t < 3 ? 1 : clamp(1 - (t - 3) / 5, 0, 1), w = (15 + t * 3) * (1 + Math.sin(t * 23) * 0.06); if (f > 0.2 && Math.random() < 0.7) particle({ add: true, x: base.x + rand(-w, w) * 0.5, y: base.y + rand(0, h), z: base.z + rand(-w, w) * 0.5, vx: rand(-3, 3), vy: rand(6, 16), vz: rand(-3, 3), life: rand(0.6, 1.2), size: rand(6, 12), size1: 2, color: [1, rand(0.45, 0.7), 0.2], drag: 0.6 }); pil.scale.set(w, h, w); pil.position.y = base.y + h / 2; pil.material.opacity = 0.7 * f; pil2.scale.set(w * 0.4, h * 0.8, w * 0.4); pil2.position.y = base.y + h * 0.4; pil2.material.opacity = 0.6 * f;
      const cy = base.y + h + 6; glow.position.set(base.x, cy, base.z); glow.scale.setScalar(24 + t * 6); glow.material.opacity = 0.9 * f;
      capM.opacity = clamp(t / 1.5, 0, 1) * 0.92; for (const c of caps) { const rr = c.r + t * 5; c.c.position.set(base.x + Math.cos(c.a) * rr, cy + 4 + Math.sin(c.a * 3) * 4 + t * 2, base.z + Math.sin(c.a) * rr); c.c.scale.setScalar(c.s + t * 4); } }
    if (t > 8.5) { for (const b of balls) G.world.remove(b.m); for (const o of [dome, ring, pil, pil2, glow, ...caps.map((c) => c.c)]) G.world.remove(o); return true; } });
  // ground-level fire left burning in the rubble
  S.later(2, () => { for (let i = 0; i < 4; i++) addEmitter(v3(GS.pier0 + rand(-8, 8), base.y + 0.5, GS.VZ + rand(-6, 6)), 'fire', 1.4, 60, 30); });
  for (let i = 0; i < 9; i++) S.later(i * 0.12, () => { const q = v3(GS.pier0 + rand(-20, 20), rand(base.y + 1, GS.deck + 2), GS.VZ + rand(-9, 9)); FX.explosion(q, rand(2.4, 3.8)); SFX.explosion(q, 2.2, false); });
  // the pier breaks up: the columns sink and lean out, the cap drops
  if (G.gsPier) { const pr = G.gsPier; S.tween(1.6, (k) => { pr.position.y = -9 * k * k; pr.rotation.z = 0.5 * k; pr.rotation.x = -0.12 * k; }, (k) => k); }
  for (const c of G.gsPierCols || []) { removeCollider(c); }
  { removeCollider(G.gsCutCol); }
  // both spans hinge on their far piers and fall, broken ends to the ground, with what was on them
  const drop = Math.atan2(GS.deck - base.y - 1.2, 30); const [sa, sb] = G.gsSpans || [];
  for (const v of onSpan) { if (v.alive) v.die(); }
  const pivots = []; for (const [s, px, dir] of [[sa, GS.cutA, -1], [sb, GS.cutB, 1]]) { if (!s) continue; const pv = new THREE.Object3D(); pv.position.set(px, GS.deck, GS.VZ); G.world.add(pv); pv.attach(s);
    for (const v of onSpan) if ((dir < 0 && v.pos.x < GS.pier0) || (dir > 0 && v.pos.x >= GS.pier0)) { pv.attach(v.m.root); const i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1); if (v.col) { removeCollider(v.col); } }
    pivots.push([pv, dir]); }
  await S.wait(0.45);
  G.timeScale = 1;
  S.later(0.2, () => { SFX.boomFar(base); SFX.explosion(base, 3, false); SFX.explosion(top, 3, false); G.shake += 1.4; });
  for (const [pv, dir] of pivots) S.tween(2.1, (k) => { pv.rotation.z = dir * drop * k; }, (k) => k * k).then(() => {
    // the broken ends hit: a wall of dust rolling out, a second blast where the deck lands
    const end = v3(GS.pier0 - dir * 2, base.y + 1, GS.VZ); FX.explosion(end, 3); SFX.explosion(end, 2.4, false); G.shake += 1.2;
    for (let i = 0; i < 70; i++) { const a = rand(0, TAU), sp = rand(6, 22); particle({ x: end.x + rand(-6, 6), y: end.y + rand(0, 3), z: end.z + rand(-10, 10), vx: Math.cos(a) * sp, vy: rand(1, 5), vz: Math.sin(a) * sp, life: rand(3, 6), size: rand(3, 5), size1: rand(10, 18), alpha: 0.55, color: [0.6, 0.57, 0.52], drag: 0.8 }); }
    // a little bounce and settle
    S.tween(0.5, (k) => { pv.rotation.z = dir * drop * (1 - Math.sin(k * Math.PI) * 0.05); }); });
  // burning debris thrown out far, each with its smoke, some landing in the town
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(debGeo(i % 3 ? 'lump' : 'plate'), i % 3 ? MT.concreteD() : mat('skyDeb2', { map: 'rust', color: 0x8f867c, rough: 0.85, metal: 0.15 })); m.scale.set(rand(0.7, 2.3), rand(0.5, 1.3), rand(0.7, 2.4)); m.position.set(GS.pier0 + rand(-6, 6), rand(base.y + 2, GS.deck), GS.VZ + rand(-6, 6)); m.castShadow = true; G.world.add(m);
    const vel = v3(rand(-28, 28), rand(10, 34), rand(-10, 30)), sp = v3(rand(-4, 4), rand(-4, 4), rand(-4, 4)), fire = Math.random() < 0.5;
    G.updaters.push((dt) => { vel.y -= 16 * dt; m.position.addScaledVector(vel, dt); m.rotation.x += sp.x * dt; m.rotation.y += sp.y * dt; m.rotation.z += sp.z * dt; if (fire) { FX.smokeTrail(m.position, 2.2); particle({ add: true, x: m.position.x, y: m.position.y, z: m.position.z, life: 0.15, size: 1.2, color: [1, 0.6, 0.25] }); }
      const gy = G.groundAt(m.position.x, m.position.z); if (m.position.y < gy + 0.3 && vel.y < 0) { m.position.y = gy + 0.3; FX.dust(m.position, 8, [0.5, 0.47, 0.43], 0.8); if (fire) addEmitter(m.position.clone(), 'fire', 0.5, 10, 20); return true; } if (G.mode !== 'play') return true; }); }
  // the black column of smoke and fire where the pier was; the fuel truck's own fireball a moment later
  const sm = gsSmoke(GS.pier0, base.y + 2, GS.VZ, { h: 320, w: 28, flames: 4, speed: 10 });
  if (G.gsFuel) S.later(2.4, () => { const p = G.gsFuel.m.root.getWorldPosition(v3()); explode(p.clone().add(v3(0, 2, 0)), { radius: 14, dmg: 0, vdmg: 0, size: 5, noPlayer: true }); flashLight(p, 0xff9030, 400, 200, 0.8); G.shake += 0.8;
    const fb = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), fbM(0xff9a40)); fb.position.copy(p).add(v3(0, 3, 0)); G.world.add(fb); (G.noAO ||= []).push(fb); S.tween(2.4, (k) => { fb.scale.setScalar(4 + k * 20); fb.position.y += 0.12; fb.material.opacity = 1 - k; }).then(() => G.world.remove(fb)); gsSmoke(p.x, p.y, p.z, { h: 220, w: 14, flames: 3 }); });
  S.later(1.4, () => { S.sayBg('레예스 상병', '엎드려!', { dur: 1.2 }); });
  await S.wait(4.5);
}
