/* ---------------- viewmodel ---------------- */
const VM = { root: new THREE.Group(), g: null, id: null, muzzle: null, mag: null, sy: 0.09, sz: -0.05, sx: 0 };
vmScene.add(VM.root);
function limb(parent, a, b, t, m) {
  const d = v3().subVectors(b, a); const L = d.length(); const me = new THREE.Mesh(boxGeo(t, t, L), m);
  me.position.copy(a).add(b).multiplyScalar(0.5); me.lookAt(b.clone().add(parent.position)); me.castShadow = false;
  me.quaternion.setFromUnitVectors(v3(0, 0, 1), d.normalize()); parent.add(me); return me;
}
/* the muzzle flash on the gun in our hands: a star-shaped bloom facing us, and flame tongues out to the sides along the bore */
let VMFLASH_M = null;
function vmFlashMesh() {
  if (!VMFLASH_M) { const t = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rand(-0.2, 0.2), L = w * rand(0.32, 0.48); c.save(); c.translate(cx, cy); c.rotate(a); const gr = c.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.4, 'rgba(255,190,80,.9)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, -w * 0.05); c.lineTo(L, 0); c.lineTo(0, w * 0.05); c.fill(); c.restore(); }
      const rg = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.22); rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(0.5, 'rgba(255,200,100,.8)'); rg.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h); });
    VMFLASH_M = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }); }
  const grp = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), VMFLASH_M); grp.add(face);
  for (const ry of [0, Math.PI / 2]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.5), VMFLASH_M); s.rotation.set(Math.PI / 2, 0, ry); s.position.z = -0.18; grp.add(s); } // flame tongues along the bore
  grp.visible = false; grp.renderOrder = 10; return grp;
}
/* how a hand takes hold: off (from the point held), the way the fingers run and the palm faces (for the right hand; the left is its mirror), the pose */
const VMHOLD = {
  grip: { off: [0.031, -0.004, 0.024], f: [-0.16, -0.12, -1], n: [-1, 0.05, -0.12], p: 'pistol' },
  guard: { off: [0.026, -0.03, 0.012], f: [-0.5, 0.42, -0.8], n: [-0.62, 0.8, 0.1], p: 'under' },
  tube: { off: [0.045, -0.05, 0.012], f: [-0.5, 0.35, -0.8], n: [-0.6, 0.8, 0.1], p: 'under' },
  cup: { off: [0.03, -0.012, 0.004], f: [-0.32, -0.1, -1], n: [-1, 0.12, -0.2], p: 'cup' },
  spade: { off: [0.012, 0.0, 0.03], f: [-0.25, 0.1, -1], n: [-0.9, -0.1, -0.5], p: 'rung' },
  bino: { off: [0.032, 0.028, -0.02], f: [-0.3, 0.8, -0.62], n: [-1, -0.25, 0.1], p: 'binoc' },
  mag: { off: [0.034, 0.012, 0.024], f: [-0.2, -0.05, -1], n: [-1, 0.2, -0.15], p: 'mag' },
  magp: { off: [0.012, 0.0, 0.02], f: [-0.45, 0.2, -0.9], n: [-0.4, 0.9, 0.1], p: 'pinch' },
  slap: { off: [0.004, -0.032, 0.012], f: [-0.4, 0.1, -1], n: [-0.1, 1, 0.05], p: 'flat' },
  over: { off: [-0.026, -0.085, 0.004], f: [-0.12, 0.97, -0.2], n: [1, 0.1, 0], p: 'mag' }, /* up from under the receiver to a handle on the far side */
  rack: { off: [0.036, 0.03, 0.012], f: [-0.95, -0.1, -0.3], n: [-0.1, -1, 0.05], p: 'mag' }, /* across the top of a pistol's slide */
  palm: { off: [0.022, -0.01, 0.012], f: [0.0, 0.42, -0.9], n: [-1, 0.05, 0], p: 'flat' }, /* the heel of the hand on the bolt catch */
  bolt: { off: [0.012, 0.03, 0.05], f: [-0.25, -0.3, -1], n: [-0.45, -1, 0.2], p: 'pinch' },
};
FPP.cup = [[0.72, 0.8, 0.42, 0.03], [0.82, 0.86, 0.45, 0], [0.88, 0.88, 0.46, 0], [0.94, 0.88, 0.46, -0.03], [0.5, 0.2, 0.45, 0.1, 0.08]];
FPP.binoc = [[0.62, 0.62, 0.32, 0.04], [0.68, 0.66, 0.34, 0], [0.72, 0.68, 0.34, -0.03], [0.76, 0.68, 0.34, -0.07], [0.75, 0.75, 0.5, 0.15, 0.1]];
for (const k in VMHOLD) { const h = VMHOLD[k]; h.q = [-1, 1].map((s) => fpTurn([h.f[0] * s, h.f[1], h.f[2]], [h.n[0] * s, h.n[1], h.n[2]])); h.o = [-1, 1].map((s) => v3(h.off[0] * s, h.off[1], h.off[2])); }
const VMHANDS = {}, _vq = new THREE.Quaternion(), _vo = v3(), _vp = v3();
/* the two hands on the gun just built (one pair for each kind of soldier, moved from gun to gun) */
function vmHands(g, w, id, rh, lh) {
  VM.L = VM.R = null; VM.lh0 = null; if (w.vm === 'aa' || w.vm === 'none') return; const k = fpLook(), H = VMHANDS[k] || (VMHANDS[k] = { l: fpHand(-1, k, g), r: fpHand(1, k, g) }); g.add(H.l.g, H.l.sleeve, H.r.g, H.r.sleeve);
  const v = w.vm; VM.rk = v === 'binoc' ? 'bino' : v === 'pintle' ? 'spade' : 'grip'; VM.lk = v === 'binoc' ? 'bino' : v === 'pintle' ? 'spade' : v === 'pistol' ? 'cup' : v === 'sam' ? 'tube' : v === 'rpg' || v === 'atgm' ? 'grip' : 'guard';
  VM.R = H.r; VM.L = H.l; VM.rh0 = rh.clone(); VM.lh0 = lh.clone(); VM.rs = v3(0.2, -0.32, 0.55); VM.ls = v3(-0.26, -0.36, 0.3); VM.magHome = VM.mag ? VM.mag.position.clone() : null; VM.magRot = VM.mag ? VM.mag.rotation.x : 0; VM.la = VM.lb = VM.lk; VM.lt = 0; VM.fing = 0; vmHandPut(VM.L, VM.lh0, VM.lk, VM.lk, 0, VM.ls); vmHandPut(VM.R, VM.rh0, VM.rk, VM.rk, 0, VM.rs);
}
/* a hand at a point, between two ways of holding (t); ex: fingers eased open (+) */
function vmHandPut(H, at, a, b, t, sh, pose) { const A = VMHOLD[a], B = VMHOLD[b], i = H.s > 0 ? 1 : 0; _vq.copy(A.q[i]).slerp(B.q[i], t); _vo.copy(A.o[i]).lerp(B.o[i], t).add(at); H.pose(pose || (t <= 0 || a === b ? FPP[A.p] : t >= 1 ? FPP[B.p] : fpMix(FPP[A.p], FPP[B.p], t))); H.place(_vo, _vq, sh); }
/* the right hand each frame: the forefinger squeezes, lies along the frame when not shooting, and the hand goes to the bolt after a shot */
const FPTR = { on: [0.34, 0.95, 0.62, 0.02], off: [0.02, 0.12, 0.06, 0.03] };
function vmRight(dt, pull, safe) {
  const w = curW(); VM.fing = damp(VM.fing, pull ? 1 : 0, 34, dt); VM.safe = damp(VM.safe || 0, safe ? 1 : 0, 9, dt); let pose = FPP[VMHOLD[VM.rk].p]; if (VM.rk === 'grip') { const m = pose[0].map((q, i) => lerp(lerp(q, FPTR.on[i], VM.fing), FPTR.off[i], VM.safe)); pose = [m, ...pose.slice(1)]; }
  if (VM.bolt && P.boltT > 0) { const k = 1 - P.boltT / (w.bolt || 1), t = smooth(clamp(k / 0.2, 0, 1)) * (1 - smooth(clamp((k - 0.8) / 0.2, 0, 1))); VM.bolt.updateMatrix(); _vp.set(0.055, -0.021, 0).applyMatrix4(VM.bolt.matrix).lerp(VM.rh0, 1 - t); vmHandPut(VM.R, _vp, VM.rk, 'bolt', t, VM.rs, fpMix(pose, FPP.pinch, t)); }
  else vmHandPut(VM.R, VM.rh0, VM.rk, VM.rk, 0, VM.rs, pose);
}
function buildViewmodel() {
  if (VM.g) VM.root.remove(VM.g);
  const id = curId(); VM.id = id; const w = WD[id]; if (!w) return;
  const g = new THREE.Group(); VM.g = g; VM.root.add(g);
  const gm = mat('vmgun', { color: 0x3b3e44, rough: 0.5, metal: 0.25 }), gm2 = mat('vmgun2', { color: 0x4a4c44, rough: 0.75, metal: 0.1 });
  const style = G.allyStyle === 'usmc' ? 'usmc' : 'rok';
  const add = (w_, h, d, m, x, y, z, rx = 0) => { const me = new THREE.Mesh(boxGeo(w_, h, d), m); me.position.set(x, y, z); me.rotation.x = rx; g.add(me); return me; };
  VM.muzzle = new THREE.Object3D(); g.add(VM.muzzle); VM.flash = vmFlashMesh(); VM.muzzle.add(VM.flash); VM.flashT = 0; VM.mag = null; VM.extra = null; VM.sx = 0; VM.bolt = null; VM.L = null; VM.R = null; VM.dot = null; VM.dotK = 1; VM.charge = null; VM.slide = null; VM.eye = 0.24; VM.trig = null; VM.recip = null; VM.travel = 0; VM.cycT = 9; VM.cycDur = 0.07; VM.holdOpen = false; VM.rackP = null; VM.rackDz = 0.07; VM.port = null; VM.ejK = null; VM.ejV = null;
  let rh = v3(0, -0.07, 0.07), lh = v3(0, -0.04, -0.24);
  const trig = (w_, h, d, m, x, y, z, rx) => { const t = add(w_, h, d, m, x, y, z, rx); t.userData.nomerge = true; VM.trig = t; VM.trigR = rx; return t; }; /* the trigger stays its own part: it moves under the finger */
  const rail = mat('vmk34rail', { color: 0x1d1f22, rough: 0.42, metal: 0.55 }), poly = mat('vmk34poly', { color: 0x26272a, rough: 0.82 }), port = mat('vmk34port', { color: 0x0c0c0d, rough: 0.9 });
  const opt = mat('vmdotbody', { color: 0x1a1b1d, rough: 0.5, metal: 0.35 });
  const cyl = (r, l, m, x, y, z, ax = 'z', seg = 14, r2 = r) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, l, seg), m); if (ax === 'z') c.rotation.x = Math.PI / 2; else if (ax === 'x') c.rotation.z = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; };
  const tube = (r, l, m, x, y, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 20, 1, true), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; };
  const railRun = (z0, z1, x, y, side) => { /* a Picatinny run: the base and its cross teeth (side: the run lies along a side face) */
    const L = z1 - z0, zc = (z0 + z1) / 2; if (side) { add(0.008, 0.022, L, rail, x, y, zc); for (let z = z0 + 0.005; z < z1 - 0.002; z += 0.0105) add(0.006, 0.024, 0.0052, rail, x + Math.sign(x) * 0.006, y, z); }
    else { add(0.022, 0.008, L, rail, x, y, zc); for (let z = z0 + 0.005; z < z1 - 0.002; z += 0.0105) add(0.024, 0.006, 0.0052, rail, x, y + Math.sign(y || 1) * 0.006, z); } };
  const pad = mat('vmk34pad', { color: 0x161616, rough: 0.95 }), inner = mat('vmdotin', { color: 0x070708, rough: 1, side: THREE.BackSide });
  const addR = (w_, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const me = new THREE.Mesh(boxGeo(w_, h, d), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  const rim = (ri, ro, m, x, y, z) => { const r = new THREE.Mesh(new THREE.RingGeometry(ri, ro, 20), m); r.position.set(x, y, z); g.add(r); return r; };
  const glass = (r, col, op, x, y, z) => { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); l.position.set(x, y, z); g.add(l); return l; };
  if (w.vm === 'rifle' && id === 'ak') {
    /* 58식 (the North Korean Type 58, an AK-47 of the milled pattern): milled receiver with the lightening cut over the magazine, the
       ribbed receiver cover and its spring-guide button, the big selector lever on the right, the charging handle on the carrier
       (VM.charge), the rear sight block and its tangent leaf with the U notch, the gas tube under the upper wood, the 45-degree gas
       block, the lower handguard with its finger grooves and retaining band, the front sight block with the open ears and post,
       cleaning rod, muzzle nut, the pistol grip, the straight wooden stock and its steel buttplate; the slab-sided steel magazine */
    const wood = mat('vmakwood', { map: 'wood', color: 0x8a4a26, rough: 0.55 }), blk = mat('vmakblk', { color: 0x26272a, rough: 0.45, metal: 0.35 }), wd2 = mat('vmakwood2', { color: 0x4a2410, rough: 0.7 });
    const AK = 0.082;
    add(0.058, 0.07, 0.3, blk, 0, 0, 0.0); for (const sx of [-1, 1]) add(0.002, 0.02, 0.075, port, sx * 0.0295, -0.012, -0.055); /* the milled body, its cuts */
    add(0.054, 0.02, 0.27, blk, 0, 0.044, 0.025); cyl(0.027, 0.27, blk, 0, 0.044, 0.025, 'z', 14); for (const z of [0.06, 0.085, 0.11]) add(0.05, 0.004, 0.008, blk, 0, 0.07, z); add(0.012, 0.01, 0.012, blk, 0, 0.05, 0.163); /* the cover, rounded, sits well under the sight line */ /* cover, ribs, button */
    add(0.002, 0.008, 0.12, port, 0.0295, 0.03, -0.02); const ch = new THREE.Group(); ch.position.set(0.03, 0.03, -0.07); g.add(ch);
    { const st = new THREE.Mesh(boxGeo(0.028, 0.009, 0.012), blk); st.position.x = 0.012; ch.add(st); const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.016, 10), blk); kb.rotation.z = Math.PI / 2; kb.position.x = 0.026; ch.add(kb); } VM.charge = ch;
    add(0.003, 0.018, 0.12, blk, 0.031, 0.012, 0.03); add(0.006, 0.012, 0.014, blk, 0.034, 0.006, -0.035); /* selector lever, its tab */
    add(0.044, 0.032, 0.05, blk, 0, 0.046, -0.135); add(0.034, 0.012, 0.035, blk, 0, 0.066, -0.13); /* rear sight block */
    add(0.03, 0.004, 0.065, blk, 0, AK - 0.012, -0.135); add(0.012, 0.008, 0.012, blk, 0.016, AK - 0.012, -0.15); for (const sx of [-1, 1]) add(0.01, 0.008, 0.004, blk, sx * 0.009, AK - 0.004, -0.105); /* the leaf, its slider, the notch */
    cyl(0.012, 0.3, blk, 0, 0.046, -0.31); add(0.046, 0.03, 0.2, wood, 0, 0.048, -0.27); add(0.05, 0.034, 0.012, blk, 0, 0.048, -0.376); for (const z of [-0.395, -0.41, -0.425]) cyl(0.004, 0.026, port, 0, 0.046, z, 'x', 8); /* gas tube, upper wood, vents */
    add(0.066, 0.056, 0.22, wood, 0, -0.008, -0.29); for (const y of [-0.012, 0.004]) for (const sx of [-1, 1]) add(0.002, 0.005, 0.16, wd2, sx * 0.0335, y, -0.29); add(0.07, 0.064, 0.014, blk, 0, 0.0, -0.406); add(0.07, 0.07, 0.014, blk, 0, 0.012, -0.178);
    addR(0.028, 0.06, 0.03, blk, 0, 0.022, -0.465, -0.6); cyl(0.0105, 0.33, blk, 0, 0.0, -0.55); cyl(0.003, 0.42, rail, 0, -0.017, -0.46, 'z', 6);
    add(0.026, 0.052, 0.034, blk, 0, 0.026, -0.66); add(0.012, 0.018, 0.02, blk, 0, 0.06, -0.66); add(0.004, 0.016, 0.004, blk, 0, AK - 0.008, -0.66); for (const sx of [-1, 1]) add(0.004, 0.034, 0.012, blk, sx * 0.011, AK - 0.015, -0.66); add(0.012, 0.014, 0.03, blk, 0, -0.014, -0.645); /* front sight, lug */
    cyl(0.0125, 0.03, blk, 0, 0.0, -0.72, 'z', 12); rim(0.004, 0.0125, port, 0, 0.0, -0.7352);
    add(0.012, 0.005, 0.08, blk, 0, -0.06, 0.045); add(0.012, 0.03, 0.005, blk, 0, -0.045, 0.006); trig(0.005, 0.024, 0.006, blk, 0, -0.045, 0.04, 0.3); /* guard, trigger */
    add(0.04, 0.115, 0.045, mat('vmakgrip', { color: 0x5a2e18, rough: 0.5 }), 0, -0.09, 0.1, -0.35);
    add(0.048, 0.075, 0.28, wood, 0, -0.03, 0.29, 0.12); add(0.048, 0.06, 0.08, wood, 0, -0.07, 0.4, 0.12); add(0.052, 0.13, 0.016, blk, 0, -0.06, 0.442, 0.12); cyl(0.004, 0.06, blk, 0, -0.1, 0.36, 'x', 8);
    const mg = new THREE.Group(); mg.position.set(0, -0.035, -0.075); g.add(mg); const magM = mat('vmakmag', { color: 0x3a2e24, rough: 0.6, metal: 0.2 });
    { let y = 0, z = 0; for (let i = 0; i < 4; i++) { const th = 0.06 + i * 0.17; y -= Math.cos(th) * 0.03; z -= Math.sin(th) * 0.03; /* the curve runs forward, toward the muzzle */
        addR(0.045, 0.068, 0.075, magM, 0, y, z, th, 0, 0, mg); for (const sx of [-1, 1]) addR(0.004, 0.05, 0.014, magM, sx * 0.023, y, z, th, 0, 0, mg); y -= Math.cos(th) * 0.03; z -= Math.sin(th) * 0.03; }
      const th = 0.06 + 3 * 0.17; addR(0.05, 0.012, 0.082, magM, 0, y - Math.cos(th) * 0.006, z - Math.sin(th) * 0.006, th, 0, 0, mg); } mergeLocal(mg);
    VM.recip = ch; VM.travel = 0.08; VM.rackP = v3(0.056, 0.04, -0.07); VM.rackDz = 0.08; VM.port = v3(0.031, 0.03, -0.02); VM.ejK = 'r762'; VM.ejV = [1.8, 0.8, -0.6]; /* no hold-open on an AK; it throws its brass forward and right */
    VM.mag = mg; VM.sy = AK; VM.sz = -0.105; VM.eye = 0.36; VM.muzzle.position.set(0, 0.0, -0.75); lh = v3(0, -0.05, -0.3);
    mergeLocal(g);
  } else if (w.vm === 'rifle' && (id === 'usrifle' || id === 'usrifleSD')) {
    /* M-27 (the Marines' HK416 lineage): piston upper with the forward assist and the rear T-handle (VM.charge), the HK quad rail
       running to the gas block with rail covers in coyote, the folded flip-up sights, ambidextrous selector, the HK grip, the E-stock
       with its two battery tubes, a short barrel and the four-prong flash hider. On top, a 4x prismatic combat sight of the RCO kind:
       objective bell, the prism housing with its fibre-optic strip on top, the elevation and windage caps, the rubber eyepiece, a
       twin-lever mount; inside, the red chevron with its drop posts on the objective (the eye looks straight down the bore of the body) */
    const fde = mat('vmm27fde', { color: 0x7a6a4e, rough: 0.8 }), fib = mat('vmrcofib', { color: 0x2f5a22, rough: 0.4, emissive: 0x3fae22, ei: 0.5 });
    add(0.064, 0.052, 0.36, gm, 0, 0.026, -0.02); railRun(-0.2, 0.15, 0, 0.056);
    add(0.003, 0.022, 0.075, port, 0.0325, 0.022, 0.005); add(0.002, 0.026, 0.08, rail, 0.0345, 0.008, 0.005); add(0.012, 0.03, 0.022, gm, 0.031, 0.03, 0.055);
    cyl(0.01, 0.036, gm, 0.036, 0.034, 0.1, 'z', 10); cyl(0.011, 0.006, rail, 0.036, 0.034, 0.12, 'z', 10); /* forward assist */
    const ch = new THREE.Group(); ch.position.set(0, 0.04, 0.17); g.add(ch);
    { addR(0.056, 0.01, 0.016, rail, 0, 0, 0, 0, 0, 0, ch); addR(0.014, 0.008, 0.03, rail, 0, 0, -0.015, 0, 0, 0, ch); addR(0.01, 0.009, 0.012, rail, -0.028, 0.002, 0.002, 0, 0, 0, ch); } VM.charge = ch;
    add(0.024, 0.016, 0.03, rail, 0, 0.066, 0.13); /* rear sight, folded */
    add(0.06, 0.055, 0.26, gm, 0, -0.025, -0.02); add(0.07, 0.045, 0.1, gm, 0, -0.07, -0.04); add(0.074, 0.012, 0.1, gm, 0, -0.088, -0.04);
    for (const z of [-0.13, 0.08]) cyl(0.005, 0.066, rail, 0, -0.02, z, 'x', 8);
    for (const sx of [-1, 1]) { add(0.004, 0.008, 0.03, rail, sx * 0.032, -0.015, 0.075); cyl(0.007, 0.006, rail, sx * 0.032, -0.015, 0.062, 'x', 10); }
    add(0.004, 0.018, 0.012, rail, -0.032, -0.03, 0.0); add(0.004, 0.014, 0.016, rail, 0.033, -0.04, 0.0);
    add(0.012, 0.005, 0.075, gm, 0, -0.08, 0.04); add(0.01, 0.03, 0.006, gm, 0, -0.066, 0.004); trig(0.005, 0.026, 0.007, rail, 0, -0.06, 0.035, 0.25);
    add(0.034, 0.11, 0.046, poly, 0, -0.1, 0.1, -0.28); add(0.036, 0.016, 0.052, poly, 0, -0.156, 0.118, -0.28); add(0.036, 0.03, 0.03, poly, 0, -0.058, 0.124, -0.28);
    cyl(0.0155, 0.22, gm, 0, 0.012, 0.25); cyl(0.02, 0.012, gm, 0, 0.012, 0.15);
    add(0.05, 0.07, 0.19, fde, 0, -0.004, 0.365); for (const sx of [-1, 1]) cyl(0.013, 0.15, fde, sx * 0.025, 0.014, 0.37, 'z', 10); add(0.046, 0.05, 0.08, fde, 0, -0.055, 0.41);
    add(0.054, 0.14, 0.022, pad, 0, -0.028, 0.47); add(0.014, 0.008, 0.05, rail, 0, -0.042, 0.3);
    add(0.062, 0.06, 0.32, gm, 0, 0.022, -0.36); railRun(-0.52, -0.2, 0, 0.056); railRun(-0.51, -0.21, 0, -0.012); railRun(-0.51, -0.21, 0.035, 0.022, true); railRun(-0.51, -0.21, -0.035, 0.022, true);
    for (const sx of [-1, 1]) { add(0.006, 0.03, 0.14, fde, sx * 0.043, 0.022, -0.29); for (let z = -0.355; z < -0.225; z += 0.016) add(0.008, 0.032, 0.004, fde, sx * 0.044, 0.022, z); }
    add(0.03, 0.006, 0.12, fde, 0, -0.021, -0.3); add(0.068, 0.068, 0.014, gm, 0, 0.022, -0.2); add(0.022, 0.016, 0.03, rail, 0, 0.068, -0.5);
    cyl(0.0105, 0.11, gm, 0, 0.012, -0.575); cyl(0.0125, 0.055, gm, 0, 0.012, -0.655, 'z', 12);
    if (w.sup) { cyl(0.023, 0.19, mat('vmk34can', { color: 0x232426, rough: 0.7, metal: 0.2 }), 0, 0.012, -0.735, 'z', 16); cyl(0.019, 0.012, rail, 0, 0.012, -0.835, 'z', 16); }
    for (let k = 0; k < 4; k++) { const an = k / 4 * TAU + Math.PI / 4; addR(0.004, 0.004, 0.034, port, Math.cos(an) * 0.0115, 0.012 + Math.sin(an) * 0.0115, -0.664, 0, 0, an); }
    VM.mag = add(0.05, 0.17, 0.08, gm, 0, -0.13, -0.045, 0.18); VM.mag.userData.nomerge = true;
    /* the sight: a holographic sight of the EOTech kind on the rail: the battery body under a hooded rectangular window, two glass
       panes, the buttons on the back, the cross-bolt clamp and its lever on the left; the reticle is the big ring with the dot,
       floating on the front pane (the eye looks straight through the window) */
    const A = 0.1, zf = -0.082, zr = -0.03;
    add(0.034, 0.024, 0.072, opt, 0, 0.076, -0.06); add(0.03, 0.006, 0.09, opt, 0, 0.066, -0.05); /* body (flush with the back of the shell), clamp base */
    { /* the housing is one rounded shell with a rounded window through it (extruded along the bore), a lighter lip inside the window */
      const rr = (sh, x0, y0, x1, y1, r, hole) => { const p = hole ? new THREE.Path() : sh; p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1); p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); if (hole) sh.holes.push(p); };
      const shell = (ox, oy0, oy1, orr, ix, iy0, iy1, ir, depth, m, z0) => { const sh = new THREE.Shape(); rr(sh, -ox, oy0, ox, oy1, orr); rr(sh, -ix, iy0, ix, iy1, ir, true);
        const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 5 }), m); me.position.z = z0; g.add(me); };
      shell(0.02, 0.064, A + 0.017, 0.007, 0.0135, A - 0.011, A + 0.0115, 0.0045, 0.064, opt, zf - 0.006);
      shell(0.0135, A - 0.011, A + 0.0115, 0.0045, 0.0122, A - 0.0098, A + 0.0103, 0.0036, 0.06, mat('vmholo_lip', { color: 0x4a504a, rough: 0.6, metal: 0.2 }), zf - 0.004); }
    { const z = -0.0228, bm = mat('vmholo_btn', { color: 0x2e3032, rough: 0.55, metal: 0.3 }); cyl(0.0048, 0.003, bm, 0, 0.0795, z, 'z', 14); for (const sx of [-1, 1]) add(0.008, 0.005, 0.003, bm, sx * 0.0105, 0.0725, z); for (const [x, y] of [[-0.0125, 0.083], [0.0125, 0.083], [-0.0125, 0.067], [0.0125, 0.067]]) cyl(0.0025, 0.003, rail, x, y, z, 'z', 8); } /* NV, down/up, the four screws */
    cyl(0.005, 0.044, rail, 0, 0.066, -0.03, 'x', 8); add(0.004, 0.012, 0.022, rail, -0.022, 0.066, -0.03); /* cross-bolt, its lever */
    { const pane = (z, col, op) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.023), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); q.position.set(0, A, z); g.add(q); };
      pane(zf, 0x9a8a5a, 0.12); pane(zr, 0x88aacc, 0.05); }
    const ret = new THREE.Group(); ret.position.set(0, A, zf + 0.0008); g.add(ret); const hm = basicMat('reddot', 0xff2a1a);
    ret.add(new THREE.Mesh(new THREE.RingGeometry(0.0026, 0.0029, 40), hm)); ret.add(new THREE.Mesh(new THREE.CircleGeometry(0.00028, 10), hm));
    for (const [x, y] of [[0, 0.0029], [0, -0.0029], [0.0029, 0], [-0.0029, 0]]) { const t = new THREE.Mesh(boxGeo(x ? 0.0005 : 0.00028, x ? 0.00028 : 0.0005, 0.0001), hm); t.position.set(x * 1.05, y * 1.05, 0); ret.add(t); } /* the ring's tick marks */
    VM.dotK = 1.6; ret.scale.setScalar((0.25 + 1.25 * (SET.rdot ?? 0.3)) * VM.dotK); VM.dot = ret;
    VM.holdOpen = true; VM.rackP = v3(-0.042, -0.025, 0.0); VM.rackDz = 0; VM.port = v3(0.035, 0.022, 0.005); VM.ejK = 'r556'; VM.ejV = [1.6, 1.0, 0.25]; /* the HK's handle does not reciprocate; empty, the palm hits the bolt catch */
    VM.sy = A; VM.sz = zr; VM.eye = 0.17; VM.muzzle.position.set(0, 0.012, -0.69); if (w.sup) VM.muzzle.position.z = -0.85; /* the eye a little closer: the window reads wide */
    mergeLocal(g);
  } else if (w.vm === 'rifle') {
    /* K-34 (K2C1 lineage): flat-top upper with a full-length Picatinny rail, lower with the flared magazine well, quad-rail handguard
       with ladder covers, the K2's charging handle on the right riding with the bolt carrier, ejection port and dust cover, selector,
       bolt catch, trigger guard, angled grip, buffer tube and a six-position stock, the protected front post on the gas block, and
       the K2's slotted compensator (or the SD's can). On the rail, a tube dot sight of the Aimpoint kind: 30 mm tube, objective
       bell, the turret block with its elevation and windage caps, the brightness knob and battery on the left, a QD mount and
       ring, flip caps open (front up, rear to the side); the dot sits on the objective lens and the eye looks straight down the tube */
    // upper receiver: the body, the forward assist-less right side with the ejection port and dust cover, the brass deflector
    add(0.062, 0.05, 0.36, gm, 0, 0.025, -0.02); railRun(-0.2, 0.16, 0, 0.054);
    add(0.003, 0.022, 0.075, port, 0.0315, 0.022, 0.005); add(0.002, 0.026, 0.08, rail, 0.034, 0.008, 0.005); add(0.012, 0.03, 0.022, gm, 0.03, 0.03, 0.055);
    // the charging handle: on the bolt carrier, out through a slot on the right (a group: it will ride the carrier when the gun fires)
    add(0.002, 0.008, 0.11, port, 0.0315, 0.036, -0.105); const ch = new THREE.Group(); ch.position.set(0.032, 0.036, -0.13); g.add(ch);
    { const st = new THREE.Mesh(boxGeo(0.024, 0.01, 0.012), rail); st.position.x = 0.012; ch.add(st); const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 10), rail); kb.rotation.z = Math.PI / 2; kb.position.x = 0.026; ch.add(kb); } VM.charge = ch;
    // lower receiver: body, flared magazine well, takedown pins, the selector and bolt catch (left), magazine release (right)
    add(0.06, 0.055, 0.26, gm, 0, -0.025, -0.02); add(0.07, 0.045, 0.1, gm, 0, -0.07, -0.04); add(0.074, 0.012, 0.1, gm, 0, -0.088, -0.04);
    for (const z of [-0.13, 0.08]) cyl(0.005, 0.066, rail, 0, -0.02, z, 'x', 8);
    add(0.004, 0.008, 0.032, rail, -0.032, -0.015, 0.075); cyl(0.008, 0.006, rail, -0.032, -0.015, 0.06, 'x', 10); add(0.004, 0.018, 0.012, rail, -0.032, -0.03, -0.0);
    cyl(0.006, 0.006, rail, 0.033, -0.035, -0.0, 'x', 10);
    // trigger, guard and the grip (finger grooves, backstrap)
    add(0.012, 0.005, 0.075, gm, 0, -0.08, 0.04); add(0.01, 0.03, 0.006, gm, 0, -0.066, 0.004); trig(0.005, 0.026, 0.007, rail, 0, -0.06, 0.035, 0.25);
    add(0.034, 0.11, 0.044, poly, 0, -0.1, 0.1, -0.3); add(0.036, 0.1, 0.012, poly, 0, -0.098, 0.125, -0.3); add(0.036, 0.014, 0.05, poly, 0, -0.155, 0.12, -0.3);
    for (let i = 0; i < 3; i++) add(0.035, 0.006, 0.01, poly, 0, -0.065 - i * 0.027, 0.08 + i * 0.008, -0.3);
    // buffer tube and the six-position stock (cheek rest, release lever, sling loop, rubber butt pad)
    cyl(0.0155, 0.22, gm, 0, 0.012, 0.25, 'z', 14); cyl(0.02, 0.012, gm, 0, 0.012, 0.15, 'z', 14);
    add(0.046, 0.07, 0.17, poly, 0, -0.006, 0.36); add(0.042, 0.022, 0.15, poly, 0, 0.036, 0.36); add(0.03, 0.05, 0.07, poly, 0, -0.06, 0.4); add(0.012, 0.01, 0.05, rail, 0, -0.044, 0.3);
    add(0.05, 0.135, 0.022, pad, 0, -0.025, 0.455); cyl(0.004, 0.03, rail, 0.0, -0.08, 0.43, 'x', 8);
    // quad-rail handguard: the core, the four rails, ladder covers left and right, the delta ring at the receiver
    add(0.058, 0.056, 0.26, gm, 0, 0.02, -0.33); railRun(-0.46, -0.2, 0, 0.054); railRun(-0.45, -0.21, 0, -0.012); railRun(-0.45, -0.21, 0.033, 0.02, true); railRun(-0.45, -0.21, -0.033, 0.02, true);
    for (const sx of [-1, 1]) { add(0.006, 0.03, 0.17, poly, sx * 0.041, 0.02, -0.33); for (let z = -0.405; z < -0.25; z += 0.016) add(0.008, 0.032, 0.004, poly, sx * 0.042, 0.02, z); }
    add(0.068, 0.07, 0.02, gm, 0, 0.02, -0.2); add(0.064, 0.062, 0.012, gm, 0, 0.02, -0.462);
    // gas block with the protected front post, bayonet lug, barrel, compensator (or the SD can)
    add(0.028, 0.03, 0.034, gm, 0, 0.012, -0.485); add(0.012, 0.022, 0.03, gm, 0, 0.036, -0.485); for (const sx of [-1, 1]) add(0.004, 0.026, 0.012, gm, sx * 0.012, 0.054, -0.485); add(0.003, 0.024, 0.004, gm, 0, 0.054, -0.485);
    add(0.012, 0.014, 0.03, gm, 0, -0.012, -0.5);
    const bl = w.sup ? 0.09 : 0.15; cyl(0.0105, bl, gm, 0, 0.008, -0.5 - bl / 2, 'z', 12);
    if (w.sup) { cyl(0.024, 0.2, mat('vmk34can', { color: 0x232426, rough: 0.7, metal: 0.2 }), 0, 0.008, -0.69, 'z', 16); cyl(0.02, 0.012, rail, 0, 0.008, -0.795, 'z', 16); }
    else { cyl(0.0135, 0.058, gm, 0, 0.008, -0.677, 'z', 12); for (let i = 0; i < 3; i++) { add(0.006, 0.004, 0.009, port, 0.006, 0.021, -0.664 - i * 0.013); add(0.004, 0.009, 0.009, port, 0.0135, 0.012, -0.664 - i * 0.013); } }
    VM.mag = add(0.05, 0.17, 0.08, gm, 0, -0.13, -0.045, 0.18); VM.mag.userData.nomerge = true;
    // the dot sight: QD mount and ring on the rail, the tube, its bell and eyepiece, the turret block and caps, the knob, flip caps
    const A = 0.106, zr = 0.012, zf = -0.118, zc = (zr + zf) / 2;
    add(0.032, 0.02, 0.064, opt, 0, 0.073, -0.05); add(0.007, 0.024, 0.034, opt, -0.02, 0.07, -0.05); add(0.004, 0.012, 0.03, opt, -0.025, 0.062, -0.036, -0.2); /* base, clamp, throw lever */
    add(0.016, 0.012, 0.024, opt, 0, 0.083, -0.05); tube(0.0235, 0.026, opt, 0, A, -0.05);
    tube(0.0185, zr - zf, opt, 0, A, zc); tube(0.0215, 0.034, opt, 0, A, zf + 0.017); tube(0.0205, 0.014, opt, 0, A, zr - 0.007);
    tube(0.0165, zr - zf, inner, 0, A, zc); /* the inside, matt black */
    for (const [z, ro] of [[zf, 0.0215], [zr, 0.0205]]) { const rim = new THREE.Mesh(new THREE.RingGeometry(0.0165, ro, 20), opt); rim.position.set(0, A, z); g.add(rim); } /* the tube's end faces */
    for (const [bw, bh, bx, by] of [[0.032, 0.01, 0, A + 0.0165], [0.032, 0.008, 0, A - 0.0175], [0.007, 0.03, 0.0185, A], [0.007, 0.03, -0.0185, A]]) add(bw, bh, 0.038, opt, bx, by, zc - 0.004); /* the turret block, round the tube (never across it) */ cyl(0.0095, 0.014, opt, 0, A + 0.022, zc - 0.004, 'y', 12); cyl(0.0095, 0.014, opt, 0.022, A, zc - 0.004, 'x', 12);
    cyl(0.012, 0.018, opt, -0.026, A, zc - 0.004, 'x', 14); for (let i = 0; i < 10; i++) { const k = i / 10 * TAU; add(0.02, 0.002, 0.002, opt, -0.026, A + Math.cos(k) * 0.0125, zc - 0.004 + Math.sin(k) * 0.0125); }
    const cap = mat('vmdotcap', { color: 0x2a2a28, rough: 0.85 });
    const fc = cyl(0.023, 0.005, cap, 0, A + 0.033, zf - 0.012, 'y', 18); fc.rotation.set(-0.35, 0, 0); add(0.01, 0.014, 0.004, cap, 0, A + 0.026, zf - 0.004);
    cyl(0.02, 0.005, cap, -0.0245, A - 0.012, zr + 0.013, 'x', 18); add(0.005, 0.01, 0.006, cap, -0.021, A - 0.006, zr + 0.004); /* the rear cap swung open flat against the left side (edge-on to the eye) */
    // lenses: the objective's faint coating, the ocular nearly clear; the dot on the objective (sight line straight down the tube)
    const lf = new THREE.Mesh(new THREE.CircleGeometry(0.0165, 20), new THREE.MeshBasicMaterial({ color: 0x7f6a8a, transparent: true, opacity: 0.12, depthWrite: false })); lf.position.set(0, A, zf); g.add(lf);
    const lr = new THREE.Mesh(new THREE.CircleGeometry(0.0165, 20), new THREE.MeshBasicMaterial({ color: 0x88aacc, transparent: true, opacity: 0.05, depthWrite: false })); lr.position.set(0, A, zr); g.add(lr);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0016, 10), basicMat('reddot', 0xff2a1a)); dot.position.set(0, A, zf + 0.001); dot.scale.setScalar((0.25 + 1.25 * (SET.rdot ?? 0.3)) * 1.5); dot.userData.nomerge = true; g.add(dot); VM.dot = dot; VM.dotK = 1.5;
    VM.recip = ch; VM.travel = 0.075; VM.holdOpen = true; VM.rackP = v3(-0.042, -0.02, 0.0); VM.rackDz = 0; VM.port = v3(0.034, 0.022, 0.005); VM.ejK = 'r556'; VM.ejV = [1.7, 1.1, 0.2]; /* the K2's handle rides the carrier and stays back on an empty magazine; the palm hits the bolt catch on its left side */
    VM.sy = A; VM.sz = zr; VM.muzzle.position.set(0, 0.008, w.sup ? -0.8 : -0.71);
    mergeLocal(g); /* some 200 parts drawn as one mesh per material */
  } else if (w.vm === 'sniper') {
    /* K-S01 (the ROK K14 kind): round action on a chassis, a full-length rail, the bolt with its shroud and the handle out to the right
       (VM.bolt, turning on the bore axis and running back), five-round box magazine, the free-floated handguard with its slots, the
       bipod folded under it, a heavy fluted barrel and a ported brake; the skeleton stock with its cheek riser, rubber pad and monopod.
       The scope is the 3-12x50 kind on two rings: objective bell, 34 mm tube, the turret saddle with the elevation, windage and
       parallax knobs (knurled), the power ring with its throw lever, the eyepiece and the glass at both ends */
    const ch = mat('vmsnip', { color: 0x3a3f33, rough: 0.7 }), blk = mat('vmsnblk', { color: 0x1c1d20, rough: 0.45, metal: 0.45 }), lensM = mat('vmsnlens', { color: 0x0c1420, rough: 0.08, metal: 0.9 });
    cyl(0.018, 0.27, blk, 0, 0.018, 0.0, 'z', 16); railRun(-0.14, 0.12, 0, 0.04); add(0.0006, 0.014, 0.05, port, 0.0182, 0.022, -0.02); /* action, rail, port */
    add(0.052, 0.04, 0.3, ch, 0, -0.004, -0.01); add(0.046, 0.024, 0.085, ch, 0, -0.03, -0.03); /* chassis, mag well */
    VM.mag = add(0.04, 0.07, 0.072, blk, 0, -0.052, -0.03); VM.mag.userData.nomerge = true;
    add(0.012, 0.005, 0.07, blk, 0, -0.046, 0.06); add(0.012, 0.03, 0.005, blk, 0, -0.033, 0.026); trig(0.005, 0.022, 0.006, rail, 0, -0.032, 0.056, 0.3);
    add(0.034, 0.11, 0.044, poly, 0, -0.085, 0.1, -0.2); add(0.036, 0.014, 0.05, poly, 0, -0.14, 0.112, -0.2);
    add(0.046, 0.06, 0.08, ch, 0, -0.006, 0.17); add(0.04, 0.03, 0.22, ch, 0, 0.02, 0.32); add(0.044, 0.022, 0.15, poly, 0, 0.045, 0.335); for (const z of [0.27, 0.39]) add(0.012, 0.024, 0.01, rail, 0, 0.032, z);
    addR(0.034, 0.024, 0.245, ch, 0, -0.065, 0.31, 0.2); add(0.05, 0.16, 0.026, pad, 0, -0.022, 0.445); cyl(0.007, 0.05, blk, 0, -0.095, 0.405, 'y', 8); cyl(0.012, 0.01, blk, 0, -0.12, 0.405, 'y', 10);
    add(0.05, 0.05, 0.34, ch, 0, 0.012, -0.31); for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) add(0.0006, 0.024, 0.04, port, sx * 0.0252, 0.012, -0.2 - i * 0.07); railRun(-0.47, -0.16, 0, 0.041);
    for (const sx of [-1, 1]) cyl(0.006, 0.18, blk, sx * 0.013, -0.022, -0.36, 'z', 8); add(0.04, 0.02, 0.03, blk, 0, -0.018, -0.465); /* folded bipod */
    cyl(0.014, 0.38, blk, 0, 0.012, -0.67, 'z', 16); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; addR(0.003, 0.003, 0.26, port, Math.cos(an) * 0.0138, 0.012 + Math.sin(an) * 0.0138, -0.66, 0, 0, an); }
    add(0.034, 0.03, 0.07, blk, 0, 0.012, -0.895); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) add(0.002, 0.016, 0.012, port, sx * 0.017, 0.012, -0.875 - i * 0.02);
    const bo = new THREE.Group(); bo.position.set(0, 0.018, 0.08); g.add(bo); /* the bolt, on the bore axis */
    { const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.09, 12), rail); bb.rotation.x = Math.PI / 2; bb.position.z = 0.02; bo.add(bb);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.012, 0.03, 12), blk); sh.rotation.x = Math.PI / 2; sh.position.z = 0.07; bo.add(sh);
      addR(0.05, 0.008, 0.01, rail, 0.03, -0.01, 0.0, 0, 0, -0.4, bo); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), poly); kn.position.set(0.055, -0.021, 0.0); bo.add(kn); }
    VM.bolt = bo;
    const A = 0.1;
    for (const z of [-0.12, 0.02]) { add(0.026, 0.036, 0.02, opt, 0, 0.062, z); cyl(0.0205, 0.018, opt, 0, A, z, 'z', 18); cyl(0.004, 0.05, rail, 0, 0.056, z, 'x', 8); add(0.014, 0.008, 0.016, opt, 0, A + 0.022, z); }
    cyl(0.031, 0.05, opt, 0, A, -0.215, 'z', 22); cyl(0.031, 0.04, opt, 0, A, -0.17, 'z', 22, 0.017); cyl(0.017, 0.2, opt, 0, A, -0.05, 'z', 18);
    add(0.038, 0.034, 0.05, opt, 0, A, -0.055); cyl(0.0145, 0.026, opt, 0, A + 0.03, -0.055, 'y', 16); cyl(0.0125, 0.024, opt, 0.03, A, -0.055, 'x', 16); cyl(0.016, 0.02, opt, -0.028, A, -0.055, 'x', 16);
    for (let k = 0; k < 14; k++) { const an = k / 14 * TAU; add(0.002, 0.02, 0.002, opt, Math.cos(an) * 0.0148, A + 0.032, -0.055 + Math.sin(an) * 0.0148); add(0.02, 0.002, 0.002, opt, 0.031, A + Math.cos(an) * 0.0128, -0.055 + Math.sin(an) * 0.0128); }
    cyl(0.02, 0.03, poly, 0, A, 0.055, 'z', 18); add(0.006, 0.012, 0.01, poly, 0.022, A + 0.006, 0.055); cyl(0.0215, 0.045, opt, 0, A, 0.09, 'z', 20); cyl(0.023, 0.012, poly, 0, A, 0.108, 'z', 20);
    { const lr = new THREE.Mesh(new THREE.CircleGeometry(0.0175, 20), lensM); lr.position.set(0, A, 0.1145); g.add(lr); const lf = new THREE.Mesh(new THREE.CircleGeometry(0.0275, 22), lensM); lf.position.set(0, A, -0.2405); lf.rotation.y = Math.PI; g.add(lf); rim(0.0275, 0.031, opt, 0, A, -0.2402).rotation.y = Math.PI; }
    VM.port = v3(0.02, 0.026, -0.02); VM.ejK = 'r762l'; VM.ejV = [0.9, 0.7, 0.15]; /* thrown when the bolt comes back */
    VM.sy = A; VM.sz = 0.115; VM.muzzle.position.set(0, 0.012, -0.94); lh = v3(0, -0.045, -0.3);
    mergeLocal(g);
  } else if (w.vm === 'sam') {
    g.add(lnModel('sam')); /* models/14-launchers.js */
    VM.sx = -0.12; VM.sy = 0.09; VM.sz = 0.0; VM.muzzle.position.set(0, 0, -1.02); rh = v3(0, -0.105, 0.075); lh = v3(0, -0.075, -0.3);
  } else if (w.vm === 'pistol') {
    /* K-17 (the K5 kind): squared slide with front and rear cocking serrations, three-dot sights, ejection port, exposed hammer, the
       light-alloy frame with its rounded guard and slide stop, black grip panels. 백두산 (the CZ 75 kind): a slimmer, lower slide riding
       inside the frame's rails, rear serrations only, the frame safety, the dark grip panels with the red star. The slide is its own
       group (VM.slide) for the firing motion to come. Front post top and rear notch top on one line: the eye looks along it */
    const nk = id === 'nkpistol';
    const sl = nk ? mat('vmnkp', { color: 0x1e1f22, rough: 0.4, metal: 0.4 }) : mat('vmk17slide', { color: 0x202124, rough: 0.38, metal: 0.5 });
    const fr = nk ? mat('vmnkpf', { color: 0x232427, rough: 0.45, metal: 0.4 }) : mat('vmk17frame', { color: 0x2c2d30, rough: 0.55, metal: 0.3 });
    const gr = nk ? mat('vmnkpg', { color: 0x3a2a20, rough: 0.6 }) : mat('vmk17grip', { color: 0x18181a, rough: 0.9 }), wht = basicMat('vmsightw', 0xe8e8e0);
    const sg = new THREE.Group(); g.add(sg); VM.slide = sg; const sa = (w_, h, d, m, x, y, z) => addR(w_, h, d, m, x, y, z, 0, 0, 0, sg);
    const hw = nk ? 0.012 : 0.014, T = 0.056;
    if (nk) sa(0.024, 0.026, 0.19, sl, 0, 0.032, -0.055); else sa(0.028, 0.03, 0.19, sl, 0, 0.03, -0.055);
    sa(nk ? 0.018 : 0.021, 0.005, 0.19, sl, 0, 0.0475, -0.055);
    sa(0.004, 0.006, 0.006, sl, 0, T - 0.003, -0.138); sa(0.0022, 0.0022, 0.0005, wht, 0, T - 0.0025, -0.1349);
    sa(0.021, 0.003, 0.009, sl, 0, 0.0505, 0.028); for (const sx of [-1, 1]) { sa(0.008, 0.007, 0.009, sl, sx * 0.0065, T - 0.0035, 0.028); sa(0.0022, 0.0022, 0.0005, wht, sx * 0.0065, T - 0.0025, 0.0326); }
    for (const sx of [-1, 1]) { for (let i = 0; i < 7; i++) sa(0.0008, 0.02, 0.0016, port, sx * (hw + 0.0002), 0.031, 0.01 + i * 0.0042); if (!nk) for (let i = 0; i < 5; i++) sa(0.0008, 0.018, 0.0016, port, sx * (hw + 0.0002), 0.031, -0.142 + i * 0.0042); }
    sa(0.0008, 0.013, 0.032, port, hw + 0.0003, 0.037, -0.035); if (!nk) sa(0.003, 0.008, 0.01, sl, -hw - 0.001, 0.03, 0.025);
    mergeLocal(sg);
    cyl(0.0065, 0.006, sl, 0, 0.026, -0.149, 'z', 12); rim(0.0, 0.0045, port, 0, 0.026, -0.1521);
    addR(0.007, 0.016, 0.01, sl, 0, 0.033, 0.047, -0.5);
    if (nk) add(0.028, 0.024, 0.195, fr, 0, 0.009, -0.0525); else add(0.026, 0.018, 0.195, fr, 0, 0.006, -0.0525);
    add(0.008, 0.028, 0.006, fr, 0, -0.01, -0.075, -0.25); add(0.008, 0.005, 0.05, fr, 0, -0.024, -0.05); trig(0.005, 0.02, 0.006, sl, 0, -0.008, -0.042, 0.3);
    add(0.03, 0.105, 0.046, fr, 0, -0.046, 0.014, 0.25); add(0.033, 0.085, 0.034, gr, 0, -0.048, 0.014, 0.25); add(0.026, 0.008, 0.02, fr, 0, 0.008, 0.05);
    add(0.003, 0.005, 0.032, fr, -(nk ? 0.0155 : 0.0145), 0.017, -0.03); if (nk) { add(0.004, 0.008, 0.014, fr, -0.016, 0.012, 0.03); const st = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 5), basicMat('nkstar', 0xa0201c)); st.position.set(0.0168, -0.04, 0.008); st.rotation.set(0.25, Math.PI / 2, 0); g.add(st); }
    VM.mag = add(0.026, 0.12, 0.034, mat('vmpmag', { color: 0x1c1c1e, rough: 0.5, metal: 0.4 }), 0, -0.058, 0.016, 0.25); VM.mag.userData.nomerge = true;
    VM.recip = sg; VM.travel = 0.03; VM.cycDur = 0.1; VM.holdOpen = true; VM.rackP = v3(0, 0.05, 0.075); VM.rackDz = 0.02; VM.port = v3(hw + 0.002, 0.04, -0.035); VM.ejK = 'p9'; VM.ejV = [1.1, 1.5, 0.2];
    VM.sy = T; VM.sz = 0.0325; VM.muzzle.position.set(0, 0.026, -0.158); rh = v3(0, -0.04, 0.05); lh = v3(-0.03, -0.05, 0.05);
    mergeLocal(g);
  } else if (w.vm === 'atgm') {
    g.add(lnModel('jav'));
    VM.sx = -0.165; VM.sy = 0.07; VM.sz = 0.2; VM.muzzle.position.set(0, 0, -0.8); rh = v3(-0.115, -0.09, 0.03); lh = v3(-0.215, -0.09, 0.03);
  } else if (w.vm === 'rpg') {
    /* the Panzerfaust 3: we keep the firing unit; the tube is thrown away after the shot and a new one, warhead and all, laid on */
    g.add(lnModel('pzfu')); VM.mag = new THREE.Group(); VM.mag.add(lnModel('pzft')); VM.mag.add(VM.extra = lnModel('pzfw')); g.add(VM.mag);
    VM.sx = -0.03; VM.sy = 0.098; VM.sz = 0.116; VM.eye = 0.07; VM.muzzle.position.set(0, 0, -0.5); rh = v3(0, -0.095, 0.032); lh = v3(0, -0.105, -0.166);
  } else if (w.vm === 'binoc') {
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.14, 10), gm2); c.rotation.x = Math.PI / 2; c.position.set(s * 0.04, 0, -0.05); g.add(c); }
    add(0.04, 0.03, 0.05, gm, 0, 0, -0.04); VM.sy = 0; VM.sz = 0.04; rh = v3(0.05, -0.04, 0.0); lh = v3(-0.05, -0.04, 0.0);
    if (w.special === 'naval') add(0.05, 0.05, 0.12, mat('desigc', { color: 0x6b6250 }), 0, 0.05, -0.04);
  } else if (id === 'rampgun') { /* the Chinook's ramp gun (m4-out.js): the same M240 that stands on the post */
    wfM240(g); mergeLocal(g); VM.sy = -0.052; VM.sz = 0.07; VM.muzzle.position.set(0, -0.13, -1.27); rh = v3(0.09, -0.21, 0.06); lh = v3(-0.09, -0.21, 0.06);
  } else if (id === 'k6') { /* the K2's own heavy gun, from behind its spade grips: receiver and feed cover, slotted barrel jacket, the can on its left, the shield plates open in front */
    const cy = (r0, r1, l, m, x, y, z, n = 14) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, n), m); q.rotation.x = Math.PI / 2; q.position.set(x, y, z); g.add(q); return q; }, st = mat('k6steel', { color: 0x1b1c1d, rough: 0.42, metal: 0.55 }), pk = mat('k6park', { color: 0x2c2e2c, rough: 0.72, metal: 0.25 }), od = mat('k6od', { color: 0x474f36, rough: 0.8 }), br = mat('k6brass', { color: 0xb08a3c, rough: 0.35, metal: 0.7 });
    add(0.1, 0.13, 0.56, pk, 0, -0.19, -0.42); add(0.108, 0.02, 0.4, st, 0, -0.118, -0.4); add(0.07, 0.03, 0.16, pk, 0, -0.1, -0.52); add(0.13, 0.03, 0.12, st, 0, -0.16, -0.5); add(0.12, 0.15, 0.02, st, 0, -0.19, -0.135); for (const s of [-1, 1]) { add(0.004, 0.1, 0.42, st, s * 0.052, -0.19, -0.4); for (let i = 0; i < 5; i++) cy(0.006, 0.006, 0.004, st, s * 0.055, -0.15 + (i % 2) * -0.07, -0.24 - i * 0.07, 8).rotation.set(0, 0, Math.PI / 2); }
    cy(0.043, 0.043, 0.3, pk, 0, -0.165, -0.84, 18); for (let i = 0; i < 6; i++) for (let a = 0; a < 8; a++) { const t = a / 8 * TAU, q = new THREE.Mesh(new THREE.CircleGeometry(0.009, 10), mat('k6hole', { color: 0x040404, rough: 1 })); q.position.set(Math.cos(t) * 0.0436, -0.165 + Math.sin(t) * 0.0436, -0.72 - i * 0.045); q.rotation.set(0, Math.PI / 2 - t, 0, 'YXZ'); q.lookAt(q.position.x * 5, (q.position.y + 0.165) * 5 - 0.165, q.position.z); g.add(q); }
    cy(0.019, 0.024, 0.78, st, 0, -0.165, -1.36); cy(0.027, 0.03, 0.09, st, 0, -0.165, -1.78); { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 14, Math.PI), pk); h.position.set(0, -0.1, -0.72); g.add(h); }
    add(0.17, 0.2, 0.28, od, -0.19, -0.27, -0.44); add(0.18, 0.012, 0.29, od, -0.19, -0.165, -0.44); for (let i = 0; i < 6; i++) { const y = -0.145 + Math.sin(i / 5 * Math.PI) * 0.028; cy(0.0095, 0.0095, 0.1, br, -0.17 + i * 0.024, y, -0.5, 8); cy(0.002, 0.0085, 0.035, mat('k6tip', { color: 0x7a3b22, rough: 0.5, metal: 0.3 }), -0.17 + i * 0.024, y, -0.567, 8); }
    add(0.03, 0.012, 0.1, pk, 0, -0.105, -0.3); for (const s of [-1, 1]) add(0.004, 0.035, 0.004, st, s * 0.012, -0.085, -0.3); add(0.026, 0.004, 0.004, st, 0, -0.069, -0.3); add(0.005, 0.05, 0.006, st, 0, -0.095, -0.97); for (const s of [-1, 1]) { const q = add(0.004, 0.05, 0.03, pk, s * 0.018, -0.1, -0.97); if (q) q.rotation.z = -s * 0.1; }
    for (const s of [-1, 1]) { cy(0.016, 0.016, 0.115, mat('k6grip', { color: 0x16130f, rough: 0.8 }), s * 0.085, -0.2, -0.06, 12).rotation.set(0, 0, 0); add(0.02, 0.012, 0.09, st, s * 0.07, -0.14, -0.1); add(0.02, 0.012, 0.09, st, s * 0.07, -0.26, -0.1); } add(0.05, 0.035, 0.02, st, 0, -0.19, -0.115);
    cy(0.02, 0.03, 0.2, pk, 0, -0.35, -0.5).rotation.x = 0; add(0.13, 0.05, 0.16, pk, 0, -0.275, -0.5);
    for (const c of g.children) { c.position.y -= 0.1; c.position.z -= 0.2; } VM.sy = -0.03; VM.sz = -0.3; VM.muzzle.position.set(0, -0.265, -2.04); rh = v3(0.085, -0.3, -0.26); lh = v3(-0.085, -0.3, -0.26);
  } else if (w.vm === 'pintle') {
    add(0.1, 0.1, 0.5, gm, 0, -0.07, -0.3); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.9, 10), gm); br.rotation.x = Math.PI / 2; br.position.set(0, -0.03, -0.95); g.add(br);
    const jk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), gm2); jk.rotation.x = Math.PI / 2; jk.position.set(0, -0.03, -0.75); g.add(jk);
    if (id === 'k21mg') { const sm = mat('k21shield', { color: 0x56603f, rough: 0.8 }); for (const sx of [-1, 1]) add(0.03, 0.22, 0.5, sm, sx * 0.42, -0.12, -0.75); } add(0.1, 0.12, 0.2, gm2, 0.1, -0.12, -0.1);
    for (const sx of [-1, 1]) add(0.03, 0.12, 0.03, gm, sx * 0.09, -0.12, 0.08);
    add(0.06, 0.04, 0.03, gm, 0, 0.03, -0.3); add(0.012, 0.04, 0.012, gm, 0, 0.05, -1.32);
    VM.sy = 0.05; VM.sz = -0.3; VM.muzzle.position.set(0, -0.03, -1.42); for (const c of g.children) { c.position.y -= 0.1; c.position.z -= 0.08; } rh = v3(0.09, -0.26, 0.04); lh = v3(-0.09, -0.26, 0.04);
  } else if (w.vm === 'aa') {
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.6, 8), gm); b.rotation.x = Math.PI / 2; b.position.set(s * 0.18, -0.12, -0.9); g.add(b); }
    add(0.6, 0.35, 0.5, gm2, 0, -0.32, -0.15); add(0.9, 0.5, 0.03, gm2, 0, -0.1, -0.45);
    const rs = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.006, 6, 24), gm); rs.position.set(0, 0.17, -0.5); g.add(rs); add(0.006, 0.18, 0.006, gm, 0, 0.17, -0.5); add(0.18, 0.006, 0.006, gm, 0, 0.17, -0.5);
    VM.sy = 0.17; VM.sz = -0.5; VM.muzzle.position.set(0, -0.12, -1.7); rh = v3(0.2, -0.3, 0.1); lh = v3(-0.2, -0.3, 0.1);
  }
  // arms
  vmHands(g, w, id, rh, lh);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  P.lockBack = VM.holdOpen && (P.ammo[id] ? P.ammo[id].mag <= 0 && !w.infinite : false); VM.recipZ = VM.recip ? VM.recip.position.z : 0;
}

