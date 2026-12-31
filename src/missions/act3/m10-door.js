/* the muzzle flashes of the door guns: drawn once, sent ahead on the loading screen (warmLate) */
const doorFlashTex1 = () => TX.doorFlash1 || (TX.doorFlash1 = canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gr; for (let k = 0; k < 6; k++) { c.save(); c.translate(w / 2, h / 2); c.rotate(k * Math.PI / 3); c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -w / 2); c.lineTo(3, 0); c.fill(); c.restore(); } c.beginPath(); c.arc(w / 2, h / 2, w * 0.22, 0, TAU); c.fill(); }));
const doorFlashTex2 = () => TX.doorFlash2 || (TX.doorFlash2 = canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.35, 'rgba(255,170,70,0.8)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }));
/* ========== 「북쪽으로」 (2026-12-08 rework): our 수리온, the M134 on its left door, and the run up the 경부선 ==========
   Over the bridge we fly with the armoured column, a little east of it, the door looking across the avenue. Past 용산역 HQ sends our
   aircraft alone up the railway to take out the MG nests and AA guns in the blocks beside the line; the column carries on up 한강대로 at
   a real tank's pace and arrives at 서울역 when we do. From there we go ahead: the men on 숭례문's walls, the avenue, and down first on
   광화문 — the column pulls up as we get out. */

/* the door gun: an electric six-barrel — it spins up before it fires, fires 3,600 a minute, and its sound is its own (m10GunVoice) */
WD.doorgun134 = { name: 'M134 도어 미니건', mag: 9999, res: 9999, rpm: 3600, auto: true, dmg: 70, head: 2, sh: 0.011, sa: 0.009, rec: 0.0005, recH: 0.0008, adsFov: 64, snd: 'none', vm: 'none', mounted: true, infinite: true, hmg: true, extMuzzle: true, spin: true };
/* the door gun since 2026-12-17 (user "도어 미니건 말고 고속유탄발사기로, 미니건은 다른 데 쓰고"): a K4 40 mm automatic grenade launcher on
   the door pintle. Its sight is ranged, so the grenade lands where the reticle is (fireAGL); a round every 0.18 s, each a burst that
   clears a roof nest or wrecks a BMP. The M134 (above, its voice and model kept) waits for another mission */
WD.doorgl = { name: 'K4 고속유탄발사기 (도어 거치)', mag: 9999, res: 9999, rpm: 430, auto: true, proj: 'gl', agl: true, pspeed: 240, range: 650, blast: 7, /* 240 m/s, the real K4's: a flatter, quicker flight, so it lands where we looked, not where we look 3 s later */ sa: 0.004, rec: 0.004, recH: 0.002, adsFov: 50, snd: 'none', vm: 'none', mounted: true, infinite: true, extMuzzle: true };
TUTW.doorgl = '<b>K4 고속유탄발사기</b> — <kbd>좌클릭</kbd>을 누르고 있으면 40mm 유탄을 연사해요. 조준경이 거리를 재서 조준점에 떨어지지만 날아가는 데 시간이 걸리니 움직이는 적은 앞을 겨누세요.';
TUTW.doorgun134 = '<b>M134 도어 미니건</b> — <kbd>좌클릭</kbd>을 누르면 총열이 돌다가 분당 3,600발로 쏟아져요. 짧게 끊어 쏘세요.';

/* its voice: the motor whine that climbs as the barrels spin up, and while it fires a tearing roar chopped at the cyclic rate (60 Hz) with a growl under it */
function m10GunVoice() {
  const c = AU.ctx; if (!c) return null;
  const out = c.createGain(); out.gain.value = 0.9; out.connect(AU.mini); const wet = c.createGain(); wet.gain.value = 0.55; out.connect(wet); wet.connect(AU.revIn);
  const mo = c.createOscillator(); mo.type = 'sawtooth'; const mf = c.createBiquadFilter(); mf.type = 'bandpass'; mf.Q.value = 2.5; const mg = c.createGain(); mg.gain.value = 0; mo.connect(mf); mf.connect(mg); mg.connect(out); mo.start();
  const ns = c.createBufferSource(); ns.buffer = AU.noise; ns.loop = true; const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 3200; const am = c.createGain(); am.gain.value = 0.5; ns.connect(nf); nf.connect(am);
  const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 60; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
  const fg = c.createGain(); fg.gain.value = 0; am.connect(fg); fg.connect(out);
  const gr = c.createOscillator(); gr.type = 'sawtooth'; gr.frequency.value = 60; const gf = c.createBiquadFilter(); gf.type = 'lowpass'; gf.frequency.value = 380; const gg = c.createGain(); gg.gain.value = 0; gr.connect(gf); gf.connect(gg); gg.connect(out);
  const sub = c.createOscillator(); sub.type = 'sine'; sub.frequency.value = 42; const sg = c.createGain(); sg.gain.value = 0; sub.connect(sg); sg.connect(out);
  ns.start(); lfo.start(); gr.start(); sub.start();
  let was = false;
  const V = {
    set(spin, firing) { if (V.dead) return; const t = c.currentTime;
      mo.frequency.setTargetAtTime(110 + 760 * spin, t, 0.06); mf.frequency.setTargetAtTime(260 + 1500 * spin, t, 0.06); mg.gain.setTargetAtTime(0.07 * spin, t, 0.06);
      fg.gain.setTargetAtTime(firing ? 0.75 : 0, t, firing ? 0.008 : 0.025); gg.gain.setTargetAtTime(firing ? 0.5 : 0, t, firing ? 0.008 : 0.025); sg.gain.setTargetAtTime(firing ? 0.45 : 0, t, 0.02);
      if (was && !firing) noiseBurst({ dur: 1.5, f: 520, type: 'lowpass', gain: 0.35, att: 0.01, wet: 0.95, brown: true }); // the roll of it off the buildings
      was = firing; },
    stop() { if (V.dead) return; V.dead = true; const t = c.currentTime; out.gain.setTargetAtTime(0, t, 0.05); setTimeout(() => { for (const n of [mo, ns, lfo, gr, sub]) try { n.stop(); } catch (e) {} out.disconnect(); }, 400); const i = (AU.loops || []).indexOf(V); if (i >= 0) AU.loops.splice(i, 1); },
  };
  (AU.loops = AU.loops || []).push(V);
  return V;
}

/* the gun as we see it: hung in front of the camera (the gunner moves with it), receiver, motor, six barrels that spin, the spade grips in
   our gloved hands, the belt chute coming up from the ammo can, the yoke down to the pintle. Shown only while we ride on it */
function m10DoorGun() {
  const gm = new THREE.MeshStandardMaterial({ color: 0x2b2d2f, metalness: 0.65, roughness: 0.42 }), gd = new THREE.MeshStandardMaterial({ color: 0x1b1c1d, metalness: 0.5, roughness: 0.55 }),
    od = new THREE.MeshStandardMaterial({ color: 0x4a4d3c, roughness: 0.85 }), glove = new THREE.MeshStandardMaterial({ color: 0x2a2a26, roughness: 0.9 }), sleeve = new THREE.MeshStandardMaterial({ color: 0x55593f, roughness: 0.95 }),
    brass = new THREE.MeshStandardMaterial({ color: 0x9a7a34, metalness: 0.7, roughness: 0.35 });
  const g = new THREE.Group(); g.position.set(0.1, -0.64, -0.52); g.rotation.set(0.3, -0.07, 0); g.visible = false; camera.add(g);
  const B = (p, w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); p.add(me); return me; };
  const Cy = (p, r0, r1, h, m, x, y, z, rx = 0, ry = 0, rz = 0, n = 12) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); p.add(me); return me; };
  B(g, 0.15, 0.15, 0.36, gm, 0, 0, 0); B(g, 0.17, 0.04, 0.3, gd, 0, 0.09, 0.02); // receiver and its top cover
  Cy(g, 0.055, 0.055, 0.2, gd, 0.11, -0.01, 0.06, Math.PI / 2); // drive motor on the right
  Cy(g, 0.085, 0.085, 0.16, gm, 0, 0, -0.24, Math.PI / 2, 0, 0, 16); // rotor housing
  const spin = new THREE.Group(); spin.position.set(0, 0, -0.3); g.add(spin);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; Cy(spin, 0.012, 0.012, 0.66, gd, Math.cos(a) * 0.044, Math.sin(a) * 0.044, -0.33, Math.PI / 2, 0, 0, 8); }
  for (const z of [-0.05, -0.36, -0.64]) Cy(spin, 0.064, 0.064, 0.03, gm, 0, 0, z, Math.PI / 2, 0, 0, 14);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: doorFlashTex1(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  flash.position.set(0, 0, -1.0); flash.visible = false; g.add(flash);
  const muz = new THREE.Object3D(); muz.position.set(0, 0, -0.98); g.add(muz);
  const eject = new THREE.Object3D(); eject.position.set(0.1, -0.06, 0.0); g.add(eject);
  // the grips at the back, a gloved hand on each, sleeves running back out of sight
  for (const s of [-1, 1]) { Cy(g, 0.017, 0.017, 0.16, gd, s * 0.13, -0.02, 0.24); B(g, 0.1, 0.022, 0.022, gm, s * 0.07, 0.05, 0.22); B(g, 0.1, 0.022, 0.022, gm, s * 0.07, -0.09, 0.22);
    B(g, 0.075, 0.115, 0.09, glove, s * 0.13, -0.02, 0.255, 0, 0, s * 0.12); B(g, 0.05, 0.03, 0.06, glove, s * 0.105, 0.035, 0.215, 0.4, 0, 0);
    const sl = Cy(g, 0.045, 0.055, 0.42, sleeve, s * 0.19, -0.1, 0.47, 1.25, 0, s * -0.35, 10); sl.castShadow = false; }
  B(g, 0.025, 0.02, 0.03, new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.6 }), 0.13, 0.065, 0.24); // the fire button under the right thumb
  // the belt: a chute of links from the left of the receiver curving down to the can by the door sill
  for (let i = 0; i < 8; i++) { const t = i / 7; B(g, 0.07, 0.04, 0.05, i % 2 ? od : gd, -0.1 - t * 0.08, -0.04 - t * t * 0.5, 0.02 + t * 0.1, t * 0.9, 0, -0.3 - t * 0.4); }
  B(g, 0.06, 0.03, 0.04, brass, -0.1, -0.02, 0.0);
  // the yoke and the pintle arm going down from the cradle
  B(g, 0.05, 0.3, 0.06, gm, 0, -0.22, 0.04); B(g, 0.2, 0.04, 0.08, gm, 0, -0.08, 0.04);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  return { g, spin, flash, muz, eject };
}

/* the K4 as we see it on the door pintle: a squat receiver with its feed cover, the short barrel with a slotted flash hider, the ladder
   sight, spade grips with the butterfly trigger in our gloved hands, the belt of 40 mm rounds (gold noses) coming up out of the can
   on the left. The receiver, barrel, grips and hands sit on a recoiling slide (rec) */
/* the K4 on a helicopter's open left door (북쪽으로's door gun; 남쪽으로's is bolted to the airframe itself, bhDoorK4): shown while we sit at the
   door holding 'doorgl'. Its pivot is a fixed point of the airframe (found once, from where it hangs in front of us), so it rides the
   cabin's bank and pitch with the floor instead of floating with the view; it still swings to where we look. Each round kicks the
   receiver back on its cradle; a wisp from the muzzle after a burst. Leaves the camera when the mission ends (missionView) */
