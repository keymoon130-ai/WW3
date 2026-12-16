/* ---------------- every aircraft keeps clear of buildings and ground (9-4 step 7) ----------------
   Every aircraft model (helicopters, jets, transports, Osprey, Surion, Chinook) is registered as it is made (the makers are wrapped
   below), so nothing new can slip past. Each frame, after the mission's scripts have placed them:
   - it looks ahead along where it is going (2 to 5 s by speed) on the height map (SKY: buildings, fill blocks, tall statics, ground)
     with its own size: body bottom under it, rotor or wingspan round it, plus 3 m over buildings (1.5 m over bare ground);
   - an aircraft flown by a script that sets its position every frame (passes, formations, transports, the ride helicopters' own
     flight code) is lifted by an offset on top of the script's position, eased up with the climb rate and acceleration its type has
     (it starts climbing early because it looks ahead), and comes back down only after 6 s of clear sky ahead;
   - an aircraft that flies itself (Vehicle helicopters) gets the same answer as a floor for its own target height (vehAir below);
   - if neither is enough to clear what lies less than 1 s ahead, it is pushed clear at once, harder than its type allows: not going
     through comes first. Every such case is logged (PROBE FLYEMERG, mission, where, how much) since the path there wants fixing.
   An aircraft on purpose touching something (landing, parked, a crash, falling burning) is left alone: root.userData.noGuard, or
   slow and down near the ground. */
const FLY = { tok: -1, list: [], _v: v3(), _b: new THREE.Box3(), _m: new THREE.Matrix4(), _c: [v3(), v3(), v3(), v3(), v3(), v3(), v3(), v3()], emerg: 0 };
function flyReset() { if (FLY.tok === G.token) return; FLY.tok = G.token; FLY.list = []; FLY.emerg = 0; }
function flyReg(root, kind) {
  if (!root || root.userData.fly) return root; flyReset();
  const f = { root, kind, off: 0, ov: 0, clearT: 0, emT: -9, base: v3(), pbase: null, out: null, vel: v3(), box: null, full: null };
  root.userData.fly = f; FLY.list.push(f); return root;
}
/* the airframe's own box (and the box with rotor discs), in its own frame, worked out once */
function flyBoxes(f) {
  if (f.box && f.sc === f.root.scale.x) return; f.sc = f.root.scale.x; const r = f.root, p = r.position.clone(), q = r.quaternion.clone(), s = r.scale.clone(), par = r.parent;
  r.position.set(0, 0, 0); r.quaternion.identity(); r.scale.set(1, 1, 1); r.updateMatrixWorld(true);
  const body = new THREE.Box3(), full = new THREE.Box3(), inv = par ? new THREE.Matrix4().copy(par.matrixWorld).invert() : null;
  r.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = FLY._b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (inv) b.applyMatrix4(inv);
    full.union(b); if (!(o.material && o.material.transparent)) body.union(b); });
  r.position.copy(p); r.quaternion.copy(q); r.scale.copy(s); r.updateMatrixWorld(true);
  if (body.isEmpty()) body.set(v3(-2, -1, -4), v3(2, 1, 4)); if (full.isEmpty()) full.copy(body);
  f.box = body; f.full = full; f.rad = Math.max(-full.min.x, full.max.x, -full.min.z, full.max.z); /* its longest arm (rotor radius, nose or tail): the box's corner is no part of it */
  f.jet = f.kind === 'jet' || f.kind === 'transport'; f.rad *= Math.max(r.scale.x, r.scale.z); /* scaled-up airframes (escorts at 1.35) have the bigger rotor */
}
/* the lowest point of the airframe under its origin as it sits now (banked, nosed down) */
function flyBottom(f) { const r = f.root, b = f.full; let m = 1e9; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = FLY._v.set(x, y, z).multiply(r.scale).applyQuaternion(r.quaternion); if (v.y < m) m = v.y; } return m; }
/* the height its origin must keep at (x, z): over buildings by 3 m, over the ground by 1.5 m (0.4 when slow and low: settling) */
function flyNeed(f, x, z, bot, slow) { const r = f.rad + (slow ? 1 : 3); return Math.max(skyB(x, z, r) + 3, skyG(x, z, f.rad) + (slow ? 0.4 : 1.5)) - bot; }
/* the airframe itself touching (no margin): what counts as an emergency */
function flyHard(f, x, z, bot) { const r = Math.max(1, f.rad - SKY.S / 2); /* a 6 m cell reaches past what stands in it by 3 m on average */ return Math.max(skyB(x, z, r) + 0.2, skyG(x, z, r) + 0.1) - bot; }
function flyLog(f, why, need, y, at) {
  if (G.time - f.emT < 2) return; f.emT = G.time; FLY.emerg++; const p = at || f.root.position;
  console.log('PROBE FLYEMERG ' + (G.mission ? G.mission.id : '?') + ' ph ' + G.phaseI + ' t ' + G.time.toFixed(1) + ' ' + f.kind + '/' + ((P.ride && P.ride.obj === f.root) ? 'ride' : f.root.userData.airPass ? 'airPass' : f.root.userData.flyOwn ? 'vehicle' : 'script') + ' ' + why + ' at ' + p.x.toFixed(0) + ',' + p.y.toFixed(0) + ',' + p.z.toFixed(0) + ' short ' + (need - y).toFixed(1) + 'm' + (f.hx ? ' (toward ' + f.hx[0].toFixed(0) + ',' + f.hx[1].toFixed(0) + ': ' + flySrc(f.hx[0], f.hx[1], f.rad) + ')' : ''));
}
/* what stands at (x, z) within r: the tallest thing, for the log */
function flySrc(x, z, r) { let best = 'ground ' + skyG(x, z, r).toFixed(0), top = skyG(x, z, r); const tmp = [];
  for (const c of colsIn(x - r, z - r, x + r, z + r, tmp)) if (c.max.y > top) { top = c.max.y; best = 'collider top ' + c.max.y.toFixed(0) + (c.dyn ? ' (moving)' : ''); }
  for (const [k, L] of [['fill', G.m10FillBoxes], ['mesh', G.skyStatic]]) for (const b of L || []) if (b[1] > x - r && b[0] < x + r && b[3] > z - r && b[2] < z + r && b[4] > top) { top = b[4]; best = k + ' top ' + b[4].toFixed(0); }
  const old = skyB(x, z, r); SKY.tiles = new Map(); const fresh = skyB(x, z, r); if (Math.abs(old - fresh) > 0.5) best += ' | map said ' + old.toFixed(0) + ', rebuilt ' + fresh.toFixed(0);
  return best; }
