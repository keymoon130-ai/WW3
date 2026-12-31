/* ================= 수도, stage 1: the column =================
   One line runs from 서인천 to 여의도: s metres along it (z = -s on the expressway, then 국회대로 with its bends rounded off), lat metres
   to the right of the median. Every vehicle we ride in, ride beside or chase is driven along it here (cpTick), so nothing can wander
   into a wall. Twelve of us at speed, over to the other carriageway and back round what burns in the road, their shells coming nearer all
   the way, until the mines and a wall of containers stop us (m10a-wall.js). */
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
    : new Vehicle(ty === 'bmp' ? 'bmp' : ty === 'truck' ? 'truck' : 'tank', p.x, p.z, { team: foe ? 'enemy' : 'ally', armed: o.armed ?? ty !== 'truck', invuln: true, speed: 0, k600: ty === 'k600', reload: o.reload ?? 5, range: 190, accurate: true, yieldPeople: false, yaw: p.yaw, canvas: o.canvas, hp: o.hp }));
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
    const lm = c.quick ? 4.4 : 2.8, lw = clamp((wl - c.lat) * 0.9, -lm, lm) * clamp(c.sp / 5, 0, 1); c.lv += clamp(lw - c.lv, -6 * dt, 6 * dt); if (c.quick && Math.abs(wl - c.lat) < 0.4) c.quick = false; c.lat += c.lv * dt; c.s += c.sp * dt; cpPut(c, dt); }
}
const cpStop = (c, now) => { c.want = 0; if (now) { c.sp = 0; c.lv = 0; } };
/* a vehicle let go of again: it stands where it is, an ordinary parked one */
function cpDrop(c) { c.off = true; c.v.cp = null; const i = CP.cars.indexOf(c); if (i >= 0) CP.cars.splice(i, 1); }