const _aglV = new THREE.Vector3(), _aglQ = new THREE.Quaternion(), _aglP = new THREE.Vector3();
function doorAGL(root) {
  const GUN = m10DoorAGL(), tok = G.token; let mount = null; const riding = () => P.ride && P.ride.obj === root;
  G.updaters.push((dt) => { if (G.token !== tok || G.mode === 'menu') { if (GUN.g.parent) camera.remove(GUN.g); return true; }
    const on = riding() && curId() === 'doorgl' && !G.cut && P.alive; GUN.g.visible = on; if (!on) return;
    const k = G.aglKick || 0; GUN.rec.position.z = 0.055 * k * k; GUN.rec.rotation.x = 0.04 * k; G.aglKick = Math.max(0, k - dt * 9); GUN.flash.visible = k > 0.72; if (GUN.flash.visible) { GUN.flash.rotation.z = rand(0, TAU); const q = rand(0.8, 1.3); GUN.flash.scale.set(q, q, q); }
    G.extMuzzle = () => GUN.muz.getWorldPosition(v3());
    const sinceShot = G.time - (G.pShotT ?? -9); if (sinceShot > 0.3 && sinceShot < 2 && rnd() < 0.12) { const m = GUN.muz.getWorldPosition(v3()), v = P.ride.vel || v3(); particle({ x: m.x, y: m.y, z: m.z, vx: v.x, vy: 0.4, vz: v.z, life: 1.2, size: 0.15, size1: 0.7, alpha: 0.25, color: [0.7, 0.7, 0.7], drag: 1 }); } });
  G.camHook = () => { if (G.token !== tok) { G.camHook = null; if (GUN.g.parent) camera.remove(GUN.g); return; } if (!riding() || curId() !== 'doorgl') { GUN.g.visible = false; return; } if (!GUN.g.visible) return;
    camera.updateMatrixWorld(); root.updateMatrixWorld();
    if (!mount) { const sc = root.scale.x, eh = camera.position.distanceTo(P.pos) / sc, S0 = P.ride.off; mount = v3(S0[0] - 0.56 / sc, S0[1] + eh - 0.47 / sc, S0[2] - 0.1 / sc); } /* from the seat facing the left door (local -x): half a metre out, below the eye */
    /* the pintle swings with where we look (up to 75 degrees either side of straight out of the door), so looking back at something the
       gun comes round with us instead of being left at the door */
    const fl = camera.getWorldDirection(_aglV).applyQuaternion(root.getWorldQuaternion(_aglQ).invert()); let a = Math.atan2(fl.z, -fl.x); a = clamp(a, -1.3, 1.3);
    const vx = -Math.cos(a), vz = Math.sin(a), sc = root.scale.x, eh0 = mount.y, S0x = P.ride.off[0], S0z = P.ride.off[2];
    const mp = _aglP.set(S0x + vx * 0.56 / sc + (-vz) * 0.1 / sc, eh0, S0z + vz * 0.56 / sc + vx * 0.1 / sc);
    const w = root.localToWorld(mp), l = camera.worldToLocal(w), firing = G.time - (G.pShotT || -9) < 0.14;
    GUN.g.position.set(l.x + (firing ? rand(-0.005, 0.005) : 0), l.y + (firing ? rand(-0.005, 0.005) : 0), l.z + (firing ? 0.012 : 0)); };
  return GUN;
}
function m10DoorAGL(par = null) { /* par: built onto an airframe instead of hung before the camera */
  const M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), gm = M(0x3a3d36, 0.5, 0.55), gd = M(0x1d1e1c, 0.55, 0.5), od = M(0x4d5238, 0.85, 0.1),
    glove = M(0x2a2a26, 0.9, 0), sleeve = M(0x55593f, 0.95, 0), brass = M(0xa9863a, 0.35, 0.75), olive = M(0x5a5f3e, 0.6, 0.2);
  const g = new THREE.Group(); g.position.set(0.1, -0.4, -0.62); g.rotation.set(0.06, -0.04, 0); g.scale.setScalar(0.78); g.visible = false; if (par) par.add(g); else { g.userData.missionView = true; camera.add(g); } /* 0.78: at full size it hid too much of the view (2026-12-17 user) */ /* the K4 is squat: higher and further out than the M134 was, so its receiver, sight and our hands are in view */
  const rec = new THREE.Group(); g.add(rec);
  const B = (p, w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); p.add(me); return me; };
  const Cy = (p, r0, r1, h, m, x, y, z, rx = 0, ry = 0, rz = 0, n = 14) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); p.add(me); return me; };
  // receiver: the body, the feed cover hinged at the front, the feed tray on the left, charging handles on both sides, rivets
  B(rec, 0.22, 0.17, 0.52, gm, 0, 0, 0); B(rec, 0.235, 0.05, 0.4, gd, 0, 0.11, 0.03); B(rec, 0.2, 0.025, 0.06, gd, 0, 0.13, -0.17);
  B(rec, 0.07, 0.07, 0.16, gd, -0.145, 0.02, -0.02); for (const sd of [-1, 1]) { B(rec, 0.04, 0.035, 0.1, gd, sd * 0.13, -0.035, 0.12); Cy(rec, 0.016, 0.016, 0.06, gd, sd * 0.175, -0.035, 0.16, 0, 0, Math.PI / 2, 8); }
  for (const z of [-0.18, -0.06, 0.06, 0.18]) for (const sd of [-1, 1]) Cy(rec, 0.008, 0.008, 0.01, gd, sd * 0.112, 0.04, z, 0, 0, Math.PI / 2, 6);
  // barrel and flash hider with its slots, the ring where it locks in
  Cy(rec, 0.062, 0.062, 0.05, gd, 0, 0.01, -0.28, Math.PI / 2); Cy(rec, 0.042, 0.045, 0.38, gm, 0, 0.01, -0.48, Math.PI / 2);
  const fh = Cy(rec, 0.058, 0.052, 0.13, gd, 0, 0.01, -0.73, Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; B(rec, 0.012, 0.012, 0.09, M(0x050505, 1, 0), Math.cos(a) * 0.055, 0.01 + Math.sin(a) * 0.055, -0.73); }
  // the ladder sight on the left of the cover
  B(rec, 0.012, 0.09, 0.012, gd, -0.08, 0.18, -0.05); B(rec, 0.012, 0.09, 0.012, gd, -0.08, 0.18, 0.0); for (const y of [0.15, 0.18, 0.21]) B(rec, 0.016, 0.006, 0.06, gd, -0.08, y, -0.025); B(rec, 0.02, 0.02, 0.012, gd, -0.08, 0.17, -0.24);
  // spade grips, the butterfly trigger, gloved hands and sleeves
  for (const sd of [-1, 1]) { Cy(rec, 0.019, 0.019, 0.17, gd, sd * 0.15, -0.01, 0.33); B(rec, 0.12, 0.024, 0.024, gm, sd * 0.085, 0.06, 0.3); B(rec, 0.12, 0.024, 0.024, gm, sd * 0.085, -0.085, 0.3);
    B(rec, 0.08, 0.12, 0.095, glove, sd * 0.15, -0.01, 0.345, 0, 0, sd * 0.12); B(rec, 0.055, 0.032, 0.065, glove, sd * 0.12, 0.045, 0.305, 0.4, 0, 0);
    const sl = Cy(rec, 0.046, 0.056, 0.44, sleeve, sd * 0.21, -0.09, 0.57, 1.25, 0, sd * -0.35, 10); sl.castShadow = false; }
  B(rec, 0.11, 0.035, 0.02, gd, 0, 0.0, 0.29, 0.3, 0, 0);
  // the can on the left of the cradle and the belt: linked rounds, brass cases, gold-banded noses, rising into the feed tray
  B(g, 0.16, 0.26, 0.32, olive, -0.3, -0.26, 0.04); B(g, 0.17, 0.02, 0.33, gd, -0.3, -0.125, 0.04); B(g, 0.03, 0.05, 0.08, gd, -0.385, -0.2, 0.04);
  for (let i = 0; i < 7; i++) { const t = i / 6, x = -0.27 + t * 0.12, y = -0.11 + t * 0.12, z = 0.02 - t * 0.03; Cy(g, 0.021, 0.021, 0.07, brass, x, y, z, 0, 0, Math.PI / 2 - 0.5 * (1 - t), 10); Cy(g, 0.019, 0.012, 0.05, od, x + 0.055, y + 0.03 * (1 - t), z, 0, 0, Math.PI / 2 - 0.5 * (1 - t), 10); B(g, 0.05, 0.012, 0.06, gd, x, y - 0.02, z); }
  // the cradle and the pintle going down
  B(g, 0.05, 0.3, 0.06, gm, 0, -0.24, 0.05); B(g, 0.28, 0.04, 0.1, gm, 0, -0.1, 0.05); for (const sd of [-1, 1]) B(g, 0.03, 0.1, 0.12, gm, sd * 0.13, -0.06, 0.05);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: doorFlashTex2(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  flash.position.set(0, 0.01, -0.86); flash.visible = false; rec.add(flash);
  const muz = new THREE.Object3D(); muz.position.set(0, 0.01, -0.82); rec.add(muz);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  return { g, rec, flash, muz };
}

/* the cabin we sit in: a metal floor, ribbed walls, the bulkhead with the cockpit and two pilots beyond it, the open left door,
   the squad on the bench along the right wall facing the door. Built in metres in a group that undoes the aircraft's 1.5 scale.
   The outer shell is hidden while we are inside, shown again once we are off */
function m10DoorCabin(H) {
  const g = new THREE.Group(); g.scale.setScalar(1 / 1.5); H.m.root.add(g); const body = H.m.root.children[0];
  const FL = -1.8, CE = FL + 1.62, DX = -1.58;
  const M = (c, r = 0.85, m = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const wall = M(0x6f756c), wallD = M(0x50554e), floor = M(0x2a2c2b, 0.9, 0.2), pad = M(0x2c2e2b, 1), frame = M(0x55594f, 0.6, 0.35), black = M(0x1e2021), seatM = M(0x4a5236, 0.95), strap = M(0x7a6a3a, 0.9);
  const glass = new THREE.MeshStandardMaterial({ color: 0x9ab0b8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.1, depthWrite: false });
  const B = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); g.add(me); return me; };
  // floor with tie-down rails, the ceiling with its padding, cable trays and the dome light
  B(3.2, 0.06, 4.6, floor, 0, FL - 0.03, 0.3); for (const x of [-0.9, 0, 0.9]) B(0.05, 0.02, 4.4, frame, x, FL + 0.01, 0.3);
  B(3.2, 0.06, 4.6, pad, 0, CE + 0.03, 0.3); for (const x of [-0.6, 0.6]) B(0.12, 0.05, 4.2, black, x, CE - 0.03, 0.3);
  const dome = B(0.22, 0.03, 0.22, new THREE.MeshBasicMaterial({ color: 0xe8f0ff, toneMapped: false }), 0.3, CE - 0.02, 0.6);
  // right wall: ribs and two windows; rear wall; the left wall either side of the door opening, the door sill
  for (let z = -1.4; z <= 2.3; z += 0.62) B(0.08, 1.6, 0.07, frame, 1.53, FL + 0.8, z);
  B(0.05, 1.62, 4.6, wall, 1.58, FL + 0.81, 0.3); for (const z of [-0.4, 1.0]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), glass); w.position.set(1.55, FL + 1.12, z); w.rotation.y = -Math.PI / 2; g.add(w); B(0.03, 0.5, 0.58, black, 1.555, FL + 1.12, z); }
  B(3.2, 1.62, 0.06, wallD, 0, FL + 0.81, 2.55);
  B(0.05, 1.62, 0.55, wall, DX, FL + 0.81, -1.35); B(0.05, 1.62, 0.85, wall, DX, FL + 0.81, 2.12);
  for (const z of [-1.08, 1.7]) B(0.1, 1.62, 0.1, frame, DX, FL + 0.81, z); B(0.1, 0.08, 2.8, frame, DX, CE - 0.04, 0.3); B(0.14, 0.05, 2.8, black, DX, FL + 0.02, 0.3);
  // the bulkhead to the cockpit, with its opening; the pilots, the panel glow and the windscreen past them
  B(1.0, 1.62, 0.06, wallD, -1.05, FL + 0.81, -1.62); B(1.0, 1.62, 0.06, wallD, 1.05, FL + 0.81, -1.62); B(1.1, 0.4, 0.06, wallD, 0, CE - 0.2, -1.62);
  B(2.6, 0.45, 0.25, black, 0, FL + 0.85, -3.6, -0.35); const lit = new THREE.MeshBasicMaterial({ color: 0x40e090, toneMapped: false });
  for (const x of [-0.9, -0.45, 0.45, 0.9]) B(0.32, 0.24, 0.02, lit, x, FL + 0.9, -3.47, -0.35);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), glass); w.position.set(s * 0.65, FL + 1.55, -3.95); w.rotation.x = 0.5; g.add(w); }
  for (const [x, nm] of [[-0.65, null], [0.65, null]]) { const m = makeSoldierMesh('rok'); m.root.position.set(x, FL - 0.35, -2.75); poseSoldier(m, { crouch: 1, aim: 0, moving: false }, 1); g.add(m.root); B(0.6, 0.1, 0.55, seatM, x, FL + 0.42, -2.7); B(0.6, 0.9, 0.1, seatM, x, FL + 0.9, -2.42); }
  // the bench along the right wall, the gunner's seat behind us, the ammo can by the gun, straps hanging
  B(0.5, 0.08, 3.4, seatM, 1.25, FL + 0.45, 0.4); for (let z = -1.0; z <= 1.9; z += 0.7) B(0.04, 0.45, 0.04, frame, 1.05, FL + 0.22, z);
  B(0.5, 0.08, 0.5, seatM, -0.55, FL + 0.42, 0.9); B(0.5, 0.7, 0.08, seatM, -0.55, FL + 0.8, 1.15);
  B(0.3, 0.32, 0.45, M(0x4d5536), DX + 0.35, FL + 0.16, 0.2);
  for (let z = -0.8; z <= 2.0; z += 0.55) B(0.03, 0.4, 0.03, strap, 0.95, CE - 0.22, z, 0, 0, rand(-0.15, 0.15));
  hostLamp(g, 0xe8eef4, 0.9, 4, 1.6, 0.3, CE - 0.25, 0.6);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  // the squad: three on the bench facing the door, the section leader crouched forward by the door with a hand on the strap
  const sq = [['han', '한지운 하사', 1.18, -0.5, Math.PI / 2], ['lee', '리선우 병장', 1.18, 0.4, Math.PI / 2], ['park', '박도현 중위', -0.85, -0.9, 1.1]];
  const pup = sq.map(([key, name, x, z, yaw], i) => { const m = makeSoldierMesh('rok', { face: faceOf(name) }); m.root.position.set(x, FL + (key === 'park' ? -0.38 : -0.28), z); m.root.rotation.y = yaw; poseSoldier(m, { crouch: 1, aim: key === 'park' ? 0.3 : 0, moving: false }, 1); m.root.traverse((o) => { if (o.isMesh) o.castShadow = false; }); g.add(m.root); return { key, name, m, x, z, yaw, ph: rand(0, TAU), base: m.root.position.y }; });
  const tok = G.token;
  G.updaters.push((dt) => { if (G.token !== tok || !H.alive) return true; const r = !!(P.ride && P.ride.obj === H.m.root); if (body && body.userData.shL !== r) { body.userData.shL = r; body.traverse((o) => { if (o.isMesh) { if (r) o.layers.set(1); else o.layers.set(0); } }); } g.visible = r; dome.visible = r;
    for (const p of pup) { if (p.gone || p.out) continue; const t = G.time + p.ph; p.m.root.rotation.z = Math.sin(t * 1.3) * 0.02 - (G.m11H && G.m11H.roll ? G.m11H.roll * 0.25 : 0); if (p.m.head) p.m.head.rotation.y = Math.sin(t * 0.37) * 0.35; } });
  return { g, pup, FL, DX, seat: [-0.74, -1.513, 0.2] }; /* close in on the sill, so the door frame sits at the edges of the view */
}

/* the crossing: we are one of many. Black Hawks in layers between us, the bridge and the far bank, low in the haze over broken water, no two at the
   same height, distance or beat; the rail bridge downstream is burning behind them. Over the north bank they rise and part, each to its own work */
