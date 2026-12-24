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
  console.log('PROBE FLYEMERG ' + (G.mission ? G.mission.id : '?') + ' ph ' + G.phaseI + ' t ' + G.time.toFixed(1) + ' ' + f.kind + '/' + ((P.ride && P.ride.obj === f.root) ? 'ride' : f.root.userData.role ? f.root.userData.role : f.root.userData.airPass ? 'airPass' : f.root.userData.flyOwn ? 'vehicle' : 'script') + ' ' + why + ' at ' + p.x.toFixed(0) + ',' + p.y.toFixed(0) + ',' + p.z.toFixed(0) + ' short ' + (need - y).toFixed(1) + 'm' + (f.hx ? ' (toward ' + f.hx[0].toFixed(0) + ',' + f.hx[1].toFixed(0) + ': ' + flySrc(f.hx[0], f.hx[1], f.rad) + ')' : ''));
}
/* what stands at (x, z) within r: the tallest thing, for the log */
function flySrc(x, z, r) { let best = 'ground ' + skyG(x, z, r).toFixed(0), top = skyG(x, z, r); const tmp = [];
  for (const c of colsIn(x - r, z - r, x + r, z + r, tmp)) if (c.max.y > top) { top = c.max.y; best = 'collider top ' + c.max.y.toFixed(0) + (c.dyn ? ' (moving)' : ''); }
  for (const [k, L] of [['fill', G.m10FillBoxes], ['mesh', G.skyStatic]]) for (const b of L || []) if (b[1] > x - r && b[0] < x + r && b[3] > z - r && b[2] < z + r && b[4] > top) { top = b[4]; best = k + ' top ' + b[4].toFixed(0); }
  const old = skyB(x, z, r); SKY.tiles = new Map(); const fresh = skyB(x, z, r); if (Math.abs(old - fresh) > 0.5) best += ' | map said ' + old.toFixed(0) + ', rebuilt ' + fresh.toFixed(0);
  return best; }
