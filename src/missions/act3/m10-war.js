/* 「북쪽으로」, the flight (user, 2026-12-31): the others fight as well as we do, the city is under fire from end to end, and whoever is meant to be shot at
   stands where a man in our door can see him. */

/* the aircraft beside us work their own side of the street: bursts of 40 mm from the door, down on to whatever of theirs is near, else on the ground there */
function m10FleetFire(S) {
  const tok = G.token, W = v3(); let nx = 0;
  G.updaters.push((dt) => { if (G.token !== tok) return true; if (G.mode !== 'play' || dt <= 0) return; const t = G.time;
    for (const e of G.m10Fl || []) { if (e.off || e.side > 0 && e.go > 8) continue; e.fc = (e.fc ?? 3 + (e.i * 1.7) % 5) - dt; if (e.fc > 0) continue; if (!(e.fn > 0)) { e.fn = 4 + (e.i % 4); e.ft = null; let b = 1e9; for (const a of G.actors) { if (!a.alive || a.team !== 'enemy') continue; const d = a.pos.distanceTo(e.p); if (d < 210 && d < b && Math.random() < 0.5) { b = d; e.ft = a.pos.clone(); } } if (!e.ft) { const z = e.p.z - rand(30, 150), x = e.p.x + (e.i % 2 ? 1 : -1) * rand(25, 90); e.ft = v3(x, G.groundAt(x, z), z); } }
      e.fn--; e.fc = e.fn > 0 ? 0.16 : rand(2.2, 4.6); W.copy(e.p); W.y += 0.3; const to = e.ft.clone().add(v3(rand(-5, 5), 0, rand(-5, 5))), d = v3().subVectors(to, W), l = d.length(); d.divideScalar(l); FX.muzzle(W.clone().addScaledVector(d, 1.8), d, 1.6); tracer(W.clone().addScaledVector(d, 2), to, [1, 0.72, 0.35], 170); if (t > nx) { nx = t + 0.12; SFX.shot('agl', W); }
      S.later(l / 170, () => { if (to.z < -6 && to.z > -900 && G.groundAt(to.x, to.z) < -1) to.y = HG.water; explode(to, { noPlayer: true, noAlly: true, size: 1.3, dmg: 80, vdmg: 60, radius: 4 }); }); } });
}
/* guided bombs from aircraft too high to see, and our own guns' shells coming over from the south bank: off to either side of our road, one big one every few seconds */
function m10CityFire(S) {
  const tok = G.token; let n = 0;
  const one = () => { const H = G.m11H; if (!H || !H.alive) return; const jdam = n++ % 3 === 0, f = v3(-Math.sin(H.yaw), 0, -Math.cos(H.yaw)); let p = null;
    for (let i = 0; i < 14 && !p; i++) { const a = rand(150, 430), s = (n % 3 ? -1 : 1) * rand(70, 250), x = H.pos.x + f.x * a + f.z * s, z = H.pos.z + f.z * a - f.x * s; if (z < -6 && z > -905 && Math.abs(x) < 60) continue; if (G.actors.some((q) => q.alive && q.team !== 'enemy' && Math.hypot(q.pos.x - x, q.pos.z - z) < 45) || (G.colV || []).some((v) => v.alive && Math.hypot(v.pos.x - x, v.pos.z - z) < 48)) continue; const top = hgTop(x, z, 6); if (n % 2 && top < 6) continue; p = v3(x, Math.max(G.groundAt(x, z), top), z); } if (!p) return;
    const from = jdam ? p.clone().add(v3(rand(-260, 260), 620, rand(120, 420))) : p.clone().add(v3(rand(-120, 120), 260, 760)), key = {}; let u = 0; const T = jdam ? 1.9 : 2.6;
    G.updaters.push((dt) => { if (G.token !== tok) return true; u += dt / T; const k = Math.min(1, u), q = from.clone().lerp(p, k); if (!jdam) q.y += Math.sin(k * Math.PI) * 150; ribbon(key, q, { life: jdam ? 2.6 : 3.4, s0: 0.3, s1: jdam ? 2.2 : 3, a: 0.6, c: [0.4, 0.38, 0.36], seg: 14 }); if (k < 1) return; ygBlast(p, jdam ? 1.5 : 1); return true; }); };
  let nx = G.time + 4; S.every(0.25, () => { if (G.token !== tok || !G.m10Fly || G.m10Fly.land) return true; if (G.mode !== 'play' || G.cut || G.time < nx) return; nx = G.time + rand(2.4, 4.8); one(); if (Math.random() < 0.3) S.later(rand(0.5, 1), one); });
}
/* nobody of theirs waits behind a wall for a door that never sees him. While he is still out of our sight each man is tried against the line of sight we shall
   have as we pass, and if a block stands between, he takes the nearest place from which there is none */
