/* ---------------- grenades, charges and firing devices: the close work of the hands ----------------
   Everything here is laid out in the hands' own view (vmScene). 'bench' mode: each hand is sent to a point with a turn and a pose and
   eases there; the thing being worked on hangs in the same view, mapped onto the real one in the world, so fingers and wires really meet.
   nadeTick()            the throw: pin out, arm back, over and through, the rifle dropping away and coming back
   bombDevice(world)     the enemy's timer bomb (screen, screws, three wires, caps in the explosive)
   bombDefuse(S, B, o)   taking it apart against the clock -> true when it is safe
   bombPlant(S, o)       setting one of ours: up onto the steel, strapped, the cap pushed in, armed
   bombClacker(S)        the firing device in the hand: { squeeze(), down() } */
const BN = { L: null, R: null, m: null, sync: null }, _bnM = new THREE.Matrix4(), _bnV = v3(), _bnQ = new THREE.Quaternion(), _bnE = new THREE.Euler(), _bnS = v3();
/* send a hand (-1 left, 1 right): p where (in the bench's space, or the view's when there is no bench), tip the point of the hand that goes there, r its turn, po the pose, rate how fast */
function bnHand(s, p, r, po, o = {}) { const k = s < 0 ? 'L' : 'R', h = BN[k] || (BN[k] = {}); h.p = v3(p[0], p[1], p[2]); h.view = !!o.view; h.tip = o.tip || null; h.r = r; h.po = po; h.rate = o.rate || 9; h.sh = o.shake || 0; if (o.snap) h.at = null; }
const BN_TIP = { pinch: [-0.03, -0.052, -0.066], cut: [-0.09, -0.031, -0.034], palm: [0, -0.014, -0.01] };
function bnUpdate(a, dt, at, r) {
  const h = BN[a.s < 0 ? 'L' : 'R']; if (!h) { at.set(a.s * 0.25, -0.6, -0.2); r.set(0, 0, 0); return FPP.relax; }
  _bnV.copy(h.p); if (BN.m && !h.view) _bnV.applyMatrix4(BN.m);
  if (h.tip) { _bnQ.setFromEuler(_bnE.set(h.r[0], h.r[1], h.r[2])); _bnV.sub(_bnS.set(h.tip[0] * a.s, h.tip[1], h.tip[2]).applyQuaternion(_bnQ)); }
  if (!h.at) { h.at = _bnV.clone(); h.cr = h.r.slice(); h.cp = h.po; }
  const k = 1 - Math.exp(-h.rate * dt); h.at.lerp(_bnV, k); for (let i = 0; i < 3; i++) h.cr[i] += (h.r[i] - h.cr[i]) * k; h.cp = fpMix(h.cp, h.po, Math.min(1, k * 1.3));
  const t = HANDS.t, w = 0.0012 + h.sh * 0.0045; at.copy(h.at); at.x += Math.sin(t * 19 + a.s) * w * 0.6 + Math.sin(t * 1.4) * 0.0015; at.y += Math.sin(t * 23 + a.s * 2) * w + Math.sin(t * 1.9 + 1) * 0.0018; r.set(h.cr[0] + Math.sin(t * 21) * w, h.cr[1], h.cr[2]); return h.cp;
}

/* ---- the grenade in the hand ---- */
let NADE = null;
function nadeParts() {
  const od = mat('vmnade', { color: 0x4b5338, rough: 0.6, metal: 0.15 }), st = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), yl = mat('vmnadey', { color: 0xc7a53a, rough: 0.7 }), g = new THREE.Group();
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); to.add(q); return q; };
  const b = new THREE.SphereGeometry(0.031, 18, 14); b.scale(1, 1.16, 1); add(b, od, 0, 0, 0); add(new THREE.CylinderGeometry(0.0314, 0.0314, 0.003, 18, 1, true), yl, 0, 0.012, 0);
  add(new THREE.CylinderGeometry(0.011, 0.013, 0.014, 14), st, 0, 0.041, 0); add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 12), st, 0, 0.053, 0);
  const lever = new THREE.Group(); lever.position.set(0, 0.058, 0); g.add(lever); add(new THREE.BoxGeometry(0.013, 0.003, 0.026), st, 0, 0, -0.009, 0, 0, 0, lever); add(new THREE.BoxGeometry(0.013, 0.058, 0.003), st, 0, -0.026, -0.033, 0.24, 0, 0, lever);
  const ring = new THREE.Group(); ring.position.set(-0.013, 0.05, 0.002); g.add(ring); add(new THREE.TorusGeometry(0.0115, 0.0013, 6, 18), st, -0.0145, 0, 0, 0, 0.35, 0, ring); add(new THREE.CylinderGeometry(0.0011, 0.0011, 0.03, 6), st, 0.009, 0, 0, 0, 0, Math.PI / 2, ring);
  return { g, lever, ring };
}
const NADE_T = 1.12, NADE_GO = 0.72; /* how long it takes, and when it leaves the hand */
const NADE_R = [[0, 0.2, -0.5, -0.2, 0.2, 0.1, -0.6], [0.24, 0.105, -0.105, -0.33, 0.6, 0.2, -1.15], [0.42, 0.115, -0.1, -0.325, 0.6, 0.15, -1.2], [0.6, 0.25, 0.035, -0.17, 1.35, -0.1, -0.45], [0.66, 0.24, 0.06, -0.19, 1.35, -0.1, -0.4], [0.74, 0.1, 0.06, -0.5, 0.45, 0.1, -0.15], [0.88, -0.04, -0.2, -0.42, -0.5, 0.35, 0.1], [1.06, 0.02, -0.55, -0.22, -0.8, 0.3, 0.1]];
const NADE_L = [[0, -0.2, -0.5, -0.2, 0.2, -0.1, 0.5], [0.24, 0.0, -0.075, -0.325, 0.35, -0.7, 0.45], [0.31, 0.012, -0.068, -0.325, 0.35, -0.7, 0.45], [0.43, -0.17, -0.13, -0.29, 0.3, -0.4, 0.6], [0.6, -0.17, -0.06, -0.4, 0.55, 0.1, 0.35], [0.76, -0.24, -0.22, -0.3, 0.4, 0, 0.4], [0.98, -0.2, -0.55, -0.2, 0.2, -0.2, 0.5]];
function nadeKey(K, t, at, r) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = smooth(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); at.set(lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)); r.set(lerp(a[4], b[4], k), lerp(a[5], b[5], k), lerp(a[6], b[6], k)); }
/* one hand during the throw; called from handsUpdate */
function nadeHand(a, at, r) {
  const t = NADE_T - P.throwT; nadeKey(a.s > 0 ? NADE_R : NADE_L, t, at, r);
  if (a.s > 0) return t < NADE_GO - 0.03 ? FPP.nade : fpMix(FPP.nade, FPP.open, smooth(clamp((t - NADE_GO + 0.03) / 0.06, 0, 1)));
  return t < 0.24 ? fpMix(FPP.relax, FPP.pinch, clamp((t - 0.1) / 0.12, 0, 1)) : t < 0.46 ? FPP.pinch : fpMix(FPP.pinch, FPP.reach, clamp((t - 0.46) / 0.12, 0, 1));
}
function nadeStart() { handsLook(); if (!NADE) NADE = nadeParts(); HANDS.mode = 'nade'; HANDS.t = 9; HANDS.g.visible = true; for (const a of HANDS.arms) { a.f0 = null; if (a.tool) a.tool.g.visible = false; } NADE.g.visible = NADE.ring.visible = NADE.lever.visible = true; NADE.pin = false; HANDS.arms[1].h.g.add(NADE.g); NADE.g.position.set(-0.004, -0.046, -0.024); NADE.g.rotation.set(-0.35, 0, 1.25); NADE.g.add(NADE.ring); NADE.ring.position.set(-0.013, 0.05, 0.002); NADE.ring.rotation.set(0, 0, 0); }
function nadeTick() { /* the props: the ring goes with the left hand, the grenade with the throw */
  if (HANDS.mode !== 'nade') return; const t = NADE_T - P.throwT; HANDS.g.visible = !G.cut;
  if (!NADE.pin && t > 0.33) { NADE.pin = true; const h = HANDS.arms[0].h.g; h.add(NADE.ring); NADE.ring.position.set(0.028, -0.055, -0.066); SFX.pin(); }
  if (P.thrown) NADE.g.visible = false;
  if (P.throwT <= 0) { NADE.g.visible = NADE.ring.visible = false; HANDS.mode = null; HANDS.g.visible = false; }
}

