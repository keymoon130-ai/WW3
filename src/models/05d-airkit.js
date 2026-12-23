/* ---------------- windows cut into a lofted airframe ----------------
   Places on a hull are [z, angle]: the angle round its section, 0 = right side, 90 = top, 180 = left, -90 = belly. A window is a convex
   outline of such places with rounded corners; the skin is cut exactly along it whatever its own mesh, the pane fills the cut, and a raised
   frame follows it. keys: [z, width, height, centre y, squareness] as in hindLoft */
function airSkin(keys, sub = 3, at = null) {
  const secs = loftSecs(keys, sub, at), sec = (z) => { let i = 1; while (i < secs.length - 1 && secs[i][0] < z) i++; const a = secs[i - 1], b = secs[i], t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return a.map((v, q) => lerp(v, b[q], t)); };
  const P = (z, d, g = 0) => { const [, w, h, yc, n] = sec(z), a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); return v3((w / 2 + g) * r * c, yc + (h / 2 + g) * r * s, z); };
  const N = (z, d) => { const n = P(z, d + 0.6).sub(P(z, d - 0.6)).cross(P(z + 0.012, d).sub(P(z - 0.012, d))).normalize(), p = P(z, d); p.y -= sec(z)[3]; p.z = 0; return n.dot(p) < 0 ? n.negate() : n; };
  const ang = (f, n) => { f = clamp(f, -0.999, 0.999); return Math.atan2(f, Math.pow(1 - Math.pow(Math.abs(f), n), 1 / n)) * 180 / Math.PI; };
  return { secs, P, N, Y: (z, y) => { const s = sec(z); return [z, ang((y - s[3]) / (s[2] / 2), s[4])]; }, X: (z, x) => { const s = sec(z); return [z, 90 - ang(x / (s[1] / 2), s[4])]; }, /* the place at height y on the right side / x across the top */
    k: (z) => { const s = sec(z); return (s[1] + s[2]) / 4 * Math.PI / 180; } };
}
const airMir = (L) => L.map(([z, d]) => [z, 180 - d]).reverse();
/* corners → the outline, each corner rounded by r metres */
function airOutline(S, C, r = 0.08, seg = 5) {
  const k = S.k(C.reduce((a, c) => a + c[0], 0) / C.length), out = [], n = C.length;
  for (let i = 0; i < n; i++) { const p = C[i], a = C[(i + n - 1) % n], b = C[(i + 1) % n], to = (q) => { const L = Math.hypot(q[0] - p[0], (q[1] - p[1]) * k), t = Math.min(0.48, r / L); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }, u = to(a), v = to(b);
    for (let j = 0; j <= seg; j++) { const t = j / seg, m = (q) => (1 - t) * (1 - t) * u[q] + 2 * t * (1 - t) * p[q] + t * t * v[q]; out.push([m(0), m(1)]); } }
  let A = 0; for (let i = 0; i < out.length; i++) { const p = out[i], q = out[(i + 1) % out.length]; A += p[0] * q[1] - q[0] * p[1]; } return A < 0 ? out.reverse() : out;
}
function airGeo(pos, nor) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g; }
/* the skin with the outlines in `wins` cut out → { skin, panes: [geometry per window] }. clip: only what is inside this outline; grow: metres out */
function airShell(S, wins, o = {}) {
  const { rs = 48, clip = null, grow = 0, sink = 0.012, caps = true } = o, sk = [[], []], pn = wins.map(() => [[], []]), secs = S.secs;
  const half = (p, a, b, sg) => { const out = [], f = (q) => sg * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], fu = f(u), fv = f(v); if (fu >= 0) out.push(u); if ((fu > 0 && fv < 0) || (fu < 0 && fv > 0)) { const t = fu / (fu - fv); out.push([lerp(u[0], v[0], t), lerp(u[1], v[1], t)]); } } return out; };
  const area = (p) => { let A = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; A += u[0] * v[1] - v[0] * u[1]; } return Math.abs(A) / 2; };
  const inside = (p, W) => { for (let i = 0; i < W.length && p.length > 2; i++) p = half(p, W[i], W[(i + 1) % W.length], 1); return p.length > 2 && area(p) > 1e-4 ? p : null; };
  const emit = (B, p, g) => { const V = p.map(([z, d]) => S.P(z, d, g)), M = p.map(([z, d]) => S.N(z, d)); for (let i = 1; i < p.length - 1; i++) { const a = V[0], b = V[i], c = V[i + 1], f = b.clone().sub(a).cross(c.clone().sub(a)); const I = f.dot(M[0]) + f.dot(M[i]) >= 0 ? [0, i, i + 1] : [0, i + 1, i]; for (const q of I) { B[0].push(V[q].x, V[q].y, V[q].z); B[1].push(M[q].x, M[q].y, M[q].z); } } };
  const bb = wins.map((W) => [Math.min(...W.map((q) => q[0])), Math.max(...W.map((q) => q[0])), Math.min(...W.map((q) => q[1])), Math.max(...W.map((q) => q[1]))]);
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < rs; k++) { const z0 = secs[i][0], z1 = secs[i + 1][0], d0 = -90 + k / rs * 360, d1 = -90 + (k + 1) / rs * 360; let L = [[[z0, d0], [z1, d0], [z1, d1], [z0, d1]]]; if (clip) { const c = inside(L[0], clip); if (!c) continue; L = [c]; }
    wins.forEach((W, w) => { const b = bb[w]; if (b[0] > z1 || b[1] < z0 || b[2] > d1 || b[3] < d0) return; const nx = []; for (let p of L) { const c = inside(p, W); if (!c) { nx.push(p); continue; } emit(pn[w], c, grow - sink); for (let e = 0; e < W.length && p.length > 2; e++) { const q = half(p, W[e], W[(e + 1) % W.length], -1); if (q.length > 2 && area(q) > 1e-6) nx.push(q); p = half(p, W[e], W[(e + 1) % W.length], 1); } } L = nx; });
    for (const p of L) emit(sk, p, grow); }
  if (caps && !clip) for (const [q, nz] of [[0, -1], [secs.length - 1, 1]]) { const z = secs[q][0], c = v3(0, secs[q][3], z); for (let k = 0; k < rs; k++) { const a = S.P(z, k / rs * 360), b = S.P(z, (k + 1) / rs * 360); for (const p of nz > 0 ? [c, a, b] : [c, b, a]) { sk[0].push(p.x, p.y, p.z); sk[1].push(0, 0, nz); } } }
  return { skin: airGeo(sk[0], sk[1]), panes: pn.map((B) => airGeo(B[0], B[1])) };
}
/* a raised band along an outline, from w0 to w1 metres outside it (negative: inside) */
function airFrame(S, W, w0, w1, lift = 0.014, grow = 0) {
  const pts = [], k = S.k(W[0][0]); for (let i = 0; i < W.length; i++) { const a = W[i], b = W[(i + 1) % W.length], L = Math.hypot(b[0] - a[0], (b[1] - a[1]) * k), n = Math.max(1, Math.ceil(L / 0.11)); if (L < 1e-5) continue; for (let j = 0; j < n; j++) pts.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
  const mid = v3(), Q = pts.map(([z, d]) => S.P(z, d, grow)); Q.forEach((q) => mid.addScaledVector(q, 1 / Q.length)); const n = Q.length, R = Q.map((p, i) => { const nn = S.N(...pts[i]), t = Q[(i + 1) % n].clone().sub(Q[(i + n - 1) % n]).normalize(), o = t.clone().cross(nn).normalize(); if (o.dot(p.clone().sub(mid)) < 0) o.negate(); const at = (w, h) => p.clone().addScaledVector(o, w).addScaledVector(nn, h); return [at(w0, -0.03), at(w0, lift), at(w1, lift), at(w1, -0.01)].concat([nn, o]); });
  const pos = [], nor = []; for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n]; for (let j = 0; j < 3; j++) { const na = j === 1 ? a[4] : j ? a[5] : a[5].clone().negate(), nb = j === 1 ? b[4] : j ? b[5] : b[5].clone().negate(), V = [[a[j], na], [a[j + 1], na], [b[j + 1], nb], [b[j], nb]], f = V[1][0].clone().sub(V[0][0]).cross(V[2][0].clone().sub(V[0][0])); for (const q of f.dot(na) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { pos.push(V[q][0].x, V[q][0].y, V[q][0].z); nor.push(V[q][1].x, V[q][1].y, V[q][1].z); } } }
  return airGeo(pos, nor);
}
/* a man sitting, facing -z: M needs suit, skin, helm, dk */
function airMan(par, M, x, y, z, ry, armed = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); const K = airKit(g);
  K.ball(0.2, M.suit, 0, 0.28, 0.03, 1.05, 1.45, 0.75); K.ball(0.13, M.skin, 0, 0.66, -0.03, 0.9, 1, 1); K.ball(0.155, M.helm, 0, 0.71, 0.0, 1, 0.92, 1.1); K.box(0.2, 0.06, 0.05, M.dk, 0, 0.68, -0.15);
  for (const q of [-1, 1]) { K.box(0.15, 0.15, 0.46, M.suit, q * 0.11, 0.0, -0.2); K.box(0.13, 0.42, 0.14, M.suit, q * 0.11, -0.2, -0.42); K.box(0.12, 0.09, 0.26, M.dk, q * 0.11, -0.41, -0.47); K.box(0.11, 0.34, 0.12, M.suit, q * 0.25, 0.3, -0.03, 0.35); K.box(0.1, 0.11, 0.32, M.suit, q * 0.2, 0.14, -0.22, 0.1, q * 0.4); } if (armed) K.box(0.05, 0.62, 0.09, M.dk, 0.02, 0.08, -0.36, 0.25, 0, 0.2); }