function flyGuardTick(dt, late) {
  if (FLY.tok !== G.token || !dt) return;
  for (let i = FLY.list.length - 1; i >= 0; i--) { const f = FLY.list[i], r = f.root; if (!!r.userData.veh !== !!late) continue; /* Vehicle aircraft: after the vehicles moved them */
    if (!r.parent) { f.pbase = null; f.out = null; f.off = f.ov = 0; f.seen = false; continue; }
    if (r.userData.flyOwn) continue; /* flies itself: see vehAir */
    flyBoxes(f);
    /* the script's own position this frame: if it did not touch the aircraft, it is still where we put it */
    const fresh = !f.out || r.position.distanceToSquared(f.out) > 1e-8; if (fresh) f.base.copy(r.position); else if (!f.off) { f.pbase = null; continue; }
    /* its velocity, smoothed over about a quarter second: scripts that move it in steps (not every frame, or with a jump) made the
       one-frame difference spike, and the prediction dived it into the ground */
    if (f.pbase) { const vx = (f.base.x - f.pbase.x) / dt, vy = (f.base.y - f.pbase.y) / dt, vz = (f.base.z - f.pbase.z) / dt; if (vx * vx + vy * vy + vz * vz < 400 * 400) { const k = 1 - Math.exp(-dt / 0.25); f.vel.x += (vx - f.vel.x) * k; f.vel.y += (vy - f.vel.y) * k; f.vel.z += (vz - f.vel.z) * k; } } else f.vel.set(0, 0, 0); (f.pbase ||= v3()).copy(f.base);
    const vyP = clamp(f.vel.y, f.jet ? -60 : -15, f.jet ? 60 : 15); /* what it can really do in the next second */
    const sp = f.vel.length(), bot = flyBottom(f), gy = skyG(f.base.x, f.base.z, 0), slow = sp < 4 && f.base.y + bot - gy < 4;
    if (r.userData.noGuard || slow) { f.off = Math.max(0, f.off - dt * 4); f.ov = 0; r.position.y = f.base.y + f.off; (f.out ||= v3()).copy(r.position); continue; }
    /* what the next seconds ask for */
    const T = clamp(2 + sp / 15, 3, 8), up = f.jet ? 40 : 12, acc = f.jet ? 18 : 6; let want = 0, now = 0, hard = 0; f.hx = null;
    for (let t = 0; t <= T + 1e-6; t += 0.25) { const x = f.base.x + f.vel.x * t, z = f.base.z + f.vel.z * t, y = f.base.y + vyP * t, need = flyNeed(f, x, z, bot, false) - y; if (need > want) want = need; if (t <= 1) { if (need > now) now = need; const h = flyHard(f, x, z, bot) - y; if (h > hard) { hard = h; f.hx = [x, z]; } } }
    /* within a second: can the eased climb make it? if not, at once */
    /* within a second: can the eased climb make it? the 3 m margin may be eaten into faster than the type allows (no log);
       if even the airframe itself would touch, it is put clear at once and logged */
    const reach = f.off + Math.max(0, f.ov) * 1 + 0.5 * acc;
    if (hard > reach) { flyLog(f, f.seen ? 'pushed' : 'spawn', f.base.y + hard, f.base.y + reach); f.off = Math.max(f.off, hard + 0.3); f.ov = Math.max(f.ov, 0); }
    if (now > reach + 0.05) f.ov = Math.max(f.ov, now - f.off);
    if (want > f.off + 0.01) { f.clearT = 0; const vT = Math.min(up, Math.sqrt(2 * acc * (want - f.off)) + 0.5); f.ov = Math.min(vT, f.ov + acc * dt); f.off = Math.min(want, f.off + f.ov * dt); }
    else { f.clearT += dt; if (f.clearT > 6 && f.off > 0) { f.ov = Math.max(-up * 0.4, f.ov - acc * 0.5 * dt); f.off = Math.max(want, f.off + f.ov * dt); if (f.off <= want) f.ov = 0; } else f.ov = Math.max(0, f.ov - acc * dt); }
    r.position.y = f.base.y + f.off; (f.out ||= v3()).copy(r.position); f.seen = true;
  }
}
/* a Vehicle helicopter flies itself: the same look ahead gives a floor for the height it steers to (tv.y), and a floor it is pushed to
   at once when a second is not enough. Returns the floor for its origin now and the most the next seconds ask for */
