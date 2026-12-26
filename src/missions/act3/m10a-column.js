/* ================= 수도, stage 1: the column and the ramp =================
   One line runs from 서인천 to 여의도: s metres along it (z = -s on the expressway, then 국회대로 with its bends rounded off), lat metres
   to the right of the median. Every vehicle we ride in, ride beside or chase is driven along it here (cpTick), so nothing can wander
   into a wall. The rockets come down in the middle of the column and it keeps going, through its own burning vehicles; at 신월IC we go up
   the left-hand ramp on foot behind a K2 until the far end of it is blown out from under us. */
const CP = { cars: [], wrecks: [], tok: -1, tab: null, v: 11 };
const CPO = [0.45, 2.0, 1.0]; /* where we stand in the hatch of a K808 (all of this mission's are life-size, like the K2s) */
const CPX = 1440; /* where the expressway ends (= -GI.bank) */
/* the ramp's last stretch is a bridge on piers, in three spans; before it, the embankment ends in an abutment */
const CPR = { z: [-1046, -1062, -1078, -1094], x: -44, w: 8.8 };
function cpTable() {
  if (CP.tab) return CP.tab; const q = (d) => (d < 0 ? v3(0, 0, GI.bank - d) : giAt(d, 0)), T = [], N = 9, c = (d) => { let x = 0, z = 0; for (let k = 0; k < N; k++) { const p = q(d + (k - 4) * 5.5); x += p.x; z += p.z; } return [x / N, z / N]; };
  for (let d = -60; d <= giLen() + 40; d += 2) { const [x, z] = c(d), [xa, za] = c(d - 1), [xb, zb] = c(d + 1); T.push([x, z, Math.atan2(-(xb - xa), -(zb - za))]); } return (CP.tab = T);
}
function cpAt(s, lat = 0) {
  if (s < CPX - 58) return { x: lat, z: -s, yaw: 0 };
  const T = cpTable(), f = clamp((s - CPX + 60) / 2, 0, T.length - 1.001), i = Math.floor(f), t = f - i, a = T[i], b = T[i + 1], yaw = a[2] + angDiff(a[2], b[2]) * t;
  return { x: lerp(a[0], b[0], t) + Math.cos(yaw) * lat, z: lerp(a[1], b[1], t) - Math.sin(yaw) * lat, yaw };
}
/* a vehicle on the line. o: { type 'k2' | 'k808' | 'truck' | 'bmp' | 't90', team, lat, sp, v: one already there } */
function cpCar(S, s, lat, o = {}) {
  if (CP.tok !== G.token) { CP.tok = G.token; CP.cars = []; CP.wrecks = []; CP.v = 11; let on = G.token; G.updaters.push((dt) => { if (G.token !== on) return true; cpTick(dt); }); }
  const p = cpAt(s, lat), ty = o.type || 'k2', foe = o.team === 'enemy';
  const v = o.v || (ty === 'k808' ? S.allyBMP(p.x, p.z, p.yaw, { k808: true, real: true, invuln: true, speed: 0, sam: false, rpg: false })
    : new Vehicle(ty === 'bmp' ? 'bmp' : ty === 'truck' ? 'truck' : 'tank', p.x, p.z, { team: foe ? 'enemy' : 'ally', armed: o.armed ?? ty !== 'truck', invuln: true, speed: 0, reload: o.reload ?? 5, range: 190, accurate: true, yieldPeople: false, yaw: p.yaw, canvas: o.canvas, hp: o.hp }));
  if (ty === 'k808' && !o.v && !v.m.far) vehFar(v.m, 'k808'); if (v.m.far) v.m.far.k = 0.62; /* nose to tail in the smoke: the light bodies come in sooner */
  v.path = null; v.unoverlap = v.unwall = () => {}; v.o.noDetour = true;
  const c = { v, s, lat, file: o.file ?? lat, sp: o.sp ?? 0, want: null, lv: 0, ph: rand(0, 6), yw: o.v ? o.v.yaw : p.yaw, foe }; v.cp = c; CP.cars.push(c); cpPut(c, 0.016); return c;
}
function cpPut(c, dt) {
  const v = c.v, p = cpAt(c.s, c.lat), yaw = p.yaw - Math.atan2(c.lv, Math.max(3, c.sp)) + (c.spin || 0); v.pos.x = p.x; v.pos.z = p.z; c.yw += clamp(angDiff(c.yw, yaw), -1.3 * dt, 1.3 * dt); if (dt > 0.5 || c.sp < 0.2) c.yw += angDiff(c.yw, yaw) * (dt > 0.5 ? 1 : 0); v.yaw = c.yw; v.cs = c.sp;
  if (!v.alive || c.first !== 1) { c.first = 1; v.pos.y = v.o.yFn ? v.o.yFn(v.pos.x, v.pos.z) : G.groundAt(v.pos.x, v.pos.z); v.m.root.position.copy(v.pos); v.m.root.rotation.y = v.yaw; } v.syncCol();
}
function cpTick(dt) {
  const L = CP.cars; if (!L.length) return;
  for (const c of L) { if (c.off) continue; const v = c.v; if (!v.m.root.parent) { c.off = true; continue; }
    if (!v.alive && !c.dead) { c.dead = true; c.lat1 = c.lat1 ?? (Math.abs(c.lat) > 7.4 ? Math.sign(c.lat) * 13.6 : Math.sign(c.lat) * 2.7); c.spin1 = c.spin1 ?? pick([-1, 1]) * rand(0.3, 0.8); CP.wrecks.push(c); }
    if (c.dead) { c.sp = Math.max(0, c.sp - (c.brk || 5.5) * dt); const m = clamp((c.lat1 - c.lat) * 1.6, -3.2, 3.2) * Math.min(1, c.sp / 4); c.lat += m * dt; c.spin = damp(c.spin || 0, c.spin1, 1.6, dt * Math.min(1, c.sp / 3)); c.s += c.sp * dt; c.lv = 0; cpPut(c, dt); if (c.sp <= 0) c.off = true; continue; }
    let want = c.want ?? CP.v * (1 + 0.035 * Math.sin(G.time * 0.31 + c.ph)); let wl = c.file, wr = null;
    /* round whatever is burning in our lane, on the side with room */
    if (c.stay) wl = Math.sign(c.file) * 12.5; else if (!c.fix) for (const w of CP.wrecks) { const ds = w.s - c.s; if (ds < -7 || ds > 46 + c.sp || Math.sign(w.lat1) !== Math.sign(c.lat)) continue; const L1 = w.dead && w.sp > 0 ? w.lat1 : w.lat; if (Math.abs(L1 - wl) > 4.9) continue; if (ds > 0 && (!wr || ds < wr.s - c.s)) wr = w; const sg = Math.sign(c.lat), a = Math.abs(L1); wl = sg * (a > 7.5 ? Math.max(3.1, a - 5.4) : Math.min(12.6, a + 5.2)); }
    if (!c.free) for (const q of L) { if (q === c || q.off || (q.dead && Math.abs(q.lat - c.lat) > 3.7)) continue; const ds = q.s - c.s; if (ds > 0 && ds < 60 && Math.abs(q.lat - c.lat) < 3.5 && !q.dead) { const gap = ds - c.v.size[2] - q.v.size[2]; want = Math.min(want, Math.max(0, gap < 4 ? q.sp + (gap - 4) * 0.8 : Math.sqrt(q.sp * q.sp + 6 * (gap - 4)))); } }
    /* somebody alongside in the lane it wants: it holds its own and drops back until there is room, and stops short of the wreck if there is none */
    if (!c.free && Math.abs(wl - c.lat) > 0.3) { const sg = Math.sign(wl - c.lat); for (const q of L) { if (q === c || q.off || q.dead) continue; const ds = q.s - c.s, dl = (q.lat - c.lat) * sg; if (dl < 1.5 || dl > Math.abs(wl - c.lat) + 3.4 || Math.abs(ds) > c.v.size[2] + q.v.size[2] + 2.5) continue; wl = dl > 4 ? c.lat + (dl - 4) * sg : c.lat; if (ds > -2) want = Math.min(want, Math.max(0, q.sp - 1.6)); } }
    if (wr && !c.free && Math.abs((wr.sp > 0 ? wr.lat1 : wr.lat) - c.lat) < 3.6) { const gap = wr.s - c.s - c.v.size[2] - wr.v.size[2] - 1.5; want = Math.min(want, Math.max(gap > 3 ? 2.4 : 0.9, Math.sqrt(wr.sp * wr.sp + 5 * Math.max(0, gap)))); }
    if (c === G.cpMine) { c.jam = want < 0.3 && c.want !== 0 && !c.free ? (c.jam || 0) + dt : 0; if (c.jam > 1.2) { c.free = true; S0later(4, () => { c.free = false; }); } } /* ours is never left standing in a jam */
    c.sp += clamp(want - c.sp, -(c.brk || 4.5) * dt, (c.acc || 2.2) * dt); if (c.sp < 0.02 && want <= 0) c.sp = 0;
    const lw = clamp((wl - c.lat) * 0.9, -2.8, 2.8) * clamp(c.sp / 5, 0, 1); c.lv += clamp(lw - c.lv, -4 * dt, 4 * dt); c.lat += c.lv * dt; c.s += c.sp * dt; cpPut(c, dt); }
}
const cpStop = (c, now) => { c.want = 0; if (now) { c.sp = 0; c.lv = 0; } };
/* a vehicle let go of again: it stands where it is, an ordinary parked one */
function cpDrop(c) { c.off = true; c.v.cp = null; const i = CP.cars.indexOf(c); if (i >= 0) CP.cars.splice(i, 1); }

