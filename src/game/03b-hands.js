/* ---------------- first-person hands: the arms and gloves for everything that is not shooting ----------------
   climbing a ladder hand over hand, working a detonator's wiring with cutters, shoving a jammed hatch open, crawling on the
   forearms, bracing on the ground after a blast and brushing the dust off. They live in the viewmodel scene beside the gun,
   which is hidden while they are up. handsSet(mode) shows them (null hides them); HANDS.k is a 0..1 progress some modes use */
const HANDS_PH_SH = v3(0.13, -0.5, -0.16);
const HANDS = { g: new THREE.Group(), mode: null, t: 0, k: 0, arms: [] };
vmScene.add(HANDS.g); HANDS.g.visible = false;
(function buildHands() {
  const sleeve = mat('hsleeve', { map: 'rok' }), glove = mat('hglove', { color: 0x2a2b26, rough: 0.9 }), steel = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), red = mat('hred', { color: 0xb0231c, rough: 0.6 });
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); HANDS.g.add(arm);
    const fore = new THREE.Mesh(boxGeo(0.085, 0.085, 1), sleeve); arm.add(fore); // stretched shoulder → wrist each frame
    const hand = new THREE.Group(); arm.add(hand);
    hand.add(new THREE.Mesh(boxGeo(0.075, 0.035, 0.09), glove)); // palm
    for (let f = 0; f < 4; f++) { const fg = new THREE.Mesh(boxGeo(0.015, 0.018, 0.055), glove); fg.position.set(-0.027 + f * 0.018, -0.006, -0.07); hand.add(fg); }
    const th = new THREE.Mesh(boxGeo(0.02, 0.02, 0.05), glove); th.position.set(s * -0.045, -0.004, -0.03); th.rotation.y = s * 0.6; hand.add(th);
    let tool = null; if (s > 0) { tool = new THREE.Group(); const j = new THREE.Mesh(boxGeo(0.012, 0.012, 0.07), steel); j.position.z = -0.1; tool.add(j); for (const h of [-1, 1]) { const g = new THREE.Mesh(boxGeo(0.016, 0.016, 0.09), red); g.position.set(h * 0.012, 0, -0.02); g.rotation.y = h * 0.12; tool.add(g); } hand.add(tool); tool.visible = false; }
    HANDS.arms.push({ s, arm, fore, hand, tool, sh: v3(s * 0.27, -0.5, 0.14), at: v3(), rot: v3() });
  }
})();
function handsSet(mode) { HANDS.mode = mode; HANDS.t = 0; HANDS.k = 0; HANDS.strain = 0; HANDS.target = null; HANDS.g.visible = !!mode; P.hideVM = !!mode; handsLook(G.mission && G.mission.civHands); for (const a of HANDS.arms) if (a.tool) a.tool.visible = mode === 'defuse'; }
/* a civilian (the revolution missions): dark jacket sleeves and bare hands instead of camo and gloves */
function handsLook(civ) { if (HANDS.civ === !!civ) return; HANDS.civ = !!civ; const sl = civ ? mat('hsleeveC', { color: 0x2a2c30, rough: 0.9 }) : mat('hsleeve', { map: 'rok' }), gl = civ ? mat('hskin', { color: 0xc49a7c, rough: 0.7 }) : mat('hglove', { color: 0x2a2b26, rough: 0.9 });
  for (const a of HANDS.arms) { a.fore.material = sl; for (const c of a.hand.children) if (c.isMesh) c.material = gl; } }
