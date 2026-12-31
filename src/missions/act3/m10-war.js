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
