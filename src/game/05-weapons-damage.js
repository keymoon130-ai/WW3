/* ---------------- weapons update ---------------- */
/* what a heat seeker can see: the aircraft, and one a script flies by hand (G.samT: { alive, air, team, pos, vel }) */
function samSees() { return G.samT && G.samT.alive ? [...G.vehicles, G.samT] : G.vehicles; }
function updateWeapon(dt) {
  hatchMinigunTick(dt);
  const w = curW(), id = curId(); const st = P.ammo[id] || { mag: 0, res: 0 };
  const ctl = !G.cut && !P.frozen && P.alive;
  P.fireCd -= dt; P.kick = damp(P.kick, 0, 14, dt); if (P.boltT > 0) { P.boltT -= dt; if (P.boltT <= 0) SFX.click(); }
  // switching
  if (P.switchT > 0) { P.switchT -= dt; if (P.switchT < 0.22 && P.nextW !== undefined && P.nextW !== null) { P.cur = P.nextW; P.nextW = null; buildViewmodel(); } }
  // reload
  if (P.reloadT > 0) { P.reloadT -= dt; if (P.reloadT <= 0) { const need = (w.mag ?? 0) - st.mag; const take = Math.min(need, st.res); st.mag += take; if (st.res < 9000) st.res -= take; } }
  if (P.throwT > 0) { P.throwT -= dt; if (P.throwT < NADE_T - NADE_GO && !P.thrown) { P.thrown = true; const d = v3(); camera.getWorldDirection(d); const from = camera.position.clone().addScaledVector(d, 0.5).add(v3(0, -0.1, 0)); new Proj('grenade', from, d.multiplyScalar(16).add(v3(0, 3.2, 0)).add(P.vel.clone().multiplyScalar(0.6)), { team: 'player', owner: PT }); } }
  if (P.meleeT > 0) P.meleeT -= dt;
  // ADS
  const canAds = ctl && !P.sprinting && P.reloadT <= 0 && P.switchT <= 0 && P.throwT <= 0 && P.meleeT <= 0;
  if (SET.adsToggle && P.adsOn && (P.reloadT > 0 || P.switchT > 0 || P.throwT > 0 || P.meleeT > 0 || !ctl)) P.adsOn = false;
  const adsT = ((SET.adsToggle ? P.adsOn : MS.r) && canAds) || (w.mounted && ctl) ? 1 : 0;
  P.ads = damp(P.ads, adsT, w.heavy ? 10 : 14, dt); if (Math.abs(P.ads - adsT) < 0.003) P.ads = adsT;
  // SAM lock-on: keep an aircraft inside the seeker circle
  if (id === 'sam' && P.ads > 0.8 && ctl && (st.mag > 0)) {
    camera.getWorldDirection(_d); let best = null, bd = 0.07;
    for (const v of samSees()) { if (!v.alive || !v.air || v.team !== 'enemy') continue; const dv = v3().subVectors(v.pos, camera.position); const L = dv.length(); if (L > 700) continue; const ang = Math.acos(clamp(dv.normalize().dot(_d), -1, 1)); if (ang < bd) { bd = ang; best = v; } }
    if (best && (!P.lockTgt || P.lockTgt === best || !P.lockTgt.alive)) { if (P.lockSeek !== best) { P.lockSeek = best; P.lockT = 0; } P.lockT += dt; G.beepT = (G.beepT || 0) - dt; if (G.beepT <= 0) { G.beepT = P.lockT > 1.2 ? 0.08 : 0.22; jvBeep(P.lockT > 1.2 ? 1760 : 1100, 0.07, 0.8); } if (P.lockT > 1.2) P.lockTgt = best; }
    else { P.lockT = Math.max(0, (P.lockT || 0) - dt * 2); if (P.lockT <= 0) { P.lockTgt = null; P.lockSeek = null; } }
  } else if (id === 'atgm' && ctl && st.mag > 0 && P.switchT <= 0 && P.reloadT <= 0) {
    /* every enemy armoured vehicle in range wears a box (jvBox); put the cross inside one and the seeker starts: 삑 삑 삑 삑 … 삐비빅 → LOCK.
       Keep it in the box till then; lose it and the count drains back. Locked, it stays locked while the box stays on screen. */
    /* only through the sight (right click): the seeker is in the command unit's optics; let the sight go and the lock goes with it (2026-12-16 user: it locked just from the crosshair) */
    const cx = innerWidth / 2, cy = innerHeight / 2, sight = P.ads > 0.8; let best = null, bd = 1e9;
    if (!sight && P.lockTgt) { P.lockTgt = null; P.lockT = 0; P.jvN = 0; }
    if (sight) for (const v of G.vehicles) { const b = jvBox(v); if (!b) continue; const dx = Math.abs(b.x - cx), dy = Math.abs(b.y - cy); if (dx < b.w / 2 + 6 && dy < b.h / 2 + 6 && dx + dy < bd) { bd = dx + dy; best = v; } }
    if (P.lockTgt && (!P.lockTgt.alive || !jvBox(P.lockTgt))) { P.lockTgt = null; P.lockT = 0; }
    if (best && !P.lockTgt) { if (P.lockSeek !== best) { P.lockSeek = best; P.lockT = 0; P.jvN = 0; } P.lockT += dt;
      const beats = [0.05, 0.42, 0.79, 1.16, 1.5, 1.58, 1.66]; /* 삑 삑 삑 삑, then 삐비빅 */
      while (P.jvN < beats.length && P.lockT >= beats[P.jvN]) { const k = P.jvN++; jvBeep(k < 4 ? 1046 : 1568, k < 4 ? 0.09 : 0.055, k < 4 ? 1 : 1.1); }
      if (P.lockT >= 1.78) { P.lockTgt = best; P.jvTone = 0; jvBeep(2093, 0.32, 1.15); } }
    else if (!best && !P.lockTgt) { P.lockT = Math.max(0, (P.lockT || 0) - dt * 2.5); if (P.lockT <= 0) { P.lockSeek = null; P.jvN = 0; } }
    if (P.lockTgt) { P.jvTone = (P.jvTone || 0) - dt; if (P.jvTone <= 0) { P.jvTone = 0.6; jvBeep(2093, 0.07, 0.55); } P.lockSeek = P.lockTgt; }
  } else { P.lockT = 0; P.lockTgt = null; P.lockSeek = null; }
  // an electric multi-barrel (w.spin): the barrels spin up while the trigger is held and run down after; it fires only at speed,
  // several rounds a frame if need be, so the rate holds at any frame rate
  if (w.spin) { const hold = ctl && MS.l && !P.noFire; P.spin = clamp((P.spin || 0) + (hold ? dt / 0.3 : -dt / 0.9), 0, 1); if (!hold || P.spin < 0.9) P.fireCd = Math.max(P.fireCd, 0); } else P.spin = 0;
  if (w.spin && ctl && MS.l && !P.noFire && P.spin >= 0.9) { let n = 0; while (P.fireCd <= 0 && n++ < 6) { const cd = P.fireCd; fireWeapon(w, st); P.fireCd = cd + 60 / w.rpm; } }
  // fire
  else if (ctl && MS.l && !P.noFire && !w.noFire && !w.spin) {
    if (P.sprinting) { P.sprintBlock = 0.3; }
    else if (P.fireCd <= 0 && P.reloadT <= 0 && P.switchT <= 0 && P.throwT <= 0 && P.meleeT <= 0 && P.sprintK < 0.35 && (w.auto || !P.fireLatch)) {
      P.fireLatch = true;
      if (w.special === 'naval') fireDesignator();
      else if (st.mag <= 0) { SFX.click(); P.fireCd = 0.25; if (st.res > 0) startReload(); }
      else fireWeapon(w, st);
    }
  }
  if (ctl && st.mag <= 0 && st.res > 0 && P.reloadT <= 0 && !w.noFire && !w.noAmmo && P.fireCd <= 0 && P.switchT <= 0) startReload();
  // viewmodel pose
  const ads = P.ads, sp = P.sprintK;
  const hip = w.vm === 'rpg' ? [0.2, -0.205, -0.5] : w.vm === 'atgm' ? [0.32, -0.27, -0.46] /* carried low on the right: the CLU box no longer fills half the view */ : w.vm === 'aa' ? [0, -0.05, 0] : w.vm === 'pintle' ? [0, -0.2, -0.05] : w.heavy ? [0.17, -0.13, -0.3] : w.vm === 'binoc' ? [0.0, -0.13, -0.3] : w.vm === 'pistol' ? [0.14, -0.15, -0.38] : [0.135, -0.15, -0.4];
  const adsP = [-VM.sx, -VM.sy, -(VM.eye || 0.24) - VM.sz]; /* VM.eye: how far behind the sight the eye sits (the AK's rear sight is mid-gun, a prism sight wants the eye close) */
  let px = lerp(hip[0], adsP[0], ads), py = lerp(hip[1], adsP[1], ads), pz = lerp(hip[2], adsP[2], ads);
  let rx = 0, ry = 0, rz = 0;
  // sprint pose
  px = lerp(px, 0.1, sp); py = lerp(py, -0.2, sp); pz = lerp(pz, -0.26, sp); rx += -0.35 * sp; ry += 0.75 * sp; rz += 0.25 * sp;
  // bob
  const bobA = Math.min(P.speed / 4.4, 1.6) * (1 - ads * 0.9);
  px += Math.sin(P.bob) * 0.012 * bobA * (1 + sp); py += -Math.abs(Math.cos(P.bob)) * 0.012 * bobA * (1 + sp * 1.2);
  rz += Math.sin(P.bob) * 0.04 * bobA * sp;
  // idle breathing
  py += Math.sin(G.time * 1.6) * 0.0025 * (1 - ads * 0.8); px += Math.cos(G.time * 0.8) * 0.0015 * (1 - ads * 0.8);
  // sway
  px -= P.swayX * 0.2 * (1 - ads * 0.7); py += P.swayY * 0.2 * (1 - ads * 0.7); ry += P.swayX * 0.6 * (1 - ads * 0.7); rx += P.swayY * 0.5 * (1 - ads * 0.7);
  py += (P.landY || 0) * 0.35 * (1 - ads * 0.6); rx += (P.landY || 0) * 0.5 * (1 - ads * 0.6); /* the landing dips the gun a beat behind the view */
  // kick
  pz += P.kick * 0.05 * (1 - ads * 0.5); rx += P.kick * 0.09 * (1 - ads * 0.7);
  // crouch tilt
  rz += P.crouch * 0.03 * (1 - ads);
  // reload anim
  const lhT = VM.lh0 ? _lh.copy(VM.lh0) : null; VM.inRack = false; let la = VM.lk, lb = VM.lk, lt = 0, lp = null; /* the left hand goes from one hold (la) to another (lb) */
  if (P.reloadT > 0) {
    const k = 1 - P.reloadT / P.reloadDur, empty = P.reloadEmpty;
    // gun tilts toward the support hand, then back
    const tilt = smooth(clamp(k / 0.12, 0, 1)) * (1 - smooth(clamp((k - 0.86) / 0.14, 0, 1)));
    if (w.vm === 'rifle' || w.vm === 'sniper' || w.vm === 'pistol') { const pi = w.vm === 'pistol', ch = empty && !pi && w.vm !== 'sniper' ? smooth(clamp((k - 0.68) / 0.08, 0, 1)) : 0; /* brought up in front of the face, the magazine well rolled round to where we can see the hand work; rolled back level to reach the charging handle */
      rx += (pi ? 0.3 : 0.24) * tilt * (1 - 0.5 * ch); ry += (pi ? 0.2 : 0.3) * tilt; rz -= (pi ? 0.35 : 0.5) * tilt * (1 - 1.1 * ch); py += (pi ? 0.07 : 0.055) * tilt; px -= (pi ? 0.03 : 0.035) * tilt; pz -= 0.02 * tilt; }
    else if (w.vm === 'rpg') { rx += 0.16 * tilt; ry += 0.42 * tilt; rz -= 0.22 * tilt; py += 0.03 * tilt; px -= 0.02 * tilt; pz -= 0.05 * tilt; } /* the muzzle brought up and across, where the round goes in */
    else { rx += -0.22 * tilt; rz += 0.5 * tilt; py -= 0.04 * tilt; px -= 0.02 * tilt; ry += 0.12 * tilt; }
    if (VM.mag && VM.magHome && lhT && (w.vm === 'rifle' || w.vm === 'pistol' || w.vm === 'sniper')) {
      const mh = VM.magHome, under = _lh2.set(mh.x - 0.01, mh.y - 0.06, mh.z + 0.02), low = _lh3.set(mh.x - 0.08, mh.y - 0.42, mh.z + 0.18);
      const seg = (a, b) => smooth(clamp((k - a) / (b - a), 0, 1));
      // 0-.14 hand to mag · .14-.3 pull & drop · .3-.48 fetch new · .48-.64 insert · .64-.7 slap · .7-.86 charge (empty) / return
      const mk = w.vm === 'pistol' ? 'magp' : 'mag', rk = !VM.rackP || w.vm === 'pistol' ? 'rack' : VM.rackP.x > 0 ? 'over' : 'palm'; if (k < 0.64) { la = VM.lk; lb = mk; lt = k < 0.14 ? seg(0, 0.14) : 1; const o = k < 0.14 ? Math.sin(seg(0, 0.14) * Math.PI) : k > 0.27 && k < 0.48 ? Math.sin(clamp((k - 0.27) / 0.13, 0, 1) * Math.PI) : 0; if (o > 0) lp = fpMix(k < 0.14 ? fpMix(FPP[VMHOLD[la].p], FPP[VMHOLD[mk].p], lt) : FPP[VMHOLD[mk].p], FPP.open, o); } else if (k < 0.7) { la = mk; lb = 'slap'; lt = seg(0.64, 0.665); }
      else if (empty && w.vm !== 'sniper') { la = k < 0.84 ? 'slap' : rk; lb = k < 0.84 ? rk : VM.lk; lt = k < 0.84 ? seg(0.7, 0.78) : seg(0.84, 1); } else { la = 'slap'; lb = VM.lk; lt = seg(0.7, 0.9); }
      if (k < 0.14) lhT.lerp(under, seg(0, 0.14));
      else if (k < 0.3) { lhT.copy(under).lerp(low, seg(0.14, 0.3)); VM.mag.position.copy(mh).add(_lh4.set(-0.01, -0.42 * seg(0.14, 0.3), 0.18 * seg(0.14, 0.3))); VM.mag.rotation.x = VM.magRot + 0.6 * seg(0.14, 0.3); }
      else if (k < 0.48) { lhT.copy(low); VM.mag.visible = k > 0.38; VM.mag.position.copy(mh).add(_lh4.set(-0.07, -0.36, 0.16)); VM.mag.rotation.x = VM.magRot + 0.3; }
      else if (k < 0.64) { const q = seg(0.48, 0.64); lhT.copy(low).lerp(under, q); VM.mag.visible = true; VM.mag.position.copy(mh).add(_lh4.set(-0.07 * (1 - q), -0.36 * (1 - q) - 0.02 * Math.sin(q * Math.PI), 0.16 * (1 - q))); VM.mag.rotation.x = VM.magRot + 0.3 * (1 - q); }
      else if (k < 0.7) { lhT.copy(under).add(_lh4.set(0, 0.03 * Math.sin(seg(0.64, 0.7) * Math.PI), 0)); VM.mag.position.copy(mh); VM.mag.rotation.x = VM.magRot; if (!P.slapped) { P.slapped = true; P.kick = Math.min(1, P.kick + 0.5); SFX.click(); } }
      else { VM.mag.position.copy(mh); VM.mag.rotation.x = VM.magRot;
        if (empty && w.vm !== 'sniper') { const cp = VM.rackP ? _lh2.copy(VM.rackP) : _lh2.set(w.vm === 'pistol' ? 0 : -0.05, w.vm === 'pistol' ? 0.05 : 0.04, w.vm === 'pistol' ? 0.06 : 0.08); const q1 = seg(0.7, 0.78), q2 = seg(0.78, 0.84), q3 = seg(0.84, 1); lhT.copy(under).lerp(cp, q1); lhT.z += VM.rackDz * q2 * (1 - q3); VM.inRack = q3 <= 0; VM.rackQ = q2; if (q3 > 0) lhT.copy(cp).lerp(VM.lh0, q3); if (q2 > 0.9 && !P.racked) { P.racked = true; SFX.click(); vmRelease(); } }
        else lhT.copy(under).lerp(VM.lh0, seg(0.7, 0.9)); }
    }
    if (VM.mag && VM.magHome && w.vm === 'rpg' && lhT) { /* the spent tube is lifted out to the right (the sight's arm stands on the left) and dropped, a new one with its warhead comes up the same way and is pressed home, the hand goes back to the front grip */
      const seg = (a, b) => smooth(clamp((k - a) / (b - a), 0, 1)), old = k < 0.38, at = seg(0.05, 0.16), o1 = seg(0.16, 0.24), o2 = seg(0.21, 0.36), n2 = 1 - seg(0.42, 0.62), n1 = 1 - seg(0.6, 0.7), back = seg(0.8, 0.96), a = old ? o1 : n1, b = old ? o2 : n2; la = VM.lk; lb = 'tube'; lt = old ? at : 1 - back;
      VM.extra.visible = !old || st.mag > 0; VM.mag.position.set(0.15 * a, 0.012 * Math.sin(a * Math.PI) - 0.62 * b, -0.08 * b); VM.mag.rotation.x = 0.35 * b; VM.mag.rotation.z = -0.3 * a;
      _lh2.set(0, -0.07, -0.24).applyEuler(VM.mag.rotation).add(VM.mag.position); if (old) lhT.lerp(_lh2, at); else lhT.copy(_lh2).lerp(VM.lh0, back);
      if (k > 0.7 && !P.slapped) { P.slapped = true; P.kick = Math.min(1, P.kick + 0.35); SFX.click(); } }
  } else { P.slapped = false; P.racked = false; if (VM.mag) { VM.mag.visible = true; if (w.vm === 'rpg' && VM.extra) VM.extra.visible = st.mag > 0; if (VM.magHome) { VM.mag.position.copy(VM.magHome); VM.mag.rotation.x = VM.magRot; if (w.vm === 'rpg') VM.mag.rotation.z = 0; } } }
  // the action: carrier / slide back and forward with each shot, held back when empty, pulled with the hand when charging
  if (VM.recip) { VM.cycT += dt; const t = VM.cycT / VM.cycDur; let b = t < 1 ? (t < 0.35 ? smooth(t / 0.35) : 1 - smooth((t - 0.35) / 0.65)) : 0; if (P.lockBack) b = 1;
    let off = b * VM.travel; if (VM.inRack && P.reloadT > 0 && !P.racked) off = Math.max(off, Math.min(VM.travel + 0.02, (P.lockBack ? VM.travel : 0) + VM.rackDz * (VM.rackQ || 0)));
    VM.recip.position.z = VM.recipZ + off; }
  if (VM.trig) VM.trig.rotation.x = damp(VM.trig.rotation.x, VM.trigR - ((ctl && MS.l && !P.sprinting && P.switchT <= 0 && P.reloadT <= 0) ? 0.35 : 0), 30, dt);
  vmBrass(dt);
  // bolt action cycling after each shot
  if (VM.bolt) { const bk = P.boltT > 0 ? 1 - P.boltT / (w.bolt || 1) : 1; if (P.boltT > 0 && bk > 0.48 && !VM.boltEj) { VM.boltEj = true; vmEject(); } if (P.boltT <= 0) VM.boltEj = false; const pull = bk < 0.25 ? 0 : bk < 0.75 ? Math.sin((bk - 0.25) / 0.5 * Math.PI) : 0; VM.bolt.position.z = 0.08 + 0.09 * pull; VM.bolt.rotation.z = 1.2 * Math.min(1, Math.sin(Math.min(1, bk / 0.8) * Math.PI) * 1.6) * (P.boltT > 0 ? 1 : 0); if (P.boltT > 0) { rz += 0.12 * Math.sin(bk * Math.PI); py -= 0.02 * Math.sin(bk * Math.PI); } }
  if (VM.L && lhT) { vmHandPut(VM.L, lhT, la, lb, lt, VM.ls, lp); vmRight(dt, ctl && MS.l && !P.sprinting && P.switchT <= 0 && P.reloadT <= 0, P.sprinting || P.reloadT > 0 || P.switchT > 0); }
  if (P.switchT > 0) { const k = P.switchT > 0.22 ? (0.45 - P.switchT) / 0.23 : P.switchT / 0.22; py -= 0.35 * smooth(clamp(k, 0, 1)); rx -= 0.6 * smooth(clamp(k, 0, 1)); }
  if (P.stow) { py -= 0.5 * P.stow; rx -= 0.5 * P.stow; } /* put aside for close work */
  if (P.throwT > 0) { const t = NADE_T - P.throwT, e = smooth(clamp(t / 0.2, 0, 1)) * (1 - smooth(clamp((t - 0.86) / 0.26, 0, 1))); py -= 0.5 * e; px += 0.06 * e; rx -= 0.55 * e; rz -= 0.35 * e; } /* the rifle drops away on its sling while both hands are busy */
  if (P.meleeT > 0) { const k = 1 - P.meleeT / 0.45; const e = Math.sin(k * Math.PI); px -= 0.12 * e; pz -= 0.15 * e; ry += 0.9 * e; rz -= 0.4 * e; }
  if (w.heavy) { pz += 0.06 * (1 - ads); }
  VM.root.position.set(px, py, pz); VM.root.rotation.set(rx, ry, rz);
  const overlay = w.overlay && ads > 0.85;
  VM.root.visible = !G.cut && P.alive && !overlay && !P.hideVM;
  handsUpdate(dt);
  vmFlash.intensity = damp(vmFlash.intensity, 0, 30, dt);
  if (VM.flash) { VM.flashT -= dt; if (VM.flashT <= 0) VM.flash.visible = false; }
}
const _hd = v3(), _d = v3(), _o = v3(), _lh = v3(), _lh2 = v3(), _lh3 = v3(), _lh4 = v3();
/* the K808 hatch minigun (weapon k21mg, 2026-12-17): the M134 built for 북쪽으로's door (m10DoorGun, m10GunVoice) hung in front of us
   while we ride a hatch with it: barrels spinning with the motor, flash and smoke, its own whine and roar; the rounds leave its muzzle */
