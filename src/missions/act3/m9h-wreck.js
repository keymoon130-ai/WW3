/* ========== the Black Hawk we came in, breaking up (m9h) ==========
   The real airframe is cut, not swapped for another model: its triangles are divided finely where it is going to tear and handed out to parts -
   the tail end with the fin and the tail rotor (gone with the missile), the boom (breaks and drops when she hits the sand), an engine cowl,
   the two main legs, the tail wheel, each blade in two. What stays is dented by a displacement field with flat, creased normals, sooted
   by vertex colours. All of it is made while the mission loads and stands hidden, so nothing is built or compiled at the moment of the hit.
   Coordinates are the aircraft's own: nose -z, left door -x. */
const GHW = { A: 8.25, B: 4.75, cuts: [2.6, 5.2, 3.7, 1.9] };
const ghNz = (x, y, z) => (Math.sin(x * 2.9 + z * 1.7) + Math.sin(y * 3.7 - z * 2.3 + 1.3) + Math.sin((x + y) * 5.3 + z * 4.1 + 0.6) * 0.6) / 2.6;
const ghJag = (x, y, s) => { const a = Math.atan2(y - 0.33, x); return 0.17 * Math.sin(a * 3 + s) + 0.12 * (Math.abs(((a * 2.1 + s) % 1 + 1) % 1 - 0.5) * 4 - 1) + 0.07 * Math.sin(a * 11 + s * 2); };
const ghZA = (x, y) => GHW.A + ghJag(x, y, 0.8) * (y > 0.8 ? 0.5 : 1), ghZB = (x, y) => GHW.B + ghJag(x, y, 2.3);
/* dents: centre, radius, push */
const GH_DENT = [[0, -0.75, -4.4, 1.55, 0.05, 0.16, 0.42], [-0.95, -0.5, -3.3, 1.0, 0.3, 0.12, 0.12], [0.9, 0.1, -3.4, 0.9, -0.3, 0, 0.1], [1.25, 0.1, 3.0, 1.2, -0.42, 0.03, 0], [-1.25, -0.4, 2.3, 0.85, 0.26, 0.08, 0], [0.35, 1.15, -2.2, 1.1, -0.06, -0.26, 0], [0.98, 1.85, 1.3, 1.0, -0.08, -0.32, 0], [-0.3, 1.7, 0.6, 0.8, 0.05, -0.2, 0], [1.2, -0.3, -0.2, 0.9, -0.2, 0.05, 0]];
function ghBend(p, out) {
  const { x, y, z } = p; let dx = 0, dy = 0, dz = 0, w = 0; const n = ghNz(x * 1.6, y * 1.6, z * 1.6);
  for (const [cx, cy, cz, r, vx, vy, vz] of GH_DENT) { const d = Math.hypot(x - cx, y - cy, z - cz) / r; if (d >= 1) continue; const k = (1 - d * d) * (1 - d * d), q = k * (1 + (z < -2.4 ? 0.18 : 0.5) * n); dx += vx * q; dy += vy * q; dz += vz * q; w = Math.max(w, k); }
  if (w > 0) { const c = Math.min(1, w * 3) * (z < -2.4 ? 0.02 : 0.045); dx += c * ghNz(z * 3, y * 3, 1); dy += c * ghNz(x * 3, z * 3, 4); }
  if (y < -0.88 && z < 4.8 && Math.abs(x) < 1.25) { const k = Math.min(1, (-0.88 - y) / 0.09); dy += k * (0.07 + 0.05 * n); w = Math.max(w, k * 0.6); } /* the belly, pressed flat by the sand */
  if (Math.abs(x) > 0.75 && x < 0 && z > -0.92 && z < 1.12 && y > -0.86) { dx = dy = dz = w = 0; } /* our door stays a door: we get out of it */
  return out.set(dx, dy, dz), w;
}
/* the torn lip each side of a break: the skin peeled in and out */
function ghLip(p, zc, out) { const d = Math.abs(p.z - zc); if (d > 0.42) return 0; const k = (1 - d / 0.42) ** 2, r = Math.hypot(p.x, p.y - 0.33) || 1, q = k * (0.16 * Math.sin(Math.atan2(p.y - 0.33, p.x) * 7 + zc) + 0.05); out.x += p.x / r * q; out.y += (p.y - 0.33) / r * q; return k; }
/* every triangle of the meshes under g, in g's own frame, edges longer than lim(midpoint) halved: a shared edge is halved the same way from both sides, so no cracks */
function ghCut(g, top, lim, take) {
  g.updateWorldMatrix(true, true); const inv = top.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), a = v3(), n = v3();
  g.traverse((o) => { if (!o.isMesh) return; const G0 = o.geometry, ix = G0.index, P0 = G0.attributes.position, Nn = G0.attributes.normal, U0 = G0.attributes.uv; M.multiplyMatrices(inv, o.matrixWorld); N3.getNormalMatrix(M);
    const V = (i) => { a.fromBufferAttribute(P0, i).applyMatrix4(M); n.fromBufferAttribute(Nn, i).applyMatrix3(N3).normalize(); return [a.x, a.y, a.z, n.x, n.y, n.z, U0 ? U0.getX(i) : 0, U0 ? U0.getY(i) : 0]; };
    const mid = (p, q) => p.map((v, i) => (v + q[i]) / 2), cnt = ix ? ix.count : P0.count;
    for (let t = 0; t < cnt; t += 3) { const st = [[V(ix ? ix.getX(t) : t), V(ix ? ix.getX(t + 1) : t + 1), V(ix ? ix.getX(t + 2) : t + 2), 0]];
      while (st.length) { const T = st.pop(); let best = -1, bl = 0; if (T[3] < 18) for (let e = 0; e < 3; e++) { const p = T[e], q = T[(e + 1) % 3], L = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (L > bl && L > lim((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2)) { best = e; bl = L; } }
        if (best < 0) { take(T, o.material); continue; } const p = T[best], q = T[(best + 1) % 3], r = T[(best + 2) % 3], m = mid(p, q); st.push([p, m, r, T[3] + 1], [m, q, r, T[3] + 1]); } } });
}
/* triangles gathered per part and material → meshes */
class GhBins {
  constructor() { this.b = new Map(); }
  put(part, m, T) { let P = this.b.get(part); if (!P) this.b.set(part, P = new Map()); let L = P.get(m); if (!L) P.set(m, L = []); L.push(T); }
  /* bend(p, out) → weight: moves the points, creases what it moved; soot(p) → brightness for the painted skin */
  mesh(part, o = {}) { const g = new THREE.Group(), P = this.b.get(part), off = o.at || v3(), p = v3(), d = v3(), A = v3(), B = v3(), C = v3(); if (!P) return g;
    for (const [m, L] of P) { const pos = new Float32Array(L.length * 9), nor = new Float32Array(L.length * 9), uv = new Float32Array(L.length * 6), col = o.soot && m.userData.ghPaint ? new Float32Array(L.length * 9) : null; let i = 0;
      for (const T of L) { let mv = 0; for (let k = 0; k < 3; k++) { const v = T[k]; p.set(v[0], v[1], v[2]); d.set(0, 0, 0); if (o.bend) { o.bend(p, d); mv = Math.max(mv, d.length()); } if (col) { const s = o.soot(p); col[(i + k) * 3] = s[0]; col[(i + k) * 3 + 1] = s[1]; col[(i + k) * 3 + 2] = s[2]; }
          p.add(d).sub(off); if (o.turn) p.applyQuaternion(o.turn); pos[(i + k) * 3] = p.x; pos[(i + k) * 3 + 1] = p.y; pos[(i + k) * 3 + 2] = p.z; d.set(v[3], v[4], v[5]); if (o.turn) d.applyQuaternion(o.turn); nor[(i + k) * 3] = d.x; nor[(i + k) * 3 + 1] = d.y; nor[(i + k) * 3 + 2] = d.z; uv[(i + k) * 2] = v[6]; uv[(i + k) * 2 + 1] = v[7]; }
        if (mv > 0.02) { A.fromArray(pos, i * 3); B.fromArray(pos, i * 3 + 3).sub(A); C.fromArray(pos, i * 3 + 6).sub(A); B.cross(C); if (B.lengthSq() > 1e-12) { B.normalize(); A.fromArray(nor, i * 3); const s = B.dot(A) < 0 ? -1 : 1, f = Math.min(1, mv / 0.08) * 0.8; for (let k = 0; k < 3; k++) { A.fromArray(nor, (i + k) * 3).multiplyScalar(1 - f).addScaledVector(B, s * f).normalize(); A.toArray(nor, (i + k) * 3); } } }
        i += 3; }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) ge.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const q = new THREE.Mesh(ge, col ? m.userData.ghPaint : m); q.castShadow = !m.transparent; q.receiveShadow = true; g.add(q); }
    return g; }
}
/* what shows in a break: dark inside, ring frames bent out of true, stringers sticking out, cables hanging. dir: which way the open end looks */
function ghGuts(par, z, dir, sc = 1, seed = 1) {
  const S = airSkin(BH_HULL, 2), al = mat('ghwAl', { color: 0x8a8f86, rough: 0.55, metal: 0.4 }), dk = mat('ghwDk', { color: 0x0c0c0b, rough: 1, side: THREE.DoubleSide }), wi = [mat('ghwW1', { color: 0x141414, rough: 0.8 }), mat('ghwW2', { color: 0x8c2f1c, rough: 0.8 }), mat('ghwW3', { color: 0xb8a24a, rough: 0.8 })], g = new THREE.Group(), K = airKit(g); par.add(g); let sd = seed * 7.13; const rn = (a, b) => { sd = (sd * 16807 + 0.137) % 1; return a + (b - a) * Math.abs(sd); };
  const ring = (zz, w, m) => { const P = [], n = 40; for (let i = 0; i <= n; i++) { const a = i / n * 360, o = S.P(zz, a, -0.015), q = w > 1 ? v3(0, 0.33, zz) : S.P(zz, a, -0.015 - w); P.push(o, q); } const f = [], pv = []; P.forEach((q, i) => { const k = 0.03 * Math.sin(i * 0.4 + zz * 9); f.push(q.x * (1 + k), q.y, q.z + 0.05 * Math.sin(i * 0.31 + seed)); }); for (let i = 0; i < n; i++) { const a = i * 2; pv.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(f, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(f.length / 3 * 2), 2)); ge.setIndex(pv); ge.computeVertexNormals(); K.add(ge, m); };
  const alD = mat('ghwAlD', { color: 0x767b72, rough: 0.6, metal: 0.35, side: THREE.DoubleSide });
  ring(z - dir * 0.95, 2, dk); ring(z - dir * 0.5, 0.075, alD); ring(z - dir * 0.18, 0.065, alD);
  for (let i = 0; i < 13; i++) { const a = i / 13 * 360 + rn(-8, 8), p0 = S.P(z - dir * 0.9, a, -0.04), p1 = S.P(z - dir * 0.1, a, -0.035), e = p1.clone().add(v3(rn(-0.12, 0.12), rn(-0.14, 0.08), dir * rn(0.12, 0.46) * sc)); airRod(K.add, 0.014, al, p0, p1, 5); airRod(K.add, 0.012, al, p1, e, 5); }
  for (let i = 0; i < 6; i++) { const x = rn(-0.3, 0.3) * sc, y = 0.33 + rn(-0.1, 0.35) * sc, L = rn(0.35, 0.95) * sc, c = new THREE.CatmullRomCurve3([v3(x, y, z - dir * 0.7), v3(x + rn(-0.05, 0.05), y + 0.02, z + dir * 0.02), v3(x + rn(-0.12, 0.12), y - L * 0.45, z + dir * rn(0.18, 0.4)), v3(x + rn(-0.2, 0.2), y - L, z + dir * rn(0.1, 0.42))]); K.add(new THREE.TubeGeometry(c, 14, i % 3 ? 0.011 : 0.018, 5), wi[i % 3]); }
  mergeLocal(g); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
/* cracks across what is left of the windscreen */
function ghCrackMat() {
  if (MATS.ghCrack) return MATS.ghCrack; const t = canvasTex(512, 512, (c) => { c.clearRect(0, 0, 512, 512); for (const [x, y] of [[150, 170], [370, 330], [90, 420], [420, 90]]) { const n = 15; for (let i = 0; i < n; i++) { let a = i / n * TAU + rand(-0.2, 0.2), px = x, py = y; c.strokeStyle = `rgba(205,212,212,${rand(0.4, 0.8)})`; c.lineWidth = rand(0.8, 2.2); c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 7; k++) { a += rand(-0.3, 0.3); px += Math.cos(a) * rand(10, 34); py += Math.sin(a) * rand(10, 34); c.lineTo(px, py); } c.stroke(); } for (let r = 14; r < 90; r += rand(12, 22)) { c.lineWidth = 1; c.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * TAU, q = r * rand(0.85, 1.15); c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); } const g = c.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(200,206,206,.55)'); g.addColorStop(1, 'rgba(230,235,235,0)'); c.fillStyle = g; c.fillRect(x - 40, y - 40, 80, 80); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return (MATS.ghCrack = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.6, side: THREE.DoubleSide }));
}
/* m: the aircraft (makeBlackHawkMesh) → the parts, all hidden, and the moments that show them */
function ghBreakable(m) {
  const near = (k) => { const L = m[k].children.find((c) => c.isLOD); return L ? L.levels[0].object : m[k]; }, whole = { body: m.body.children.slice(), rotor: m.rotor.children.slice(), tail: m.tail.children.slice() };
  const paint = bhPaint('usmc'), DS = new Map(), mt = (q) => { if (q.transparent) return q; if (!DS.has(q)) { const c = q.clone(); c.side = THREE.DoubleSide; if (q.map === paint.map) { const s = q.clone(); s.side = THREE.DoubleSide; s.vertexColors = true; s.roughness = 0.82; c.userData.ghPaint = s; } DS.set(q, c); } return DS.get(q); };
  const B = new GhBins(), d = v3(), p = v3();
  const lim = (x, y, z) => { const e = Math.min(Math.abs(z - GHW.A), Math.abs(z - GHW.B)); if (e < 0.5) return 0.1; if (x < -0.95 && y > 0.95 && y < 1.9 && z > -0.3 && z < 1.8) return 0.14; if (z > 3.4 && z < 8.8) return 0.34; return ghBend(p.set(x, y, z), d) > 0.04 ? 0.17 : 1e9; };
  ghCut(near('body'), m.root, lim, (T, q) => { const x = (T[0][0] + T[1][0] + T[2][0]) / 3, y = (T[0][1] + T[1][1] + T[2][1]) / 3, z = (T[0][2] + T[1][2] + T[2][2]) / 3, M = mt(q), pt = q.map === paint.map;
    if (z > ghZA(x, y)) return B.put('tail', M, T); if (z > ghZB(x, y)) return B.put(z > 6.9 && y < -0.13 ? 'twheel' : 'boom', M, T);
    if (Math.abs(x) > 1.16 && y < -0.84 && z > -2.2 && z < -0.9) return B.put(x > 0 ? 'legR' : 'legL', M, T);
    if (pt && x < -1.14 && y > 1.1 + 0.06 * Math.sin(z * 9) && y < 1.74 && z > -0.12 && z < 1.5) return B.put('cowl', M, T);
    if (q.transparent && q.map !== paint.map && z < -1.9 && !q.map) { B.put('glass0', M, T); if (ghNz(x * 1.9 + 2, y * 1.9, z * 1.3) < 0.3) B.put('glass1', M, T); return; } B.put('hull', M, T); });
  ghCut(near('tail'), m.root, () => 1e9, (T, q) => B.put('trotor', mt(q), T));
  /* the blades: each cut through at its own length */
  m.rotor.updateMatrixWorld(true); ghCut(near('rotor'), m.rotor, (x, y, z) => { const r = Math.hypot(x, z); if (r <= 0.9) return 1e9; const i = ((Math.round(Math.atan2(x, z) / (Math.PI / 2)) % 4) + 4) % 4; return Math.abs(r - GHW.cuts[i]) < 0.5 ? 0.13 : 0.45; }, (T, q) => { const x = (T[0][0] + T[1][0] + T[2][0]) / 3, z = (T[0][2] + T[1][2] + T[2][2]) / 3, r = Math.hypot(x, z), i = ((Math.round(Math.atan2(x, z) / (Math.PI / 2)) % 4) + 4) % 4; B.put(r > GHW.cuts[i] + 0.1 * Math.sin((i % 2 ? z : x) * 19 + i) + 0.05 * Math.sin((i % 2 ? z : x) * 47) && r > 0.9 ? 'blade' + i : 'stubs', mt(q), T); });
  const soot = (z0, up) => (q) => { const n = ghNz(q.x * 2, q.y * 2, q.z * 2) * 0.35, a = clamp((GHW.A - q.z) / 2.1 + n, 0, 1), b = clamp(Math.abs(q.z - GHW.B) / 1.15 + n * 0.7 + 0.1, 0, 1), c = up && q.y > 0.45 ? clamp(1.05 - (q.z + 0.4) * 0.3 + n * 1.3, 0.1, 1) : up ? clamp(1.1 - Math.max(0, q.z - 1.2) * 0.22 + n, 0.3, 1) : 1; let k = lerp(0.1, 1, a) * lerp(0.26, 1, b) * c; const scr = up && ghBend(q, d) > 0.25 && ghNz(q.x * 9, q.y * 9, q.z * 5) > 0.42 ? 1.55 : 1; k *= scr; const s = up && q.y < -0.7 ? 0.8 : 0; return [k * lerp(1, 1.35, s), k * lerp(1, 1.2, s), k * lerp(1, 0.95, s)]; };
  const lipB = (q, o) => ghLip(q, GHW.B, o), root = m.root, D = { root, m }, grp = (vis, ...L) => { const g = new THREE.Group(); for (const q of L) g.add(q); g.visible = vis; root.add(g); return g; };
  /* after the hit: tail end gone, one cowl loose, otherwise as she was. after the crash: the same, crumpled */
  const air = soot(0, false), gnd = soot(0, true); D.air = grp(false, B.mesh('hull', { soot: air }), B.mesh('boom', { soot: air, bend: (q, o) => ghLip(q, GHW.A, o) }), B.mesh('legL'), B.mesh('legR'), B.mesh('twheel', { soot: air }), B.mesh('glass0'));
  D.wr = grp(false, B.mesh('hull', { soot: gnd, bend: (q, o) => { const w = ghBend(q, o); lipB(q, o); return w; } }), B.mesh('glass1', { bend: ghBend }));
  { const c = D.wr.children[1]; for (const g of c.children.slice()) { const ge = g.geometry.clone(), P0 = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < P0.count; i++) uv.setXY(i, P0.getX(i) * 0.62 + P0.getZ(i) * 0.4, P0.getY(i) * 0.62); const q = new THREE.Mesh(ge, ghCrackMat()); q.renderOrder = 1; c.add(q); } }
  D.boom = new THREE.Group(); D.boom.position.set(0, 0.2, GHW.B); D.wr.add(D.boom); { const at = v3(0, 0.2, GHW.B), q = B.mesh('boom', { soot: gnd, at, bend: (a, o) => { ghLip(a, GHW.A, o); lipB(a, o); } }); D.boom.add(q); const g = new THREE.Group(); g.position.copy(at).negate(); D.boom.add(g); ghGuts(g, GHW.B + 0.1, -1, 1, 2); ghGuts(g, GHW.A - 0.1, 1, 0.55, 3); }
  ghGuts(D.wr, GHW.B - 0.1, 1, 1, 4); D.gutA = ghGuts(D.air, GHW.A - 0.1, 1, 0.55, 3);
  D.legs = [-1, 1].map((s) => { const at = v3(s * 1.2, -0.74, -1.35), g = new THREE.Group(); g.position.copy(at); g.add(B.mesh(s < 0 ? 'legL' : 'legR', { at })); D.wr.add(g); return g; });
  { const M = mat('hindSteel', { color: 0x62666a, rough: 0.42, metal: 0.7 }), k = mat('ghwDk', {}), hot = mat('bhHot', { color: 0x3a2f28, rough: 0.7, metal: 0.5 }); for (const par of [D.air, D.wr]) { const g = new THREE.Group(), K = airKit(g); par.add(g); K.cyl(0.29, 0.29, 1.75, M, -0.98, 1.4, 0.72, Math.PI / 2, 0, 0, 18); for (let i = 0; i < 5; i++) K.cyl(0.315, 0.315, 0.05, i % 2 ? hot : k, -0.98, 1.4, 0.05 + i * 0.34, Math.PI / 2, 0, 0, 18); for (let i = 0; i < 4; i++) K.cyl(0.018, 0.018, 1.3, hot, -1.29, 1.24 + i * 0.1, 0.7, Math.PI / 2, 0, 0, 6); mergeLocal(g); } }
  /* pieces that leave: each round its own middle, lying in the world */
  const piece = (names, at, turn) => { const g = new THREE.Group(); for (const n of [].concat(names)) g.add(B.mesh(n, { at, turn, soot: n[0] === 't' ? (q) => { const k = clamp((q.z - GHW.A) / 1.2 + ghNz(q.x * 3, q.y * 3, q.z * 3) * 0.3, 0.08, 1); return [k, k, k]; } : null })); g.visible = false; G.world.add(g); return g; };
  D.tailEnd = piece(['tail', 'trotor'], v3(0, 1.3, 9.4)); { const g = new THREE.Group(); g.position.set(0, -1.3, -9.4); D.tailEnd.add(g); ghGuts(g, GHW.A + 0.12, -1, 0.55, 5); }
  D.cowl = piece('cowl', v3(-1.32, 1.42, 0.7)); D.twheel = piece('twheel', v3(0, -1.2, 7.6));
  D.blades = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2, r = (GHW.cuts[i] + 8.15) / 2; return { r, a, len: 8.15 - GHW.cuts[i], g: piece('blade' + i, v3(Math.sin(a) * r, 0, Math.cos(a) * r), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), -a)) }; });
  D.stubs = B.mesh('stubs', { bend: (q, o) => { const r = Math.hypot(q.x, q.z), k = Math.max(0, r - 1); o.y -= 0.045 * k * k; const t = Math.max(0, r - 2.2) * 0.05; o.x += t * Math.cos(r * 3); o.z -= t * Math.sin(r * 2); } }); D.stubs.visible = false; m.rotor.add(D.stubs);
  /* the cabin roof: a lining panel on its last hinge, cables, all swinging */
  D.sw = []; { const g = new THREE.Group(); g.visible = false; root.add(g); D.cab = g; const lin = mat('ghwLin', { color: 0x6b6f66, rough: 0.95, side: THREE.DoubleSide }), al = mat('ghwAl', {}), wi = [mat('ghwW1', {}), mat('ghwW2', {}), mat('ghwW3', {})];
    const hang = (x, y, z, L, kind, at) => { const h = new THREE.Group(); h.position.set(x, y, z); g.add(h); if (kind) { const a = new THREE.Mesh(boxGeo(0.5, L, 0.018), lin); a.position.y = -L / 2; h.add(a); for (const q of [-0.2, 0.2]) { const b = new THREE.Mesh(boxGeo(0.03, L * 0.96, 0.03), al); b.position.set(q, -L / 2, 0.02); h.add(b); } } else { const c = new THREE.CatmullRomCurve3([v3(), v3(0.02, -L * 0.4, 0.03), v3(-0.04, -L * 0.75, -0.02), v3(0.03, -L, 0.05)]), a = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.0048, 5), wi[D.sw.length % 3]); h.add(a); } D.sw.push({ h, L, ax: -1.45, az: 0, vx: 0, vz: 0, t: at, on: false, kind }); };
    hang(-0.92, 0.85, -0.42, 0.5, 1, 0.12); hang(0.35, 0.86, 1.25, 0.5, 1, 0.9); hang(-0.98, 0.86, 0.12, 0.66, 0, 0.05); hang(-0.95, 0.86, 0.02, 0.5, 0, 0.3); hang(-0.93, 0.86, 0.3, 0.72, 0, 0.55); hang(0.1, 0.87, 0.6, 0.55, 0, 0.2); hang(0.5, 0.87, -0.2, 0.44, 0, 0.7); }
  D.swing = (dt, jolt = 0) => { if (!D.cab.visible) return; const rx = root.rotation.x, rz = root.rotation.z; for (const s of D.sw) { s.t -= dt; if (s.t > 0) { s.h.rotation.x = s.ax; s.h.visible = s.kind > 0; continue; } s.h.visible = true; const w = 9.8 / (s.L * 0.6 + 0.12), dm = s.kind ? 1.5 : 1.1; if (jolt) { s.vx += rand(-5, 5) * jolt; s.vz += rand(-5, 5) * jolt; } s.vx += (-w * Math.sin(s.ax + rx) - dm * s.vx) * dt; s.vz += (-w * Math.sin(s.az + rz) - dm * s.vz) * dt; s.ax = clamp(s.ax + s.vx * dt, -1.5, 1.5); s.az = clamp(s.az + s.vz * dt, -1.3, 1.3); s.h.rotation.set(s.ax, 0, s.kind ? s.az * 0.15 : s.az); } };
  const hide = (k) => { for (const c of whole[k]) c.visible = false; };
  D.hit = () => { hide('body'); hide('tail'); m.tail.visible = false; D.air.visible = true; D.cab.visible = true; D.tailEnd.visible = true; root.updateMatrixWorld(true); D.tailEnd.position.copy(root.localToWorld(v3(0, 1.3, 9.4))); root.getWorldQuaternion(D.tailEnd.quaternion); };
  D.down = () => { hide('body'); hide('tail'); hide('rotor'); m.tail.visible = false; D.air.visible = false; D.wr.visible = true; D.cab.visible = true; D.stubs.visible = true; };
  /* how far the broken boom hangs: until its open end lies on the ground under it (root must stand where it will stay) */
  D.rest = () => { root.updateMatrixWorld(true); const g = D.boom, a = v3(); let x = 0.02; g.rotation.order = 'YXZ'; for (; x < 0.75; x += 0.01) { g.rotation.set(x, 0.2, 0.22); g.updateMatrixWorld(true); let lo = 9; for (const [px, py, pz] of [[0, -0.52, 3.4], [0.28, -0.3, 3.4], [-0.28, -0.3, 3.4], [0, -0.62, 1.8]]) { a.set(px, py, pz); g.localToWorld(a); lo = Math.min(lo, a.y - G.groundAt(a.x, a.z)); } if (lo < 0.02) break; } const r = [x, 0.2, 0.22]; g.rotation.set(0, 0, 0); return r; };
  D.pose = (k, R) => { D.boom.rotation.set(R[0] * k, R[1] * k, R[2] * k); D.legs[0].rotation.set(0.12 * k, 0.25 * k, -0.95 * k); D.legs[1].rotation.set(-0.1 * k, -0.2 * k, 1.02 * k); };
  return D;
}
/* where the loose pieces end up, metres from the wreck in the world: [part, dx, dz, heading, tilt] */
const GH_LIE = [['b0', 11.6, -12.6, 0.5, 0.02], ['b1', -10.4, -4.6, 2.3, -0.03], ['b3', 9.6, -1.6, 1.2, 0.05], ['tw', 3.4, 3.1, 0.7, 1.35]];
/* thrown from where it is, over the sand, to the place it stays: turning in the air, a bounce, a last scrape */
function ghFling(g, to, o = {}) {
  const a = g.position.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.tilt || 0, o.head || 0, 0, 'YXZ')), ax = o.axis || v3(1, 0, 0), qa = new THREE.Quaternion(), dur = o.dur ?? 1.5, tok = G.token, N = o.turns ?? 3, top = o.top ?? 3; let t = 0, b = 0; const lift = o.lift ?? 0.08, gy = G.groundAt(to.x, to.z) + lift; g.visible = true;
  const q0 = g.quaternion.clone(); G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt; const k = Math.min(1, t / dur), h = 1 - (1 - k) ** 1.35, f = Math.min(1, k / 0.66), e = clamp((k - 0.66) / 0.24, 0, 1); g.position.x = lerp(a.x, to.x, h); g.position.z = lerp(a.z, to.z, h); g.position.y = f < 1 ? lerp(a.y, gy, f * f * 0.75 + f * 0.25) + 4 * top * f * (1 - f) : gy + Math.sin(e * Math.PI) * top * 0.22;
    qa.setFromAxisAngle(ax, -N * TAU * (1 - k) ** 1.5); g.quaternion.copy(q1).multiply(qa); if (k < 0.12) g.quaternion.slerp(q0, 1 - k / 0.12);
    for (const [n, w] of [[0, 0.66], [1, 0.9]]) if (b === n && k >= w) { b++; FX.dust(v3(g.position.x, gy, g.position.z), 5, [0.72, 0.66, 0.53], 0.8); SFX.metal(g.position); } return k >= 1; });
}
/* plates and chips lying about; the same ones every time */
function ghLitter() {
  const g = new THREE.Group(), pt = new THREE.MeshStandardMaterial({ color: 0x4c5256, roughness: 0.75, metalness: 0.25, side: THREE.DoubleSide }), dk = mat('ghwDk', {}), al = mat('ghwAlD', {}); let sd = 0.317; const rn = (a, b) => { sd = (sd * 9301.7 + 0.4929) % 1; return a + (b - a) * sd; };
  for (let i = 0; i < 26; i++) { const a = rn(0, TAU), r = rn(2.6, 8.5), x = GH.x + Math.cos(a) * r, z = GH.z + Math.sin(a) * r, s = rn(0.12, 0.5); if (z < GH.z - 1 && Math.abs(x - GH.x + 1) < 2) continue; const ge = new THREE.PlaneGeometry(s, s * rn(0.5, 1.4), 2, 2), p = ge.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) + rn(-0.2, 0.2) * s, p.getY(k) + rn(-0.2, 0.2) * s, rn(-0.14, 0.14) * s); ge.computeVertexNormals(); const q = new THREE.Mesh(ge, [pt, pt, al, dk][i % 4]); q.position.set(x, G.groundAt(x, z) + 0.05, z); q.rotation.set(-Math.PI / 2 + rn(-0.3, 0.3), 0, rn(0, TAU)); g.add(q); }
  g.traverse((o) => { if (o.isMesh) { o.updateMatrix(); o.receiveShadow = true; } }); mergeLocal(g); g.visible = false; G.world.add(g); return g;
}
/* the furrow she ploughs: from the touch to where she lies, wet sand turned up, banks either side. show(k): as far as she has got */
function ghFurrow() {
  const a = v3(GH.tx, 0, GH.tz), b = v3(GH.x, 0, GH.z), d = b.clone().sub(a), L = d.length() + 2.4; d.normalize(); const s = v3(-d.z, 0, d.x), O = [-2.5, -2.0, -1.6, -1.15, -0.5, 0.15, 0.8, 1.3, 1.75, 2.3], HH = [-0.03, 0.2, 0.26, 0.05, 0.03, 0.06, 0.03, 0.05, 0.3, -0.03], CC = [1, 0.95, 0.8, 0.52, 0.46, 0.5, 0.45, 0.55, 0.82, 1], n = 40, pos = [], col = [], ix = [];
  for (let i = 0; i <= n; i++) { const u = i / n, e = Math.min(1, u * 5) * (0.75 + 0.35 * Math.sin(u * 17) * Math.sin(u * 7 + 1)), w = lerp(0.55, 1.12, Math.min(1, u * 2.2)); O.forEach((o, j) => { const q = a.clone().addScaledVector(d, u * L - 0.6).addScaledVector(s, o * w + 0.09 * Math.sin(i * 1.7 + j)); const wet = CC[j] * (1 + 0.08 * Math.sin(i * 2.3 + j * 3)); pos.push(q.x, G.groundAt(q.x, q.z) + 0.015 + (HH[j] > 0.1 ? HH[j] * e : HH[j]), q.z); col.push(0.22 * wet, 0.175 * wet, 0.11 * wet); }); }
  const m = O.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j; ix.push(p, p + 1, p + m, p + m, p + 1, p + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); q.receiveShadow = true; q.frustumCulled = false; G.world.add(q);
  q.visible = false; return { m: q, show: (k) => { q.visible = k > 0; g.setDrawRange(0, Math.round(k * n) * (m - 1) * 6); } };
}
const ghLieAt = (e) => { const x = GH.x + e[1], z = GH.z + e[2]; return v3(x, G.groundAt(x, z) + 0.08, z); };
/* ---- the moment of the hit: the tail end goes its own way into the sea, chips stream off the stump, the cowl works loose and is torn off ---- */
function ghTorn(D, H, live, isDown) {
  D.hit(); const v = H.v.clone().multiplyScalar(0.72).add(v3(rand(-2, 2), 4.5, 5)), w = v3(1.3, 3.4, 2.1), g = D.tailEnd, tq = new THREE.Quaternion(), te = new THREE.Euler(), lp = g.position.clone(), fe = addEmitter(g.position, 'fire', 0.8, 22, 14), root = D.root; let t = 0, chip = 0.2, cow = 0;
  G.updaters.push((dt) => { if (!live()) return true; v.y -= 9.8 * dt; v.multiplyScalar(1 - dt * 0.18); g.position.addScaledVector(v, dt); tq.setFromEuler(te.set(w.x * dt, w.y * dt, w.z * dt)); g.quaternion.premultiply(tq); fe.pos.copy(g.position); if (g.position.distanceTo(lp) > 1.6) { skyPuff(g.position, { life: rand(9, 16), s0: 1.2, s1: 5, c: GH_SM, a: 0.45 }); lp.copy(g.position); }
    const gy = Math.max(-0.3, G.groundAt(g.position.x, g.position.z)); if (g.position.y < gy + 0.3) { fe.life = 0.01; G.world.remove(g); if (gy < 0) { FX.splash(g.position, 5); SFX.explosion(g.position, 0.5); } else explode(g.position.clone(), { noPlayer: true, noAlly: true, size: 1.4, dmg: 0, vdmg: 0, radius: 1 }); return true; } });
  /* small stuff: plates and foil off the broken end */
  const al = [mat('ghwAlD', {}), mat('ghwLin', {}), mat('ghwDk', {})]; const drop = (p, vel, s) => { const c = new THREE.Mesh(boxGeo(1, 1, 1), pick(al)), q = v3(rand(-9, 9), rand(-9, 9), rand(-9, 9)); c.scale.set(s * rand(0.5, 1.5), s * 0.06, s * rand(0.4, 1.2)); c.position.copy(p); G.world.add(c); G.updaters.push((dt) => { vel.y -= 7 * dt; vel.multiplyScalar(1 - dt * 0.9); c.position.addScaledVector(vel, dt); c.rotation.x += q.x * dt; c.rotation.y += q.y * dt; c.rotation.z += q.z * dt; if (!live() || c.position.y < G.groundAt(c.position.x, c.position.z) || c.position.y < -0.4) { G.world.remove(c); return true; } }); };
  const c = D.cowl, at = v3(-1.32, 1.42, 0.7); root.add(c); c.position.copy(at); c.rotation.set(0, 0, 0); c.visible = true;
  G.updaters.push((dt) => { if (!live() || isDown()) return true; t += dt; if ((chip -= dt) < 0) { chip = rand(0.08, 0.3); const p = root.localToWorld(v3(rand(-0.3, 0.3), rand(0.1, 0.8), 8.3)); drop(p, H.v.clone().multiplyScalar(0.7).add(v3(rand(-4, 4), rand(-1, 4), rand(-4, 4))), rand(0.1, 0.34)); for (let i = 0; i < 3; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, vx: H.v.x * 0.6 + rand(-4, 4), vy: rand(-1, 4), vz: H.v.z * 0.6 + rand(-4, 4), life: rand(0.3, 0.8), size: 0.09, color: [1, 0.75, 0.35], grav: 8 }); }
    if (cow === 0) { const k = clamp((t - 0.8) / 2.1, 0, 1); c.rotation.set(Math.sin(t * 31) * 0.03 * k, 0, -k * k * 0.5 - Math.abs(Math.sin(t * 23)) * 0.12 * k); if (k >= 1) { cow = 1; const p = root.localToWorld(at.clone()), q = root.getWorldQuaternion(new THREE.Quaternion()).multiply(c.quaternion), vel = H.v.clone().multiplyScalar(0.75).add(root.localToWorld(v3(-6, 1.5, 1)).sub(root.position)); root.remove(c); G.world.add(c); c.position.copy(p); c.quaternion.copy(q); SFX.metal(p); let ct = 0; G.updaters.push((d) => { if (!live()) return true; ct += d; vel.y -= 8 * d; vel.multiplyScalar(1 - d * 0.5); c.position.addScaledVector(vel, d); c.rotateX(5 * d); c.rotateZ(3.2 * d); const gy = G.groundAt(c.position.x, c.position.z); if (c.position.y < Math.max(gy, -0.3)) { if (gy < 0) FX.splash(c.position, 1.6); G.world.remove(c); return true; } }); } } });
}
/* the blades meet the sand: one after another they snap; three stay on the beach, one goes into the sea */
function ghBladesOff(D, live) {
  const R = D.m.rotor; R.visible = true; R.updateMatrixWorld(true); const rq = R.getWorldQuaternion(new THREE.Quaternion());
  D.blades.forEach((b, i) => { const g = b.g, e = GH_LIE.find((q) => q[0] === 'b' + i); g.position.copy(R.localToWorld(v3(Math.sin(b.a) * b.r, 0, Math.cos(b.a) * b.r))); g.quaternion.copy(rq).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), b.a)); g.visible = true;
    if (e) ghFling(g, ghLieAt(e), { head: e[3], tilt: e[4], dur: 1.5 + i * 0.22, turns: 2.5 + i * 0.6, top: 2.6 + i * 0.7, axis: i % 2 ? v3(0.25, 1, 0).normalize() : v3(1, 0.3, 0).normalize(), lift: 0.06 });
    else { const v = v3(7, 9, 15), ax = v3(1, 0.4, 0).normalize(); G.updaters.push((dt) => { if (!live()) return true; v.y -= 9.8 * dt; g.position.addScaledVector(v, dt); g.rotateOnAxis(ax, dt * 13); if (g.position.y < -0.3) { FX.splash(g.position, 2.4); G.world.remove(g); return true; } }); } });
  const h = R.getWorldPosition(v3()); for (let i = 0; i < 24; i++) particle({ add: true, x: h.x, y: h.y, z: h.z, vx: rand(-12, 12), vy: rand(-1, 7), vz: rand(-12, 12), life: rand(0.3, 0.9), size: 0.1, color: [1, 0.8, 0.45], grav: 9 });
}