function m10Fleet(S) {
  const H = G.m11H, tok = G.token, L = [[-34, 21, -48, 0], [-52, 27, 34, 0], [-24, 30, -104, 0], [-196, 25, -22, -1], [-226, 31, -76, -1], [-214, 22, 48, -1], [-262, 36, 6, -1], [-300, 27, -58, -1], [-330, 40, -120, -1], [-352, 30, 40, -1], [-410, 38, -20, -1], [-455, 46, -90, -1], [38, 34, -150, 1], [96, 27, -205, 1]];
  const E = L.map(([x, alt, dz, side], i) => { const m = makeBlackHawkMesh('rok', i < 6 ? 'full' : 'crew'); m.root.rotation.order = 'YXZ'; G.world.add(m.root); m.root.traverse((o) => { if (o.isMesh) o.castShadow = false; }); const X = H.pos.x + x - (side < 0 ? 0 : 0); return { m, root: m.root, x: X, alt, dz, side, ph: i * 2.37, f: 0.16 + (i * 0.37 % 1) * 0.13, yaw: 0, v: v3(), p: v3(X, alt, H.pos.z + dz), go: 0, i }; });
  G.m10Fl = E; const t0 = G.time, z0 = H.pos.z; let zs = H.pos.z, vz = 0;
  G.updaters.push((dt) => { if (G.token !== tok) { return true; } if (G.mode !== 'play' || dt <= 0) return; vz = damp(vz, clamp((H.pos.z - zs) * 0.6, -48, 0), 1.2, dt); zs += vz * dt; let left = 0; const t = G.time;
    for (const e of E) { if (e.off) continue; left++; const turn = zs + e.dz < -720 - (e.i % 4) * 26; if (turn) e.go += dt; const g = smooth(clamp(e.go / 9, 0, 1)), sd = e.side < 0 ? -1 : e.side > 0 ? 1 : e.i % 2 ? 1 : -1;
      const w = e.p.clone(); e.dx = (e.dx || 0) + sd * g * (30 + (e.i * 7) % 16) * dt; e.up = lerp(0, 34 + (e.i * 13) % 30, g); e.fz = (e.fz || 0) + (vz - vz * 1) * dt - g * ((e.i * 11) % 26 - 6) * dt;
      e.p.set(e.x + e.dx + Math.sin(t * e.f + e.ph) * 5, e.alt + e.up + Math.sin(t * e.f * 1.7 + e.ph * 2) * 1.7, zs + e.dz + e.fz + Math.sin(t * e.f * 0.8 + e.ph * 3) * 9);
      const vx = (e.p.x - w.x) / dt, vv = Math.min(-0.5, (e.p.z - w.z) / dt); e.yaw += angDiff(e.yaw, Math.atan2(-vx * 0.8, -vv)) * Math.min(1, dt * 0.8); const A = heliFeel(e, e.p, dt, {}); e.root.position.set(e.p.x, e.p.y + A.dy, e.p.z + A.lat); e.root.rotation.set(A.pitch - 0.05, e.yaw, A.roll); if (e.m.rotor) e.m.rotor.rotation.y += dt * 27; if (e.m.tail) e.m.tail.rotation.x += dt * 60;
      if (e.p.y < 28 && !e.go && Math.random() < dt * 9) { const a = Math.random() * TAU, r = rand(5, 10); particle({ x: e.p.x + Math.cos(a) * r, y: HG.water + 0.4, z: e.p.z + Math.sin(a) * r, vx: Math.cos(a) * 7, vy: rand(0.6, 1.8), vz: Math.sin(a) * 7, life: rand(0.9, 1.7), size: 1.4, size1: 4.6, alpha: 0.2, drag: 1.4, color: [0.74, 0.78, 0.8] }); }
      if (e.go > 5 && e.p.distanceTo(camera.position) > 1500) { e.off = true; e.root.removeFromParent(); } } if (!left) return true; });
  /* what is blown off the bridge goes under: it settles by the nose and is gone, only the smoke stands a while */
  G.updaters.push((dt) => { if (G.token !== tok) return true; for (const v of G.vehicles) { if (v.alive || v.air || v.pos.z > -4 || v.pos.z < -900 || v.pos.y > HG.water + 1.6) continue; v.sunk = (v.sunk || 0) + dt; v.pos.y -= dt * Math.min(1.1, v.sunk * 0.5); v.m.root.position.y = v.pos.y; v.m.root.rotation.x += dt * 0.05; if (v.sunk > 7) v.m.root.visible = false; } });
  /* our own wash on the river */
  G.updaters.push((dt) => { if (G.token !== tok) return true; if (H.pos.y > 27 || H.pos.z < -880 || H.pos.z > 0) return; if (Math.random() < dt * 34) { const a = Math.random() * TAU, r = rand(4, 13); particle({ x: H.pos.x + Math.cos(a) * r, y: HG.water + 0.3, z: H.pos.z + Math.sin(a) * r - 3, vx: Math.cos(a) * 9, vy: rand(0.6, 2.2), vz: Math.sin(a) * 9, life: rand(0.7, 1.5), size: 0.9, size1: 3.8, alpha: 0.24, drag: 1.3, color: [0.8, 0.84, 0.86] }); } });
  /* what burns behind them: the rail bridge, a barge on the shoal, the bank */
  for (const [x, y, z, w, h] of [[-128, 5, -250, 12, 170], [-150, 5, -520, 15, 210], [-132, 5, -770, 11, 150], [-430, -8, -330, 13, 150], [-560, 2, -860, 22, 280], [60, 2, -1010, 14, 190]]) { ygSmoke(x, y, z, { w, h, flames: 4, n: 22 }); if (w < 16) addEmitter(v3(x, y + 1, z), 'fire', 2.6, 16); }
  for (const [x, z, r] of [[-70, -300, 0.5], [-205, -610, -0.7]]) { const B = kgBag(), g = new THREE.Group(); g.position.set(x, HG.water - 0.5, z); g.rotation.set(0.1, r, 0.16); B.color(0x3a3f40).box(0, 0.8, 0, 7, 2.2, 26).color(0x2b2f30).box(0, 2.6, 7, 5, 2.4, 6).color(0x4a2a1c).box(0, 1.95, -4, 6.4, 0.12, 14).color(0x33383a).bar(v3(0, 3.6, 7), v3(0.6, 8, 7.6), 0.2, 0.2); B.mesh(kgWoodMat(), g); G.world.add(g); addEmitter(v3(x, HG.water + 2.4, z), 'fire', 1.8, 14); addEmitter(v3(x, HG.water + 5, z), 'smoke', 2.4, 2); }
}

/* the aircraft: one controller for the whole ride. 'follow' keeps station east of the column's lane, door looking across the avenue;
   'goto' flies to F.tgt — hard acceleration, braking that flares the nose up, bank into the turns, and (F.face) a pedal turn that
   swings the open door onto a point. The gunner's view turns, pitches and rolls with the cabin */
function m10Air(S, z0) {
  const H = new Vehicle('heli', z0 < 0 ? 100 : 28, z0 < 0 ? z0 - 5 : z0 + 50, { team: 'ally', armed: false, invuln: true, speed: 0, bob: false, manual: true, men: 'crew' }); /* flown and posed here, not by Vehicle */ bhRide(H.m); H.m.root.rotation.order = 'YXZ';
  H.pos.y = z0 < 0 ? 17 : Math.max(30, hgTop(H.pos.x, H.pos.z, 24) + 9); /* clear of the block beside it: at 30 m it could begin in its wall and be shoved up out of it */ H.yaw = 0; H.q = -H.pos.z; H.m.root.position.copy(H.pos);
  const C = m10DoorCabin(H); let GUN = null;
  const F = G.m10Fly = { mode: 'follow', side: 28, alt: 30, /* 2026-12-17: 16 m / 26 m was too close over the column to see anything (user); the old place, only nearer the bridge over the river (below) */ tgt: H.pos.clone().setY(0), face: null, yaw: null, vmax: 24, acc: 6, turn: 0.9, land: false };
  /* flown by the shared autopilot (07d-flight flyAuto, 9-4 step 7-2): this script only says where to be, how high, how fast and what the door looks at */
  H.root = H.m.root; H.pose = flyVehPose; H.cp = H.pos.clone();
  G.heliT = { z: z0, follow: true, alt: 30, x: 0 }; G.m11H = H; G.m10C = C;
  let rivS = z0 < 0 ? 1 : 0, rivLook = 0, slow = -1090; let lastYaw = H.yaw, voice = null; const tok = G.token;
  G.updaters.push((dt) => {
    if (G.token !== tok || G.mode === 'menu') { if (voice) voice.stop(); G.rideRoll = 0; G.rideFar = 0; G.rideMiss = false; return true; }
    if (!H.alive || dt <= 0 || G.mode !== 'play') return;
    const T = G.heliT; H.q = hgQ(H.pos, H.q);
    if (F.mode === 'follow') { /* over the river it swings out east and flies along the water beside 한강대교, door on the column crossing it; back over the avenue on the north bank */
      const riv = smooth(clamp((220 - T.z) / 200, 0, 1)) * smooth(clamp((T.z + 1000) / 180, 0, 1)); rivS = damp(rivS, riv, 0.8, dt);
      /* the column's place is read four times a second; between readings the slot moves on at its speed. Stepping, it looked like a new, standing goal each time, and the autopilot braked for it all the way over the river */
      { const w = (G.colV || []).find((v) => v.alive); F.zs = F.zs == null || Math.abs(F.zs - T.z) > 60 ? T.z : F.zs - (w && T.follow ? Math.hypot(w.vel.x, w.vel.z) : 0) * dt + (T.z - F.zs) * Math.min(1, dt * 1.5); }
      if (F.zs < -1090) slow = Math.max(-1190, slow - 7 * dt); /* there it goes on at a walk, nose first, never stopping to drift about */
      const p = hgPath(-Math.max(F.zs - 55 * rivS /* over the river level with the lead tank, so what stands in its way is out of the door */, slow) /* no further up the avenue than the crossroads: past it the blocks send it round behind the column's back */, F.side + 72 * rivS + (T.x || 0) + 5 * Math.sin(G.time * TAU / 38)); F.tgt.set(p.x, 0, p.z); F.vmax = 42; F.acc = 9; F.lat = 36; /* sideways too: it fell a hundred metres behind the column, door on it */ F.track = true; F.weave = 0.25; F.yaw = p.yaw; F.alt = Math.max(lerp(T.alt, 17, rivS), m10NearRoof(H.pos.x, H.pos.z) + 7); /* low over the water: the horizon, not the ground, fills the door; over the avenue above the nearest roof it watches */
      F.face = null; /* the nose stays the way we go: what is to be seen is brought into the door by where we fly (the slot below), never by turning on the spot (user, 2027-01-01) */ }
    if (rivS > 0.3 && !rivLook && P.ride && P.ride.obj === H.m.root) rivLook = G.time; if (rivLook && G.time - rivLook < 2.4) P.pitch = damp(P.pitch, -0.05, 1.8, dt); /* the gunner lifts his eyes to the river as it opens up */
    H.rollAdd = (T.roll || 0) * 0.5; const riding = P.ride && P.ride.obj === H.m.root;
  });
  /* the view goes round and leans with the cabin, as at Goseong */
  H.root.userData.m7heli = true;
  H.onPose = () => { if (P.ride && P.ride.obj === H.m.root) { P.yaw += angDiff(lastYaw, H.yaw); P.yawLim = [H.yaw + Math.PI / 2, 1.0]; P.pitch = clamp(P.pitch, -1.25, 0.4); heliView(H.pitch, H.yaw, H.roll); G.extMuzzle = () => GUN.muz.getWorldPosition(v3()); } else if (G.camTilt && !P.ride) G.camTilt = null; lastYaw = H.yaw; };
  flyAuto(H, F, { around: true });
  P.ride = { obj: H.m.root, off: C.seat, frame: true, vel: H.vel }; /* vel: the grenade's sight allows for our own speed */ P.yaw = H.yaw + Math.PI / 2; P.pitch = -0.12; P.noFire = false;
  GUN = doorAGL(H.m.root); /* the K4 on its door mount (shared with 남쪽으로's 수리온) */
  for (const w of ['rifle', 'sniper', 'pistol']) S.take(w); S.give('doorgl');
  G.airQuiet = G.token; G.hitMul = 0.35; G.rideFar = 110; G.rideMiss = true; /* their riflemen never hit us up here (2026-12-17 user): it only looks like it */ S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2) P.hp = Math.min(100, P.hp + 6); });
  // the column below: two K2s and two K808s on the northbound carriageway
  const colV = [];
  const add = (x, z, k2) => { const v = k2 ? new Vehicle('tank', x, z, { team: 'ally', k2: true, armed: true, invuln: true, speed: 20, reload: 5, range: 140, accurate: true })
      : S.allyBMP(x, z, 0, { k808: true, real: true, invuln: true, speed: 20, sam: false, rpg: false });
    v.o.yieldPeople = false; v.o.yFn = () => 0; v.lane = x; v.pathQ = []; v.path = []; v.baseSpeed = 16;
    for (let q = -z + 15; q < HQ0 + RT.total - 70; q += 12) { const p = hgPath(q, x); v.path.push(v3(p.x, 0, p.z)); v.pathQ.push(q); }
    v.pi = 0; v.q = -z; v.rank = colV.length; colV.push(v); return v; };
  rtInit(); add(-6.5, z0, true); add(-13, z0 + 18, false); add(-6.5, z0 + 36, true); add(-13, z0 + 54, false); add(-6.5, z0 + 72, true); add(-13, z0 + 90, false); add(-6.5, z0 + 108, true);
  G.colStop = z0 - 60; G.colV = colV; m10Escorts(z0);
  S.every(0.25, () => { for (const v of colV) if (v.alive) { v.q = hgQ(v.pos, v.q); v.stopped = -v.q < G.colStop + v.rank * 18 || colV.some((w) => w !== v && w.alive && w.q > v.q && w.q - v.q < (w.lane === v.lane ? 19 : 11)); }
    const al = colV.filter((v) => v.alive); G.colFront = al.length ? Math.min(...al.map((v) => -v.q)) : G.colStop; if (G.heliT.follow) G.heliT.z = G.colFront + 50; });
  return H;
}
function m10ColSpeed(s) { for (const v of G.colV || []) if (v.alive) v.speed = s; }

/* ---------- the railway north of 용산: blocks either side of the line (built with the map), the nests and guns put on them ---------- */
const m10RX = (z) => hrX(-143.5, z);
function m10RailZ() { rtInit(); const zSt = rtAt(RT.sSta).z; return { a: -1760, b: zSt + 160, st: zSt }; }
function m10RailTown() {
  const R = m10RailZ(), out = []; let n = 0;
  const free = (x, z, w, d) => { for (const c of G.colliders) if (c.max.y > 1.5 && c.max.x > x - w / 2 - 6 && c.min.x < x + w / 2 + 6 && c.max.z > z - d / 2 - 6 && c.min.z < z + d / 2 + 6) return false; return true; };
  for (let z = R.a + 40; z > R.st + 60; z -= rand(30, 42)) for (const side of [-1, 1]) {
    const off = side < 0 ? -rand(80, 94) : rand(50, 66), [x, zq2] = rlAt(z, off), w = rand(20, 30), d = rand(18, 26), h = clamp(hzH(x, z, rnd()), 13, 34);
    if (Math.abs(x - rtXatZ(zq2)) < 62 || !free(x, zq2, w, d) || rdHit(x, zq2, w, d, 0, true)) continue;
    const kind = rnd() < 0.35 && h > 22 ? 'apt' : 'mid'; hgBuilding(x, zq2, w, d, h, kind, kind === 'apt' ? { num: String(101 + (n % 9)) } : { shops: rnd() < 0.6, v: randi(0, 3), smoke: rnd() < 0.15 });
    out.push({ x, z: zq2, w, d, h, side }); n++;
  }
  G.m10Town = out;
}
/* a ZU-23-2 on a roof: crossed legs, the twin barrels on their cradle, two seats, a shield. It hoses tracers across the sky at us;
   shoot the gun itself (its box takes hits) or its crew */