function vehAir(v, dt) {
  const r = v.m.root, f = r.userData.fly; if (!f || r.userData.noGuard || v.dead || v.falling) return null; flyBoxes(f);
  const sp = v.vel.length(), bot = flyBottom(f), gy = skyG(v.pos.x, v.pos.z, 0), slow = sp < 4 && v.pos.y + bot - gy < 4; if (slow) return null;
  const T = clamp(2 + sp / 15, 3, 8); let want = -1e9, now = -1e9, hard = -1e9, tHit = 1e9; f.hx = null;
  for (let t = 0; t <= T + 1e-6; t += 0.25) { const x = v.pos.x + v.vel.x * t, z = v.pos.z + v.vel.z * t, need = flyNeed(f, x, z, bot, false); if (need > want) want = need; if (t <= 1) { if (need > now) now = need; const h = flyHard(f, x, z, bot); if (h > hard) { hard = h; f.hx = [x, z]; } } if (tHit > 1e8 && need > v.pos.y + 6 * t) tHit = t; }
  v.flyHit = tHit < 1e8 ? { t: tHit, up: want - v.pos.y } : null; /* something ahead it cannot simply climb over at this speed: it slows (path follow) */
  const first = !f.seen; f.seen = true;
  /* the airframe itself would touch within a second: clear at once, logged; inside the 3 m margin: climbs at up to 15 m/s, no log */
  if (v.pos.y + Math.max(0, v.vel.y) < hard) { flyLog(f, first ? 'spawn' : 'pushed', hard, v.pos.y + Math.max(0, v.vel.y), v.pos); v.pos.y = Math.max(v.pos.y, hard - Math.max(0, v.vel.y) + 0.3); }
  if (v.pos.y < now - 0.5) { v.pos.y = Math.min(now - 0.5, v.pos.y + 15 * dt); v.vel.y = Math.max(v.vel.y, 0); }
  return want;
}
/* a Vehicle aircraft heading for its next path point: the point is raised (never lowered) so the straight climb or descent from
   where it is clears everything on the way with the margin, worked out once per leg. The look-ahead guard (vehAir) is still there for
   what the straight line does not cover (the turn onto the leg, its lag) */