const HMG = { gun: null, voice: null, tok: -1, mz: null };
function hatchMinigunTick(dt) {
  const on = G.mode === 'play' && !!P.ride && curId() === 'k21mg' && !G.cut && P.alive && !P.hideVM;
  if (HMG.tok !== G.token) { if (HMG.gun) camera.remove(HMG.gun.g); HMG.gun = null; if (HMG.voice) HMG.voice.stop(); HMG.voice = null; HMG.tok = G.token; if (G.extMuzzle === HMG.mz) G.extMuzzle = null; }
  if (on && !HMG.gun) { HMG.gun = m10DoorGun(); HMG.gun.g.position.set(0.08, -0.5, -0.62); HMG.gun.g.rotation.set(0.1, -0.05, 0); HMG.mz = () => HMG.gun.muz.getWorldPosition(v3()); }
  if (HMG.gun) HMG.gun.g.visible = on;
  if (on) G.extMuzzle = HMG.mz; else if (G.extMuzzle === HMG.mz) G.extMuzzle = null;
  if (HMG.voice && HMG.voice.dead) HMG.voice = null;
  const spin = on ? P.spin || 0 : 0, since = G.time - (G.pShotT ?? -9), firing = on && since >= 0 && since < 0.14; /* a slow frame must not shut its roar off for a moment */
  if (on && !HMG.voice && AU.ctx) HMG.voice = m10GunVoice(); if (HMG.voice) HMG.voice.set(spin, firing);
  if (!on || !HMG.gun) return; const g = HMG.gun;
  g.spin.rotation.z += dt * spin * 55; g.flash.visible = firing && Math.random() < 0.8; if (g.flash.visible) { g.flash.rotation.z = rand(0, TAU); const k = rand(0.7, 1.3); g.flash.scale.set(k, k, k); }
  g.g.position.z = -0.62 + (firing ? rand(0.004, 0.012) : 0); g.g.position.x = 0.08 + (firing ? rand(-0.004, 0.004) : 0);
  if (firing) { if (Math.random() < 0.3) G.shake = Math.max(G.shake, 0.035); }
  else if (spin > 0.1 && Math.random() < 0.15) { const m = g.muz.getWorldPosition(v3()); particle({ x: m.x, y: m.y, z: m.z, vx: 0, vy: 0.4, vz: 0, life: 1.2, size: 0.12, size1: 0.6, alpha: 0.25, color: [0.7, 0.7, 0.7], drag: 1 }); }
}
/* a mounted automatic grenade launcher (K4, 40 mm, 2026-12-17 북쪽으로 door gun): its sight is ranged on what the reticle is on, so the
   round is lobbed to land there, the platform's own speed allowed for (P.ride.vel) — what you see in the reticle is where it bursts,
   after a flight you can watch. A deep thump and the receiver kicking back (G.aglKick), not a rocket's back-blast */