function m10ZU(x, y, z, yaw) {
  const m = new THREE.MeshStandardMaterial({ color: 0x4f5638, roughness: 0.8, metalness: 0.2 }), md = new THREE.MeshStandardMaterial({ color: 0x2a2c2a, roughness: 0.5, metalness: 0.6 });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; G.world.add(g);
  const B = (p, w, h, d, mm, px, py, pz, rx = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); me.position.set(px, py, pz); me.rotation.x = rx; me.castShadow = true; p.add(me); return me; };
  B(g, 3.2, 0.12, 0.2, m, 0, 0.1, 0); B(g, 0.2, 0.12, 3.2, m, 0, 0.1, 0); B(g, 1.0, 0.5, 1.0, m, 0, 0.45, 0);
  const tur = new THREE.Group(); tur.position.y = 0.8; g.add(tur); B(tur, 1.2, 0.4, 0.9, m, 0, 0.15, 0); for (const s of [-1, 1]) B(tur, 0.45, 0.1, 0.45, md, s * 0.55, 0.0, 0.6);
  B(tur, 1.3, 0.7, 0.05, m, 0, 0.55, -0.5);
  const cr = new THREE.Group(); cr.position.set(0, 0.45, 0); tur.add(cr); for (const s of [-1, 1]) { B(cr, 0.16, 0.18, 1.1, md, s * 0.18, 0, -0.3); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), md); br.rotation.x = Math.PI / 2; br.position.set(s * 0.18, 0.02, -1.6); cr.add(br); }
  const U = { g, tur, cr, pos: v3(x, y + 1.3, z), hp: 40, alive: true, crew: [] };
  U.col = addCollider(x - 1.0, y, z - 1.0, x + 1.0, y + 1.6, z + 1.0, { move: false, ref: { onShot() { if (!U.alive) return; U.hp--; if (U.hp <= 0) m10ZUKill(U); } } });
  return U;
}
function m10ZUKill(U) {
  if (!U.alive) return; U.alive = false; explode(U.pos.clone(), { noPlayer: true, size: 2.4, dmg: 400, vdmg: 0, radius: 7 }); G.shake += 0.15;
  U.cr.rotation.x = -0.5; U.tur.rotation.z = 0.2; addEmitter(U.pos.clone(), 'fire', 1.0, 12, 40); addEmitter(U.pos.clone().add(v3(0, 1, 0)), 'smoke', 1.6, 2, 90);
  for (const a of U.crew) if (a.alive) a.hurt(9999, PT); removeCollider(U.col);
}
/* while its crew lives the gun swings onto us and fires bursts that walk past the cabin */
function m10ZUFire(S, U) {
  let cd = rand(1, 2), burst = 0, t = 0;
  G.updaters.push((dt) => { if (!U.alive || G.mode !== 'play') return !U.alive; const H = G.m11H; if (!H) return; t += dt;
    if (!U.crew.some((a) => a.alive)) { U.cr.rotation.x = damp(U.cr.rotation.x, 0.05, 1, dt); return; }
    const d = H.pos.distanceTo(U.pos); const wp = U.tur.getWorldPosition(v3()); const want = Math.atan2(-(H.pos.x - wp.x), -(H.pos.z - wp.z)) - U.g.rotation.y;
    U.tur.rotation.y += clamp(angDiff(U.tur.rotation.y, want), -1.6 * dt, 1.6 * dt); U.cr.rotation.x = damp(U.cr.rotation.x, clamp(Math.atan2(H.pos.y - wp.y, Math.hypot(H.pos.x - wp.x, H.pos.z - wp.z)), 0.05, 1.3), 3, dt);
    if (d > 650) return; cd -= dt; if (cd <= 0 && burst <= 0) { burst = rand(0.8, 1.4); cd = rand(1.4, 2.6); }
    if (burst > 0) { burst -= dt; if (rnd() < dt * 22) { const from = U.cr.localToWorld(v3(rand(-0.2, 0.2), 0, -2.7)); const side = Math.sin(t * 1.9) > 0 ? 1 : -1;
      const to = H.pos.clone().add(v3(side * rand(4, 9), rand(-3, 5), rand(-5, 5))); to.addScaledVector(v3().subVectors(to, from).normalize(), 160);
      tracer(from, to, [1, 0.5, 0.3], 640); hgMuzzle(from, 0.9); SFX.shot('flak', from); if (d < 220 && rnd() < 0.25) SFX.whiz(side * 0.6);
      if (rnd() < 0.05 && P.ride && d < 280) damagePlayer(4, from); } } });
}
/* a sandbagged MG nest on a roof, three men behind it */
function m10Nest(tag, x, y, z, face) {
  const sb = mat('m10Sand', { color: 0x8a7d5e, rough: 1 }); const yaw = Math.atan2(-(face.x - x), -(face.z - z));
  for (const [dx, dz, r] of [[0, -1.6, 0], [-1.6, -0.6, 1.2], [1.6, -0.6, -1.2]]) { const me = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.8), sb); const c = Math.cos(yaw), s = Math.sin(yaw); me.position.set(x + dx * c + dz * s, y + 0.38, z - dx * s + dz * c); me.rotation.y = yaw + r; me.castShadow = true; G.world.add(me); }
  const men = []; for (let i = 0; i < 5; i++) { const a = enemy(x + rand(-1.8, 1.8), z + rand(-1.8, 1.8), { tag, y, hold: true, view: 400, acc: 1.25, kind: i === 0 ? 'heavy' : 'rifle', crouch: i > 0 && rnd() < 0.5 }); a.yaw = yaw; men.push(a); }
  return men;
}

/* the run: the door is on the left, so every target is on the left (west) of the line. Dash up the line nose-first, bleed off speed
   and come to a hover abeam the roof, nose still up the line and the door square on it, sliding a little while the gun works; then
   the nose goes down and on to the next. Never a pedal turn or a circle. Two engagements bring an AA gun that makes the pilot jink */
/* enemy armour for the door gun (2026-12-17 user "기갑차량 더 추가"): parked where nothing stands (a free spot searched around the mark),
   turret on the column, tagged so its stretch waits for it. Never on the column's own carriageway */
function m10Armor(tag, type, x, z, o = {}) {
  const free = (px, pz) => G.groundAt(px, pz) > HG.water + 1 /* never on the river (user, 2027-01-01: a truck stood on the water) */ && !G.colliders.some((c) => c.max.y > 1.2 && px > c.min.x - 4 && px < c.max.x + 4 && pz > c.min.z - 4 && pz < c.max.z + 4) && m10FillTop(px, pz, 4) <= 0 && Math.abs(G.groundAt(px, pz) - G.groundAt(x, z)) < 2;
  let at = null; for (let r = 0; r <= 24 && !at; r += 3) for (let k = 0; k < 8 && !at; k++) { const a = k * TAU / 8, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if ((o.avoid ? !o.avoid(px, pz) : true) && free(px, pz)) at = [px, pz]; }
  if (!at) return null;
  const v = new Vehicle(type, at[0], at[1], { team: 'enemy', path: [[at[0], at[1] - 1]], speed: 0.6, armed: o.armed ?? (type !== 'truck'), range: o.range ?? 200, reload: 4, scale: 1.05, noDetour: true, spg: o.spg });
  v.m10tag = tag; return v;
}
function m10ArmorLeft(tag) { return G.vehicles.filter((v) => v.alive && v.m10tag === tag); }
async function m10RailRun(S) {
  const Rz = m10RailZ(), H = G.m11H, F = G.m10Fly, town = G.m10Town || [];
  G.m10Ln = null; G.m10Sst = m10StationArmor(S); /* out in front of 서울역, 1.5 km ahead and out of sight: firing as we come up the line */
  const roof = (b) => v3(b.x, roofAt(b.x, b.z) || b.h, b.z);
  // the engagements, south to north: the west-side building nearest each mark; 2, 4 and 6 also carry an AA gun
  const marks = [0.12, 0.27, 0.42, 0.56, 0.7, 0.84].map((f) => Rz.a + (Rz.st + 200 - Rz.a) * f);
  /* always further up the line than the last one: never back the way we came */
  let zPrev = 1e9; const used = new Set(), plan = marks.map((zm, i) => { let best = null, bd = 1e9; for (const b of town) { if (used.has(b) || b.side > 0 || b.z > zPrev - 130) continue; const d = Math.abs(b.z - zm); if (d < bd) { bd = d; best = b; } } if (best) { used.add(best); zPrev = best.z; } return best; }).filter(Boolean);
  /* one engagement every few frames while we are still over the avenue: all six with their armour in one frame stood the picture still for 45 ms */
  const engs = []; for (let i = 0; i < plan.length; i++) { const b = plan[i]; await S.wait(0.12); const p = roof(b), tag = 'rr' + i; const men = m10Nest(tag, p.x, p.y, p.z, v3(m10RX(b.z), 0, b.z)); let zu = null;
    if (i % 2 === 1) { const other = town.find((o) => o !== b && !used.has(o) && Math.abs(o.z - b.z) < 90 && o.side === b.side); const q = other ? (used.add(other), roof(other)) : p.clone().add(v3(0, 0, 4)); zu = m10ZU(q.x + 2, q.y, q.z + 2, 0); for (let k = 0; k < 2; k++) zu.crew.push(enemy(q.x + rand(-1, 1) + 2, q.z + 3.5 + k, { tag, y: q.y, hold: true, view: 400, kind: 'rifle', noShoot: true })); m10ZUFire(S, zu); }
    const vx = rlAt(b.z, -61)[0]; await S.wait(0.05); m10Armor(tag, ['bmp', 'tank', 'truck', 'bmp', 'tank', 'bmp'][i % 6], vx, b.z + rand(-12, 12)); /* and armour in the street below it, between the block and the line */
    await S.wait(0.05); m10Armor(tag, ['truck', 'bmp', 'bmp', 'truck', 'tank', 'bmp'][i % 6], rlAt(b.z + 46, -61)[0], b.z + 46);
    engs.push({ b, p, tag, men, zu }); }
  const calls = [['박도현 중위', '좌측 옥상, 기관총 진지! 쓸어버려!'], ['한지운 하사', '9시 방향 대공포! 저거부터 잡아!'], ['리선우 병장', '좌측 건물 옥상, 적 사수 다수입니다!'], ['리선우 병장', '대공포 또 있습니다! 10시 방향!'], ['박도현 중위', '왼쪽 옥상! 기관총!'], ['한지운 하사', '9시 대공포! 서한준, 갈겨!']];
  const done = ['진지 침묵!', '좋아, 정리됐다!', '대공포 격파!', '옥상 깨끗하다!', '다음!'];
  const lineYaw = (z) => Math.atan2(-(m10RX(z - 12) - m10RX(z)), 12); /* nose up the line, northbound */
  F.mode = 'goto'; F.track = F.noLead = false; F.weave = 1; F.lat = 0; G.heliT.follow = false;
  /* off the avenue onto the line (2026-12-17 user "경부선 쪽으로 빠질 때 너무 높게 올라간다"): west along the low blocks north of
     the 용산 towers, then onto the tracks, never over the 98-137 m towers by 용산역 */
  F.noRoute = true; /* one slanting line from the avenue to the tracks, past the tower at z -1455 by 40 m: with two marks and a way found round the tower it swung 40 degrees out and back (2027-01-01) */
  for (const w of [v3(m10RX(-1530) + 6, 0, -1530)]) { if (w.z > H.pos.z + 30) continue;
    F.face = null; F.yaw = null; F.vmax = 46; F.acc = 12; F.turn = 0.8; F.alt = 38; F.tgt.copy(w);
    await S.until(() => Math.hypot(H.pos.x - w.x, H.pos.z - w.z) < 100 || G.mode !== 'play'); } /* on to the next before it brakes for this one */
  /* the run (2026-12-17 user "다 잡아야 출발 말고, 대충 달리면서 다 쓸어버리게"): up the line without stopping, nose north, a little
     east of the tracks so the west-side roofs pass on the left, in the door. Each nest is called as it comes up; what we miss, the
     fast-movers and the column's guns take once we are past. Waypoints hop 120 m at a time, 240 m ahead */
  /* and men on the roofs between the nests, so that there is always somebody under the gun */
  const LQ = []; { let k = 0; for (const b of town) { if (used.has(b) || b.side > 0) continue; const E = engs.reduce((m, e) => Math.abs(e.b.z - b.z) < Math.abs(m.b.z - b.z) ? e : m, engs[0]); if (!E) break; const y = roof(b).y; for (let i = 0; i < 3 + (k % 2); i++) LQ.push(() => E.men.push(enemy(b.x + b.w * 0.5 - 1.4 - rand(0, 3), b.z + rand(-0.4, 0.4) * b.d, { tag: E.tag, y, hold: true, view: 300, kind: rnd() < 0.3 ? 'heavy' : 'rifle', crouch: rnd() < 0.5 }))); k++; } }
  for (const e of engs) for (let i = Math.round(8 * (G.menMul || 1) / 2.4); i > 0; i--) LQ.push(() => e.men.push(...m10Street(e.tag, e.b.z, 1))); /* and men in the street under each block */
  /* the nearest first, one a frame: all of them in one frame was a stall */ { const tok = G.token; G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') return true; if (dt > 0 && LQ.length) LQ.shift()(); return !LQ.length; }); }
  F.noRoute = true; F.face = null; F.yaw = null; F.vmax = 44; F.acc = 14; F.turn = 0.8; F.alt = 34; /* 24 -> 32 (2026-12-17 user "여전히 느려") */
  const zEnd = Rz.st + 450, put = () => { const z = Math.max(zEnd - 40, H.pos.z - 520); F.tgt.set(m10RX(z) + 6, 0, z); };
  put(); S.radio('헬릭스 2-1', '꽉 잡아라! 선로 따라 쭉 간다!', { dur: 2.2 });
  const st = engs.map(() => 0);
  await S.until(() => { if (G.mode !== 'play') return true;
    if (Math.hypot(H.pos.x - F.tgt.x, H.pos.z - F.tgt.z) < 360 && F.tgt.z > zEnd - 30) put();
    engs.forEach((E, i) => { const dz = H.pos.z - E.p.z; /* + : still ahead of us (north is -z) */
      if (st[i] === 0 && dz < 260) { st[i] = 1; S.radio(calls[i % calls.length][0], calls[i % calls.length][1], { dur: 2.2 }); E.men.forEach((a) => { a.marked = true; }); if (E.zu) E.zu.crew.forEach((a) => { a.marked = true; }); }
      if (st[i] === 1 && E.zu && E.zu.alive && dz < 110) { st[i] = 2; S.radio('헬릭스 2-1', '대공포 사격! 회피한다!', { dur: 1.8 }); const up = rand(8, 12); F.alt += up; G.heliT.roll = -0.18; S.later(1.4, () => { G.heliT.roll = 0; F.alt -= up; }); }
      if (st[i] < 3 && dz < -140) { st[i] = 3; const left = E.men.some((a) => a.alive) || (E.zu && E.zu.alive) || m10ArmorLeft(E.tag).length;
        if (left) S.later(rand(1.5, 3.5), () => { for (const a of E.men) if (a.alive) S.later(rand(0.1, 1.2), () => a.alive && a.hurt(9999, null)); if (E.zu && E.zu.alive) m10ZUKill(E.zu); for (const v of m10ArmorLeft(E.tag)) S.later(rand(0.3, 1.2), () => v.alive && v.hurt(1e6, 'explosive', null)); explode(E.p.clone().add(v3(0, 0.5, 0)), { noPlayer: true, size: 2, dmg: 400, vdmg: 0, radius: 7 }); });
        else S.radio(pick(['박도현 중위', '헬릭스 2-1']), done[i % done.length], { dur: 1.6 });
        if (i === engs.length - 2) G.m10Sync = true; } }); /* the column starts for 서울역 as we pass the last but one */
    return H.pos.z < zEnd; });
  engs.forEach((E, i) => { if (st[i] < 3) S.later(2, () => { for (const a of E.men) if (a.alive) S.later(rand(0.1, 1.2), () => a.alive && a.hurt(9999, null)); if (E.zu && E.zu.alive) m10ZUKill(E.zu); for (const v of m10ArmorLeft(E.tag)) S.later(rand(0.3, 1.2), () => v.alive && v.hurt(1e6, 'explosive', null)); }); });
  G.m10Sync = true; F.noRoute = false;
}
/* riflemen in the street below a nest's block, between it and the line: a few behind cars and doorways */
function m10Street(tag, z0, n) { const out = []; for (let i = 0; i < n; i++) { const [x, z] = rlAt(z0 + rand(-25, 25), -rand(52, 71)); if (G.colliders.some((c) => c.max.y > 1.2 && x > c.min.x - 0.6 && x < c.max.x + 0.6 && z > c.min.z - 0.6 && z < c.max.z + 0.6)) continue; out.push(enemy(x, z, { tag, view: 300, kind: rnd() < 0.3 ? 'heavy' : 'rifle', crouch: rnd() < 0.4 })); } return out; }
/* where a point lies along the avenue: the nearest q and the offset from the middle (+: right of the northbound way) */
function m10QLat(x, z, q0, q1) { let bq = q0, bd = 1e18, bl = 0; for (let q = q0; q <= q1; q += 4) { const p = rtAt(q), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; bq = q; bl = (x - p.x) * Math.cos(p.yaw) - (z - p.z) * Math.sin(p.yaw); } } return { q: bq, lat: bl }; }
/* the sweep up the avenue (2026-12-17 user "대로 따라 가면 될 걸 돌아간다", "다 쓸어버리는 통쾌함"): straight up it, a little right of
   the middle so the blocks and pavement on the left are in the door, nose always the way we go (no pedal turns); nothing waits for
   anything to die. o.lat(q) moves the line out (round 숭례문, the gate on the left); o.tick(q) runs as we go */
