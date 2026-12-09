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
function buildViewmodel() {
  if (VM.g) VM.root.remove(VM.g);
  const id = curId(); VM.id = id; const w = WD[id]; if (!w) return;
  const g = new THREE.Group(); VM.g = g; VM.root.add(g);
  const gm = mat('vmgun', { color: 0x3b3e44, rough: 0.5, metal: 0.25 }), gm2 = mat('vmgun2', { color: 0x4a4c44, rough: 0.75, metal: 0.1 });
  const style = G.allyStyle === 'usmc' ? 'usmc' : 'rok';
  const cv = !!(G.mission && G.mission.civHands); /* a civilian's arms: a dark jacket sleeve and a bare hand */
  const sleeve = cv ? mat('vmsleevecv', { color: 0x2e3036, rough: 0.95 }) : mat('vmsleeve' + style, { map: style }), glove = cv ? mat('vmskin', { color: 0xc49a7c, rough: 0.7 }) : mat('vmglove', { color: style === 'usmc' ? 0x6b5c40 : 0x2a2b26, rough: 0.9 });
  const add = (w_, h, d, m, x, y, z, rx = 0) => { const me = new THREE.Mesh(boxGeo(w_, h, d), m); me.position.set(x, y, z); me.rotation.x = rx; g.add(me); return me; };
  VM.muzzle = new THREE.Object3D(); g.add(VM.muzzle); VM.flash = vmFlashMesh(); VM.muzzle.add(VM.flash); VM.flashT = 0; VM.mag = null; VM.extra = null; VM.sx = 0; VM.bolt = null; VM.larm = null; VM.lhand = null; VM.dot = null;
  let rh = v3(0, -0.07, 0.07), lh = v3(0, -0.04, -0.24);
  if (w.vm === 'rifle' && id === 'ak') { /* AK-47 (58식): stamped receiver, wooden furniture, gas tube over the barrel, slanted brake, curved magazine, iron sights */
    const wood = mat('vmakwood', { map: 'wood', color: 0x8a4a26, rough: 0.55 }), blk = mat('vmakblk', { color: 0x26272a, rough: 0.45, metal: 0.35 });
    const cyl = (r, l, m, x, y, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 10), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; };
    add(0.06, 0.075, 0.36, blk, 0, 0, -0.02); add(0.056, 0.028, 0.3, blk, 0, 0.05, 0.0); add(0.012, 0.012, 0.05, blk, 0.034, 0.025, 0.02);
    add(0.07, 0.06, 0.24, wood, 0, -0.008, -0.32); add(0.05, 0.034, 0.2, wood, 0, 0.046, -0.31);
    cyl(0.012, 0.09, blk, 0, 0.046, -0.455); cyl(0.011, 0.3, blk, 0, 0.0, -0.55); cyl(0.015, 0.045, blk, 0, 0.0, -0.72);
    add(0.028, 0.06, 0.03, blk, 0, 0.03, -0.66); add(0.004, 0.022, 0.004, blk, 0, 0.072, -0.66); for (const sx of [-1, 1]) add(0.004, 0.026, 0.012, blk, sx * 0.011, 0.07, -0.66);
    add(0.04, 0.02, 0.05, blk, 0, 0.05, -0.15); add(0.032, 0.012, 0.06, blk, 0, 0.066, -0.15);
    add(0.04, 0.115, 0.045, mat('vmakgrip', { color: 0x5a2e18, rough: 0.5 }), 0, -0.09, 0.1, -0.35); add(0.012, 0.012, 0.08, blk, 0, -0.05, 0.04);
    add(0.05, 0.085, 0.3, wood, 0, -0.035, 0.3, 0.12); add(0.054, 0.1, 0.02, blk, 0, -0.055, 0.45, 0.12);
    const mg = new THREE.Group(); mg.position.set(0, -0.1, -0.08); g.add(mg); const magM = mat('vmakmag', { color: 0x3a2e24, rough: 0.6, metal: 0.2 });
    for (const [y, z, r] of [[0.0, 0.0, 0.12], [-0.075, 0.02, 0.32], [-0.14, 0.05, 0.52]]) { const seg = new THREE.Mesh(boxGeo(0.045, 0.085, 0.075), magM); seg.position.set(0, y, z); seg.rotation.x = r; mg.add(seg); }
    VM.mag = mg; VM.sy = 0.072; VM.sz = -0.12; VM.muzzle.position.set(0, 0.0, -0.76); lh = v3(0, -0.05, -0.3);
  } else if (w.vm === 'rifle') {
    add(0.07, 0.1, 0.44, gm, 0, 0, 0); add(0.065, 0.075, 0.26, gm2, 0, -0.005, -0.33);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, w.sup ? 0.12 : 0.22, 8), gm); bar.rotation.x = Math.PI / 2; bar.position.set(0, 0.01, w.sup ? -0.52 : -0.56); g.add(bar);
    if (w.sup) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.24, 10), gm); s.rotation.x = Math.PI / 2; s.position.set(0, 0.01, -0.68); g.add(s); }
    VM.mag = add(0.05, 0.18, 0.085, gm, 0, -0.12, -0.04, 0.18);
    add(0.055, 0.1, 0.26, gm2, 0, -0.025, 0.33); add(0.045, 0.11, 0.05, gm, 0, -0.09, 0.1, -0.3);
    add(0.02, 0.012, 0.36, gm, 0, 0.056, -0.06);
    // red dot
    add(0.03, 0.016, 0.07, gm, 0, 0.064, -0.05);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0035, 6, 18), gm); ring.position.set(0, 0.09, -0.06); g.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.016, 16), new THREE.MeshBasicMaterial({ color: 0x88aacc, transparent: true, opacity: 0.1, depthWrite: false })); lens.position.set(0, 0.09, -0.058); g.add(lens);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0016, 10), basicMat('reddot', 0xff2a1a)); dot.position.set(0, 0.09, -0.057); dot.scale.setScalar(0.25 + 1.25 * (SET.rdot ?? 0.3)); g.add(dot); VM.dot = dot;
    VM.sy = 0.09; VM.sz = -0.06; VM.muzzle.position.set(0, 0.01, w.sup ? -0.8 : -0.68);
  } else if (w.vm === 'sniper') {
    const wood = mat('vmsnip', { color: 0x3a3f33, rough: 0.7 });
    add(0.07, 0.09, 0.4, gm, 0, 0, 0); add(0.06, 0.08, 0.34, wood, 0, -0.01, -0.36); add(0.06, 0.11, 0.3, wood, 0, -0.03, 0.32); add(0.05, 0.13, 0.05, wood, 0, -0.1, 0.1, -0.3);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.5, 8), gm); bar.rotation.x = Math.PI / 2; bar.position.set(0, 0.01, -0.74); g.add(bar);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 12), gm); scope.rotation.x = Math.PI / 2; scope.position.set(0, 0.085, -0.05); g.add(scope);
    for (const z of [-0.2, 0.1]) { const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.06, 12), gm); b2.rotation.x = Math.PI / 2; b2.position.set(0, 0.085, z); g.add(b2); }
    add(0.02, 0.03, 0.02, gm, 0, 0.055, -0.12); add(0.02, 0.03, 0.02, gm, 0, 0.055, 0.02);
    VM.mag = add(0.045, 0.07, 0.07, gm, 0, -0.07, -0.02);
    VM.bolt = add(0.012, 0.012, 0.07, gm, 0.05, 0.02, 0.08); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), gm); knob.position.set(0.035, 0, 0.0); VM.bolt.add(knob);
    VM.sy = 0.085; VM.sz = 0.12; VM.muzzle.position.set(0, 0.01, -1.0); lh = v3(0, -0.04, -0.3);
  } else if (w.vm === 'sam') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.4, 12), mat('samc', { color: 0x4f563d, rough: 0.8 })); tube.rotation.x = Math.PI / 2; tube.position.set(0, 0, -0.2); g.add(tube);
    for (const z of [-0.88, 0.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), gm); c.rotation.x = Math.PI / 2; c.position.set(0, 0, z); g.add(c); }
    add(0.16, 0.12, 0.14, gm2, 0, -0.1, -0.05); add(0.05, 0.12, 0.05, gm, 0, -0.17, 0.08); add(0.12, 0.1, 0.03, gm2, -0.12, 0.08, -0.35); add(0.012, 0.06, 0.012, gm, -0.12, 0.13, -0.2);
    VM.mag = null; VM.sx = -0.12; VM.sy = 0.09; VM.sz = 0.0; VM.muzzle.position.set(0, 0, -0.95); rh = v3(0, -0.18, 0.08); lh = v3(0, -0.07, -0.28);
  } else if (w.vm === 'pistol') {
    if (id === 'nkpistol') { add(0.042, 0.05, 0.21, mat('vmnkp', { color: 0x1e1f22, rough: 0.4, metal: 0.4 }), 0, 0.02, -0.045); add(0.038, 0.09, 0.05, mat('vmnkpg', { color: 0x3a2a20, rough: 0.6 }), 0, -0.035, 0.035, 0.25); }
    add(0.04, 0.045, 0.2, gm, 0, 0.02, -0.04); VM.mag = add(0.035, 0.12, 0.05, gm2, 0, -0.06, 0.03, 0.25); add(0.006, 0.012, 0.006, gm, 0, 0.048, -0.13); add(0.016, 0.01, 0.008, gm, 0, 0.048, 0.04);
    VM.sy = 0.05; VM.sz = 0.0; VM.muzzle.position.set(0, 0.02, -0.16); rh = v3(0, -0.04, 0.05); lh = v3(-0.03, -0.05, 0.05);
  } else if (w.vm === 'atgm') {
    /* a Javelin-type round: the launch tube with its fat end caps and carry strap, the command launch unit clamped to its left side
       (the sight box, rubber eyecup, the two handgrips under it, the battery), the round's sling */
    const od = mat('javT', { color: 0x5a5e40, rough: 0.85 }), cl = mat('javC', { color: 0x3c4030, rough: 0.7 }), rb = mat('javR', { color: 0x161716, rough: 0.95 }), gl = mat('javG', { color: 0x203028, rough: 0.1, metal: 0.4, emissive: 0x0a2a14, ei: 0.4 });
    const cyl = (r0, r1, L, m, x, y, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, L, 14), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); return c; };
    cyl(0.068, 0.068, 1.1, od, 0, 0, -0.12); cyl(0.095, 0.095, 0.2, od, 0, 0, -0.66); cyl(0.088, 0.088, 0.17, od, 0, 0, 0.38); /* tube, front and rear end caps */
    cyl(0.097, 0.097, 0.03, rb, 0, 0, -0.77); cyl(0.09, 0.09, 0.03, rb, 0, 0, 0.47); for (const z of [-0.4, 0.12]) cyl(0.072, 0.072, 0.025, cl, 0, 0, z); /* rims, the bands round the tube */
    add(0.02, 0.012, 0.75, rb, 0.075, 0.03, -0.12); /* carry strap along the right */
    add(0.17, 0.15, 0.26, cl, -0.155, 0.035, 0.0); add(0.13, 0.05, 0.12, cl, -0.155, 0.13, -0.04); /* the CLU and its sight housing */
    cyl(0.04, 0.045, 0.09, rb, -0.165, 0.07, 0.16); cyl(0.034, 0.034, 0.01, gl, -0.165, 0.07, 0.205); /* eyecup */
    add(0.09, 0.07, 0.08, gl, -0.155, 0.07, -0.135); /* the objective lens */
    add(0.035, 0.1, 0.045, rb, -0.2, -0.09, 0.02, 0.2); add(0.035, 0.1, 0.045, rb, -0.11, -0.09, 0.02, 0.2); add(0.08, 0.06, 0.1, cl, -0.155, -0.04, 0.1); /* handgrips, battery */
    add(0.03, 0.03, 0.06, rb, -0.06, 0.05, -0.08); add(0.03, 0.03, 0.06, rb, -0.06, 0.05, 0.08); /* the clamp onto the tube */
    VM.sx = -0.165; VM.sy = 0.07; VM.sz = 0.2; VM.muzzle.position.set(0, 0, -0.78); rh = v3(-0.11, -0.12, 0.02); lh = v3(-0.2, -0.12, 0.02);
  } else if (w.vm === 'rpg') {
    const big = w.vm === 'atgm';
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(big ? 0.075 : 0.05, big ? 0.075 : 0.05, big ? 1.2 : 1.0, 12), mat(big ? 'atgmc' : 'rpgc', { color: big ? 0x4c5338 : 0x4a4e3a, rough: 0.8 })); tube.rotation.x = Math.PI / 2; tube.position.set(0, 0, -0.1); g.add(tube);
    if (!big) { VM.mag = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 10), mat('warhead', { color: 0x4b5a3a })); VM.mag.rotation.x = -Math.PI / 2; VM.mag.position.set(0, 0, -0.74); g.add(VM.mag); const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.14, 10), mat('warhead', { color: 0x4b5a3a })); cyl.rotation.x = Math.PI / 2; cyl.position.set(0, 0, -0.55); VM.mag.add(cyl); cyl.position.set(0, -0.14, 0); cyl.rotation.x = 0; }
    add(0.05, 0.12, 0.05, gm, 0, -0.09, 0.05); add(0.05, 0.12, 0.05, gm, 0, -0.09, -0.25);
    if (big) { add(0.12, 0.12, 0.2, gm2, -0.13, 0.06, -0.05); VM.sx = -0.13; VM.sy = 0.06; VM.sz = 0.06; }
    else { add(0.012, 0.07, 0.012, gm, -0.065, 0.06, -0.2); add(0.02, 0.05, 0.02, gm, -0.065, 0.05, 0.05); VM.sx = -0.065; VM.sy = 0.085; VM.sz = 0.05; }
    VM.muzzle.position.set(0, 0, -0.75); rh = v3(0, -0.13, 0.05); lh = v3(0, -0.13, -0.25);
  } else if (w.vm === 'binoc') {
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.14, 10), gm2); c.rotation.x = Math.PI / 2; c.position.set(s * 0.04, 0, -0.05); g.add(c); }
    add(0.04, 0.03, 0.05, gm, 0, 0, -0.04); VM.sy = 0; VM.sz = 0.04; rh = v3(0.05, -0.04, 0.0); lh = v3(-0.05, -0.04, 0.0);
    if (w.special === 'naval') add(0.05, 0.05, 0.12, mat('desigc', { color: 0x6b6250 }), 0, 0.05, -0.04);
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
  if (w.vm !== 'aa' && w.vm !== 'none') {
    const rs = v3(0.2, -0.32, 0.55), ls = v3(-0.26, -0.36, 0.3);
    limb(g, rh, rs, 0.075, sleeve); VM.larm = limb(g, lh, ls, 0.075, sleeve); VM.larmL = lh.distanceTo(ls);
    const h1 = new THREE.Mesh(boxGeo(0.06, 0.08, 0.1), glove); h1.position.copy(rh); g.add(h1);
    const h2 = new THREE.Mesh(boxGeo(0.06, 0.08, 0.1), glove); h2.position.copy(lh); g.add(h2);
    VM.lhand = h2; VM.lh0 = lh.clone(); VM.ls = ls.clone(); VM.magHome = VM.mag ? VM.mag.position.clone() : null; VM.magRot = VM.mag ? VM.mag.rotation.x : 0;
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
}