function m10InSight(S) {
  const tok = G.token, seen = new Set(), E = v3(), D = v3(), box = (x, z, y) => G.colliders.some((c) => x > c.min.x - 0.5 && x < c.max.x + 0.5 && z > c.min.z - 0.5 && z < c.max.z + 0.5 && c.max.y > y + 0.5 && c.min.y < y + 1.7);
  const clear = (x, y, z, H, f) => { const al = (x - H.pos.x) * f.x + (z - H.pos.z) * f.z; for (const lead of [70, 25]) { E.copy(H.pos).addScaledVector(f, Math.max(0, al - lead)); D.set(x - E.x, y + 1.1 - E.y, z - E.z); const l = D.length(); if (rayWorld(E, D.divideScalar(l), l).t > l - 1.2) return true; } return false; };
  G.m10Moved = [0, 0, 0]; S.every(0.2, () => { if (G.token !== tok || !G.m10Fly || G.m10Fly.land) return true; const H = G.m11H, v = H.vel || G.heliT.vel; if (!H || G.mode !== 'play') return; const yw = H.yaw, f = v3(-Math.sin(yw), 0, -Math.cos(yw)); void v; let k = 0;
    for (const a of G.actors) { if (k > 5) break; if (!a.alive || a.team !== 'enemy' || seen.has(a) || a.puppet || a.o && a.o.noShoot && a.pos.y > 4) continue; const x = a.pos.x - H.pos.x, z = a.pos.z - H.pos.z, al = x * f.x + z * f.z, d = Math.hypot(x, z); if (al < 60 || d > 330) continue; k++; seen.add(a); G.m10Moved[0]++;
      if (clear(a.pos.x, a.pos.y, a.pos.z, H, f)) continue; if (!hiddenFromView(a.pos) || d < 110) continue; const sx = Math.sign(x * f.z - z * f.x) || 1; let done = false;
      for (let r = 5; r <= 45 && !done; r += 5) for (let j = 0; j < 8 && !done; j++) { const q = j * Math.PI / 4 + r, nx = a.pos.x + Math.cos(q) * r, nz = a.pos.z + Math.sin(q) * r, y = G.groundAt(nx, nz); if (y < -1.5 || m10FillTop(nx, nz, 1) > 0 || box(nx, nz, y) || !clear(nx, y, nz, H, f)) continue; a.pos.set(nx, y, nz); a.lastPos.copy(a.pos); a.m.root.position.copy(a.pos); if (a.home) a.home.copy(a.pos); if (a.goal) a.goal.copy(a.pos); if (a.o) a.o.y = undefined; done = true; } void sx; G.m10Moved[done ? 1 : 2]++; } });
}
/* what of their armour the column has driven past and we have not hit, one of the two gunships takes (user, 2027-01-01): it hangs back, puts its nose on it, two rockets */
function m10Passed(S) {
  const tok = G.token; let nx = 0, said = 0;
  S.every(0.4, () => { if (G.token !== tok || !G.colGuard) return true; if (G.mode !== 'play' || G.time < nx || G.colFront == null) return;
    for (const v of G.vehicles) { if (!v.alive || v.team !== 'enemy' || v.air || v.gsT) continue; const q = v.pos.z > -1280 ? -v.pos.z : hgQ(v.pos, -G.colFront); if (q > -G.colFront - 25 || q < -G.colFront - 320 || Math.abs(v.pos.x - hgPath(q).x) > 60) continue;
      const W = (G.hgGs || []).filter((w) => w.alive && !w.job).sort((a, b) => b.pos.z - a.pos.z)[0]; if (!W) return; v.gsT = true; W.job = { v, q, t: 0, n: 0, cd: 0 }; nx = G.time + 1.5;
      if (said++ % 3 === 0) S.radio('바이퍼 1-1', v.pos.z > -905 ? '다리 위 적 전차, 우리가 잡는다.' : '행렬 뒤쪽 적 장갑차, 우리가 잡는다.', { dur: 2 }); return; } });
}
function gsJobRun(W, J, dt) {
  J.t += dt; J.cd -= dt; const v = J.v; if (!v.alive && !J.n) J.done = true; if (J.done) { J.cd2 = (J.cd2 ?? 1.2) - dt; if (J.cd2 < 0) W.job = null; return; }
  const dx = v.pos.x - W.pos.x, dz = v.pos.z - W.pos.z, d = Math.hypot(dx, dz), off = Math.abs(angDiff(W.yaw, Math.atan2(-dx, -dz)));
  if (J.cd > 0 || J.n >= 2 || !(off < 0.14 && (d > 75 || J.t > 6) || J.t > 11)) return; J.cd = 0.45; const s = J.n++ ? 1 : -1, last = J.n === 2, c = Math.cos(W.yaw), n = Math.sin(W.yaw);
  const from = v3(W.pos.x + c * 2.6 * s - n * 1.5, W.pos.y - 0.9, W.pos.z - n * 2.6 * s - c * 1.5), to = v.pos.clone().add(v3(rand(-0.6, 0.6), 1.2, rand(-0.6, 0.6)));
  gsRkt(from, to, { sp: 120, fn: (p) => { explode(p, { noPlayer: true, noAlly: true, size: 2.4, dmg: 200, vdmg: 0, radius: 5 }); if (last) { if (v.alive) v.hurt(1e6, 'explosive', null); J.done = true; } } });
}
/* the city on fire (user, 2027-01-01: "너무 평화로워"): all along the way we fly, on the side of the door, houses alight from the windows with the smoke standing off them,
   roofs burning, and what was shot on the road. Everything is set out while loading; a fire out of sight costs nothing (ygSmoke's near) */