/* the clear line up the avenue: for every 10 m of it, the offset (within +-34 m of the middle) whose 14 m round is lowest — towers stand
   right at the kerb on both sides (서울역, 시청, 세종대로), and a fixed offset put us over them, climbing to 100 m+. Ties go to pref(q),
   a little right of the middle so the left side is in the door. Smoothed, built once per line */
function m10Line(pref) { const L = new Map(), q0 = Math.floor((RT.sSta - 700) / 10), q1 = Math.ceil(RT.total / 10);
  for (let i = q0; i <= q1; i++) { const q = i * 10, pf = pref(q); let best = pf, bc = 1e9; for (let l = -34; l <= 34; l += 2) { const p = rtAt(q, l), c = Math.max(skyB(p.x, p.z, 14), m10FillTop(p.x, p.z, 10)) + Math.abs(l - pf) * 0.12; if (c < bc - 0.01) { bc = c; best = l; } } L.set(i, best); }
  const S2 = new Map(); for (const [i] of L) { let s = 0, n = 0; for (let k = -4; k <= 4; k++) if (L.has(i + k)) { s += L.get(i + k); n++; } S2.set(i, s / n); }
  return (q) => { const f = q / 10, i = Math.floor(f), a = S2.get(i), b = S2.get(i + 1); return a === undefined ? pref(q) : b === undefined ? a : a + (b - a) * (f - i); }; }
async function m10Avenue(S, q1, o = {}) {
  const H = G.m11H, F = G.m10Fly; F.noRoute = true; F.face = null; F.yaw = null; F.vmax = o.v || 32; F.acc = 11; F.turn = 0.8; F.alt = o.alt || 34;
  const lat = o.lat || (G.m10Ln || (G.m10Ln = m10Line(() => 0))); let q = m10QLat(H.pos.x, H.pos.z, RT.sSta - 700, RT.total).q, qt = -1e9;
  let hop = 120; const put = () => { const bend = Math.abs(lat(q + 240) - lat(q)) > 12 || Math.abs(lat(q + 120) - lat(q)) > 6 || Math.abs(angDiff(rtAt(q).yaw, rtAt(Math.min(q1, q + 240)).yaw)) > 0.08; /* the avenue itself bending (서울역, 시청): a long chord cuts the inside corner into the blocks */ hop = o.near ? 60 : o.lat ? (bend ? 40 : 120) : bend ? 60 : 260; qt = Math.min(q1, q + (o.near ? 115 /* a slight bend all along: a 420 m chord cut ten metres into the blocks */ : o.lat ? (bend ? 80 : 240) : bend ? 115 : 420)); const p = rtAt(qt, lat(qt)); F.tgt.set(p.x, 0, p.z); }; /* where the line swings out (round 숭례문) shorter hops, or the chord cuts across the blocks */
  put();
  await S.until(() => { if (G.mode !== 'play') return true; q = m10QLat(H.pos.x, H.pos.z, q - 40, q + 260).q; if (o.tick) o.tick(q); if (o.vq) F.vmax = o.vq(q); if (o.altq) F.alt = o.altq(q);
    if (qt < q1 && Math.hypot(H.pos.x - F.tgt.x, H.pos.z - F.tgt.z) < hop) put(); return q >= q1 - (o.end ?? 25); });
  F.noRoute = false; return q;
}
/* their guns in front of 서울역 (2026-12-17 user "서울역 앞에 자주포"): self-propelled howitzers firing south over the city, tanks and a
   BMP among them, men across the plaza — on the left of the avenue, the station side, in the door as we come up */
function m10StationArmor(S) { const SS = RT.sSta, out = []; let due = 7;
  [[-70, -42, 'spg'], [-30, -55, 'spg'], [10, -40, 'spg'], [50, -52, 'spg'], [-50, -30, 'tank'], [30, -28, 'bmp'], [80, -35, 'tank']].forEach(([k, d, ty], i) => S.later(1.2 + i * 0.1, () => { due--;
    const p = rtAt(SS + k, d), v = m10Armor('sst', ty === 'spg' ? 'tank' : ty, p.x, p.z, { avoid: (px, pz) => Math.abs(m10QLat(px, pz, SS + k - 40, SS + k + 40).lat) < 20, armed: ty !== 'spg', spg: ty === 'spg' });
    if (v && ty === 'spg') { m7Spg(v); if (v.m.turret) v.m.turret.rotation.y = Math.PI + rand(-0.3, 0.3); } if (v) out.push(v); }));
  const tok = G.token; let n = 0; /* the howitzers fire in turn: flash, a gout of smoke, the round gone south out of sight */
  G.updaters.push(() => { if (G.token !== tok) return true; const al = out.filter((v) => v.alive && v.spg); if (!al.length) return !due; if (rnd() > 0.012 * al.length) return;
    const v = pick(al), b = v.m.barrel; if (!b) return; const mz = v.m.muzzle ? v.m.muzzle.getWorldPosition(v3()) : b.localToWorld(v3(0, 0, -4)), d = b.getWorldDirection(v3()).negate(); d.y = Math.max(d.y, 0.45); d.normalize();
    FX.muzzle && FX.muzzle(mz, d, 3.6); flashLight(mz.clone(), 0xffc070, 10); addEmitter(mz.clone(), 'smoke', 1.2, 10, 24); if (mz.distanceTo(camera.position) < 450 || ++n % 3 === 0) SFX.shot('cannon', mz); });
  return out; }

/* 서울역: the column comes up to the station as we come off the line. Its speed is set every quarter second so it gets there when we do */
async function m10MeetStation(S) {
  const H = G.m11H, F = G.m10Fly, SS = RT.sSta, colQ = HQ0 + SS - 70;
  G.colStop = zq(SS - 70); m10ColSpeed(22);
  /* over the rail yard south of the station without stopping, men coming out of the sheds; then onto the avenue (a waypoint south of the
     station first, so we turn onto it moving, never on the spot) and up it with the station and its guns on the left */
  { const zy = m10RailZ().st + 300, c = v3(m10RX(zy), 2, zy); m10Wave('yard', c, 70, 20); S.radio('한지운 하사', '서울역 남쪽 선로 구역, 적 병력 계속 나옵니다!', { dur: 2.4 }); }
  /* leaving the tracks 200 m sooner, slantwise over the low blocks: at the end of them it had to turn 70 degrees right and back again */ const w0 = rtAt(SS - 130, (G.m10Ln || (G.m10Ln = m10Line(() => 0)))(SS - 130)); F.noRoute = true; F.face = null; F.yaw = null; F.vmax = 30; F.acc = 10; F.alt = 36; F.tgt.set(w0.x, 0, w0.z);
  await S.until(() => Math.hypot(H.pos.x - w0.x, H.pos.z - w0.z) < 70 || G.mode !== 'play');
  const meet = rtAt(SS - 40, (G.m10Ln || (G.m10Ln = m10Line(() => 0)))(SS - 40)); G.m10Sync = true;
  const tok = G.token; S.every(0.25, () => { if (G.token !== tok || !G.m10Sync) return true; const dh = Math.hypot(H.pos.x - meet.x, H.pos.z - meet.z), tH = dh / 22 + 1.5;
    const al = (G.colV || []).filter((v) => v.alive); if (!al.length) return true; const front = Math.max(...al.map((v) => v.q)); const dc = colQ - front; if (dc < 15) { m10ColSpeed(8); return; }
    m10ColSpeed(clamp(dc / tH, 6, 22)); });
  S.later(2, () => S.radio('박도현 중위', '서울역 앞 광장! 자주포다! 왼쪽, 다 날려!', { dur: 2.6 })); G.m10Sst.forEach((v) => { v.marked = true; });
  await m10Avenue(S, SS - 40, { v: 38, alt: 32, end: 30 });
  /* a short hover over the avenue, nose up it, the station square on the left, until the column is in */
  F.yaw = rtAt(SS - 40).yaw; F.vmax = 6; F.acc = 4; F.tgt.set(meet.x, 0, meet.z);
  { const t0 = G.time; await S.until(() => m10ColEta(colQ, 12) < 3 || G.time - t0 > 10 || G.mode !== 'play'); }
  G.m10Sync = false; m10ColSpeed(11);
  for (const v of G.m10Sst) if (v.alive) S.later(rand(0.5, 2.5), () => v.alive && v.hurt(1e6, 'explosive', null)); /* what is left, the column's guns take */
  S.radio('30기갑 1중대', '헬릭스 2-1, 본대 서울역 도착. 측방 정리 고맙다!', { dur: 2.8 });
  await S.wait(1.2);
  S.radio('박도현 중위', '숭례문부터 우리가 먼저 간다. 길 터 놓을 테니 따라와라!', { dur: 3 });
  F.yaw = null; F.noRoute = false;
}

/* 숭례문: men up on the gate's base and along its walls. The pavilion is not to be touched. We go past it up the avenue, the gate on
   our left, not stopping (2026-12-17) */
async function m10Gate(S) {
  const V3 = RT.V[3], c = rtAt(V3 - 115, 71), FY = 34 * Math.PI / 180, cs = Math.cos(FY), sn = Math.sin(FY);
  const W = (x, z) => v3(c.x + x * cs + z * sn, 0, c.z - x * sn + z * cs);
  const men = [];
  for (const [x, z] of [[-11, -7], [-6, -8], [6, -8], [11, -7], [-12, 7], [12, 7]]) { const p = W(x, z); men.push(enemy(p.x, p.z, { tag: 'gate', y: 9.1, hold: true, view: 400, acc: 1.2, kind: rnd() < 0.4 ? 'heavy' : 'rifle' })); }
  const wall = (pts, h0, h1, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - k; const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, z = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, h = h0 + (h1 - h0) * t, p = W(x, z);
    addCollider(p.x - 1.6, 0, p.z - 1.6, p.x + 1.6, h + 0.4, p.z + 1.6, {}); men.push(enemy(p.x, p.z, { tag: 'gate', y: h + 0.4, hold: true, view: 400, acc: 1.1, kind: 'rifle', crouch: rnd() < 0.4 })); } };
  wall([[15, -2], [27, -2], [31, 8], [31, 46]], 6.5, 2.4, 6); wall([[-15, -2], [-28, 0], [-40, 12]], 6.5, 3.2, 4);
  const gp = RT.gatePos || W(0, 0), g = m10QLat(gp.x, gp.z, RT.sSta, RT.V[4] + 200);
  hgMenQ('gate', 6, g.q - 120, g.q + 60, { d0: g.lat - 60, d1: g.lat - 15 }); /* and in the street on the gate's far side */
  for (const [q, d, t] of [[-150, -30, 'bmp'], [-70, -26, 'truck'], [130, -27, 'tank'], [165, -30, 'bmp']]) { const p = rtAt(g.q + q, d); m10Armor('gate', t, p.x, p.z, { avoid: (px, pz) => Math.abs(m10QLat(px, pz, g.q + q - 40, g.q + q + 40).lat) < 21 }); }
  /* the line round it: out to 45 m right of the gate as we come abeam, back to the avenue after */
  /* the pass (2026-12-17 user "숭례문은 쏘지도 않네": the gate stands 70 m right of the avenue's line, out of the left door): out over the
     open rotary east of it to 38 m off its right side, down to 24 m and slowing to 14 m/s abeam so its walls fill the door, then back
     onto the avenue at speed */
  const ln = G.m10Ln || (G.m10Ln = m10Line(() => 0)), sm = (q, w, w2 = w) => { const k = clamp(1 - Math.abs(q - g.q) / (q > g.q ? w2 : w), 0, 1); return k * k * (3 - 2 * k); }; /* w2: back onto the avenue more gently than out — a steep swing back pointed the nose at the blocks and the guard climbed */
  const lat = (q) => lerp(ln(q), g.lat + 35, sm(q, 190, 150)), vq = (q) => lerp(40, 13, sm(q, 130, 95)), altq = (q) => lerp(34, 19, sm(q, 165));
  let told = false;
  await m10Avenue(S, g.q + 200, { v: 40, alt: 34, lat, vq, altq, tick: (q) => { if (!told && q > g.q - 230) { told = true; men.forEach((a) => { a.marked = true; }); S.radio('박도현 중위', '성곽 위에 적 보병! 문루는 쏘지 마라, 성곽 위만 쓸어!', { dur: 2.8 }); } } });
  S.later(4, () => { for (const a of aliveEnemies('gate')) S.later(rand(0.1, 1.5), () => a.alive && a.hurt(9999, null)); for (const v of m10ArmorLeft('gate')) S.later(rand(0.5, 3), () => v.alive && v.hurt(1e6, 'explosive', null)); });
  S.radio('헬릭스 2-1', '숭례문 통과. 서울광장에 내린다!', { dur: 2.4 });
}

