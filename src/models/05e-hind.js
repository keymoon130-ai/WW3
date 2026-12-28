/* ---------------- Mi-24V type gunship (the Russians' attack helicopter) ----------------
   Real size but for a longer tail boom (rotor 17.3 m across), nose to -z, origin under the mast at mid hull, wheels up as it flies. The two round
   canopies one above and behind the other (flat windscreens leaning back, painted frames, the crew inside), the two dust-separator domes
   over them, the fan intake and transmission fairing, side exhausts, a slab-sided cabin with its door and windows, the drooped stub
   wings with rocket pods and missile rails on the end plates, the chin gun, the sight and the aerial ball under the nose, the long
   air-data boom, a five-blade head, the swept fin with the three-blade tail rotor on its left.
   Built once; every later one shares its geometry. mesh.gun: where its gun fires from, mesh.pods: half the span between the pods,
   mesh.size: half extents for hits */
let HIND_T = null; const HIND_BOOM = 2.2; /* the tail boom this much longer than the real one (the user likes the long tail) */
/* a hull lofted through key sections [z, w, h, yc, n] (filled in smoothly between them), each section plane leaning back by `lean`;
   keep(z, deg) picks the faces (deg: 0 right, 90 up), so panes and frames are cut from one shape along its own grid */
function loftSecs(keys, sub = 3, at = null) { let secs = [];
  const cr = (a, b, c, d, t) => { const m0 = (c - a) / 2, m1 = (d - b) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m1; };
  for (let i = 0; i < keys.length - 1; i++) { const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)];
    for (let j = 0; j < sub; j++) { const t = j / sub, s = [lerp(b[0], c[0], t)]; for (let q = 1; q < 5; q++) { const lo = Math.min(b[q], c[q]), hi = Math.max(b[q], c[q]), pad = (hi - lo) * 0.1; s.push(clamp(cr(a[q], b[q], c[q], d[q], t), lo - pad, hi + pad)); } secs.push(s); } }
  secs.push(keys[keys.length - 1].slice());
  if (at) { /* sections put in exactly at these z, so an opening's edges fall on them */ for (const z of at) { const i = secs.findIndex((s) => s[0] > z); if (i < 1 || z - secs[i - 1][0] < 1e-4) continue; const a = secs[i - 1], b = secs[i], t = (z - a[0]) / (b[0] - a[0]); secs.splice(i, 0, a.map((v, q) => lerp(v, b[q], t))); } }
  return secs;
}
function hindLoft(keys, o = {}) {
  const { sub = 3, rs = 36, lean = 0, keep = null, grow = 0, caps = true, at = null } = o, secs = loftSecs(keys, sub, at);
  const pos = [], idx = [], N = secs.length;
  for (const [z, w, h, yc, n] of secs) for (let k = 0; k <= rs; k++) { const a = k / rs * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / n, y = yc + (h / 2 + grow) * Math.sign(s) * Math.pow(Math.abs(s), e); pos.push((w / 2 + grow) * Math.sign(c) * Math.pow(Math.abs(c), e), y, z + (y - yc) * lean); }
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < rs; k++) { if (keep && !keep((secs[i][0] + secs[i + 1][0]) / 2, (k + 0.5) / rs * 360)) continue; const a = i * (rs + 1) + k, b = a + rs + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  if (caps) for (const [i, first] of [[0, true], [N - 1, false]]) { const ci = pos.length / 3; pos.push(0, secs[i][3], secs[i][0]); for (let k = 0; k < rs; k++) { const a = i * (rs + 1) + k; first ? idx.push(ci, a + 1, a) : idx.push(ci, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* short hands for building parts under a group */
function airKit(par) {
  const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, p = par) => mk(p, g, m, x, y, z, rx, ry, rz);
  return { add, box: (w, h, d, m, x, y, z, rx, ry, rz, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz, p), cyl: (r0, r1, L, m, x, y, z, rx, ry, rz, s = 16, p) => add(new THREE.CylinderGeometry(r0, r1, L, s), m, x, y, z, rx, ry, rz, p),
    ball: (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, r > 0.25 ? 22 : 12, r > 0.25 ? 14 : 8); g.scale(sx, sy, sz); return add(g, m, x, y, z); } };
}
/* a round bar from a to b */
function airRod(add, r, m, a, b, s = 12) { const d = b.clone().sub(a), c = add(new THREE.CylinderGeometry(r, r, d.length(), s), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return c; }
/* everything under g into one mesh per material (panes and markings too); the painted parts take their place on the paint's side picture:
   uvAt(point, lies flat) → [u, v] */
/* the plain-coloured parts of a finished model in one mesh, each vertex keeping its own colour, gloss and metal (solJoin): it looks the
   same and is one draw (and one in the shadow pass) in place of a dozen. Not for a model that is baked again into something else (a
   ship's deck, the static map), nor one whose materials are looked through afterwards (the craft we ride): both would lose the colours */
function plainJoin(g) {
  if (G.wsNoMerge) return g; for (const sh of [true, false]) { const L = g.children.filter((o) => o.isMesh && o.visible && !o.userData.nomerge && !o.children.length && o.castShadow === sh && solIsPlain(o.material) && !o.material.flatShading && !o.material.polygonOffset); if (L.length < 2) continue;
    for (const o of L) { o.updateMatrix(); g.remove(o); } const me = new THREE.Mesh(solJoin(L.map((o) => [o, 0, o.matrix]), true, false), solPlain(false)); me.castShadow = sh; me.receiveShadow = true; me.userData.merged = true; g.add(me); }
  return g;
}
function airBake(g, paint, uvAt, shadow) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), L = []; g.traverse((o) => { if (o.isMesh) L.push(o); });
  for (const o of L) { if (o.parent === g) continue; const m4 = inv.clone().multiply(o.matrixWorld); o.parent.remove(o); m4.decompose(o.position, o.quaternion, o.scale); g.add(o); }
  for (const c of g.children.slice()) if (!c.isMesh) g.remove(c);
  for (const o of L) { if (o.material !== paint) continue; o.updateMatrix(); const p = o.geometry.attributes.position, n = o.geometry.attributes.normal, uv = o.geometry.attributes.uv, q = v3(), u = v3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrix); let top = 0; for (let i = 0; i < p.count; i++) top += Math.abs(u.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().y);
    const flat = top / p.count > 0.75; for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(o.matrix); const [a, b] = uvAt(q, flat); uv.setXY(i, a, b); } }
  const tr = new Set(L.map((o) => o.material).filter((m) => m.transparent)); tr.forEach((m) => { m.transparent = false; }); mergeLocal(g); tr.forEach((m) => { m.transparent = true; });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = shadow && !o.material.transparent; o.receiveShadow = true; } });
}
/* the paint: the whole side of the aircraft on one picture (18 m by 5 m): two greens and a sand in soft patches, the pale blue belly,
   panel lines and rivets, streaks, soot behind the exhausts */