/* ---- a rocket salvo ---- */
/* one round: it comes over from ahead with its smoke behind it and bursts at (x, z) after t seconds */
function cpRocket(S, x, z, t, fn, o = {}) {
  const at = v3(x, o.y ?? G.groundAt(x, z) + 0.2, z), from = v3(x + rand(-70, 70), 300, z - rand(330, 420)), key = {}, T = 1.25; let u = -(t - T), last = null;
  G.updaters.push((dt) => { if (G.mode !== 'play') return true; u += dt; if (u < 0) return; if (last === null) { gsRoar(from.clone().lerp(at, 0.45), at, T, 1.35); last = from.clone(); }
    const k = Math.min(1, u / T), p = from.clone().lerp(at, k); p.y += Math.sin(k * Math.PI) * 14; ribbon(key, p, { life: 5, s0: 0.5, s1: 3.2, a: 0.55, c: [0.62, 0.6, 0.57], seg: 9 }); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.08, size: 2.2, color: [1, 0.75, 0.4] }); last.copy(p);
    if (k < 1) return; if (o.y === undefined) cpBurst(at, o.k ?? 1); if (fn) fn(at); return true; });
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
/* smoke dischargers: a fan of six out in front to one side, each bursting into a white bank the column runs through */
function cpSmoke(c) {
  const v = c.v, sd = Math.sign(c.lat || 1), fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw); SFX.click(); for (let i = 0; i < 5; i++) { const a = (i - 1) * 0.24 * sd, dx = fx * Math.cos(a) - fz * Math.sin(a), dz = fz * Math.cos(a) + fx * Math.sin(a), p = v.pos.clone().add(v3(0, 2.2, 0)), u = v3(dx * rand(15, 20), 9, dz * rand(15, 20)), key = {}; u.x += Math.abs(c.lat) > 7 ? sd * 6 : 0; let t = 0;
    G.updaters.push((dt) => { t += dt; u.y -= 9.8 * dt; p.addScaledVector(u, dt); ribbon(key, p, { life: 1.2, s0: 0.08, s1: 0.4, a: 0.5, c: [0.8, 0.8, 0.8], seg: 1.5 }); if (p.y > G.groundAt(p.x, p.z) + 1.4 && t < 1.6) return; for (let k = 0; k < 7; k++) particle({ x: p.x + rand(-1, 1), y: p.y, z: p.z + rand(-1, 1), vx: rand(-3, 3) + sd * 2, vy: rand(0.2, 1.6), vz: rand(-3, 3), life: rand(4, 7), size: 1.4, size1: 6, alpha: 0.3, color: [0.74, 0.73, 0.71], drag: 1 }); return true; }); }
}
/* ================= the ride ================= */
async function cpRide(S) { cpSun();
  /* twelve of them in two staggered lines at sixty an hour, ours third: tanks and carriers in turn, forty-odd metres apart */
  P.bounds = null; G.armorFree = true; const s0 = 60, V0 = 16, grid = [], put = (s, lat, type) => { const c = cpCar(S, s, lat, { type, sp: V0, armed: false }); c.home = lat; grid.push(c); return c; };
  CP.v = V0; const lead = put(s0 + 97, -4.8, 'k2'), second = put(s0 + 50, -10.4, 'k2'), mine = cpCar(S, s0, -4.8, { type: 'k808', sp: V0 }); mine.home = -4.8; CP.v = V0; ['k600', 'k2', 'k808', 'k2', 'k808', 'k2', 'k808', 'k2', 'k808'].forEach((t, i) => put(s0 - 38 * (i + 1) - (i % 3) * 3, i % 2 ? -4.8 : -10.4, t));
  G.cpMine = mine; G.cpGrid = grid; const all = [...grid, mine]; for (const c of all) c.acc = 3;
  P.ride = { obj: mine.v.m.root, off: CPO.slice() }; P.yaw = 0; P.pitch = -0.02; P.noFire = false; P.locked = false; S.give('k21mg'); if (P.weapons.includes('sam')) takeWeapon('sam');
  for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
  /* their carriers dug in on the shoulders, and the way the column goes: over to the other carriageway and back round what is burning in the road */
  const bmps = [[15.6, -196, 2.6], [-15.4, -404, 0.5], [15.5, -590, 2.7]].map(([x, z, y]) => { const v = new Vehicle('bmp', x, z, { yaw: y + Math.PI * (x < 0 ? 1 : 0), speed: 0, armed: true, reload: 3.4, hp: 420, target: 'veh', range: 150 }); v.unoverlap = v.unwall = () => {}; v.path = null; return v; });
  for (const c of all) { const go = [[228, 15.2], [416, 0]]; S.every(0.08, () => { if (c.dead || c.off || !go.length || CP.tok !== G.token) return true; if (c.s > go[0][0]) { c.file = c.home + go.shift()[1]; c.quick = true; } }); }
  $('fade').style.opacity = 1; await S.black(['2032년 3월 20일', '경인고속도로 · 서울 방향'], 2.6); S.fade(0, 1.2); S.missionCard(4.6);
  S.obj('경인고속도로를 돌파하라'); G.hitMul = 0.3; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
  for (let i = 0; i < 2; i++) S.later(2.5 + i * 0.9, () => airPass('cobra', [-28 + i * 56, 30 + i * 6, 190], [-30 + i * 60, 34 + i * 6, -1000], { speed: 38 }));
  S.later(1.4, () => S.radio('박도현 중위', '오늘 내에 서울에 닿는다. 알겠나?', { dur: 2.4 })); S.later(7.5, () => S.radio('2중대', '선두가 지뢰에 걸렸다! 뒤로 못 뺀다! 포가 계속 따라온다!', { dur: 3 }));
  const amb = ambushRun(S, mine.v, [{ x: -14.6, z: -212, n: 4, w: 1.4 }, { x: 14.8, z: -300, n: 5, w: 1.0 }, { x: 8, z: -380, y: 7.8, n: 6, w: 10 }, { x: -14.6, z: -462, n: 5, w: 1.4 }, { x: 14.6, z: -520, n: 4, w: 1.2 }]);
  S.hint('K808 해치 기관총 · 매복조를 하나라도 쓰러뜨리면 뒤 차량이 나머지를 처리해요', 6);
  /* what the tanks shoot at: the carriers first, then the men behind cover, then places off the road where somebody is firing from */
  const spots = []; fixedDice('cpspots', () => { for (let z = -230; z > -760; z -= 42) spots.push({ p: v3(pick([-1, 1]) * rand(30, 58), rand(2, 7), z + rand(-9, 9)), k: 0.8 }); });
  const foes = () => [...bmps.filter((v) => v.alive).map((v) => ({ p: v.pos.clone().setY(1.6), k: 0.6, hit: () => { if (v.alive) { v.hurt(9999, 'explosive', null); } } })), ...aliveEnemies().filter((a) => a.pos.z < mine.v.pos.z - 60 && a.isAT).map((a) => ({ p: a.pos.clone().add(v3(rand(3, 6) * Math.sign(a.pos.x || 1), 0.4, -4)), k: 0.5 })), ...spots]; const tk = cpTanks(S, grid, foes);
  for (const v of bmps) S.until(() => !v.alive || lead.s > -v.pos.z - 62).then(() => { if (!v.alive) return; const c = lead, at = v.pos.clone().setY(1.6); cpFire(c.K, at); S.later(0.1, () => { cpBurst(at, 0.6); if (v.alive) v.hurt(9999, 'explosive', null); }); }); /* none is left alive to be driven past */
  /* their guns: wide of the road at first, every one a little nearer than the last */
  const shell = (x, z, o) => { const T = (o && o.t) || 2.4, ok = all.every((c) => { const p = cpAt(c.s + c.sp * T, c.file); return Math.hypot(p.x - x, p.z - z) > 11; }); if (ok) cpShellIn(S, x, z, o); return ok; };
  let nx = G.time + 3; const guns = S.every(0.1, () => { if (mine.held) return true; if (G.time < nx) return; const a = clamp((mine.s - 90) / 420, 0, 1), w = lerp(74, 15, a), sd = pick([-1, 1]); nx = G.time + lerp(2.6, 1.05, a) * rand(0.8, 1.2); for (let i = 0; i < 4; i++) if (shell(clamp(sd * (w + rand(-6, 8)) + (a > 0.7 ? rand(-9, 9) : 0), -90, 90), -(mine.s + mine.sp * 2.4 + rand(26, 92)), { k: lerp(0.8, 1.1, a) })) break; });
  S.until(() => lead.s > 224).then(() => S.radio('박도현 중위', '앞 막혔다! 반대 차로로 넘어가!', { dur: 1.9 }));
  S.until(() => mine.s > 318).then(() => S.sayBg('한지운 하사', '포탄이 점점 붙습니다!', { dur: 1.6 })); S.until(() => mine.s > 372).then(() => S.sayBg('윤성호 중사', '또 옵니다! 우리만 따라옵니다!', { dur: 1.8 }));
  S.until(() => lead.s > 410).then(() => S.radio('박도현 중위', '다시 왼쪽! 왼쪽으로 붙어!', { dur: 1.6 }));
  S.until(() => mine.s > 470).then(() => { const p = cpAt(mine.s + 58, mine.file + 9); cpShellIn(S, p.x, p.z, { t: 2.2, k: 1.3 }); });
  /* ---- the belt of mines, and the tank behind it ---- */
  await S.until(() => mine.s > 500); const T9 = wlT90(S);
  await S.until(() => lead.s > 651 || lead.s > mine.s + 60 && lead.s > 650); mine.held = true;
  { const p = lead.v.pos.clone().add(v3(1.5, 0.3, -2.4)), q = WL.mines.filter((m) => !m.gone && Math.hypot(m.x - p.x, m.z - p.z) < 5); for (const m of q) { m.gone = true; m.m.visible = false; } cpBurst(p, 1.5); lead.mute = true; lead.brk = 13; lead.want = 0; lead.fix = true; lead.file = -12.6; lead.quick = true; lead.free = true; const m = lead.v.m; addEmitter(p.clone().add(v3(0, 1, 0)), 'smoke', 1.6, 3, 40); for (let i = 0; i < 12; i++) particle({ x: p.x, y: 0.6, z: p.z, vx: rand(-9, 9), vy: rand(4, 12), vz: rand(-7, 7), life: 2, size: rand(0.18, 0.4), color: [0.1, 0.1, 0.1], grav: 12 }); void m; }
  S.radio('박도현 중위', '지뢰! 전 차량 정지! 정지!', { dur: 1.6 });
  /* everybody brakes, each to a place of his own; ours stops at 608 with the wall on its left */
  { const stop = new Map([[mine, 608], [second, 634]]); grid.filter((c) => c !== lead && c !== second).sort((a, b) => b.s - a.s).forEach((c, i) => stop.set(c, 580 - i * 25)); second.file = -10.4; for (const [c, to] of stop) { c.free = c === mine; c.brk = 9; S.every(0.04, () => { if (c.dead || c.off) return true; const left = to - c.s; c.want = clamp(Math.sqrt(Math.max(0, 2 * 4.6 * left)), 0, V0); if (left < 0.3 || (c.sp < 0.05 && left < 2)) { cpStop(c, true); return true; } }); } }
  await S.wait(1.5); S.sayBg('한지운 하사', '적 전차! 컨테이너 사이!', { dur: 1.6 });
  wlT90Shoot(S, second.v.pos.clone().add(v3(0, 1.4, -3)), (at) => { cpBurst(at, 1.1); cpKill(S, second, -14.6, -0.42); });
  await S.until(() => second.dead); await S.until(() => mine.sp < 0.05); lead.quick = false;
  /* standing still under it: the gun on the men up on the containers, the shells closing in */
  const foes2 = () => [{ p: v3(-9, 3.2, WL.box), k: 0.5 }, { p: v3(-3.6, 2, WL.box), k: 0.5 }, { p: v3(9, 1.8, WL.box), k: 0.4 }]; S.stop(tk); const tk2 = cpTanks(S, grid.filter((c) => c !== lead && c !== second && c.v.m.muzzle), foes2);
  const close = [[-1.2, 634], [12, 600], [6, 588], [-13.6, 590], [3, 620]]; for (let i = 0; i < close.length; i++) S.later(0.6 + i * 1.5, () => cpShellIn(S, close[i][0], -close[i][1], { t: 2, k: 1.1 })); void T9;
  await S.wait(2.4); S.radio('윤성호 중사', '컨테이너로 길을 통째로 막았습니다! 전차로 못 넘습니다!', { dur: 2.4 }); await S.wait(3.8);
  /* and one of them opens the way: the bay beside us goes */
  cpShellIn(S, -GI.wall + 0.6, WL.in, { t: 1.9, side: 1, k: 1.3, hit: (at) => { cpBurst(at, 1.35); wlTear(S, WL.in, G.wl.in); G.shake = Math.max(G.shake, 1.3); } }); await S.wait(2.5);
  S.sayBg('박도현 중위', '이런... 누가 관측중인게 분명하다! 다 내려! 찾아내자!', { dur: 3 }); S.stop(amb); S.stop(regen); S.stop(guns); S.stop(tk2); G.hitMul = 1; S.take('k21mg'); await giDismount(S, mine.v);
  for (const a of aliveEnemies()) if (a.tag && a.tag.startsWith('amb')) a.remove(); for (const v of bmps) if (v.alive) v.die();
}
/* the last three spans, built with the world: deck, road, girders, parapets; each its own piece, hung from its near end */
function cpSpans() {
  const road = MT.roadDiv(false), deck = MT.concreteD(), con = MT.concrete(), L = []; G.cpSp = { L, cols: [] };
  for (let i = 0; i < 3; i++) { const z0 = CPR.z[i], z1 = CPR.z[i + 1], y0 = giRampH(z0), y1 = giRampH(z1), len = Math.hypot(z0 - z1, y1 - y0), a = Math.atan2(y1 - y0, z0 - z1), g = new THREE.Group(); g.position.set(CPR.x, y0, z0); g.rotation.x = a; G.world.add(g);
    const b = (w, h, d, m, x, y, z, t = 4) => { const q = new THREE.Mesh(boxGeo(w, h, d, t), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    b(CPR.w + 0.6, 0.45, len - 0.06, deck, 0, -0.24, -len / 2); const top = new THREE.Mesh(new THREE.PlaneGeometry(8, len - 0.06), road); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.02, -len / 2); top.receiveShadow = true; g.add(top); { const uv = top.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * len / 20); }
    for (const x of [-3, 0, 3]) b(0.55, 0.8, len - 0.1, con, x, -0.86, -len / 2); for (const s of [-1, 1]) { b(0.3, 0.85, len - 0.1, con, s * (CPR.w / 2 + 0.05), 0.42, -len / 2, 2); b(0.08, 0.1, len - 0.1, MT.metal(), s * (CPR.w / 2 + 0.05), 0.92, -len / 2); }
    L.push({ g, z0, z1, y0, y1, len, a });
    for (let z = z0; z > z1 + 0.1; z -= 2) { const y = giRampH(z - 1); G.cpSp.cols.push(addCollider(CPR.x - 4.6, y - 0.5, z - 2, CPR.x + 4.6, y, z)); for (const s of [-1, 1]) G.cpSp.cols.push(addCollider(CPR.x + s * 4.45 - 0.2, y - 0.4, z - 2, CPR.x + s * 4.45 + 0.2, y + 0.95, z)); } }
  [1, 2, 3].map((i) => { const z = CPR.z[i], y = giRampH(z) - 1.3, gy = G.groundAt(CPR.x, z) - 0.4, g = new THREE.Group(); g.position.set(CPR.x, gy, z); G.world.add(g); for (const [w, h, d, yy] of [[2, y - gy, 1.4, (y - gy) / 2], [7.4, 0.7, 1.7, y - gy]]) { const q = new THREE.Mesh(boxGeo(w, h, d, 2), con); q.position.y = yy; q.castShadow = q.receiveShadow = true; g.add(q); } return g; });
  addBox(CPR.x, G.groundAt(CPR.x, -1060) - 0.5, CPR.z[0] - 0.4, 9.6, giRampH(CPR.z[0]) - G.groundAt(CPR.x, -1060) + 0.3, 0.9, con, { tile: 3 }); /* the abutment */
}
/* a tank's gun: flash, smoke, recoil */
function cpFire(K, at) { const v = K.v, m = v.m; m.root.updateMatrixWorld(true); const z = m.muzzle.getWorldPosition(v3()), d = v3().subVectors(at, z).normalize(); K.kick = 0.5; FX.muzzle(z, d, 5); flashLight(z, 0xffb060, 70, 50, 0.16); SFX.shot('cannon', z); tracer(z, at, [1, 0.7, 0.35], 520); G.shake = Math.max(G.shake, clamp(1.1 - P.pos.distanceTo(z) * 0.03, 0.15, 1)); for (let i = 0; i < 20; i++) particle({ x: z.x, y: z.y, z: z.z, vx: d.x * rand(2, 9) + rand(-3, 3), vy: rand(0, 2), vz: d.z * rand(2, 9) + rand(-3, 3), life: rand(0.8, 2), size: 0.9, size1: 3.6, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 2.4 }); }