/* 서울광장: the lawn in front of 시청, on the right of the avenue. Men across it first; then down on the grass, the open door towards the avenue and
   the column coming up it. Their guns hold the crossing further on, so nobody flies into 광화문 */
async function m10Square(S) {
  const H = G.m11H, F = G.m10Fly, V4 = RT.V[4], lzQ = V4 + 118, lz = rtAt(lzQ, 74), hov = rtAt(V4 + 124, 92), colQ = HQ0 + V4 + 92;
  hgMenQ('sc', 9, V4 + 70, V4 + 190, { d0: 18, d1: 74 }); hgMenQ('sc', 6, V4 + 40, V4 + 190, { d0: -24, d1: -17 }); hgMenQ('sc', 3, V4 - 150, V4 + 40, { d0: -26, d1: -17 });
  for (const [q, d, t] of [[62, 34, 'bmp'], [78, 58, 'truck'], [172, 98, 'bmp'], [20, -24, 'tank'], [-90, -25, 'bmp']]) { const p = rtAt(V4 + q, d); m10Armor('sc', t, p.x, p.z, { avoid: (px, pz) => { const a = m10QLat(px, pz, V4 + q - 40, V4 + q + 40); return Math.hypot(px - lz.x, pz - lz.z) < 34 || a.lat > -21 && a.lat < 26 || a.q > V4 + 95 && a.lat < 88; } }); } /* clear of where we set down, of the way we go on foot and of the column */
  G.colStop = zq(V4 + 92); m10ColSpeed(22);
  F.weave = 0.12; /* straight up the middle: swaying eight metres it came near the blocks and shot up to 90 m over them */
  let told = false; await m10Avenue(S, V4 + 40, { v: 26, alt: 30, near: true, tick: (q) => { if (!told && q > V4 - 190) { told = true; S.radio('리선우 병장', '서울광장에 적! 잔디밭입니다!', { dur: 2 }); for (const a of aliveEnemies('sc')) a.marked = true; } } });
  /* the square lies to the right and our door is on the left: nose up the avenue all the while, on past the corner block, then sideways over the grass to its far edge,
     so that all of it comes into the door. It used to turn about on the spot to look, and back again to land (user, 2027-01-01) */
  { const by = rtAt(V4 + 116, 6); F.track = true; F.yaw = lz.yaw; F.face = null; F.lat = 14; F.weave = 0.2; F.vmax = 24; F.acc = 4; F.alt = 24; F.tgt.set(by.x, 0, by.z); const t0 = G.time; await S.until(() => Math.hypot(H.pos.x - by.x, H.pos.z - by.z) < 16 || G.time - t0 > 12 || G.mode !== 'play'); F.vmax = 15; F.acc = 2.8; F.tgt.set(hov.x, 0, hov.z); }
  { const t0 = G.time; await S.until(() => { if (G.mode !== 'play') return true; return (aliveEnemies('sc').length < 4 && G.time - t0 > 6) || G.time - t0 > 11; }); for (const a of aliveEnemies('sc')) S.later(rand(0.1, 1.5), () => a.alive && a.hurt(9999, null)); for (const v of m10ArmorLeft('sc')) S.later(rand(0.2, 2), () => v.alive && v.hurt(1e6, 'explosive', null)); }
  const tok = G.token; G.m10Sync2 = true; const tLand = G.time + 13;
  S.every(0.25, () => { if (G.token !== tok || !G.m10Sync2) return true; const al = (G.colV || []).filter((v) => v.alive); if (!al.length) return true; const dc = colQ - Math.max(...al.map((v) => v.q)); if (dc < 10) return; m10ColSpeed(clamp(dc / Math.max(3, tLand - G.time), 5, 20)); });
  S.radio('헬릭스 2-1', '착륙한다. 내릴 준비!', { dur: 2 }); F.face = null; F.yaw = lz.yaw; F.vmax = 11; F.acc = 4; F.tgt.set(lz.x, 0, lz.z);
  await S.until(() => { const d = Math.hypot(H.pos.x - lz.x, H.pos.z - lz.z); if (d < 22) { F.land = true; F.alt = Math.max(9, d * 0.8); } /* down as it slides in, not first there and then down */ return d < 3 || G.mode !== 'play'; });
  const gy = G.groundAt(lz.x, lz.z) + 0.3; F.land = true; { const r = H.m.root, ry = r.position.y; r.updateMatrixWorld(true); const b = new THREE.Box3(); r.traverse((o) => { if (o.isMesh && o.visible && !(o.material && o.material.transparent)) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); F.wheel = Math.max(1.2, ry - b.min.y); } /* set down on its wheels, not into the grass */
  F.alt = gy + F.wheel; await S.until(() => H.pos.y < gy + F.wheel + 0.35 || G.mode !== 'play');
  return lz;
}
/* getting out: the squad get up off the bench one after another, step to the door and jump down, and become themselves on the ground;
   then we take our hands off the gun and step out after them. No cut: it all happens in front of us */
async function m10Dismount(S, lz) { G.colGuard = false;
  const H = G.m11H, F = G.m10Fly, C = G.m10C;
  S.radio('박도현 중위', '하차! 하차! 이동!', { dur: 1.8 });
  const outAt = (z) => { H.m.root.updateMatrixWorld(); const p = C.g.localToWorld(v3(C.DX - 1.2, C.FL, z)); return v3(p.x, 0, p.z); };
  const order = ['park', 'han', 'lee'];
  order.forEach((key, i) => S.later(0.3 + i * 0.7, () => { const p = C.pup.find((q) => q.key === key); if (!p) return; p.out = true; const r = p.m.root, x0 = r.position.x, z0 = r.position.z, y0 = r.position.y, zD = clamp(z0, -0.7, 1.4); let t = 0;
    G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k); r.position.set(lerp(x0, C.DX - 0.2, e), lerp(y0, C.FL + 0.02, Math.min(1, k * 2)), lerp(z0, zD, e)); r.rotation.y = lerp(p.yaw, Math.PI / 2, Math.min(1, k * 1.5)); poseSoldier(p.m, { crouch: 1 - Math.min(1, k * 2) * 0.6, aim: 0, moving: true, speed: 2.5, walk: t * 9 }, dt);
      if (k < 1) return; C.g.remove(r); p.gone = true; const w = outAt(zD); squad(S, [{ key, name: p.name, x: w.x, z: w.z, yaw: H.yaw + Math.PI / 2 }]); const a = S.sq[key]; if (a) { a.yaw = H.yaw + Math.PI / 2; a.goal = v3(w.x - Math.cos(H.yaw) * 6 + rand(-2, 2), 0, w.z + Math.sin(H.yaw) * 6 + rand(-2, 2)); } return true; }); }));
  await S.wait(3.4);
  // us: hands off the grips, a step to the sill, down onto the stone
  S.take('doorgl'); G.extMuzzle = null; const from = [...C.seat], gy = G.groundAt(lz.x, lz.z);
  await S.tween(1.1, (k) => { const e = k * k * (3 - 2 * k); P.ride.off = [lerp(from[0], -1.0, e), lerp(from[1], -1.2, e), from[2]]; });
  await S.tween(0.7, (k) => { const e = k * k; const gl = (gy - H.pos.y) / 1.5; P.ride.off = [lerp(-1.0, -1.7, k), lerp(-1.2, gl, e), from[2]]; });
  H.m.root.updateMatrixWorld(); const wp = v3(P.ride.off[0], P.ride.off[1], P.ride.off[2]).applyMatrix4(H.m.root.matrixWorld);
  P.ride = null; P.yawLim = null; G.rideRoll = 0; P.pos.set(wp.x, gy, wp.z); P.vel.set(0, 0, 0); P.landY = -0.12; S.give('rifle');
  // the aircraft lifts and goes back for the next lift
  S.later(2.5, () => { F.land = F.track = false; F.lat = 0; F.weave = 1; F.alt = 45; F.face = null; F.yaw = null; F.vmax = 30; F.acc = 6; const far = rtAt(RT.V[4] - 500, 420); F.tgt.set(far.x, 0, far.z); });
  S.later(22, () => { if (H.alive) H.remove(); });
  G.m10Sync2 = false;
}

/* ---------- the whole ride: over the bridge with the column to 용산역, then our own way up the line ---------- */
async function m10Flight(S) {
  m10Air(S, -95); m10Fleet(S); G.viewAir = { fogD: 0.0021 }; S.view({ fogD: 0.0021 }, 0.01); /* the rain of the day before still hangs over the whole city: a thin haze, everywhere, all through the mission */
  { const T = RT.total, V = RT.V; /* the city burning beyond the river: big columns 300+ m off our line, seen across the water from the door */
    for (const [p, w, h] of [[rtAt(RT.sSta, -380), 34, 420], [rtAt(V[4], 340), 30, 380], [rtAt(T - 300, -420), 40, 460], [v3(520, 0, -2500), 36, 400], [v3(-620, 0, -1350), 28, 330], [v3(380, 0, -1500), 24, 300], [rtAt(V[3], 420), 30, 360]])
      if (p) ygSmoke(p.x, Math.max(0, G.groundAt(p.x, p.z)), p.z, { w, h, flames: 3, n: 14 }); }
  G.hgSkip = () => { for (const a of G.actors) if (a.alive && a.team === 'enemy') a.hurt(99999, PT); for (const v of G.vehicles) if (v.alive && v.team === 'enemy') v.hurt(999999, 'explosive', PT); toast('다음 구간으로 이동'); };
  G.onLeave = () => { hgWarn(null); clearTimeout(HGB.slow); G.timeScale = 1; G.rideRoll = 0; };
  G.hgGs = []; hgWarSky(S); m10Passed(S); m10ColGuard(S); /* the scripted lock-on beats (hgBeatA-D) are gone: their beeping, and you barely saw them. Instead their men and armour shoot at the column, which can be lost */
  S.hint('마우스로 조준 · <kbd>좌클릭</kbd>을 누르고 있으면 40mm 유탄 연사 · 조준점에 떨어집니다', 7);
  m10RiverFight(S); m10FleetFire(S); m10CityFire(S); m10InSight(S); P.noFire = true; G.colStop = -740; m10ColSpeed(27); /* already on the move when the picture comes up, all of them */ for (const v of G.colV) { v.cs = 21; v.vel.set(0, 0, -21); } G.m11H.vel.set(0, 0, -21); G.m11H.sp = 21; /* 17, then 22: too slow over the river (user, 2027-01-01) */
  /* the column does not wait for us to finish talking: it rolls from the first moment, and what stands on the bridge stands further on */
  hgMen('h1', 10, -340, -410, { w: 15 }); hgMen('h1', 4, -320, -390, { w0: 16, w: 24 }); new Vehicle('bmp', 8, -430, { team: 'enemy', path: [[8, -405]], speed: 3, armed: true, range: 160, scale: 1.05 });
  m10Armor('h1', 'tank', 14, -452, { avoid: (px) => px < 5 || px > 15.5 }); m10Armor('h1', 'truck', 15, -396, { avoid: (px) => px < 5 || px > 15.5 }); /* on the bridge, in the other carriageway */
  await S.wait(0.6); musicGain(0, 0.01); S.music('combat-high.mp3'); musicGain(0.16, 2.5); S.fade(0, 5); /* the music comes in at once, and stays small */
  await S.wait(4.6);
  await S.say('한지운 하사', '한 달 반 전에 저 다리를 건너서 도망쳤다.', { dur: 2.6 });
  await S.wait(1.2); P.noFire = false;
  await S.radio('헬릭스 2-1', '전 기, 강 북쪽 진입 1분 전. 사수, 사격 자유.', { dur: 2.8 });
  await S.say('박도현 중위', '서한준! 다리 위 바리케이드부터!', { dur: 2 });
  hgMen('h2', 7, -470, -540, { w: 15 }); for (let i = 0; i < 6; i++) enemy(rand(25, 110), rand(-460, -525), { tag: 'h2', view: 160, hold: true, kind: rnd() < 0.4 ? 'heavy' : 'rifle' });
  new Vehicle('tank', 7, -560, { team: 'enemy', path: [[7, -540]], speed: 2.5, armed: true, range: 180, scale: 1.05 });
  m10Armor('h2', 'bmp', 45, -505, { avoid: (px) => Math.abs(px) < 28 });
  await m11Seg(S, -440, 'h1', '한강대교 아치 구간 바리케이드 제압', 9, 300);
  S.radio('한지운 하사', '노들섬에 적 보병, 교량 위에 전차 한 대!', { dur: 2.6 });
  hgMen('h3', 9, -1020, -1060, { w: 16 }); for (let i = 0; i < 5; i++) enemy(rand(-60, 60), rand(-960, -1000), { tag: 'h3', y: -7, view: 160, hold: true });
  for (const x of [-21, 10]) new Vehicle('bmp', x, -1080, { team: 'enemy', path: [[x, -1060]], speed: 2.5, armed: true, range: 160, scale: 1.05 });
  m10Armor('h3', 'tank', -28, -1110, { avoid: (px) => Math.abs(px) < 22 }); m10Armor('h3', 'truck', 27, -1045, { avoid: (px) => Math.abs(px) < 22 });
  const ord = (async () => { await S.until(() => G.colFront < -740);
  await S.radio('대대 작전과', '헬릭스 2-1, 여기는 대대 작전과. 경부선 선로변 건물 옥상에 적 기관총 진지와 대공포 다수. 본대 왼쪽 측방을 치고 있다.', { dur: 5.2 });
  await S.wait(0.4);
  await S.radio('대대 작전과', '귀기는 본대에서 이탈, 경부선 선로를 따라 북상하며 진지를 소탕하라. 본대와는 서울역에서 합류한다.', { dur: 5 });
  await S.say('박도현 중위', '수신. …우리만 간다. 기장, 선로 쪽으로 빼!', { dur: 2.6, act: 'radio' });
  await S.radio('박도현 중위', '아파트 옥상! 왼쪽 옥상에 기관총이다! 길가에 장갑차도 있다!', { dur: 2.6 });
  })();
  await m11Seg(S, -860, 'h2', '노들섬 적 진지 제압', 10, 270);
  hgMen('h4', 10, -1300, -1500, { w: 16 }); hgMen('h4', 6, -1300, -1500, { w0: 20, w: 30 }); for (const e of [G.m10Roofs[0], G.m10Roofs[2], G.m10Roofs[3]]) { enemy(e.x, e.z, { tag: 'h4', y: e.y, view: 220, hold: true, kind: 'heavy', acc: 1.2 }); }
  m10Armor('h4', 'bmp', -26, -1390, { avoid: (px) => Math.abs(px) < 22 }); m10Armor('h4', 'bmp', 27, -1460, { avoid: (px) => Math.abs(px) < 22 }); m10Armor('h4', 'tank', -28, -1530, { avoid: (px) => Math.abs(px) < 22 });
  await m11Seg(S, -1130, 'h3', '한강대교 북단 교차로 확보', 9, 160);
  /* 용산역 is the column's: its guns take what stands there. We are off the avenue before the tall blocks by the station begin (user, 2026-12-31: another way, not a higher one) */
  hgMen('h5', 10, -1680, -1760, { w: 16 }); for (let i = 0; i < 7; i++) enemy(rand(-88, -32), rand(-1640, -1570), { tag: 'h5', view: 160, hold: true });
  new Vehicle('tank', 16, -1790, { team: 'enemy', path: [[16, -1760]], speed: 2.5, armed: true, range: 180, scale: 1.05 });
  m10Armor('h5', 'bmp', -27, -1720, { avoid: (px) => Math.abs(px) < 22 }); m10Armor('h5', 'truck', 26, -1700, { avoid: (px) => Math.abs(px) < 22 });
  if (G.m7radio) G.m7radio.next = Math.max(G.m7radio.next, G.time + 30);
  await m11Seg(S, -1290, 'h4', '한강대로 · 옥상 기관총 제압', 12); await ord; S.radio('헬릭스 2-1', '알았다, 본대 이탈. 선로로 붙는다!', { dur: 2.2 }); for (const a of aliveEnemies('h5')) S.later(rand(3, 9), () => a.alive && a.hurt(9999, null)); for (const v of m10ArmorLeft('h5')) S.later(rand(4, 9), () => v.alive && v.hurt(1e6, 'explosive', null));
  G.colStop = zq(RT.sSta - 330); m10ColSpeed(24);
  S.obj('경부선 선로변 적 진지·대공포 격파 → 서울역에서 본대 합류');
  S.later(3, () => S.sayBg('한지운 하사', '우리만 따로? …좋지. 실컷 갈겨 보자.', { dur: 2.6 })); S.later(6.4, () => S.banter([['한지운 하사', '선우야, 너 서울 지리 좀 아냐?'], ['리선우 병장', '지도로는 매일 봤습니다.'], ['한지운 하사', '왜?', { dur: 1.2 }], ['리선우 병장', '포병이었습니다.', { gap: 0.9 }]]));
  S.view({ fogD: 0.0023 }, 5); /* low along the rails among the buildings: closer haze than the open-air view (the automatic air view is overridden here) */
  await m10RailRun(S);
  S.view('auto', 6); /* back to the air view over 서울역 */
  S.obj('서울역에서 본대와 합류');
  await m10MeetStation(S);
  S.obj('숭례문 성곽 위 적 소탕');
  await m10Gate(S);
  S.obj('서울광장 착륙');
  const lz = await m10Square(S);
  await m10Dismount(S, lz);
  S.obj('');
  return lz;
}

