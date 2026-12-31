/* ---------------- vehicles ---------------- */
function makeDroneMesh() {
  const m = mat('drone', { color: 0x5a5f63, rough: 0.6 });
  const root = new THREE.Group(); part(root, 0.5, 0.4, 3.2, m, 0, 0, 0);
  const wing = new THREE.Mesh(new THREE.BufferGeometry(), m);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1.2, -2.4, 0, 1.4, 2.4, 0, 1.4], 3)); g.computeVertexNormals();
  const w = new THREE.Mesh(g, mat('droneW', { color: 0x5a5f63, side: THREE.DoubleSide })); root.add(w);
  const light = new THREE.Mesh(bg(0.12, 0.12, 0.12), basicMat('dronelight', 0xff3020)); light.position.set(0, -0.25, 1.4); root.add(light);
  return { root };
}

const _vwL = []; /* grid query scratch for wallOn / unwall */
/* four engines sound at a time, the nearest ones: each is a small synthesizer, and eight of them took a third of the audio thread. A clearly nearer
   engine takes the place of the farthest; its voice fades out over a tenth of a second */
function engineRoom(d2) {
  const L = (AU.loops || []).filter((l) => l.diesel); if (L.length < 4) return true; let w = null, wd = 0; for (const l of L) { const v = l.own; if (!v) continue; const d = v.pos.distanceToSquared(camera.position); if (d > wd) { wd = d; w = v; } }
  if (!w || wd < d2 * 1.7 || wd < 15 * 15) return false; w.snd.stop(); w.snd = null; return true;
}
/* the turret of a vehicle that blows up: thrown off its ring, it comes down askew with one edge on the deck (never hanging over it) and rocks to rest */
function turretToss(m) {
  const t = m.turret, y0 = t.position.y, x0 = t.position.x, z0 = t.position.z, r0 = t.rotation.y, b0 = m.barrel ? m.barrel.rotation.x : 0, tilt = rand(0.07, 0.17) * pick([-1, 1]), turn = rand(-0.55, 0.55), dx = -Math.sign(tilt) * rand(0.05, 0.22), dz = rand(-0.1, 0.3), rest = Math.sin(Math.abs(tilt)) * (m.ringR || 1.25) * 0.82, h = rand(0.7, 1.3), T = 0.95; let u = 0;
  G.updaters.push((dt) => { u += dt; const k = Math.min(1, u / T), rock = u > T ? Math.exp(-(u - T) * 5) * Math.sin((u - T) * 17) * 0.035 : 0;
    t.position.set(x0 + dx * k, y0 + rest * k + 4 * h * k * (1 - k), z0 + dz * k); t.rotation.y = r0 + turn * k; t.rotation.z = tilt * k + Math.sin(k * Math.PI) * tilt * 1.6 + rock; if (m.barrel) m.barrel.rotation.x = lerp(b0, -0.05, k); return u > T + 1.2; });
}
/* is the gun's line from a to b free of our own? Hulls of v's side anywhere along it; for our side, the men and the player too */
function fireClear(v, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dz); if (L < 1) return true;
  for (const w of G.vehicles) { if (w === v || !w.size || w.air || w.team !== v.team || !w.m.root.parent) continue; const px = w.pos.x - a.x, pz = w.pos.z - a.z, t = (px * dx + pz * dz) / (L * L); if (t < 0 || t > 1.02 || Math.abs(px * dz - pz * dx) / L > w.size[2] + 1) continue;
    if (a.y + dy * t > w.pos.y + w.size[1] * 2 + 0.35) continue; const c = Math.cos(w.yaw), s = Math.sin(w.yaw), ox = -px * c + pz * s, oz = -px * s - pz * c, ux = dx * c - dz * s, uz = dx * s + dz * c; let t0 = 0, t1 = 1; /* the segment against the hull's own box */
    for (const [o, u, h] of [[ox, ux, w.size[0] + 0.4], [oz, uz, w.size[2] + 0.4]]) { if (Math.abs(u) < 1e-6) { if (Math.abs(o) > h) { t0 = 2; break; } continue; } const p = (-h - o) / u, q = (h - o) / u; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 <= t1) return false; }
  if (v.team !== 'ally') return true;
  const man = (p) => { const px = p.x - a.x, pz = p.z - a.z, t = (px * dx + pz * dz) / (L * L); return t > 0 && t < 0.99 && Math.abs(px * dz - pz * dx) / L < 0.9 && a.y + dy * t < p.y + 2.1; };
  if (!P.ride && man(P.pos)) return false; for (const q of G.actors) if (q.alive && q.team === 'ally' && man(q.pos)) return false; return true;
}
class Vehicle {
  constructor(type, x, z, o = {}) {
    this.type = type; this.o = o; this.isVehicle = true; this.team = o.team || 'enemy';
    this.pos = v3(x, o.y ?? 0, z); this.yaw = o.yaw ?? 0; this.alive = true;
    this.hp = this.maxHp = o.hp ?? { acv: 400, tank: 600, apc: 320, truck: 180, heli: 600, aheli: 500, drone: 30, bmp: 380, car: 1e9, bus: 1e9, jeep: 150 }[type] ?? 300;
    this.path = o.path ? o.path.map((p) => (p.length === 3 ? v3(p[0], p[1], p[2]) : v3(p[0], 0, p[1]))) : null; this.pi = 0;
    this.speed = o.speed ?? (type === 'heli' || type === 'aheli' ? 22 : type === 'drone' ? 34 : 5);
    this.fireCd = rand(2, 4); this.mgCd = rand(1, 3); this.burst = 0; this.armed = o.armed ?? (this.team === 'enemy'); this.targetable = o.targetable ?? false;
    this.invuln = !!o.invuln; this.vel = v3();
    if (type === 'bmp' && this.team === 'ally') o.k808 = true; /* every carrier of ours is a K808: the old K21 hull is not used any more */
    if (type === 'tank' && this.team === 'ally' && o.k2 === undefined) o.k2 = true; /* every tank of ours is a K2; k9: true for the howitzers */
    let far = null; if (o.k9) { o.k2 = false; o.scale ??= 1; }
    let mesh;
    if (type === 'tank' && o.k600) { mesh = makeK600Mesh(); far = 'k600'; o.k2 = true; this.size = [1.9, 1.45, 4.1]; }
    else if (type === 'tank' && o.k2) { mesh = makeK2Mesh(); far = 'k2'; this.size = [1.8, 1.25, 3.75]; }
    else if (type === 'tank' && o.k9) { mesh = makeK9Mesh(o); far = 'k9'; this.size = [1.7, 1.6, 3.55]; }
    else if (type === 'tank' && this.team === 'enemy' && !o.spg && t90Foe()) { mesh = makeT90Mesh({ dark: !!o.command }); far = 't90' + (o.command ? 1 : 0); this.size = [1.85, 1.35, 3.43]; } /* the Russians' and the Chinese missions' tanks are all T-90Ms; only the 2031 Pyongyang guard keeps the older hull */
    else if (type === 'tank') { mesh = makeTankMesh(o.color ?? (this.team === 'enemy' ? 0x6a6e66 : 0x4f5539), false, { command: o.command, style: this.team === 'ally' ? 'ally' : undefined }); this.size = [1.9, 1.4, 3.5]; }
    else if (type === 'apc' && this.team === 'enemy') { mesh = makeBMP3Mesh(); far = 'bmp3'; this.size = [1.6, 1.25, 3.45]; } /* the old wheeled hull is gone: their carriers are all BMP-3s */
    else if (type === 'apc') { mesh = makeTankMesh(o.color ?? (this.team === 'enemy' ? 0x6d716a : 0x4f5539), true); this.size = [1.5, 1.4, 3.3]; }
    else if (type === 'bmp') { mesh = this.team === 'ally' ? (o.k808 ? makeK808Mesh(undefined, !!o.real) : makeK21Mesh()) : makeBMP3Mesh(); if (this.team !== 'ally') far = 'bmp3'; this.size = o.k808 ? (o.real ? [1.45, 1.1, 3.7] : [1.45, 1.4, 3.55]) : [1.6, 1.25, 3.45]; }
    else if (type === 'acv') { mesh = o.acvMesh || makeACV(o.color ?? 0x5b6150, o.num || ''); this.size = [1.55 / VSCALE, 1.3 / VSCALE, 4.6 / VSCALE]; }
    else if (type === 'truck' && this.team === 'ally') { mesh = makeKiaTruck({ canvas: o.canvas }); far = 'kia' + (o.canvas === false ? 0 : 1); this.size = [1.25, 1.55, 3.72]; }
    else if (type === 'truck') { mesh = makeKamaz({ canvas: o.canvas, rocket: o.rocket, lay: o.lay, train: o.train }); far = 'kamaz' + (o.rocket ? 'r' + (o.lay || 0) + ':' + (o.train || 0) : o.canvas === false ? 0 : 1); this.size = [1.28, 1.6, 3.92]; }
    else if (type === 'aheli' && this.team === 'enemy') { mesh = airPool('hind').pop() || makeHindMesh(); this.size = mesh.size.slice(); this.air = true; } /* every gunship of theirs is the Mi-24 */
    else if (type === 'aheli' && this.team === 'ally') { mesh = usCobra() ? makeSuperCobra() : makeApache(); this.size = mesh.size.slice(); this.air = true; }
    else if (type === 'heli' && this.team === 'ally') { mesh = makeBlackHawkMesh(o.livery || 'rok', o.men); this.size = mesh.size.slice(); this.air = true; }
    else if (type === 'heli' || type === 'aheli') { mesh = makeHeliMesh(o.color ?? (this.team === 'enemy' ? 0x50555a : 0x3e4336), type === 'aheli', !!o.openDoor); this.size = [1.4, 1.2, 4]; this.air = true; }
    else if (type === 'drone') { mesh = makeDroneMesh(); this.size = [1.2, 0.4, 1.5]; this.air = true; }
    else if (type === 'bus') { mesh = makeElecCity(o.color ?? 0x2f6a46); far = 'bus' + (o.color ?? 0); this.size = [1.3, 1.6, 5.5]; }
    else mesh = { root: o.mesh || new THREE.Group() };
    // real-size meshes keep their sizes; o.scale resizes a VSCALE mesh to a given scale (real scale ≈ 1.05)
    if (o.scale && mesh.root) { mesh.root.scale.setScalar(o.scale); if (this.size) this.size = this.size.map((v) => v * o.scale); }
    else if (!this.air && this.size && type !== 'drone' && !o.k2 && !o.real) this.size = this.size.map((v) => v * VSCALE);
    if (this.team === 'enemy' && !mesh.gun && type !== 'drone' && type !== 'car' && type !== 'bus' && !o.noMark) { // national markings on both flanks (the Mi-24 carries its own)
      const ru = (far || '').startsWith('t90') || far === 'bmp3' || ((far || '').startsWith('kamaz') && hindFoe()) || (type === 'aheli') || foeStyle() === 'enemy2'; const sc = mesh.root.scale.x || 1; const bb = new THREE.Box3(), tb = new THREE.Box3(); mesh.root.updateMatrixWorld(true);
      mesh.root.traverse((c) => { if (!c.isMesh) return; tb.setFromObject(c); const sx = tb.max.x - tb.min.x, sz = tb.max.z - tb.min.z; if (sx < 0.35 && sz < 0.35) return; bb.union(tb); }); // ignore antennas and other thin bits
      const H = (bb.max.y - bb.min.y) / sc, lowX = []; mesh.root.traverse((c) => { if (!c.isMesh) return; tb.setFromObject(c); if ((tb.min.y + tb.max.y) / 2 < bb.min.y + (bb.max.y - bb.min.y) * 0.5) lowX.push(Math.max(Math.abs(tb.max.x), Math.abs(tb.min.x))); });
      const hx = (this.air && lowX.length ? Math.max(...lowX) : Math.max(Math.abs(bb.max.x), Math.abs(bb.min.x))) / sc + 0.04, y = bb.min.y / sc + H * (this.air ? 0.5 : 0.36), s0 = Math.min(0.85, H * 0.24), at = mesh.mark; /* mark: [x, y, z, size], a flat place of its own */
      for (const sx of [-1, 1]) { const d = new THREE.Mesh(INSIG.plane, ru ? INSIG.ru() : INSIG.star()); d.position.set(sx * (at ? at[0] : this.air ? hx * 1.02 : hx), at ? at[1] : y, at ? at[2] : this.air ? 0.4 : 0.6); d.rotation.y = sx * Math.PI / 2; { const q = at ? at[3] : s0; d.scale.set(ru ? q * 1.05 : q, ru ? q * 0.7 : q, 1); } mesh.root.add(d); } }
    if (far) { vehFar(mesh, far); if (o.command) t90Command(mesh); } this.m = mesh; mesh.root.position.copy(this.pos); mesh.root.rotation.y = this.yaw; G.world.add(mesh.root);
    mesh.root.traverse((c) => { if (c.isMesh) c.castShadow = !(c.material && c.material.transparent); }); /* see-through parts (the rotor disc) threw a solid round shadow */
    if (!this.air && o.collide !== false) this.col = addCollider(0, 0, 0, 0, 0, 0, { dyn: true, ref: this });
    if (!this.air) this.pos.y = o.y ?? G.groundAt(x, z);
    else if (type !== 'drone') this.pos.y = o.y ?? (this.path && this.path[0] && this.path[0].y > 0 ? this.path[0].y : this.pos.y); /* an aircraft with no height given starts at its route's height, not on the ground (it used to rise out of the street) */
    this.syncCol();
    if (type === 'tank' || type === 'apc' || type === 'bmp' || type === 'acv' || type === 'truck' || type === 'bus') this.sndKind = type === 'tank' || type === 'apc' || (type === 'bmp' && !o.k808) ? 'diesel-t' : 'diesel'; /* made when it comes within earshot, dropped when it leaves (below): dozens of silent engines running all the time choked the audio (2026-12-16) */
    if (this.air && type !== 'drone') this.snd = makeLoop('rotor');
    if (this.air && this.m && this.m.root.userData.fly) this.m.root.userData.veh = true; /* the guard: in its own steering while it follows a path (vehAir), else lifted on top of wherever it was put (flyGuardTick after the vehicles) */
    if (type === 'drone') this.snd = makeLoop('engine');
    G.vehicles.push(this);
  }
  /* two ground vehicles can never share space: sample this hull at nose, middle and tail; any sample inside another hull pushes the
     two apart along the shallower axis; smashable props in the way are knocked aside */
  /* two waypoints beside an obstacle: level with its rear, then past its front. At speed the first is put far enough ahead for an
     easy lane change; the old waypoints the detour carries us past are dropped, or we would turn back for them and circle */
  planDetour(blk, bf, bl, fx, fz, early) {
    const off = this.size[0] + blk.eL + 1.8 + Math.min(4, this.detours - 1), f1 = early ? -(blk.eF + this.size[2] * 0.4) : Math.max(-(blk.eF + this.size[2] * 0.6), -bf + 4), f2 = blk.eF + this.size[2] + (early ? 6 : 2);
    // the lane we would swing into must be clear from just behind us to past the obstacle (at speed this is a lane change, not a crawl)
    const clear = (sd) => { const px = -fz * sd, pz = fx * sd, tx = blk.pos.x + px * off, tz = blk.pos.z + pz * off, tl = (tx - this.pos.x) * fz - (tz - this.pos.z) * fx;
      for (const v of G.vehicles) { if (v === this || v === blk || v.air || !v.size || v.type === 'drone' || (!v.alive && v.pos.y > 3)) continue; const rx = v.pos.x - this.pos.x, rz = v.pos.z - this.pos.z, f = rx * fx + rz * fz;
        if (f < -(this.size[2] + v.size[2] + (early ? 8 : 2)) || f > bf + f2 + v.size[2] + 4) continue; const lat = rx * fz - rz * fx; if (Math.abs(lat - tl) < this.size[0] + Math.max(v.size[0], v.size[2] * 0.5) + 0.8) return false; }
      return !this.wallOn(this.pos.x, this.pos.z, tx + fx * f1, tz + fz * f1) && !this.wallOn(tx + fx * f1, tz + fz * f1, tx + fx * f2, tz + fz * f2); };
    // a side that runs into a wall, a container stack or a building is never taken, however clear of traffic it is
    const solid = (sd) => { const tx = blk.pos.x - fz * sd * off, tz = blk.pos.z + fx * sd * off; return this.wallOn(this.pos.x, this.pos.z, tx + fx * f1, tz + fz * f1) || this.wallOn(tx + fx * f1, tz + fz * f1, tx + fx * f2, tz + fz * f2); };
    let side = (bl > 0 ? -1 : 1) * (this.detours % 2 ? 1 : -1); if (!clear(side)) { if (clear(-side)) side = -side; else if (early) return false; else if (solid(side)) { if (solid(-side)) return false; side = -side; } }
    /* the way back onto the route has to be clear as well: a detour out through a gap in the median must not come back across it */
    const plan = (sd) => { const px = -fz * sd, pz = fx * sd, a1 = v3(blk.pos.x + px * off + fx * f1, 0, blk.pos.z + pz * off + fz * f1), a2 = v3(blk.pos.x + px * off + fx * f2, 0, blk.pos.z + pz * off + fz * f2);
      let j = this.pi; while (j < this.path.length - 1 && j - this.pi < 12) { const q = this.path[j], dx = q.x - blk.pos.x, dz = q.z - blk.pos.z; if (dx * fx + dz * fz < f2 && dx * dx + dz * dz < (f2 + 25) ** 2) j++; else break; }
      const nx = this.path[j]; return { a1, a2, j, ok: !nx || !this.wallOn(a2.x, a2.z, nx.x, nx.z) }; };
    let pl = plan(side); if (!pl.ok && G.strictDetour) { if (clear(-side) || (!early && !solid(-side))) { const p2 = plan(-side); if (!p2.ok) return false; pl = p2; } else return false; } /* per mission (수도: a median with gaps in it); in narrow streets the strict check left nowhere to go and the column waited for ever */
    this.path.splice(this.pi, pl.j - this.pi, pl.a1, pl.a2); return true;
  }
  /* does the strip a hull sweeps from (ax,az) to (bx,bz) cross anything solid and tall (walls, container stacks, buildings)? */
  wallOn(ax, az, bx, bz) {
    const hw = this.size[0] + 0.25, /* a wider margin here left narrow streets (남쪽으로) with no way round anything: vehicles waited for ever */ x0 = Math.min(ax, bx) - hw, x1 = Math.max(ax, bx) + hw, z0 = Math.min(az, bz) - hw, z1 = Math.max(az, bz) + hw, L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 1.2));
    for (const c of colsIn(x0, z0, x1, z1, _vwL)) { if (c.max.x < x0 || c.min.x > x1 || c.max.z < z0 || c.min.z > z1) continue;
      for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (x + hw < c.min.x || x - hw > c.max.x || z + hw < c.min.z || z - hw > c.max.z) continue;
        const gy = G.groundAt(x, z); if (c.max.y > gy + 0.8 && c.min.y < gy + 2.2) return true; } } // low barriers count too: a median or a jersey wall is never driven over
    return false;
  }
  /* never inside a wall: whatever pushed us there (a detour's way back, a shove from another hull), a tall fixed obstacle — a wall, a noise
     barrier, a pier, a building, a container stack — pushes the hull back out along its shallower side. Low things (kerbs, sandbags,
     wrecks a tank shoves) and anything overhead (bridge decks) are left to the path planning */
  unwall() {
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = -fz, rz = fx, L = this.size[2] * 0.92, W = this.size[0] * 0.92;
    const x0 = this.pos.x - L - W, x1 = this.pos.x + L + W, z0 = this.pos.z - L - W, z1 = this.pos.z + L + W, gy = this.pos.y;
    for (const c of colsIn(x0, z0, x1, z1, _vwL, true)) { if (c.max.x < x0 || c.min.x > x1 || c.max.z < z0 || c.min.z > z1 || c.max.y < gy + 1.6 || c.min.y > gy + 1.5 || c.ghost) continue;
      let px = 0, pz = 0, hit = false;
      for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, 0, 1]) { const sx = this.pos.x + fx * L * a + rx * W * b, sz = this.pos.z + fz * L * a + rz * W * b;
        if (sx <= c.min.x || sx >= c.max.x || sz <= c.min.z || sz >= c.max.z) continue; hit = true;
        const dxa = c.max.x - sx, dxb = sx - c.min.x, dza = c.max.z - sz, dzb = sz - c.min.z, mx = dxa < dxb ? dxa : -dxb, mz = dza < dzb ? dza : -dzb;
        if (Math.abs(mx) < Math.abs(mz)) { if (Math.abs(mx) > Math.abs(px)) px = mx; } else if (Math.abs(mz) > Math.abs(pz)) pz = mz; }
      if (hit) { this.pos.x += px; this.pos.z += pz; this.cs = (this.cs || 0) * 0.85; this.wallT = G.time; }
    }
  }
  unoverlap() {
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), L = Math.max(0, this.size[2] - this.size[0]), w = this.size[0] * 0.85;
    for (const v of G.vehicles) { if (v === this || v.air || !v.size || v.type === 'drone' || (!v.alive && v.pos.y > 3)) continue; const shove = !v.alive && this.type === 'tank';
      const dx0 = this.pos.x - v.pos.x, dz0 = this.pos.z - v.pos.z; if (dx0 * dx0 + dz0 * dz0 > (this.size[2] + v.size[2] + 2) ** 2) continue;
      const vf = [-Math.sin(v.yaw), -Math.cos(v.yaw)], vr = [-vf[1], vf[0]];
      for (const k of [-1, 0, 1]) { const px = this.pos.x + fx * L * k, pz = this.pos.z + fz * L * k, a = (px - v.pos.x) * vf[0] + (pz - v.pos.z) * vf[1], b = (px - v.pos.x) * vr[0] + (pz - v.pos.z) * vr[1];
        const pa = v.size[2] + w - Math.abs(a), pb = v.size[0] + w - Math.abs(b); if (pa <= 0 || pb <= 0) continue; if (v === this.avoid) this.avoid = null; // touching what we meant to pass: brake for it again
        let mx, mz;
        // a tank meeting a wreck shoves it off its line sideways (and twists it a little) rather than bulldozing it down the road
        if (shove) { const sx = -fz, sz = fx, sd = Math.sign((v.pos.x - this.pos.x) * sx + (v.pos.z - this.pos.z) * sz) || 1, m = Math.min(pa, pb, 0.06);
          v.pos.x += sx * sd * m; v.pos.z += sz * sd * m; v.yaw += sd * m * 0.08 * (a > 0 ? 1 : -1); v.m.root.rotation.y = v.yaw; this.cs = (this.cs || 0) * 0.985; v.m.root.position.copy(v.pos); v.syncCol();
          if (Math.random() < 0.04) FX.dust(v.pos.clone().add(v3(rand(-1, 1), 0.5, rand(-1, 1))), 3, [0.4, 0.38, 0.35], 0.5); if (Math.random() < 0.01) SFX.impact?.(v.pos); continue; }
        if (pa < pb) { const s = Math.sign(a) || 1; mx = vf[0] * pa * s; mz = vf[1] * pa * s; } else { const s = Math.sign(b) || 1; mx = vr[0] * pb * s; mz = vr[1] * pb * s; }
        const share = shove ? 0.1 : !v.alive || v.o.anchor || v.invuln && !this.invuln ? 1 : this.o.anchor ? 0 : 0.5; this.pos.x += mx * share; this.pos.z += mz * share; v.pos.x -= mx * (1 - share); v.pos.z -= mz * (1 - share);
        const ahead = (v.pos.x - this.pos.x) * fx + (v.pos.z - this.pos.z) * fz > this.size[2] * 0.5; this.cs = (this.cs || 0) * (shove ? 0.985 : ahead ? 0.6 : 0.96); /* nose-on stops us; a scrape along a side only slows us */ v.cs = (v.cs || 0) * 0.8; if (shove && Math.random() < 0.04) FX.dust(v.pos.clone().add(v3(rand(-1, 1), 0.5, rand(-1, 1))), 3, [0.4, 0.38, 0.35], 0.5); v.m.root.position.copy(v.pos); v.syncCol(); } }
    if (G.smash && (this.cs || 0) > 0.8) for (const s of G.smash) { if (s.hit) continue; const dx = s.x - this.pos.x, dz = s.z - this.pos.z; if (dx * dx + dz * dz > (this.size[2] + s.r + 1) ** 2) continue;
      const a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx); if (a > -this.size[2] * 0.5 && a < this.size[2] + s.r && b < this.size[0] + s.r) smashIt(s, this); }
  }
  /* weight on the suspension: the nose dips under braking and lifts under power, the hull leans out of a turn, the road hums through it.
     applied as a change on top of whatever tilt a mission has put on the hull, so scripted sinking or toppling still works */
  /* the point an aircraft chases along its path (see the path follow): Lc ahead of where it is abreast of the leg it is on (A to the
     point p), round the corner onto the next leg if that is closer; v = how fast it may go now so the coming corner stays within the bank */
  pursue(p, d) {
    const P = this.path, n = P.length, i = this.pi, loop = !!this.o.loop;
    if (this._pp !== P) { this._pp = P; this._a0 = this.pos.clone(); this._lap = false; } if (i === 0 && this._pi0 > 0 && loop) this._lap = true; this._pi0 = i;
    const A = i > 0 ? P[i - 1] : loop && this._lap ? P[n - 1] : this._a0, C = i + 1 < n ? P[i + 1] : loop && n > 1 ? P[0] : null;
    const abx = p.x - A.x, abz = p.z - A.z, L = Math.hypot(abx, abz), sp = Math.max(this.cs || 0, Math.hypot(this.vel.x, this.vel.z), 1), Lc = clamp(sp * 1.6, 10, 80);
    let s = L > 0.5 ? ((this.pos.x - A.x) * abx + (this.pos.z - A.z) * abz) / L : L; const passed = !!C && L > 0.5 && s >= L - 0.5 && d < Lc * 1.5; s = clamp(s, 0, L);
    const rem = s + Lc - L; let x, y, z;
    if (rem <= 0) { const k = (s + Lc) / Math.max(L, 1e-3); x = A.x + abx * k; y = A.y + (p.y - A.y) * k; z = A.z + abz * k; }
    else if (!C) { x = p.x; y = p.y; z = p.z; }
    else { const bcx = C.x - p.x, bcz = C.z - p.z, M = Math.hypot(bcx, bcz) || 1, k = Math.min(1, rem / M); x = p.x + bcx * k; y = p.y + (C.y - p.y) * k; z = p.z + bcz * k; }
    let v = 1e9; if (C && L > 0.5) { const m = Math.hypot(C.x - p.x, C.z - p.z) || 1, th = Math.acos(clamp((abx * (C.x - p.x) + abz * (C.z - p.z)) / (L * m), -1, 1));
      if (th > 0.15) { const R = Math.max(8, Lc / (2 * Math.sin(Math.min(th, 2.8) / 2))), vc = Math.max(6, Math.sqrt(5.66 * R)), dist = Math.max(0, L - s - Lc * 0.5); v = Math.sqrt(vc * vc + 2 * 3 * dist); } }
    return { x, y, z, v, Lc, passed };
  }
  bodySway(dt, moving) {
    const m = this.m, r = m.root; if (r.rotation.order !== 'YXZ') r.rotation.order = 'YXZ';
    const cs = this.cs || 0, heavy = this.type === 'tank' ? 0.55 : this.type === 'bmp' || this.type === 'acv' || this.type === 'apc' ? 0.8 : 1;
    const a = dt > 0 ? (cs - (this.swCs ?? cs)) / dt : 0, yr = dt > 0 ? angDiff(this.swYaw ?? this.yaw, this.yaw) / dt : 0; this.swCs = cs; this.swYaw = this.yaw;
    const K = G.swayMul || 1; /* per mission: how hard the weight shows (1 = as everywhere) */
    const tp = clamp(a * 0.016 * heavy * K, -0.055 * K, 0.03 * K), tr = clamp(-yr * cs * 0.011 * heavy * K, -0.06 * K, 0.06 * K);
    this.swP = damp(this.swP || 0, tp, a < 0 ? 7 : 4, dt); this.swR = damp(this.swR || 0, tr, 3.5, dt);
    // per mission: the hull follows the slope under it (off a landing craft's ramp, up a beach), sampled nose and tail
    if (G.vehSlope) { const L = Math.max(1.5, this.size[2] * 0.8), fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), gy = (x, z) => this.o.yFn ? this.o.yFn(x, z) : G.groundAt(x, z);
      const sl = clamp(Math.atan2(gy(this.pos.x + fx * L, this.pos.z + fz * L) - gy(this.pos.x - fx * L, this.pos.z - fz * L), 2 * L), -(G.vehSlope === true ? 0.4 : G.vehSlope), G.vehSlope === true ? 0.4 : G.vehSlope); this.swS = damp(this.swS ?? sl, sl, 5, dt);
      /* G.vehSlope as a number: real hills, up to that angle (rad), and it leans across the slope too */
      if (G.vehSlope !== true) { const W = Math.max(1, this.size[0] * 0.8), sr = clamp(Math.atan2(gy(this.pos.x - fz * W, this.pos.z + fx * W) - gy(this.pos.x + fz * W, this.pos.z - fx * W), 2 * W), -0.3, 0.3); this.swL = damp(this.swL ?? sr, sr, 5, dt); } }
    const hum = Math.min(1, cs / 9) * Math.sqrt(K), t = G.time + (this.vid || this.pos.x * 0.37);
    const p = this.swP + (this.swS || 0) + (Math.sin(t * 21.7) * 0.0016 + Math.sin(t * 13.1) * 0.0012) * hum * heavy, rl = this.swR + (this.swL || 0) + Math.sin(t * 17.3) * 0.0014 * hum * heavy;
    r.rotation.x += p - (this.swAp || 0); r.rotation.z += rl - (this.swAr || 0); this.swAp = p; this.swAr = rl;
    if (moving || cs > 0.2) r.position.y += (Math.sin(t * 29) * 0.012 + Math.sin(t * 11.3) * 0.008) * hum;
  }
  syncCol() {
    if (!this.col) return; const [hx, hy, hz] = this.size; const c = Math.abs(Math.cos(this.yaw)), s = Math.abs(Math.sin(this.yaw));
    setColliderFromBox(this.col, this.pos.x, this.pos.y + hy, this.pos.z, hx * c + hz * s, hy, hx * s + hz * c);
  }
  hurt(dmg, kind, src) {
    if (!this.alive || this.invuln) return;
    if (kind === 'hmg') { if (this.type === 'tank' || this.type === 'bus') return; dmg *= this.type === 'bmp' || this.type === 'apc' ? 0.3 : this.air ? 0.6 : 1; }
    if (kind === 'bullet') { if (this.type === 'tank' || this.type === 'apc' || this.type === 'bmp' || this.type === 'acv' || this.type === 'bus') return; dmg *= this.air ? 0.35 : 0.5; }
    this.hp -= dmg; if (this.o.onHurt) this.o.onHurt(this, dmg, kind);
    if (this.hp <= 0) this.die(src);
  }
  die(src) {
    this.alive = false; this.cs = 0; this.diedAt = G.time;
    explode(this.pos.clone().add(v3(0, 1.2, 0)), { radius: 7, dmg: 120, vdmg: 0, size: this.type === 'drone' ? 0.7 : 1.6, src: this });
    if (this.type !== 'drone') addEmitter(this.pos.clone().add(v3(0, 1.5, 0)), 'fire', 1.3, 25, this.air ? 2 : 90);
    if (this.type !== 'drone' && !this.air) addEmitter(this.pos.clone().add(v3(0, 2.5, 0)), 'smoke', 0.8, 3, 120);
    const burnt = mat('burnt', { color: 0x1d1b19, rough: 1 });
    this.m.root.traverse((c) => { if (!c.isMesh) return; if (c.material.transparent) { c.visible = false; return; } if (c.material !== basicMat('dronelight', 0xff3020)) c.material = burnt; });
    if (this.m.turret && (this.type === 'tank' || this.type === 'bmp')) turretToss(this.m);
    if (this.snd) this.snd.stop();
    if (this.air && this.m) this.m.root.userData.noGuard = true; /* going down: meant to hit */
    if (this.air && this.type !== 'drone') { /* a helicopter hit: a fireball, and it goes on flying the way it was going while it falls, spinning up as the tail goes,
         trailing fire and black smoke all the way down, so it can be followed from far off */
      this.falling = true; const fv = (this.fl && this.fl.v.lengthSq() > 1 ? this.fl.v : this.vel).clone(); fv.y = Math.min(fv.y, 0) - 1; this.vel.copy(fv.clampLength(0, 45)); this.spinR = rand(0.6, 1.2) * pick([-1, 1]); this.fallT = 0;
      explode(this.pos.clone().add(v3(0, 1, 0)), { noPlayer: true, size: 3.2, dmg: 0, vdmg: 0, radius: 1 }); flashLight(this.pos.clone(), 0xffa050, 120, 90, 0.4);
      this.trail = [addEmitter(this.pos.clone(), 'smoke', 1.6, 14, 30), addEmitter(this.pos.clone(), 'fire', 1.2, 30, 30)]; }
    else if (this.air) { this.falling = true; this.vel.set(rand(-4, 4), -2, rand(-4, 4)); }
    if (src === PT || src === 'player') { addKillFeed(this.type === 'tank' ? '전차 격파' : this.type === 'apc' || this.type === 'bmp' ? '장갑차 격파' : this.type === 'drone' ? '드론 격추' : this.air ? '헬기 격추' : '차량 파괴'); G.stats.kills++;
      const ls = G.lastShot; if (ls && G.time - ls.t < 8 && ['rpg', 'atgm', 'sam'].includes(ls.id) && this.type !== 'drone' && this.type !== 'truck') squadOnArmorKill(this); } // our own rocket, not an air strike
    if (this.o.onDeath) this.o.onDeath(this);
  }
  remove() { G.world.remove(this.m.root); if (this.col) { removeCollider(this.col); } if (this.snd) this.snd.stop(); const i = G.vehicles.indexOf(this); if (i >= 0) G.vehicles.splice(i, 1); }
  findTarget() {
    if (this.o.target === 'player') return P.alive ? PT : null;
    const rng = this.o.range || (this.team === 'enemy' && !this.air ? 85 : 160); let best = null, bd = rng, blind = null, blindD = 1e9; const from = this.pos.clone().add(v3(0, this.air ? -1 : 3.4, 0));
    const allyV = G.vehicles.filter((v) => v.alive && v.team === 'ally' && !v.air && v.type !== 'bus' && v.type !== 'truck');
    const cand = this.o.target === 'veh' ? allyV : this.o.target === 'allies' ? [...G.actors.filter((a) => a.alive && a.team === 'ally' && !a.hero), ...allyV] : this.team === 'enemy' ? [PT, ...G.actors.filter((a) => a.alive && a.team === 'ally'), ...allyV] : G.actors.filter((a) => a.alive && a.team === 'enemy').concat(G.vehicles.filter((v) => v.alive && v.team === 'enemy' && !v.air));
    for (const t of cand) {
      if (t.isPlayer && !P.alive) continue;
      const tp = t.isPlayer ? P.eyePos : t.isVehicle ? t.pos.clone().setY(t.pos.y + 2.2) : t.chest(v3());
      if ((this.type === 'tank' || this.type === 'bmp') && this.m.turret && !fireClear(this, from.clone().setY(this.pos.y + 2.1), tp)) continue; /* one of our own is in the way: somebody else, or nobody for now */
      let d = from.distanceTo(tp); if (t.isPlayer) d *= 0.7; if (t.isVehicle && (this.type === "tank" || this.type === "bmp")) d *= 0.55;
      if (d < bd) { if (hasLOS(from, tp, [this, t])) { bd = d; best = t; } else if (!blind || d < blindD) { blind = t; blindD = d; } }
    }
    // nothing in sight: keep shelling the nearest known position (armour does not sit quietly behind cover)
    this.tgtBlind = !best && !!blind && blindD < rng * 0.7;
    return best || (this.tgtBlind ? blind : null) || (this.o.suppress && this.team === 'ally' ? this.o.suppress(this) : null);
  }
  update(dt) {
    const m = this.m;
    if (!this.alive) {
      if (this.falling) { this.fallT = (this.fallT || 0) + dt; this.vel.y -= (this.trail ? 6.5 : 9.8) * dt; this.vel.x *= 1 - dt * 0.15; this.vel.z *= 1 - dt * 0.15; this.pos.addScaledVector(this.vel, dt);
        if (this.trail) { this.spinR += Math.sign(this.spinR) * dt * 2.2; m.root.rotation.y += dt * this.spinR; m.root.rotation.x = Math.min(0.5, this.fallT * 0.12); m.root.rotation.z = Math.sin(this.fallT * 2) * 0.25; for (const e of this.trail) if (e && e.pos) e.pos.copy(this.pos); if (m.rotor) m.rotor.rotation.y += dt * 8; }
        else m.root.rotation.y += dt * 3;
        const gy = G.groundAt(this.pos.x, this.pos.z), roof = this.trail && G.colliders ? rayWorld(this.pos.clone().add(v3(0, 1, 0)), v3(0, -1, 0), 2.5) : null;
        if (this.pos.y <= gy + 0.5 || (roof && roof.c)) { if (!(roof && roof.c)) this.pos.y = gy + 0.5; this.falling = false;
          if (this.trail) { for (const e of this.trail) if (e) e.life = 0.01; this.trail = null; explode(this.pos.clone(), { radius: 10, dmg: 80, size: 3.6, noPlayer: this.pos.distanceTo(P.pos) > 14 }); SFX.explosion(this.pos, 2.4); flashLight(this.pos.clone().add(v3(0, 3, 0)), 0xff9040, 160, 110, 0.6);
            for (let i = 0; i < 20; i++) particle({ add: true, x: this.pos.x, y: this.pos.y + 1, z: this.pos.z, vx: rand(-12, 12), vy: rand(4, 16), vz: rand(-12, 12), life: rand(0.6, 1.6), size: rand(0.8, 2), size1: 3, color: [1, 0.6, 0.25], drag: 1, grav: 9.8 });
            addEmitter(this.pos.clone().add(v3(0, 1, 0)), 'fire', 1.8, 30, 90); addEmitter(this.pos.clone().add(v3(0, 3, 0)), 'smoke', 2.2, 4, 150); }
          else if (this.type !== 'drone') { explode(this.pos.clone(), { radius: 8, dmg: 80, size: 1.8 }); addEmitter(this.pos.clone().add(v3(0, 1, 0)), 'fire', 1.4, 25, 60); addEmitter(this.pos.clone().add(v3(0, 2, 0)), 'smoke', 1, 3, 90); } else this.remove(); } m.root.position.copy(this.pos); }
      return;
    }
    // path follow
    let moving = false;
    if (this.air && m.root.userData.veh) { const own = !!(this.path && this.pi < this.path.length && !this.stopped), f = m.root.userData.fly;
      if (own && !m.root.userData.flyOwn && f && f.off > 0) { this.pos.y += f.off; f.off = f.ov = 0; } /* handing over from the lift to its own steering, at the same height */
      m.root.userData.flyOwn = own; }
    if (this.path && this.pi < this.path.length && !this.stopped) {
      const p = this.path[this.pi]; if (this.air && this.liftP !== p) { this.liftP = p; flySegLift(this, p); } const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const dy = this.air ? p.y - this.pos.y : 0; const d = Math.hypot(dx, dz, dy);
      /* an aircraft flies the path, not from point to point (9-4 step 7-3): it chases a point a speed-dependent distance ahead along it,
         so it turns onto the next leg before the corner instead of overshooting it, slows beforehand to what ~30 degrees of bank can turn,
         and hands over to the next point once it is abreast of this one */
      let cx = dx, cy = dy, cz = dz, cd = d, pur = null; if (this.air && this.type !== 'drone' && !G.oldTurn && !this.o.direct) { pur = this.pursue(p, d); cx = pur.x - this.pos.x; cy = pur.y - this.pos.y; cz = pur.z - this.pos.z; cd = Math.hypot(cx, cy, cz) || 1; }
      if (d < (this.air ? 4 : 2) || (pur && pur.passed)) { this.pi++; if (this.pi >= this.path.length) { if (this.o.loop) this.pi = 0; else if (this.o.onArrive) this.o.onArrive(this); } }
      else {
        if (!this.air && this.o.yieldPeople !== false) { const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); let block = false; const reach = this.size[2] + 2.5;
          for (const a of G.actors) { if (!a.alive || this.team === 'enemy' || (a.team !== 'civ' && !a.hero)) continue; const rx = a.pos.x - this.pos.x, rz = a.pos.z - this.pos.z; const f = rx * fx + rz * fz; if (f > 0 && f < reach && Math.abs(rx * fz - rz * fx) < this.size[0] + 0.8) { block = true; break; } }
          if (this.team === 'ally') { const rx = P.pos.x - this.pos.x, rz = P.pos.z - this.pos.z; const f = rx * fx + rz * fz; if (f > 0 && f < reach && Math.abs(rx * fz - rz * fx) < this.size[0] + 0.8) block = true; }
          if (block) { this.yieldT = (this.yieldT || 0) + dt; if (this.yieldT > 2.5) { block = false; if (this.yieldT > 4.5) this.yieldT = 0; } } else this.yieldT = 0;
          this.yielding = block; }
        if (!this.yielding || this.air) {
        const vh = Math.hypot(this.vel.x, this.vel.z), want = pur ? (vh > 8 ? Math.atan2(-this.vel.x, -this.vel.z) : Math.atan2(-cx, -cz)) : Math.atan2(-dx, -dz), cs0 = Math.abs(this.cs || 0), /* flying: the nose on where she is going (her velocity), on the aim point only when slow */ tracked = this.type === 'tank' || this.type === 'apc' || (this.type === 'bmp' && !this.o.k808);
        /* how fast it can swing round: aircraft freely; tracked vehicles pivot on the spot but slowly (one track forward, one back);
           wheeled ones only as fast as they roll (a turning circle about 5 m), so standing still they barely turn at all */
        const turn = G.oldTurn ? (this.air ? 1.2 : this.type === 'tank' ? 0.6 : 1.0) : this.air ? 1.2 : tracked ? (cs0 < 1.5 ? 0.35 : 0.6) : clamp(cs0 / 5, 0.07, 1.0); /* G.oldTurn: the old fixed rates, for comparison runs */
        let dyaw; if (this.air) { const ys = this.ys || (this.ys = { x: 0, v: 0 }), tr = pur ? Math.min(turn, 5.66 / Math.max(cs0, 4.7) + 0.08) : turn; /* a coordinated turn: no faster than ~30 degrees of bank allows at this speed */ dyaw = haSpring(ys, clamp(angDiff(this.yaw, want) * 1.5, -tr, tr), 3.0, 0.8, dt) * dt; /* a heavy airframe: the turn rate itself builds and eases */ } else dyaw = clamp(angDiff(this.yaw, want), -turn * dt, turn * dt);
        this.yaw += dyaw; this.yawRate = dyaw / Math.max(dt, 1e-4);
        // a point it cannot get round to (inside its circle, still well off the nose after a while): give it up rather than circle it for ever
        if (!this.air && !tracked && Math.abs(angDiff(this.yaw, want)) > 1.2 && d < 12) { this.offT = (this.offT || 0) + dt; if (this.offT > 5 && this.pi < this.path.length - 1) { this.pi++; this.offT = 0; } } else this.offT = 0;
        const align = Math.max(0, Math.cos(angDiff(this.yaw, want)));
        const turnMin = !this.air && !tracked && Math.abs(angDiff(this.yaw, want)) > 0.3 ? 1.1 : 0; /* wheels must roll to turn: never stall while pointing the wrong way */
        // speed builds up and bleeds off: no vehicle jumps to full speed or stops dead
        let want2 = Math.max(this.speed * (this.air ? 1 : 0.3 + 0.7 * align), Math.min(this.speed, turnMin));
        if (pur) { want2 = Math.min(want2, pur.v); const vx = this.vel.x, vz = this.vel.z, vl = Math.hypot(vx, vz); if (vl > 3) { const sa = Math.abs(vx * cz - vz * cx) / (vl * Math.hypot(cx, cz) || 1); want2 = Math.min(want2, Math.max(6, Math.sqrt(5.66 * pur.Lc / (2 * Math.max(sa, 0.02))))); } } /* the bend it is in: no tighter than the bank allows */
        if (this.air && this.pi === this.path.length - 1 && !this.o.loop && !this.o.onArrive) want2 = Math.min(want2, Math.sqrt(2 * (this.o.acc ?? 3.5) * 0.7 * Math.max(0, d - 2)) + 0.5); /* a helicopter coming to a stop where it is going: it brakes into it (and flares), it does not stop dead */
        // never circle a waypoint: a point inside the turning circle gets approached slowly enough to turn onto it
        if (!this.air) { const ad = Math.abs(angDiff(this.yaw, Math.atan2(-dx, -dz))), tr = this.type === 'tank' ? 0.6 : 1.0; if (ad > 0.35) want2 = Math.min(want2, Math.max(0.8, tr * d * 0.45 / Math.max(0.3, Math.sin(Math.min(ad, 1.57))))); }
        const acc = this.o.acc ?? (this.air ? 3.5 : this.type === 'tank' ? 1.4 : this.type === 'truck' || this.type === 'jeep' || this.type === 'car' ? 2.6 : 2.0);
        if (this.pi === this.path.length - 1 && !this.o.loop) want2 = Math.min(want2, Math.sqrt(2 * acc * 1.4 * Math.max(0, d - 1.5)) + 0.4);
        // every ground vehicle keeps its distance: it brakes for whatever is in front of it in its path and never drives through it
        if (!this.air && this.size) { const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); let lim = 1e9, blk = null, bf = 0, bl = 0;
          if (this.avoid && this.pi > this.avoidIdx) this.avoid = null;
          for (const v of G.vehicles) { if (v === this || v === this.avoid || (this.o.pass && this.o.pass.includes(v)) || v.air || !v.size || v.type === 'drone' || (!v.alive && v.pos.y > 3)) continue; const rx = v.pos.x - this.pos.x, rz = v.pos.z - this.pos.z, f = rx * fx + rz * fz; if (f <= 0) continue;
            const vx = -Math.sin(v.yaw), vz = -Math.cos(v.yaw), cf = Math.abs(fx * vx + fz * vz), cr = Math.abs(fz * vx - fx * vz), eF = cf * v.size[2] + cr * v.size[0], eL = cr * v.size[2] + cf * v.size[0];
            const lat = rx * fz - rz * fx; if (Math.abs(lat) > this.size[0] + eL + 0.5) continue; const gap = f - this.size[2] - eF, vs = (v.cs || 0) * cf;
            let l = gap < 2.5 ? 0 : gap < 16 ? Math.max(0, vs + (gap - 7) * 0.45) : 1e9; if (!v.alive && this.type === 'tank') l = Math.max(l, v.type === 'tank' ? 1.5 : 2.2); if (l < lim) { lim = l; blk = v; bf = f; bl = lat; blk.eF = eF; blk.eL = eL; } }
          // a wreck or a parked vehicle seen in time: change lanes round it at speed instead of stopping behind it first
          const still = blk && ((!blk.alive && G.time - (blk.diedAt ?? -99) > 3.5) || (blk.alive && (blk.cs || 0) < 0.3 && !(blk.path && blk.pi < blk.path.length && !blk.o.anchor)));
          if (still && !this.o.noDetour && this.pi < this.path.length - 2 && bf - this.size[2] - blk.eF < Math.max(18, this.cs * 2.6) && bf - this.size[2] - blk.eF > 3) {
            const n0 = this.detBlk === blk ? (this.detours || 0) + 1 : 1, d0 = this.detours; this.detours = n0;
            if (this.planDetour(blk, bf, bl, fx, fz, true)) { this.detBlk = blk; this.avoid = blk; this.avoidIdx = this.pi + 1; lim = 1e9; } else this.detours = d0; }
          want2 = Math.min(want2, lim); this.blkBy = lim < 0.3 ? blk : null; const vid = (v) => v.vid ??= ++Vehicle.n;
          // held up by something standing still: if the goal is no further than it, this is as far as we go; otherwise drive round it
          // two vehicles stuck nose to nose: the older one waits, the newer one drives round. something that still has somewhere to go gets a few seconds before we go round it
          const moving = blk && blk.alive && blk.path && blk.pi < blk.path.length && !blk.o.anchor, yieldTo = moving && blk.blkBy === this && vid(this) < vid(blk);
          if (blk && lim < 0.3 && (blk.cs || 0) < 0.3 && !this.o.noDetour && !yieldTo) { this.heldT = (this.heldT || 0) + dt;
            if (this.heldT > (moving ? 4 : 1.2)) { this.heldT = 0; const last = this.path[this.path.length - 1], dl = Math.hypot(last.x - this.pos.x, last.z - this.pos.z);
              this.detours = this.detBlk === blk ? (this.detours || 0) + 1 : 1; this.detBlk = blk;
              if ((this.pi >= this.path.length - 1 && dl < bf + blk.eF) || (this.detours > 4 && dl < 60)) { this.pi = this.path.length; if (this.o.onArrive) this.o.onArrive(this); }
              else this.planDetour(blk, bf, bl, fx, fz, false); } } else this.heldT = 0; }
        /* an S-shaped speed curve: power comes in gently off the line, builds, and eases off as the speed is reached; braking bites then lets go */
        this.cs = this.cs ?? 0; { const gap = want2 - this.cs;
          if (gap > 0) { const k = (0.35 + 0.65 * smooth(clamp(this.cs / Math.max(1.5, want2 * 0.3), 0, 1))) * clamp(0.3 + gap / 2.5, 0.3, 1); this.cs = Math.min(want2, this.cs + acc * k * dt); }
          else this.cs = Math.max(want2, this.cs - acc * 2 * clamp(0.35 - gap / 2, 0.35, 1) * dt); }
        const sp = this.cs;
        if (this.air) { /* the pilot asks for the new velocity at once (so the airframe leans into it now); the airframe answers about a quarter second behind */
          const tv = this.tv || (this.tv = v3()), ac = this.acmd || (this.acmd = v3()), as = this.aS || (this.aS = v3()); tv.set(cx / cd * sp, cy / cd * sp, cz / cd * sp);
          { const fl = vehAir(this, dt), cv = this.climbV || 0; /* the climb asked for comes on and goes off gently (about 3 m/s each second), faster only if late */
            const wv = fl != null ? clamp(this.flyVy * 1.15 + 0.3, -10, 14) : -10; /* negative: the fastest it may sink and still clear what is ahead - a descent levels off early instead of being stopped dead */ this.climbV = wv > cv ? Math.min(wv, cv + (wv > cv + 4 ? 6 : 3) * dt) : Math.max(wv, cv - 3 * dt);
            if (fl != null) tv.y = Math.max(tv.y, this.climbV); if (fl != null && this.pos.y < this.flyNow) tv.y = Math.max(tv.y, Math.min(14, (this.flyNow - this.pos.y) * 1.2 + 1)); /* within a second and short: at once, as before */
            if (fl != null && this.pos.y < fl) {
              const h = this.flyHit; if (h && h.up > 0) { const need = h.up / 9 + 0.8, k = clamp(h.t / need, 0.15, 1); tv.x *= k; tv.z *= k; } } } /* clear of buildings and ground ahead (07d-flight): climbs, and slows if it cannot climb in time */
          ac.subVectors(tv, this.vel).divideScalar(0.6); const lim = Math.max(5, acc * 2); if (ac.length() > lim) ac.setLength(lim);
          as.lerp(ac, 1 - Math.exp(-dt / 0.25)); this.vel.addScaledVector(as, dt); this.pos.addScaledVector(this.vel, dt); }
        else { this.pos.x -= Math.sin(this.yaw) * sp * dt; this.pos.z -= Math.cos(this.yaw) * sp * dt; }
        moving = true; }
      }
    } else if (this.air) { this.vel.multiplyScalar(0.95); /* no path: a script may be flying it by hand; its attitude then reads how it really moves */ }
    if (!moving) this.cs = Math.max(0, (this.cs || 0) - (this.air ? 3.5 : 3) * dt);
    if (!this.air && this.size && this.type !== 'drone') { this.unoverlap(); if (G.vehWalls && !this.o.ghost) this.unwall(); } // per mission: some maps drive armour up rubble over a wall on purpose
    if (!this.air) { const gy = this.o.yFn ? this.o.yFn(this.pos.x, this.pos.z) : (this.o.y ?? G.groundAt(this.pos.x, this.pos.z)); this.pos.y = gy; }
    if (m.wheels && this.lastP) { const mx = this.pos.x - this.lastP.x, mz = this.pos.z - this.lastP.z, dd = Math.hypot(mx, mz) * (!this.air && mx * Math.sin(this.yaw) + mz * Math.cos(this.yaw) > 0 ? -1 : 1) /* reversing: they turn back */; if (Math.abs(dd) > 0.0001) for (const w of m.wheels) w.rotation.x -= dd / w.userData.r; }
    this.lastP = this.lastP || v3(); this.lastP.copy(this.pos);
    if (m.details) { const near = this.pos.distanceToSquared(camera.position) < 120 * 120; for (const d of m.details) d.visible = near; }
    if (!this.pose || this.falling || !this.alive) { m.root.position.copy(this.pos); m.root.rotation.y = this.yaw; } /* a hand-flown helicopter (flyAuto: this.pose) was put in place by its pose this frame, wobble and lift and all: copying the bare position back dropped the lift, so the model and the seat camera parted */
    if (!this.air && this.size && this.o.sway !== false) this.bodySway(dt, moving);
    /* a tracked vehicle pivoting on the spot: one track driving forward and the other back, so the hull shudders and judders, the
       tracks throw up dirt at both ends and squeal; nothing about it is smooth */
    if (!this.air && this.size && (this.type === 'tank' || this.type === 'apc' || (this.type === 'bmp' && !this.o.k808))) { const piv = Math.abs(this.yawRate || 0) > 0.1 && Math.abs(this.cs || 0) < 1.5 && this.alive, r = m.root;
      const jx = piv ? (Math.random() - 0.5) * 0.012 + Math.sin(G.time * 31) * 0.004 : 0, jz = piv ? (Math.random() - 0.5) * 0.016 : 0, jy = piv ? Math.abs(Math.sin(G.time * 23)) * 0.03 : 0;
      r.rotation.x += jx - (this.pvx || 0); r.rotation.z += jz - (this.pvz || 0); this.pvx = jx; this.pvz = jz; r.position.y += jy;
      if (piv && this.pos.distanceToSquared(camera.position) < 160 * 160) { this.pvT = (this.pvT || 0) - dt; if (this.pvT <= 0) { this.pvT = 0.07; const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), L = this.size[2] * 0.85, W = this.size[0] * 0.9, sg = Math.sign(this.yawRate);
          for (const [f, sd] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = this.pos.x + fx * L * f + -fz * W * sd, z = this.pos.z + fz * L * f + fx * W * sd; particle({ x, y: this.pos.y + 0.3, z, vx: rand(-1.5, 1.5) - fz * sd * sg * 2, vy: rand(0.6, 2), vz: rand(-1.5, 1.5) + fx * sd * sg * 2, life: rand(0.8, 1.6), size: 0.6, size1: 2.4, alpha: 0.35, color: G.env.snowGround ? [0.85, 0.87, 0.9] : [0.5, 0.46, 0.4], drag: 1.5 }); }
          if (Math.random() < 0.12) SFX.ricochet(this.pos, 0.6); } } }
    if (this.air && this.type !== 'drone') { m.rotor.rotation.y += dt * 28; m.tail.rotation.x += dt * 40;
      if (!this.o.manual) { const fly = this.alive && !this.falling, A = heliFeel(this, this.pos, dt, { calm: P.ride && P.ride.obj === m.root ? 0.75 : 1 });
        if (fly) { m.root.rotation.order = 'YXZ'; m.root.rotation.x = A.pitch; m.root.rotation.z += A.roll - (this.attR || 0); this.attR = A.roll; /* the bank as a change, so a scripted roll on top of it survives */ }
        if (this.o.bob !== false) { m.root.position.x += Math.cos(this.yaw) * A.lat; m.root.position.z -= Math.sin(this.yaw) * A.lat; m.root.position.y += A.dy; } } }
    this.syncCol();
    if (this.sndKind && !this.air && this.type !== 'drone') { const E = engineTick(this, dt), rid = P.ride && P.ride.obj === m.root; const d2 = this.pos.distanceToSquared(camera.position);
      if (!this.snd && d2 < 280 * 280 && this.alive && (d2 < 12 * 12 || engineRoom(d2))) { this.snd = makeLoop(this.sndKind); this.snd.own = this; } /* the nearest four engines (any within 12 m always) */ else if (this.snd && (d2 > 330 * 330 || !this.alive)) { this.snd.stop(); this.snd = null; }
      if (!this.snd) {} else if (d2 < 260 * 260) { this.snd.at(this.pos, rid ? 10 : 16, (0.55 + 0.45 * E.l) * (0.75 + 0.35 * E.r) * (rid ? 0.45 : 0.5)); /* quieter (2026-12-16 user: too loud) */ this.snd.eng(E.r, E.l, E.sp); } else this.snd.set(0, 0); }
    else if (this.snd) this.snd.at(this.pos, this.air ? 70 : 30, this.type === 'drone' ? 0.25 : this.air ? (G.airQuiet && G.airQuiet === G.token && P.ride ? (P.ride.obj === m.root ? 0.6 : 0.3) : 1.2) : 0.7, this.type === 'drone' ? 140 : moving ? 46 : 34);
    // drone kamikaze
    if (this.type === 'drone' && this.o.dive) {
      const t = this.o.dive; if (this.pos.distanceTo(t) < 4) { this.alive = false; explode(this.pos.clone(), { radius: 9, dmg: 160, size: 1.5 }); this.remove(); if (this.o.onImpact) this.o.onImpact(this); return; }
      if (!this.path || this.pi >= this.path.length) { const d = v3().subVectors(t, this.pos).normalize(); this.vel.lerp(d.multiplyScalar(this.speed), 0.05); this.pos.addScaledVector(this.vel, dt); this.yaw = Math.atan2(-this.vel.x, -this.vel.z); }
    }
    // weapons
    if (!this.armed || truceOn()) return;
    this.thinkT = (this.thinkT || 0) - dt; if (this.thinkT <= 0) { this.thinkT = 0.4; this.tgt = this.findTarget(); }
    const t = this.tgt; if (!t || t.alive === false) return;
    const tp = t.isPlayer ? P.chestPos : t.isVehicle ? t.pos.clone().setY(t.pos.y + 1.2) : t.chest(v3());
    if (m.turret) {
      const wp = m.turret.getWorldPosition(v3()); const want = Math.atan2(-(tp.x - wp.x), -(tp.z - wp.z)) - this.yaw;
      const cur = m.turret.rotation.y; const dd = angDiff(cur, want); m.turret.rotation.y = cur + clamp(dd, -0.7 * dt, 0.7 * dt);
      const pitch = Math.atan2(tp.y - wp.y, Math.hypot(tp.x - wp.x, tp.z - wp.z)); m.barrel.rotation.x = damp(m.barrel.rotation.x, pitch, 3, dt);
      this.fireCd -= dt;
      if ((this.type === 'tank' || this.type === 'bmp') && this.fireCd <= 0 && Math.abs(dd) < 0.1 && !fireClear(this, m.muzzle.getWorldPosition(v3()), tp)) { this.fireCd = 0.35; this.acBurst = 0; this.thinkT = 0; } /* it holds its fire till they are past */
      if (this.type === 'tank' && this.fireCd <= 0 && Math.abs(dd) < 0.06) {
        this.fireCd = this.o.reload ?? rand(6, 9);
        const mz = m.muzzle.getWorldPosition(v3()); const dir = v3().subVectors(tp, mz); const L = dir.length(); dir.normalize();
        const miss = (this.o.accurate ? 1 : (t.isPlayer ? 3.5 : 2)) * (this.tgtBlind ? 2.2 : 1); dir.x += rand(-1, 1) * miss / L; dir.y += rand(-0.5, 1) * miss / L; dir.z += rand(-1, 1) * miss / L; dir.normalize();
        new Proj('shell', mz, dir.multiplyScalar(160), { team: this.team, owner: this });
        FX.muzzle(mz, dir.clone().normalize(), 5); flashLight(mz, 0xffb060, 40, 40, 0.15); SFX.shot('cannon', mz);
        for (let i = 0; i < 20; i++) particle({ x: mz.x, y: mz.y, z: mz.z, vx: rand(-4, 4), vy: rand(0, 2), vz: rand(-4, 4), life: rand(1, 2.5), size: 1, size1: 4, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 2 });
        if (!m.tube) m.barrel.position.z = -1.0; this.kick = 0.4;
        if (t.isPlayer) G.shake += 0.15;
      }
      if ((this.type === 'bmp' || this.type === 'acv') && this.fireCd <= 0 && Math.abs(dd) < 0.1) { // 30 mm bursts / .50 cal from the RWS
        if (!(this.acBurst > 0)) this.acBurst = randi(4, 7);
        this.acBurst--; this.fireCd = this.acBurst > 0 ? 0.28 : (this.o.reload ?? rand(2.5, 4));
        const mz = m.muzzle.getWorldPosition(v3()); const dir = v3().subVectors(tp, mz); const L = dir.length(); dir.normalize();
        const miss = t.isPlayer ? 2.6 : 1.5; dir.x += rand(-1, 1) * miss / L; dir.y += rand(-0.4, 0.8) * miss / L; dir.z += rand(-1, 1) * miss / L; dir.normalize();
        new Proj('ac', mz, dir.multiplyScalar(220), { team: this.team, owner: this });
        FX.muzzle(mz, dir.clone().normalize(), 1.6); flashLight(mz, 0xffb060, 14, 20, 0.06); SFX.shot('mg', mz); tracer(mz, mz.clone().addScaledVector(dir, 6), [1, 0.6, 0.3], 220);
        if (this.type === 'bmp' && !this.o.k808) { if (!m.tube) m.barrel.position.z = -0.85; this.kick = 0.12; }
      }
      if (this.kick > 0 && this.type !== 'acv') { this.kick -= dt; if (m.tube) m.tube.position.z = (this.type === 'bmp' ? 0.2 : 0.42) * smooth(clamp(this.kick / 0.36, 0, 1)); else m.barrel.position.z = this.type === 'bmp' ? lerp(-0.95, -0.85, this.kick / 0.12) : lerp(-1.4, -1.0, this.kick / 0.4); }
    }
    // machine gun
    if (this.type !== 'truck' && this.type !== 'drone' && this.o.mg !== false && !this.tgtBlind) {
      this.mgCd -= dt;
      if (this.mgCd <= 0) {
        if (this.burst <= 0) this.burst = randi(6, 14);
        this.burst--; this.mgCd = this.burst > 0 ? 0.1 : rand(1.5, 3);
        const from = this.m.muzzle ? this.m.turret.getWorldPosition(v3()).add(v3(0, 0.6, 0)) : this.pos.clone().add((this.m.gun ? this.m.gun.clone() : v3(0, -0.8, -3)).applyAxisAngle(v3(0, 1, 0), this.yaw));
        const d = from.distanceTo(tp); let ch = 0.18 * DIFF[SET.diff].acc * clamp(1.2 - d / 80, 0.15, 1);
        if (t.isPlayer) { if (P.speed > 3) ch *= 0.6; if (!hasLOS(from, P.chestPos, [this])) ch *= 0.25; ch *= (G.hitMul ?? 1); }
        const hit = Math.random() < ch; const end = tp.clone(); if (!hit) end.add(v3(rand(-2, 2), rand(-0.8, 1.5), rand(-2, 2)));
        const dir = v3().subVectors(end, from).normalize(); const r = rayWorld(from, dir, from.distanceTo(end) + (hit ? 0 : 15), false, [this, t]);
        const stop = from.clone().addScaledVector(dir, r.t);
        if (hit && r.t >= from.distanceTo(end) - 0.6) { if (t.isPlayer) damagePlayer(9 * DIFF[SET.diff].dmg, this.pos); else if (!t.isVehicle) t.hurt(30, this); }
        else if (r.c) FX.dust(stop, 3, G.env.snow ? [0.85, 0.87, 0.9] : [0.5, 0.47, 0.42], 0.15);
        tracer(from, stop, [1, 0.5, 0.3], 450); SFX.shot('mg', from); FX.muzzle(from, dir, 0.9);
        this.lastFire = G.time;
      }
    }
  }
}
function makeBusMesh(col) {
  /* a Seoul low-floor city bus: coloured skirt and body, white roof band and roof pod, a black glazed band with slim pillars,
     a big raked windscreen under an orange LED destination board, two doors on the kerb side, deep wheel arches, mirrors, lamps */
  const body = mat('bus' + col, { color: col, rough: 0.42, metal: 0.25 }), white = mat('busW', { color: 0xecece8, rough: 0.45, metal: 0.2 }), gl = mat('busGl', { color: 0x141a20, rough: 0.06, metal: 0.65 });
  const dk = mat('vehdk', { color: 0x1c1d1c }), tyre = mat('busTyre', { color: 0x161616, rough: 0.85 }), hub = mat('busHub', { color: 0xb8bcc0, rough: 0.35, metal: 0.6 });
  const led = mat('busLED', { color: 0x1a1406, emissive: 0xffa020, ei: 1.3 }), lamp = mat('busLamp', { color: 0xf2f2ea, emissive: 0xfff2d0, ei: 0.5 }), tail = mat('busTail', { color: 0x8a1810, emissive: 0x500000, ei: 1 });
  const root = new THREE.Group(), add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; root.add(me); return me; };
  const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  add(RB(2.5, 1.35, 11, 0.12), body, 0, 1.05, 0);                                   // skirt to the window line
  add(RB(2.48, 1.15, 10.9, 0.16), white, 0, 2.3, 0.02);                              // upper body, white
  add(RB(2.36, 0.22, 10.6, 0.1), white, 0, 2.95, 0.05);                              // roof
  add(RB(1.9, 0.42, 4.2, 0.14), white, 0, 3.22, 1.2); add(RB(1.6, 0.3, 1.6, 0.1), white, 0, 3.1, -3.2);   // roof pod (gas tanks, A/C), a vent
  add(new THREE.BoxGeometry(2.53, 0.12, 10.9), body, 0, 1.72, 0);                     // colour line under the glazing
  // glazing: one dark band on each side, pillars over it; windscreen, rear window
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.04, 0.95, 9.2), gl, s * 1.255, 2.28, 0.6); for (let z = -3.6; z <= 5; z += 1.32) add(new THREE.BoxGeometry(0.05, 0.95, 0.09), white, s * 1.262, 2.28, z); }
  add(new THREE.BoxGeometry(2.3, 1.75, 0.05), gl, 0, 1.95, -5.48, -0.07); add(new THREE.BoxGeometry(2.2, 0.32, 0.06), led, 0, 3.0, -5.5);
  add(new THREE.BoxGeometry(0.5, 0.18, 0.04), led, -1.0, 2.9, 5.0 + 0.47);                                   // route number at the back
  add(new THREE.BoxGeometry(2.0, 0.8, 0.05), gl, 0, 2.35, 5.49); add(new THREE.BoxGeometry(0.42, 0.22, 0.6), led, 1.262, 2.6, -4.2); // side LED by the door
  // doors (kerb side, +x): front and middle, glass in a dark frame
  for (const [z0, z1] of [[-5.1, -3.95], [0.3, 1.55]]) { add(new THREE.BoxGeometry(0.05, 2.3, z1 - z0), dk, 1.255, 1.55, (z0 + z1) / 2); add(new THREE.BoxGeometry(0.06, 2.1, (z1 - z0) / 2 - 0.08), gl, 1.27, 1.6, z0 + (z1 - z0) / 4); add(new THREE.BoxGeometry(0.06, 2.1, (z1 - z0) / 2 - 0.08), gl, 1.27, 1.6, z1 - (z1 - z0) / 4); }
  // bumpers, lamps, plate, mirrors
  add(RB(2.52, 0.4, 0.3, 0.08), dk, 0, 0.55, -5.42); add(RB(2.52, 0.4, 0.3, 0.08), dk, 0, 0.55, 5.42);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.42, 0.2, 0.05), lamp, s * 0.92, 0.9, -5.52); add(new THREE.BoxGeometry(0.3, 0.5, 0.05), tail, s * 1.05, 1.2, 5.52);
    add(new THREE.BoxGeometry(0.06, 0.06, 0.5), dk, s * 1.35, 2.75, -5.55, 0, s * 0.4); add(RB(0.12, 0.42, 0.26, 0.04), dk, s * 1.55, 2.5, -5.75); }
  add(new THREE.BoxGeometry(0.52, 0.12, 0.04), white, 0, 0.6, -5.58);
  // wheels in deep arches
  const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.32, 18), hg = new THREE.CylinderGeometry(0.28, 0.28, 0.34, 12);
  for (const s of [-1, 1]) for (const z of [-3.4, 3.15]) { const w = add(wg, tyre, s * 1.1, 0.5, z, 0, 0, Math.PI / 2); const h = add(hg, hub, s * 1.12, 0.5, z, 0, 0, Math.PI / 2); add(new THREE.BoxGeometry(0.06, 0.55, 1.3), dk, s * 1.255, 1.05, z); }
  root.scale.setScalar(VSCALE);
  return { root };
}

