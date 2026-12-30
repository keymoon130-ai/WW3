/* ---- 홀로 남아: the guns, the men at the post, the tanks ----
   The guns never stop while the mission lasts (alGuns): every shell is seen coming from the west with its smoke behind it, and is heard when it
   is seen. The post is the crossroads of al-world.js; the men are moved by hand (pyMan), so that they are where they are told to be.
   Tanks keep one file, 26 m from one to the next, and nobody on foot is nearer to one than a metre. */
/* ---------------- the guns. AL.gun 0..1: how thick they fall; AL.near false: only far off ---------------- */
const AL = { gun: 1, near: true, tok: 0 };
function alShell(at, o = {}) { /* one shell: out of the western sky, down on at */
  const key = {}, from = v3(at.x - rand(170, 230), at.y + rand(120, 160), at.z + rand(-70, 70)), T = o.t ?? 1.7, p = v3(); let t = 0; SFX.incoming(at, T);
  G.updaters.push((dt) => { if (G.mode !== 'play' || AL.tok !== G.token) return true; t += dt; const k = Math.min(1, t / T); p.lerpVectors(from, at, k); p.y += 26 * Math.sin(k * Math.PI) * (1 - k * 0.4); ribbon(key, p, { life: 5, s0: 0.35, s1: 2.4, a: 0.62, c: [0.2, 0.19, 0.19], seg: 3 }); if (k < 1) return;
    explode(at, { noPlayer: true, noAlly: true, size: o.size ?? rand(1.7, 2.6), dmg: 0, vdmg: 0, radius: 6 }); { const e = addEmitter(at, 'smoke', 1.3, 3, rand(5, 9)); void e; } for (let i = 0; i < 16; i++) particle({ x: at.x, y: at.y, z: at.z, vx: rand(-7, 7), vy: rand(6, 17), vz: rand(-7, 7), life: rand(1, 2.2), size: rand(0.12, 0.4), size1: 0.3, alpha: 0.9, color: [0.22, 0.2, 0.18], grav: 9.8 }); /* tiles and earth thrown up */ const d = at.distanceTo(P.pos); if (d < 60) G.shake = Math.max(G.shake, 0.34 * (1 - d / 60)); if (o.hit) o.hit(); return true; });
}
/* where a shell may fall: on the roofs and in the yards about us, never on the street we stand in or on anybody */
function alSpot(r0, r1) { for (let i = 0; i < 24; i++) { const a = Math.random() < 0.65 ? P.yaw + rand(-0.75, 0.75) : rand(0, TAU), r = rand(r0, r1), x = P.pos.x - Math.sin(a) * r, z = P.pos.z - Math.cos(a) * r; /* more of them where he is looking */ if (z > -12.5 && z < 2.5) continue; if (x > -77 && x < -63 && z > -60 && z < 30) continue; if (awKeep(x, z) < 9) continue; if (G.actors.some((q) => q.alive && Math.hypot(q.pos.x - x, q.pos.z - z) < 11) || G.vehicles.some((q) => Math.hypot(q.pos.x - x, q.pos.z - z) < 12)) continue; return v3(x, floorAt(x, z, 60) + 0.2, z); } return null; }
function alGuns() { if (AL.tok === G.token) return; AL.tok = G.token; const tok = G.token; let a = 0.4, b = 3, c = 0.2;
  G.updaters.push((dt) => { if (G.mode !== 'play' || tok !== G.token) return true; const k = AL.gun; if (k <= 0) return; a -= dt * k; b -= dt * k; c -= dt * k;
    if (a <= 0) { a = rand(0.7, 1.7); const s = alSpot(42, 125); if (s) alShell(s, { size: rand(2, 2.7) }); } /* over the town, in sight */
    if (b <= 0) { b = rand(5, 8); if (AL.near) { const s = alSpot(20, 36); if (s) alShell(s, { size: 2.3 }); } } /* close enough to feel */
    if (c <= 0) { c = rand(0.5, 1.5); const an = rand(0.6, 2.4), p = v3(P.pos.x - Math.sin(an) * rand(260, 420), rand(4, 12), P.pos.z + Math.cos(an) * 340); flashLight(p, 0xffa860, 60, 260, 0.12); SFX.explosion(p, rand(0.7, 1.1)); } }); /* theirs firing, behind the hills */
}
/* ---------------- a magazine from hand to hand ---------------- */
function alMagMesh() { const g = new THREE.Group(), k = mat('alMag', { color: 0x4a4e52, rough: 0.6, metal: 0.1 }), d = mat('alMag2', { color: 0x2c2e32, rough: 0.6 }), br = mat('alCase', { color: 0xb08a3c, rough: 0.35, metal: 0.4 }); for (let i = 0; i < 6; i++) { const u = i / 5; mk(g, boxGeo(0.024, 0.034, 0.062), k, 0, 0.07 - u * 0.155, -0.026 * u * u, 0.32 * u, 0, 0); } mk(g, boxGeo(0.028, 0.01, 0.068), d, 0, -0.1, -0.03, 0.34, 0, 0); for (const s of [-1, 1]) for (const z of [-0.014, 0.012]) mk(g, boxGeo(0.002, 0.13, 0.006), d, s * 0.0125, 0, z - 0.008, 0.16, 0, 0); mk(g, new THREE.CylinderGeometry(0.0042, 0.0046, 0.05, 8), br, 0, 0.09, -0.002, Math.PI / 2, 0, 0); mergeLocal(g); g.scale.setScalar(0.85); g.traverse((q) => { if (q.isMesh) q.castShadow = true; }); return g; }
const _alA = v3(), _alB = v3();
/* his left hand to a point of the world, k of the way from where the pose has it (after the pose, every frame) */
function alHandTo(a, at, k) { const m = a.m; if (k <= 0.001) return; m.root.updateMatrixWorld(true); const h = m.torso.worldToLocal(m.elL.localToWorld(_alA.set(0, -0.3, 0))).clone(), w = m.torso.worldToLocal(_alB.copy(at)); h.lerp(w, k); armIK(m.armL, m.elL, h, -1); m.elL.updateMatrixWorld(true); }
/* he puts out a hand, takes it, stows it. o: { shake, line: () => said as it is held out } */
async function alGive(S, a, o = {}) {
  const c = a.py, V = v3(P.pos.x, 0, P.pos.z), D = v3(V.x - a.pos.x, 0, V.z - a.pos.z), L = D.length() || 1; D.divideScalar(L); const st = { k: 0, m: 0, stow: 0, sh: o.shake || 0, g: null }, sx = P.pos.x, sz = P.pos.z, gx = a.pos.x + D.x * 1.12, gz = a.pos.z + D.z * 1.12, y0 = P.yaw, p0 = P.pitch, yw = Math.atan2(D.x, D.z); let t = 0, on = true;
  P.frozen = true; P.vel.set(0, 0, 0); c.look = () => P.eyePos; c.fire = false; P.nextW = null; if (o.first) handsSet('give'); else { P.switchT = 0.45; S.later(0.23, () => handsSet('give')); }
  const meet = () => { const e = P.eyePos, r = v3(-D.z, 0, D.x); return v3(e.x - D.x * 0.52, e.y - 0.27, e.z - D.z * 0.52).addScaledVector(r, -0.03).add(v3(moNoise(G.time * 13, 1), moNoise(G.time * 15, 2), 0).multiplyScalar(0.012 * st.sh)); };
  HANDS.give = { at: meet, k: 0, hold: 1 };
  G.updaters.push((dt) => { if (!on || G.mode !== 'play') return true; t += dt; const e = o.first ? 1 : smooth(clamp(t / 0.55, 0, 1)); P.pos.x = lerp(sx, gx, e); P.pos.z = lerp(sz, gz, e); P.yaw = y0 + angDiff(y0, yw) * e; P.pitch = lerp(p0, -0.36, e); });
  const g0 = c.fx; c.fx = (q, dt) => { if (g0) g0(q, dt); const p = meet(); p.x -= D.x * 0.09; p.z -= D.z * 0.09; p.y -= 0.02; /* then down to the pouch on his chest */ const m = q.m; if (st.stow > 0) { m.root.updateMatrixWorld(true); p.lerp(m.torso.localToWorld(v3(-0.08, 0.2, -0.2)), st.stow); } alHandTo(q, p, st.k); if (st.sh) { bend(m.head, 'x', 0.1); bend(m.torso, 'z', 0.012 * Math.sin(G.time * 41) * st.sh); } };
  try {
    await S.wait(o.first ? 0.5 : 0.35); if (o.ask) S.sayBg(a.name, o.ask, { dur: 1.6 }); await S.tween(0.5, (k) => { st.k = smooth(k); }); await S.tween(0.32, (k) => { HANDS.give.k = smooth(k); });
    if (o.shake) { await S.wait(0.55); if (o.line) S.sayBg('박도현 중위', o.line, { dur: 1.7 }); await S.tween(0.9, (k) => { st.sh = o.shake * (1 - 0.65 * smooth(k)); }); } else await S.wait(0.12);
    /* both have it; then he has */
    const mg = alMagMesh(); a.m.elL.add(mg); mg.position.set(0.0, -0.36, -0.035); mg.rotation.set(-1.25, 0, 0.2); HANDS.give.hold = 0; SFX.metal(P.pos); { const w = P.ammo.rifle; if (w) w.res = Math.max(60, w.res - 30); }
    await S.tween(0.3, (k) => { HANDS.give.k = 1 - smooth(k); }); if (o.after) S.sayBg(o.after[0], o.after[1], { dur: 1.3 }); await S.tween(0.55, (k) => { st.stow = smooth(k); }); a.m.elL.remove(mg); await S.tween(0.3, (k) => { st.k = 1 - smooth(k); });
  } finally { on = false; c.fx = g0; handsSet(null); HANDS.give = null; P.frozen = false; c.look = null; c.fire = true; }
}
/* ---------------- the men ---------------- */
const AL_MEN = { bae: ['배태준 병장', -62.25, -8.3], cho: ['조성민 상병', -62.25, -7.1], hong: ['홍지석 상병', -64.6, -4.4], yoo: ['유상호 일병', -62.25, -2.2], shin: ['신영재 일병', -62.25, -0.8] };
function alSquad(S) { squad(S, Object.entries(AL_MEN).map(([key, [name, x, z]]) => ({ key, name, x, z, yaw: Math.PI / 2, o: { nopack: key === 'shin', kind: key === 'hong' ? 'heavy' : 'rifle' } }))); for (const k in AL_MEN) { const [, x, z] = AL_MEN[k], c = pyMan(S.sq[k]); if (!c.al) { c.al = 1; pyPut(S.sq[k], x, 0, z, Math.PI / 2); } Object.assign(c, { cr: 0.85, range: 115, kill: k === 'hong' ? 0.14 : 0.1, aim: 0.8, fire: true, v: 3.6 }); } return S.sq; }
/* ---------------- a tank of theirs, told where to go and what to shoot at ---------------- */
function alTank(x, z, yaw, path, o = {}) {
  const v = new Vehicle('tank', x, z, { yaw, path, speed: o.speed ?? 6, armed: false, invuln: !o.soft, hp: o.soft ? 160 : 9999, noDetour: true, ghost: true, yieldPeople: false, pass: o.pass || [], targetable: !!o.soft, onDeath: o.onDeath, noMark: true }); v.aim = null; v.fired = 0;
  G.updaters.push((dt) => { if (G.mode !== 'play' || !v.alive || !G.vehicles.includes(v)) return true; const m = v.m, T = m.turret; if (!T) return true; const wp = T.getWorldPosition(v3()), q = v.aim ? v.aim() : null; const want = q ? Math.atan2(-(q.x - wp.x), -(q.z - wp.z)) - v.yaw : 0, dd = angDiff(T.rotation.y, want); T.rotation.y += clamp(dd, -0.75 * dt, 0.75 * dt); m.barrel.rotation.x = damp(m.barrel.rotation.x, q ? clamp(Math.atan2(q.y - wp.y, Math.hypot(q.x - wp.x, q.z - wp.z)), -0.08, 0.3) : 0.02, 3, dt); v.on = Math.abs(dd) < 0.05;
    if (v.kick > 0) { v.kick -= dt; if (m.tube) m.tube.position.z = 0.42 * smooth(clamp(v.kick / 0.36, 0, 1)); } });
  return v;
}
/* her gun: flash, a shell gone through the air at once, and what it does where it lands */
function alFire(v, at, hit) { if (!v.alive) return; const m = v.m, mz = m.muzzle.getWorldPosition(v3()), d = v3().subVectors(at, mz), L = d.length(); d.normalize(); FX.muzzle(mz, d, 5); flashLight(mz, 0xffb060, 60, 60, 0.16); SFX.shot('cannon', mz); v.kick = 0.4; tracer(mz, at, [1, 0.75, 0.4], 500); for (let i = 0; i < 18; i++) particle({ x: mz.x, y: mz.y, z: mz.z, vx: rand(-4, 4) + d.x * 5, vy: rand(0, 2), vz: rand(-4, 4) + d.z * 5, life: rand(1, 2.5), size: 1, size1: 4, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 2 });
  explode(at, { noPlayer: true, noAlly: true, size: 2, dmg: 0, vdmg: 0, radius: 5 }); G.shake = Math.max(G.shake, 0.5 * clamp(1.3 - at.distanceTo(P.pos) / 40, 0.25, 1)); if (hit) hit(); void L; }