function flySegLift(v, p) { const f = v.m.root.userData.fly; if (!f || v.m.root.userData.noGuard) return; flyBoxes(f);
  const bot = flyBottom(f), x0 = v.pos.x, z0 = v.pos.z, y0 = v.pos.y, L = Math.hypot(p.x - x0, p.z - z0), n = Math.max(1, Math.ceil(L / 6)); let Y = p.y;
  for (let i = 1; i <= n; i++) { const t = i / n; if (t * L < 25) continue; const need = flyNeed(f, x0 + (p.x - x0) * t, z0 + (p.z - z0) * t, bot, false); const req = y0 + (need - y0) / t; if (req > Y) Y = req; }
  { const need = flyNeed(f, p.x, p.z, bot, false); if (need > Y) Y = need; }
  if (Y > p.y + 0.01) { p.y = Y; } }
/* a straight pass (a to b, flown on a line): lifted whole, keeping its slope, if anything under the line (with r round it) would come
   within m of it — done once, when the pass starts, so the guard has nothing to do on it */
function flyLineLift(a, b, r = 10, m = 4) { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 6)); let lift = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, y = a.y + (b.y - a.y) * t, top = skyTop(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, r) + m + 2; if (top - y > lift) lift = top - y; }
  if (lift > 0) { a.y += lift; b.y += lift; } return lift; }
/* a parked aircraft: stood on the ground by its lowest part (it used to float or sink by a fixed height), and left alone by the guard */
function flyPark(root) { const f = root.userData.fly; root.userData.noGuard = true; root.userData.parked = true; if (!f) return root; f.box = null; flyBoxes(f);
  root.position.y = G.groundAt(root.position.x, root.position.z) - f.box.min.y * root.scale.y; return root; }
/* every maker of an aircraft registers what it makes */
function flyWrap(fn, kind) { return function (...a) { const m = fn.apply(this, a); flyReg(m && m.root ? m.root : m, kind); return m; }; }
makeHeliMesh = flyWrap(makeHeliMesh, 'heli'); makeSurionMesh = flyWrap(makeSurionMesh, 'heli'); m7Chinook = flyWrap(m7Chinook, 'heli');
makeOsprey = flyWrap(makeOsprey, 'osprey'); makeJetMesh = flyWrap(makeJetMesh, 'jet'); makeTransportMesh = flyWrap(makeTransportMesh, 'transport');

/* ---------------- the flight model for an aircraft we fly by hand along a route (9-4 step 7; first: the 남쪽으로 ride helicopter) ----------------
   flyPath(H, pts, o): H is a hand-flown airframe (m7HeliObj: pos, yaw, roll, pitch, sp, root; its pose by m7HeliPose).
   - Route: a Catmull-Rom curve through the points, sampled every 3 m once. A point may be { p: v3, see: v3 | () => v3 } (from there
     on the open door looks at that, as far as the speed allows) — plain v3 works as before.
   - Speed: cruise, but never faster than a bend allows at the bank limit (coordinated turn: bank = atan(v²·κ / g), o.bank, 30°), braking
     ahead for bends and for the end with the deceleration it has; power and braking come in gradually (no step in the pull).
   - o.at: seconds to arrival. The cruise is worked out again every half second from the time left, so it lands within ±2 s
     (the radio and the scenes on the way are timed on it); PROBE FLYARR says by how much.
   - Bank: from the turn it is about to fly (a quarter second ahead), limited to the bank limit and to a roll rate (o.rollRate, 20°/s).
   - Heading: along its flight path (a helicopter in forward flight points where it goes); slow, the nose may come round so the door
     faces what it should (S.doorView / see), up to 180° in the hover, 35° at 20 m/s and over.
   - Clear of buildings and ground: it reads the height map along the curve ahead (8 s of flight, 100 m at least) and climbs early
     at most 10 m/s with 4 m/s² (nose a touch up), coming back down to the route 4 s after the way ahead is clear. */