/* ---- a rocket salvo ---- */
/* one round: it comes over from ahead with its smoke behind it and bursts at (x, z) after t seconds */
function cpRocket(S, x, z, t, fn, o = {}) {
  const at = v3(x, G.groundAt(x, z) + 0.2, z), from = v3(x + rand(-70, 70), 300, z - rand(330, 420)), key = {}, T = 1.25; let u = -(t - T), last = null;
  G.updaters.push((dt) => { if (G.mode !== 'play') return true; u += dt; if (u < 0) return; if (last === null) { gsRoar(from.clone().lerp(at, 0.45), at, T, 1.35); last = from.clone(); }
    const k = Math.min(1, u / T), p = from.clone().lerp(at, k); p.y += Math.sin(k * Math.PI) * 14; ribbon(key, p, { life: 5, s0: 0.5, s1: 3.2, a: 0.55, c: [0.62, 0.6, 0.57], seg: 9 }); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.08, size: 2.2, color: [1, 0.75, 0.4] }); last.copy(p);
    if (k < 1) return; cpBurst(at, o.k ?? 1); if (fn) fn(at); return true; });
}
/* a big shell into the road: flash, the asphalt thrown up in lumps, a dirt column, the shove of it */
function cpBurst(at, k = 1) {
  explode(at.clone().add(v3(0, 0.6, 0)), { noPlayer: true, noAlly: true, size: 3.4 * k, radius: 1, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.6 * k); flashLight(at.clone().add(v3(0, 3, 0)), 0xffb060, 130 * k, 70, 0.3); const d = at.distanceTo(P.pos); G.shake = Math.max(G.shake, clamp(1.5 * k - d * 0.022, 0.06, 1.4));
  for (let i = 0; i < 26 * k; i++) { const a = rand(0, TAU), r = rand(1, 9); particle({ x: at.x, y: at.y + 0.4, z: at.z, vx: Math.cos(a) * r, vy: rand(7, 21), vz: Math.sin(a) * r, life: rand(1.4, 2.6), size: rand(0.1, 0.42), color: [0.13, 0.13, 0.12], grav: 13 }); }
  for (let i = 0; i < 14 * k; i++) particle({ x: at.x + rand(-1.5, 1.5), y: at.y + rand(0.3, 3), z: at.z + rand(-1.5, 1.5), vx: rand(-2.4, 2.4), vy: rand(3, 11), vz: rand(-2.4, 2.4), life: rand(2.2, 4.4), size: 1.8, size1: 6.5, alpha: 0.42, color: [0.27, 0.25, 0.22], drag: 1.3 });
  if (d < 32) for (let i = 0; i < 9; i++) S0later(0.35 + i * 0.09, () => { SFX.impact(P.pos.clone().add(v3(rand(-3, 3), 1.5, rand(-3, 3)))); }); /* the grit coming down on the hull */
}
const S0later = (t, fn) => { let u = 0; G.updaters.push((dt) => { u += dt; if (u < t) return; fn(); return true; }); };
/* a car of ours takes it: fire, the hull slewing off to one side, men bailing out to the shoulder */
function cpKill(S, c, lat1, spin) {
  if (!c || c.dead || !c.v.alive) return; c.lat1 = lat1; c.spin1 = spin; const v = c.v; v.invuln = false; v.die(); G.shake = Math.max(G.shake, 0.8);
  const f = addEmitter(v.pos.clone(), 'fire', 2.0, 24), s = addEmitter(v.pos.clone(), 'smoke', 2.8, 5); G.updaters.push(() => { if (!v.m.root.parent) { f.life = s.life = 0.01; return true; } f.pos.copy(v.pos).y += 2; s.pos.copy(v.pos).y += 3; return c.off; });
  /* the crew: out on the side we cannot see, through the smoke, and down the shoulder; c.pick is the carrier that comes up for them */
  S.later(1.9, () => { if (!v.m.root.parent) return; const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), sg = (P.pos.x - v.pos.x) * -fz + (P.pos.z - v.pos.z) * fx > 0 ? -1 : 1, sd = Math.sign(lat1);
    for (let i = 0; i < 3; i++) S.later(i * 0.5, () => { const w = v.size[0] + 0.7, l = 2.2 - i * 1.7, x = v.pos.x - fz * sg * w + fx * l, z = v.pos.z + fx * sg * w + fz * l; for (let k = 0; k < 9; k++) particle({ x: x + rand(-1, 1), y: rand(0.6, 2.4), z: z + rand(-1, 1), vx: rand(-1, 1), vy: rand(0.3, 1.4), vz: rand(-1, 1), life: rand(1, 2), size: 1, size1: 3, alpha: 0.5, color: [0.16, 0.15, 0.14], drag: 1 });
      const a = ally(x, z, { hp: 400, noShoot: true }); a.noShoot = true; a.wantCrouch = false; (c.crew || (c.crew = [])).push(a); if (c.pick) return; const q = cpAt(c.s + rand(9, 17), sd * 16.2); S.route(a, [[q.x, q.z, { run: true }]]).then(() => { if (a.alive) { a.wantCrouch = true; a.hold = true; } }); }); });
}

