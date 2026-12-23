/* ---------------- the troop seats of a Black Hawk one sits in ----------------
   In the hull itself a bench is a plain board (it is seen from outside, by the dozen). In the cabin we ride in, the bench ahead of the door
   fills the right of the view: here its back is three slung canvas seats laced to a tube, the cloth pulled into folds, double stitched,
   with the four-point belts hanging over them. bhSeats(root): dresses that one airframe */
const bhCanvas = () => MATS.bhCanvas || (MATS.bhCanvas = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.96, color: 0xffffff, map: canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#5b6149'; g.fillRect(0, 0, W, H);
  g.filter = 'blur(16px)'; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(24,24,14,0.2)' : 'rgba(176,170,128,0.13)'; g.beginPath(); g.ellipse(rand(0, W), rand(0, H), rand(24, 90), rand(16, 60), 0, 0, TAU); g.fill(); } g.filter = 'none';
  for (let y = 0; y < H; y += 3) { g.fillStyle = `rgba(18,20,10,${0.1 + 0.07 * (y % 2)})`; g.fillRect(0, y, W, 1); } for (let x = 0; x < W; x += 3) { g.fillStyle = 'rgba(200,198,160,0.055)'; g.fillRect(x, 0, 1, H); }
  const seam = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L; g.strokeStyle = 'rgba(16,17,9,0.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(205,198,158,0.75)'; g.lineWidth = 1.8; for (const s of [-6, 6]) for (let d = 2; d < L; d += 9) { const x = x0 + ux * d - uy * s, y = y0 + uy * d + ux * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * 5, y + uy * 5); g.stroke(); } };
  seam(20, 0, 20, H); seam(W - 20, 0, W - 20, H); seam(0, 34, W, 34); seam(0, H - 26, W, H - 26); seam(0, H * 0.52, W, H * 0.52);
  g.fillStyle = 'rgba(214,206,170,0.62)'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.fillText('SEAT, TROOP', W / 2, 84); g.font = '14px monospace'; g.fillText('MAX LOAD 250 LB', W / 2, 104);
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(20,20,12,0.22)'; g.lineWidth = rand(0.6, 1.8); const x = rand(0, W), y = rand(0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-26, 26), y + rand(-18, 18)); g.stroke(); }
}) }));
function bhSeats(root) {
  const cab = new THREE.Group(), cloth = bhCanvas(), web = mat('bhWeb', { color: 0x8d8058, rough: 0.92 }), tube = mat('bhTube', { color: 0x8a8f90, rough: 0.45, metal: 0.55 }), bk = mat('bhBuckle', { color: 0x6d6f6a, rough: 0.42, metal: 0.6 }), lace = mat('bhLace', { color: 0xb9b196, rough: 0.95 }); root.add(cab);
  const { add, box, cyl } = airKit(cab), Z = -0.735, top = 0.27, bot = -0.47, w = 0.62;
  cyl(0.017, 0.017, 1.92, tube, 0, top, Z, 0, 0, Math.PI / 2, 10); for (const x of [-0.955, -0.318, 0.318, 0.955]) cyl(0.014, 0.014, 0.8, tube, x, top - 0.4, Z - 0.005, 0, 0, 0, 8);
  /* cloth: hung from the tube, sagging out in the middle, folds running down from the lacing and across where a back has pressed it */
  const zAt = (u, v, n) => { const e = Math.pow(1 - Math.pow(Math.abs(u), 6), 1) * (1 - Math.pow(Math.abs(v * 2 - 1), 5)); return Z + 0.012 + e * (0.038 + 0.02 * Math.sin(v * 2.6 + n)) + e * 0.0085 * Math.sin(u * 15 + n * 2.1 + v * 3.2 * Math.sin(n + u * 3)) * (0.35 + v) + e * 0.007 * Math.sin(v * 21 + u * u * 6 + n * 1.7) * (1 - v); };
  const strap = (P, wd = 0.044) => { /* a flat belt along points, its face to the cabin */ const pos = [], idx = []; const C = new THREE.CatmullRomCurve3(P), N = 18; for (let i = 0; i <= N; i++) { const p = C.getPoint(i / N), t = C.getTangent(i / N), s = v3(t.y, -t.x, 0); if (s.length() < 0.2) s.set(1, 0, 0); s.normalize().multiplyScalar(wd / 2); for (const [q, dz] of [[-1, 0], [0, 0.004], [1, 0]]) pos.push(p.x + s.x * q, p.y + s.y * q, p.z + dz); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(idx); add(g, web); };
  [-0.637, 0, 0.637].forEach((cx, n) => {
    const g = new THREE.PlaneGeometry(w, top - bot - 0.03, 30, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getY(i) / (top - bot - 0.03) + 0.5; p.setX(i, p.getX(i) * (1 - 0.035 * Math.sin(v * Math.PI))); p.setZ(i, zAt(u, v, n)); } g.computeVertexNormals(); add(g, cloth, cx, (top + bot) / 2 - 0.015, 0);
    for (let i = 0; i < 9; i++) { const c = add(new THREE.TorusGeometry(0.0225, 0.0042, 5, 12), lace, cx + (i - 4) * 0.068, top - 0.006, Z, 0, Math.PI / 2 + 0.25, 0); c.scale.y = 1.35; } /* the lacing round the tube */
    const at = (x, y, o = 0.012) => v3(cx + x, y, zAt(x / (w / 2), clamp((y - bot) / (top - bot), 0.02, 0.98), n) + o), k = [0.03, -0.02, 0.05][n];
    strap([v3(cx - 0.15, top + 0.02, Z + 0.004), at(-0.15, top - 0.03), at(-0.125, 0.06), at(-0.07, -0.12), at(-0.02, -0.25 + k, 0.02)]); strap([v3(cx + 0.15, top + 0.02, Z + 0.004), at(0.15, top - 0.03), at(0.13, 0.07), at(0.085, -0.1), at(0.03, -0.25 + k, 0.02)]);
    strap([at(-0.27, -0.42), at(-0.17, -0.36, 0.026), at(-0.03, -0.27 + k, 0.024)]); strap([at(0.27, -0.42), at(0.19, -0.38, 0.03), at(0.04, -0.27 + k, 0.024)]);
    const b = at(0.005, -0.262 + k, 0.03); cyl(0.036, 0.036, 0.018, bk, b.x, b.y, b.z, Math.PI / 2, 0, 0, 18); box(0.014, 0.05, 0.012, bk, b.x, b.y, b.z + 0.013, 0, 0, 0.5 + n);
    for (const s of [-1, 1]) { const q = at(s * 0.14, 0.13, 0.017); box(0.05, 0.022, 0.008, bk, q.x, q.y, q.z, 0, 0, s * 0.1); } });
  mergeLocal(cab); cab.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); return cab;
}
