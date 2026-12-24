/* ---------------- shoulder weapons and what they fire (2026-12-24, user: "RPG and all the infantry rockets are just a cylinder and a box") ----------------
   One builder for every place they are seen: in our hands, on a soldier's shoulder or back, lying on the ground, in flight.
   Real sizes in metres, -z is forward (a round in flight is turned to +z, as Proj aims it).
     rpg   the RPG-7 kind: thin steel tube, wooden heat guard with its steel bands, flared rear bell, trigger group and two wooden grips,
           iron sights, the PGO-7 optic on its left-hand rail, the sling
     pg7   its round as it sits in the muzzle: fuze, long ogive, waist, the neck that goes into the tube; pg7fly: with motor, boom and fins
     pzf   ours, the Panzerfaust 3 (2026-12-24, user: ours is the Panzerfaust 3, the RPG-7 is the enemy's; from two photos): pzfu the firing unit we keep
           (grips, shoulder rest, sight), pzft the tube that is thrown away, pzfw its 110 mm warhead with the probe out; pzffly in flight
     jav   the K-AT: ribbed tube between two fat foam end caps, the command launch unit with its day and thermal lenses
     sam   the K-SAM: canister, gripstock, battery, the identification aerial and the ring sight; igla: the enemy's
     javm, samm, hydra, msl   the missiles and the 70 mm rocket in flight
   lnModel(kind): near (textured, a draw a material). lnModel(kind, true): one mesh with vertex colours, for the world. */