function hindPaint() {
  if (MATS.hindPaint) return MATS.hindPaint;
  const W = 2048, H = 640, X = (z) => (z + 6.6) / 18 * W, Y = (y) => H - (y + 1.7) / 5 * H;
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = '#6d7050'; g.fillRect(0, 0, W, H);
    const blob = (cx, cy, r, col) => { g.fillStyle = col; g.beginPath(); const n = 14, p = rand(0, TAU); for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = r * (1 + 0.32 * Math.sin(a * 2 + p) + 0.2 * Math.sin(a * 3 + p * 2)); g.lineTo(cx + Math.cos(a) * q * 1.5, cy + Math.sin(a) * q); } g.fill(); };
    g.filter = 'blur(5px)'; for (let i = 0; i < 30; i++) blob((i + rand(0.3, 0.7)) / 30 * W, H * ([0.2, 0.62, 0.4, 0.78][i % 4] + rand(-0.06, 0.06)), rand(46, 72), i % 3 === 1 ? '#9a8d5e' : '#33422e');
    g.filter = 'none'; { const y0 = Y(-0.75), y1 = Y(-1.0), gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(120,138,142,0)'); gr.addColorStop(1, 'rgba(120,138,142,1)'); g.fillStyle = gr; g.fillRect(0, y0, W, H - y0); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(20,22,14,0.07)' : 'rgba(210,205,170,0.05)'; g.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 3)); }
    const line = (x0, y0, x1, y1) => { g.strokeStyle = 'rgba(18,20,14,0.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(200,200,170,0.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 1.6, y0 + 1.6); g.lineTo(x1 + 1.6, y1 + 1.6); g.stroke();
      g.fillStyle = 'rgba(15,16,12,0.5)'; const L = Math.hypot(x1 - x0, y1 - y0); for (let d = 4; d < L; d += 9) g.fillRect(x0 + (x1 - x0) * d / L + 3, y0 + (y1 - y0) * d / L + 3, 1.6, 1.6); };
    for (let z = -5.9; z < 11; z += 0.85) line(X(z), 0, X(z), H); for (const y of [-1.0, -0.35, 0.72, 1.3, 1.9]) line(0, Y(y), W, Y(y));
    for (let i = 0; i < 26; i++) { const x = rand(0, W), y = rand(0, H * 0.8), w = rand(22, 60), h = rand(18, 40); g.strokeStyle = 'rgba(18,20,14,0.45)'; g.lineWidth = 1.3; g.strokeRect(x, y, w, h); }
    for (let i = 0; i < 150; i++) { const x = rand(0, W), y = rand(0, H * 0.8), l = rand(20, 90), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(22,20,14,0.22)'); gr.addColorStop(1, 'rgba(22,20,14,0)'); g.fillStyle = gr; g.fillRect(x, y, rand(1, 3.5), l); }
    for (let i = 0; i < 26; i++) { const x = X(rand(1.1, 3.2)), y = Y(rand(1.15, 1.75)), r = rand(24, 60), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(14,13,11,0.24)'); gr.addColorStop(1, 'rgba(14,13,11,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  return (MATS.hindPaint = new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0.2, side: THREE.DoubleSide }));
}
function hindBuild() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const PT_ = hindPaint(), M = {
    dk: mat('hindDk', { color: 0x17191a, rough: 0.8, metal: 0.2 }), steel: mat('hindSteel', { color: 0x62666a, rough: 0.42, metal: 0.7 }), seam: mat('hindSeam', { color: 0x20241c, rough: 0.9 }),
    glass: mat('hindGlass', { color: 0x33474c, rough: 0.05, metal: 0.45, emissive: 0x070d0e, ei: 1, transparent: true, opacity: 0.6, depthWrite: false }), glassO: mat('hindGlassO', { color: 0x18242a, rough: 0.08, metal: 0.6 }),
    pod: mat('hindPod', { color: 0x596048, rough: 0.6, metal: 0.25 }), tube: mat('hindTube', { color: 0x6c6a3e, rough: 0.6, metal: 0.2 }), blade: mat('hindBlade', { color: 0x2a2d2b, rough: 0.6, metal: 0.25 }), tip: mat('hindTip', { color: 0xa8842a, rough: 0.6 }),
    rub: mat('rubber', { color: 0x202020, rough: 1 }), suit: mat('hindSuit', { color: 0x4a4e40, rough: 0.95 }), helm: mat('hindHelm', { color: 0xa8aaa2, rough: 0.5 }), lampR: mat('surRed', { color: 0x400808, emissive: 0xff2010, ei: 1.4 }), lampG: mat('surGrn', { color: 0x083008, emissive: 0x20ff40, ei: 1.2 }),
    face: surDecal('hindPodFace', 128, 128, (x) => { x.fillStyle = '#4c5240'; x.beginPath(); x.arc(64, 64, 63, 0, TAU); x.fill(); x.fillStyle = '#0b0c0b'; for (const [n, r] of [[1, 0], [6, 23], [13, 48]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 9.5, 0, TAU); x.fill(); } }),
  };
  const { add, box, cyl, ball } = airKit(body);
  /* the hull: a blunt nose, flat cabin sides, a long tapering boom */
  add(hindLoft([[-5.98, 0.5, 0.56, -0.5, 2.2], [-5.9, 0.88, 0.9, -0.5, 2.5], [-5.6, 1.14, 1.22, -0.47, 2.8], [-4.9, 1.34, 1.5, -0.43, 3], [-4.0, 1.46, 1.74, -0.36, 3.1], [-3.2, 1.6, 2.06, -0.22, 3.4], [-2.4, 1.7, 2.36, -0.1, 3.8], [-1.6, 1.76, 2.52, -0.02, 4.2],
    [2.0, 1.76, 2.52, -0.02, 4.2], [2.9, 1.66, 2.3, 0.08, 3.7], [3.9, 1.36, 1.8, 0.29, 3.1], [5.2, 1.0, 1.22, 0.5, 2.5], [8.8, 0.56, 0.68, 0.68, 2.2], [10.3, 0.4, 0.5, 0.76, 2]], { rs: 40 }), PT_);
  /* the two canopies */
  const canopy = (keys, lean, pane) => { add(hindLoft(keys, { lean, keep: (z, d) => !pane(z, d), caps: false, sub: 5, rs: 40 }), PT_); add(hindLoft(keys, { lean, keep: pane, grow: -0.012, caps: false, sub: 5, rs: 40 }), M.glass);
    const [z, w, h, yc, n] = keys[0], ring = [], disc = []; for (let k = 0; k <= 36; k++) { const a = k / 36 * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / n, y = (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), e); ring.push(v3((w / 2) * Math.sign(c) * Math.pow(Math.abs(c), e), yc + y, z + y * lean)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring), 36, 0.034, 6), PT_);
    { const p = [0, yc, z], ix = []; for (const q of ring) p.push(q.x, q.y, q.z); for (let k = 1; k < ring.length; k++) ix.push(0, k + 1, k); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); add(g, M.glass); } };
  const F = [[-5.8, 0.88, 1.08, 0.12, 2.1], [-5.45, 1.08, 1.3, 0.18, 2.1], [-4.9, 1.2, 1.42, 0.2, 2.2], [-4.3, 1.26, 1.44, 0.22, 2.3], [-3.7, 1.24, 1.3, 0.24, 2.4]];
  const R = [[-4.18, 0.82, 1.0, 0.92, 2.1], [-3.95, 1.04, 1.22, 0.94, 2.1], [-3.5, 1.2, 1.4, 0.92, 2.2], [-2.9, 1.26, 1.44, 0.9, 2.3], [-2.2, 1.3, 1.36, 0.9, 2.6], [-1.7, 1.2, 1.1, 0.95, 3]];
  const up = (d) => Math.abs(d - 90);
  canopy(F, 0.5, (z, d) => d > 6 && d < 174 && ((z > -5.7 && z < -5.3 && up(d) > 22) || (z > -5.24 && z < -4.36 && up(d) < 80)));
  canopy(R, 0.5, (z, d) => d > 6 && d < 174 && z > -4.02 && z < -2.75 && up(d) > 5 && up(d) < 76 && !(z > -3.72 && z < -3.62));
  for (const [y, z] of [[0.18, -4.75], [0.95, -3.2]]) { box(0.95, 0.9, 1.15, M.dk, 0, y - 0.42, z + 0.05); box(0.5, 0.72, 0.12, M.suit, 0, y + 0.12, z + 0.42, -0.15); /* tub, seat back, the man in it */
    ball(0.17, M.suit, 0, y + 0.06, z + 0.16, 1.25, 1.3, 0.8); ball(0.135, M.helm, 0, y + 0.38, z + 0.12, 1, 1.05, 1.1); box(0.2, 0.075, 0.04, M.dk, 0, y + 0.38, z - 0.02); box(0.62, 0.22, 0.1, M.dk, 0, y + 0.02, z - 0.42, -0.4); }
  ball(0.5, M.dk, 0, 0.06, -5.25, 0.98, 0.36, 1.06); /* the dark coaming under the front glass */
  box(0.03, 0.4, 0.02, M.dk, 0.08, 0.2, -5.84, 0.5, 0, 0.5); box(0.03, 0.36, 0.02, M.dk, 0.08, 1.0, -4.2, 0.5, 0, 0.5); /* wipers */
  /* engines side by side: the dust-separator domes, the cowlings, the exhausts turned out; the fan intake and gearbox fairing between */
  for (const s of [-1, 1]) {
    ball(0.41, PT_, s * 0.43, 1.74, -1.98, 1, 1, 1.12); add(new THREE.TorusGeometry(0.385, 0.028, 8, 32), M.steel, s * 0.43, 1.74, -1.68); cyl(0.33, 0.36, 0.3, M.dk, s * 0.43, 1.73, -1.55, Math.PI / 2, 0, 0, 24);
    { const g = hindLoft([[-1.62, 0.8, 0.8, 0, 2.2], [-0.8, 0.88, 0.98, -0.06, 2.6], [0.9, 0.88, 1.0, -0.08, 2.8], [1.8, 0.74, 0.78, -0.14, 2.6], [2.7, 0.3, 0.3, -0.26, 2]], { rs: 28 }); add(g, PT_, s * 0.44, 1.62, 0); }
    { const g = new THREE.CylinderGeometry(0.3, 0.27, 0.5, 24, 1, true); add(g, PT_, s * 0.95, 1.52, 0.95, 0, s * 0.25, -s * (Math.PI / 2 - 0.05)); add(new THREE.CircleGeometry(0.28, 24), M.dk, s * 1.1, 1.53, 0.98, 0, s * (Math.PI / 2 + 0.25), 0); add(new THREE.TorusGeometry(0.295, 0.022, 8, 28), M.steel, s * 1.19, 1.53, 0.99, 0, s * (Math.PI / 2 + 0.25), 0); }
    for (let i = 0; i < 4; i++) box(0.02, 0.12, 0.34, M.seam, s * 0.885, 1.55, -1.1 + i * 0.42); box(0.02, 0.02, 2.6, M.seam, s * 0.885, 1.28, -0.2);
  }
  add(hindLoft([[-1.35, 0.62, 0.62, 2.02, 2], [-0.9, 0.86, 0.86, 2.04, 2.2], [0.5, 0.9, 0.9, 2.02, 2.4], [1.8, 0.66, 0.7, 1.9, 2.4], [3.2, 0.36, 0.5, 1.62, 2.2], [4.6, 0.2, 0.3, 1.14, 2]], { rs: 30 }), PT_);
  add(new THREE.CircleGeometry(0.25, 24), M.dk, 0, 2.02, -1.362, 0, Math.PI); add(new THREE.TorusGeometry(0.29, 0.035, 8, 28), PT_, 0, 2.02, -1.36); for (let i = 0; i < 6; i++) box(0.035, 0.46, 0.01, M.steel, 0, 2.02, -1.368, 0, 0, i * Math.PI / 6); cyl(0.07, 0.07, 0.04, M.steel, 0, 2.02, -1.38, Math.PI / 2);
  cyl(0.15, 0.17, 0.34, M.steel, 0, 2.18, 2.2); for (let i = 0; i < 3; i++) cyl(0.175, 0.175, 0.025, M.dk, 0, 2.1 + i * 0.09, 2.2); /* the infra-red jammer */
  cyl(0.12, 0.12, 0.3, M.dk, -0.5, 1.55, 2.55, 0, 0, Math.PI / 2); cyl(0.13, 0.13, 0.02, M.steel, -0.65, 1.55, 2.55, 0, 0, Math.PI / 2);
  /* cabin: the two-leaf door each side, its four windows, the step, a hinge line, small scoops */
  for (const s of [-1, 1]) { const X = s * 0.885;
    for (const z of [-0.98, 0.42, -0.28]) box(0.012, 1.78, 0.022, M.seam, X, -0.12, z); for (const y of [0.76, -0.1, -1.0]) box(0.012, 0.022, 1.4, M.seam, X, y, -0.28);
    for (const z of [-0.78, -0.48, 0.0, 0.26, 0.72, 1.02]) { box(0.02, 0.36, 0.24, M.seam, X, 0.32, z); box(0.026, 0.3, 0.18, M.glassO, X, 0.32, z); }
    box(0.03, 0.03, 0.2, M.steel, X, 0.02, -0.4); box(0.03, 0.03, 0.2, M.steel, X, -0.2, -0.4); box(0.14, 0.03, 0.9, M.dk, s * 0.86, -1.12, -0.28);
    { const g = hindLoft([[-0.3, 0.1, 0.1, 0, 2], [-0.1, 0.2, 0.2, 0, 2], [0.35, 0.18, 0.18, 0, 2], [0.5, 0.05, 0.05, 0, 2]], { rs: 14, sub: 3 }); add(g, PT_, s * 0.95, 0.86, -1.75); }
    ball(0.12, M.steel, s * 0.72, -0.72, -3.3); cyl(0.09, 0.09, 0.03, M.glassO, s * 0.75, -0.72, -3.41, Math.PI / 2 - 0.1);
    ball(0.3, PT_, s * 0.5, -1.05, 2.75, 1, 0.62, 2.4); cyl(0.32, 0.32, 0.18, M.rub, s * 0.52, -1.12, 2.7, 0, 0, Math.PI / 2, 20); /* the main wheels folded in, half out of their doors */
    cyl(0.2, 0.2, 0.12, M.rub, s * 0.13, -1.2, -3.55, 0, 0, Math.PI / 2, 18); box(0.05, 0.12, 0.6, PT_, s * 0.27, -1.2, -3.5, 0, 0, s * 0.3);
    box(0.09, 0.2, 0.5, M.steel, s * 0.5, 0.42, 5.2); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(0.02, 0.06, 0.1, M.dk, s * 0.55, 0.37 + j * 0.09, 5.04 + i * 0.16); /* flare boxes */
  }
  /* the stub wings: drooped, nose up, thick at the root; two pods under each, the end plate with its missile rails */
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.8, 0.5, 0.75); w.rotation.set(0.28, 0, -s * 0.21); body.add(w);
    { const g = hindLoft([[0, 1.62, 0.3, 0, 2], [1.2, 1.36, 0.23, 0, 2], [2.42, 1.08, 0.15, 0, 2]], { rs: 28, sub: 3 }); g.rotateY(s * Math.PI / 2); add(g, PT_, 0, 0, 0, 0, 0, 0, w); }
    box(2.0, 0.012, 0.02, M.seam, s * 1.2, 0.1, 0.3, 0, 0, 0, w); box(2.0, 0.012, 0.02, M.seam, s * 1.2, -0.1, 0.3, 0, 0, 0, w);
    for (const wx of [1.62, 2.32]) { const wy = 0.5 - (wx - 0.8) * 0.213; box(0.1, 0.42, 0.72, PT_, s * wx, wy - 0.26, 0.72); box(0.13, 0.06, 0.86, M.dk, s * wx, wy - 0.46, 0.72);
      cyl(0.265, 0.265, 1.35, M.pod, s * wx, wy - 0.76, 0.6, Math.PI / 2, 0, 0, 26); cyl(0.265, 0.12, 0.4, M.pod, s * wx, wy - 0.76, 1.47, -Math.PI / 2, 0, 0, 26); for (const z of [0.05, 0.6, 1.15]) add(new THREE.TorusGeometry(0.267, 0.012, 6, 26), M.seam, s * wx, wy - 0.76, z);
      { const f = new THREE.Mesh(new THREE.CircleGeometry(0.262, 26), M.face); f.position.set(s * wx, wy - 0.76, -0.082); f.rotation.y = Math.PI; body.add(f); } }
    { const ex = s * 3.2, ey = 0.0; const g = plateZY([[0.35, 0.12], [1.2, 0.12], [1.05, -0.86], [0.5, -0.86]], 0.08); add(g, PT_, ex, ey, 0); box(0.36, 0.05, 1.0, M.pod, ex, ey - 0.88, 0.72); cyl(0.02, 0.02, 0.4, M.steel, ex, ey - 0.88, -0.2, Math.PI / 2, 0, 0, 6);
      for (const d of [-0.15, 0.15]) { cyl(0.075, 0.075, 1.85, M.tube, ex + d, ey - 1.0, 0.68, Math.PI / 2, 0, 0, 14); for (const z of [-0.25, 1.6]) cyl(0.082, 0.082, 0.08, M.dk, ex + d, ey - 1.0, z, Math.PI / 2, 0, 0, 14); }
      box(0.05, 0.05, 0.14, s < 0 ? M.lampR : M.lampG, s * 3.26, 0.06, 0.55); } }
  /* under the nose: the gun turret with its four barrels, the sight housing on the right, the aerial ball on the left */
  cyl(0.29, 0.29, 0.2, PT_, 0, -1.13, -5.12, 0, 0, 0, 24); ball(0.27, M.dk, 0, -1.26, -5.14, 1, 0.8, 1.1); for (const [x, y] of [[-0.035, 0.035], [0.035, 0.035], [-0.035, -0.035], [0.035, -0.035]]) cyl(0.017, 0.017, 1.0, M.steel, x, -1.29 + y, -5.75, Math.PI / 2, 0, 0, 8); cyl(0.06, 0.06, 0.14, M.dk, 0, -1.29, -5.6, Math.PI / 2, 0, 0, 12);
  { const g = hindLoft([[-0.55, 0.36, 0.36, 0, 3], [-0.3, 0.44, 0.46, 0, 3], [0.5, 0.42, 0.42, 0.03, 3], [0.8, 0.2, 0.2, 0.1, 2]], { rs: 20, sub: 3 }); add(g, PT_, 0.5, -1.05, -4.85); } box(0.26, 0.26, 0.02, M.glassO, 0.5, -1.05, -5.41); box(0.3, 0.03, 0.05, M.dk, 0.5, -0.9, -5.4);
  cyl(0.06, 0.08, 0.2, M.steel, -0.46, -1.02, -4.95); ball(0.2, M.dk, -0.46, -1.2, -5.0); cyl(0.12, 0.12, 0.03, M.steel, -0.46, -1.2, -5.18, Math.PI / 2); ball(0.12, M.glassO, 0, -0.55, -5.94); cyl(0.02, 0.012, 0.5, M.steel, -0.3, -0.42, -6.05, Math.PI / 2, 0, 0, 8);
  /* the air-data boom, aerials, mirror, beacons */
  cyl(0.022, 0.03, 1.45, M.steel, 0.4, 0.62, -6.0, Math.PI / 2 + 0.05, 0, 0, 8); box(0.02, 0.24, 0.05, M.steel, 0.4, 0.66, -6.6); box(0.2, 0.02, 0.05, M.steel, 0.4, 0.66, -6.5); cyl(0.045, 0.02, 0.1, M.dk, 0.4, 0.69, -6.72, Math.PI / 2, 0, 0, 8); box(0.07, 0.14, 0.3, PT_, 0.38, 0.55, -5.32);
  box(0.025, 0.5, 0.16, M.dk, 0, 1.25, 5.3, -0.35); cyl(0.01, 0.01, 0.7, M.dk, 0.15, 1.4, 6.6, -0.4, 0, 0, 5); box(0.025, 0.34, 0.2, M.dk, 0, -1.4, 0.6, 0.35); ball(0.065, M.lampR, 0, 1.02, 7.6); ball(0.065, M.lampR, 0, -1.32, 1.5);
  { const a = v3(0.1, 2.5, 10.9), b = v3(0.5, 0.95, 4.4), d = b.clone().sub(a), c = add(new THREE.CylinderGeometry(0.006, 0.006, d.length(), 4), M.dk); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
  /* tail: the swept fin (thick), the stabilisers, the tail rotor on the left, the bumper */
  { const g = hindLoft([[0, 1.5, 0.24, 0, 2], [1.3, 1.12, 0.18, 0, 2], [2.5, 0.82, 0.14, 0, 2]], { rs: 24, sub: 3 }); g.rotateY(Math.PI / 2); g.rotateZ(Math.PI / 2); /* spanwise up */ const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getY(i) * 0.52); g.computeVertexNormals(); add(g, PT_, 0, 0.72, 9.75); }
  ball(0.19, PT_, -0.02, 3.1, 11.02, 1, 1, 1.8);
  for (const s of [-1, 1]) { const g = hindLoft([[0, 0.92, 0.13, 0, 2], [1.62, 0.62, 0.08, 0, 2]], { rs: 20, sub: 3 }); g.rotateY(s * Math.PI / 2); add(g, PT_, s * 0.14, 0.78, 9.35); }
  cyl(0.03, 0.03, 0.62, M.steel, 0, 0.3, 10.0, 0.5, 0, 0, 8); box(0.1, 0.05, 0.3, M.dk, 0, 0.04, 9.86);
  cyl(0.1, 0.13, 0.34, M.steel, -0.24, 3.02, 11.0, 0, 0, Math.PI / 2);
  const tail = new THREE.Group(); tail.position.set(-0.45, 3.02, 11.0); root.add(tail); cyl(0.11, 0.11, 0.16, M.steel, 0, 0, 0, 0, 0, Math.PI / 2, 14, tail);
  for (let i = 0; i < 3; i++) { const q = new THREE.Group(); q.rotation.x = i * TAU / 3; tail.add(q); box(0.07, 0.4, 0.1, M.steel, 0, 0.25, 0, 0, 0, 0, q); box(0.035, 1.55, 0.27, M.blade, 0, 1.18, 0, 0, 0.12, 0, q); box(0.037, 0.12, 0.272, M.tip, 0, 1.89, 0, 0, 0.12, 0, q); }
  /* the main rotor head: hub, grips, dampers and links, five wide blades drooping a little */
  cyl(0.2, 0.24, 0.42, M.steel, 0, 2.56, 0, 0, 0, 0, 20); cyl(0.4, 0.4, 0.05, M.dk, 0, 2.6, 0, 0, 0, 0, 24); for (let i = 0; i < 3; i++) box(0.05, 0.3, 0.05, M.steel, Math.cos(i * TAU / 3) * 0.32, 2.5, Math.sin(i * TAU / 3) * 0.32);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.9, 0); root.add(rotor); cyl(0.32, 0.36, 0.22, M.steel, 0, 0, 0, 0, 0, 0, 20, rotor); cyl(0.2, 0.22, 0.24, M.dk, 0, 0.22, 0, 0, 0, 0, 18, rotor); cyl(0.16, 0.2, 0.05, M.steel, 0, 0.36, 0, 0, 0, 0, 18, rotor);
  for (let i = 0; i < 5; i++) { const q = new THREE.Group(); q.rotation.y = i * TAU / 5; rotor.add(q);
    box(0.26, 0.2, 0.42, M.steel, 0, 0, 0.46, 0, 0, 0, q); cyl(0.095, 0.095, 0.75, M.steel, 0, -0.01, 0.98, Math.PI / 2, 0, 0, 12, q); cyl(0.05, 0.05, 0.6, M.dk, 0.2, 0.03, 0.66, Math.PI / 2, 0.2, 0, 10, q); cyl(0.022, 0.022, 0.42, M.steel, -0.17, -0.2, 0.62, 0.1, 0, 0, 8, q); box(0.2, 0.07, 0.3, M.steel, 0, -0.02, 1.42, 0, 0, 0, q);
    for (let j = 0; j < 4; j++) box(0.52, 0.05, 1.79, M.blade, 0.03, -0.03 - j * j * 0.028 - 0.01, 2.44 + j * 1.77, 0.004 + j * 0.03, 0, 0.055, q); box(0.525, 0.052, 0.16, M.tip, 0.03, -0.375, 8.49, 0.1, 0, 0.055, q); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(8.65, 56).rotateX(-Math.PI / 2), mat('surDisc', { color: 0x202020, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); disc.position.set(0, 2.84, 0); root.add(disc);
  /* markings: the red star on the hull and the fin, the number */
  const star = surDecal('hindStar', 128, 128, (x) => { const s = (r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.4 : r; x.lineTo(64 + Math.cos(a) * q, 68 + Math.sin(a) * q); } x.fill(); }; s(63, '#a83028'); s(56, '#e2ddd0'); s(48, '#a3231d'); }), num = surText('hindNum', '72', 128, 96, 'bold 88px sans-serif', '#b8a13c');
  for (const s of [-1, 1]) for (const [m, w, h, x, y, z, ry] of [[star, 0.72, 0.72, 0.735, 0.45, 3.86, 0.24], [star, 0.5, 0.5, 0.125, 2.0, 10.48, 0], [num, 0.62, 0.48, 0.895, 0.98, 1.75, 0]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(s * x, y, z); q.rotation.y = s * (Math.PI / 2 - ry); body.add(q); }
  /* everything into one mesh per material; the painted parts take their place on the side picture (flat ones from above) */
  const uvAt = (q, top) => [(q.z + 6.6) / 18, ((top ? 0.3 + Math.abs(q.x) * 0.8 : q.y + Math.max(0, 0.5 - Math.abs(q.x)) * 0.25) + 1.7) / 5];
  for (const g of [body, rotor, tail]) airBake(g, PT_, uvAt, g === body);
  for (const o of body.children) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + HIND_BOOM * smooth(clamp((p.getZ(i) - 4.6) / 4, 0, 1))); p.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } /* the boom drawn out, the fin and stabilisers moved back whole */
  tail.position.z += HIND_BOOM;
  return { root, body, rotor, tail, disc };
}
function makeHindMesh() {
  if (G.wsNoMerge) return hindBuild(); /* the workshop wants its own, in parts */
  if (!HIND_T) HIND_T = hindBuild(); const root = HIND_T.root.clone(true), at = (k) => root.children[HIND_T.root.children.indexOf(HIND_T[k])];
  return { root, body: at('body'), rotor: at('rotor'), tail: at('tail'), disc: at('disc'), gun: v3(0, -1.3, -6.3), pods: 1.97, size: [1.5, 1.6, 5.6] };
}