/* its voice (2026-12-17 user: "뽕 이런 소리가 메인, 쉭이 메인이 아님"): a hollow, round 뽕 — a short tone falling from 260 to 110 Hz with
   a pop of gas on its front edge and some weight under it — then the bolt slamming home and the roll of it off the blocks; only a
   breath of hiss as the round leaves */
function aglSound() { if (gunPlay('agl')) return; /* the rendered K4 (08b), once ready; this synth until then */
  tone({ dur: 0.12, f: 260, f2: 105, type: 'sine', gain: 1.1, att: 0.002, wet: 0.3 });
  tone({ dur: 0.1, f: 520, f2: 210, type: 'triangle', gain: 0.22, att: 0.002, wet: 0.25 });
  noiseBurst({ dur: 0.055, f: 760, f2: 320, type: 'bandpass', q: 1.8, gain: 0.75, att: 0.001, wet: 0.3 });
  tone({ dur: 0.22, f: 95, f2: 42, type: 'sine', gain: 0.55, att: 0.004, wet: 0.3 });
  noiseBurst({ t: 0.03, dur: 0.14, f: 4800, f2: 3000, type: 'highpass', gain: 0.04, att: 0.02, wet: 0.4 });
  tone({ t: 0.07, dur: 0.035, f: 1500, f2: 800, type: 'square', gain: 0.05, wet: 0.1 });
  noiseBurst({ t: 0.02, dur: 0.6, f: 260, type: 'lowpass', gain: 0.22, att: 0.02, wet: 0.95, brown: true });
}
function fireAGL(w, mz) {
  const dir = _d.clone(), eye = camera.position, V = w.pspeed || 150, maxR = w.range || 650;
  let dist = Math.min(rayWorld(eye, dir, maxR).t, maxR);
  for (let s = 6; s < dist; s += 6) { const x = eye.x + dir.x * s, y = eye.y + dir.y * s, z = eye.z + dir.z * s; if (y < G.groundAt(x, z)) { dist = s; break; } } /* the ground, where nothing stands */
  for (const a of G.actors) { if (!a.alive || a.team !== 'enemy') continue; const c = a.chest(v3()), t = c.clone().sub(eye).dot(dir); if (t > 0 && t < dist && c.distanceTo(eye.clone().addScaledVector(dir, t)) < 1.2) dist = t; } /* a man on the line: on him, not on the wall behind */
  const tgt = eye.clone().addScaledVector(dir, dist), pv = (P.ride && P.ride.vel) || v3(), u = dir.clone().multiplyScalar(V), need = v3();
  for (let k = 0; k < 4; k++) { const t = Math.max(0.05, tgt.distanceTo(mz) / Math.max(20, u.clone().add(pv).length())); need.subVectors(tgt, mz).addScaledVector(pv, -t); need.y += 4.9 * t * t; u.copy(need).setLength(V); }
  const sp = w.sa || 0.004; u.x += rand(-1, 1) * sp * V; u.y += rand(-1, 1) * sp * V; u.z += rand(-1, 1) * sp * V;
  const prA = new Proj('gl', mz.clone(), u.add(pv), { team: 'player', owner: PT, blast: w.blast });
  aglSound();
  FX.muzzle(mz, dir, 1.1); flashLight(mz, 0xffa050, 8, 8, 0.05);
  for (let i = 0; i < 3; i++) particle({ x: mz.x, y: mz.y, z: mz.z, vx: dir.x * rand(3, 6) + pv.x, vy: rand(0, 0.8) + pv.y, vz: dir.z * rand(3, 6) + pv.z, life: rand(0.5, 0.9), size: 0.25, size1: 1.1, alpha: 0.35, color: [0.75, 0.73, 0.7], drag: 2 });
  G.aglKick = 1; P.kick = 0.35; G.shake = Math.max(G.shake, 0.05); P.punchP += (w.rec || 0.004);
  alertEnemies(80);
}
function fireWeapon(w, st) {
  st.mag--; if (w.infinite) st.mag = w.mag; P.fireCd = 60 / w.rpm; if ((w.vm === 'rifle' || w.vm === 'pistol') && !w.proj) { VM.cycT = 0; VM.cycDur = w.vm === 'pistol' ? 0.1 : Math.min(0.07, 60 / w.rpm * 0.85); vmEject(); if (st.mag <= 0 && VM.holdOpen) P.lockBack = true; } /* the action cycles, the brass flies, empty it locks back */ G.stats.shots++; G.lastShot = { id: curId(), t: G.time }; // what we last fired, so the squad knows a rocket kill was ours
  camera.getWorldDirection(_d);
  const mz = VM.muzzle.getWorldPosition(v3()); // in vm space; we need world muzzle approx
  const worldMz = camera.position.clone().addScaledVector(_d, 0.9).add(_r.clone().multiplyScalar(0.12 * (1 - P.ads))).add(v3(0, -0.12 * (1 - P.ads), 0));
  if (w.extMuzzle && G.extMuzzle) worldMz.copy(G.extMuzzle());
  if (w.agl) { fireAGL(w, worldMz); return; }
  if (w.proj) {
    if (w.proj === 'sam') {
      // heat seeker: locked target first, otherwise whatever enemy aircraft is closest to where it was pointed; it re-acquires if its target dies
      const dir = _d.clone(); const from = camera.position.clone().addScaledVector(dir, 0.9).add(v3(0, -0.1, 0));
      const seek = (pos, fwd, maxAng) => { let best = null, bs = 1e9; for (const v of samSees()) { if (!v.alive || !v.air || v.team !== 'enemy') continue; const dv = v3().subVectors(v.pos, pos); const L = dv.length(); if (L > 900) continue; const ang = Math.acos(clamp(dv.normalize().dot(fwd), -1, 1)); if (ang > maxAng) continue; const sc = ang * 200 + L * 0.2; if (sc < bs) { bs = sc; best = v; } } return best; };
      let tgt = (P.lockTgt && P.lockTgt.alive && P.lockTgt) || (P.lockSeek && P.lockSeek.alive && P.lockSeek) || seek(camera.position, dir, 1.1);
      let pr = null;
      pr = new Proj('missile', from, dir.clone().multiplyScalar(30), { look: 'samm', team: 'player', owner: PT, turn: 7, accel: 70, vmax: 130, prox: 6,
        guide: () => { if (!tgt || !tgt.alive) tgt = seek(pr.pos, pr.vel.clone().normalize(), 1.6); if (!tgt) return null; const lead = tgt.vel ? tgt.vel.clone().multiplyScalar(Math.min(1.5, pr.pos.distanceTo(tgt.pos) / Math.max(30, pr.vel.length()))) : v3(); return tgt.pos.clone().add(lead); } });
      SFX.shot('rpg'); P.kick = 1; G.shake += 0.2; P.lockT = 0; P.lockTgt = null; FX.muzzle(worldMz, _d, 1.4); return;
    }
    if (w.proj === 'missile' && curId() === 'atgm') { fireJavelin(_d.clone(), worldMz); return; }
    let speed = w.proj === 'gl' ? 95 : w.proj === 'rocket' ? 75 : w.proj === 'missile' ? 32 : 420;
    const dir = _d.clone(); if (w.proj === 'flak') { dir.x += rand(-1, 1) * w.sa; dir.y += rand(-1, 1) * w.sa; dir.z += rand(-1, 1) * w.sa; dir.normalize(); }
    const from = camera.position.clone().addScaledVector(dir, w.proj === 'flak' ? 2.2 : 0.8).add(v3(0, -0.15, 0));
    const pr = new Proj(w.proj, from, dir.multiplyScalar(speed), { team: 'player', owner: PT, fuse: w.proj === 'flak' ? rand(0.6, 1.6) : undefined, guide: w.proj === 'missile' ? missileGuide : null });
    if (w.proj === 'flak') { tracer(from, from.clone().add(pr.vel.clone().multiplyScalar(0.25)), [1, 0.8, 0.4], 420); SFX.shot('flak'); P.kick = 0.4; G.shake += 0.03; }
    else { SFX.shot('rpg'); P.kick = 1; G.shake += 0.25; for (let i = 0; i < 18; i++) particle({ x: camera.position.x - _d.x * 1.2, y: camera.position.y, z: camera.position.z - _d.z * 1.2, vx: -_d.x * rand(4, 10) + rand(-1, 1), vy: rand(0, 1.5), vz: -_d.z * rand(4, 10) + rand(-1, 1), life: rand(1, 2), size: 0.6, size1: 2.5, alpha: 0.5, color: [0.75, 0.74, 0.72], drag: 2 }); }
    FX.muzzle(worldMz, _d, 1.4); flashLight(worldMz, 0xffa050, 10, 10, 0.06);
    P.punchP += (w.rec || 0.03) * 0.5;
    alertEnemies(60);
    return;
  }
  // hitscan
  const moveSpread = Math.min(P.speed / 4.4, 1.4) * 0.02 * (1 - P.ads * 0.8);
  const spread = lerp(w.sh, w.sa, P.ads) + moveSpread + (P.onGround ? 0 : 0.04) - P.crouch * 0.005;
  const a = rand(0, TAU), r = Math.sqrt(Math.random()) * spread;
  const dir = _d.clone().addScaledVector(_r, Math.cos(a) * r).addScaledVector(camera.up.clone().applyQuaternion(camera.quaternion), Math.sin(a) * r).normalize();
  G.hmgShot = !!w.hmg; const hit = hitscan(camera.position, dir, 400, w.dmg, w.head ?? 3, PT); G.hmgShot = false;
  if (!w.spin || G.stats.shots % 3 === 0) tracer(worldMz, hit.point, [1, 0.8, 0.45], 500); /* a minigun's belt: one tracer in three, still a stream */
  FX.muzzle(worldMz, _d, w.sup ? 0.3 : 1);
  if (!w.sup && SET.sparks !== false) { flashLight(worldMz, 0xffaa50, w.mounted ? 12 : 6, w.mounted ? 14 : 9, 0.05); vmFlash.intensity = w.mounted ? 6 : 3; }
  if (w.mounted && VM.flash && w.vm !== 'none') { const big = w.mounted ? 1.9 : 0.9; VM.flashT = w.mounted ? 0.055 : 0.04; VM.flash.visible = true; VM.flash.rotation.z = rand(0, TAU); VM.flash.scale.set(big * rand(0.8, 1.2), big * rand(0.8, 1.2), big * rand(0.8, 1.3)); } // fire at the muzzle of the gun we hold
  SFX.shot(w.snd, undefined, P.weapons[P.cur]); G.pShotT = G.time; if (w.bolt) { P.boltT = w.bolt; P.fireCd = Math.max(P.fireCd, w.bolt); if (SET.adsToggle) P.adsOn = P.adsOn; }
  // recoil
  const recK = (1 - P.ads * 0.35) * (1 - P.crouch * 0.2);
  P.pitch += w.rec * recK; P.yaw += rand(-1, 1.2) * w.recH * recK;
  P.punchP += w.rec * 0.6; P.kick = Math.min(1, P.kick + 0.6);
  if (!w.quiet) alertEnemies(55); else alertEnemies(6);
}
/* the top-attack shot: a soft launch (the missile is kicked out of the tube and drops a little, then the flight motor lights a few
   metres out), a steep climb, and a dive onto the roof of whatever it was locked on to (or onto the point it was aimed at) */