/* a tank's tube running back into its cradle after the shot, for the ones cpFire fires that nothing else drives */
function cpGunKick(K) { const m = K.v.m; if (!m.tube) return; G.updaters.push((dt) => { if (!m.root.parent) return true; K.kick = Math.max(0, K.kick - dt); m.tube.position.z = 0.42 * smooth(clamp(K.kick / 0.5, 0, 1)); }); }
/* their eye over the column: a four-armed drone, its red lamp, keeping station ahead of us until our guns have answered */
function cpDrone(mine) {
  const g = new THREE.Group(), k = mat('cpdrn', { color: 0x1c1d1f, rough: 0.6 }), b = mat('cpdrb', { color: 0x44474a, rough: 0.5 }), rot = []; mk(g, sboxG(0.42, 0.18, 0.6), b, 0, 0, 0); mk(g, new THREE.SphereGeometry(0.12, 14, 10), k, 0, -0.14, -0.2); mk(g, new THREE.SphereGeometry(0.035, 8, 6), basicMat('cpdrl', 0xff2a18), 0, -0.02, 0.32);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const a = mk(g, new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), k, x * 0.36, 0.03, z * 0.36, 0, 0, Math.PI / 2); a.rotation.y = x * z > 0 ? -Math.PI / 4 : Math.PI / 4; mk(g, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), k, x * 0.62, 0.1, z * 0.62); const r = mk(g, boxGeo(0.62, 0.008, 0.05), k, x * 0.62, 0.17, z * 0.62); rot.push(r); }
  g.scale.setScalar(1.5); G.world.add(g); const p = cpAt(mine.s + 60, 9); g.position.set(p.x, 40, p.z); let on = true, t = 0, up = 0; const tok = G.token;
  G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt; if (!on) up += dt; const q = cpAt(mine.s + 24 + Math.sin(t * 0.4) * 4, 3 + Math.sin(t * 0.7) * 5), y = 11 + Math.sin(t * 1.3) * 0.7 + Math.max(0, 2.6 - t) * 9 + up * up * 9, x0 = g.position.x; g.position.x = damp(g.position.x, q.x, 1.8, dt); g.position.z = damp(g.position.z, q.z - mine.sp * 0.5, 2.4, dt); g.position.y = damp(g.position.y, y, 2, dt); g.rotation.z = damp(g.rotation.z, clamp(-(g.position.x - x0) / Math.max(dt, 1e-3) * 0.05, -0.4, 0.4), 4, dt); g.rotation.x = -0.12; for (const r of rot) r.rotation.y += dt * 60; if (AU.ctx && Math.floor(t * 12) !== Math.floor((t - dt) * 12)) { const s = spatial(g.position, 16); tone({ dur: 0.1, f: 410 + Math.sin(t * 5) * 25, type: 'sawtooth', gain: 0.05 * Math.max(0.1, s.g), pan: s.pan }); } if (up > 4) { G.world.remove(g); return true; } });
  return { g, off: () => { on = false; } };
}
/* smoke dischargers: a fan of six out in front to one side, each bursting into a white bank the column runs through */
function cpSmoke(c) {
  const v = c.v, sd = Math.sign(c.lat || 1), fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw); SFX.click(); for (let i = 0; i < 5; i++) { const a = (i - 1) * 0.24 * sd, dx = fx * Math.cos(a) - fz * Math.sin(a), dz = fz * Math.cos(a) + fx * Math.sin(a), p = v.pos.clone().add(v3(0, 2.2, 0)), u = v3(dx * rand(15, 20), 9, dz * rand(15, 20)), key = {}; u.x += Math.abs(c.lat) > 7 ? sd * 6 : 0; let t = 0;
    G.updaters.push((dt) => { t += dt; u.y -= 9.8 * dt; p.addScaledVector(u, dt); ribbon(key, p, { life: 1.2, s0: 0.08, s1: 0.4, a: 0.5, c: [0.8, 0.8, 0.8], seg: 1.5 }); if (p.y > G.groundAt(p.x, p.z) + 1.4 && t < 1.6) return; for (let k = 0; k < 7; k++) particle({ x: p.x + rand(-1, 1), y: p.y, z: p.z + rand(-1, 1), vx: rand(-3, 3) + sd * 2, vy: rand(0.2, 1.6), vz: rand(-3, 3), life: rand(4, 7), size: 1.4, size1: 6, alpha: 0.3, color: [0.74, 0.73, 0.71], drag: 1 }); return true; }); }
}
/* our own guns answering: a ripple of rockets from behind us, over our heads and down on the horizon ahead; the sky there lights up, the sound a while after */
function cpCounter(S, mine) {
  const n = 12; for (let i = 0; i < n; i++) S.later(i * 0.17, () => { const x0 = -60 + (i % 6) * 24, a = v3(x0, 95 + (i % 3) * 8, -mine.s + 330), b = v3(x0 * 2.4 + rand(-30, 30), 6, -mine.s - 720), key = {}; let u = 0; if (i % 3 === 0) gsRoar(a, v3(x0, 90, -mine.s - 200), 1.8, 1.3); G.updaters.push((dt) => { u += dt / 2.7; const k = Math.min(1, u), p = a.clone().lerp(b, k); p.y += Math.sin(Math.min(1, k * 1.15) * Math.PI) * 60; ribbon(key, p, { life: 4.5, s0: 0.5, s1: 3, a: 0.6, c: [0.78, 0.74, 0.7], seg: 9 }); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.08, size: 2.6, color: [1, 0.78, 0.45] }); if (k < 1) return; for (let q = 0; q < 5; q++) particle({ add: true, x: b.x + rand(-14, 14), y: rand(6, 40), z: b.z, vy: rand(4, 14), life: rand(0.5, 1.3), size: rand(16, 34), color: [1, rand(0.45, 0.7), 0.25] }); particle({ x: b.x, y: 20, z: b.z, vy: 9, life: 9, size: 18, size1: 60, alpha: 0.6, color: [0.2, 0.17, 0.15] }); S.later(1.5, () => SFX.explosion(v3(b.x * 0.3, 10, P.pos.z - 90), 1.6)); return true; }); });
  return S.wait(n * 0.17 + 3.6);
}
/* ================= the ride ================= */
async function cpRide(S) { cpSun();
  P.bounds = null; G.armorFree = true; const files = [-10.4, -4.8, 4.8, 10.4], grid = [];
  /* four files abreast on both carriageways, K2s and K808s, as far as the haze goes in front and behind */
  const s0 = 60, mine = cpCar(S, s0, -4.8, { type: 'k808', sp: 11 });
  for (let r = -2; r <= 5; r++) files.forEach((lat, f) => { if (r === 0 && f === 1) return; const off = [6, 0, 9, 3][f], c = cpCar(S, s0 + r * 19 + off, lat, { type: (r * 3 + f * 2 + 9) % 5 < 3 ? 'k2' : 'k808', sp: 11, armed: false }); c.r = r; c.f = f; grid.push(c); });
  G.cpMine = mine; G.cpGrid = grid; const at = (r, f) => grid.find((c) => c.r === r && c.f === f);
  P.ride = { obj: mine.v.m.root, off: CPO.slice() }; P.yaw = 0; P.pitch = -0.02; P.noFire = false; P.locked = false; S.give('k21mg'); if (P.weapons.includes('sam')) takeWeapon('sam');
  for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
  $('fade').style.opacity = 1; await S.black(['2032년 3월 20일', '경인고속도로 · 서울 방향'], 2.6); S.fade(0, 1.6); S.missionCard(4.6);
  S.obj('신월IC까지 돌파 — 길가의 매복을 제압하라'); G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
  for (let i = 0; i < 2; i++) S.later(2.5 + i * 0.9, () => airPass('cobra', [-28 + i * 56, 30 + i * 6, 170], [-30 + i * 60, 34 + i * 6, -900], { speed: 34 }));
  /* only the two tanks at the head of the column have a clear road in front of them: they alone use the gun, at what is dug in ahead */
  for (const [i, f] of [[0, 1], [1, 2]]) { const c = at(5, f); if (!c) continue; c.K = { v: c.v, kick: 0 }; cpGunKick(c.K); S.later(7.5 + i * 3.2, () => { if (c.dead) return; const q = cpAt(c.s + 118, i ? 25 : -25), a = v3(q.x, G.groundAt(q.x, q.z) + 1, q.z); cpFire(c.K, a); S.later(0.25, () => cpBurst(a, 0.8)); }); }
  S.later(1.2, async () => { await S.radio('박도현 중위', '한 달 전에 이 길로 쫓겨 나왔다. 오늘은 우리가 들어간다.', { dur: 3.4 }); await S.radio('윤하린 중사', '신월IC까지 7백. 거기 램프만 뚫으면 여의도까지 길이 열립니다.', { dur: 3.2 }); await S.wait(0.4); await S.banter([['리선우 병장', '좁습네다. 좀 붙어 앉으시라요.'], ['윤하린 중사', '통일해서 땅도 넓어졌는데 왜 나한테 붙어.'], ['리선우 병장', '헛소리 마시고 다리나 접으시라요.']]); });
  const amb = ambushRun(S, mine.v, [{ x: -14.6, z: -300, n: 5, w: 1.4 }, { x: 14.6, z: -235, n: 4, w: 1.4 }, { x: 8, z: -380, y: 7.8, n: 6, w: 10 }, { x: -14.6, z: -680, n: 6, w: 1.4 }, { x: 14.6, z: -600, n: 5, w: 1.4 }]);
  S.hint('K808 해치 기관총 · 매복조를 하나라도 쓰러뜨리면 뒤 차량이 나머지를 처리해요', 6);
  /* the shelling, told in order: their drone finds us; the word goes round and the column opens out under its own smoke; the rockets come, most of
     them wide, and three of ours are hit where we can see it; we slow down and pick our way past, the carrier behind takes the crews aboard;
     our own batteries answer over our heads and the rockets stop; the count is taken and the column closes up again */
  await S.until(() => mine.s > 300);
  { const D = cpDrone(mine); S.sayBg('한지운 하사', '머리 위에 드론! 놈들 드론입니다!', { dur: 1.8 }); await S.wait(2.0); SFX.radio();
    await S.radio('박도현 중위', '들켰다, 곧 포 떨어진다! 전 차량 간격 벌리고 연막!', { dur: 2.6 }); S.obj('포격이 온다 — 대열을 따라 달려라'); CP.v = 8.5;
    for (const c of grid) { c.want = clamp(8.5 + c.r * 0.55, 6.5, 11.5); S.later(rand(0.1, 1.3), () => { if (!c.dead) cpSmoke(c); }); } S.later(0.6, () => cpSmoke(mine));
    await S.wait(1.7); { const q = cpAt(mine.s + 74, -31); cpRocket(S, q.x, q.z, 1.25, null, { k: 0.9 }); } S.later(0.4, () => S.radio('윤하린 중사', '방사포! 떨어집니다!', { dur: 1.5 })); await S.wait(1.9);
    const hit = (r, f, t, lat1, spin, fn) => { const c = at(r, f); if (!c) return; S.later(Math.max(0, t - 1.25), () => { const q = cpAt(c.s + c.sp * 1.25, c.lat); cpRocket(S, q.x, q.z, 1.25, () => { cpKill(S, c, lat1, spin); if (fn) fn(c); }, { k: 1.05 }); }); return c; };
    hit(3, 1, 1.4, -2.9, 0.4); const lost = hit(1, 0, 3.4, -14.3, -0.42); hit(3, 3, 5.0, 14.3, 0.42); const car = [at(0, 0), at(-1, 0), at(-2, 0)].find((c) => c && !c.dead && c.v.m.ramp); if (lost) lost.pick = car; /* the tank ahead of us, the one beside us, one across the median */
    for (const [t, ds, l] of [[2.2, 46, 27], [2.9, 88, -30], [4.1, 60, -26], [4.6, 105, 24], [5.9, 38, 30], [6.6, 82, -28]]) S.later(t, () => { const q = cpAt(mine.s + ds, l); cpRocket(S, q.x, q.z, 1.25, null, { k: 0.75 }); });
    S.later(1.7, () => { CP.v = 6; for (const c of grid) if (!c.dead) c.want = clamp(6 + c.r * 0.35, 4.5, 8.5); S.sayBg('박도현 중위', '앞 전차 맞았다! 멈추지 마, 옆으로 돌아서 빠져나가!', { dur: 2.4 }); });
    /* the carrier that was behind the one beside us pulls up by it and takes its crew */
    S.later(5.4, () => { S.radio('윤하린 중사', '세 대 피격! 승무원들 나옵니다, 뒤차가 태웁니다!', { dur: 2.8 }); if (!car || !lost) return; car.stay = true; const pull = S.every(0.05, () => { car.want = clamp(Math.sqrt(2 * 3 * Math.max(0, lost.s - 15 - car.s)), 0, 8); return car.out; }); void pull; S.until(() => car.sp < 0.05 && lost.crew && lost.crew.length > 2).then(async () => { for (const a of lost.crew) giEmbark(S, a, car.v); const t0 = G.time; await S.until(() => lost.crew.every((a) => !a.alive || !G.actors.includes(a)) || G.time - t0 > 20); for (const a of lost.crew) if (G.actors.includes(a)) a.remove(); await S.wait(1); car.out = true; car.stay = false; car.want = null; }); });
    await S.wait(9.0); SFX.radio(); S.radio('윤하린 중사', '대포병 레이더에 잡혔습니다. 아군 포대, 놈들 방사포에 사격합니다!', { dur: 3.2 }); await S.wait(1.6);
    await cpCounter(S, mine); D.off(); S.sayBg('한지운 하사', '꺼졌다! 방사포 꺼졌습니다!', { dur: 1.6 }); await S.wait(1.9);
    CP.v = 11; for (const c of grid) if (!c.dead && !c.stay) c.want = null; S.obj('신월IC까지 돌파 — 길가의 매복을 제압하라'); S.radio('윤하린 중사', '전차 둘, 장갑차 하나 잃었습니다. 승무원은 뒤차가 태웠습니다.', { dur: 2.8 }); S.later(3, () => S.radio('박도현 중위', '좋다. 다시 붙어라. 신월IC까지 안 선다.', { dur: 2.2 })); S.later(6, () => { for (const c of grid) c.want = c.dead ? c.want : null; }); }
  await S.until(() => mine.s > 600); S.radio('한지운 하사', '저 앞이 신월IC! 램프 위에 전차 하나 있습니다! 밑으로 지나가면 위에서 다 맞습니다!', { dur: 3.2 });
  /* the head of the column bunches up short of the interchange; ours pulls over to the left, by the foot of the ramp */
  await S.until(() => mine.s > 668); for (const c of grid) if (!c.dead) c.want = c.s < mine.s - 6 || c.s > mine.s + 60 ? 6 : 7; mine.file = -12.2;
  const stopAt = 838; await S.until(() => { const left = stopAt - mine.s; mine.want = clamp(Math.sqrt(Math.max(0, 2 * 2.2 * left)), 0, 11); for (const c of grid) if (!c.dead && !c.off && !c.stay) { /* they close up nose to tail in their files, each behind the one before it */ if (c.ahead === undefined) c.ahead = c.s > mine.s; const n = grid.filter((q) => !q.dead && !q.off && q.file === c.file && q.s > c.s && (q.s > mine.s) === (c.s > mine.s)).length, lim = (c.ahead ? 892 : 816) - n * 13.5 - c.s; c.want = lim < 0 ? 0 : clamp(Math.sqrt(2 * 2.4 * lim), 0, 11); } return left < 0.5 || mine.sp < 0.05 && left < 3; });
  cpStop(mine); S.stop(amb); S.stop(regen); G.hitMul = 1;
  await S.radio('박도현 중위', '대열은 여기서 대기! 우린 내려서 램프부터 뺏는다. K2 뒤에 붙어!', { dur: 2.8 }); S.take('k21mg'); await giDismount(S, mine.v);
  for (const a of aliveEnemies()) if (a.tag && a.tag.startsWith('amb')) a.remove();
}