function flyGuardTick(dt, late) {
  if (FLY.tok !== G.token || !dt) return;
  for (let i = FLY.list.length - 1; i >= 0; i--) { const f = FLY.list[i], r = f.root; if (!!(r.userData.veh && !r.userData.flyEarly) !== !!late) continue; /* Vehicle aircraft: after the vehicles moved them; hand-flown ones (flyAuto) with the scripts, before the seat camera is placed */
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
  /* looks far ahead (300 m, 4 to 12 s) and asks for the climb that reaches each height just as it gets there, spread evenly over the
     time left (v.flyVy): a tower 10 s off is met with a slow, steady rise begun far out, not a jump up close */
  const T = clamp(300 / Math.max(sp, 1), 4, 12); let want = -1e9, now = -1e9, hard = -1e9, tHit = 1e9, vy = -1e9; f.hx = null;
  for (let t = 0; t <= T + 1e-6; t += t < 3 ? 0.25 : 0.5) { const x = v.pos.x + v.vel.x * t, z = v.pos.z + v.vel.z * t, need = flyNeed(f, x, z, bot, false); if (need > want) want = need; { const q = (need - v.pos.y) / Math.max(t - 0.6, 0.4); if (q > vy) vy = q; } if (t <= 1) { if (need > now) now = need; const h = flyHard(f, x, z, bot); if (h > hard) { hard = h; f.hx = [x, z]; } } if (tHit > 1e8 && need > v.pos.y + 6 * t) tHit = t; }
  v.flyVy = vy; v.flyNow = now; v.flyHit = tHit < 1e8 ? { t: tHit, up: want - v.pos.y } : null; /* something ahead it cannot simply climb over at this speed: it slows (path follow) */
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
  for (let i = 1; i <= n; i++) { const t = i / n; if (t * L < 25 || t < 0.5) continue; /* the first half is left to the look-ahead's even climb: a block just ahead on a long leg used to send the point up hundreds of metres */ const need = flyNeed(f, x0 + (p.x - x0) * t, z0 + (p.z - z0) * t, bot, false); const req = y0 + (need - y0) / t; if (req > Y) Y = req; }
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
makeHeliMesh = flyWrap(makeHeliMesh, 'heli'); makeHindMesh = flyWrap(makeHindMesh, 'heli'); makeBlackHawkMesh = flyWrap(makeBlackHawkMesh, 'heli'); makeSuperCobra = flyWrap(makeSuperCobra, 'heli'); makeApache = flyWrap(makeApache, 'heli'); makeSurionMesh = flyWrap(makeSurionMesh, 'heli'); m7Chinook = flyWrap(m7Chinook, 'heli');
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
  let u = 0, sp = H.sp || 0, done = false, retime = 0, lift = H.lift || 0, liftV = H.liftV || 0, clearT = H.liftClr || 0, aR = 0, y0off = null, x0off = 0, z0off = 0, vCap = 1e9; const t0 = G.time, tArr = o.at ? t0 + o.at : null; H.flying = true;
  const fid = H.flyId = (H.flyId || 0) + 1; /* a newer route for the same aircraft takes over from this one (flyAuto replans) */
  const at = (s) => Math.min(N - 1, Math.max(0, s / ST)), lerpA = (A, s) => { const x = at(s), i = Math.floor(x), k = x - i; return i >= N - 1 ? A[N - 1] : A[i] + (A[i + 1] - A[i]) * k; };
  /* the height it flies: the route's height averaged over a stretch that grows with speed (2.5 s of flight, up to 120 m either side),
     so the faster it goes the longer and gentler every climb and descent is (2026-12-17 user) */
  const ySm = (s) => { const D = Math.min(120, sp * 2.5); if (D < 3) return lerpA(Y, s); let a = 0; for (const [k, w] of FLY_YW) a += w * lerpA(Y, clamp(s + k * D, 0, L)); return a; };
  return new Promise((res) => G.updaters.push((dt) => {
    if (G.token !== tok || G.mode !== 'play' || H.flyId !== fid) { if (H.flyId === fid) H.flying = false; res(); return true; } if (done) return true; if (dt <= 0) return;
    if (y0off === null) y0off = (H.cp || H.pos).y - (H.lift || 0) - ySm(0); /* starts where it is: the smoothed route may sit above or below, eased out over 2 s */
    if (u === 0 && H.wv && H.wv.hd !== undefined && x0off === 0) { x0off = -Math.cos(H.wv.hd) * H.wv.w; z0off = Math.sin(H.wv.hd) * H.wv.w; } /* and its side drift carries on from where it is, not doubled */
    const left = L - u, i0 = Math.floor(at(u));
    /* on time: the cruise that brings it in at the time asked for */
    if (tArr && (retime -= dt) <= 0) { retime = 0.5; const R = tArr - G.time; if (R > 1) { let lo = 8, hi = o.maxSpeed || 60; for (let it = 0; it < 14; it++) { const c = (lo + hi) / 2; prof(c); if (tGo(i0, sp) > R) lo = c; else hi = c; } cruise = hi; prof(cruise); } }
    const vmax = Math.min(lerpA(VL, u), Math.sqrt(Math.max(0, 2 * dec * 0.75 * Math.max(0, left - sp * 0.6))) + endV, H.vCap || 1e9);
    const aCmd = clamp((vmax - sp) * 0.9, -dec, acc); H.acc = damp(H.acc || 0, aCmd, 1.8, dt); sp = Math.max(0.4, sp + H.acc * dt); u = Math.min(L, u + sp * dt); H.sp = sp;
    /* the bank it should have for the bend a quarter second ahead, held to the bank limit and the roll rate */
    { const k = lerpA(K, Math.min(L, u + sp * 0.25)), want = clamp(-sp * sp * k, -aLat, aLat), lim = g * rollRate * dt; aR += clamp(want - aR, -lim, lim); }
    /* clear of what stands ahead on the curve */
    H.vCap = damp(H.vCap || 60, vCap, vCap < (H.vCap || 60) ? 6 : 0.5, dt); vCap = 1e9;
    if (f && o.free && left < o.free) { lift = Math.max(0, lift - 2.5 * dt); H.lift = lift; H.liftV = liftV = 0; } /* the last stretch down to a spot among buildings: flown by the route as laid */
    else if (f) { const bot = flyBottom(f), D = Math.max(100, sp * 8); let need = 0; for (let s = u; s <= Math.min(L, u + D); s += 6) { const y = ySm(s), n = flyNeed(f, lerpA(X, s), lerpA(Z, s), bot, false) - y; if (n > need) need = n; if (n > lift + 2) { const tC = (n - lift) / 10 + 1.3, vc = Math.max(5, (s - u) / tC); if (vc < vCap) vCap = vc; } } /* too much to climb before it gets there: it slows to give itself the time */
      if (need > lift + 0.01) { clearT = 0; const vT = Math.min(10, Math.sqrt(2 * 4 * (need - lift)) + 0.3); liftV = Math.min(vT, liftV + 4 * dt); }
      else { clearT += dt; liftV = clearT > 4 && lift > need ? Math.max(-3, liftV - 2 * dt) : Math.max(0, liftV - 4 * dt); }
      lift = Math.max(need > lift ? lift : 0, lift + liftV * dt); if (lift < 0) lift = 0; H.lift = lift; H.liftV = liftV; H.liftClr = clearT; } /* carried on to the next route (flyAuto replans every second or so) */
    const e0 = Math.exp(-(G.time - t0) / 0.9), p = v3(lerpA(X, u) + x0off * e0, ySm(u) + lift + y0off * e0, lerpA(Z, u) + z0off * e0);
    /* heading: where it flies; slow, it may come round toward what the door should face */
    let want = lerpA(HD, u); if (isNaN(want)) want = H.yaw; const see = H.doorT !== undefined && H.doorT !== null ? H.doorT : SEE[Math.min(N - 1, Math.round(at(u)))];
    if (see) { const q = typeof see === 'function' ? see() : see; if (q) { const dy = angDiff(want, Math.atan2(-(q.x - p.x), -(q.z - p.z)) - Math.PI / 2), mx = lerp(Math.PI, 0.6, clamp(sp / 20, 0, 1)); want += clamp(dy, -mx, mx); } }
    else if (H.yawT !== undefined && H.yawT !== null) { const yv = typeof H.yawT === 'function' ? H.yawT() : H.yawT, mx = lerp(Math.PI, 0.6, clamp(sp / 20, 0, 1)); want += clamp(angDiff(want, yv), -mx, mx); } /* a heading asked for (the nose up the line), as far as the speed lets it */
    /* never a ruler-straight line: a slow drift side to side, its own beat for each airframe, the nose leading into it and the bank with it */
    const wv = flyWeave(H, dt, sp, lerpA(HD, u), p, f, (o.weave ?? 1) * clamp((L - u) / 150, 0, 1) * clamp(u / 80, 0, 1)); want -= Math.atan2(wv.v, Math.max(sp, 8)) * 0.8;
    if (o.faceEnd !== undefined && left < (o.faceDist || 40)) want = o.faceEnd;
    const rate = clamp(angDiff(H.yaw, want) * (o.turn || 1.3), -(o.maxRate || 0.7), o.maxRate || 0.7);
    /* H.upset { T, spin, roll, drop }: thrown off (a jet's wake): she spins round by spin over T, rolls back and forth and sinks, the pilot
       fighting it, then he has her again and brings the nose back onto the route; the sink goes no deeper than the room under her */
    if (H.upset) { const U = H.upset; U.t += dt; const k = Math.min(1, U.t / U.T); H.yawRate = 0; H.yaw += U.spin * (Math.PI / (2 * U.T)) * Math.sin(Math.PI * k) * dt;
      H.rollAdd = U.roll * Math.sin(k * Math.PI * 3) * (1 - k); let dr = U.drop * Math.sin(Math.PI * Math.min(1, k * 1.15)); if (f) dr = Math.min(dr, Math.max(0, p.y - flyHard(f, p.x, p.z, flyBottom(f)) - 2)); p.y -= dr;
      if (k >= 1) { H.upset = null; H.rollAdd = 0; } }
    else { H.yawRate = damp(H.yawRate, rate, 3.2, dt); H.yaw += H.yawRate * dt; }
    H.attIn = { aF: H.acc, aR: aR + wv.ac, vF: sp }; H.pitchBias = damp(H.pitchBias || 0, clamp(liftV * 0.012, 0, 0.1), 2, dt);
    H.vel.subVectors(p, H.cp || H.pos).divideScalar(Math.max(dt, 1e-4)); (H.pose || m7HeliPose)(H, p, dt);
    if (u >= L - 0.05) { done = true; H.flying = false; if (tArr) console.log('PROBE FLYARR ' + (G.mission ? G.mission.id : '?') + ' asked ' + o.at.toFixed(1) + ' s, took ' + (G.time - t0).toFixed(1) + ' s (' + (G.time - tArr >= 0 ? '+' : '') + (G.time - tArr).toFixed(1) + ')'); res(); return !o.hold; }
  }));
}
const FLY_YW = [[-1, 1 / 9], [-0.5, 2 / 9], [0, 3 / 9], [0.5, 2 / 9], [1, 1 / 9]];
/* the side-to-side drift of a flying helicopter (2026-12-17 user: "좌우 무빙"): two slow sines of its own (about 9-14 s and 4-6 s),
   a few metres out at cruise and none in the hover, kept in where there is no room beside it. Moves p sideways (across heading hd),
   returns { ac: its sideways pull for the bank, v: its sideways speed for the nose } */
function flyWeave(H, dt, sp, hd, p, f, k) {
  const W = H.wv || (H.wv = { a: 0, p1: rand(0, TAU), p2: rand(0, TAU), f1: rand(0.07, 0.11), f2: rand(0.17, 0.25), A: rand(5, 8), w: 0, v: 0, ac: 0, chk: 0, room: 1 });
  if (isNaN(hd)) hd = H.yaw; W.hd = hd; const rx = Math.cos(hd), rz = -Math.sin(hd);
  if ((W.chk -= dt) <= 0) { W.chk = 0.25; let ok = 1; if (f) { flyBoxes(f); const bot = flyBottom(f); for (const sd of [-1, 1]) if (flyNeed(f, p.x + rx * sd * (W.A + 4), p.z + rz * sd * (W.A + 4), bot, false) > p.y - 1) ok = 0; } W.room = ok; }
  W.a = damp(W.a, W.A * Math.max(0, k) * clamp((sp - 5) / 20, 0, 1) * W.room, 0.6, dt); if (dt <= 0) return W;
  W.p1 += TAU * W.f1 * dt; W.p2 += TAU * W.f2 * dt;
  const w = W.a * (0.7 * Math.sin(W.p1) + 0.3 * Math.sin(W.p2)), v = (w - W.w) / dt; W.ac = damp(W.ac, clamp((v - W.v) / dt, -6, 6), 8, dt); W.w = w; W.v = v;
  p.x += rx * w; p.z += rz * w; return W;
}
/* the open door looks at a point (v3, or a function giving one) while it flies or hovers, as far as its speed lets it; null lets it go */
function flyDoorView(H, target) { H.doorT = target || null; }
/* round a point with the door (left) toward it: r metres out, at height y, n times round (or until stop), speed sp */
function flyOrbit(H, c, r, o = {}) { const y = o.y ?? H.pos.y, n = o.turns ?? 1, a0 = Math.atan2(H.pos.z - c.z, H.pos.x - c.x), pts = [(H.cp || H.pos).clone()];
  for (let s = 1; s <= Math.ceil(n * 24); s++) { const a = a0 - s * (Math.PI * 2 / 24); pts.push(v3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r)); }
  flyDoorView(H, c); return flyPath(H, pts, Object.assign({ speed: o.speed || 22, endSpeed: o.endSpeed ?? 8 }, o)).then(() => { if (H.doorT === c) flyDoorView(H, null); }); }

