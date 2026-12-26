/* ---------------- the hand we see: one jointed model for the gun hands, the bare hands and every scene ----------------
   Sculpted in its own space: the palm faces -y, the fingers run to -z, the thumb is towards the other hand; the origin is the middle of the
   palm. Four fingers of three joints, a thumb of three, and a wrist that follows the forearm. It is bent on the CPU, and only when the pose
   really changes, so it is two ordinary meshes (hand, sleeve) and needs no program of its own.
   A pose: [index, middle, ring, little] each [knuckle, middle joint, end joint, spread], then the thumb [out, down, roll, joint, end joint] */
const FPF = [ /* x of the knuckle (thumb side negative), z, the three lengths, thickness */
  [-0.0290, -0.0400, [0.041, 0.0245, 0.0215], 0.0101], [-0.0096, -0.0445, [0.0455, 0.028, 0.0225], 0.0104], [0.0098, -0.0415, [0.0425, 0.0265, 0.022], 0.0099], [0.0278, -0.0335, [0.0335, 0.02, 0.019], 0.0088]];
const FPT = { at: [-0.0205, -0.0105, 0.025], L: [0.043, 0.032, 0.0265], r: 0.0118 };
const FPP = {
  open: [[0.1, 0.12, 0.08, 0.1], [0.08, 0.12, 0.08, 0.02], [0.1, 0.14, 0.1, -0.05], [0.14, 0.18, 0.12, -0.14], [0.75, 0.25, 0.5, 0.12, 0.12]],
  flat: [[-0.06, 0.05, 0.03, 0.14], [-0.08, 0.04, 0.03, 0.03], [-0.06, 0.05, 0.03, -0.08], [-0.04, 0.07, 0.04, -0.2], [0.95, 0.06, 0.25, 0.08, 0.02]],
  relax: [[0.3, 0.4, 0.22, 0.05], [0.42, 0.5, 0.28, 0.01], [0.5, 0.58, 0.32, -0.03], [0.55, 0.62, 0.34, -0.08], [0.5, 0.5, 0.6, 0.25, 0.25]],
  fist: [[1.25, 1.5, 0.85, 0], [1.32, 1.55, 0.85, 0], [1.36, 1.5, 0.85, 0], [1.38, 1.45, 0.8, -0.03], [0.42, 0.95, 0.9, 0.55, 0.65]],
  rung: [[1.02, 1.3, 0.75, 0.03], [1.08, 1.35, 0.75, 0], [1.12, 1.32, 0.75, 0], [1.16, 1.28, 0.7, -0.04], [0.5, 0.95, 0.75, 0.45, 0.5]], /* round a pipe or a rope */
  pistol: [[0.2, 0.62, 0.5, 0.02], [0.92, 1.3, 0.7, 0], [0.98, 1.32, 0.7, 0], [1.04, 1.3, 0.7, -0.03], [0.55, 0.62, 0.7, 0.3, 0.35]], /* round a pistol grip, the forefinger on the trigger */
  under: [[0.62, 0.72, 0.4, 0.05], [0.68, 0.74, 0.42, 0.01], [0.72, 0.76, 0.42, -0.02], [0.78, 0.78, 0.42, -0.06], [0.95, 0.3, 0.4, 0.1, 0.1]], /* a handguard lying in the palm, the thumb up its near side */
  mag: [[0.6, 0.9, 0.5, 0.04], [0.68, 0.95, 0.52, 0], [0.74, 0.95, 0.52, -0.02], [0.8, 0.92, 0.5, -0.05], [0.6, 0.75, 0.5, 0.2, 0.2]],
  pinch: [[0.75, 0.95, 0.5, 0], [0.9, 1.05, 0.6, 0], [1.0, 1.15, 0.65, 0], [1.08, 1.2, 0.65, -0.03], [0.3, 0.85, 0.6, 0.3, 0.25]],
  point: [[0.08, 0.14, 0.08, 0], [1.05, 1.35, 0.75, 0], [1.15, 1.4, 0.8, 0], [1.2, 1.4, 0.8, 0], [0.35, 0.9, 0.8, 0.5, 0.5]],
  reach: [[0.05, 0.2, 0.15, 0.18], [0.06, 0.2, 0.15, 0.04], [0.1, 0.24, 0.18, -0.1], [0.12, 0.3, 0.2, -0.24], [1.05, 0.2, 0.3, 0.1, 0.05]],
  nade: [[0.5, 0.78, 0.45, 0.06], [0.56, 0.82, 0.45, 0.01], [0.62, 0.84, 0.45, -0.03], [0.7, 0.86, 0.45, -0.08], [0.75, 0.7, 0.5, 0.3, 0.3]], /* round a grenade */
  tool: [[0.72, 0.8, 0.4, 0.02], [0.8, 1.05, 0.55, 0], [0.88, 1.15, 0.6, 0], [0.96, 1.15, 0.6, -0.03], [0.45, 0.8, 0.6, 0.25, 0.3]], /* round a pair of cutters */
  phone: [[0.5, 0.62, 0.35, 0.1], [0.55, 0.66, 0.38, 0.02], [0.6, 0.7, 0.4, -0.04], [0.68, 0.75, 0.4, -0.1], [0.85, 0.75, 0.4, 0.3, 0.25]],
};
const FPLOOK = { /* the colours are of the picture's light parts: shell (back), palm, pads, strap; cloth: the sleeve */
  rok: { glove: true, back: 0x3b3e33, palm: 0x57554b, pad: 0x1b1c1a, strap: 0x23241f, cloth: 'rok' },
  usmc: { glove: true, back: 0x8c7650, palm: 0x6e5a3c, pad: 0x3d3424, strap: 0x5a4a30, cloth: 'usmc' },
  rus: { glove: false, back: 0xd0a68c, palm: 0xdab09a, pad: 0xdba89a, strap: 0xd0a68c, cloth: 'rusfp' },
  civ: { glove: false, back: 0xc79a7b, palm: 0xd6aa8e, pad: 0xd9a593, strap: 0xc79a7b, cloth: 0x2e3036 },
};
let FPMAT = null;
function fpHandMat() { /* one material for every hand: knit and leather grain in the picture, the colour in the vertices */
  if (FPMAT) return FPMAT; const R = mulberry32(91);
  const map = canvasTex(256, 256, (g) => { g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) { const q = 205 + R() * 50 - ((x / 3 + y / 3) % 2) * 14 | 0; g.fillStyle = `rgb(${q},${q},${q})`; g.fillRect(x, y, 3, 3); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(40,36,30,.12)'; g.lineWidth = 1 + R() * 2; g.beginPath(); const x = R() * 256, y = R() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + R() * 30 - 15, y + R() * 30 - 15, x + R() * 60 - 30, y + R() * 24 - 12); g.stroke(); } });
  FPMAT = new THREE.MeshStandardMaterial({ map, normalMap: clothNormal(), vertexColors: true, roughness: 0.82, metalness: 0 }); FPMAT.normalScale.set(0.3, 0.3); FPMAT.envMapIntensity = 0.5; FPMAT.userData.hgDone = true; return FPMAT;
}
let FPSKIN = null; function fpSkinMat() { if (!FPSKIN) { FPSKIN = fpHandMat().clone(); FPSKIN.normalMap = clothNormal(); FPSKIN.normalScale.set(0.07, 0.07); FPSKIN.map = canvasTex(128, 128, (g) => { const R = mulberry32(17); g.fillStyle = '#f2ece8'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? 'rgba(190,90,60,.07)' : 'rgba(255,240,220,.08)'; g.beginPath(); g.arc(R() * 128, R() * 128, 2 + R() * 8, 0, 7); g.fill(); } }); FPSKIN.roughness = 0.58; FPSKIN.userData.hgDone = true; } return FPSKIN; }
/* the rest shape of one hand: positions, normals, colours and the joints each point hangs on (0 the palm, 1 the forearm, 2.. the fingers by threes) */
const FPGEO = {};
function fpHandShape(s, look) {
  const key = s + look; if (FPGEO[key]) return FPGEO[key]; const K = FPLOOK[look], gl = K.glove, P = [], N = [], U = [], C = [], B = [], I = [], col = (h) => new THREE.Color(h), BK = col(K.back), PM = col(K.palm), PD = col(K.pad), ST = col(K.strap), c = new THREE.Color();
  /* a tube along z: rings [z, x, y, rx, ry, n]; paint(a, i, nx, ny) -> colour; hang(z) -> [joint, joint, share of the second] */
  const tube = (R, seg, paint, hang, capA, capB) => { const n0 = P.length / 3, W = seg + 1, at = (i, j) => { const r = R[clamp(i, 0, R.length - 1)], a = j / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), e = 2 / (r[5] || 2); return [r[1] + Math.sign(ca) * Math.pow(Math.abs(ca), e) * r[3], r[2] + Math.sign(sa) * Math.pow(Math.abs(sa), e) * r[4], r[0]]; };
    for (let i = 0; i < R.length; i++) for (let j = 0; j <= seg; j++) { const p = at(i, j), a = at(i - 1, j), b = at(i + 1, j), l = at(i, j - 1), m = at(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [m[0] - l[0], m[1] - l[1], m[2] - l[2]]; let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const q = (R[R.length - 1][0] < R[0][0] ? 1 : -1) * (Math.hypot(nx, ny, nz) || 1); nx /= q; ny /= q; nz /= q;
      P.push(p[0], p[1], p[2]); N.push(nx, ny, nz); U.push(j / seg * (R[i][3] + R[i][4]) * 28, p[2] * 9); c.copy(paint(j / seg * TAU, i, nx, ny, p)); C.push(c.r, c.g, c.b); B.push(...hang(p[2], p)); }
    const fl = R[R.length - 1][0] < R[0][0]; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = n0 + i * W + j, b = a + W; fl ? I.push(a, a + 1, b + 1, a, b + 1, b) : I.push(a, b + 1, a + 1, a, b, b + 1); }
    for (const [on, i] of [[capA, 0], [capB, R.length - 1]]) if (on) { const r = R[i], k = P.length / 3, dz = (i ? 1 : -1) * Math.sign(R[R.length - 1][0] - R[0][0]); P.push(r[1], r[2], r[0]); N.push(0, 0, dz); U.push(0, 0); c.copy(paint(1.57, i, 0, 1, [r[1], r[2], r[0]])); C.push(c.r, c.g, c.b); B.push(...hang(r[0], [r[1], r[2], r[0]])); for (let j = 0; j < seg; j++) { const a = n0 + i * W + j; dz < 0 ? I.push(k, a, a + 1) : I.push(k, a + 1, a); } } };
  /* a soft pad sitting on the back of the hand or a finger */
  const pad = (x, y, z, rx, ry, rz, cl, h, e = 2) => { const g = new THREE.SphereGeometry(1, 10, 7), p = g.attributes.position, n0 = P.length / 3, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), d = p.getZ(i); P.push(x + f(a) * rx, y + f(b) * ry, z + f(d) * rz); let nx = a / rx, ny = b / ry, nz = d / rz; const l = Math.hypot(nx, ny, nz); N.push(nx / l, ny / l, nz / l); U.push(a * rx * 20, d * rz * 20); C.push(cl.r, cl.g, cl.b); B.push(...h); } for (const i of g.index.array) I.push(n0 + i); g.dispose(); };
  const g0 = gl ? 0.0011 : 0, dark = (q, k) => c.copy(q).multiplyScalar(k).clone(), two = (ny, k = 1) => { const t = lfS(-0.35, 0.05, ny); return c.copy(PM).lerp(BK, t).multiplyScalar(k).clone(); }, crease = gl ? 0.7 : 0.8;
  /* the palm: from the wrist to the knuckles, thicker on the thumb's side, hollow underneath */
  const pr = [[0.047, 0.0, -0.001, 0.0265, 0.0185, 2.1], [0.034, -0.001, -0.001, 0.0295, 0.0185, 2.2], [0.018, -0.001, -0.0005, 0.0345, 0.0178, 2.4], [0.0, 0.0, 0.0005, 0.0385, 0.0162, 2.6], [-0.018, 0.0, 0.001, 0.0395, 0.0146, 2.7], [-0.03, 0.0, 0.0002, 0.0385, 0.0122, 2.7], [-0.038, 0.0, -0.0015, 0.0355, 0.0082, 2.5], [-0.043, 0.0, -0.002, 0.029, 0.004, 2.2]].map((r) => [r[0], r[1], r[2], r[3] + g0, r[4] + g0, r[5]]);
  const PR = lfRings(pr.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5]]), 2).map((r) => [r[0], r[1], r[2], r[3], r[4], r[5]]);
  tube(PR, 26, (a, i, nx, ny, p) => { const seam = gl && Math.abs(ny) < 0.16 ? 0.72 : 1; return two(ny, seam * (gl ? 1 : 1 - 0.1 * Math.max(0, -ny))); }, (z) => [0, 1, lfS(0.03, 0.05, z) * 0.5], false, true);
  /* the wrist and the glove's cuff with its strap: they turn with the forearm */
  const cu = gl ? [[0.044, 0, -0.001, 0.0282, 0.0198, 2.1], [0.052, 0, -0.001, 0.0278, 0.0205, 2.1], [0.064, 0, 0, 0.0288, 0.0225, 2.1], [0.082, 0, 0, 0.031, 0.026, 2.1], [0.096, 0, 0, 0.032, 0.0275, 2.1]] : [[0.044, 0, -0.001, 0.0268, 0.0187, 2.1], [0.058, 0, -0.001, 0.0262, 0.0192, 2.1], [0.078, 0, 0, 0.0275, 0.0215, 2.1], [0.1, 0, 0, 0.03, 0.025, 2.1]];
  tube(lfRings(cu, 2), 22, (a, i, nx, ny) => two(ny, gl && i % 3 === 0 ? 0.86 : 1), (z) => [0, 1, 0.5 + 0.5 * lfS(0.045, 0.066, z)], false, false);
  if (gl) { tube([[0.054, 0, 0, 0.0282, 0.0208, 2.1], [0.0545, 0, 0, 0.0307, 0.0234, 2.1], [0.0685, 0, 0, 0.0316, 0.0252, 2.1], [0.069, 0, 0, 0.029, 0.023, 2.1]], 22, () => ST, (z) => [0, 1, 0.5 + 0.5 * lfS(0.045, 0.066, z)]); pad(0.008, 0.0235, 0.0615, 0.0125, 0.0036, 0.0062, PD, [0, 1, 0.9], 5); }
  /* the fingers */
  FPF.forEach(([x, z0, L, r], f) => { const b = 2 + f * 3, J = [z0, z0 - L[0], z0 - L[0] - L[1]], end = J[2] - L[2], rr = r + g0, hang = (z) => { const e = 0.0065; for (let j = 0; j < 3; j++) { const d = J[j] - z; /* >0: past the joint */ if (d < -e) return j ? [b + j - 1, b + j - 1, 0] : [0, 0, 0]; if (d <= e) return [j ? b + j - 1 : 0, b + j, lfS(-e, e, d)]; } return [b + 2, b + 2, 0]; };
    const kn = (z, k = 1) => [z, x, -0.0012 + 0.0006 * k]; const row = [[J[0] + 0.014, 0.8], [J[0] + 0.005, 1.0], [J[0] - 0.006, 1.03], [J[0] - L[0] * 0.35, 0.97], [J[0] - L[0] * 0.68, 0.93], [J[1] + 0.005, 0.97], [J[1], 0.985], [J[1] - 0.005, 0.95], [J[1] - L[1] * 0.5, 0.88], [J[2] + 0.0045, 0.89], [J[2], 0.9], [J[2] - 0.0045, 0.87], [J[2] - L[2] * 0.5, 0.86], [end + 0.0065, 0.76], [end + 0.0028, 0.58], [end + 0.0006, 0.32]];
    tube(row.map(([z, k]) => [...kn(z), rr * k, rr * k * 0.97, 2.15]), 14, (a, i, nx, ny) => { const j = i === 6 || i === 10; return i >= 11 && gl ? dark(ny < 0.3 ? PM : BK, i === 11 ? 0.62 : 0.94) : !gl && i >= 12 ? c.copy(two(ny)).lerp(col(0xd98f78), 0.22).clone() : two(ny, j ? (ny < 0 ? crease - 0.12 : crease) : 1); }, hang, false, true);
    if (gl) { pad(x, rr * 0.83, J[0] - L[0] * 0.5, rr * 0.72, 0.0024, L[0] * 0.27, PD, [b, b, 0], 4.5); pad(x, rr * 0.74, J[1] - L[1] * 0.5, rr * 0.62, 0.0019, L[1] * 0.25, PD, [b + 1, b + 1, 0], 4.5); }
    else pad(x, rr * 0.6, end + 0.0088, rr * 0.56, 0.0028, 0.0066, PD, [b + 2, b + 2, 0], 2.8); /* the nail */ });
  /* the knuckle guard: one moulded piece over four domes */
  if (gl) { FPF.forEach(([x, z0], f) => pad(x, 0.0116, z0 + 0.003, 0.0094, 0.0062, 0.0115, PD, [0, 2 + f * 3, 0.5], 2.6)); pad(-0.001, 0.0128, -0.026, 0.0335, 0.0038, 0.0068, PD, [0, 0, 0], 4); pad(0.001, 0.0158, 0.004, 0.017, 0.0022, 0.012, dark(BK, 0.72), [0, 0, 0], 5); }
  /* the thumb, laid out along -z from its root; its ball fills out the palm */
  { const [x, y, z0] = FPT.at, L = FPT.L, r = FPT.r + g0, J = [z0, z0 - L[0], z0 - L[0] - L[1]], end = J[2] - L[2], b = 14, hang = (z) => { const e = 0.007; for (let j = 0; j < 3; j++) { const d = J[j] - z; if (d < -e) return j ? [b + j - 1, b + j - 1, 0] : [0, b, 0.35]; if (d <= e) return j ? [b + j - 1, b + j, lfS(-e, e, d)] : [0, b, 0.35 + 0.65 * lfS(-e, e, d)]; } return [b + 2, b + 2, 0]; };
    const row = [[z0 + 0.012, 0.3, 0.3], [z0 + 0.006, 0.6, 0.56], [z0 - 0.004, 0.9, 0.82], [z0 - 0.018, 1.18, 1.02], [z0 - 0.032, 1.2, 1.08], [J[1], 1.06, 1.03], [J[1] - 0.007, 1.0, 0.97], [J[1] - 0.018, 0.95, 0.9], [J[2], 0.98, 0.93], [J[2] - 0.006, 0.97, 0.88], [J[2] - 0.015, 0.93, 0.8], [end + 0.006, 0.76, 0.62], [end + 0.0025, 0.55, 0.42], [end + 0.0004, 0.26, 0.2]];
    tube(row.map(([z, a, q]) => [z, x, y, r * a, r * q, 2.1]), 16, (a, i, nx, ny) => (i >= 10 && gl ? dark(PM, i === 10 ? 0.62 : 0.9) : !gl && i >= 11 ? c.copy(two(ny)).lerp(col(0xd98f78), 0.2).clone() : two(ny, i === 5 || i === 8 ? crease : 1)), hang, true, true);
    if (!gl) pad(x, y + r * 0.52, end + 0.0105, r * 0.62, 0.003, 0.0078, PD, [b + 2, b + 2, 0], 2.8); else pad(x, y + r * 0.78, J[1] - 0.014, r * 0.62, 0.003, 0.0095, PD, [b + 1, b + 1, 0], 3.4); }
  const n = P.length / 3; if (s < 0) { for (let i = 0; i < n; i++) { P[i * 3] *= -1; N[i * 3] *= -1; } for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } }
  return FPGEO[key] = { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), C: new Float32Array(C), B: new Float32Array(B), I, n };
}
/* the sleeve: cloth in folds, gathered at the cuff; +z runs to the elbow, the wrist at z = 0 */
const FPSL = {}; function fpSleeveGeo(look, s) {
  const k = look + s; if (FPSL[k]) return FPSL[k]; const civ = look === 'civ', R = [[0.016, 0, 0, 0.0345, 0.0305, 2, 0, 0.35], [0.0165, 0, 0, 0.0375, 0.0335, 2.05, 0.0006, 0.8], [0.024, 0, 0, 0.0392, 0.0352, 2.05, 0.0012, 0.92], [0.034, 0, 0, 0.0386, 0.0348, 2, 0.0014, 0.8], [0.05, 0, -0.001, 0.0425, 0.0388, 2, 0.0028], [0.085, 0, -0.002, 0.0462, 0.043, 2, 0.0036], [0.13, 0, -0.003, 0.0505, 0.0475, 2, 0.004], [0.19, 0, -0.004, 0.0545, 0.0525, 2, 0.0045], [0.27, 0, -0.004, 0.058, 0.0565, 2, 0.005], [0.36, 0, -0.004, 0.0605, 0.06, 2, 0.004], [0.62, 0, 0, 0.065, 0.065, 2, 0.003]].map((r) => (civ ? [r[0], r[1], r[2], r[3] * 0.98, r[4] * 0.98, r[5], r[6], r[7]] : r));
  const g = lfGeo(lfRings(R, 4), { seg: 30, axis: 'z', seed: s * 1.7 + 3, uv: 0.5 }); g.userData.keep = true; return FPSL[k] = g; }