/* ================= the ramp ================= */
const cpRampY = (x, z) => (x < 0 && Math.abs(Math.abs(x) - giRampX(z)) < 6 && z < GI.ramp + 46 && z > GI.nb + 6 ? Math.max(giRampH(z), G.groundAt(x, z)) : G.groundAt(x, z));
/* the last three spans, built with the world: deck, road, girders, parapets; each its own piece, hung from its near end */
function cpSpans() {
  const road = MT.roadDiv(false), deck = MT.concreteD(), con = MT.concrete(), L = []; G.cpSp = { L, cols: [], down: false };
  for (let i = 0; i < 3; i++) { const z0 = CPR.z[i], z1 = CPR.z[i + 1], y0 = giRampH(z0), y1 = giRampH(z1), len = Math.hypot(z0 - z1, y1 - y0), a = Math.atan2(y1 - y0, z0 - z1), g = new THREE.Group(); g.position.set(CPR.x, y0, z0); g.rotation.x = a; G.world.add(g);
    const b = (w, h, d, m, x, y, z, t = 4) => { const q = new THREE.Mesh(boxGeo(w, h, d, t), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    b(CPR.w + 0.6, 0.45, len - 0.06, deck, 0, -0.24, -len / 2); const top = new THREE.Mesh(new THREE.PlaneGeometry(8, len - 0.06), road); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.02, -len / 2); top.receiveShadow = true; g.add(top); { const uv = top.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * len / 20); }
    for (const x of [-3, 0, 3]) b(0.55, 0.8, len - 0.1, con, x, -0.86, -len / 2); for (const s of [-1, 1]) { b(0.3, 0.85, len - 0.1, con, s * (CPR.w / 2 + 0.05), 0.42, -len / 2, 2); b(0.08, 0.1, len - 0.1, MT.metal(), s * (CPR.w / 2 + 0.05), 0.92, -len / 2); }
    L.push({ g, z0, z1, y0, y1, len, a });
    for (let z = z0; z > z1 + 0.1; z -= 2) { const y = giRampH(z - 1); G.cpSp.cols.push(addCollider(CPR.x - 4.6, y - 0.5, z - 2, CPR.x + 4.6, y, z)); for (const s of [-1, 1]) G.cpSp.cols.push(addCollider(CPR.x + s * 4.45 - 0.2, y - 0.4, z - 2, CPR.x + s * 4.45 + 0.2, y + 0.95, z)); } }
  G.cpSp.piers = [1, 2, 3].map((i) => { const z = CPR.z[i], y = giRampH(z) - 1.3, gy = G.groundAt(CPR.x, z) - 0.4, g = new THREE.Group(); g.position.set(CPR.x, gy, z); G.world.add(g); for (const [w, h, d, yy] of [[2, y - gy, 1.4, (y - gy) / 2], [7.4, 0.7, 1.7, y - gy]]) { const q = new THREE.Mesh(boxGeo(w, h, d, 2), con); q.position.y = yy; q.castShadow = q.receiveShadow = true; g.add(q); } return g; });
  addBox(CPR.x, G.groundAt(CPR.x, -1060) - 0.5, CPR.z[0] - 0.4, 9.6, giRampH(CPR.z[0]) - G.groundAt(CPR.x, -1060) + 0.3, 0.9, con, { tile: 3 }); /* the abutment */
  /* what holds the ramp: barriers and sandbags in echelon, so a K2 can take the middle */
  for (const [z, d] of [[-912, 3.35], [-934, -3.35], [-966, 3.35], [-984, -3.35], [-1022, 3.35], [-1032, -3.35]]) { const x = -giRampX(z) + d, y = cpRampY(x, z); addBox(x, y - 0.1, z, 1.6, 1.05, 0.6, con, { tile: 2 }); }
}
function cpRampMen() {
  if (G.cpRM && G.cpRM.tok === G.token) return G.cpRM; const men = [], put = (x, z, y, o = {}) => { const a = enemy(x, z, Object.assign({ tag: 'ramp', hold: true, view: 170, y, yaw: Math.PI, crouch: true }, o)); men.push(a); return a; };
  for (const [z, d, k] of [[-913.4, 3.3, 0], [-935.4, -3.0, 1], [-935.7, -3.8, 0], [-967.4, 3.0, 0], [-967.7, 3.8, 1], [-985.4, -3.3, 0], [-1023.4, 3.0, 0], [-1023.7, 3.8, 0], [-1033.4, -3.3, 1]]) put(-giRampX(z) + d, z, undefined, { kind: k ? 'heavy' : 'rifle' });
  for (const x of [-52, -49.6, -37.6, -35, -31, -26, -20, -13, -6, 3, 11]) put(x, GI.nb + 4.6, 7.8, { kind: x === -49.6 || x === -31 || x === -13 ? 'heavy' : 'rifle', acc: 0.7 });
  const z = -1003, x = -giRampX(z), t = new Vehicle('tank', x, z, { yaw: Math.PI, speed: 0, armed: false, invuln: true, hp: 4000 }); t.unoverlap = t.unwall = () => {}; t.o.yFn = cpRampY;
  return (G.cpRM = { tok: G.token, men, t90: t });
}
/* the K2 whose back we follow: driven along the ramp's middle by hand, nose and tail on the slope */
function cpLead(S, z0) {
  const v = new Vehicle('tank', -giRampX(z0), z0, { team: 'ally', armed: false, invuln: true, speed: 0, yieldPeople: false, sway: false }); v.unoverlap = v.unwall = () => {}; v.o.yFn = cpRampY; v.pose = true; const K = { v, z: z0, sp: 0, want: 0, lat: 0, kick: 0, tto: 0, ty: 0, fix: false, p: 0 }; v.m.root.rotation.order = 'YXZ';
  G.updaters.push((dt) => { if (!v.m.root.parent) return true; const m = v.m, r = m.root; { const d = K.tto - K.ty; K.ty += clamp(d, -0.7 * dt, 0.7 * dt); m.turret.rotation.y = K.ty; K.kick = Math.max(0, K.kick - dt); if (m.tube) m.tube.position.z = 0.42 * smooth(clamp(K.kick / 0.5, 0, 1)); } if (K.fix) return;
    K.sp += clamp(K.want - K.sp, -3 * dt, 1.3 * dt); K.z -= K.sp * dt; const x = -giRampX(K.z), yaw = Math.atan2(giRampX(K.z - 2) - giRampX(K.z + 2), 4), f = cpRampY(-giRampX(K.z - 2.6), K.z - 2.6), b = cpRampY(-giRampX(K.z + 2.6), K.z + 2.6); v.pos.set(x, (f + b) / 2, K.z); v.yaw = yaw; v.cs = K.sp;
    K.p = damp(K.p, Math.atan2(f - b, 5.2) + clamp((K.want - K.sp) * 0.02, -0.04, 0.04) + (K.kick > 0.3 ? 0.03 : 0), 6, dt); r.position.copy(v.pos); r.position.y += Math.sin(G.time * 29) * 0.012 * Math.min(1, K.sp); r.rotation.set(K.p, yaw, Math.sin(G.time * 17) * 0.002); v.syncCol();
    if (K.sp > 0.6 && Math.random() < 0.3) FX.dust(v.pos.clone().add(v3(rand(-1.6, 1.6), 0.2, 3.6)), 2, [0.5, 0.48, 0.44], 0.7); });
  return K;
}
/* a tank's gun: flash, smoke, recoil */
function cpFire(K, at) { const v = K.v, m = v.m; m.root.updateMatrixWorld(true); const z = m.muzzle.getWorldPosition(v3()), d = v3().subVectors(at, z).normalize(); K.kick = 0.5; FX.muzzle(z, d, 5); flashLight(z, 0xffb060, 70, 50, 0.16); SFX.shot('cannon', z); tracer(z, at, [1, 0.7, 0.35], 520); G.shake = Math.max(G.shake, clamp(1.1 - P.pos.distanceTo(z) * 0.03, 0.15, 1)); for (let i = 0; i < 20; i++) particle({ x: z.x, y: z.y, z: z.z, vx: d.x * rand(2, 9) + rand(-3, 3), vy: rand(0, 2), vz: d.z * rand(2, 9) + rand(-3, 3), life: rand(0.8, 2), size: 0.9, size1: 3.6, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 2.4 }); }
async function cpRamp(S) { cpSun();
  const RM = cpRampMen(), T9 = RM.t90, A = S.sq; P.bounds = [-62, -1072, -9, -824]; if (P.weapons.includes('k21mg')) S.take('k21mg');
  squad(S, [{ key: 'park', name: '박도현 중위', x: P.pos.x - 1.6, z: P.pos.z - 2.6 }, { key: 'yoon', name: '윤하린 중사', x: P.pos.x - 2.8, z: P.pos.z + 0.4 }, { key: 'lee', name: '리선우 병장', x: P.pos.x - 0.6, z: P.pos.z + 2.4 }, { key: 'han', name: '한지운 하사', x: P.pos.x + 1.2, z: P.pos.z - 1.2 }]);
  if (!CP.cars.length) { G.cpGrid = [[-4.8, 872, 'k2'], [4.8, 866, 'k808'], [10.4, 876, 'k2'], [-4.8, 848, 'k808'], [4.8, 842, 'k2'], [10.4, 850, 'k808']].map(([l, s, t]) => cpCar(S, s, l, { type: t })); for (const c of G.cpGrid) cpStop(c, true); G.cpMine = cpCar(S, 838, -12.2, { type: 'k808' }); cpStop(G.cpMine, true); }
  const K = cpLead(S, -874); G.cpK = K; K.want = 0; const yo = (z, side, back) => { const q = z + back; return [-giRampX(q) + side, q]; };
  S.sayBg('박도현 중위', '저 K2 궤도 자국만 밟아라! 옆으로 나가면 죽는다!', { dur: 3 }); S.obj('K2 뒤에 붙어 램프로 올라가라');
  /* the four of them behind the hull with us: two files, each keeping his own distance from it */
  const slot = { park: [-1.0, 6.0], yoon: [1.0, 7.0], lee: [-0.9, 8.8], han: [1.1, 9.8] }, seat = {};
  for (const k in slot) { const a = A[k]; a.follow = a.goal = a.route = null; a.hold = true; const [sd, bk] = slot[k]; let g = 0; seat[k] = S.every(0.25, () => { if (!a.alive || K.brk) return true; const [x, z] = yo(K.z, sd, bk + Math.sin(G.time * 0.4 + g) * 0.4); const d = Math.hypot(x - a.pos.x, z - a.pos.z); a.speed = d > 5 ? 5.6 : d > 1.2 ? 3.2 : 2.4; a.goTo = d > 0.5 ? v3(x, 0, z) : null; a.wantCrouch = d < 2.2; g += 0.01; }); }
  const mk = S.every(0.1, () => { if (K.brk) return true; const [x, z] = yo(K.z, 0.1, 6.6); G.objPos = v3(x, cpRampY(x, z) + 1, z); });
  /* their fire on the hull: it rings off the armour in front of us, and cracks past on both sides */
  const ring = S.every(0.07, () => { if (K.brk || !aliveEnemies('ramp').length) return; if (Math.random() < 0.5) return; const g = pick(aliveEnemies('ramp')), sd = Math.random() < 0.6 ? 0 : pick([-1, 1]), a = g.eye(v3()), b = sd ? v3(K.v.pos.x + sd * rand(2.1, 3.4), K.v.pos.y + rand(0.4, 2), K.z + 9) : v3(K.v.pos.x + rand(-1.6, 1.6), K.v.pos.y + rand(0.7, 2.2), K.z - 3.4); if (a.distanceTo(b) > 190) return; tracer(a, b, [0.6, 1, 0.5], 420); if (!sd) { for (let i = 0; i < 5; i++) particle({ add: true, x: b.x, y: b.y, z: b.z, vx: rand(-4, 4), vy: rand(1, 6), vz: rand(-5, -1), life: rand(0.1, 0.3), size: 0.07, color: [1, 0.8, 0.45], grav: 9 }); if (Math.random() < 0.4) SFX.metal(b); } });
  /* step out from behind it and they are on us */
  let warn = 0; const lone = S.every(0.5, () => { if (K.brk || !P.alive) return K.brk; const dz = P.pos.z - K.z; if (dz < 1 && aliveEnemies('ramp').length > 2) { damagePlayer(15, v3(P.pos.x, P.pos.y + 1, P.pos.z - 20), false); if (G.time - warn > 6) { warn = G.time; S.sayBg('박도현 중위', '서한준! 전차 뒤로 붙어!', { dur: 1.6 }); } } });
  await S.until(() => P.pos.distanceTo(K.v.pos) < 15 || G.time > 1e9); await S.wait(0.8); K.want = 3.1;
  S.later(4, () => S.sayBg('윤하린 중사', '난간 위 기관총 셋! 전차가 막아 줍니다, 떨어지지 마십시오!', { dur: 3 }));
  S.every(0.2, () => { if (K.brk) return true; if (!K.stop) K.want = P.pos.z - K.z > 19 ? 0 : 3.1; }); /* it waits for us, a little */
  /* the duel on the slope */
  await S.until(() => K.z < -946); K.stop = true; K.want = 0; const tw = T9.m.turret; S.sayBg('한지운 하사', '적 전차! 정면!', { dur: 1.4 }); if (tw) S.tween(0.9, (k) => { tw.rotation.y = lerp(0.6, 0, k); }); await S.wait(1.1);
  { T9.m.root.updateMatrixWorld(true); const mz = T9.m.muzzle ? T9.m.muzzle.getWorldPosition(v3()) : T9.pos.clone().add(v3(0, 2, 5)), at = K.v.m.root.localToWorld(v3(1.1, 2.0, -2.0)); FX.muzzle(mz, v3(0, 0, 1), 5); SFX.shot('cannon', mz); tracer(mz, at, [1, 0.6, 0.3], 520); await S.wait(0.12); explode(at, { noPlayer: true, noAlly: true, size: 1.6, dmg: 0, vdmg: 0 }); SFX.metal(at); G.shake = Math.max(G.shake, 1.2); K.kick = 0.4; K.p += 0.05; SFX.ring && SFX.ring(2);
    for (let i = 0; i < 40; i++) particle({ add: true, x: at.x, y: at.y, z: at.z, vx: rand(-9, 9), vy: rand(2, 14), vz: rand(-3, 9), life: rand(0.3, 0.9), size: 0.12, color: [1, 0.75, 0.35], grav: 12 }); }
  await S.wait(0.5); S.sayBg('리선우 병장', '튕겼습네다! 우리 전차가 튕겨냈습네다!', { dur: 2 }); await S.wait(1.0); { const at = T9.pos.clone().add(v3(0, 1.8, 2.6)); cpFire(K, at); await S.wait(0.1); T9.invuln = false; T9.die(); explode(at, { noPlayer: true, noAlly: true, size: 4.4, dmg: 0, vdmg: 0 }); SFX.explosion(at, 3); flashLight(at, 0xffa040, 150, 90, 0.4); G.shake = Math.max(G.shake, 0.9); }
  for (const a of RM.men) if (a.alive && a.pos.z > -1012 && a.pos.z < -990) a.hurt(999, null);
  await S.wait(1.4); K.stop = false; S.sayBg('박도현 중위', '계속! 멈추지 마!', { dur: 1.4 });
  /* the wreck is in the way for as long as it takes to push it off the side: down the bank it goes */
  await S.until(() => K.z < -994.5); { const x0 = T9.pos.x, z0 = T9.pos.z, r = T9.m.root; r.rotation.order = 'YXZ'; if (T9.col) { removeCollider(T9.col); T9.col = null; } K.stop = true; K.want = 1.7; SFX.metal(T9.pos); let t = 0, down = false; G.updaters.push((dt) => { t += dt; const k = smooth(clamp(t / 4.4, 0, 1)), x = x0 - 9.8 * k * k, z = z0 - 5.4 * smooth(clamp(t / 3, 0, 1)); T9.pos.set(x, Math.max(G.groundAt(x, z), lerp(cpRampY(x0, z0), G.groundAt(x, z), smooth(clamp((k - 0.35) / 0.5, 0, 1)))), z); r.position.copy(T9.pos); r.rotation.set(0.05 * k, Math.PI + 0.75 * k, -0.5 * Math.sin(Math.PI * clamp((k - 0.3) / 0.7, 0, 1)) - 0.12 * k); if (Math.random() < 0.5) { const p = T9.pos; particle({ add: true, x: p.x + rand(-1, 2), y: p.y + rand(0.2, 1), z: p.z + 3, vx: rand(-2, 2), vy: rand(1, 5), vz: rand(0, 3), life: 0.3, size: 0.1, color: [1, 0.7, 0.3], grav: 9 }); } if (Math.random() < 0.08) SFX.metal(T9.pos); G.shake = Math.max(G.shake, 0.12); if (k > 0.8 && !down) { down = true; SFX.explosion(T9.pos, 0.8); FX.dust(T9.pos, 12, [0.5, 0.46, 0.4], 1.6); } return k >= 1; }); }
  await S.wait(4.2); K.stop = false;
  /* up on to the bridge part of it, and the charges under the far end go */
  P.bounds[1] = -1060.5; await S.until(() => K.z < -1071.5); K.stop = true; K.want = 0; S.sayBg('윤하린 중사', '소대장님, 난간 놈들이… 빠집니다. 왜 빠집니까?', { dur: 2.6 }); for (const a of RM.men) if (a.alive && a.pos.z < -1090) { a.noShoot = true; const x = a.pos.x < -44 ? -58 : a.pos.x + 26; S.route(a, [[x, a.pos.z, { run: true }]]).then(() => { if (a.alive && hiddenFromView(a.pos)) a.remove(); }); }
  const t0 = G.time; S.obj('K2 뒤에 붙어 램프로 올라가라'); await S.until(() => (P.pos.z < -1048 && Math.abs(P.pos.x - CPR.x) < 4.3 && G.time - t0 > 1.7) || G.time - t0 > 14);
  if (P.pos.z > -1048) { const [x, z] = [-44, -1053]; P.locked = true; const a = P.pos.clone(); await S.tween(0.6, (k) => { P.pos.x = lerp(a.x, x, k); P.pos.z = lerp(a.z, z, k); }); }
  S.sayBg('박도현 중위', '…폭약이다. 내려가! 다 내려가!', { dur: 1.6 }); await S.wait(0.55);
  await cpBreak(S, K); for (const k in seat) S.stop(seat[k]); S.stop(mk); S.stop(ring); S.stop(lone); for (const a of aliveEnemies('ramp')) a.remove();
}
/* it goes from under us: the piers at the far end first, the spans dropping one after another towards us, the K2 going down with its own */
async function cpBreak(S, K) {
  const tok = G.token, Q = G.cpSp, [a, b, c] = Q.L, A = S.sq, gy = G.groundAt(CPR.x, -1070), V = K.v, r = V.m.root; K.brk = true; K.fix = true; G.objPos = null; P.bounds = null;
  const boom = (z, y, k) => { const p = v3(CPR.x + rand(-2, 2), y, z); explode(p, { noPlayer: true, noAlly: true, size: 3.6 * k, dmg: 0, vdmg: 0 }); SFX.explosion(p, 3 * k); flashLight(p, 0xffb060, 170, 100, 0.35); G.shake = Math.max(G.shake, 1.3 * k); for (let i = 0; i < 26; i++) particle({ x: p.x + rand(-4, 4), y: p.y, z: p.z, vx: rand(-9, 9), vy: rand(-2, 13), vz: rand(-7, 7), life: rand(1.4, 3), size: rand(0.2, 0.7), color: [0.42, 0.4, 0.37], grav: 11 }); for (let i = 0; i < 16; i++) particle({ x: p.x + rand(-5, 5), y: p.y + rand(-2, 1), z: p.z + rand(-3, 3), vx: rand(-3, 3), vy: rand(0, 4), vz: rand(-3, 3), life: rand(3, 6), size: 2.4, size1: 8, alpha: 0.5, color: [0.56, 0.53, 0.48], drag: 1 }); };
  boom(CPR.z[3], 4, 1); S.later(0.35, () => boom(CPR.z[2], 4, 1.1)); S.later(1.25, () => boom(CPR.z[1], 3, 1));
  for (const q of Q.cols) removeCollider(q); Q.cols = []; Q.down = true;
  const E = new THREE.Group(); G.world.add(E); /* our own seat on the slab */
  G.shakeK = 0.85; S.later(4, () => { G.shakeK = 0.38; }); const p0 = P.pos.clone(), off0 = clamp(a.z0 - p0.z, 1, 14), sideX = clamp(p0.x - CPR.x, -3.4, 3.4); P.vel.set(0, 0, 0); P.locked = true; P.noFire = true; E.position.copy(p0); P.ride = { obj: E, off: [0, 0, 0] };
  /* where each span ends up: [near end y, turn, drop time from, to] */
  const end = { a: [a.y0, -Math.asin(clamp((a.y0 - gy - 0.75) / a.len, 0, 0.9)), 1.3, 2.35], b: [gy + 0.55, -0.02, 0.45, 1.75], c: [gy + 0.6, 0.12, 0.1, 1.15] }, hinge = -0.5;
  const kz0 = K.z, kp0 = K.p, sl = { u: off0, v: 0 }, men = []; let t = 0, done = false, hitK = false;
  for (const [k, u0, x, dl] of [['park', off0 + 1.6, 2.6, 0.05], ['yoon', off0 - 1.2, -2.8, 0.12], ['lee', off0 - 2.4, 1.6, 0.2], ['han', off0 - 3.2, -1.2, 0.3]]) { const m = A[k]; m.follow = m.goal = m.route = m.goTo = null; m.hold = true; men.push({ m, u: clamp(u0, 0.4, 14), v: 0, x, dl, st: 0, up: 0, eu: { park: 3.0, yoon: 0.2, lee: -1.6, han: -2.6 }[k], ph: rand(0, 6), x0: m.pos.x - CPR.x, z0: m.pos.z, bl: 0 }); }
  const slab = (u, x) => { const p = a.g.localToWorld(v3(x, 0.04, -Math.min(u, a.len))); if (u > a.len) { p.z -= u - a.len; p.y = Math.max(p.y, gy + 0.6); } return p; }, endU = a.len + 0.6;
  const grav = (q, dt) => { const s = -a.g.rotation.x; q.v += (Math.max(0, Math.sin(s) * 9.8 - Math.cos(s) * 1.9) - q.v * 0.25) * dt; q.u += q.v * dt; };
  G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt;
    { const [y, an, t0, t1] = end.c, k = clamp((t - t0) / (t1 - t0), 0, 1), e = k * k; c.g.position.y = lerp(c.y0, y, e); c.g.rotation.x = lerp(c.a, an, e) - Math.sin(k * Math.PI) * 0.25; if (k > 0) cpPierGo(Q, 2); }
    { const [y, an, t0, t1] = end.b, k = clamp((t - t0) / (t1 - t0), 0, 1), e = k * k, e2 = clamp((t - 1.25) / 0.7, 0, 1) ** 2; b.g.position.y = lerp(b.y0, y, e2); b.g.rotation.x = lerp(b.a, hinge, Math.min(1, e * 1.0)) * (1 - e2) + an * e2; if (k > 0) cpPierGo(Q, 1); if (t > 1.22) cpPierGo(Q, 0); }
    { const [y, an, t0, t1] = end.a, k = clamp((t - t0) / (t1 - t0), 0, 1), e = k * k; void y; a.g.rotation.x = lerp(a.a, an, e) + (k >= 1 ? Math.sin((t - t1) * 18) * 0.012 * Math.exp(-(t - t1) * 4) : 0); if (k >= 1 && !Q.thud) { Q.thud = true; G.shake = Math.max(G.shake, 1.3); SFX.explosion(slab(15, 0), 1.6); SFX.impact(slab(12, 0)); FX.dust(slab(15, 0), 16, [0.56, 0.53, 0.48], 2.2); } }
    for (const q of [a, b, c]) q.g.updateMatrixWorld(true);
    /* the K2: on its span, sliding down it nose first, into the rubble at the bottom */
    { const s = clamp((t - 0.5) / 1.35, 0, 1), u = clamp(b.z0 - kz0, 0, 16) + 7.5 * s * s, p = b.g.localToWorld(v3(0, 0.03, -u)), f = b.g.rotation.x; V.pos.set(CPR.x + s * 0.7, Math.max(p.y, gy + 0.3), p.z); r.position.copy(V.pos); r.rotation.set(lerp(kp0, f, clamp(t * 1.6, 0, 1)) + (s >= 1 ? -0.1 : 0), -0.12 * s, 0.13 * s); if (s > 0.1 && s < 1) for (let i = 0; i < 3; i++) particle({ add: true, x: V.pos.x + rand(-1.7, 1.7), y: V.pos.y + 0.2, z: V.pos.z + rand(-2, 3), vx: rand(-3, 3), vy: rand(1, 6), vz: rand(-2, 5), life: 0.4, size: 0.1, color: [1, 0.7, 0.3], grav: 9 }); if (s >= 1 && !hitK) { hitK = true; G.shake = 1.4; SFX.explosion(V.pos, 1.8); SFX.metal(V.pos); FX.dust(V.pos, 22, [0.55, 0.52, 0.47], 2.6); V.syncCol(); } }
    /* us: standing as it goes, then down on the slab and sliding */
    { if (t > 1.45) grav(sl, dt); const w = slab(Math.min(sl.u, endU), sideX), g2 = G.groundAt(w.x, w.z) + 0.1; if (sl.u >= endU && !done) { done = true; sl.t = t; } E.position.set(w.x, Math.max(w.y, g2), w.z); }
    /* them */
    for (const q of men) { const m = q.m, R = m.m.root; if (q.free) continue; const eu = endU + q.eu; if (t > 1.4 + q.dl && q.u < eu) grav(q, dt); const w = slab(Math.min(q.u, eu), q.x), k = clamp(t / 0.5, 0, 1); if (t < 1.35 + q.dl) { m.pos.set(lerp(CPR.x + q.x0, w.x, smooth(k)), 0, lerp(q.z0, w.z, smooth(k))); m.pos.y = q.z0 > a.z0 && k < 0.9 ? Math.max(G.groundAt(m.pos.x, m.pos.z), 0) : slab(Math.min(q.u, eu), q.x).y; } else m.pos.set(w.x, Math.max(w.y, G.groundAt(w.x, w.z) + 0.05), w.z); m.lastPos.copy(m.pos); }
    return Q.out; });
  for (const q of men) q.m.puppet = (x, dt) => { const R = x.m.root, d = smooth(clamp((t - 1.3 - q.dl) / 0.4, 0, 1)) * (1 - smooth(q.up)), s = -a.g.rotation.x; R.rotation.order = 'YXZ'; R.position.copy(x.pos); x.yaw = 0; if (q.u >= endU + q.eu - 0.01) { q.st += dt; if (q.st > 0.9 + q.dl) q.up = Math.min(1, q.up + dt / 0.9); }
    poseSoldier(x.m, { moving: false, speed: 0, crouch: 0.4 + d * 0.4, aim: 0, walk: 0, pitch: 0 }, dt); R.rotation.set((s + 1.0) * d * 0.9, 0, Math.sin(t * 6 + q.ph) * 0.06 * d); if (d > 0.05) { x.m.legL.rotation.x += 0.9 * d; x.m.legR.rotation.x += 0.6 * d; x.m.armL.rotation.set(-0.9 * d, 0, 0.9 * d); x.m.armR.rotation.set(-0.6 * d, 0, -0.8 * d); } if (q.up >= 1) { q.free = true; x.puppet = null; R.rotation.set(0, x.yaw, 0); } };
  handsSet('floor'); HANDS.strain = 1; const y0 = P.yaw, pt0 = P.pitch; S.tween(1.1, (k) => { P.yaw = y0 + angDiff(y0, 0) * k; P.pitch = lerp(pt0, -0.16, k); }); P.crouchOn = true;
  await S.until(() => t > 1.4); S.tween(0.35, (k) => { P.prone = k * 0.85; }); SFX.impact(P.pos); G.shake = Math.max(G.shake, 0.8); const rl = S.every(0.05, () => { P.roll = (P.roll || 0) + Math.sin(t * 7) * 0.02; HANDS.k = 0.2 + 0.2 * Math.sin(t * 9); if (Math.random() < 0.4) noiseBurst({ dur: 0.12, f: 900, f2: 500, type: 'bandpass', q: 1.5, gain: 0.25 }); });
  await S.until(() => done || t > 6); S.stop(rl); G.shake = Math.max(G.shake, 1.0); SFX.impact(P.pos); SFX.hurt && SFX.hurt(20, false, null); scrFx(7, 0.45, 0.35, 0.05); S.fade(0.55, 0.1); SFX.ring && SFX.ring(4);
  await S.wait(0.9); S.fade(0, 1.2); scrFx(2, 0.8, 0.8, 1.0); G.updaters.push(() => { if (t < 4.5) return; Q.out = true; return true; });
  /* 윤하린's hand: she is up first, and she comes back for us */
  const Y = A.yoon, me = P.pos.clone(), y1 = Math.max(G.groundAt(me.x - 1.0, me.z - 1.6), gy); await S.until(() => men.every((q) => q.free) || t > 7); for (const q of men) { q.free = true; q.m.puppet = null; } Y.follow = null; const f0 = Y.pos.clone(), yf = v3(me.x + 0.5, 0, me.z - 1.15); yf.y = Math.max(G.groundAt(yf.x, yf.z), me.y - 0.04); let yt = 0, pull = 0;
  Y.puppet = (x, dt) => { yt += dt; const k = smooth(clamp(yt / 0.9, 0, 1)); x.pos.lerpVectors(f0, yf, k); x.lastPos.copy(x.pos); x.yaw = Math.atan2(-(me.x - x.pos.x), -(me.z - x.pos.z)); x.m.root.position.copy(x.pos); x.m.root.rotation.set(0, x.yaw, 0); poseSoldier(x.m, { moving: k < 1, speed: 2.6, crouch: 0.75 - pull * 0.5, aim: 0, walk: yt * 9, pitch: 0 }, dt); if (k > 0.6) { x.m.root.updateMatrixWorld(true); const g = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), h = P.eyePos.clone().addScaledVector(g, 0.55); h.y -= 0.12; armIK(x.m.armR, x.m.elR, x.m.torso.worldToLocal(h), 1); x.m.torso.rotation.x -= 0.25 * (1 - pull); } };
  { const yw = Math.atan2(-(yf.x - me.x), -(yf.z - me.z)), a0 = P.yaw, b0 = P.pitch; await S.tween(0.9, (k) => { P.yaw = a0 + angDiff(a0, yw) * k; P.pitch = lerp(b0, 0.28, k); }); }
  handsSet('reach'); S.tween(0.5, (k) => { HANDS.k = k; }); S.sayBg('윤하린 중사', '일어나십시오. 여기서 누울 겁니까?', { dur: 2 }); await S.wait(0.7); SFX.click(); G.shake = Math.max(G.shake, 0.1);
  { const yy = G.groundAt(me.x, me.z); E.position.y = Math.max(E.position.y, yy); await S.tween(0.95, (k) => { pull = k; P.prone = 0.85 * (1 - k); P.crouchOn = k < 0.6; P.pitch = lerp(0.28, 0.02, k); HANDS.k = 1; }); }
  handsSet(null); scrFx(0, 1, 1, 0.8); P.prone = 0; P.crouchOn = false; const px = P.pos.x, pz = P.pos.z; P.ride = null; setPlayer(px, pz, P.yaw); G.world.remove(E); P.locked = false; P.noFire = false; Y.puppet = null; Y.m.root.rotation.set(0, Y.yaw, 0);
  /* a floor of sorts where the slabs lie, and no way back up */
  addCollider(CPR.x - 4.6, gy - 0.5, CPR.z[2], CPR.x + 4.6, gy + 1.7, CPR.z[1] - 1.5); addCollider(CPR.x - 4.6, gy - 0.5, CPR.z[1] + 0.6, CPR.x + 4.6, gy + 5, CPR.z[0]);
}
/* a pier with a charge in it: gone but for its stub and bent bars, the rest of it in lumps */
function cpPierGo(Q, i, now) {
  const p = Q.piers[i]; if (p.gone) return; p.gone = true; const h = p.children[0].geometry.parameters ? p.children[0].position.y * 2 : 4, con = MT.concrete(); for (const c of [...p.children]) p.remove(c); const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  at(new THREE.Mesh(boxGeo(1.9, 0.9, 1.3, 2), con), 0, 0.4, 0, 0.06, 0, 0.05); const r = mat('gtrust', { color: 0x6a4a36, rough: 0.8 }); for (let k = 0; k < 7; k++) at(new THREE.Mesh(boxGeo(0.03, rand(0.5, 1.1), 0.03), r), rand(-0.8, 0.8), 1.1, rand(-0.5, 0.5), rand(-0.6, 0.6), 0, rand(-0.6, 0.6));
  for (let k = 0; k < 14; k++) { const s = rand(0.35, 1.2), m = at(new THREE.Mesh(boxGeo(s * rand(0.8, 1.5), s, s, 2), con), rand(-1, 1), now ? 0.4 : rand(0.8, h), rand(-0.6, 0.6), rand(0, 6), rand(0, 6), rand(0, 6)), v = v3(rand(-7, 7), rand(0, 7), rand(-4, 4)), w = v3(rand(-5, 5), 0, rand(-5, 5)); if (now) { m.position.x = rand(-5, 5); m.position.z = rand(-3, 3); continue; } if (Math.abs(v.x) < 3) v.x = Math.sign(v.x || 1) * rand(5, 8); /* out to the sides: never up through the slabs we are on */ G.updaters.push((dt) => { v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += w.x * dt; m.rotation.z += w.z * dt; if (m.position.y < s * 0.4 + 0.3) { m.position.y = s * 0.4 + 0.3; return true; } }); }
}
/* a retry past the ramp: the bridge as it ended up */
function cpSpansDown() {
  const Q = G.cpSp, [a, b, c] = Q.L, gy = G.groundAt(CPR.x, -1070); for (const q of Q.cols) removeCollider(q); Q.cols = []; Q.down = true; a.g.rotation.x = -Math.asin(clamp((a.y0 - gy - 0.75) / a.len, 0, 0.9)); b.g.position.y = gy + 0.55; b.g.rotation.x = -0.02; c.g.position.y = gy + 0.6; c.g.rotation.x = 0.12; for (const i of [0, 1, 2]) cpPierGo(Q, i, true); addCollider(CPR.x - 4.6, gy - 0.5, CPR.z[2], CPR.x + 4.6, gy + 1.7, CPR.z[1] - 1.5); addCollider(CPR.x - 4.6, gy - 0.5, CPR.z[1] + 0.6, CPR.x + 4.6, gy + 5, CPR.z[0]);
}