function handsUpdate(dt) {
  if (!HANDS.mode) return; const t = (HANDS.t += dt), m = HANDS.mode;
  for (const a of HANDS.arms) { const s = a.s, at = a.at, r = a.rot; let ph;
    if (m === 'ladder') { // hand over hand on the rails: one reaches as the other pulls down; dir -1 climbs down
      ph = t * 2.2 * (HANDS.dir || 1) + (s > 0 ? Math.PI : 0); const up = 0.5 + 0.5 * Math.sin(ph); at.set(s * 0.17, -0.22 + up * 0.32, -0.32); r.set(0.25, 0, s * -0.15); }
    else if (m === 'defuse') { // left hand steadies the detonator, right works the cutters into the loom; at the end the snip
      if (s < 0) { at.set(-0.09, -0.2 + Math.sin(t * 1.3) * 0.005, -0.36); r.set(-0.2, 0.3, 0.2); }
      else { const snip = HANDS.k > 0.92 ? Math.min(1, (HANDS.k - 0.92) / 0.08) : 0; at.set(0.07 + Math.sin(t * 3.1) * 0.012, -0.17 + Math.sin(t * 4.7) * 0.01 - snip * 0.03, -0.34 + Math.sin(t * 2.3) * 0.015); r.set(-0.1, -0.4, -0.5 + snip * 0.4); } }
    else if (m === 'push') { // both hands flat on the hatch above, shoving; it gives at k → 1
      const shove = Math.max(0, Math.sin(t * 7)) * 0.025 * (1 - HANDS.k); at.set(s * 0.15, 0.1 + HANDS.k * 0.18 + shove, -0.28); r.set(-1.3, 0, s * 0.1); }
    else if (m === 'crawl') { // forearms down, one hand reaching forward to pull while the other drags back
      ph = t * 2.6 + (s > 0 ? Math.PI : 0); const reach = 0.5 + 0.5 * Math.sin(ph); at.set(s * 0.19, -0.17 + Math.max(0, Math.cos(ph)) * 0.04, -0.36 - reach * 0.2); r.set(0.5, 0, s * 0.3); }
    else if (m === 'clap') { // applause: palms meet in front of the chest, the rhythm loose and a little uneven, HANDS.k = how hard
      const beat = t * 4.6 + Math.sin(t * 1.3) * 0.4, c = Math.pow(Math.abs(Math.cos(beat)), 3); at.set(s * (0.035 + 0.09 * (1 - c)), -0.2 + Math.sin(t * 0.9) * 0.01 + (HANDS.k || 0) * 0.06, -0.34); r.set(0.1, s * -1.35, s * 0.15); }
    else if (m === 'rope') { // rappelling: the guide hand up on the rope in front, the brake hand down by the hip; HANDS.k opens the brake (the rope runs) and the hand swings out
      const k = HANDS.k || 0; if (s < 0) { at.set(-0.05, -0.06 + Math.sin(t * 1.7) * 0.006, -0.34); r.set(-0.9, 0.2, 0.5); } else { at.set(0.1 + k * 0.08, -0.36 + k * 0.05, -0.26 + k * 0.04); r.set(-1.2 + k * 0.5, -0.3, -0.4 - k * 0.3); } }
    else if (m === 'grip') { // a lever in front: the right hand closed round it, pulling down and back as HANDS.k goes 0 → 1 (HANDS.strain shakes it); the left flat on the plate beside it
      const k = HANDS.k || 0, st = (HANDS.strain || 0) * Math.sin(t * 31) * 0.006;
      if (s < 0) { at.set(-0.17, -0.05 + st * 0.5, -0.42); r.set(1.45, 0, 0.12); } else { if (HANDS.target) at.copy(HANDS.target).add(v3(st, 0, 0)); else at.set(0.1 + st, -0.12 - k * 0.13, -0.37 + k * 0.08); r.set(0.15 + k * 0.35, 0, -1.45); } } /* HANDS.target: where the grip is in the viewmodel's space (a mission puts it on a lever in the world) */
    else if (m === 'shove') { // both palms flat on a door in front, shoving: HANDS.k is how far it has gone
      const k = HANDS.k || 0, j = Math.max(0, Math.sin(t * 8)) * 0.02 * (1 - k); at.set(s * 0.16, -0.09 + Math.sin(t * 2 + s) * 0.004, -0.4 - k * 0.14 - j); r.set(1.5, 0, s * -0.12); }
    else if (m === 'reach') { // one hand out for someone to grab, the other on the floor
      if (s < 0) { at.set(-0.15, -0.2, -0.38); r.set(1.1, 0, 0.2); } else { const k = HANDS.k || 0; at.set(0.05, -0.06 + k * 0.03, -0.46 - k * 0.06 + Math.sin(t * 5) * 0.006); r.set(0.4, 0, -0.5); } }
    else if (m === 'floor') { // knocked flat: both palms planted wide on the floor; HANDS.k pushes up (elbows lock, the arms tremble with the effort), HANDS.strain shakes them
      const k = HANDS.k || 0, tr = (0.004 + (HANDS.strain || 0) * 0.008) * Math.sin(t * 23 + s * 2) * k, sp = s * (0.27 - k * 0.04);
      at.set(sp + tr, -0.27 + k * 0.07 + tr * 0.5, -0.36 - k * 0.04 + (s > 0 ? 0.03 : 0)); r.set(1.35 - k * 0.15, s * -0.15, s * 0.45); }
    else if (m === 'phone') { /* a phone held up to read: the right hand behind it, the left forefinger tapping (epPhone fills HANDS.phone) */
      const F = HANDS.phone; if (!F) { at.set(s * 0.2, -0.6, -0.2); r.set(0, 0, 0); } else if (s > 0) { at.copy(F.grip); r.copy(F.gripR); } else if (F.tap) { at.copy(F.tap); r.copy(F.tapR); } else { at.set(-0.16, -0.36, -0.22); r.set(0.6, 0, 0.4); } }
    else if (m === 'brace') { // after a blast: a hand on the ground, the other brushing dust off the sleeve, then pushing up
      if (s < 0) { at.set(-0.15, -0.2 + HANDS.k * 0.06, -0.38); r.set(1.1, 0, 0.2); } else { const b = Math.sin(t * 9) * 0.06 * (1 - HANDS.k); at.set(0.06 + b, -0.15, -0.34); r.set(0.2, -0.6, -0.6); } }
    // place the hand and stretch the sleeve from the shoulder to the wrist
    a.hand.position.copy(at); a.hand.rotation.set(r.x, r.y, r.z);
    const sh = m === 'phone' && s > 0 ? HANDS_PH_SH : a.sh; /* a phone held up: the forearm comes up from below, not across the screen */ const d = v3().subVectors(at, sh), L = d.length(); a.fore.position.copy(sh).addScaledVector(d, 0.5); a.fore.scale.set(1, 1, L); a.fore.quaternion.setFromUnitVectors(v3(0, 0, 1), d.normalize()); }
}