/* a side picture of worn single-colour paint: panel lines at zs / ys, rivets, hatches, streaks; soot: [z0, z1, y0, y1] */
function airPaint(key, col, { z0, zl, y0, yl, W = 2048, H = 576, zs, ys, soot, ink = 1, camo }) {
  if (MATS[key]) return MATS[key]; const X = (z) => (z - z0) / zl * W, Y = (y) => H - (y - y0) / yl * H, base = new THREE.Color(col);
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, W, H); if (camo) camo(g, X, Y, W, H);
    g.filter = 'blur(14px)'; for (let i = 0; i < 46; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(20,20,12,${0.13 * ink})` : 'rgba(205,200,165,0.09)'; g.beginPath(); g.ellipse(rand(0, W), rand(0, H), rand(40, 130), rand(20, 60), 0, 0, TAU); g.fill(); } g.filter = 'none';
    for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(15,16,10,0.07)' : 'rgba(215,210,180,0.05)'; g.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 3)); }
    const line = (x0, y0, x1, y1) => { g.strokeStyle = `rgba(14,15,10,${0.55 * ink})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(215,212,185,0.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 1.6, y0 + 1.6); g.lineTo(x1 + 1.6, y1 + 1.6); g.stroke();
      g.fillStyle = `rgba(12,13,9,${0.42 * ink})`; const L = Math.hypot(x1 - x0, y1 - y0); for (let d = 4; d < L; d += 8) g.fillRect(x0 + (x1 - x0) * d / L + 3, y0 + (y1 - y0) * d / L + 3, 1.5, 1.5); };
    for (const z of zs) line(X(z), 0, X(z), H); for (const y of ys) line(0, Y(y), W, Y(y));
    for (let i = 0; i < 34; i++) { const x = rand(0, W), y = rand(0, H), w = rand(20, 56), h = rand(16, 38); g.strokeStyle = `rgba(14,15,10,${0.42 * ink})`; g.lineWidth = 1.2; g.strokeRect(x, y, w, h); }
    for (let i = 0; i < 150; i++) { const x = rand(0, W), y = rand(0, H * 0.8), l = rand(18, 80), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(18,17,10,0.2)'); gr.addColorStop(1, 'rgba(18,17,10,0)'); g.fillStyle = gr; g.fillRect(x, y, rand(1, 3), l); }
    if (soot) for (let i = 0; i < 24; i++) { const x = X(rand(soot[0], soot[1])), y = Y(rand(soot[2], soot[3])), r = rand(24, 64), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(12,11,8,0.2)'); gr.addColorStop(1, 'rgba(12,11,8,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  return (MATS[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.15, side: THREE.DoubleSide }));
}