/* ---------------- an aircraft flown toward a goal that a script keeps moving (9-4 step 7-2: the 북쪽으로 ride helicopter and its escorts) ----------------
   flyAuto(H, F, o): H a hand-flown helicopter (a manual Vehicle with H.pose = flyVehPose, or an m7HeliObj); F what the script asks
   for: tgt (x, z), alt, vmax, acc, turn, face (the door on a point), yaw (a heading), land and wheel (setting down).
   - Far from the goal it flies there on a route (flyPath: nose first, bends at the bank limit and braked for ahead of time, climbing
     early over what stands ahead, the height smoothed more the faster it goes, its own side drift). The route leaves along the way it
     is already going, goes round anything standing as high as it flies when there is room beside it (o.detour), and leads a goal that
     moves by the goal's own speed; it is planned again when the goal moves on (about once a second for a moving one).
   - Near the goal, or working slowly round a point, it holds: a speed toward the goal (plus the goal's own) up to vmax with at most
     3.5 m/s², sideways no more than 5 m/s and backwards 3, nose on the face/heading or where it goes, height smoothed with speed and
     kept over what stands under and ahead of it (up at once, down only after 5 s clear), banked by what it does. */
function flyAuto(H, F, o = {}) {
  const tok = G.token; if (!H.root) H.root = H.m.root; H.root.userData.flyEarly = true; const f = H.root.userData.fly, pose = H.pose || m7HeliPose; H.yawRate = H.yawRate || 0; H.sp = H.sp || 0; H.acc = H.acc || 0; H.lift = H.lift || 0; H.roll = H.roll || 0; H.pitch = H.pitch || 0;
  let mode = 'hold', planT = -9, pAlt = 0, pV = 0, vy = 0, cruise = null, lowT = 0, hIn = false, yawRate = 0;
  const pT = v3(1e9, 0, 1e9), lastT = F.tgt.clone(), tv = v3(), hv = v3(), aS = v3(), cmd = v3(), want = v3(), hp = v3(), tmp = v3();
  const plan = () => { const c = (H.cp || H.pos).clone().setY((H.cp || H.pos).y - (H.lift || 0)) /* the route's own height: what it is lifted by over things stays the lift, not counted twice */, sp = H.sp || 0, d = Math.hypot(F.tgt.x - c.x, F.tgt.z - c.z), lead = tv.length() > 1 ? Math.min(5, d / Math.max(F.vmax, 8)) : 0;
    const goal = v3(F.tgt.x + tv.x * lead, F.alt, F.tgt.z + tv.z * lead), pts = [c];
    if (sp > 3) { const L0 = Math.hypot(H.vel.x, H.vel.z) || 1, ll = Math.min(clamp(sp * 1.2, 8, 40), d * 0.35); pts.push(v3(c.x + H.vel.x / L0 * ll, lerp(c.y, F.alt, 0.15), c.z + H.vel.z / L0 * ll)); }
    if (o.around && !F.noRoute) { const w = flyRoute(pts[pts.length - 1], goal, F.alt, Object.assign({ pad: Math.min(260, 60 + d * 0.4) }, o.around === true ? {} : o.around)); if (w) for (const q of w) pts.push(q); } /* round what stands as high as it flies, all the way to the goal (none: it climbs) */
    pts.push(goal); H.flyDone = false;
    flyPath(H, pts, { speed: F.vmax, acc: Math.min(F.acc || 5, 4.2), dec: 3.5, endSpeed: Math.max(0.5, Math.min(tv.length(), F.vmax)), maxRate: Math.min(F.turn || 0.9, 0.5), turn: 1.3, weave: o.weave ?? 1 }).then(() => { if (H.flyId === id) H.flyDone = true; });
    const id = H.flyId; mode = 'path'; hIn = false; planT = G.time; pT.copy(F.tgt); pAlt = F.alt; pV = F.vmax; };
  const hold = (dt) => {
    if (!hIn) { hIn = true; const c = H.cp || H.pos, W = H.wv; hp.copy(c); if (W && W.hd !== undefined) { hp.x -= Math.cos(W.hd) * W.w; hp.z += Math.sin(W.hd) * W.w; } hv.set(H.vel.x, 0, H.vel.z); if (hv.length() > 80) hv.set(0, 0, 0); vy = clamp(H.vel.y || 0, -4, 4); yawRate = H.yawRate || 0; aS.set(0, 0, 0); H.lift = 0; H.liftV = 0; H.liftClr = 0; H.vCap = 60; H.flying = false; cruise = null; }
    /* what stands under it and on its way (0 to 6 s ahead): the height it must keep; one it cannot climb over in time slows it, and
       when there is room beside it, it side-steps (the old way round, kept: 2026-12-10 user "건물마다 위아래로 튀지 말고 비켜 가라") */
    let need = 0, slowK = 1, blk = null; if (f && !F.land) { flyBoxes(f); const bot = flyBottom(f); for (const t of [0, 1, 2.5, 4, 6, 8]) { const x = hp.x + hv.x * t, z = hp.z + hv.z * t, n = flyNeed(f, x, z, bot, false); need = Math.max(need, n); if (n > hp.y + 2) { const hs2 = Math.max(hv.length(), 1); slowK = Math.min(slowK, Math.max(0.1, (hs2 * t + 4) / ((n - hp.y) / 10 + 1.5) / hs2)); if (!blk) blk = [x, z, n]; } /* no faster than lets it climb the difference (7 m/s) before it gets there */ }
      const hs1 = hv.length(); if (blk && hs1 > 2 && (H.ssT = (H.ssT || 0) - dt) <= 0) { H.ssT = 0.3; const px = -hv.z / hs1, pz = hv.x / hs1; H.ss = 0; for (const off of [18, 30, 44, 60]) { for (const sd of [1, -1]) if (!H.ss && flyNeed(f, blk[0] + px * sd * off, blk[1] + pz * sd * off, bot, false) < hp.y - 1 && flyNeed(f, hp.x + px * sd * off * 0.5, hp.z + pz * sd * off * 0.5, bot, false) < hp.y - 1) H.ss = sd; if (H.ss) break; } H.ssd = [px, pz]; }
      if (!blk) H.ss = 0; if (H.ss) slowK = Math.max(slowK, 0.7); }
    const aMax = Math.min(F.acc || 4, 3.5), gx = F.tgt.x - hp.x, gz = F.tgt.z - hp.z, dd = Math.hypot(gx, gz), s = Math.min(F.vmax, Math.sqrt(2 * aMax * 0.7 * dd));
    want.set(tv.x + (dd > 0.2 ? gx / dd * s : 0), 0, tv.z + (dd > 0.2 ? gz / dd * s : 0)); want.clampLength(0, Math.max(F.vmax, tv.length())); if (slowK < 1) want.multiplyScalar(slowK); if (H.ss) { want.x += H.ssd[0] * H.ss * 7; want.z += H.ssd[1] * H.ss * 7; }
    const hs0 = want.length(), kT = smooth(clamp((hs0 - 6) / 8, 0, 1)), hx = -Math.sin(H.yaw), hz = -Math.cos(H.yaw);
    { const fwd = want.x * hx + want.z * hz, lat = want.x * -hz + want.z * hx, f2 = Math.max(fwd, -3), l2 = clamp(lat, -5 - 20 * kT, 5 + 20 * kT); want.set(hx * f2 + -hz * l2, 0, hz * f2 + hx * l2); } /* nose first: sideways and backwards only a little, unless it is turning to go somewhere */
    cmd.copy(want).sub(hv).divideScalar(1.2).clampLength(0, aMax); aS.lerp(cmd, 1 - Math.exp(-dt / 0.25)); hv.addScaledVector(aS, dt); hp.x += hv.x * dt; hp.z += hv.z * dt;
    const hs = hv.length();
    /* height: what is asked, never under what stands here and on the way (0 to 4 s ahead); up when it has to, down only after 5 s clear;
       the faster it goes the slower the height follows (2026-12-17 user) */
    let alt = F.land ? F.alt : Math.max(F.alt, need);
    if (!F.land) { if (cruise == null || alt > cruise) { cruise = alt; lowT = 0; } else if (alt < cruise - 1) { lowT += dt; if (lowT > 5) cruise = Math.max(alt, cruise - 1.6 * dt); } else lowT = 0; alt = cruise; } else cruise = null;
    const tau = need > hp.y ? 0.8 : 0.9 + hs / 15, up = need > hp.y ? 12 : F.land ? 3 : 4.5; vy = damp(vy, clamp((alt - hp.y) / tau, -2.5, up), 1.2 + (need > hp.y ? 3 : 0), dt); /* full power to get over what it must; otherwise the faster, the gentler */ hp.y += vy * dt;
    if (F.land && F.wheel) { const g0 = G.groundAt(hp.x, hp.z) + F.wheel; if (hp.y < g0) { hp.y = g0; vy = Math.max(0, vy); } }
    H.down = !!(F.land && hp.y < G.groundAt(hp.x, hp.z) + (F.wheel || 2) + 0.6);
    /* the nose: on the door's mark, the heading asked for, or where it is going */
    let wy = H.yaw; if (F.face) wy = Math.atan2(-(F.face.x - hp.x), -(F.face.z - hp.z)) - Math.PI / 2; else if (F.yaw != null) wy = F.yaw; else if (hs > 6) wy = Math.atan2(-hv.x, -hv.z);
    if (kT > 0 && dd > 2) wy += angDiff(wy, Math.atan2(-gx, -gz)) * kT;
    const tr = Math.min(F.turn || 0.9, 0.45); yawRate = haSpring(F.ys || (F.ys = { x: yawRate, v: 0 }), clamp(angDiff(H.yaw, wy) * 1.8, -tr, tr), 3.0, 0.8, dt); H.yaw += yawRate * dt; H.yawRate = yawRate;
    const p = tmp.copy(hp), wv = flyWeave(H, dt, hs, hs > 3 ? Math.atan2(-hv.x, -hv.z) : H.yaw, p, f, 1);
    const fx = -Math.sin(H.yaw), fz = -Math.cos(H.yaw), rx = Math.cos(H.yaw), rz = -Math.sin(H.yaw), vF = hv.x * fx + hv.z * fz;
    H.attIn = { aF: aS.x * fx + aS.z * fz, aR: aS.x * rx + aS.z * rz - vF * yawRate * 0.3 + wv.ac, vF }; H.sp = hs; H.acc = H.attIn.aF; H.vel.set(hv.x, vy, hv.z);
    pose(H, p.clone(), dt); };
  G.updaters.push((dt) => {
    if (G.token !== tok || !H.alive) { H.flyId = (H.flyId || 0) + 1; return true; } if (dt <= 0 || G.mode !== 'play') return;
    /* the goal's own speed (a jump is a new goal, not a speed) */
    const jx = F.tgt.x - lastT.x, jz = F.tgt.z - lastT.z; if (jx * jx + jz * jz > 9) tv.set(0, 0, 0); else tv.lerp(tmp.set(jx / dt, 0, jz / dt).clampLength(0, 40), 1 - Math.exp(-dt / 0.6)); lastT.copy(F.tgt);
    H.doorT = F.face || null; H.yawT = F.face ? null : F.yaw ?? null;
    const c = H.cp || H.pos, d = Math.hypot(F.tgt.x - c.x, F.tgt.z - c.z);
    if (mode === 'path') {
      if (H.flyDone) mode = 'hold';
      else if (F.land || (d < 30 && F.vmax < 16) || d < 12) { H.flyId = (H.flyId || 0) + 1; mode = 'hold'; } /* slow work near the goal: held, not routed */
      else { const mv = Math.hypot(F.tgt.x - pT.x, F.tgt.z - pT.z); if (mv > Math.max(8, d * 0.15) || Math.abs(F.alt - pAlt) > 5 || Math.abs(F.vmax - pV) > 4 || (G.time - planT > 1.2 && mv > 2)) plan(); } } /* a goal that stays put keeps its route (planned round every block on the way): a fresh plan could swing to the other side of a tower close ahead */
    else if (!F.land && d > 45 && (F.vmax >= 16 || d > 90)) plan();
    if (mode === 'hold') hold(dt);
  });
}
/* the pose of a hand-flown Vehicle helicopter (flyPath / flyAuto give it the point and what it is doing): its heavy-airframe attitude
   (heliAtt), its own small drift and bob (H.fwA), set on the model; H.onPose runs after (the ride's view) */