const LN = { geo: {}, C: { steel: 0x3a3c38, black: 0x232423, od: 0x59603f, od2: 0x474d34, war: 0x5c6a3e, wood: 0x6b4830, alu: 0x9a9a92, rub: 0x1b1c1c, web: 0x69603f, foam: 0x32352c, wht: 0xc9c8bd, yel: 0xc59a2c, brn: 0x6b3f22, glass: 0x10181c, red: 0x8e2a1e, hole: 0x080808, nose: 0x1d2a30, pz: 0x4a4e53, pz2: 0x36393c, pzw: 0x59653f, lab: 0x66717a, grey: 0x8c8d86 } };
/* turned round the z axis. P: [[z, r], ...] from the front to the back, outside facing out; a joint bent less than 40 degrees is shaded round */
function lnTurn(P, seg = 24, inside = false) {
  const n = P.length - 1, pos = [], nor = [], uv = [], N = []; let L = 0;
  for (let i = 0; i < n; i++) { const dz = P[i + 1][0] - P[i][0], dr = P[i + 1][1] - P[i][1], l = Math.hypot(dz, dr) || 1; N.push([dz / l, -dr / l]); }
  const joint = (i, s) => { const a = N[s], b = N[i === s ? s - 1 : s + 1]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.77) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  for (let i = 0; i < n; i++) { const A = P[i], B = P[i + 1], na = joint(i, i), nb = joint(i + 1, i), l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 1e-6) continue; const v0 = L * 3, v1 = (L + l) * 3; L += l;
    for (let j = 0; j < seg; j++) { const a0 = j / seg * TAU, a1 = (j + 1) / seg * TAU, q = (R, m, a, v, u) => { pos.push(Math.cos(a) * R[1], Math.sin(a) * R[1], R[0]); const k = inside ? -1 : 1; nor.push(Math.cos(a) * m[0] * k, Math.sin(a) * m[0] * k, m[1] * k); uv.push(u, v); };
      const t = [[A, na, a0, v0, j / seg], [B, nb, a0, v1, j / seg], [B, nb, a1, v1, (j + 1) / seg], [A, na, a0, v0, j / seg], [B, nb, a1, v1, (j + 1) / seg], [A, na, a1, v0, (j + 1) / seg]]; (inside ? t : t.slice().reverse()).forEach((w) => q(...w)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
}
/* a flat plate from a side outline [[z, y], ...], t thick across x */
function lnPlate(pts, t, bevel = 0.0015) { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(-z, y) : sh.moveTo(-z, y))); const g = new THREE.ExtrudeGeometry(sh, { depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.rotateY(Math.PI / 2); g.translate(-(t - bevel * 2) / 2, 0, 0); return g; }
/* paint with scratches and grime (one grey picture, tinted by each material), and wood */
function lnTex() {
  if (LN.wear) return; const R = mulberry32(77), r = (a, b) => a + R() * (b - a);
  LN.wear = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e4e4e0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = r(-0.1, 0.09); g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(r(0, w), r(0, h), r(1, 2.5), r(1, 2.5)); }
    for (let i = 0; i < 26; i++) { const x = r(0, w), y = r(0, h), q = r(10, 34), gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(48,42,30,${r(0.03, 0.09)})`); gr.addColorStop(1, 'rgba(48,42,30,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
    g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = r(0, w), y = r(0, h), a = r(-0.5, 0.5) + (R() < 0.6 ? 1.57 : 0), l = r(4, 26); g.strokeStyle = R() < 0.7 ? `rgba(255,255,250,${r(0.18, 0.5)})` : `rgba(20,20,18,${r(0.2, 0.4)})`; g.lineWidth = r(0.4, 1.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  LN.grain = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#d8d0c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = r(0, w); g.strokeStyle = R() < 0.65 ? `rgba(40,18,6,${r(0.1, 0.38)})` : `rgba(255,235,200,${r(0.08, 0.22)})`; g.lineWidth = r(0.5, 2.2); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r(-7, 7), h * 0.33, x + r(-7, 7), h * 0.66, x, h); g.stroke(); } for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(20,10,4,${r(0.25, 0.5)})`; g.lineWidth = 0.7; const x = r(0, w), y = r(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r(-5, 5), y + r(4, 14)); g.stroke(); } });
  /* the stencils: rows of one picture. 0 the K-AT tube, 1 the K-SAM, 2 the warhead, 3 the warning at the back, 4 the CLU's plate */
  LN.dec = canvasTex(512, 384, (g, w) => { g.clearRect(0, 0, w, 384); g.textBaseline = 'middle'; const T = (s, x, y, f, c) => { g.font = f; g.fillStyle = c; g.fillText(s, x, y); }, Y = '#d9b23c', W = '#d8d6c8', K = '#17180f';
    T('유도탄, 대전차 K-AT', 10, 18, 'bold 25px sans-serif', Y); T('LOT 2031-07  NO. 114382  충격주의', 10, 47, '17px monospace', Y);
    T('휴대용 지대공 K-SAM', 10, 82, 'bold 25px sans-serif', Y); T('LOT 2030-11  NO. 20817   ▲ 전방', 10, 111, '17px monospace', Y);
    T('ПГ-7ВМ  85мм', 10, 146, 'bold 29px sans-serif', K); T('А-IX-1  12-30', 10, 175, 'bold 18px monospace', K);
    g.fillStyle = '#9c2a1c'; g.fillRect(0, 192, w, 64); T('위험  후폭풍 30m', 14, 212, 'bold 28px sans-serif', W); T('뒤에 사람이 없는지 확인', 14, 241, 'bold 19px sans-serif', W);
    g.fillStyle = '#1b1c18'; g.fillRect(0, 256, w, 64); T('조준발사장치  CLU', 14, 275, 'bold 23px sans-serif', W); T('주간 · 열상 · 발사   배터리 확인', 14, 303, '17px sans-serif', W);
    T('110MM  대전차고폭탄', 10, 338, 'bold 30px sans-serif', W); T('PZF-3   로트 31-04', 10, 368, 'bold 21px monospace', W); });
  /* what is seen in the Panzerfaust's sight: a cross, the drop marks under it, the leads either side */
  LN.ret = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(120,160,150,0.07)'; g.beginPath(); g.arc(128, 128, 127, 0, TAU); g.fill(); g.strokeStyle = 'rgba(8,10,8,0.95)'; g.fillStyle = 'rgba(8,10,8,0.95)'; g.lineWidth = 3; const l = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }; l(20, 128, 112, 128); l(144, 128, 236, 128); l(128, 60, 128, 112); l(128, 144, 128, 222); for (const s of [-1, 1]) for (const k of [38, 64, 90]) l(128 + s * k, 119, 128 + s * k, 137); for (let i = 0; i < 3; i++) l(128 - 16 + i * 4, 160 + i * 22, 128 + 16 - i * 4, 160 + i * 22); g.font = 'bold 15px sans-serif'; ['2', '3', '4'].forEach((t, i) => g.fillText(t, 150, 165 + i * 22)); });
  LN.dec.wrapS = LN.dec.wrapT = THREE.ClampToEdgeWrapping;
}
function lnMat(k) {
  const key = 'ln_' + k; if (MATS[key]) return MATS[key]; lnTex(); const c = LN.C[k];
  if (k === 'dec') return (MATS[key] = new THREE.MeshStandardMaterial({ map: LN.dec, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  if (k === 'ret') return (MATS[key] = new THREE.MeshBasicMaterial({ map: LN.ret, transparent: true, depthWrite: false }));
  const o = { pz: [0.52, 0.2], pz2: [0.8, 0.05], pzw: [0.36, 0.12], lab: [0.35, 0.45], steel: [0.48, 0.45], black: [0.5, 0.35], alu: [0.4, 0.6], glass: [0.06, 0.5], nose: [0.08, 0.4], wood: [0.5, 0], rub: [0.95, 0], web: [1, 0], foam: [0.97, 0], hole: [1, 0], war: [0.55, 0.08], grey: [0.55, 0.15] }[k] || [0.72, 0.05];
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: o[0], metalness: o[1] }); if (!['glass', 'nose', 'hole'].includes(k)) m.map = k === 'wood' ? LN.grain : LN.wear; if (k === 'glass') { m.emissive.setHex(0x04090c); } return (MATS[key] = m);
}
const lnWorldMat = () => MATS.ln_world || (MATS.ln_world = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0.1 }));
/* the kit a model is put together with */
function lnKit(lo) {
  const L = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), seg = lo ? 10 : 28;
  const K = { lo, L,
    put(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const q = g.index ? g.toNonIndexed() : g.clone(); M.compose(v3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), v3(1, 1, 1)); q.applyMatrix4(M); L.push([m, q]); return K; },
    turn(P, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, s = seg) { return K.put(lnTurn(P, s), m, x, y, z, rx, ry); },
    hole(r, z, m = 'hole', x = 0, y = 0, dep = 0.03, back = false) { if (lo) return K.put(new THREE.CircleGeometry(r, 8), m, x, y, z + (back ? 0.001 : -0.001), 0, back ? 0 : Math.PI); const d = back ? -dep : dep; return K.put(lnTurn(back ? [[z + d, r * 0.96], [z, r]] : [[z, r], [z + d, r * 0.96]], seg, true), m, x, y).put(new THREE.CircleGeometry(r, seg), m, x, y, z + d * 0.9, 0, back ? 0 : Math.PI); }, /* a bore seen into */
    box(w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, b = 0.22) { return K.put(lo ? new THREE.BoxGeometry(w, h, d) : sboxG(w, h, d, b), m, x, y, z, rx, ry, rz); },
    rod(r, len, m, x, y, z, ax = 'z', s = lo ? 6 : 14) { const c = Math.min(r * 0.25, 0.002); return K.put(lnTurn(lo ? [[-len / 2, 0], [-len / 2, r], [len / 2, r], [len / 2, 0]] : [[-len / 2, 0], [-len / 2, r - c], [-len / 2 + c, r], [len / 2 - c, r], [len / 2, r - c], [len / 2, 0]], s), m, x, y, z, ax === 'y' ? Math.PI / 2 : 0, ax === 'x' ? Math.PI / 2 : 0); },
    lens(r, m, x, y, z, back = false) { return K.put(new THREE.CircleGeometry(r, lo ? 8 : 22), m, x, y, z, 0, back ? 0 : Math.PI); },
    /* stencil row n wrapped on a tube of radius r: from z0 to z1, centred on the angle a (0 = right, PI/2 = top) */
    decal(n, r, z0, z1, a, arc) { if (lo) return K; const N = 12, p = [], q = [], u = [], v0 = 1 - (n + 1) / 6, v1 = 1 - n / 6; for (let i = 0; i < N; i++) for (const [s, t] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const w = a + ((i + s) / N - 0.5) * arc, up = (i + s) / N, left = Math.cos(a) < 0.2; p.push(Math.cos(w) * r, Math.sin(w) * r, lerp(z0, z1, t)); q.push(Math.cos(w), Math.sin(w), 0); u.push(left ? t : 1 - t, lerp(v0, v1, left ? 1 - up : up)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); /* wound to face out */ const P2 = g.attributes.position.array, U2 = g.attributes.uv.array; for (let i = 0; i < P2.length; i += 9) { for (let k = 0; k < 3; k++) { const t = P2[i + 3 + k]; P2[i + 3 + k] = P2[i + 6 + k]; P2[i + 6 + k] = t; } const j = i / 3 * 2; for (let k = 0; k < 2; k++) { const t = U2[j + 2 + k]; U2[j + 2 + k] = U2[j + 4 + k]; U2[j + 4 + k] = t; } } L.push(['dec', g]); return K; },
    oct(P, m, x = 0, y = 0, z = 0) { const g = lnTurn(P, 8); g.rotateZ(TAU / 16); g.computeVertexNormals(); return K.put(g, m, x, y, z); }, /* eight flat sides */
    /* a sling: a flat strap hanging between points */
    strap(pts, w = 0.025) { const n = lo ? 6 : 18, c = new THREE.CatmullRomCurve3(pts.map((q) => v3(...q))), P2 = c.getPoints(n); for (let i = 0; i < n; i++) { const a = P2[i], b = P2[i + 1], d = b.clone().sub(a), l = d.length(); const g = new THREE.BoxGeometry(0.0022, w, l + 0.003); M.identity().lookAt(b, a, v3(0, 1, 0)); g.applyMatrix4(M); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); L.push(['web', g.toNonIndexed()]); } return K; },
    fins(n, pts, t, m, r, z, rot = 0) { const f = lnPlate(pts, t, Math.min(0.0008, t * 0.3)); for (let i = 0; i < n; i++) { const g = f.clone(); g.translate(0, r, z); g.rotateZ(rot + i / n * TAU); L.push([m, g.index ? g.toNonIndexed() : g]); } return K; },
  }; return K;
}
const LNB = {
  rpg(K) {
    const lo = K.lo;
    K.turn([[-0.43, 0.0205], [-0.43, 0.026], [-0.4, 0.0265], [-0.395, 0.0235], [0.02, 0.0235], [0.02, 0.0235], [0.335, 0.0235], [0.36, 0.0285], [0.41, 0.0285], [0.44, 0.024], [0.462, 0.0235], [0.5, 0.031], [0.535, 0.043], [0.545, 0.049], [0.556, 0.051], [0.562, 0.049], [0.562, 0.041]], 'steel'); /* tube, chamber swell and bell */
    if (!lo) K.put(lnTurn([[0.562, 0.0415], [0.53, 0.036], [0.48, 0.019], [0.46, 0.018]].reverse(), 28, true), 'black'); K.hole(0.0205, -0.429); K.hole(lo ? 0.041 : 0.0178, lo ? 0.562 : 0.461, 'hole', 0, 0, 0.02, true);
    K.turn([[0.055, 0.024], [0.055, 0.031], [0.064, 0.0345], [0.1, 0.0365], [0.2, 0.0372], [0.3, 0.0365], [0.324, 0.0345], [0.333, 0.031], [0.333, 0.024]], 'wood'); /* the heat guard */
    for (const [z, w] of [[0.058, 0.012], [0.33, 0.012], [0.196, 0.014]]) K.turn([[z - w / 2, 0.03], [z - w / 2, 0.0385], [z + w / 2, 0.0385], [z + w / 2, 0.03]], 'steel'); if (!lo) for (const z of [0.058, 0.33, 0.196]) { K.box(0.012, 0.012, 0.01, 'steel', 0, -0.041, z); K.rod(0.003, 0.02, 'alu', 0, -0.043, z, 'x', 8); }
    /* trigger group: housing, guard, trigger, hammer spur, safety; the two wooden grips */
    K.put(lnPlate([[-0.075, -0.018], [0.045, -0.018], [0.05, -0.034], [0.03, -0.052], [-0.045, -0.052], [-0.075, -0.034]], 0.026), 'steel'); K.box(0.036, 0.016, 0.018, 'steel', 0, -0.02, -0.066); K.box(0.036, 0.016, 0.018, 'steel', 0, -0.02, 0.036);
    K.put(lnPlate([[0.0, -0.05], [0.034, -0.05], [0.058, -0.142], [0.052, -0.15], [0.026, -0.15], [0.02, -0.142]], 0.029, 0.004), 'wood'); if (!lo) { K.rod(0.0045, 0.031, 'steel', 0, -0.078, 0.024, 'x', 10); K.rod(0.0045, 0.031, 'steel', 0, -0.125, 0.038, 'x', 10); }
    K.box(0.008, 0.004, 0.056, 'steel', 0, -0.086, -0.026); K.box(0.008, 0.036, 0.004, 'steel', 0, -0.069, -0.054); if (!lo) { K.box(0.006, 0.026, 0.007, 'black', 0, -0.066, -0.02, 0.35); K.box(0.008, 0.022, 0.01, 'steel', 0, -0.03, 0.058, -0.6); K.rod(0.004, 0.036, 'alu', 0, -0.042, -0.01, 'x', 10); for (const s of [-1, 1]) for (const z of [-0.06, -0.035, 0.028]) K.rod(0.0032, 0.0025, 'alu', s * 0.0135, -0.03, z, 'x', 8); }
    K.turn([[0.118, 0.026], [0.118, 0.0385], [0.146, 0.0385], [0.146, 0.026]], 'steel'); K.put(lnPlate([[0.112, -0.036], [0.15, -0.036], [0.158, -0.135], [0.152, -0.142], [0.124, -0.142], [0.118, -0.135]], 0.03, 0.004), 'wood'); K.box(0.032, 0.012, 0.042, 'steel', 0, -0.041, 0.131);
    /* iron sights: front post in its ears, rear leaf with the notch, both standing on clamps; tops on one line, 0.082 above the bore */
    K.turn([[-0.325, 0.022], [-0.325, 0.0275], [-0.295, 0.0275], [-0.295, 0.022]], 'steel'); K.box(0.013, 0.014, 0.022, 'steel', 0, 0.031, -0.31); K.box(0.004, 0.044, 0.006, 'steel', 0, 0.057, -0.31); K.box(0.0022, 0.012, 0.0022, 'black', 0, 0.076, -0.31); if (!lo) for (const s of [-1, 1]) K.box(0.0024, 0.02, 0.008, 'steel', s * 0.0075, 0.073, -0.31, 0, 0, s * -0.25);
    if (!lo) K.box(0.014, 0.0025, 0.007, 'steel', 0, 0.0635, -0.31);
    K.turn([[-0.13, 0.022], [-0.13, 0.0275], [-0.095, 0.0275], [-0.095, 0.022]], 'steel'); K.box(0.02, 0.012, 0.026, 'steel', 0, 0.03, -0.112); for (const s of [-1, 1]) { K.box(0.0045, 0.05, 0.004, 'steel', s * 0.0115, 0.058, -0.11); K.box(0.0085, 0.009, 0.004, 'steel', s * 0.0068, 0.0775, -0.11); } K.box(0.026, 0.006, 0.0045, 'steel', 0, 0.036, -0.11); if (!lo) K.box(0.02, 0.0045, 0.0045, 'black', 0, 0.07, -0.11);
    /* the optic: rail plate, prism body, objective with its hood, eyepiece and rubber, the range drum */
    K.box(0.006, 0.03, 0.07, 'steel', -0.028, 0.008, -0.03); K.box(0.026, 0.02, 0.04, 'steel', -0.044, 0.018, -0.03);
    K.box(0.032, 0.05, 0.058, 'black', -0.064, 0.04, -0.035, 0, 0, 0, 0.2); K.turn([[-0.115, 0.0145], [-0.115, 0.0165], [-0.09, 0.0165], [-0.086, 0.014], [-0.05, 0.014]], 'black', -0.064, 0.05); K.hole(0.0145, -0.1145, 'hole', -0.064, 0.05, 0.012); K.lens(0.0135, 'glass', -0.064, 0.05, -0.1155 + (lo ? -0.002 : 0.008));
    K.turn([[-0.01, 0.013], [0.012, 0.013], [0.014, 0.0165], [0.028, 0.0165], [0.03, 0.0145]], 'black', -0.064, 0.036); K.turn([[0.028, 0.0155], [0.034, 0.018], [0.038, 0.0165], [0.043, 0.0195], [0.048, 0.018], [0.054, 0.0225], [0.06, 0.0235], [0.06, 0.018]], 'rub', -0.064, 0.036); K.lens(0.0175, 'glass', -0.064, 0.036, 0.0585, true);
    if (!lo) { K.rod(0.009, 0.012, 'steel', -0.064, 0.07, -0.035, 'y'); K.rod(0.007, 0.01, 'steel', -0.085, 0.04, -0.035, 'x'); for (const y of [0.026, 0.056]) for (const z of [-0.055, -0.015]) K.rod(0.0022, 0.002, 'alu', -0.0805, y, z, 'x', 6); }
    /* sling, on two rings */
    if (!lo) for (const z of [-0.37, 0.37]) K.turn([[z - 0.005, 0.022], [z - 0.005, 0.027], [z + 0.005, 0.027], [z + 0.005, 0.022]], 'steel'); K.strap([[-0.026, -0.012, -0.37], [-0.034, -0.085, -0.24], [-0.04, -0.15, -0.02], [-0.044, -0.13, 0.2], [-0.03, -0.014, 0.37]]);
  },
  pg7(K, fly) { /* z = 0 is the muzzle */
    const lo = K.lo; K.turn([[-0.44, 0], [-0.44, 0.004], [-0.425, 0.006], [-0.422, 0.0085], [-0.398, 0.0095], [-0.395, 0.0125], [-0.372, 0.0135]], 'alu');
    K.turn([[-0.372, 0.0135], [-0.33, 0.0205], [-0.28, 0.0285], [-0.23, 0.0352], [-0.185, 0.0398], [-0.15, 0.042], [-0.118, 0.0425]], 'war'); K.turn([[-0.118, 0.0425], [-0.117, 0.0436], [-0.109, 0.0436], [-0.108, 0.0425]], 'black'); K.turn([[-0.108, 0.0425], [-0.09, 0.0422], [-0.062, 0.035], [-0.036, 0.0245], [-0.026, 0.0215]], 'war');
    K.turn([[-0.026, 0.0215], [-0.012, 0.0215], [-0.006, 0.0225], [0.0, 0.0225], [0.0, 0.0195], [0.03, 0.0195]], 'steel'); if (!lo) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.rod(0.0032, 0.004, 'hole', Math.cos(a) * 0.0212, Math.sin(a) * 0.0212, -0.018, 'z', 8); } K.turn([[-0.352, 0.0177], [-0.351, 0.0186], [-0.345, 0.0194], [-0.344, 0.0187]], 'black'); K.decal(2, 0.0445, -0.29, -0.118, 2.4, 0.95); }
    if (!fly) { if (!lo) K.turn([[0.03, 0.0195], [0.15, 0.0195], [0.156, 0.016], [0.156, 0]], 'steel'); return; } K.turn([[0.03, 0.0195], [0.25, 0.0195], [0.262, 0.014], [0.262, 0.008], [0.5, 0.0075], [0.505, 0.012], [0.52, 0.012], [0.52, 0]], 'steel');
    K.fins(4, [[-0.02, 0], [0.012, 0], [0.13, 0.125], [0.105, 0.128]], 0.0025, 'alu', 0.012, 0.27, 0.4); K.fins(4, [[-0.012, 0], [0.012, 0], [0.012, 0.02], [-0.006, 0.02]], 0.002, 'steel', 0.008, 0.5, 0);
  },
  jav(K) {
    const lo = K.lo; K.turn([[-0.6, 0.064], [-0.59, 0.0695], [-0.42, 0.0695], [0.33, 0.0695], [0.34, 0.066]], 'od'); if (!lo) for (let i = 0; i < 9; i++) { const z = -0.5 + i * 0.094; if (Math.abs(z) > 0.14) K.turn([[z - 0.004, 0.0694], [z - 0.002, 0.0706], [z + 0.002, 0.0706], [z + 0.004, 0.0694]], 'od2'); }
    /* end caps: foam rings with ribs and a rim, the covers they shoot through */
    K.turn([[-0.79, 0.086], [-0.786, 0.095], [-0.765, 0.0985], [-0.742, 0.0985], [-0.738, 0.093], [-0.72, 0.093], [-0.716, 0.0985], [-0.69, 0.0985], [-0.686, 0.093], [-0.668, 0.093], [-0.664, 0.0985], [-0.625, 0.0975], [-0.6, 0.082], [-0.595, 0.069]], 'foam'); K.turn([[-0.779, 0], [-0.782, 0.05], [-0.779, 0.0865]], 'od2'); K.put(lnTurn([[-0.79, 0.0865], [-0.779, 0.0862]], lo ? 10 : 28, true), 'foam');
    K.turn([[0.3, 0.069], [0.306, 0.084], [0.33, 0.092], [0.36, 0.093], [0.364, 0.088], [0.38, 0.088], [0.384, 0.093], [0.43, 0.093], [0.45, 0.09], [0.452, 0.08]], 'foam'); K.turn([[0.444, 0.082], [0.446, 0.05], [0.444, 0]], 'black');
    if (!lo) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.box(0.008, 0.008, 0.11, 'foam', Math.cos(a) * 0.0985, Math.sin(a) * 0.0985, -0.7, 0, 0, a); } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; K.box(0.012, 0.022, 0.02, 'steel', Math.cos(a) * 0.072, Math.sin(a) * 0.072, -0.575, 0, 0, a); } }
    K.turn([[-0.43, 0.069], [-0.43, 0.0715], [-0.405, 0.0715], [-0.405, 0.069]], 'yel'); K.turn([[-0.392, 0.069], [-0.392, 0.0715], [-0.38, 0.0715], [-0.38, 0.069]], 'brn'); K.decal(0, 0.0712, -0.37, -0.15, 1.9, 0.9); K.decal(0, 0.0712, -0.37, -0.15, 0.35, 0.9); K.decal(3, 0.0712, 0.14, 0.29, 1.9, 0.75);
    /* shoulder pad, carrying handle, battery and coolant under the front, latch */
    K.put(lnPlate([[0.06, -0.066], [0.26, -0.066], [0.27, -0.09], [0.24, -0.112], [0.2, -0.098], [0.13, -0.094], [0.09, -0.11], [0.055, -0.09]], 0.07, 0.006), 'rub'); K.box(0.05, 0.045, 0.1, 'od2', 0.0, -0.085, -0.34); K.rod(0.026, 0.09, 'steel', 0.0, -0.1, -0.44, 'z'); K.rod(0.018, 0.015, 'alu', 0, -0.1, -0.492);
    if (!lo) { for (const z of [-0.22, -0.02]) K.box(0.016, 0.034, 0.016, 'black', 0.045, 0.074, z, 0, 0, -0.55); K.rod(0.011, 0.2, 'rub', 0.056, 0.092, -0.12); }
    K.strap([[0.06, -0.035, -0.52], [0.095, -0.09, -0.3], [0.105, -0.13, -0.05], [0.09, -0.09, 0.18], [0.062, -0.03, 0.29]]);
    /* the command launch unit on the left: body, thermal lens in its hood, the day lens, fins that shed its heat, eyepiece, two handgrips, battery */
    const X = -0.165, C = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, b = 0.2) => K.box(w, h, d, m, X + x, y, z, rx, ry, rz, b);
    C(0.16, 0.125, 0.2, 'od2', 0, 0.035, 0.005, 0, 0, 0, 0.12); C(0.13, 0.03, 0.15, 'od2', 0.006, 0.108, 0.0, 0, 0, 0, 0.3); K.box(0.05, 0.05, 0.12, 'steel', -0.076, 0.028, 0.0);
    K.turn([[-0.16, 0.043], [-0.16, 0.0475], [-0.115, 0.0485], [-0.09, 0.0485]], 'black', X + 0.024, 0.05); K.put(lnTurn([[-0.16, 0.0432], [-0.122, 0.0405]], lo ? 10 : 28, true), 'black', X + 0.024, 0.05); K.lens(0.041, 'glass', X + 0.024, 0.05, lo ? -0.161 : -0.124);
    K.turn([[-0.135, 0.018], [-0.135, 0.0215], [-0.09, 0.0215]], 'black', X - 0.05, 0.07); K.hole(0.018, -0.1345, 'hole', X - 0.05, 0.07, 0.014); K.lens(0.0172, 'glass', X - 0.05, 0.07, lo ? -0.137 : -0.124); C(0.03, 0.022, 0.03, 'black', -0.05, 0.018, -0.105);
    if (!lo) { for (let i = 0; i < 9; i++) C(0.006, 0.07, 0.006, 'black', -0.082, 0.045, -0.07 + i * 0.016, 0, 0, 0, 0.1); for (const [x, y] of [[-0.06, 0.09], [0.06, 0.09], [-0.06, -0.018], [0.06, -0.018]]) K.rod(0.004, 0.004, 'alu', X + x, y, 0.1055, 'z', 8); C(0.05, 0.006, 0.026, 'black', 0.035, 0.1245, 0.02); for (let i = 0; i < 3; i++) K.rod(0.0055, 0.005, i ? 'wht' : 'red', X + 0.02 + i * 0.016, 0.129, 0.02, 'y', 10); }
    K.turn([[0.1, 0.03], [0.125, 0.03], [0.128, 0.034], [0.14, 0.034]], 'black', X, 0.07); K.turn([[0.138, 0.032], [0.15, 0.038], [0.156, 0.035], [0.165, 0.0405], [0.172, 0.038], [0.186, 0.047], [0.196, 0.049], [0.196, 0.036]], 'rub', X, 0.07); K.lens(0.0355, 'glass', X, 0.07, 0.19, true); if (!lo) K.rod(0.008, 0.02, 'black', X + 0.04, 0.07, 0.118, 'x');
    for (const s of [-1, 1]) { K.put(lnPlate([[-0.012, -0.026], [0.03, -0.026], [0.05, -0.135], [0.042, -0.145], [0.014, -0.145], [0.006, -0.135]], 0.03, 0.005), 'rub', X + s * 0.05); if (!lo) { C(0.012, 0.02, 0.008, s > 0 ? 'red' : 'black', s * 0.05, -0.05, -0.014, 0.18); C(0.034, 0.006, 0.03, 'black', s * 0.05, -0.028, 0.008); } } C(0.06, 0.05, 0.085, 'black', 0, -0.05, 0.065, 0, 0, 0, 0.2);
    if (!lo) { const pl = new THREE.PlaneGeometry(0.11, 0.028), u = pl.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (1 + u.getY(i)) / 6); K.put(pl, 'dec', X, 0.0, 0.1062); }
  },
  sam(K) {
    const lo = K.lo; K.turn([[-0.9, 0.044], [-0.885, 0.0465], [0.44, 0.0465], [0.45, 0.044]], 'od');
    K.turn([[-0.99, 0.05], [-0.985, 0.059], [-0.95, 0.061], [-0.945, 0.0575], [-0.93, 0.0575], [-0.925, 0.061], [-0.885, 0.06], [-0.865, 0.0465]], 'foam'); K.turn([[-0.982, 0], [-0.984, 0.03], [-0.981, 0.0505]], 'od2'); K.put(lnTurn([[-0.99, 0.0505], [-0.981, 0.0503]], lo ? 10 : 28, true), 'foam');
    K.turn([[0.42, 0.0465], [0.43, 0.056], [0.46, 0.0585], [0.49, 0.0585], [0.505, 0.055], [0.507, 0.05]], 'foam'); K.turn([[0.5, 0.0515], [0.502, 0.03], [0.5, 0]], 'black'); for (const z of [-0.62, -0.28, 0.16]) K.turn([[z - 0.011, 0.046], [z - 0.011, 0.0505], [z + 0.011, 0.0505], [z + 0.011, 0.046]], 'od2');
    K.turn([[-0.83, 0.046], [-0.83, 0.0478], [-0.808, 0.0478], [-0.808, 0.046]], 'yel'); K.turn([[-0.8, 0.046], [-0.8, 0.0478], [-0.79, 0.0478], [-0.79, 0.046]], 'brn'); K.decal(1, 0.0476, -0.6, -0.32, 2.3, 1.2); K.decal(1, 0.0476, -0.6, -0.32, 0.6, 1.2); K.decal(3, 0.0476, 0.18, 0.36, 2.2, 1.1);
    /* gripstock: long housing, pistol grip, guard and trigger, the battery-coolant unit screwed in ahead of it, the uncaging bar */
    K.put(lnPlate([[-0.24, -0.04], [0.12, -0.04], [0.13, -0.066], [0.09, -0.088], [-0.12, -0.092], [-0.22, -0.084], [-0.245, -0.062]], 0.056, 0.005), 'od2'); K.box(0.062, 0.018, 0.03, 'steel', 0, -0.05, -0.215); K.box(0.062, 0.018, 0.03, 'steel', 0, -0.05, 0.1);
    K.put(lnPlate([[0.05, -0.08], [0.092, -0.08], [0.118, -0.18], [0.11, -0.19], [0.078, -0.19], [0.07, -0.18]], 0.032, 0.005), 'rub'); K.box(0.009, 0.005, 0.07, 'steel', 0, -0.126, 0.034); K.box(0.009, 0.036, 0.005, 'steel', 0, -0.106, 0.0); if (!lo) K.box(0.008, 0.028, 0.008, 'black', 0, -0.1, 0.036, 0.3);
    K.turn([[-0.04, 0.031], [-0.036, 0.034], [0.035, 0.034], [0.05, 0.028], [0.066, 0.014], [0.066, 0]], 'steel', 0, -0.122, -0.13, Math.PI / 2 - 0.35); if (!lo) { K.turn([[-0.02, 0.0338], [-0.02, 0.0352], [0.0, 0.0352], [0.0, 0.0338]], 'yel', 0, -0.122, -0.13, Math.PI / 2 - 0.35); for (let i = 0; i < 8; i++) K.box(0.058, 0.004, 0.006, 'black', 0, -0.0905, -0.04 + i * 0.012, 0, 0, 0, 0.1); }
    /* the aerial folded out on the left: frame, bars and its box; the ring sight ahead of the eye */
    const X = -0.12; K.box(0.05, 0.014, 0.05, 'steel', -0.066, 0.036, -0.33, 0, 0, 0.35); K.box(0.012, 0.04, 0.34, 'od2', X + 0.025, 0.05, -0.2);
    for (const [w, h, x, y] of [[0.11, 0.006, 0, 0.142], [0.11, 0.006, 0, 0.052], [0.006, 0.096, -0.055, 0.097], [0.006, 0.096, 0.055, 0.097]]) K.box(w, h, 0.01, 'steel', X + x, y, -0.36); if (!lo) { for (let i = 1; i < 5; i++) K.box(0.003, 0.088, 0.003, 'steel', X - 0.055 + i * 0.022, 0.097, -0.362, 0, 0, 0, 0.1); K.box(0.108, 0.003, 0.003, 'steel', X, 0.097, -0.362, 0, 0, 0, 0.1); }
    K.put(new THREE.TorusGeometry(0.013, 0.0016, 5, lo ? 10 : 24), 'black', X, 0.09, -0.24); K.box(0.003, 0.03, 0.004, 'black', X, 0.063, -0.24); K.box(0.02, 0.03, 0.006, 'black', X, 0.064, -0.05); if (!lo) for (const s of [-1, 1]) K.box(0.005, 0.014, 0.005, 'black', X + s * 0.0075, 0.084, -0.05);
    K.put(lnPlate([[0.16, -0.045], [0.34, -0.045], [0.35, -0.066], [0.31, -0.08], [0.24, -0.072], [0.19, -0.08], [0.155, -0.066]], 0.06, 0.005), 'rub'); K.strap([[0.04, -0.03, -0.6], [0.065, -0.1, -0.35], [0.075, -0.15, -0.02], [0.065, -0.1, 0.25], [0.04, -0.03, 0.4]]);
  },
  igla(K) {
    const lo = K.lo; K.turn([[-1.04, 0], [-1.04, 0.012], [-1.02, 0.03], [-0.985, 0.047], [-0.95, 0.049], [-0.93, 0.047], [-0.9, 0.0385], [-0.88, 0.0365], [0.55, 0.0365], [0.56, 0.041], [0.6, 0.043], [0.61, 0.04], [0.61, 0]], 'od'); K.turn([[-1.045, 0], [-1.04, 0.013], [-1.018, 0.0305], [-1.0, 0.041]], 'black');
    for (const z of [-0.72, -0.34, 0.24]) K.turn([[z - 0.012, 0.036], [z - 0.012, 0.0405], [z + 0.012, 0.0405], [z + 0.012, 0.036]], 'steel');
    /* the ball battery slung under the front, the launch mechanism and its grip, folding sights */
    K.turn([[-0.036, 0], [-0.032, 0.018], [-0.018, 0.032], [0.0, 0.0365], [0.018, 0.032], [0.032, 0.018], [0.036, 0]], 'steel', 0, -0.1, -0.52); K.turn([[-0.012, 0], [-0.012, 0.042], [0.012, 0.042], [0.012, 0]], 'od2', 0, -0.052, -0.5, Math.PI / 2);
    K.put(lnPlate([[-0.3, -0.032], [0.02, -0.032], [0.03, -0.06], [0.0, -0.076], [-0.2, -0.078], [-0.29, -0.06]], 0.046, 0.004), 'steel'); K.put(lnPlate([[-0.05, -0.07], [-0.012, -0.07], [0.012, -0.168], [0.005, -0.176], [-0.024, -0.176], [-0.032, -0.168]], 0.03, 0.004), 'black'); K.box(0.008, 0.005, 0.064, 'steel', 0, -0.112, -0.07); K.box(0.008, 0.034, 0.005, 'steel', 0, -0.094, -0.1);
    K.box(0.005, 0.045, 0.014, 'steel', -0.024, 0.055, -0.36); K.box(0.005, 0.045, 0.014, 'steel', -0.024, 0.055, -0.06); K.strap([[-0.036, -0.02, -0.7], [-0.05, -0.1, -0.4], [-0.055, -0.15, -0.05], [-0.036, -0.02, 0.24]]);
  },
  javm(K) { K.turn([[-0.54, 0], [-0.538, 0.018], [-0.525, 0.036], [-0.5, 0.05], [-0.48, 0.055]], 'nose'); K.turn([[-0.48, 0.055], [-0.475, 0.0605], [-0.42, 0.0635], [0.4, 0.0635], [0.44, 0.056], [0.54, 0.05], [0.54, 0.036]], 'od2'); K.turn([[-0.36, 0.0635], [-0.36, 0.0645], [-0.335, 0.0645], [-0.335, 0.0635]], 'yel'); K.turn([[0.1, 0.0635], [0.1, 0.0645], [0.12, 0.0645], [0.12, 0.0635]], 'brn'); K.hole(0.036, 0.539, 'hole', 0, 0, 0.02, true);
    K.fins(8, [[-0.1, 0], [0.1, 0], [0.11, 0.075], [0.03, 0.08]], 0.004, 'black', 0.062, 0.02); K.fins(4, [[-0.04, 0], [0.05, 0], [0.055, 0.1], [0.0, 0.1]], 0.005, 'black', 0.052, 0.46, 0.4); },
  samm(K) { K.turn([[-0.74, 0], [-0.737, 0.01], [-0.725, 0.02], [-0.705, 0.027]], 'nose'); K.turn([[-0.705, 0.027], [-0.66, 0.0335], [-0.62, 0.035], [0.6, 0.035], [0.62, 0.032], [0.7, 0.032], [0.7, 0.024]], 'grey'); for (const [z, m] of [[-0.4, 'yel'], [0.05, 'brn'], [-0.6, 'steel']]) K.turn([[z, 0.035], [z, 0.036], [z + 0.03, 0.036], [z + 0.03, 0.035]], m); K.hole(0.024, 0.699, 'hole', 0, 0, 0.02, true); K.fins(4, [[-0.02, 0], [0.025, 0], [0.025, 0.06], [0.005, 0.06]], 0.003, 'steel', 0.033, -0.56); K.fins(4, [[-0.05, 0], [0.04, 0], [0.05, 0.075], [0.01, 0.075]], 0.003, 'steel', 0.031, 0.64, 0.4); },
  hydra(K) { K.turn([[-0.7, 0], [-0.698, 0.008], [-0.68, 0.012], [-0.66, 0.017], [-0.58, 0.027], [-0.5, 0.034], [-0.46, 0.035]], 'war'); K.turn([[-0.46, 0.035], [-0.34, 0.035]], 'war'); K.turn([[-0.34, 0.035], [-0.34, 0.036], [-0.32, 0.036], [-0.32, 0.035], [0.55, 0.035], [0.6, 0.03], [0.6, 0.022]], 'grey'); K.turn([[-0.44, 0.035], [-0.44, 0.036], [-0.42, 0.036], [-0.42, 0.035]], 'yel'); K.hole(0.022, 0.599, 'hole', 0, 0, 0.02, true); K.fins(4, [[-0.04, 0], [0.035, 0], [0.05, 0.085], [0.0, 0.085]], 0.004, 'steel', 0.031, 0.56, 0.4); },
  msl(K) { K.turn([[-0.85, 0], [-0.846, 0.03], [-0.825, 0.055], [-0.79, 0.07], [-0.77, 0.0745]], 'nose'); K.turn([[-0.77, 0.0745], [-0.765, 0.08], [-0.7, 0.085], [0.75, 0.085], [0.8, 0.078], [0.86, 0.075], [0.86, 0.055]], 'grey'); for (const [z, w, m] of [[-0.55, 0.04, 'yel'], [0.1, 0.03, 'brn'], [-0.3, 0.012, 'steel'], [0.45, 0.012, 'steel']]) K.turn([[z, 0.085], [z, 0.0865], [z + w, 0.0865], [z + w, 0.085]], m); K.hole(0.055, 0.859, 'hole', 0, 0, 0.03, true);
    K.fins(4, [[-0.16, 0], [0.2, 0], [0.2, 0.09], [0.1, 0.12]], 0.007, 'grey', 0.083, 0.15, 0.4); K.fins(4, [[-0.07, 0], [0.08, 0], [0.09, 0.13], [0.0, 0.13]], 0.007, 'steel', 0.08, 0.74, 0.4); },
};
LNB.pzft = (K) => { /* z = 0 is the trigger grip; the muzzle flange at -0.262, the end at 0.645 */
  const lo = K.lo; K.turn([[-0.22, 0.035], [0.158, 0.035], [0.166, 0.0375], [0.176, 0.0455], [0.186, 0.047], [0.56, 0.047], [0.57, 0.045]], 'pz');
  K.oct([[-0.262, 0.05], [-0.262, 0.061], [-0.257, 0.066], [-0.224, 0.066], [-0.219, 0.061], [-0.206, 0.041], [-0.206, 0.034]], 'pz2'); K.put(lnTurn([[-0.262, 0.0505], [-0.25, 0.031]], lo ? 10 : 28, true), 'pz2'); K.hole(0.031, -0.249);
  K.oct([[0.556, 0.045], [0.56, 0.058], [0.574, 0.069], [0.63, 0.069], [0.645, 0.063], [0.645, 0.046]], 'pz2'); K.put(lnTurn([[0.615, 0.034], [0.645, 0.0465]], lo ? 10 : 28, true), 'pz2'); K.hole(0.0345, 0.614, 'hole', 0, 0, 0.03, true);
  K.turn([[-0.075, 0.0348], [-0.075, 0.0362], [0.075, 0.0362], [0.075, 0.0348]], 'lab'); if (!lo) { for (const z of [0.2, 0.36, 0.54]) K.turn([[z - 0.006, 0.0468], [z - 0.005, 0.0484], [z + 0.005, 0.0484], [z + 0.006, 0.0468]], 'pz2'); for (const z of [-0.13, 0.11]) K.turn([[z - 0.009, 0.0348], [z - 0.008, 0.0375], [z + 0.008, 0.0375], [z + 0.009, 0.0348]], 'pz2'); }
  K.decal(3, 0.0485, 0.215, 0.345, 2.3, 1.1); K.decal(3, 0.0485, 0.215, 0.345, 0.85, 1.1);
  K.strap([[0.05, -0.045, -0.24], [0.085, -0.13, -0.1], [0.095, -0.19, 0.12], [0.085, -0.15, 0.38], [0.055, -0.045, 0.6]]);
};
LNB.pzfw = (K) => { const lo = K.lo; /* the warhead: a fat drum, the cone, the probe drawn out for armour */
  K.turn([[-0.735, 0], [-0.735, 0.0105], [-0.732, 0.012], [-0.565, 0.0125]], 'pzw'); if (!lo) for (const z of [-0.69, -0.62]) K.turn([[z - 0.002, 0.012], [z - 0.002, 0.0132], [z + 0.002, 0.0132], [z + 0.002, 0.012]], 'yel');
  K.turn([[-0.567, 0.0125], [-0.565, 0.0155], [-0.555, 0.0165], [-0.47, 0.049], [-0.452, 0.0545], [-0.435, 0.0562], [-0.31, 0.0562], [-0.296, 0.0545], [-0.264, 0.038], [-0.25, 0.03]], 'pzw'); K.turn([[-0.442, 0.0555], [-0.442, 0.0572], [-0.436, 0.0572], [-0.436, 0.0555]], 'pz2'); K.turn([[-0.312, 0.0555], [-0.312, 0.0572], [-0.306, 0.0572], [-0.306, 0.0555]], 'pz2');
  K.decal(5, 0.0568, -0.434, -0.314, 2.5, 0.95); K.decal(5, 0.0568, -0.434, -0.314, 0.6, 0.95); };