/* turn on it, then fire */
async function alShoot(S, v, at, hit) { v.aim = () => at; const t = G.time; await S.until(() => v.on || !v.alive || G.time - t > 5); await S.wait(0.35); alFire(v, at, hit); }
/* the bags of the little work out in front: blown about when it is hit */
function alFrontGo() { const F = AW.front; if (!F || F.gone) return; F.gone = true; removeCollider(F.col); const B = F.g.children.map((q) => ({ q, v: v3(rand(1, 7), rand(3, 8), rand(-5, 5)), r: v3(rand(-6, 6), rand(-6, 6), rand(-6, 6)), dn: false })); G.updaters.push((dt) => { let live = 0; for (const b of B) { if (b.dn) continue; live++; b.v.y -= 9.8 * dt; b.q.position.addScaledVector(b.v, dt); b.q.rotation.x += b.r.x * dt; b.q.rotation.z += b.r.z * dt; if (b.q.position.y < 0.1 && b.v.y < 0) { b.q.position.y = 0.1; b.dn = true; b.q.rotation.x = b.q.rotation.z = 0; } } return !live; }); for (let i = 0; i < 40; i++) particle({ x: -65.6, y: 0.8, z: rand(-5.4, -3.4), vx: rand(-1, 6), vy: rand(2, 8), vz: rand(-4, 4), life: rand(0.8, 2), size: 0.3, size1: 1.2, alpha: 0.6, color: [0.5, 0.45, 0.36], grav: 6, drag: 1 }); }
/* the yard wall goes: k from the moment her gun is through it. Bits of it out over the street, dust to hide the rest */
function alWallGo() { const W = AW.brk; if (!W || W.gone) return; W.gone = true; W.g.visible = false; for (const c of W.cols) removeCollider(c); const I = W.bits, n = I.count, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), R = mulberry32(61), B = Array.from({ length: n }, (_, i) => ({ p: v3(-88 + R() * 8, R() * 2.05, -11.2), v: v3((R() - 0.5) * 3.4, R() * 2.6, 2.4 + R() * 4.6), e: v3(R() * 3, R() * 3, R() * 3), w: v3(R() * 8 - 4, R() * 6 - 3, R() * 8 - 4), s: v3(0.18 + R() * 0.5, 0.14 + R() * 0.4, 0.2), dn: false })); let t = 0;
  G.updaters.push((dt) => { t += dt; let live = 0; B.forEach((b, i) => { if (!b.dn) { live++; b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); b.e.addScaledVector(b.w, dt); const f = Math.min(b.s.x, b.s.y) * 0.4; if (b.p.y < f && b.v.y < 0) { b.p.y = f * 0.6; if (b.v.y > -1.5) { b.dn = true; b.e.x = Math.round(b.e.x / Math.PI) * Math.PI; b.e.z = 0; } else { b.v.y *= -0.22; b.v.x *= 0.5; b.v.z *= 0.5; b.w.multiplyScalar(0.4); } } } M.compose(b.p, Q.setFromEuler(E.set(b.e.x, b.e.y, b.e.z)), b.s); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; return !live; });
  SFX.explosion(v3(-84, 1, -11), 0.9); for (let i = 0; i < 110; i++) particle({ x: -88 + Math.random() * 8, y: rand(0, 2.6), z: -11 + rand(-0.6, 0.8), vx: rand(-1.6, 1.6), vy: rand(0.2, 2.2), vz: rand(0.6, 6), life: rand(1.8, 4.2), size: 1, size1: 4.6, alpha: 0.6, color: [0.7, 0.67, 0.6], drag: 1.6 }); G.shake = Math.max(G.shake, 0.55); }