/* ---- the bomb ---- */
function bombLcd() { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let last = '';
  const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'], P7 = { a: [6, 2, 24, 6], b: [28, 6, 6, 28], c: [28, 38, 6, 28], d: [6, 64, 24, 6], e: [2, 38, 6, 28], f: [2, 6, 6, 28], g: [6, 33, 24, 6] };
  const set = (sec, on = true) => { const s = sec == null ? '' : on ? Math.max(0, sec).toFixed(2).padStart(5, '0') : ' '; if (s === last) return; last = s; const g = c.getContext('2d'); g.fillStyle = '#170606'; g.fillRect(0, 0, 256, 96); let x = 22;
    for (const ch of s.trim() ? s : '88.88') { const lit = !!s.trim(); if (ch === '.') { g.fillStyle = lit ? '#ff3a20' : '#2a0c0a'; g.fillRect(x + 1, 74, 8, 8); x += 16; continue; } for (const k in P7) { const [a, b, w, h] = P7[k]; const o = lit && SEG[+ch].includes(k); g.fillStyle = o ? '#ff3a20' : '#2a0c0a'; g.fillRect(x + a * 1.15, 11 + b, w * 1.15, h); } x += 50; } t.needsUpdate = true; };
  return { t, set }; }
let BOMBTX = null; function bombTex() { if (BOMBTX) return BOMBTX; const R = mulberry32(44);
  const pcb = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#1f5a36'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3f9a62'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { k % 2 ? (y += R() * 70 - 35) : (x += R() * 110 - 55); g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#c9b46a'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(R() * w, R() * h, 2.4, 0, 7); g.fill(); } g.fillStyle = '#14181a'; for (const [x, y, a, b] of [[30, 30, 60, 26], [120, 80, 74, 34], [36, 104, 46, 22], [190, 26, 40, 30]]) { g.fillRect(x, y, a, b); g.fillStyle = '#b9bcbe'; for (let k = 4; k < a - 4; k += 8) { g.fillRect(x + k, y - 5, 4, 5); g.fillRect(x + k, y + b, 4, 5); } g.fillStyle = '#14181a'; } });
  const wrap = (bg, fg, L) => canvasTex(256, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(R() * w, R() * h, 2 + R() * 8, 2); } g.fillStyle = fg; g.textAlign = 'center'; g.font = '700 20px sans-serif'; g.fillText(L[0], w / 2, 27); g.font = '600 17px sans-serif'; g.fillText(L[1], w / 2, 50); });
  return BOMBTX = { pcb, theirs: wrap('#a89468', '#4a1c14', ['ПВВ-5А', '1 КГ · ВЗРЫВЧАТОЕ']), ours: wrap('#4d5239', '#d8b93c', ['CHARGE DEMOLITION', 'BLOCK M112 · COMP C-4']) }; }