function fireJavelin(dir, mz) {
  let tgt = (P.lockTgt && P.lockTgt.alive && P.lockTgt) || null; const from = camera.position.clone().addScaledVector(dir, 0.9).add(v3(0, -0.12, 0));
  const fixed = tgt ? null : (() => { const r = rayWorld(camera.position, dir, 650); return camera.position.clone().addScaledVector(dir, Math.min(r.t, 650)); })();
  const tp0 = tgt ? tgt.pos : fixed, dh0 = Math.hypot(tp0.x - from.x, tp0.z - from.z), apex = from.y + clamp(dh0 * 0.4, 18, 140); let dive = false, lit = false;
  const kick = dir.clone(); kick.y = Math.max(kick.y, 0) + 0.32; kick.normalize(); /* the top-attack round leaves the tube pitched up, whatever the sight looks down at: it would fly into the parapet otherwise */
  const pr = new Proj('missile', from, kick.multiplyScalar(14), { look: 'javm', team: 'player', owner: PT, turn: 2.6, accel: 55, vmax: 105, soft: 0.32, life: 16,
    guide: () => { if (!lit) { lit = true; SFX.jav(pr.pos); FX.muzzle(pr.pos.clone(), pr.vel.clone().normalize(), 1.6); flashLight(pr.pos, 0xffa050, 14, 12, 0.1); }
      const tp = tgt && tgt.alive ? tgt.pos.clone().add(v3(0, 1.4, 0)) : (tgt ? tgt.pos.clone() : fixed.clone()); const dh = Math.hypot(tp.x - pr.pos.x, tp.z - pr.pos.z);
      if (!dive && (dh < (pr.pos.y - tp.y) * 0.55 || dh0 < 45)) dive = true; /* up to the top of its climb, level, then over nearly vertical onto the roof of it */
      if (dive) { pr.o.turn = 5; return tp; }
      const f = Math.min(1, 30 / Math.max(1, dh)); return v3(lerp(pr.pos.x, tp.x, f), apex, lerp(pr.pos.z, tp.z, f)); } });
  SFX.javPop(); P.kick = 0.6; G.shake += 0.12; P.lockT = 0; P.lockTgt = null; P.lockSeek = null; P.jvN = 0;
  for (let i = 0; i < 14; i++) particle({ x: camera.position.x - dir.x * 1.1, y: camera.position.y - 0.1, z: camera.position.z - dir.z * 1.1, vx: -dir.x * rand(3, 7) + rand(-1, 1), vy: rand(0, 1), vz: -dir.z * rand(3, 7) + rand(-1, 1), life: rand(0.8, 1.6), size: 0.5, size1: 2, alpha: 0.45, color: [0.8, 0.8, 0.78], drag: 2 });
  alertEnemies(60);
}
function missionMuzzle() { return camera.position; }
function missileGuide() { if (!(P.ads > 0.5 && curId() === 'atgm')) return null; const d = v3(); camera.getWorldDirection(d); const r = rayWorld(camera.position, d, 600); return camera.position.clone().addScaledVector(d, Math.max(r.t, 20)); }
/* a flat naval shot would bury itself in a hill between the ship and the mark: lob it just high enough to clear the ground on the way */
function navalFlight(from, tp, g) {
  for (let T = 2.4; T <= 6.01; T += 0.4) { let ok = true; const vy = (tp.y - from.y + 0.5 * g * T * T) / T;
    let px = from.x, py = from.y, pz = from.z;
    for (let i = 1; i <= 48 && ok; i++) { const t = (T * i) / 48, k = i / 48, x = lerp(from.x, tp.x, k), z = lerp(from.z, tp.z, k), y = from.y + vy * t - 0.5 * g * t * t;
      const near = Math.hypot(x - tp.x, z - tp.z) < 6; if (!near && y < G.groundAt(x, z) + 2) ok = false;
      else if (!near) { const d = v3(x - px, y - py, z - pz), L = d.length(); d.divideScalar(L); const r = rayWorld(v3(px, py, pz), d, L); if (r.c && r.t < L) ok = false; } // anything solid short of the last few metres stops the shell
      px = x; py = y; pz = z; }
    if (ok) return T; }
  return 0;
}
/* the ship's guns: four rounds on the mark */
function navalSalvo(at) {
    for (let i = 0; i < 4; i++) setGameTimeout(() => { const tp = at.clone().add(v3(rand(-4, 4), 0, rand(-4, 4))); const from = G.navalGun.clone().add(v3(rand(-6, 6), 0, 0)), gch = 4, T = navalFlight(from, tp, gch);
      if (T) { const vel = v3((tp.x - from.x) / T, (tp.y - from.y + 0.5 * gch * T * T) / T, (tp.z - from.z) / T); new Proj('naval', from, vel, { target: tp, src: PT, life: T + 3 }); }
      else { /* masked by a ridge: high-angle fire — the shell comes down steeply from the ship's side of the sky */ const b = v3(from.x - tp.x, 0, from.z - tp.z).normalize(), top = tp.clone().addScaledVector(b, 55).add(v3(0, 210, 0)); new Proj('naval', top, v3().subVectors(tp, top).normalize().multiplyScalar(150), { target: tp, src: PT, life: 6 }); } for (let k = 0; k < 4; k++) particle({ add: true, x: from.x, y: from.y, z: from.z, life: 0.3, size: rand(10, 18), color: [1, 0.7, 0.4] }); for (let k = 0; k < 12; k++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-4, 4), vy: rand(0, 3), vz: rand(-4, 4), life: rand(1.5, 3), size: 2, size1: 7, alpha: 0.4, color: [0.7, 0.7, 0.7], drag: 1.5 }); flashLight(from, 0xffa050, 80, 200, 0.2); SFX.shot('cannon', from); }, 2.4 + i * 0.45);
}
/* who answers the designator in this mission: the ship's guns, aircraft or the artillery — every message names the right one */
function desigSupport() {
  if (G.airMode || G.strikeMode === 'air') return { kind: 'air', wait: '다음 공격 편대 진입까지', ready: '공격 가능', reload: '편대 진입' };
  if (G.strikeMode === 'arty') return { kind: 'arty', wait: '포병 재장전 중…', ready: '사격 준비', reload: '재장전' };
  return { kind: 'naval', wait: '함포 재장전 중…', ready: '사격 준비', reload: '재장전' };
}
function fireDesignator() {
  if (P.ads < 0.8) { hint('우클릭으로 조준한 뒤 표적을 지정하세요', 2); return; }
  if ((G.navalCd || 0) > G.time) { hint(`${desigSupport().wait} ${Math.ceil(G.navalCd - G.time)}초`, 1.5); return; }
  const d = v3(); camera.getWorldDirection(d); const r = rayWorld(camera.position, d, 700); if (!r.c) { hint('표적을 지정할 수 없어요', 1.5); return; }
  const at = camera.position.clone().addScaledVector(d, r.t);
  if (G.desigHook && G.desigHook(at)) return; /* a scene of its own answers the mark (m9h-beach) */
  G.navalCd = G.time + (WD.desig.cooldown || 14); SFX.radio();
  if (desigSupport().kind === 'naval') subtitle('함포 통제', G.navalShip ? '좌표 수신. 함포 사격 개시!' : '좌표 수신. 사격 개시, 탄착까지 5초.', 3, true);
  G.navalMark = { pos: at.clone(), t: G.time + 5.5 };
  if (G.airMode) {
    subtitle('항공 통제', '좌표 수신. 이글 2-1, 공격 진입한다.', 3, true); G.navalCd = G.time + 10;
    const yaw = Math.atan2(at.x - camera.position.x, at.z - camera.position.z);
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    setGameTimeout(() => jetPass([at.x - dx * 900, 70, at.z - dz * 900], [at.x + dx * 900, 110, at.z + dz * 900], { speed: 280, bombs: [[at.x - dx * 4, at.z - dz * 4], [at.x, at.z], [at.x + dx * 4, at.z + dz * 4]], src: PT, dmg: 300, vdmg: 900 }), 1.2);
    return;
  }
  if (G.strikeMode === 'air') { // close air support: a pair of jets runs in over the mark
    subtitle('항공 통제', '표적 확인. 바이퍼 편대 투하 진입, 4초.', 2.6, true); G.navalMark = { pos: at.clone(), t: G.time + 4.5 };
    setGameTimeout(() => { const dx = rand(-1, 1) > 0 ? 1 : -1; for (let k = 0; k < 2; k++) setGameTimeout(() => jetPass([at.x - dx * 700, 90, at.z + rand(-40, 40)], [at.x + dx * 700, 110, at.z + rand(-40, 40)], { speed: 300, bombs: [[at.x + rand(-4, 4), at.z + rand(-4, 4)], [at.x + rand(-8, 8), at.z + rand(-8, 8)]], dmg: 400, vdmg: 700, noPlayer: true, src: PT }), k * 0.5); }, 1.2);
    return;
  }
  if (G.strikeMode === 'arty') { // division artillery: a sheaf of shells on the mark
    subtitle('포병 통제', '좌표 수신. 효력사, 탄착 6초.', 2.6, true); G.navalMark = { pos: at.clone(), t: G.time + 6.5 };
    for (let i = 0; i < 8; i++) setGameTimeout(() => { const tp = at.clone().add(v3(rand(-8, 8), 0, rand(-8, 8))); new Proj('naval', tp.clone().add(v3(rand(-6, 6), 160, rand(-6, 6))), v3(rand(-2, 2), -150, rand(-2, 2)), { target: tp, src: PT }); }, 3.6 + i * 0.25);
    return;
  }
  if (G.navalShip && G.navalGun) navalSalvo(at);
  else
  for (let i = 0; i < 4; i++) setGameTimeout(() => { const tp = at.clone().add(v3(rand(-5, 5), 0, rand(-5, 5))); new Proj('naval', tp.clone().add(v3(-60, 260, 120)), v3(60, -260, -120).normalize().multiplyScalar(140), { target: tp, src: PT }); }, 3 + i * 0.5);
}
function startReload() {
  const w = curW(), st = P.ammo[curId()]; if (!st || w.noFire || w.noAmmo) return;
  if (P.reloadT > 0 || st.mag >= (w.mag ?? 0) || st.res <= 0 || P.switchT > 0) return;
  P.reloadEmpty = st.mag <= 0; P.reloadT = P.reloadDur = (w.reload ?? 2) + (P.reloadEmpty && !w.bolt && w.vm !== 'rpg' ? 0.45 : 0); P.slapped = P.racked = false; SFX.reload(w.vm === 'pistol' ? 'pistol' : w.vm); P.sprintBlock = 0;
}
function throwGrenade() { if (P.nades <= 0 || P.throwT > 0 || P.reloadT > 0 || P.switchT > 0 || curW().mounted) return; if (HANDS.mode) return; P.nades--; P.throwT = NADE_T; P.thrown = false; nadeStart(); }
function melee() {
  if (P.meleeT > 0 || curW().mounted) return; P.meleeT = 0.45; SFX.melee(); P.reloadT = 0;
  camera.getWorldDirection(_d);
  for (const a of G.actors) { if (!a.alive || a.team !== 'enemy') continue; const dv = v3().subVectors(a.chest(v3()), P.eyePos); const d = dv.length(); if (d < 2.3 && dv.normalize().dot(_d) > 0.55) { G.gunHit = 1; a.hurt(999, PT, false); G.gunHit = null; FX.blood(a.chest(v3())); showHit(true); break; } }
}
function interact() {
  const it = G.focusIt; if (!it) return;
  SFX.uiOk();
  if (it.once !== false) { const i = G.interactables.indexOf(it); if (i >= 0) G.interactables.splice(i, 1); }
  if (it.onUse) it.onUse(); if (it.res) it.res();
}
function alertEnemies(r) { for (const a of G.actors) if (a.alive && a.team === 'enemy' && a.state !== 'combat' && a.pos.distanceTo(P.pos) < r) { a.state = 'combat'; a.knownPos = P.pos.clone(); a.repath = rand(0, 0.6); if (a.o.onAlert) a.o.onAlert(a); } }