function flyVehPose(H, p, dt) {
  const r = H.m.root; H.cp = (H.cp || v3()).copy(p); const fx = -Math.sin(H.yaw), fz = -Math.cos(H.yaw), inp = H.attIn; H.attIn = null; let aF = 0, aR = 0, vF = 0;
  if (inp) ({ aF, aR, vF } = inp); else if (H.pv0 && dt > 0) { const v = p.clone().sub(H.pv0).divideScalar(dt); vF = v.x * fx + v.z * fz; aF = -vF * 1.2; aR = -(v.x * -fz + v.z * fx) * 1.2; } (H.pv0 || (H.pv0 = v3())).copy(p);
  const aboard = !!(P.ride && P.ride.obj === r), firing = aboard && G.time - (G.pShotT ?? -9) < 0.5, dn = !!H.down;
  const att = heliAtt(H.att || (H.att = {}), dt, dn ? 0 : aF, dn ? 0 : aR, dn ? 0 : vF, { rcap: firing ? 25 : 35, calm: dn ? 0 : aboard ? 0.5 : 1 });
  H.pitch = att.pitch + (H.pitchBias || 0); H.roll = att.roll + (H.rollAdd || 0);
  const w = H.fw || (H.fw = { f: [rand(0.25, 0.5), rand(0.6, 1.1)], p: [rand(0, 6.3), rand(0, 6.3)], a: H.fwA || [0.6, 0.35] }), k = dn ? 0 : aboard ? 0.3 : 1, t = G.time, lat = Math.sin(t * w.f[0] + w.p[0]) * w.a[0] * k, up = Math.sin(t * w.f[1] + w.p[1]) * w.a[1] * k;
  H.pos.copy(p); r.position.set(p.x + Math.cos(H.yaw) * lat, p.y + up + (dn ? 0 : att.dy), p.z - Math.sin(H.yaw) * lat); r.rotation.set(H.pitch, H.yaw, H.roll);
  if (H.onPose) H.onPose(dt);
}
/* a way between a and b at height alt among what stands as high (9-4 step 7-2): a search over a 15 m grid (cells whose tallest
   thing within r stands under alt - 6), the path then pulled tight (each waypoint the farthest one still in clear line of the last).
   Returns the waypoints between a and b (at alt), [] if the straight line is clear, or null if there is no way round within reach
   (then the autopilot climbs over). */