const bombMat = (k, map, o) => MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial({ map, roughness: 0.75, ...o }));
/* a wire as a tube through points */
function bombWire(P3, m, r = 0.0034) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P3.map((p) => v3(...p))), 18, r, 7), m); }
const BOMBW = [['빨간', 0xc81e1a, '#ff5548'], ['노란', 0xe3c01e, '#ffe04a'], ['파란', 0x2458d8, '#6aa0ff']];
/* +z towards whoever faces it. order: which colour hangs where, left to right */
function bombDevice() {
  const T = bombTex(), g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); to.add(q); return q; }, B = THREE.BoxGeometry;
  const wrap = bombMat('bombwrap', T.theirs), tape = mat('bombtape', { color: 0x1d1e1c, rough: 0.55 }), cs = mat('bombcase', { color: 0x3a3f34, rough: 0.55, metal: 0.35 }), dk = mat('bombdk', { color: 0x141614, rough: 0.7 }), st = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), cu = mat('bombcap', { color: 0xb9bcc0, rough: 0.3, metal: 0.7 }), blk = mat('bombblk', { color: 0x202225, rough: 0.6 });
  for (let r = 0; r < 9; r++) for (const s of [-1, 1]) add(new B(0.272, 0.05, 0.042), wrap, s * 0.138, -0.25 + r * 0.054, -0.062);
  for (const [x, w] of [[-0.21, 0.03], [0.21, 0.03]]) add(new B(w, 0.5, 0.046), tape, x, -0.034, -0.0605);
  for (const y of [0.15, -0.165]) add(new B(0.56, 0.032, 0.047), tape, 0, y, -0.0605);
  add(new B(0.3, 0.21, 0.008), dk, 0, 0, -0.034); for (const s of [-1, 1]) { add(new B(0.008, 0.21, 0.066), cs, s * 0.146, 0, 0); add(new B(0.3, 0.008, 0.066), cs, 0, s * 0.101, 0); }
  add(new THREE.PlaneGeometry(0.175, 0.105), bombMat('bombpcb', T.pcb), -0.05, -0.035, -0.027);
  const lcd = bombLcd(); add(new B(0.132, 0.054, 0.02), dk, -0.06, 0.058, 0.002); const scr = add(new THREE.PlaneGeometry(0.118, 0.043), new THREE.MeshBasicMaterial({ map: lcd.t }), -0.06, 0.058, 0.0125);
  add(new B(0.05, 0.12, 0.028), blk, 0.108, 0.012, -0.012); add(new B(0.052, 0.014, 0.03), tape, 0.108, 0.04, -0.012); add(new B(0.052, 0.014, 0.03), tape, 0.108, -0.02, -0.012); /* the battery, taped in */
  add(new THREE.CylinderGeometry(0.007, 0.007, 0.05, 12), mat('bombtilt', { color: 0x9fb4bb, rough: 0.15, metal: 0.3 }), 0.055, 0.066, 0, 0, 0, Math.PI / 2 - 0.12); /* a tilt switch: why nobody just lifts it off */
  const led = add(new THREE.SphereGeometry(0.0055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff1a10 }), 0.028, 0.045, 0.006), led2 = add(new THREE.SphereGeometry(0.0055, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a2a08 }), 0.028, 0.03, 0.006);
  add(new B(0.15, 0.018, 0.02), blk, -0.045, 0.012, 0); for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.003, 10), st, -0.095 + i * 0.05, 0.012, 0.0112, Math.PI / 2);
  const order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = randi(0, i);[order[i], order[j]] = [order[j], order[i]]; }
  const wires = order.map((c, i) => { const x = -0.095 + i * 0.05, m = mat('bombw' + c, { color: BOMBW[c][1], rough: 0.45 }), whole = bombWire([[x, 0.004, 0.006], [x - 0.004, -0.018, 0.03], [x + 0.003, -0.045, 0.038], [x + 0.004, -0.075, 0.026], [x, -0.095, 0.0]], m), up = bombWire([[x, 0.004, 0.006], [x - 0.004, -0.014, 0.03], [x - 0.012, -0.028, 0.05], [x - 0.02, -0.03, 0.062]], m), dn = bombWire([[x, -0.095, 0], [x + 0.004, -0.08, 0.027], [x + 0.012, -0.066, 0.046], [x + 0.022, -0.062, 0.056]], m); whole.visible = up.visible = dn.visible = false; g.add(whole, up, dn); return { c, x, y: -0.045, z: 0.038, whole, up, dn, cut: false }; });
  /* the detonator: screwed into the block under the box: a threaded steel barrel, a ribbed head with two small wings to turn it by, the lead out of its cap */
  const caps = new THREE.Group(); caps.position.set(0.045, -0.142, -0.03); g.add(caps); add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.05, 16), cu, 0, 0, 0.0, Math.PI / 2, 0, 0, caps); for (let i = 0; i < 7; i++) add(new THREE.TorusGeometry(0.0088, 0.0011, 5, 18), st, 0, 0, -0.021 + i * 0.0055, 0, 0, 0, caps);
  { const br = mat('bombbrass', { color: 0xb08a3c, rough: 0.38, metal: 0.55 }); add(new THREE.CylinderGeometry(0.0135, 0.0135, 0.016, 20), br, 0, 0, 0.033, Math.PI / 2, 0, 0, caps); for (let i = 0; i < 14; i++) add(new B(0.0022, 0.0022, 0.0165), st, Math.cos(i / 14 * TAU) * 0.0135, Math.sin(i / 14 * TAU) * 0.0135, 0.033, 0, 0, i / 14 * TAU, caps); for (const s of [-1, 1]) add(new B(0.016, 0.006, 0.013), br, s * 0.018, 0, 0.034, 0, 0, 0, caps); add(new THREE.CylinderGeometry(0.006, 0.0085, 0.01, 14), dk, 0, 0, 0.046, Math.PI / 2, 0, 0, caps); add(new THREE.CylinderGeometry(0.018, 0.018, 0.005, 6), st, 0.045, -0.142, -0.0085, Math.PI / 2, 0, 0); }
  const lead = new THREE.Group(); g.add(lead); lead.add(bombWire([[0.034, -0.142, 0.015], [0.03, -0.125, 0.04], [0.05, -0.112, 0.035], [0.07, -0.098, 0.004]], dk, 0.003), bombWire([[0.056, -0.142, 0.015], [0.066, -0.126, 0.042], [0.08, -0.112, 0.03], [0.078, -0.098, 0.004]], mat('bombw1', { color: BOMBW[1][1], rough: 0.45 }), 0.003));
  /* the lid, hinged on the left, four screws */
  const lid = new THREE.Group(); lid.position.set(-0.15, 0, 0.035); g.add(lid); add(new B(0.3, 0.21, 0.004), cs, 0.15, 0, 0, 0, 0, 0, lid); add(new B(0.13, 0.054, 0.0045), dk, 0.09, 0.058, 0.0003, 0, 0, 0, lid); const win = add(new THREE.PlaneGeometry(0.118, 0.043), scr.material, 0.09, 0.058, 0.003, 0, 0, 0, lid);
  for (const [x, y] of [[0.012, 0.093], [0.288, 0.093], [0.012, -0.093], [0.288, -0.093]]) add(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 10), st, x, y, 0.003, Math.PI / 2, 0, 0, lid);
  add(new B(0.09, 0.02, 0.0045), mat('bombwarn', { color: 0xa82218, rough: 0.7 }), 0.2, -0.03, 0.0004, 0, 0, 0, lid);
  return { g, lcd, led, led2, wires, caps, lead, lid, win };
}
/* kneel in front of a thing: the eye eased to a point in front of it, the look kept on it; the bench follows the view. */
function bombKneel(S, obj, o = {}) {
  const eye = v3(...(o.eye || [0, 0.05, 0.56])), aim = v3(...(o.aim || [0, 0.0, 0])), an = new THREE.Object3D(), w = v3(), t = v3(); let on = true, k = 0; an.position.copy(P.pos); G.world.add(an);
  const from = camera.position.clone(); P.crouchOn = true; P.locked = true; P.noFire = true; P.ride = { obj: an, off: [0, 0, 0] }; G.beatFov = 54;
  G.updaters.push((dt) => { if (!on || G.mode !== 'play') { P.stow = 0; return true; } P.stow = smooth(clamp(k * 1.7, 0, 1)); k = Math.min(1, k + dt / (o.t || 0.75)); const e = smooth(k), cr = Math.min(1, P.crouch), eh = lerp(1.62, 1.0, cr); obj.updateWorldMatrix(true, false); w.copy(eye).applyMatrix4(obj.matrixWorld); w.lerpVectors(from, w, e); an.position.set(w.x, w.y - eh, w.z);
    t.copy(aim).applyMatrix4(obj.matrixWorld); const y = Math.atan2(-(t.x - w.x), -(t.z - w.z)), p = Math.atan2(t.y - w.y, Math.hypot(t.x - w.x, t.z - w.z)), q = 1 - Math.exp(-7 * dt); P.yaw += angDiff(P.yaw, y) * q; P.pitch += (p - P.pitch) * q; });
  BN.sync = () => { camera.updateMatrixWorld(); obj.updateWorldMatrix(true, false); const r = Math.tan(vmCam.fov * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360); _bnM.copy(camera.matrixWorld).invert().multiply(obj.matrixWorld).premultiply(new THREE.Matrix4().makeScale(r, r, 1)); return _bnM; };
  const stand = () => { on = false; const f = v3(P.pos.x, 0, P.pos.z); G.world.remove(an); BN.sync = null; BN.m = null; BN.L = BN.R = null; G.beatFov = 0; P.ride = null; P.locked = false; P.noFire = false; P.crouchOn = false; const y = o.floor ?? floorAt(f.x, f.z, P.pos.y + 0.8); P.pos.set(f.x, y, f.z); P.vel.set(0, 0, 0); handsSet(null); }; stand.follow = (q) => { obj = q; }; stand.to = (e, a, T = 0.45) => { const e0 = eye.clone(), a0 = aim.clone(); return S.tween(T, (k) => { eye.lerpVectors(e0, e, k); aim.lerpVectors(a0, a, k); }); }; return stand;
}
/* hang a copy-in-place of the real thing in the hands' view (so the fingers go in front of it and behind it rightly); give it back after */
function bombBench(g) { const par = g.parent, holder = new THREE.Group(); holder.matrixAutoUpdate = false; HANDS.g.add(holder); const p = g.position.clone(), q = g.quaternion.clone(), s = g.scale.clone(), ph = new THREE.Object3D(); ph.position.copy(p); ph.quaternion.copy(q); ph.scale.copy(s); par.add(ph);
  holder.add(g); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1); BN.holder = holder; return { ph, back() { par.add(g); g.position.copy(p); g.quaternion.copy(q); g.scale.copy(s); par.remove(ph); HANDS.g.remove(holder); BN.holder = null; } }; }