/* hitscan for player bullets */
/* friendly armour never stops the player's own rounds (its box collider is far bigger than the hull, and you may be riding on it) */
function playerSkip() { return G.vehicles.filter((v) => v.alive && v.team === 'ally' && !v.air); }
function hitscan(o, d, maxT, dmg, headMul, src) {
  const r = rayWorld(o, d, maxT, false, src === PT ? playerSkip() : null); let best = r.t, what = r.c, head = false, actor = null;
  if (src === PT) scriptedNearShot(o, d, best); /* set-piece men our rounds go close to are in the fight now */
  for (const a of G.actors) {
    if (!a.alive || a.noHit || (a.team !== 'enemy' && !(a.team === 'civ' && src === PT))) continue; /* our own rounds hit civilians too (and fail the mission, see Actor.die) */
    /* (2026-12-19 user: a head over a roof parapet would not take a hit) the head ball sits on the drawn head (it was a fixed point
       up the body: 8 cm off standing, up to 66 cm crouched or leaning) and is a little larger than the helmet */
    let hx = a.pos.x, hy = a.pos.y + a.h - 0.12, hz = a.pos.z;
    if (a.m && a.m.head && !a._inst && a.m.root.visible) { a.m.head.localToWorld(_hd.set(0, 0.13, 0)); if (_hd.distanceToSquared(a.pos) < 9) { hx = _hd.x; hy = _hd.y; hz = _hd.z; } }
    let t = raySphere(o.x, o.y, o.z, d.x, d.y, d.z, hx, hy, hz, 0.22);
    if (t >= 0 && t < best) { best = t; actor = a; head = true; what = null; }
    const bh = a.h - 0.3;
    const box = { min: { x: a.pos.x - 0.27, y: a.pos.y, z: a.pos.z - 0.27 }, max: { x: a.pos.x + 0.27, y: a.pos.y + bh, z: a.pos.z + 0.27 } };
    t = rayAABB(o.x, o.y, o.z, d.x, d.y, d.z, box, best);
    if (t >= 0 && t < best) { best = t; actor = a; head = false; what = null; }
  }
  for (const v of G.vehicles) if (v.alive && v.air) { const t = raySphere(o.x, o.y, o.z, d.x, d.y, d.z, v.pos.x, v.pos.y, v.pos.z, v.type === 'drone' ? 1.6 : 2.6); if (t >= 0 && t < best) { best = t; what = { ref: v }; actor = null; } }
  if (G.shotSteel && rayAABB(o.x, o.y, o.z, d.x, d.y, d.z, G.shotSteel.zone, best) >= 0) for (const c of G.shotSteel.L) { const t = rayAABB(o.x, o.y, o.z, d.x, d.y, d.z, c, best); if (t >= 0 && t < best) { best = t; what = { ref: G.shotSteel.ref }; actor = null; head = false; } } /* the 한강대교 arch steel: rounds stop on it (m7ArchSteel) */
  let crowdHit = null; if (src === PT && G.crowds) for (const c of G.crowds) { const h = c.ray(o, d, best); if (h) { best = h.t; crowdHit = h; actor = null; head = false; what = null; } }
  if (src === PT && BG.troops.length) { const bt = bgShot(o, d, best); if (bt >= 0) { const pt = o.clone().addScaledVector(d, bt); G.stats.hits++; showHit(true); SFX.hit(); return { point: pt }; } } /* background troops on the line of fire */
  const point = o.clone().addScaledVector(d, best);
  if (crowdHit) { FX.blood(point); SFX.hit(); crowdHit.crowd.kill(crowdHit.i, d); civilianShot(); return { point }; }
  if (src === PT) for (const a of G.actors) { if (!a.alive || a.team !== 'enemy' || a === actor) continue; const c = a.chest(v3()); const toA = c.sub(o); const along = toA.dot(d); if (along < 0 || along > best + 1) continue; if (toA.addScaledVector(d, -along).length() < 2.2) a.supp = Math.min(2, (a.supp || 0) + 0.45); }
  if (actor) {
    G.stats.hits++;
    G.gunHit = src === PT ? best : null; actor.hurt(dmg * (head ? headMul : 1) * (best > 120 ? 0.8 : 1), src, head); G.gunHit = null; // a kill with our own rounds (and at what range): the only kind the squad remarks on
    FX.blood(point); showHit(!actor.alive, head && !actor.alive); if (head && !actor.alive) SFX.head(); else SFX.hit();
  } else if (what && what.ref) {
    const v = what.ref; if (v.isVehicle) { v.hurt(dmg, G.hmgShot ? 'hmg' : 'bullet', src); FX.sparks(point, 5); SFX.ricochet(point, 0.7); if (v.type === 'truck' || v.air) showHit(false); }
    else if (v.onShot) { v.onShot(point, src); FX.sparks(point, 4); SFX.ricochet(point, 0.6); } /* a scripted prop that reacts to being shot (a chandelier's chain) */
  } else if (what) {
    if (what === 'ground') { if (G.env.snow || G.env.snowGround) FX.snowPuff(point); else FX.dust(point, 6); }
    else { FX.dust(point, 5, [0.55, 0.53, 0.5], 0.15); FX.sparks(point, 2); }
    SFX.impact(point);
  } else if (G.waterY > -900 && d.y < 0) { const t = (G.waterY - o.y) / d.y; if (t > 0 && t < maxT) { const wp = o.clone().addScaledVector(d, t); FX.splash(wp, 0.2); return { point: wp }; } }
  return { point };
}