LNB.pzfu = (K) => {
  const lo = K.lo; /* the housing under the tube, its side plates and clamps */
  K.put(lnPlate([[-0.205, -0.034], [0.215, -0.034], [0.22, -0.05], [0.2, -0.066], [0.05, -0.07], [-0.09, -0.066], [-0.2, -0.056]], 0.046, 0.004), 'pz2'); for (const s of [-1, 1]) { K.box(0.008, 0.034, 0.3, 'pz', s * 0.035, -0.02, 0.0); if (!lo) { for (const z of [-0.12, -0.02, 0.09]) K.rod(0.0045, 0.004, 'alu', s * 0.04, -0.018, z, 'x', 10); for (let i = 0; i < 6; i++) K.box(0.003, 0.02, 0.004, 'pz2', s * 0.04, -0.018, 0.03 + i * 0.008); } }
  for (const z of [-0.155, 0.135]) for (const s of [-1, 1]) K.box(0.01, 0.03, 0.024, 'pz2', s * 0.0365, -0.004, z, 0, 0, s * -0.15);
  /* front grip, folded down on its hinge; ribs for the fingers */
  K.rod(0.013, 0.042, 'pz', 0, -0.066, -0.165, 'x'); K.put(lnPlate([[-0.184, -0.066], [-0.148, -0.066], [-0.152, -0.178], [-0.16, -0.186], [-0.182, -0.186], [-0.188, -0.178]], 0.03, 0.005), 'rub'); if (!lo) for (let i = 0; i < 5; i++) K.box(0.0325, 0.003, 0.03, 'pz2', 0, -0.095 - i * 0.017, -0.168);
  /* trigger grip, guard, trigger, safety */
  K.put(lnPlate([[0.0, -0.064], [0.036, -0.064], [0.058, -0.158], [0.052, -0.168], [0.026, -0.168], [0.018, -0.158]], 0.03, 0.005), 'rub'); K.box(0.01, 0.005, 0.066, 'pz2', 0, -0.108, -0.03); K.box(0.01, 0.044, 0.005, 'pz2', 0, -0.088, -0.062); if (!lo) { K.box(0.007, 0.028, 0.007, 'black', 0, -0.083, -0.022, 0.35); K.rod(0.0065, 0.054, 'red', 0, -0.053, 0.01, 'x', 10); for (let i = 0; i < 4; i++) K.box(0.0325, 0.003, 0.026, 'pz2', 0, -0.09 - i * 0.017, 0.026 + i * 0.004, 0.2); }
  /* the shoulder rest: an arm down and back, the hollowed pad */
  K.rod(0.011, 0.044, 'pz', 0, -0.056, 0.2, 'x'); K.put(lnPlate([[0.185, -0.05], [0.225, -0.05], [0.262, -0.092], [0.282, -0.142], [0.274, -0.152], [0.246, -0.142], [0.226, -0.1]], 0.034, 0.005), 'rub'); K.put(lnPlate([[0.215, -0.048], [0.276, -0.048], [0.266, -0.07], [0.262, -0.092], [0.225, -0.07]], 0.03, 0.004), 'pz2');
  /* the sight on its ribbed arm, up the left side; hollow, so the eye looks through it */
  const X = -0.03, Y = 0.098; K.put(lnPlate([[-0.06, -0.03], [0.045, -0.03], [0.03, 0.02], [0.02, 0.072], [-0.045, 0.072], [-0.052, 0.02]], 0.009, 0.002), 'pz', -0.044, 0, 0); if (!lo) for (let i = 0; i < 4; i++) K.box(0.006, 0.075, 0.005, 'pz2', -0.0495, 0.018, -0.036 + i * 0.018); K.box(0.036, 0.01, 0.066, 'pz', X - 0.002, 0.062, -0.01);
  K.turn([[-0.072, 0.0315], [-0.072, 0.0355], [-0.066, 0.038], [-0.03, 0.0385], [0.035, 0.0385], [0.052, 0.036], [0.06, 0.029], [0.064, 0.0235], [0.076, 0.0235], [0.078, 0.026], [0.112, 0.026], [0.116, 0.0245], [0.116, 0.0195]], 'pz2', X, Y); if (!lo) { for (let i = 0; i < 3; i++) K.turn([[0.083 + i * 0.01, 0.0255], [0.084 + i * 0.01, 0.0272], [0.088 + i * 0.01, 0.0272], [0.089 + i * 0.01, 0.0255]], 'rub', X, Y); K.box(0.022, 0.012, 0.03, 'pz', X, Y + 0.038, -0.005); K.rod(0.009, 0.012, 'pz', X - 0.042, Y, 0.0, 'x');
    K.put(lnTurn([[-0.072, 0.032], [0.055, 0.029], [0.066, 0.0198], [0.116, 0.0198]], 28, true), 'hole', X, Y); K.put(new THREE.CircleGeometry(0.0315, 28), 'ret', X, Y, -0.06); } else { K.lens(0.033, 'glass', X, Y, -0.0725); K.lens(0.02, 'glass', X, Y, 0.1165, true); }
};
LNB.pzf = (K) => { LNB.pzft(K); LNB.pzfu(K); };
LNB.pzffly = (K) => { LNB.pzfw(K); K.turn([[-0.255, 0.03], [0.17, 0.03], [0.19, 0.026], [0.2, 0.02]], 'grey'); K.hole(0.02, 0.199, 'hole', 0, 0, 0.02, true); K.fins(6, [[-0.02, 0], [0.012, 0], [0.05, 0.075], [0.025, 0.08]], 0.0025, 'alu', 0.028, 0.13, 0.3); };
LNB.pg7fly = (K) => LNB.pg7(K, true);
/* the finished shapes, once each */
function lnGeo(kind, lo) {
  const key = kind + (lo ? ':w' : ''); if (LN.geo[key]) return LN.geo[key]; const K = lnKit(!!lo); LNB[kind](K); const by = new Map(); const fly = ['pzffly', 'pg7fly', 'javm', 'samm', 'hydra', 'msl'].includes(kind), c = new THREE.Color();
  for (const [m, g] of K.L) { if (lo) { c.setHex(LN.C[m]).multiplyScalar(m === 'glass' ? 1.6 : 1); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.userData.c = a; } const k = lo ? 'w' : m; if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
  const out = []; for (const [m, gs] of by) { let col = null; if (lo) { let n = 0; for (const g of gs) n += g.userData.c.length; col = new Float32Array(n); let o = 0; for (const g of gs) { col.set(g.userData.c, o); o += g.userData.c.length; } } const G2 = concatGeos(gs); if (col) G2.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (fly) G2.rotateY(Math.PI); G2.computeBoundingSphere(); G2.userData.keep = true; out.push([G2, m]); }
  return (LN.geo[key] = out);
}
function lnModel(kind, lo = false, far = lo) { const r = new THREE.Group(); for (const [g, m] of lnGeo(kind, lo)) { const me = new THREE.Mesh(g, lo ? lnWorldMat() : lnMat(m)); me.castShadow = far; me.receiveShadow = true; me.userData.nomerge = true; r.add(me); } return r; }
/* a round in flight: one mesh, turned the way Proj turns it, the fire of its motor behind */
function lnRound(kind) { const [g] = lnGeo(kind, true)[0], me = new THREE.Mesh(g, lnWorldMat()); if (!LN.fire) { LN.fire = lnTurn([[-0.02, 0.012], [0.05, 0.03], [0.3, 0.018], [0.75, 0]], 8); LN.fire.rotateY(Math.PI); LN.fire.userData.keep = true; } if (!MATS.ln_fire) MATS.ln_fire = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); const f = new THREE.Mesh(LN.fire, MATS.ln_fire); f.position.z = -({ pzffly: 0.2, pg7fly: 0.27, javm: 0.54, samm: 0.7, hydra: 0.6, msl: 0.86 }[kind]); me.add(f); me.userData.fire = f; return me; }
const projLook = (kind, o) => o.look || (kind === 'rocket' ? (o.owner instanceof Vehicle || (o.owner === PT && curId() === 'hrocket') ? 'hydra' : o.team === 'enemy' ? 'pg7fly' : 'pzffly') : 'msl'); /* ours is the Panzerfaust 3, theirs the RPG-7 */