const _fq = new THREE.Quaternion(), _fq2 = new THREE.Quaternion(), _fe = new THREE.Euler(), _fv = v3(), _fv2 = v3(), _fm = new THREE.Matrix4(), _fz = v3(0, 0, 1), _fo = v3(1, 1, 1);
const FPW = 0.05; /* the wrist: this far behind the middle of the palm */
/* a hand: s -1 left, 1 right. g holds the hand, sleeve beside it in the same parent space. hold(pose): bend it; place(pos, quat, shoulder) */
function fpHand(s, look, parent) {
  const S = fpHandShape(s, look), geo = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(S.P.slice(), 3), na = new THREE.BufferAttribute(S.N.slice(), 3); pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pa); geo.setAttribute('normal', na); geo.setAttribute('uv', new THREE.BufferAttribute(S.U, 2)); geo.setAttribute('color', new THREE.BufferAttribute(S.C, 3)); geo.setIndex(S.I);
  const g = new THREE.Group(), hand = new THREE.Mesh(geo, FPLOOK[look].glove ? fpHandMat() : fpSkinMat()), sleeve = new THREE.Mesh(fpSleeveGeo(look, s), clothMat(FPLOOK[look].cloth)); hand.frustumCulled = sleeve.frustumCulled = false; g.add(hand); parent.add(g, sleeve);
  const H = { s, look, g, hand, sleeve, cur: null, fore: new THREE.Quaternion(), last: '' }, M = Array.from({ length: 17 }, () => new THREE.Matrix4()), E = new Float32Array(17 * 12);
  const bend = (parentM, out, x, y, z, q) => { out.compose(_fv.set(x, y, z), q, _fo); if (parentM) out.premultiply(parentM); };
  H.pose = (p) => { H.cur = p; };
  H.update = () => { const p = H.cur; let key = ''; for (const r of p) for (const v of r) key += (v * 250 | 0) + ','; key += (H.fore.x * 150 | 0) + ',' + (H.fore.y * 150 | 0) + ',' + (H.fore.z * 150 | 0); if (key === H.last) return; H.last = key;
    M[0].identity(); _fm.makeTranslation(0, 0, -FPW); M[1].compose(_fv.set(0, 0, FPW), H.fore, _fo).multiply(_fm);
    const raw = []; FPF.forEach(([x, z0, L], f) => { const q = p[f], b = 2 + f * 3; let par = null; for (let j = 0; j < 3; j++) { _fe.set(-q[j], j ? 0 : q[3] * s, 0, 'YXZ'); _fq.setFromEuler(_fe); const m = M[b + j]; bend(par, m, j ? 0 : x * s, 0, j ? -L[j - 1] : z0, _fq); par = m; raw.push(m); } });
    { const t = p[4], [x, y, z0] = FPT.at, L = FPT.L; let par = null; for (let j = 0; j < 3; j++) { if (!j) _fe.set(-t[1], t[0] * s, t[2] * s, 'YXZ'); else _fe.set(j === 1 ? -t[3] * 0.35 : 0, -t[2 + j] * s, 0, 'YXZ'); _fq.setFromEuler(_fe); const m = M[14 + j]; bend(par, m, j ? 0 : x * s, j ? 0 : y, j ? -L[j - 1] : z0, _fq); par = m; } }
    /* back to the rest shape: each joint's own place taken off (done after, so the chain above stays clean) */
    FPF.forEach(([x, z0, L], f) => { let z = z0; for (let j = 0; j < 3; j++) { M[2 + f * 3 + j].multiply(_fm.makeTranslation(-x * s, 0, -z)); z -= L[j]; } }); { let z = FPT.at[2]; for (let j = 0; j < 3; j++) { M[14 + j].multiply(_fm.makeTranslation(-FPT.at[0] * s, -FPT.at[1], -z)); z -= FPT.L[j]; } }
    for (let i = 0; i < 17; i++) { const e = M[i].elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) E[i * 12 + r * 4 + c] = e[c * 4 + r]; }
    const A = pa.array, Q = na.array, SP = S.P, SN = S.N, SB = S.B; for (let i = 0; i < S.n; i++) { const a = SB[i * 3] * 12, b = SB[i * 3 + 1] * 12, w = SB[i * 3 + 2], v = 1 - w, x = SP[i * 3], y = SP[i * 3 + 1], z = SP[i * 3 + 2], nx = SN[i * 3], ny = SN[i * 3 + 1], nz = SN[i * 3 + 2];
      for (let r = 0; r < 3; r++) { const k = r * 4, e0 = E[a + k] * v + E[b + k] * w, e1 = E[a + k + 1] * v + E[b + k + 1] * w, e2 = E[a + k + 2] * v + E[b + k + 2] * w, e3 = E[a + k + 3] * v + E[b + k + 3] * w; A[i * 3 + r] = e0 * x + e1 * y + e2 * z + e3; Q[i * 3 + r] = e0 * nx + e1 * ny + e2 * nz; } }
    pa.needsUpdate = na.needsUpdate = true; };
  /* the hand at pos, turned by quat, its forearm running to the shoulder (all in the parent's space) */
  H.place = (pos, quat, sh) => { g.position.copy(pos); g.quaternion.copy(quat); const w = _fv2.set(0, 0, FPW).applyQuaternion(quat).add(pos), d = _fv.subVectors(sh, w), L = d.length(); d.divideScalar(L || 1);
    _fq2.copy(quat).invert(); d.applyQuaternion(_fq2); H.fore.setFromUnitVectors(_fz, d); sleeve.position.copy(w); sleeve.quaternion.copy(quat).multiply(H.fore); sleeve.scale.set(1, 1, Math.max(1, L / 0.6)); H.update(); };
  H.pose(FPP.relax); H.free = () => { parent.remove(g, sleeve); geo.dispose(); }; return H;
}
/* between two poses */
function fpMix(a, b, k) { return a.map((r, i) => r.map((v, j) => lerp(v, b[i][j], k))); }
/* the turn that brings the fingers along f and the palm to face n */
function fpTurn(f, n, out = new THREE.Quaternion()) { const z = v3(...f).normalize().negate(), y = v3(...n).negate(); y.addScaledVector(z, -y.dot(z)).normalize(); return out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3().crossVectors(y, z), y, z)); }
const fpLook = () => (G.mission && G.mission.handLook ? G.mission.handLook : G.mission && G.mission.civHands ? 'civ' : G.allyStyle === 'usmc' ? 'usmc' : 'rok');