/* ---------- helicopter attitude: a heavy airframe ----------
   The targets come from what the pilot asks for (the commanded acceleration, which leads the airframe's actual motion by about a
   quarter second, so it leans before it moves): nose down when it pulls forward (8-12 degrees at a normal pull, never past 18), nose
   up in a flare when it brakes (10-15, never past 22), banked into a turn as far as the turn's sideways pull asks (15-25 in a normal
   turn, never past 35). Every axis goes through a damped spring (a little overshoot, then it settles), it sinks a touch as it rolls
   into a turn and is pulled back up, and it is never quite still: a fine engine buzz and a slow wallow in the air */
const HA_D = Math.PI / 180;
function haSoft(x, cap) { return cap * Math.tanh(x / cap); }
function haSpring(s, tgt, w, z, dt) { const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { const a = w * w * (tgt - s.x) - 2 * z * w * s.v; s.v += a * h; s.x += s.v * h; } return s.x; }
/* THE way every helicopter flies (2026-12-26 user: the one of the Goseong landing, for all of them). p is where the flight wants her this
   frame; the airframe leans by the pull she really feels on that way (measured, over a third of a second), never by what a pilot might be
   asking for, and drifts and bobs on beats of her own. calm: 0.75 with us aboard. down: on her wheels, all of it dies away.
   Gives { pitch, roll, dy, lat }, and H.fl.v her measured speed. */