function flyPath(H, pts, o = {}) {
  const tok = G.token, P0 = pts.map((q) => (q.isVector3 ? q : q.p)), cur = new THREE.CatmullRomCurve3(P0.map((p) => p.clone()), false, 'centripetal', 0.5), L = cur.getLength();
  const ST = 3, N = Math.max(2, Math.ceil(L / ST) + 1), X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), HD = new Float32Array(N), K = new Float32Array(N), VL = new Float32Array(N), SEE = new Array(N);
  for (let i = 0; i < N; i++) { const u = Math.min(1, (i * ST) / L), p = cur.getPointAt(u), t = cur.getTangentAt(Math.min(0.999, u)); X[i] = p.x; Y[i] = p.y; Z[i] = p.z; HD[i] = Math.hypot(t.x, t.z) < 0.4 ? NaN : Math.atan2(-t.x, -t.z); }
  for (let i = 0; i < N; i++) { const a = HD[Math.max(0, i - 2)], b = HD[Math.min(N - 1, i + 2)]; K[i] = isNaN(a) || isNaN(b) ? 0 : angDiff(a, b) / (ST * (Math.min(N - 1, i + 2) - Math.max(0, i - 2)) || 1); }
  { let see = null, j = 0; for (let i = 0; i < pts.length; i++) { const q = pts[i]; let bi = 0, bd = 1e18; for (let s = j; s < N; s++) { const d = (X[s] - P0[i].x) ** 2 + (Z[s] - P0[i].z) ** 2 + (Y[s] - P0[i].y) ** 2; if (d < bd) { bd = d; bi = s; } } j = bi; if (!q.isVector3 && 'see' in q) see = q.see; for (let s = bi; s < N; s++) SEE[s] = see; } }
  const g = 9.8, bank = (o.bank ?? 30) * Math.PI / 180, aLat = g * Math.tan(bank), acc = o.acc || 5, dec = o.dec || 4, rollRate = (o.rollRate ?? 20) * Math.PI / 180, endV = o.endSpeed || 0.6;
  /* the fastest it may be at each sample: bends at the bank limit, and every bend and the end braked for ahead of time */
  const prof = (cruise) => { for (let i = 0; i < N; i++) VL[i] = Math.min(cruise, K[i] > 1e-5 ? Math.sqrt(aLat / K[i]) : 1e9); VL[N - 1] = Math.min(VL[N - 1], endV);
    if (o.slow) for (let i = 0; i < N; i++) if (L - i * ST < o.slow[0]) VL[i] = Math.min(VL[i], o.slow[1]);
    for (let i = N - 2; i >= 0; i--) VL[i] = Math.min(VL[i], Math.sqrt(VL[i + 1] * VL[i + 1] + 2 * dec * 0.75 * ST)); };
  const tGo = (i0, sp0) => { let t = 0, v = sp0; for (let i = i0; i < N - 1; i++) { const vt = VL[i + 1]; const vn = vt > v ? Math.min(vt, Math.sqrt(v * v + 2 * acc * 0.7 * ST)) : vt; t += ST / Math.max(0.5, (v + vn) / 2); v = vn; } return t; };
  let cruise = o.speed || 38; prof(cruise);
  const f = H.root.userData.fly; if (f) flyBoxes(f);
  let u = 0, sp = H.sp || 0, done = false, retime = 0, lift = H.lift || 0, liftV = 0, clearT = 0, aR = 0; const t0 = G.time, tArr = o.at ? t0 + o.at : null; H.flying = true;
  const at = (s) => Math.min(N - 1, Math.max(0, s / ST)), lerpA = (A, s) => { const x = at(s), i = Math.floor(x), k = x - i; return i >= N - 1 ? A[N - 1] : A[i] + (A[i + 1] - A[i]) * k; };
  return new Promise((res) => G.updaters.push((dt) => {
    if (G.token !== tok || G.mode !== 'play') { res(); return true; } if (done) return true; if (dt <= 0) return;
    const left = L - u, i0 = Math.floor(at(u));
    /* on time: the cruise that brings it in at the time asked for */
    if (tArr && (retime -= dt) <= 0) { retime = 0.5; const R = tArr - G.time; if (R > 1) { let lo = 8, hi = o.maxSpeed || 60; for (let it = 0; it < 14; it++) { const c = (lo + hi) / 2; prof(c); if (tGo(i0, sp) > R) lo = c; else hi = c; } cruise = hi; prof(cruise); } }
    const vmax = Math.min(lerpA(VL, u), Math.sqrt(Math.max(0, 2 * dec * 0.75 * Math.max(0, left - sp * 0.6))) + endV);
    const aCmd = clamp((vmax - sp) * 0.9, -dec, acc); H.acc = damp(H.acc || 0, aCmd, 1.8, dt); sp = Math.max(0.4, sp + H.acc * dt); u = Math.min(L, u + sp * dt); H.sp = sp;
    /* the bank it should have for the bend a quarter second ahead, held to the bank limit and the roll rate */
    { const k = lerpA(K, Math.min(L, u + sp * 0.25)), want = clamp(-sp * sp * k, -aLat, aLat), lim = g * rollRate * dt; aR += clamp(want - aR, -lim, lim); }
    /* clear of what stands ahead on the curve */
    if (f) { const bot = flyBottom(f), D = Math.max(100, sp * 8); let need = 0; for (let s = u; s <= Math.min(L, u + D); s += 6) { const y = lerpA(Y, s), n = flyNeed(f, lerpA(X, s), lerpA(Z, s), bot, false) - y; const tt = (s - u) / Math.max(sp, 1); /* what it can still climb by then */ if (n > need) need = n; }
      if (need > lift + 0.01) { clearT = 0; const vT = Math.min(10, Math.sqrt(2 * 4 * (need - lift)) + 0.3); liftV = Math.min(vT, liftV + 4 * dt); }
      else { clearT += dt; liftV = clearT > 4 && lift > need ? Math.max(-3, liftV - 2 * dt) : Math.max(0, liftV - 4 * dt); }
      lift = Math.max(need > lift ? lift : 0, lift + liftV * dt); if (lift < 0) lift = 0; H.lift = lift; }
    const p = v3(lerpA(X, u), lerpA(Y, u) + lift, lerpA(Z, u));
    /* heading: where it flies; slow, it may come round toward what the door should face */
    let want = lerpA(HD, u); if (isNaN(want)) want = H.yaw; const see = H.doorT !== undefined && H.doorT !== null ? H.doorT : SEE[Math.min(N - 1, Math.round(at(u)))];
    if (see) { const q = typeof see === 'function' ? see() : see; if (q) { const dy = angDiff(want, Math.atan2(-(q.x - p.x), -(q.z - p.z)) - Math.PI / 2), mx = lerp(Math.PI, 0.6, clamp(sp / 20, 0, 1)); want += clamp(dy, -mx, mx); } }
    if (o.faceEnd !== undefined && left < (o.faceDist || 40)) want = o.faceEnd;
    const rate = clamp(angDiff(H.yaw, want) * (o.turn || 1.3), -(o.maxRate || 0.7), o.maxRate || 0.7);
    /* H.upset { T, spin, roll, drop }: thrown off (a jet's wake): she spins round by spin over T, rolls back and forth and sinks, the pilot
       fighting it, then he has her again and brings the nose back onto the route; the sink goes no deeper than the room under her */
    if (H.upset) { const U = H.upset; U.t += dt; const k = Math.min(1, U.t / U.T); H.yawRate = 0; H.yaw += U.spin * (Math.PI / (2 * U.T)) * Math.sin(Math.PI * k) * dt;
      H.rollAdd = U.roll * Math.sin(k * Math.PI * 3) * (1 - k); let dr = U.drop * Math.sin(Math.PI * Math.min(1, k * 1.15)); if (f) dr = Math.min(dr, Math.max(0, p.y - flyHard(f, p.x, p.z, flyBottom(f)) - 2)); p.y -= dr;
      if (k >= 1) { H.upset = null; H.rollAdd = 0; } }
    else { H.yawRate = damp(H.yawRate, rate, 3.2, dt); H.yaw += H.yawRate * dt; }
    H.attIn = { aF: H.acc, aR, vF: sp }; H.pitchBias = damp(H.pitchBias || 0, clamp(liftV * 0.012, 0, 0.1), 2, dt);
    H.vel.subVectors(p, H.cp || H.pos).divideScalar(Math.max(dt, 1e-4)); m7HeliPose(H, p, dt);
    if (u >= L - 0.05) { done = true; H.flying = false; if (tArr) console.log('PROBE FLYARR ' + (G.mission ? G.mission.id : '?') + ' asked ' + o.at.toFixed(1) + ' s, took ' + (G.time - t0).toFixed(1) + ' s (' + (G.time - tArr >= 0 ? '+' : '') + (G.time - tArr).toFixed(1) + ')'); res(); return !o.hold; }
  }));
}
/* the open door looks at a point (v3, or a function giving one) while it flies or hovers, as far as its speed lets it; null lets it go */
function flyDoorView(H, target) { H.doorT = target || null; }
/* round a point with the door (left) toward it: r metres out, at height y, n times round (or until stop), speed sp */
function flyOrbit(H, c, r, o = {}) { const y = o.y ?? H.pos.y, n = o.turns ?? 1, a0 = Math.atan2(H.pos.z - c.z, H.pos.x - c.x), pts = [(H.cp || H.pos).clone()];
  for (let s = 1; s <= Math.ceil(n * 24); s++) { const a = a0 - s * (Math.PI * 2 / 24); pts.push(v3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r)); }
  flyDoorView(H, c); return flyPath(H, pts, Object.assign({ speed: o.speed || 22, endSpeed: o.endSpeed ?? 8 }, o)).then(() => { if (H.doorT === c) flyDoorView(H, null); }); }