function m10Burn() {
  const W = (q, d) => { const p = rtAt(q, d); return v3(p.x, 0, p.z); }; rtInit(); const V4 = RT.V[4], Z = m10RailZ(), used = [], soot = [], line = [];
  for (let z = -1390; z > Z.st + 120; z -= 92) for (const o of [48, 105]) line.push([m10RX(z), z, m10RX(z - 10) - m10RX(z), -10, 1, o]);
  for (let q = 905; q < HQ0 + V4 + 330; q += 88) { const p = hgPath(q), n = hgPath(q + 10); if (q > 1420 && q < HQ0 + RT.sSta - 260) continue; line.push([p.x, p.z, n.x - p.x, n.z - p.z, 1]); if (q % 3 === 0 || q > HQ0 + V4 - 200) line.push([p.x, p.z, n.x - p.x, n.z - p.z, -1]); }
  const keep = [[RT.gatePos || rtAt(RT.V[3] - 115, 71), 75], [rtAt(V4 + 118, 74), 60]], clear = (x, z, r) => !used.some((u) => Math.hypot(u[0] - x, u[1] - z) < r) && !keep.some(([p, k]) => Math.hypot(p.x - x, p.z - z) < k);
  const A = [...(G.m10FillBoxes || []).map(([a, b, c, d, h]) => [a, b, c, d, h - 3, 1]), ...(G.m10Town || []).map((b) => [b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, b.h, 1]), ...G.colliders.filter((c) => c.min.y < 2 && c.max.y > 6.5 && c.max.y < 80 && c.max.x - c.min.x > 7 && c.max.x - c.min.x < 60 && c.max.z - c.min.z > 7 && c.max.z - c.min.z < 60).map((c) => [c.min.x, c.max.x, c.min.z, c.max.z, c.max.y, 0])];
  let nf = 0; for (const [px, pz, tx, tz, side, want = 75] of line) { const l = Math.hypot(tx, tz) || 1, lx = side * tz / l, lz = -side * tx / l; let best = null, bs = 1e9; /* (lx, lz): out of the left door */
    for (const b of A) { const x = (b[0] + b[1]) / 2, z = (b[2] + b[3]) / 2, o = (x - px) * lx + (z - pz) * lz, a = Math.abs((x - px) * tx + (z - pz) * tz) / l; if (o < 24 || o > 190 || a > 46 || !clear(x, z, 44)) continue; const s = Math.abs(o - want) + a * 0.5 - b[5] * 25; if (s < bs) { bs = s; best = b; } }
    if (!best) continue; const [x0, x1, z0, z1, h, sq] = best, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, fl = []; used.push([cx, cz]); nf++;
    if (sq) { const fx = Math.abs((px - cx) / w) > Math.abs((pz - cz) / d), sg = fx ? Math.sign(px - cx) : Math.sign(pz - cz), L = fx ? d : w; /* the wall that looks at us */
      for (let i = 0; i < 9; i++) { const u = (rnd() - 0.5) * (L - 5), y = h * (0.3 + rnd() * 0.62), k = 2.6 + rnd() * 3; fl.push([fx ? cx + sg * (w / 2 + 0.7) : cx + u, y, fx ? cz + u : cz + sg * (d / 2 + 0.7), k]); soot.push([fx ? cx + sg * (w / 2 + 0.12) : cx + u, y + k * 0.9, fx ? cz + u : cz + sg * (d / 2 + 0.12), fx ? sg * Math.PI / 2 : sg > 0 ? 0 : Math.PI, 0, 0, k * 1.6, k * 2.8, 1]); } }
    for (let i = 0; i < 5; i++) fl.push([cx + (rnd() - 0.5) * w * 0.55, h + 1.2, cz + (rnd() - 0.5) * d * 0.55, 4 + rnd() * 4]);
    ygSmoke(cx, h, cz, { w: 12 + rnd() * 6, h: 120 + rnd() * 80, n: 20, speed: 8, fl, near: 620 }); addEmitter(v3(fl[0][0], fl[0][1], fl[0][2]), 'fire', 2, 10); }
  /* and the whole city beyond: big slow columns to the west, where the door looks, from the river to 광화문 */
  for (const [x, z, w, h] of [[-300, -1250, 26, 330], [-330, -1900, 32, 420], [-260, -2450, 24, 300], [-340, -2900, 34, 460], [-280, -3400, 28, 340]].map((c) => [m10RX(c[1]) + c[0], c[1], c[2], c[3]])) { const y = Math.max(0, hgTopB(x, z)); ygSmoke(x, y, z, { w, h, n: 22, flames: 4, near: 1500 }); }
  for (const [q, d, w, h] of [[RT.sSta + 60, -300, 30, 380], [V4 - 260, -340, 28, 340], [V4 + 180, -330, 34, 420], [V4 + 420, -260, 26, 330]]) { const p = W(q, d); ygSmoke(p.x, Math.max(0, hgTopB(p.x, p.z)), p.z, { w, h, n: 22, flames: 4, near: 1500 }); }
  if (soot.length) { const m = kgM('gwScorch', { map: gwScorchT(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }); hgInst(new THREE.PlaneGeometry(1, 1), m, soot); }
  /* 서울광장: 시청 behind it alight, the grass burnt, what stood on it still burning; and the road down to 숭례문 and 서울역 */
  for (const [q, d, w, h] of [[V4 + 232, 78, 17, 230], [V4 + 215, 128, 12, 170], [V4 + 30, 150, 15, 210], [V4 + 150, -215, 15, 210], [V4 + 60, -200, 13, 180]]) { const p = W(q, d), y = Math.max(hgTopB(p.x, p.z), 0), fl = []; for (let i = 0; i < 8; i++) fl.push([p.x + (rnd() - 0.5) * 16, y + 1.2, p.z + (rnd() - 0.5) * 12, 4 + rnd() * 4.5]); ygSmoke(p.x, y, p.z, { w, h, n: 24, speed: 7, fl, near: 800 }); addEmitter(v3(p.x, y + 1, p.z), 'fire', 2.4, 12); }
  for (const [q, d, r, k] of [[56, 92, 0.7, 't'], [150, 118, 2.2, 't'], [92, 40, 0.5, 't'], [66, 54, 1.2, 'b'], [172, 60, -0.4, 't'], [80, 24, 0.9, 'c'], [104, 11, 1.7, 'c'], [134, -24, 0.2, 'b'], [108, -23, 0.9, 'c'], [160, -25, -0.6, 't'], [48, 12, 0.3, 't'], [10, 13, 1.9, 'c'], [-60, 12, 0.4, 'b'], [-130, 14, -0.8, 't'], [-190, 11, 0.6, 'c'], [-270, 14, 1.1, 't']]) { const p = W(V4 + q, d), y = rtAt(V4 + q).yaw + r; if (k === 't') tankWreck(p.x, p.z, y, true); else if (k === 'b') { busProp(p.x, p.z, y, 0x2f6a46, true); addEmitter(v3(p.x, 1.6, p.z), 'fire', 1.6, 12); addEmitter(v3(p.x, 3, p.z), 'smoke', 1.8, 2); } else carProp(p.x, p.z, y, 0x3a3f45, true, true); }
  for (let q = RT.sSta - 120, i = 0; q < V4 - 330; q += 74, i++) { const p = W(q, 11 + (i % 3) * 1.6), y = rtAt(q).yaw + i * 1.3; if (i % 3 === 0) tankWreck(p.x, p.z, y, true); else carProp(p.x, p.z, y, 0x3a3f45, true, true); }
  /* fires on the square itself, either side of where we set down, and the bus across the road */
  for (const [q, d, w, h, a, b] of [[92, 41, 7, 150, 5, 4], [78, 54, 5, 95, 11, 4], [166, 57, 7, 130, 9, 5], [134, -24, 7, 140, 9, 1.5], [44, 84, 8, 150, 8, 8]]) { const p = W(V4 + q, d), fl = [], Y = rtAt(V4 + q).yaw; for (let i = 0; i < 9; i++) { const u = (rnd() - 0.5) * a * 2, v = (rnd() - 0.5) * b, k = 1.8 + rnd() * 2.4; fl.push([p.x - Math.sin(Y) * u + Math.cos(Y) * v, k * 0.55 + 0.4, p.z - Math.cos(Y) * u - Math.sin(Y) * v, k]); } ygSmoke(p.x, 2.5, p.z, { w, h, n: 18, speed: 7, fl, near: 500 }); for (let i = 0; i < 3; i++) addEmitter(v3(fl[i][0], 0.6, fl[i][2]), 'fire', 1.7, 12); }
  { const m = kgM('gwScorch'), L = []; for (let i = 0; i < 16; i++) { const p = W(V4 + 40 + rnd() * 150, 34 + rnd() * 84), k = 8 + rnd() * 11; L.push([p.x, gwLawnY(p), p.z, rnd() * 6, 0, 0, k, 1, k]); } hgInst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, L); }
  console.log('PROBE burn ' + nf + ' houses');
}
/* the roof at a point, from the boxes themselves: the height map is not made yet while the city is being built */
function hgTopB(x, z) { let t = 0; for (const c of G.colliders) if (x > c.min.x && x < c.max.x && z > c.min.z && z < c.max.z && c.max.y < 200) t = Math.max(t, c.max.y); return t; }
/* the top of the paving or the grass there, whichever is drawn: a ray straight down on the ground */
function gwLawnY(p) { G.world.updateMatrixWorld(); const r = new THREE.Raycaster(v3(p.x, 3, p.z), v3(0, -1, 0), 0, 4), h = r.intersectObjects([G.world, G.staticRoot].filter(Boolean), true).find((q) => q.object.isMesh && !q.object.isInstancedMesh && q.face); return (h ? h.point.y : 0.3) + 0.05; }