function bnFrame() { if (!BN.sync) return; BN.m = BN.sync(); if (BN.holder) { BN.holder.matrix.copy(BN.m); BN.holder.matrixWorldNeedsUpdate = true; } }

const BOMBUI = () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:50%;bottom:8.5%;transform:translateX(-50%);text-align:center;z-index:9;font:600 14px var(--f-mono);color:#fff;text-shadow:0 1px 3px #000;display:none;min-width:320px;background:rgba(0,0,0,.55);padding:8px 14px 10px;border-radius:4px'; const a = document.createElement('div'), b = document.createElement('div'), f = document.createElement('div'); a.style.cssText = 'margin-bottom:9px;white-space:nowrap'; b.style.cssText = 'height:4px;background:rgba(255,255,255,.22);border-radius:2px;overflow:hidden'; f.style.cssText = 'height:100%;width:0;background:#fff'; b.appendChild(f); d.append(a, b); document.body.appendChild(d); let last = '';
  return { text(h) { if (h !== last) { last = h; a.innerHTML = h; d.style.display = h ? 'block' : 'none'; } }, prog(k, c = '#fff') { f.style.width = (clamp(k, 0, 1) * 100).toFixed(1) + '%'; f.style.background = c; }, end() { d.remove(); } }; };
/* the red closing in at the edges, beating with the clock */
let _bombRed = null; /* one layer, put up behind the loading screen: the browser stalls ~75 ms the first time a full-screen layer shows over the game */
const BOMBRED = () => { if (_bombRed) { _bombRed.style.transition = ''; return _bombRed; } const d = _bombRed = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8;opacity:.004;will-change:opacity;background:radial-gradient(ellipse at center, rgba(120,0,0,0) 48%, rgba(170,0,0,.7) 100%)'; document.body.appendChild(d); return d; };

/* the pips of the clock, struck on its own figures: once a second, twice under ten, four times under five, a rattle only for the last
   second and a half. st keeps the last one; returns 1 when one strikes now, and st.lit while its lamp is on */
function bombPip(st, L) { const r = L > 10 ? 1 : L > 5 ? 2 : L > 1.5 ? 4 : 10, q = Math.ceil(L * r - 1e-6), id = r * 1000 + q; st.lit = q - L * r < Math.max(0.12 * r, 0.12) && q - L * r < 0.5; const hit = st.id !== undefined && st.id !== id && L > 0; st.id = id; return hit; }
/* the enemy's bomb taken apart. o: { until: game time it goes off, voice(key) the lines, floor } B: bombDevice in the world. Resolves true (safe) or false (time ran out) */
async function bombDefuse(S, B, o) {
  const clk = { end: o.until, on: true, froze: null }, ui = BOMBUI(), red = BOMBRED(), hold = () => G.testMode || K.KeyE, say = o.say || (() => {}), left = () => (clk.froze ?? Math.max(0, clk.end - G.time)); let work = 0, live = true, dead = false, beat = 0, tense = 0.25;
  const stand = bombKneel(S, B.g, { floor: o.floor }); let bench = null; G.world.updateMatrixWorld(); const wp = B.g.getWorldPosition(v3());
  await S.wait(0.5); handsSet('bench'); BN.L = BN.R = null; bench = bombBench(B.g); stand.follow(bench.ph);
  const tool = HANDS.arms[1].tool, cutters = (v) => { tool.g.visible = v; };
  const RL = [-0.15, 0.35, 0.3], rest = () => { bnHand(-1, [-0.155, -0.075, 0.03], [0.1, -0.35, 0.75], FPP.mag, { shake: tense * 0.5 }); };
  /* the clock, its beeps, the red at the edges and a heart under it all; runs the whole time */
  const pips = {}; let lt = G.time; G.updaters.push(() => { if (!live) return true; const dt = Math.max(0, G.time - lt), L = left(); lt = G.time; if (!clk.on) { B.led.visible = false; red.style.opacity = '.004'; return; }
    B.lcd.set(L); if (L <= 0) dead = true; const u = clamp(tense + (1 - Math.min(1, L / 25)) * 0.6 + work * 0.15, 0, 1), pip = bombPip(pips, L); if (pip) tone({ dur: L > 1.5 ? 0.06 : 0.045, f: L > 10 ? 2350 : L > 5 ? 2600 : 2900, type: 'square', gain: L > 10 ? 0.08 : 0.13 }); B.led.visible = pips.lit;
    beat += dt; const hb = lerp(0.95, 0.42, u); if (beat > hb) { beat = 0; tone({ dur: 0.12, f: 58, f2: 38, gain: 0.25 + u * 0.55, wet: 0 }); tone({ t: 0.16, dur: 0.1, f: 50, f2: 34, gain: 0.16 + u * 0.35, wet: 0 }); } red.style.opacity = (u * 0.75 * (0.5 + 0.5 * Math.exp(-beat * 6))).toFixed(3); if (u > 0.75 && Math.random() < dt * 5) G.shake += 0.02; });
  /* hold the key for T seconds; fn(k) moves the thing. Let go and it slips back. Returns false when the clock beat us */
  const working = async (T, label, fn, slip = 0.5) => { let k = 0, q = G.time; await S.until(() => { const dt = Math.max(0, G.time - q); q = G.time; const h = hold(); k = clamp(k + (h ? dt / T : -dt * slip / T), 0, 1); work = h ? k : 0; ui.text(label); ui.prog(k); fn(k, h, dt); return dead || k >= 1; }); ui.prog(0); work = 0; return !dead; };
  const spark = (p, n = 12, blue = false) => { const w = bench.ph.localToWorld(v3(...p)); for (let i = 0; i < n; i++) particle({ add: true, x: w.x, y: w.y, z: w.z, vx: rand(-1, 1), vy: rand(0, 1.6), vz: rand(-0.4, 1), life: rand(0.12, 0.35), size: 0.035, color: blue ? [0.5, 0.75, 1] : [1, 0.65, 0.3], grav: 5 }); vmFlash.intensity = 1.6; };
  try {
    /* 1. the lid: left hand steadies the case, the cutters' nose under the right edge, prying; it squeals and swings open */
    cutters(true); rest(); bnHand(1, [0.15, 0.02, 0.05], [-0.1, 0.35, -0.3], FPP.tool, { tip: BN_TIP.cut }); await S.wait(0.75); say('open'); let sq = 0;
    if (!await working(1.5, '<kbd>E</kbd> 길게 — 덮개 뜯기', (k, h, dt) => { const e = k * k; B.lid.rotation.y = -0.2 * e; if (k > 0.3) for (const w of B.wires) w.whole.visible = true; const j = h ? Math.sin(G.time * 27) * 0.0025 : 0; bnHand(1, [0.152 + j, 0.02 + j, 0.045 + e * 0.05], [-0.1 - e * 0.15, 0.35 + e * 0.35, -0.3], FPP.tool, { tip: BN_TIP.cut, shake: h ? 0.7 : 0.1, rate: 14 }); tool.set(0.5); sq += h ? dt : 0; if (sq > 0.22) { sq = 0; SFX.metal(wp); } })) return false;
    SFX.impact(wp); SFX.metal(wp); G.shake += 0.05; bnHand(1, [0.2, -0.05, 0.14], [-0.1, 0.5, -0.35], FPP.tool, { tip: BN_TIP.cut }); bnHand(-1, [-0.19, -0.02, 0.1], [0.3, -0.2, 0.9], FPP.reach, { rate: 7 }); S.tween(0.75, (k) => { B.lid.rotation.y = lerp(-0.2, -1.9, Math.min(1, k * 1.7)); B.lid.position.set(-0.15 - k * 0.16, -1.1 * k * k, 0.035 + k * 0.1); B.lid.rotation.z = -1.1 * k * k; }).then(() => { B.lid.visible = false; SFX.metal(wp); }); /* torn off its hinge, gone clattering down */ await S.wait(0.6); rest(); say('wires');
    /* 2. the wires: yellow, then blue; red is the trap. A/D moves the jaws, E closes them */
    const want = [1, 2]; let sel = 1; const at = (i) => B.wires[i]; let ka = false;
    while (want.length && !dead) {
      let done = false, k = 0, q = G.time; const need = want[0];
      await S.until(() => { const dt = Math.max(0, G.time - q); q = G.time; const l = K.KeyA || K.ArrowLeft, r = K.KeyD || K.ArrowRight; if (G.testMode && at(sel).c !== need) sel = B.wires.findIndex((w) => w.c === need); if ((l || r) && !ka && k < 0.15) { let n = sel; do n += l ? -1 : 1; while (at(n) && at(n).cut); if (at(n)) { sel = n; k = 0; SFX.click(); } } ka = l || r; if (at(sel).cut) sel = B.wires.findIndex((w) => !w.cut);
        const w = at(sel), h = hold(), near = BN.R && BN.R.at ? 1 : 0; k = clamp(k + (h && near ? dt / 1.05 : -dt), 0, 1); work = h ? k : 0; const c = BOMBW[w.c]; ui.text(`<kbd>A</kbd> <kbd>D</kbd> 전선 고르기 &nbsp;·&nbsp; <kbd>E</kbd> 길게 — <b style="color:${c[2]}">${c[0]} 선</b> 자르기`); ui.prog(k, c[2]);
        bnHand(1, [w.x + 0.004, w.y + (h ? Math.sin(G.time * 31) * 0.0006 * k : Math.sin(G.time * 1.7) * 0.0025), w.z + 0.004 + (h ? 0 : 0.012)], [0.3, 0.32, -0.3], FPP.tool, { tip: BN_TIP.cut, shake: 0.35 + tense * 0.5, rate: 10 }); tool.set(smooth(k)); if (k >= 1) done = true; return dead || done; });
      if (dead) return false; const w = at(sel); w.cut = true; w.whole.visible = false; w.up.visible = w.dn.visible = true; tone({ dur: 0.05, f: 3100, f2: 900, type: 'square', gain: 0.16, wet: 0.05 }); SFX.metal(wp); spark([w.x, w.y, w.z], 10, true); work = 0;
      bnHand(1, [w.x + 0.06, w.y - 0.02, w.z + 0.06], [-0.1, 0.4, -0.3], FPP.tool, { tip: BN_TIP.cut }); tool.set(0);
      if (w.c === need) { want.shift(); tense += 0.15; if (want.length) say('first'); }
      else { G.shake += 0.25; SFX.beep && SFX.beep(); say(w.c === 0 ? 'red' : 'wrong'); if (w.c === 0) { clk.end = Math.min(clk.end, G.time + 9); break; } clk.end = Math.max(G.time + 9, clk.end - 12); want.splice(want.indexOf(w.c), 1); }
      await S.wait(0.4); }
    if (dead) return false;
    /* 3. it dies. A breath. Then the second circuit wakes up, with under seven seconds on it */
    const trap = B.wires.some((w) => w.c === 0 && w.cut); ui.text(''); if (!trap) { const f = Math.max(9, left()); clk.on = false; B.lcd.set(0, false); bnHand(1, [0.13, -0.13, 0.15], [0, 0.4, -0.5], FPP.tool, { tip: BN_TIP.cut, rate: 4 }); say('quiet'); await S.wait(1.7); clk.end = G.time + 6.8; clk.on = true; }
    else await S.wait(0.2);
    tense = 0.75; B.led2.material.color.set(0xffa010); tone({ dur: 0.5, f: 1900, f2: 2700, type: 'square', gain: 0.25 }); G.shake += 0.12; say('second');
    /* 4. no time to cut: the left hand holds the block, the right turns the detonator out by its wings: a turn, a new grip, a turn; it binds once on
       the thread, gives, and on the last turn it is drawn straight out */
    cutters(false); stand.to(v3(0.03, -0.03, 0.43), v3(0.04, -0.17, 0)); bnHand(-1, [-0.115, -0.19, -0.03], [0.2, -0.2, 0.45], FPP.flat, { tip: BN_TIP.palm, rate: 12, shake: 0.8 }); bnHand(1, [0.045, -0.142, 0.018], [0.42, 0.25, -0.35], FPP.pinch, { tip: BN_TIP.pinch, rate: 12, shake: 0.6 }); await S.wait(0.35); let slipped = false, gr = 0;
    const cz = B.caps.position.z; if (!await working(3.6, '<kbd>E</kbd> 길게 — <b>뇌관을 돌려서 뽑아라!</b>', (k, h, dt) => { if (k > 0.55 && !slipped) { slipped = true; SFX.metal(wp); G.shake += 0.15; say('slip'); }
      const c3 = Math.min(2.999, k * 3), ci = Math.floor(c3), cp = c3 - ci, tw = smooth(clamp(cp / 0.68, 0, 1)), back = smooth(clamp((cp - 0.7) / 0.28, 0, 1)), off = Math.sin(Math.PI * clamp((cp - 0.7) / 0.28, 0, 1)), turn = ci + tw, out = turn * 0.0075; B.caps.rotation.z = turn * 1.55; const j = h ? Math.sin(G.time * 44) * 0.0015 * (0.4 + k) : 0; B.caps.position.z = cz + out; B.caps.position.x = 0.045 + j; if (h) { G.shake = Math.max(G.shake, 0.05 + k * 0.12); gr += dt; if (gr > 0.3) { gr = 0; noiseBurst({ dur: 0.09, f: 1800, f2: 700, type: 'bandpass', q: 3, gain: 0.12 }); } }
      if (left() < 1.2 && k > 0.5 && h) clk.end += dt * 0.75; /* the last second is a long one when it is nearly out */
      bnHand(1, [0.045 + j, -0.142, 0.012 + out + off * 0.02], [0.42, 0.25, -1.05 + (tw - back) * 1.45], fpMix(FPP.pinch, FPP.open, off * 0.35), { tip: BN_TIP.pinch, rate: 24, shake: h ? 0.7 + k * 0.6 : 0.5 }); }, 0.6)) return false;
    /* out: the clock stops where it stood; nothing but our own breath */
    clk.froze = Math.max(0.03, left()); clk.on = false; live = false; B.lcd.set(clk.froze); B.led.visible = false; B.led2.material.color.set(0x2a2010); red.style.transition = 'opacity .9s'; red.style.opacity = '.004'; ui.end(); spark([0.045, -0.142, 0], 26, true); tone({ dur: 0.07, f: 1500, f2: 300, type: 'square', gain: 0.18 }); SFX.metal(wp); G.shake += 0.2;
    B.lead.visible = false; HANDS.arms[1].h.g.add(B.caps); B.caps.position.set(-0.03, -0.055, -0.095); B.caps.rotation.set(0.1, 0, 0);
    bnHand(1, [0.11, -0.05, 0.24], [0.35, 0.45, -0.6], FPP.pinch, { rate: 7, shake: 0.5 }); bnHand(-1, [-0.16, -0.17, 0.12], [0.15, -0.3, 0.3], FPP.relax, { rate: 4, shake: 0.7 }); await S.wait(1.5);
    for (const t of [0, 1.15]) S.later(t, () => noiseBurst({ dur: 0.75, f: 900, f2: 420, type: 'bandpass', q: 0.8, gain: 0.09, att: 0.25, wet: 0.05 })); /* breathing out */
    say('done'); bnHand(1, [0.13, -0.16, 0.25], [0.1, 0.5, -0.9], FPP.relax, { rate: 3, shake: 0.35 }); await S.wait(1.5);
    return true;
  } finally { live = false; ui.end(); red.style.opacity = '.004'; if (tool) tool.g.visible = false; if (B.caps.parent !== B.g) { B.caps.parent.remove(B.caps); B.caps.visible = false; B.g.add(B.caps); } bench.back(); stand(); }
}

/* one of ours: three blocks strapped together, the cap well, a little arming box with its switch and light */
function bombCharge() {
  const T = bombTex(), g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); to.add(q); return q; }, B = THREE.BoxGeometry, wrap = bombMat('bombours', T.ours), tape = mat('bombtape', { color: 0x1d1e1c, rough: 0.55 }), bx = mat('bombarm', { color: 0x2c3027, rough: 0.6 }), st = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), cu = mat('bombcap', { color: 0xb9bcc0, rough: 0.3, metal: 0.7 });
  for (let r = 0; r < 4; r++) add(new B(0.28, 0.051, 0.05), wrap, 0, -0.081 + r * 0.054, 0); for (const x of [-0.1, 0.1]) add(new B(0.022, 0.222, 0.054), tape, x, 0, 0);
  add(new B(0.085, 0.06, 0.03), bx, -0.02, 0.035, 0.04); const led = add(new THREE.SphereGeometry(0.0055, 10, 8), new THREE.MeshBasicMaterial({ color: 0x2a0806 }), 0.01, 0.05, 0.057), sw = new THREE.Group(); sw.position.set(-0.035, 0.036, 0.055); g.add(sw); add(new THREE.CylinderGeometry(0.0032, 0.0025, 0.022, 8), st, 0, 0.009, 0.004, 0.4, 0, 0, sw); add(new THREE.CylinderGeometry(0.0065, 0.0065, 0.004, 10), st, 0, 0, 0, Math.PI / 2, 0, 0, sw); sw.rotation.x = 1.0;
  const cap = new THREE.Group(); g.add(cap); add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.055, 12), cu, 0, 0, 0, Math.PI / 2, 0, 0, cap); add(new THREE.CylinderGeometry(0.0068, 0.0068, 0.012, 12), bx, 0, 0, 0.03, Math.PI / 2, 0, 0, cap);
  const lead = bombWire([[0.05, -0.045, 0.045], [0.055, -0.03, 0.072], [0.045, 0.005, 0.07], [0.022, 0.03, 0.05]], mat('bombw1', { color: BOMBW[1][1], rough: 0.45 }), 0.0026); lead.visible = false; g.add(lead);
  const strap = [-1, 1].map((s) => { const q = new THREE.Group(); q.position.set(-0.16, s * 0.062, 0.027); g.add(q); const m = add(new B(0.4, 0.034, 0.0022), tape, 0.2, 0, 0, 0, 0, 0, q); q.scale.x = 0.001; q.visible = false; m.position.x = 0.12; return q; });
  return { g, led, sw, cap, lead, strap, on: false };
}
/* o: { at: v3 on the surface, face: the yaw we look along, quick: 1 = normal, floor, parent } -> the charge, left in the world with its light going */
async function bombPlant(S, o) {
  const q = 1 / (o.quick || 1), C = bombCharge(), root = o.parent || G.world; C.g.position.copy(o.at); C.g.rotation.y = o.face; root.add(C.g); const stand = bombKneel(S, C.g, { t: 0.6 * q, eye: o.eye || [0, 0.13, 0.6], aim: [0, -0.01, 0], floor: o.floor }); G.world.updateMatrixWorld(); const wp = C.g.getWorldPosition(v3());
  await S.wait(0.5 * q); const R = v3(0.03, -0.42, 0.36), pos = v3().copy(R), rot = v3(-0.7, 0.2, 0.15); handsSet('bench'); if (HANDS.arms[1].tool) HANDS.arms[1].tool.g.visible = false; BN.L = BN.R = null; const bench = bombBench(C.g); stand.follow(bench.ph);
  const put = () => { C.g.position.copy(pos); C.g.rotation.set(rot.x, rot.y, rot.z); }, both = (rate, sh = 0.1) => { for (const s of [-1, 1]) bnHand(s, [pos.x + s * 0.148, pos.y - 0.045, pos.z + 0.012], [0.15 + rot.x * 0.5, s * 0.1, -s * 1.35], FPP.mag, { tip: BN_TIP.palm, rate, shake: sh }); };
  C.cap.visible = false; put(); both(60);
  try {
    /* up out of the bag in both hands, a look, then flat against the steel with a thump */
    await S.tween(0.62 * q, (k) => { const e = smooth(k); pos.set(lerp(R.x, 0, e), lerp(R.y, -0.015, e), lerp(R.z, 0.17, e)); rot.set(-0.7 * (1 - e), 0.2 * (1 - e), 0.15 * (1 - e)); put(); both(40); }, (k) => k);
    await S.tween(0.24 * q, (k) => { pos.set(0, -0.015 * (1 - k), 0.17 * (1 - k * k)); put(); both(60); }, (k) => k); SFX.impact(wp); tone({ dur: 0.09, f: 150, f2: 70, gain: 0.35 }); G.shake += 0.09; await S.wait(0.12 * q);
    /* two straps: the left palm holds it on, the right runs the tape across and smooths it down */
    bnHand(-1, [-0.06, 0.005, 0.03], [1.15, 0.3, 0.25], FPP.flat, { tip: BN_TIP.palm, rate: 10, shake: 0.3 });
    for (const i of [1, 0]) { const st = C.strap[i], y = st.position.y; bnHand(1, [-0.13, y, 0.035], [0.5, 0.35, -0.5], FPP.pinch, { tip: BN_TIP.pinch, rate: 16 }); if (i) bnHand(-1, [-0.06, -0.04, 0.03], [1.0, 0.2, 0.2], FPP.flat, { tip: BN_TIP.palm }); else bnHand(-1, [-0.07, 0.07, 0.03], [1.15, 0.3, 0.3], FPP.flat, { tip: BN_TIP.palm }); await S.wait(0.2 * q);
      st.visible = true; noiseBurst({ dur: 0.4 * q, f: 2600, f2: 4800, type: 'bandpass', q: 1.2, gain: 0.2, wet: 0.1 }); /* tape coming off the roll */ await S.tween(0.42 * q, (k) => { const e = smooth(k); st.scale.x = Math.max(0.001, e); bnHand(1, [-0.13 + 0.31 * e, y, 0.035], [0.5, 0.35 - e * 0.5, -0.5], FPP.pinch, { tip: BN_TIP.pinch, rate: 34 }); }, (k) => k); SFX.impact(wp); }
    bnHand(1, [0.1, -0.05, 0.034], [1.1, -0.2, -0.2], FPP.flat, { tip: BN_TIP.palm, rate: 14 }); await S.wait(0.24 * q); G.shake += 0.03;
    /* the cap: down to the pouch and up again with a silver pencil in the fingers, felt for, pushed home */
    bnHand(1, [0.2, -0.33, 0.3], [0.1, 0.2, -0.5], FPP.pinch, { rate: 11 }); bnHand(-1, [-0.15, -0.045, 0.012], [0.15, -0.1, 1.35], FPP.mag, { tip: BN_TIP.palm }); await S.wait(0.3 * q); C.cap.visible = true; const cz = (z, sh = 0.3) => { C.cap.position.set(0.05, -0.045, z); bnHand(1, [0.05, -0.045, z + 0.03], [0.42, 0.3, -0.4], FPP.pinch, { tip: BN_TIP.pinch, rate: 26, shake: sh }); };
    await S.tween(0.42 * q, (k) => { const e = smooth(k); C.cap.position.set(lerp(0.17, 0.05, e), lerp(-0.3, -0.045, e), lerp(0.26, 0.085, e)); bnHand(1, [C.cap.position.x, C.cap.position.y, C.cap.position.z + 0.03], [0.42, 0.3, -0.4], FPP.pinch, { tip: BN_TIP.pinch, rate: 30, shake: 0.3 }); }, (k) => k);
    await S.tween(0.34 * q, (k) => cz(lerp(0.085, 0.022, k * k), 0.8), (k) => k); tone({ dur: 0.04, f: 1700, type: 'triangle', gain: 0.18 }); C.lead.visible = true; await S.wait(0.12 * q);
    /* armed: the forefinger throws the switch; the light comes on and starts to count */
    bnHand(1, [-0.03, 0.055, 0.072], [-0.25, 0.3, -0.1], FPP.point, { tip: [-0.03, -0.004, -0.125], rate: 13 }); await S.wait(0.34 * q); bnHand(1, [-0.03, 0.024, 0.066], [-0.4, 0.3, -0.1], FPP.point, { tip: [-0.03, -0.004, -0.125], rate: 24 }); await S.tween(0.09, (k) => { C.sw.rotation.x = lerp(1.0, 2.1, k); }); SFX.click(); tone({ t: 0.06, dur: 0.12, f: 2100, type: 'square', gain: 0.12 }); C.led.material.color.set(0xff2010); C.on = true; await S.wait(0.32 * q);
    bnHand(1, [0.22, -0.4, 0.35], [0.1, 0.2, -0.4], FPP.relax, { rate: 8 }); bnHand(-1, [-0.24, -0.4, 0.35], [0.1, -0.2, 0.4], FPP.relax, { rate: 8 }); await S.wait(0.3 * q);
  } finally { bench.back(); stand(); }
  const tok = G.token; let t = 0; G.updaters.push((dt) => { if (G.token !== tok || C.off) return true; t += dt; C.led.visible = t % 0.7 < 0.16; }); return C;
}