function flyRoute(a, b, alt, o = {}) {
  const r = o.r ?? 18, cy = alt - 6, C = 15;
  /* the tallest thing within r of a 5 m spot, kept for 8 s (the map changes only when something falls down) */
  if (!FLYRT.m || FLYRT.tok !== G.token || G.time - FLYRT.t > 8 || FLYRT.r !== r) { FLYRT.m = new Map(); FLYRT.tok = G.token; FLYRT.t = G.time; FLYRT.r = r; }
  const top = (x, z) => { const k = Math.round(x / 5) * 100003 + Math.round(z / 5); let v = FLYRT.m.get(k); if (v === undefined) { v = hgTop(Math.round(x / 5) * 5, Math.round(z / 5) * 5, r); FLYRT.m.set(k, v); } return v; };
  const t0 = performance.now();
  const clear = (p, q) => { const L = Math.hypot(q.x - p.x, q.z - p.z), n = Math.max(1, Math.ceil(L / 8)); for (let i = 1; i <= n; i++) { const k = i / n; if (top(p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k) > cy) return false; } return true; };
  if (clear(a, b)) return [];
  const pad = o.pad ?? 260, x0 = Math.min(a.x, b.x) - pad, z0 = Math.min(a.z, b.z) - pad, W = Math.ceil((Math.max(a.x, b.x) + pad - x0) / C) + 1, Hh = Math.ceil((Math.max(a.z, b.z) + pad - z0) / C) + 1;
  if (W * Hh > 40000) return null; FLYRT.n++;
  const ix = (x) => clamp(Math.round((x - x0) / C), 0, W - 1), iz = (z) => clamp(Math.round((z - z0) / C), 0, Hh - 1), cx = (i) => x0 + i * C, cz = (j) => z0 + j * C;
  const s = ix(a.x) + iz(a.z) * W, g = ix(b.x) + iz(b.z) * W, free = new Int8Array(W * Hh), gs = new Float32Array(W * Hh).fill(1e9), from = new Int32Array(W * Hh).fill(-1), shut = new Uint8Array(W * Hh);
  const ok = (k) => { if (k === s || k === g) return true; if (!free[k]) free[k] = top(cx(k % W), cz((k / W) | 0)) > cy ? 2 : 1; return free[k] === 1; };
  const heap = [], push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a1 = 2 * i + 1, b1 = a1 + 1; let m = i; if (a1 < heap.length && heap[a1][0] < heap[m][0]) m = a1; if (b1 < heap.length && heap[b1][0] < heap[m][0]) m = b1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  const hd = (k) => Math.hypot(cx(k % W) - b.x, cz((k / W) | 0) - b.z);
  gs[s] = 0; push(s, hd(s)); let n = 0, found = false;
  while (heap.length && n < 12000) { const [, k] = pop(); if (shut[k]) continue; shut[k] = 1; n++; if (k === g) { found = true; break; } const i = k % W, j = (k / W) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= W || jj >= Hh) continue; const q = ii + jj * W; if (shut[q] || !ok(q)) continue;
      const c = gs[k] + C * (di && dj ? 1.414 : 1); if (c < gs[q]) { gs[q] = c; from[q] = k; push(q, c + hd(q)); } } }
  if (!found) return null;
  const path = []; for (let k = g; k !== -1; k = from[k]) path.push(v3(cx(k % W), alt, cz((k / W) | 0))); path.reverse(); path[0] = v3(a.x, alt, a.z); path[path.length - 1] = v3(b.x, alt, b.z);
  const out = []; let cur = path[0], i = 0; while (i < path.length - 1) { let j = path.length - 1; while (j > i + 1 && !clear(cur, path[j])) j--; if (j === path.length - 1) break; out.push(path[j]); cur = path[j]; i = j; }
  FLYRT.ms = Math.max(FLYRT.ms, performance.now() - t0); return out;
}
const FLYRT = { m: null, tok: -1, t: 0, r: 0, n: 0, ms: 0 };