/* four on foot behind a tank, two each side, well clear of her */
function alBehind(S, v, n = 4) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, bk = 5.4 + (i >> 1) * 2.6 + (i % 2) * 0.9, at = () => { const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw); return [v.pos.x - fx * bk - fz * s * 1.5, v.pos.z - fz * bk + fx * s * 1.5]; }, [x, z] = at(), a = enemy(x, z, { tag: 'tk', yaw: v.yaw }), c = pyMan(a); a.invuln = false; c.fire = false; c.cr = 0.5; c.v = 3; const f = c.fx; c.fx = (q, dt) => { if (f) f(q, dt); if (!v.alive || v.stopped || v.pi >= v.path.length) { c.fx = null; pyFree(q); q.hold = true; q.state = 'combat'; q.knownPos = P.pos.clone(); return; } /* she has stopped: from behind her they shoot */ const [gx, gz] = at(), d = Math.hypot(gx - q.pos.x, gz - q.pos.z); c.face = v.yaw; if (d > 0.7) c.pts = [[gx, gz, { v: Math.min(5.6, (v.cs || 0) + d * 0.8) }]]; }; } }
/* their infantry: out from behind something, from cover to cover, and once there they fight. [where from, the way, the places it ends in] */
const AL_WAYS = [
  [[-136, -9.3], [[-119, -5], [-100, -4.5]], [[-96.2, -8.7], [-91, -2], [-84, -1.2], [-81, -9], [-80, -3], [-101, -2.4]]],
  [[-98, -44], [[-98, -16], [-98.2, -6.4]], [[-96.6, -9.6], [-90, -5.4], [-100, -4], [-86.6, -8.8]]],
  [[-79.5, -48.75], [[-73.4, -48.6], [-70.6, -40]], [[-71.2, -36], [-71.4, -31], [-66.4, -33], [-73, -24], [-66, -38]]],
];
function alCome(S, o = {}) {
  const h = { max: o.max ?? 9, on: true, n: 0 }, used = []; let t = 0;
  G.updaters.push((dt) => { if (G.mode !== 'play' || !h.on || AL.tok !== G.token) return true; t -= dt; if (t > 0 || aliveEnemies('al').length >= h.max) return; t = rand(0.6, 1.2) * (o.every ?? 1); const W = AL_WAYS[o.ways ? pick(o.ways) : [0, 0, 1, 2, 2][h.n % 5]], free = W[2].filter((q) => !used.some((u) => u[0] === q && u[1].alive)), e = pick(free.length ? free : W[2]); h.n++;
    const a = enemy(W[0][0] + rand(-1, 1), W[0][1] + rand(-0.4, 0.4), { tag: 'al', acc: o.acc ?? 0.55, view: 110, kind: Math.random() < 0.1 ? 'heavy' : 'rifle' }), c = pyMan(a); used.push([e, a]); a.invuln = false; c.fire = false; c.cr = 0.3; c.v = rand(4.1, 5.2); const j = () => rand(-0.7, 0.7);
    c.pts = [...W[1].map(([x, z]) => [x + j(), z + j(), { wait: rand(0, 0.7) }]), [e[0] + j(), e[1] + j() * 0.5]]; c.done = () => { if (!a.alive || c.gone) return; pyFree(a); a.hold = true; a.state = 'combat'; a.knownPos = P.pos.clone(); a.repath = 0; }; });
  h.stop = () => { h.on = false; }; h.set = (n) => { h.max = n; }; return h;
}