/* the firing device: a hand-squeezed generator with its bail, in the right hand like a grip */
let CLACK = null;
function clackerParts() { const g = new THREE.Group(), od = mat('vmclack', { color: 0x4a4f38, rough: 0.6 }), dk = mat('bombtape', { color: 0x1d1e1c, rough: 0.55 }), st = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), add = (geo, m, x, y, z, rx, ry, rz, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx || 0, ry || 0, rz || 0); to.add(q); return q; };
  add(new THREE.BoxGeometry(0.105, 0.03, 0.036), od, -0.008, 0, 0.006); add(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 14), od, -0.06, 0, 0.006); const lev = new THREE.Group(); lev.position.set(0.044, -0.008, -0.013); g.add(lev); add(new THREE.BoxGeometry(0.1, 0.024, 0.009), od, -0.05, 0, -0.012, 0, 0.12, 0, lev);
  const bail = new THREE.Group(); bail.position.set(-0.05, 0.004, -0.004); g.add(bail); add(new THREE.TorusGeometry(0.02, 0.0018, 6, 16, Math.PI), st, 0, 0, -0.008, 0, Math.PI / 2, 0, bail);
  g.add(bombWire([[-0.076, 0, 0.012], [-0.105, 0.0, 0.03], [-0.1, -0.05, 0.07], [-0.02, -0.16, 0.12], [0.1, -0.3, 0.2]], dk, 0.0032)); return { g, lev, bail }; }