function heliFeel(H, p, dt, o = {}) {
  const F = H.fl || (H.fl = { lp: p.clone(), v: v3(), a: v3(), k: null, warm: false, w: [rand(0.3, 0.6), rand(0.5, 1), rand(0, 6), rand(0, 6), rand(0.3, 0.9)], out: {} });
  if (dt > 0) { const v = p.clone().sub(F.lp).divideScalar(dt); if (v.length() > 130) { F.warm = false; F.v.set(0, 0, 0); F.a.set(0, 0, 0); } /* put somewhere else, not flown there */ else { if (F.warm) F.a.lerp(v.clone().sub(F.v).divideScalar(dt).clampLength(0, 12), 1 - Math.exp(-dt / 0.3)); F.v.copy(v); F.warm = true; } } F.lp.copy(p);
  const dn = !!o.down, c = dn ? 0 : (o.calm ?? 1) * clamp((p.y - G.groundAt(p.x, p.z) - 1) / 7, 0.15, 1) /* held steady close to the ground */, fx = -Math.sin(H.yaw), fz = -Math.cos(H.yaw), a = F.a, v = F.v, A = heliAtt(H.att || (H.att = {}), dt, dn ? 0 : a.x * fx + a.z * fz, dn ? 0 : a.x * -fz + a.z * fx, dn ? 0 : v.x * fx + v.z * fz, { rcap: o.rcap ?? 28, calm: c });
  F.k = F.k == null ? c : damp(F.k, c, 2.2, dt); /* the bob dies away as she comes in to land, never in one frame */ const w = F.w, t = G.time, R = F.out;
  R.pitch = A.pitch; R.roll = A.roll; R.dy = (A.dy + Math.sin(t * w[1] + w[2]) * 0.35) * F.k; R.lat = Math.sin(t * w[0] + w[3]) * w[4] * F.k; return R;
}
/* one she flies by script toward a point: gathers way and brakes with a pull she can make, never at full speed or dead still in one frame */
function heliGo(pos, v, to, sp, dt, a = 5) { const d = v3().subVectors(to, pos), L = d.length(); if (L > 0.01) d.multiplyScalar(Math.min(sp, Math.sqrt(2 * a * 0.55 * L), L * 1.2) / L); d.sub(v).multiplyScalar(2.2).clampLength(0, a); v.addScaledVector(d, dt); pos.addScaledVector(v, dt); }
/* sat in her: the view leans with the airframe (k: how much of it) */
const _hvQ = new THREE.Quaternion(), _hvY = new THREE.Quaternion(), _hvE = new THREE.Euler(), _hvU = new THREE.Vector3(0, 1, 0);
function heliView(pitch, yaw, roll, k = 0.8) { _hvE.set(pitch * k, 0, roll * k, 'YXZ'); _hvQ.setFromEuler(_hvE); _hvY.setFromAxisAngle(_hvU, yaw); G.camTilt = _hvY.clone().multiply(_hvQ).multiply(_hvY.clone().invert()); }
function heliAtt(st, dt, aF, aR, vF, o = {}) {
  st.p = st.p || { x: 0, v: 0 }; st.r = st.r || { x: 0, v: 0 }; st.d = st.d || { x: 0, v: 0 }; const ph = st.ph ?? (st.ph = Math.random() * 60);
  if (dt <= 0) return st.out || (st.out = { pitch: 0, roll: 0, dy: 0 });
  const pd = (aF >= 0 ? -aF * 2.0 : -aF * 3.0 / 7) - clamp(vF, 0, 40) * 0.25; /* degrees: the pull or the brake, and nose down from forward speed alone (about 4 at 15 m/s, 10 at 40) */
  const pT = (pd < 0 ? -haSoft(-pd, 18) : haSoft(pd, 22 / 7)) * HA_D; /* braking only lifts the nose a little (a seventh of a full flare: the user found the full one too much) */
  const rT = haSoft(Math.atan2(-aR, 9.81) / HA_D, o.rcap ?? 35) * HA_D;
  const p = haSpring(st.p, pT, 2.6, 0.7, dt), r0 = st.r.x, r = haSpring(st.r, rT, 2.2, 0.7, dt);
  const dip = haSpring(st.d, -clamp(Math.abs(r - r0) / dt * 2.4, 0, 1.4), 1.8, 0.85, dt); /* rolling in, the lift goes partly sideways: it sinks, then is pulled back up */
  const t = G.time, c = o.calm ?? 1, vib = (Math.sin(t * 131 + ph) * 0.6 + Math.sin(t * 97 + ph * 2) * 0.4) * 0.0022 * c * (o.vib ?? 1);
  const out = st.out || (st.out = {});
  out.pitch = clamp(p, -18 * HA_D, 22 / 7 * HA_D) + vib + Math.sin(t * 0.53 + ph) * 0.011 * c; out.roll = clamp(r, -(o.rcap ?? 35) * HA_D, (o.rcap ?? 35) * HA_D) + vib * 0.7 + Math.sin(t * 0.41 + ph * 1.3) * 0.015 * c; /* the springs overshoot a little, never past the limits */
  out.dy = dip + (Math.sin(t * 0.37 + ph * 0.7) * 0.22 + Math.sin(t * 113 + ph) * 0.006 * (o.vib ?? 1)) * c; return out;
}

/* resolves once a point is where the player can see it (on screen, in range, not behind a building) or after maxT seconds:
   scripted shoot-downs wait for it, so what the radio calls is in front of us rather than behind our back */
function whenSeen(getPos, maxT = 10, range = 1100) {
  const t0 = G.time, tok = G.token, pv = v3(); let chk = 0;
  return new Promise((res) => G.updaters.push((dt) => { if (G.token !== tok) { res(false); return true; } const p = getPos(); if (!p) { res(false); return true; } if (G.time - t0 > maxT) { res(false); return true; }
    pv.copy(p).project(camera); if (pv.z > 1 || Math.abs(pv.x) > 0.7 || Math.abs(pv.y) > 0.75 || p.distanceTo(camera.position) > range) return;
    if ((chk = (chk + 1) % 4) !== 0) return; const d = p.clone().sub(camera.position), L = d.length(); d.divideScalar(L); const r = rayWorld(camera.position, d, L - 8); if (r.c && r.t < L - 8) return; res(true); return true; }));
}