/* spent brass from the gun in our hands: thrown out of the ejection port (VM.port) along VM.ejV in view space, tumbling, falling out of
   sight in half a second; a small pool, so a long burst costs nothing */
const VMBRASS = { pool: [], geo: {}, i: 0 };
function vmEject() {
  if (!VM.port || !VM.g || G.ffwd) return;
  const k = VM.ejK || 'r556', dims = { r556: [0.0048, 0.04], r762: [0.0056, 0.039], r762l: [0.006, 0.051], p9: [0.005, 0.019] }[k];
  const geo = VMBRASS.geo[k] || (VMBRASS.geo[k] = new THREE.CylinderGeometry(dims[0], dims[0] * 1.06, dims[1], 8));
  const m = k === 'r762' ? mat('vmbrass_steel', { color: 0x5e5236, rough: 0.5, metal: 0.6 }) : mat('vmbrass', { color: 0xb8913c, rough: 0.32, metal: 0.85 });
  if (VMBRASS.pool.length < 16) { const me = new THREE.Mesh(geo, m); me.visible = false; vmScene.add(me); VMBRASS.pool.push({ me, v: v3(), w: v3(), life: 0 }); }
  const c = VMBRASS.pool[VMBRASS.i++ % VMBRASS.pool.length]; c.me.geometry = geo; c.me.material = m;
  VM.root.updateMatrixWorld(true); c.me.position.copy(VM.g.localToWorld(VM.port.clone()));
  const e = VM.ejV || [1.6, 1, 0.2]; c.v.set(e[0] * rand(0.85, 1.15), e[1] * rand(0.8, 1.2), e[2] + rand(-0.15, 0.15)).applyQuaternion(VM.root.quaternion);
  c.me.quaternion.copy(VM.root.quaternion); c.me.rotateZ(Math.PI / 2); c.w.set(rand(-25, 25), rand(-8, 8), rand(-30, 30)); c.life = 0.6; c.me.visible = true;
}
function vmBrass(dt) {
  for (const c of VMBRASS.pool) { if (c.life <= 0) continue; c.life -= dt; c.v.y -= 9.8 * dt; c.me.position.addScaledVector(c.v, dt);
    c.me.rotation.x += c.w.x * dt; c.me.rotation.y += c.w.y * dt; c.me.rotation.z += c.w.z * dt; if (c.life <= 0 || G.cut) { c.life = 0; c.me.visible = false; } }
}
/* the moving action: back as the shot goes, forward on the spring; held back once the magazine runs dry on a gun with a hold-open */
function vmRelease() { if (!VM.recip && !VM.holdOpen) return; P.lockBack = false; VM.cycT = VM.cycDur * 0.35; }