function bombClacker(S) {
  if (!CLACK) CLACK = clackerParts(); handsSet('bench'); BN.L = BN.R = null; BN.m = null; BN.sync = null; const a = HANDS.arms[1]; if (a.tool) a.tool.g.visible = false; a.h.g.add(CLACK.g); CLACK.g.position.set(0, -0.037, -0.036); CLACK.g.rotation.set(0, 0, 0); CLACK.g.visible = true; CLACK.lev.rotation.y = 0; CLACK.bail.rotation.y = 0; P.noFire = true; let gone = false;
  const RR = [0.45, 0.3, -1.2], hold = fpMix(FPP.rung, FPP.relax, 0.42); bnHand(1, [0.09, -0.135, -0.37], RR, hold, { view: true, rate: 9 }); bnHand(-1, [-0.16, -0.3, -0.3], [0.4, -0.2, 0.6], FPP.relax, { view: true });
  S.later(0.45, () => { if (gone) return; bnHand(-1, [-0.03, -0.075, -0.37], [0.2, -0.65, 0.55], FPP.pinch, { view: true, rate: 10 }); S.later(0.42, () => { if (gone) return; CLACK.bail.rotation.y = 1.7; SFX.click(); bnHand(-1, [-0.2, -0.24, -0.33], [0.3, -0.2, 0.7], FPP.relax, { view: true, rate: 7 }); }); }); /* the safety bail off, by the left thumb */
  const down = () => { if (gone) return; gone = true; CLACK.g.visible = false; if (HANDS.mode === 'bench') handsSet(null); P.noFire = false; };
  return { down, squeeze() { bnHand(1, [0.09, -0.135 - 0.008, -0.365], [0.5, 0.35, -1.2], FPP.rung, { view: true, rate: 40, shake: 0.5 }); CLACK.lev.rotation.y = -0.13; tone({ dur: 0.035, f: 1500, f2: 700, type: 'square', gain: 0.22, wet: 0.05 }); noiseBurst({ dur: 0.05, f: 2600, type: 'bandpass', q: 2, gain: 0.25 }); S.later(0.13, () => { if (gone) return; CLACK.lev.rotation.y = 0; bnHand(1, [0.09, -0.135, -0.37], RR, hold, { view: true, rate: 14, shake: 0.6 }); S.later(0.9, () => { if (gone) return; bnHand(1, [0.16, -0.5, -0.25], [0, 0.3, -0.9], FPP.relax, { view: true, rate: 7 }); S.later(0.35, down); }); }); } };
}
/* the hands and what they will hold, there for the one frame drawn behind the loading screen: in the hands' view and out in the world */
function warmHands(id) {
  const out = [], both = (mk) => { for (const [par, y, z] of [[vmScene, 0, -0.6], [G.world, -80, 0]]) { const q = new THREE.Group(); q.userData.noGuard = true; q.userData.warm = 1; q.position.set(par === vmScene ? 0 : P.pos.x, y, par === vmScene ? z : P.pos.z); q.add(mk().g); q.traverse((o) => { o.frustumCulled = false; }); par.add(q); out.push(q); } };
  try { handsLook(); if (!NADE) { NADE = nadeParts(); NADE.g.visible = NADE.ring.visible = false; } if (NADE.g.parent !== HANDS.arms[1].h.g) HANDS.arms[1].h.g.add(NADE.g);
    if (id === 'm9') { both(bombDevice); BOMBRED(); } else if (_bombRed) { _bombRed.remove(); _bombRed = null; } if (id === 'm9' || id === 'm9b' || id === 'm9h' || id === 'm10b') { both(bombCharge); if (!CLACK) { CLACK = clackerParts(); CLACK.g.visible = false; HANDS.arms[1].h.g.add(CLACK.g); } } } catch (e) { console.warn('warmHands', e); }
  return out;
}