/* how long the column's lead vehicle needs to reach q at speed sp */
function m10ColEta(q, sp) { const al = (G.colV || []).filter((v) => v.alive); if (!al.length) return 0; return Math.max(0, q - Math.max(...al.map((v) => v.q))) / sp; }
/* a few of theirs run out where we can't see them come from (behind a block, a wall, out of a doorway) near c */
function m10Wave(tag, c, r, n) { let k = 0; for (let i = 0; i < 40 && k < n; i++) { const x = c.x + rand(-r, r), z = c.z + rand(-r, r), p = v3(x, G.groundAt(x, z) + 1, z);
    if (m10FillTop(x, z, 3) > 0) continue; /* not inside a filler block */
    if (G.colliders.some((q) => q.move && x > q.min.x - 0.5 && x < q.max.x + 0.5 && z > q.min.z - 0.5 && z < q.max.z + 0.5 && q.max.y > p.y - 0.5 && q.min.y < p.y + 1)) continue; /* not inside a block */
    const v = p.clone().project(camera), dd = p.distanceTo(camera.position), dir = v3().subVectors(p, camera.position).normalize();
    if (!(v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) && rayWorld(camera.position, dir, dd).t > dd - 1.5) continue; /* in view and in the open: no */
    enemy(x, z, { tag, view: 300, kind: rnd() < 0.35 ? 'heavy' : 'rifle', goal: c.clone().add(v3(rand(-15, 15), 0, rand(-15, 15))) }); k++; } }
/* hold over a place, the door on it, fighting, until the column is near enough (eta <= need) or long enough has passed; fresh men
   come out while it lasts so the gun is never idle */
/* where to sit while working a point: off to the right of the way we came in, so the point is on the left, at the door, and the nose
   barely has to move. The aircraft then slides to and fro along a short arc there (about +-30 deg), never round the point */
function m10SideOn(H) { return Math.atan2(Math.cos(H.yaw), -Math.sin(H.yaw)); }
/* get there nose-first: fly to the spot on the arc (point on the left of the way in) at speed, and only then let the door come onto it */
async function m10GoSideOn(S, p, R0) { const H = G.m11H, F = G.m10Fly; F.face = null; F.yaw = null; F.vmax = 42; F.acc = 12; F.turn = 0.8;
  const spot = () => { const dx = p.x - H.pos.x, dz = p.z - H.pos.z, L = Math.hypot(dx, dz) || 1, y = Math.atan2(-dx / L, -dz / L); return v3(p.x + Math.cos(y) * R0, 0, p.z - Math.sin(y) * R0); };
  const q = spot(); /* fixed once: a spot recomputed from where we are would run away round the point */ F.tgt.copy(q);
  const t0 = G.time; await S.until(() => Math.hypot(H.pos.x - q.x, H.pos.z - q.z) < 50 || G.time - t0 > 40 || G.mode !== 'play'); return Math.atan2(q.x - p.x, q.z - p.z); }
async function m10Hold(S, o) {
  const H = G.m11H, F = G.m10Fly, p = o.c; let last = -9; o.spawn(); last = G.time; const aS = await m10GoSideOn(S, p, 85); const t0 = G.time;
  F.face = p; F.vmax = 14; F.acc = 9; F.alt = p.y + 26; F.turn = 0.6; const R0 = 85, a0 = aS;
  G.updaters.push(() => { if (F.face !== p) return true; const a = a0 + 0.55 * Math.sin((G.time - t0) * 0.14), nx = p.x + Math.sin(a) * R0, nz = p.z + Math.cos(a) * R0; if (Math.max(hgTop(nx, nz, 16), m10FillTop(nx, nz, 16)) < F.alt - 8) F.tgt.set(nx, 0, nz); }); /* the arc stops short of anything standing as high as it hovers */
  let waves = 1; await S.until(() => { if (G.mode !== 'play') return true; if (aliveEnemies(o.tag).length < 3 && G.time - last > 6 && waves < (o.waves || 99)) { o.spawn(); last = G.time; waves++; }
    return (o.eta() <= o.need() && G.time - t0 > 8) || G.time - t0 > o.cap; });
  for (const a of aliveEnemies(o.tag)) S.later(rand(0.1, 1.5), () => a.alive && a.hurt(9999, null));
  F.face = null;
}

/* ---------- the city behind the avenue: blocks of flats, villas, offices, filling the ground out to ~520 m either side of the ride
   (노량진 bank, 용산, the railway, 서울역 to 광화문), so from the door it reads as Seoul and not a plain. No colliders (they are
   background, and every collider costs every ray); their tops go in a coarse height grid that the aircraft climbs over
   (m10FillTop) and spawns stay out of ---------- */
const M10FG = 40;
function m10FillTop(x, z, r = 0) { const g = G.m10FillGrid; if (!g) return 0; let m = 0; for (let i = Math.floor((x - r) / M10FG); i <= Math.floor((x + r) / M10FG); i++) for (let j = Math.floor((z - r) / M10FG); j <= Math.floor((z + r) / M10FG); j++) { const v = g.get(i + ',' + j); if (v > m) m = v; } return m; }
function m10Fill(o = {}) { /* o.ex: [[point, radius]...] kept clear instead of 북쪽으로's own; o.holds: points the aircraft works low round */
  rtInit(); const route = []; for (let q = -800; q < HQ0 + RT.total + 200; q += 20) { const p = hgPath(q); route.push(p.x, p.z); }
  const V = RT.V, T = RT.total, ex = [];
  for (const [p, r] of o.ex || [[rtAt(T - 300, -45), 170], [RT.gatePos, 150], [rtAt(V[4] + 150, 70), 130], [rtAt(RT.sSta, -60), 120], [v3(-112, 0, -1655), 90], [rtAt(T - 40, 0), 170], [rtAt(V[3] - 115, 71), 140], [v3(-110, 0, 357), 110]]) if (p) ex.push(p.x, p.z, r);
  /* the open squares are only paving, which the outline below cannot see: 서울광장, 숭례문, 광화문광장 and the palace gate, in every mission (a block stood on 서울광장 in 남쪽으로) */
  for (const [p, r] of [[rtAt(V[4] + 150, 70), 130], [rtAt(V[3] - 115, 71), 140], [rtAt(T - 300, -45), 170], [rtAt(T - 40, 0), 170]]) ex.push(p.x, p.z, r);
  const rz = m10RailZ(), holds = o.holds || [rtAt(T - 300, -45), RT.gatePos || rtAt(V[3] - 115, 71), v3(m10RX(rz.st + 300), 0, rz.st + 300)];
  const grid = G.m10FillGrid = new Map(), mark = (x, z, w, d, h) => { for (let i = Math.floor((x - w / 2) / M10FG); i <= Math.floor((x + w / 2) / M10FG); i++) for (let j = Math.floor((z - d / 2) / M10FG); j <= Math.floor((z + d / 2) / M10FG); j++) { const k = i + ',' + j; if (!(grid.get(k) >= h)) grid.set(k, h); } };
  /* existing solids bucketed so the overlap test is quick */
  const B = new Map(); for (const c of G.colliders) { if (c.max.y < 1.2) continue; for (let i = Math.floor(c.min.x / 80); i <= Math.floor(c.max.x / 80); i++) for (let j = Math.floor(c.min.z / 80); j <= Math.floor(c.max.z / 80); j++) { const k = i + ',' + j; if (!B.has(k)) B.set(k, []); B.get(k).push(c); } }
  const hit = (x, z, w, d) => { for (let i = Math.floor((x - w) / 80); i <= Math.floor((x + w) / 80); i++) for (let j = Math.floor((z - d) / 80); j <= Math.floor((z + d) / 80); j++) for (const c of B.get(i + ',' + j) || []) if (c.max.x > x - w / 2 - 5 && c.min.x < x + w / 2 + 5 && c.max.z > z - d / 2 - 5 && c.min.z < z + d / 2 + 5) return true; return false; };
  const roofM = hgMat('roof', { color: 0x76746e, map: 'concrete', rough: 0.95 }), shopM = hgMat('fac_shop', { rough: 0.7 }); shopM.map = hgFacade('shop');
  const facM = {}; const fac = (kind, v) => { const k = kind + v; if (facM[k]) return facM[k]; const m = hgMat('fill_' + kind + v, { color: [0xffffff, 0xe8e0d2, 0xd6dbe0, 0xe4d2c0][v], rough: kind === 'glass' ? 0.25 : 0.85, metal: kind === 'glass' ? 0.35 : 0 }); m.map = hgFacade(kind); return (facM[k] = m); };
  /* the outline of what is already built: every object of the city (buildings, landmarks, walls, trees, lamps; not the ground, roads,
     the sky or far mountains) marked on a 10 m grid; then out from each point of the route, each side, the built-up ground runs until
     a gap of 90 m opens. Dummies go only beyond that edge, into the open: never in among the real city or on its landmarks */
  const OC = new Set(), oc = (x, z) => OC.has(Math.floor(x / 10) + ',' + Math.floor(z / 10)); G.world.updateMatrixWorld(true);
  { const bb = new THREE.Box3(); G.world.traverse((o) => { if (!(o.isMesh || o.isInstancedMesh) || !o.geometry || o.isSprite) return; if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox).applyMatrix4(o.matrixWorld); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); }
      if (!isFinite(bb.min.x) || bb.max.y - bb.min.y < 1.0 || bb.max.x - bb.min.x > 400 || bb.max.z - bb.min.z > 400) return;
      if (o.isInstancedMesh) { const m = new THREE.Matrix4(), p = v3(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); OC.add(Math.floor(p.x / 10) + ',' + Math.floor(p.z / 10)); } return; }
      for (let x = Math.floor(bb.min.x / 10); x <= Math.floor(bb.max.x / 10); x++) for (let z = Math.floor(bb.min.z / 10); z <= Math.floor(bb.max.z / 10); z++) OC.add(x + ',' + z); }); }
  const busy = (x, z, r = 1) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (oc(x + i * 10, z + j * 10)) return true; return false; };
  const edge = []; for (let i = 0; i < route.length; i += 2) { const j = Math.min(route.length - 2, i + 2), k = Math.max(0, i - 2), tx = route[j] - route[k], tz = route[j + 1] - route[k + 1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
    const e = [0, 0]; for (const [si, sd] of [[0, 1], [1, -1]]) { let last = 0, gap = 0; for (let d = 10; d <= 560; d += 10) { if (busy(route[i] + nx * d * sd, route[i + 1] + nz * d * sd)) { last = d; gap = 0; } else if ((gap += 10) > 90) break; } e[si] = last; }
    edge.push(e); }
  if (window.__noFill) return; /* test switch: the city as it was, to compare */
  const S = 34; let n = 0;
  /* the whole ride's bounding box out to 520 m (a fixed box missed 세종대로 and 광화문, which lie far to the north-west) */
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < route.length; i += 2) { x0 = Math.min(x0, route[i]); x1 = Math.max(x1, route[i]); z0 = Math.min(z0, route[i + 1]); z1 = Math.max(z1, route[i + 1]); }
  for (let x = Math.floor((x0 - 520) / S) * S; x <= x1 + 520; x += S) for (let z = Math.ceil((z1 + 520) / S) * S; z >= z0 - 520; z -= S) {
    reDice('fill' + Math.round(x) + ',' + Math.round(z)); const cx = x + rand(-5, 5), cz = z + rand(-5, 5);
    let dr = 1e9, ri = 0; for (let i = 0; i < route.length; i += 2) { const dx = route[i] - cx, dz = route[i + 1] - cz; const d2 = dx * dx + dz * dz; if (d2 < dr) { dr = d2; ri = i; } } dr = Math.sqrt(dr);
    if (dr < 46 || dr > 520) continue;
    { const j = Math.min(route.length - 2, ri + 2), k = Math.max(0, ri - 2), side = (route[j] - route[k]) * (cz - route[ri + 1]) - (route[j + 1] - route[k + 1]) * (cx - route[ri]) > 0 ? 0 : 1; /* which side of the route; same sense as the normal above */
      if (dr < edge[ri / 2][side] + 40 || busy(cx, cz, 4)) continue; } /* and 40 m clear of anything already standing */
    const dRail = cz < HR.south && cz > HR.north ? Math.abs(cx - m10RX(cz)) : 1e9; if (dRail < 46) continue;
    let bad = false; for (let i = 0; i < ex.length; i += 3) if (Math.hypot(ex[i] - cx, ex[i + 1] - cz) < ex[i + 2]) { bad = true; break; } if (bad) continue;
    if (G.groundAt(cx, cz) < -0.2) continue;
    let h = hzH(cx, cz, rnd()), shops = false; const r = rnd();
    /* low where the aircraft works close: along the line and round the places it circles, rising again step by step beyond */
    h = Math.min(h, lerp(17, 130, smooth(clamp((dRail - 165) / 170, 0, 1)))); for (const p of holds) if (p) h = Math.min(h, lerp(17, 130, smooth(clamp((Math.hypot(p.x - cx, p.z - cz) - 235) / 200, 0, 1))));
    const kind = hzKind(h, r, dr > 130); let w, d; if (kind === 'apt') { const L = rand(27, 31); if (rnd() < 0.5) { w = L; d = 13; } else { w = 13; d = L; } } else if (h > 62) { w = rand(22, 28); d = rand(20, 26); } else if (h < 13) { w = rand(11, 17); d = rand(10, 16); } else { w = rand(17, 26); d = rand(15, 24); }
    if (kind === 'mid' && h > 9) shops = rnd() < (dr < 130 ? 0.7 : 0.3);
    if (hit(cx, cz, w, d) || rdHit(cx, cz, w, d, 0, true)) continue;
    const far = dr > 220, base = shops ? 5.2 : 0, [tu, tv] = HGTILE[kind];
    if (shops) hgMesh(hgBoxUV(w, base, d, 16, 6), shopM, cx, base / 2, cz, { cast: !far });
    hgMesh(hgBoxUV(w, h - base, d, tu, tv), fac(kind, randi(0, 3)), cx, base + (h - base) / 2, cz, { cast: !far });
    hgMesh(new THREE.BoxGeometry(w + 0.4, 0.45, d + 0.4), roofM, cx, h + 0.2, cz, { cast: false });
    if (!far && rnd() < 0.5) hgMesh(new THREE.BoxGeometry(rand(3, 6), rand(2, 3.5), rand(3, 5)), roofM, cx + rand(-w / 4, w / 4), h + 1.5, cz + rand(-d / 4, d / 4), { cast: false });
    mark(cx, cz, w, d, h + 3); (G.m10FillBoxes ||= []).push([cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, h + 3]); n++;
  }
  console.log('PROBE fill ' + n + ' blocks');
}