/* ---------------- damage / death ---------------- */
function damagePlayer(dmg, from, explosive = false) {
  if (!P.alive || P.god || G.cut) return;
  P.hp -= dmg; P.lastHit = G.time; P.hitK = Math.min(1, Math.max(P.hitK || 0, 0.62 + dmg / 80)); /* the red flash of this hit (hud) */ G.shake += explosive ? 0.4 : 0.12; P.punchP += rand(-0.02, 0.02); P.punchY += rand(-0.02, 0.02);
  SFX.hurt(dmg, explosive, from); dmgIndicator(from);
  if (P.hp <= 0) { P.hp = 0; playerDie(); }
}
function playerDie() {
  P.alive = false; P.deadT = 0; MS.l = MS.r = false; G.nvg = false;
  setTimeout(() => { if (G.mode !== 'play') return; G.paused = true; showScreen('fail'); $('failHead').textContent = '전사했습니다'; $('failTip').textContent = pick(FAIL_TIPS); if (document.pointerLockElement) document.exitPointerLock(); }, 1800);
}
const FAIL_TIPS = [
  '엄폐물 뒤에서 앉으면(C) 적에게 덜 노출돼요.',
  '체력은 피격 후 잠시 피하면 자동으로 회복돼요.',
  '적이 쏠 때 미니맵에 붉은 점으로 표시돼요.',
  '전차는 소총으로 부술 수 없어요. 대전차 화기를 찾으세요.',
  '정조준(우클릭)하면 탄이 훨씬 정확해져요.',
  '쓰러진 적 위를 지나가면 탄약을 주울 수 있어요.',
  '수류탄(G)으로 엄폐한 적을 몰아내세요.',
];