/* a launcher on a soldier. up: on the shoulder from the start; else slung on his back until T.raise() (it comes round and up in T.dur seconds,
   the rifle dropping on its sling). T.aim: () => where he points it. T.fired(): the round is gone. */
const _ltE = new THREE.Euler(0, 0, 0, 'YXZ'), _ltQ = new THREE.Quaternion(), _ltQ2 = new THREE.Quaternion(), _ltP = v3(), _ltA = v3(), _ltB = v3();
const LNHOLD = { pzf: { at: [0.14, 0.555, -0.3], r: [0, -0.115, 0.03], l: [0, -0.125, -0.165] }, rpg: { at: [0.165, 0.555, -0.33], r: [0, -0.1, 0.035], l: [-0.01, -0.035, -0.07] }, igla: { at: [0.165, 0.565, -0.29], r: [0, -0.12, -0.02], l: [-0.01, -0.06, -0.12] }, jav: { at: [0.18, 0.6, -0.31], r: [-0.115, -0.09, 0.02], l: [-0.215, -0.09, 0.02] } }; /* the grip a forearm ahead of the shoulder, the wood or the pad resting on it */
function soldierTube(a, kind = 'rpg', o = {}) {
  const m = a.m, H = LNHOLD[kind], g = new THREE.Group(), body = lnModel(kind, true); g.add(body); let round = null; if (kind === 'rpg' || kind === 'pzf') { round = lnCharge(kind); g.add(round); } m.torso.add(g);
  const T = { g, round, k: o.up ? 1 : 0, want: o.up ? 1 : 0, dur: 0.75, aim: o.aim || null, pit: 0, raise() { T.want = 1; return T; }, lower() { T.want = 0; }, fired() { if (round) round.visible = false; T.kick = 1; }, remove() { m.torso.remove(g); m.custom = was; }, kick: 0 }, was = m.custom || null;
  const put = (dt) => { T.k = clamp(T.k + Math.sign(T.want - T.k) * dt / T.dur, 0, 1); const e = smooth(T.k), arc = Math.sin(e * Math.PI); T.kick = damp(T.kick, 0, 5, dt);
    if (T.aim && T.want) { const p = T.aim(); if (p) T.pit = damp(T.pit, clamp(Math.atan2(p.y - (a.pos.y + 1.4), Math.hypot(p.x - a.pos.x, p.z - a.pos.z)), -0.5, 0.9), 3, dt); }
    /* on the back: nose up past the left shoulder; on the way it swings out to the right and over */
    _ltP.set(0.02, 0.3, 0.25).lerp(_ltA.set(...H.at), e); _ltP.x += arc * 0.2; _ltP.y += arc * 0.12; _ltP.z += T.kick * 0.05; _ltQ.setFromEuler(_ltE.set(1.15, 0, 0.42)); _ltQ2.setFromEuler(_ltE.set(T.pit * 0.85 + T.kick * 0.08, -m.torso.rotation.y * 0.8, 0)); _ltQ.slerp(_ltQ2, e); g.position.copy(_ltP); g.quaternion.copy(_ltQ); };
  put(0);
  m.custom = (mm, st, dt) => { if (was) was(mm, st, dt); if (!a.alive) return; put(dt); const e = smooth(T.k); if (e <= 0.01) return;
    if (m.gun) { m.gun.position.lerp(_ltA.set(-0.05, 0.2, -0.2), e); m.gun.rotation.x = lerp(m.gun.rotation.x, -0.95, e); m.gun.rotation.y = lerp(m.gun.rotation.y, 0.7, e); m.gun.rotation.z = lerp(m.gun.rotation.z, 0.5, e); m.gun.updateMatrix(); }
    g.updateMatrix(); const gm = m.gun ? m.gun.matrix : g.matrix; _ltA.copy(GRIP_R).applyMatrix4(gm); _ltB.set(...H.r).applyMatrix4(g.matrix); armIK(m.armR, m.elR, _gt.copy(_ltA).lerp(_ltB, smooth(clamp(e * 2.2, 0, 1))), 1); _ltA.copy(GRIP_L).applyMatrix4(gm); _ltB.set(...H.l).applyMatrix4(g.matrix); armIK(m.armL, m.elL, _gt2.copy(_ltA).lerp(_ltB, smooth(clamp(e * 2 - 0.8, 0, 1))), -1); };
  return T;
}
/* the round that sits in it */
function lnCharge(kind) { const r = lnModel(kind === 'pzf' ? 'pzfw' : 'pg7', true); if (kind !== 'pzf') r.position.z = -0.43; return r; }
/* one lying about: rx, ry, rz turn it; with its round in the muzzle if load */
function lnLying(kind, x, y, z, ry = 0, rz = 0, load = false) { const g = new THREE.Group(), t = new THREE.Group(); t.add(lnModel(kind, true)); if (load) t.add(lnCharge(kind)); t.rotation.z = rz; g.add(t); g.position.set(x, y, z); g.rotation.y = ry; G.world.add(g); return g; }
/* the rocket box: the lid leant on it, a launcher and a spare tube with its warhead on top */
function lnCrateTop(x, y, z) { const g = new THREE.Group(); for (let i = 0; i < 2; i++) { const l = new THREE.Group(); l.add(lnModel(i ? 'pzft' : 'pzf', true), lnCharge('pzf')); l.position.set(i ? 0.03 : -0.045, 0.07, i ? 0.19 : -0.02); l.rotation.set(0, Math.PI / 2 + (i ? -0.02 : 0.02), i ? 0.3 : 1.4, 'YXZ'); g.add(l); } g.position.set(x, y, z); G.world.add(g); return g; }
/* drawn once behind the loading screen, so none of it is new in the middle of play */
function lnWarm() { const w = new THREE.Group(), v = new THREE.Group(); w.userData.noGuard = v.userData.noGuard = true; v.userData.warm = 1; w.position.set(P.pos.x, -80, P.pos.z); v.position.set(0, 0, -1); for (const k of ['pzfu', 'pzft', 'pzfw', 'jav', 'sam']) v.add(lnModel(k)); for (const k of ['pzf', 'pzft', 'pzfw', 'rpg', 'pg7', 'igla']) w.add(lnModel(k, true)); for (const k of ['pzffly', 'pg7fly', 'javm', 'samm', 'hydra', 'msl']) w.add(lnRound(k)); for (const q of [w, v]) q.traverse((o) => { o.frustumCulled = false; }); G.world.add(w); vmScene.add(v); return [w, v]; }