/* two more of ours over the water on the far (west) side of 한강대교, between it and the rail bridge, each flown its own way: different
   height, lead and drift, so from our door they hang past the arches and never move as one. Over the north bank they climb and keep
   station over the column, one each side, all the way up the avenue */
function m10Escorts(z0) {
  const tok = G.token, E = [[-62, 23, 18, 0.9, 0.31], [-104, 33, -26, 0.6, 0.23]].map(([d, alt, lead, lag, f], i) => {
    const v = new Vehicle('heli', d, z0 + 40 + lead, { team: 'ally', armed: false, invuln: true, speed: 0, manual: true, bob: false }); v.m.root.rotation.order = 'YXZ';
    v.pos.y = alt; v.root = v.m.root; v.root.userData.role = 'escort'; v.pose = flyVehPose; v.cp = v.pos.clone(); /* flown by the shared autopilot like ours, each with its own drift */
    const F = { tgt: v.pos.clone().setY(0), alt, vmax: 30, acc: 4, turn: 0.7, face: null, yaw: null }; flyAuto(v, F, { around: true });
    return { v, F, d, alt, lead, lag, f, ph: rand(0, TAU), i }; });
  G.updaters.push(() => {
    if (G.token !== tok) return true; if (G.mode !== 'play') return;
    const zf = G.colFront != null ? G.colFront : z0, t = G.time;
    for (const e of E) { if (!e.v.alive) continue;
      /* over the river: their own lane west of the bridge; once across, up over the column, one either side */
      const riv = smooth(clamp((zf + 1000) / 180, 0, 1)), d = lerp(e.i ? 38 : -42, e.d, riv), alt = lerp(e.i ? 58 : 46, e.alt, riv);
      const p = hgPath(-(zf + e.lead + 9 * Math.sin(t * e.f + e.ph)), d + 6 * Math.sin(t * e.f * 0.7 + e.ph * 2));
      e.F.tgt.set(p.x, 0, p.z); const pA = hgPath(-(zf + e.lead - 140), d); e.F.alt = Math.max(alt + 3 * Math.sin(t * e.f * 1.3 + e.ph), hgTop(p.x, p.z, 45) + 16, hgTop(pA.x, pA.z, 45) + 16); /* over the tallest thing round its slot and round where its slot will be in about 9 s: up in good time, not climbing past a tower's edge */ e.F.vmax = 32 + 10 * e.lag; }
  });
  G.m10Esc = E.map((e) => e.v);
}

/* the crossing under fire: both banks and 노들섬 full of them, flak on the island and on the north bank walking bursts at us,
   RPG teams on the riverside paths, more BMPs on the bridge, and fresh men running down to the water's edge as the column goes.
   None of it gates the column (tag 'rv') */
function m10RiverFight(S) {
  const ok = (x, z) => m10FillTop(x, z, 4) <= 0 && G.groundAt(x, z) > -0.2 && !G.colliders.some((c) => c.max.y > 1.5 && x > c.min.x - 1 && x < c.max.x + 1 && z > c.min.z - 1 && z < c.max.z + 1);
  const man = (x, z, o = {}) => ok(x, z) ? enemy(x, z, Object.assign({ tag: 'rv', view: 170, hold: rnd() < 0.6, kind: rnd() < 0.35 ? 'heavy' : 'rifle', crouch: rnd() < 0.4 }, o)) : null;
  /* riverbanks and the island, east of the bridge where our door looks */
  for (let i = 0; i < 28; i++) man(rand(30, 190), rand(-20, 25));
  for (let i = 0; i < 32; i++) man(rand(25, 170), rand(-450, -560));
  for (let i = 0; i < 34; i++) man(rand(30, 200), rand(-905, -960)); for (let i = 0; i < 22; i++) man(rand(-190, -28), rand(-905, -965));
  for (let i = 0; i < 16; i++) man(rand(-90, -22), rand(-450, -560));
  for (const [x, z] of [[85, -500], [150, -935]]) { const gx = ok(x, z) ? x : x - 30; const y = Math.max(0, G.groundAt(gx, z)); const zu = m10ZU(gx, y, z, Math.PI / 2);
    for (let k = 0; k < 2; k++) zu.crew.push(enemy(gx + rand(-1, 1), z + 2.5 + k, { tag: 'rv', y, hold: true, view: 400, kind: 'rifle', noShoot: true })); m10ZUFire(S, zu); }
  for (const [x, z] of [[11, -655], [7, -760]]) new Vehicle('bmp', x, z, { team: 'enemy', path: [[x, z + 20]], speed: 2.5, armed: true, range: 200, scale: 1.05 });
  for (const [x, z, t] of [[-70, -975, 'bmp'], [-120, -990, 'tank'], [70, -985, 'truck'], [-45, -1010, 'truck']]) m10Armor('rv', t, x, z, { avoid: (px) => Math.abs(px) < 24 });
  /* reinforcements: every few seconds a handful run out onto the bank ahead of the column, from behind the buildings */
  const tok = G.token; let n = 0; const h = S.every(3.2, () => { if (G.token !== tok || G.colFront < -1050 || n > 110) { S.stop(h); return; }
    const z = clamp(G.colFront - rand(80, 260), -980, 30), bank = z > -200 ? rand(-10, 20) : z < -700 ? rand(-960, -905) : rand(-560, -450);
    for (let i = 0; i < 6; i++) { const x = (i % 3 ? 1 : -1) * rand(60, 220); const zz = z > -200 || z < -700 ? bank + rand(-8, 8) : bank; if (!hiddenFromView(v3(x, Math.max(0, G.groundAt(x, zz)), zz))) continue; /* never out of thin air in view */ const a = man(x, zz, { hold: false }); if (a) n++; } });
}

/* the highest roof close beside us (cached per 2 s): in follow mode the aircraft stays above it, so men on the apartment roofs along
   한강대로 are in the door's sight instead of hidden behind the slab they stand on */
let M10NR = { t: -9, v: 0 };
function m10NearRoof(x, z) { if (G.time - M10NR.t < 2) return M10NR.v; M10NR.t = G.time; let m = 0; for (const c of G.colliders) if (c.max.y > 15 && c.max.x > x - 70 && c.min.x < x + 70 && c.max.z > z - 70 && c.min.z < z + 70) m = Math.max(m, c.max.y); M10NR.v = m; return m; }

/* 한강대로, west side: the door looks west across the avenue as we fly up its east side, so the men on the roofs here (the 옥상
   machine guns, the RPG team) go on four slabs on the west side, real buildings with roofs, at the parapet facing the avenue */
function m10WestRoofs() {
  const out = [];
  for (const [z, h] of [[-1106, 34], [-1198, 38], [-1300, 31], [-1440, 27]]) {
    const rx = hgPath(-z).x; let x = rx - 46; const w = 14, d = 30;
    for (let k = 0; k < 6 && G.colliders.some((c) => c.max.y > 1.2 && c.max.x > x - w / 2 - 2 && c.min.x < x + w / 2 + 2 && c.max.z > z - d / 2 - 2 && c.min.z < z + d / 2 + 2); k++) x -= 8;
    hgBuilding(x, z, w, d, h, 'apt', { num: 101 + out.length });
    out.push(v3(x + w / 2 - 1.3, h, z + rand(-6, 6)));
  }
  G.m10Roofs = out;
}

/* the column can be lost: their infantry and armour fire on it (not just on us), its tanks and K808s share one strength bar, and if it
   runs out the mission is failed — "아군을 도우십쇼." Kept up by killing what shoots at it. Runs from the bridge to the landing. */
function m10ColGuard(S) {
  const tok = G.token, MAX = 1000; G.colHP = MAX; G.colGuard = true;
  let flashT = 0; /* no bar on screen: the column's strength is unseen, felt through the radio and the burning vehicles */
  const hurt = (d) => { if (!G.colGuard || G.token !== tok || G.cut) return; G.colHP = Math.max(0, G.colHP - d * 0.24 /* more of them shooting now (2027-01-01) */); /* seven of them now, and driving on into it without a stop */ flashT = 0.35; };
  for (const v of G.colV || []) { const h0 = v.hurt.bind(v); v.hurt = (d, k, src) => { if (src !== PT && v.team === 'ally') hurt(Math.min(60, d * 0.08)); return h0(d, k, src); }; }
  let warned = 0;
  S.every(0.5, () => { if (G.token !== tok || !G.colGuard) return true;
    const col = (G.colV || []).filter((v) => v.alive && v.m.root.parent); if (!col.length) return;
    /* every enemy rifleman within reach of the column with nothing better to do puts rounds into it: tracers you can see from the door */
    let near = 0;
    for (const a of G.actors) { if (!a.alive || a.team !== 'enemy' || a.o.passive) continue; let best = null, bd = 190; for (const v of col) { const d = a.pos.distanceTo(v.pos); if (d < bd) { bd = d; best = v; } } if (!best) continue; near++;
      if (rnd() > 0.4) continue; const from = a.chest ? a.chest(v3()) : a.pos.clone().add(v3(0, 1.4, 0)), to = best.pos.clone().add(v3(rand(-1.5, 1.5), rand(1, 2.4), rand(-2, 2)));
      a.yaw = Math.atan2(-(to.x - from.x), -(to.z - from.z)); tracer(from, to, [1, 0.75, 0.4], 420); SFX.shot('enemy', from); setGameTimeout(() => FX.sparks && FX.sparks(to, 3), 0.15);
      if (a.kind === 'heavy' || a.o.kind === 'heavy') hurt(1.4); else hurt(0.6);
      if (rnd() < 0.025 && bd > 35) { hurt(22); const mid = from.clone(); m10ColRocket(from, best.pos.clone().add(v3(0, 1.6, 0))); } }
    /* enemy armour near it turns its guns on the column */
    for (const v of G.vehicles) if (v.alive && v.team === 'enemy' && !v.air && v.armed && v.o.target !== 'veh') { const d = Math.min(...col.map((c) => c.pos.distanceTo(v.pos))); if (d < 220) v.o.target = 'veh'; }
    if (!near) G.colHP = Math.min(MAX, G.colHP + 3); /* the crews put out fires and patch up when nothing is shooting */
    const k = G.colHP / MAX; if (flashT > 0) flashT -= 0.5;
    if (k < 0.5 && warned < 1) { warned = 1; S.radio('대대 작전과', '헬릭스 2-1, 지상 제대 피해 누적. 엄호 강화하라.', { dur: 2.8 }); }
    if (k < 0.25 && warned < 2) { warned = 2; S.sayBg('박도현 중위', '서한준! 행렬이 당하고 있다! 행렬 쪽 적부터 쓸어!', { dur: 2.8 }); }
    if (G.colHP <= 0 && P.alive) { G.colGuard = false; /* the column goes up, vehicle after vehicle, where we can see it; then the mission is lost */
      col.forEach((v, i) => S.later(i * 0.45, () => { if (!v.m.root.parent) return; v.o.invuln = false; v.invuln = false; explode(v.pos.clone().add(v3(0, 1.5, 0)), { noPlayer: true, size: 3.4, dmg: 0, vdmg: 0, radius: 1 }); if (v.alive) v.die(); }));
      S.sayBg('박도현 중위', '행렬이… 행렬이 당했다!', { dur: 2.2 }); S.later(2.6, () => S.fail('아군을 도우십쇼.')); } });
}
function m10ColRocket(from, to) { const pr = new Proj('rocket', from, to.clone().sub(from).normalize().multiplyScalar(70), { team: 'enemy', life: 4 }); }