/* the box an enemy armoured vehicle wears on screen while we hold the 유도미사일: sized from its hull, null if out of range or off screen */
function jvBox(v) {
  if (!v || !v.alive || v.air || v.team !== 'enemy' || !v.m || !v.m.root.visible) return null; const d = v.pos.distanceTo(camera.position); if (d < 20 || d > 650) return null;
  const c = v.pos.clone(); c.y += (v.size ? v.size[1] : 2.4) * 0.5;
  if (!v.jvSeen || G.time - v.jvSeen.t > 0.25 || G.time < v.jvSeen.t) { const dir = c.clone().sub(camera.position), L = dir.length(); dir.divideScalar(L); const r = rayWorld(camera.position, dir, L, false, playerSkip()); v.jvSeen = { t: G.time, ok: !r.c || r.t > L - 4.5 || (r.c.ref && r.c.ref === v) }; } /* only what we can see: a tank behind a building wears no box */
  if (!v.jvSeen.ok) return null; _pv.copy(c).project(camera); if (_pv.z > 1 || Math.abs(_pv.x) > 1.02 || Math.abs(_pv.y) > 1.02) return null;
  const f = innerHeight / 2 / Math.tan((camera.fov * Math.PI) / 360), sz = v.size || [3.6, 2.4, 7], wd = Math.max(sz[0], sz[2] * 0.8);
  return { x: (_pv.x * 0.5 + 0.5) * innerWidth, y: (-_pv.y * 0.5 + 0.5) * innerHeight, w: Math.max(26, (wd / d) * f * 1.15), h: Math.max(20, (sz[1] / d) * f * 1.4), d };
}
/* the seeker's tone: two square waves a hair apart and a sine an octave down, through a low-pass, so it is a fat electronic 삑, not a thin whistle */
function jvBeep(f, dur, k = 1) {
  const c = AU.ctx; if (!c) return; const t = c.currentTime, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 1.5;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * k, t + 0.006); g.gain.setValueAtTime(0.32 * k, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const [ty, fr, gn] of [['square', f, 0.5], ['square', f * 1.006, 0.5], ['sine', f / 2, 0.9], ['triangle', f * 2, 0.15]]) { const o = c.createOscillator(); o.type = ty; o.frequency.value = fr; const og = c.createGain(); og.gain.value = gn; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.02); }
  lp.connect(g); g.connect(AU.sfx); const w = c.createGain(); w.gain.value = 0.12; g.connect(w); w.connect(AU.revIn);
}
