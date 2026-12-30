/* ========== 「남쪽으로」 (2026-12 rework): the RPG at 숭례문, on foot to 서울역, the helicopter down the 경부선 to 용산,
   the roof and the missiles, the rope down the glass, the three K808s, the CH-47 out of 노량진 ========== */

/* a wreck stays where it stopped. Nothing turns it or shoves it after that (a hit tank used to spin on the spot while an enemy
   tank pushed through it and drove on), and enemy armour that comes up to it halts short of it */
function m7Pin(v) {
  if (v.m7pin) return; v.m7pin = true; const p = v.pos.clone(), yaw = v.yaw; v.path = null; v.stopped = true; v.speed = 0; v.cs = 0; v.o.anchor = true; v.armed = false;
  G.updaters.push(() => { if (!v.m.root.parent || G.mode !== 'play') return true; v.pos.x = p.x; v.pos.z = p.z; v.yaw = yaw; v.m.root.position.x = p.x; v.m.root.position.z = p.z; v.m.root.rotation.y = yaw; if (v.syncCol) v.syncCol();
    for (const e of G.vehicles) if (e !== v && e.alive && !e.air && e.team === 'enemy' && v.team !== 'enemy' && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 18) { e.stopped = true; e.speed = 0; } });
}
/* a hit vehicle of ours: it brakes and skids off its line to the kerb under its own momentum, then burns where it stops */
function m7Lose(v, side = 1, o = {}) {
  if (!v || v.m7pin) return; const q = hgQ(v.pos, v.q || hgQ(v.pos)), fwd = v3(-Math.sin(v.yaw), 0, -Math.cos(v.yaw)), rt = v3(-fwd.z, 0, fwd.x);
  if (!o.quiet) { explode(v.pos.clone().add(v3(0, 1.6, 0)), { noPlayer: true, size: 3.4, dmg: 0, vdmg: 0, radius: 1 }); SFX.explosion(v.pos, 2); }
  v.invuln = true; v.armed = false; if (v.snd) { v.snd.stop(); v.snd = null; } v.sndKind = null;
  const burnt = mat('burnt', { color: 0x1d1b19, rough: 1 }); v.m.root.traverse((c) => { if (c.isMesh && !c.material.transparent && c.material !== MATS.k808in && c.material !== MATS.k808ind && !(v.m.inside && isChildOf(c, v.m.inside))) c.material = burnt; });
  if (o.toward) side = Math.sign(rt.x * (o.toward.x - v.pos.x) + rt.z * (o.toward.z - v.pos.z)) || side; const LAT = o.lat || 3.2;
  let sp = Math.max(2, v.cs || 6), t = 0; const p0 = v.pos.clone(), y0 = v.yaw, slew = side * rand(0.25, 0.45); let d = 0, lat = 0;
  G.updaters.push((dt) => { t += dt; sp = Math.max(0, sp - 9 * dt); d += sp * dt; lat = Math.min(lat + sp * dt * (o.lat ? 0.6 : 0.35), LAT); const k = smooth(Math.min(1, t / 1.6));
    v.pos.set(p0.x + fwd.x * d + rt.x * lat * side, v.pos.y, p0.z + fwd.z * d + rt.z * lat * side); v.yaw = y0 + slew * k; v.m.root.position.copy(v.pos); v.m.root.rotation.y = v.yaw; if (v.syncCol) v.syncCol();
    if (sp <= 0) { m7Pin(v); addEmitter(v.pos.clone().add(v3(0, 1.8, 0)), 'fire', 1.4, 24, 120); addEmitter(v.pos.clone().add(v3(0, 3, 0)), 'smoke', 1.6, 3, 160); return true; } });
  addEmitter(v.pos.clone().add(v3(0, 2, 0)), 'smoke', 1.2, 3, 4);
}
function isChildOf(c, p) { for (let o = c; o; o = o.parent) if (o === p) return true; return false; }
/* an enemy rocket from a window: the backblast, a smoke line across the street, the hit */
function m7Rocket(from, to, dur = 0.55, onHit) {
  let t = 0; const m = lnRound('pg7fly'); G.world.add(m); m.position.copy(from); m.lookAt(to);
  for (let i = 0; i < 10; i++) particle({ x: from.x, y: from.y, z: from.z, vx: rand(-2, 2), vy: rand(-0.5, 1.5), vz: rand(-2, 2), life: rand(1, 2), size: 0.8, size1: 2.6, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 1.2 });
  SFX.rpg ? SFX.rpg(from) : SFX.metal(from); let prev = from.clone();
  G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / dur), p = from.clone().lerp(to, k); p.y += Math.sin(k * Math.PI) * 0.6; m.position.copy(p); FX.heavyTrail(prev, p, 0.6); prev = p;
    if (k >= 1) { G.world.remove(m); if (onHit) onHit(p); return true; } });
}

/* ---------------- 1. the RPG: knocked off the gun into the hull, smoke and fire inside, the rear ramp jammed, kicked open, out onto the road ---------------- */
function m7HullFire(v) {
  const r = v.m.root, ins = v.m.inside; if (!ins) return; ins.visible = true; if (v.m.doorway) v.m.doorway.visible = true;
  const lamp = holdLight(); if (lamp) { lamp.color.set(0xff6020); lamp.distance = 11; lamp.decay = 1.3; }
  let t = 0; G.updaters.push((dt) => { if (!r.parent || G.mode !== 'play' || !v.m7fire) { if (lamp) releaseLight(lamp); return true; } t += dt;
    if (lamp) { r.localToWorld(lamp.position.set(0.1, 1.55, 0.6)); lamp.intensity = 2.2 + Math.sin(t * 17) * 0.6 + Math.random() * 0.8; }
    /* the engine bay forward of the compartment is burning: flame licks back through the bulkhead and the smoke rolls along the roof */
    if (Math.random() < 0.7) { const p = r.localToWorld(v3(rand(-0.5, 0.1), rand(1.2, 1.7), rand(0.25, 0.4))); particle({ add: true, x: p.x, y: p.y, z: p.z, vx: rand(-0.3, 0.3), vy: rand(0.4, 1.2), vz: rand(-0.3, 0.3), life: rand(0.3, 0.6), size: rand(0.12, 0.25), size1: 0.05, color: [1, rand(0.45, 0.7), 0.2] }); }
    if (Math.random() < 0.6) { const p = r.localToWorld(v3(rand(-0.9, 0.9), rand(1.4, 1.9), rand(-0.4, 3))); particle({ x: p.x, y: p.y, z: p.z, vx: rand(-0.2, 0.2), vy: rand(-0.05, 0.1), vz: rand(-0.2, 0.6), life: rand(2.5, 4), size: rand(0.3, 0.5), size1: rand(1, 1.6), alpha: 0.32, color: [0.16, 0.15, 0.14], drag: 0.6 }); }
    if (Math.random() < 0.04) { const p = r.localToWorld(v3(0.6, 1.5, 0.4)); for (let i = 0; i < 8; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, vx: rand(-1.5, 1.5), vy: rand(-2, 1), vz: rand(-1.5, 1.5), life: 0.4, size: 0.05, color: [1, 0.8, 0.4], grav: 9 }); SFX.metal(p); } });
}
/* the emergency release on the inside of the K808's rear door: a yellow-and-black lever on its base plate, the linkage up to the two
   locking bolts in the top corners, the red stencil plate. Pulling the lever down draws the bolts in and the door is free to fall */
function m7RampLever(ramp) {
  if (ramp.userData.lever) return ramp.userData.lever;
  const B = (par, w, h, d, m, x, y, z) => { const me = new THREE.Mesh(boxGeo(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; par.add(me); return me; };
  const yel = mat('m7lvY', { color: 0xd6ae1e, rough: 0.6 }), blk = mat('m7lvK', { color: 0x161614, rough: 0.8 }), red = mat('m7lvR', { color: 0xa81c14, rough: 0.6, emissive: 0x300402 }), wht = mat('m7lvW', { color: 0xe8e4d8, rough: 0.7 }), stl = mat('m7lvS', { color: 0x7a7e80, rough: 0.35, metal: 0.6 });
  B(ramp, 0.17, 0.32, 0.03, blk, 0.36, 0.66, -0.035); B(ramp, 0.06, 0.06, 0.05, stl, 0.36, 0.6, -0.06);
  const pv = new THREE.Group(); pv.position.set(0.36, 0.6, -0.08); ramp.add(pv);
  B(pv, 0.045, 0.36, 0.045, yel, 0, 0.18, 0); for (const y of [0.06, 0.16, 0.26]) B(pv, 0.05, 0.035, 0.05, blk, 0, y, 0); B(pv, 0.075, 0.08, 0.075, red, 0, 0.37, 0);
  B(ramp, 0.15, 0.07, 0.012, red, 0.36, 0.9, -0.025); B(ramp, 0.11, 0.015, 0.014, wht, 0.36, 0.9, -0.03);
  B(ramp, 0.02, 0.5, 0.02, stl, 0.42, 1.0, -0.05); B(ramp, 0.86, 0.02, 0.02, stl, 0, 1.18, -0.05);
  const bolts = [-1, 1].map((sx) => { const b = B(ramp, 0.2, 0.045, 0.045, stl, sx * 0.56, 1.18, -0.06); b.userData.x0 = b.position.x; return b; });
  for (const sx of [-1, 1]) B(ramp, 0.03, 0.05, 0.45, stl, sx * 0.6, 0.35, -0.24); /* the door's check struts */
  return (ramp.userData.lever = { pv, bolts, handle: () => ramp.localToWorld(v3(0.36, 0.6 + 0.26 * Math.cos(pv.rotation.x), -0.08 + 0.26 * Math.sin(pv.rotation.x))) });
}
async function m7RpgEscape(S, v) {
  const r = v.m.root, ramp = v.m.ramp, lv = m7RampLever(ramp); v.m7fire = true;
  /* the view is steered at points in the hull: yaw/pitch that put a world point dy/dp off the centre of the view */
  const aimAt = (pt, dy = 0, dp = 0) => { const e = camera.position; return [Math.atan2(-(pt.x - e.x), -(pt.z - e.z)) + dy, Math.atan2(pt.y - e.y, Math.hypot(pt.x - e.x, pt.z - e.z)) + dp]; };
  const turnTo = (fn, dur) => { const y0 = P.yaw, p0 = P.pitch; return S.tween(dur, (k) => { const [y, p] = fn(); const e = smooth(k); P.yaw = y0 + angDiff(y0, y) * e; P.pitch = lerp(p0, p, e); }); };
  const track = (fn) => { let on = true; G.updaters.push(() => { if (!on) return true; const [y, p] = fn(); P.yaw += angDiff(P.yaw, y) * 0.25; P.pitch += (p - P.pitch) * 0.25; }); return () => { on = false; }; };
  const pathTo = (to, dur, prone) => { const a = P.ride.off.slice(), p0 = P.prone; return S.tween(dur, (k) => { const e = smooth(k); for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(a[j], to[j], e); if (prone !== undefined) P.prone = lerp(p0, prone, e); }); };
  /* the hit: the right side forward, a white flash, the hull bucks; we are thrown down out of the hatch onto the compartment floor */
  /* it has to feel like being inside the blast: a white-out, the crack and the slam right on top of us (no distance delay), the whole
     hull jumping, the view thrown sideways, a fireball out of the side and through the hatch past our head, sparks and steel flying */
  G.shake += 3.6; S.white(0.9); SFX.explosion(v.pos, 4.5, false); SFX.explosion(r.localToWorld(v3(1.4, 1.4, -1.8)), 3, false);
  if (AU.ctx) { tone({ dur: 1.4, f: 55, f2: 22, type: 'sine', gain: 1.4 }); noiseBurst({ dur: 0.5, f: 2400, f2: 400, type: 'bandpass', q: 0.8, gain: 1.1, wet: 0.3 }); noiseBurst({ t: 0.04, dur: 0.35, f: 3800, type: 'bandpass', q: 5, gain: 0.5, wet: 0.2 }); } /* the steel itself ringing */
  flashLight(v.pos.clone().add(v3(0, 2, 0)), 0xffb060, 260, 70, 0.5);
  explode(r.localToWorld(v3(1.4, 1.4, -1.8)), { noPlayer: true, size: 4.2, dmg: 0, vdmg: 0, radius: 1 }); S.later(0.12, () => explode(r.localToWorld(v3(0.6, 2.6, -0.4)), { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0, radius: 1 }));
  { const hp = r.localToWorld(v3(0.45, 2.4, 1.0)); for (let i = 0; i < 30; i++) particle({ add: true, x: hp.x, y: hp.y, z: hp.z, vx: rand(-5, 5), vy: rand(2, 9), vz: rand(-5, 5), life: rand(0.25, 0.7), size: rand(0.5, 1.4), size1: 2.6, color: [1, rand(0.5, 0.75), 0.25], drag: 2 });
    FX.sparks(hp, 30); for (let i = 0; i < 16; i++) particle({ x: hp.x, y: hp.y, z: hp.z, vx: rand(-3, 3), vy: rand(1, 5), vz: rand(-3, 3), life: rand(1.5, 3), size: 1.2, size1: 4, alpha: 0.7, color: [0.12, 0.11, 0.1], drag: 1.2 }); }
  { const y0 = P.yaw, p0 = P.pitch; S.tween(0.35, (k) => { const e = 1 - (1 - k) * (1 - k); P.yaw = y0 - 0.55 * e; P.pitch = p0 + 0.4 * e; }); } /* thrown */
  v.m.root.position.y += 0.35; S.tween(0.5, (k) => { v.m.root.rotation.z = Math.sin(k * Math.PI * 3) * 0.06 * (1 - k); });
  S.take('k21mg'); P.locked = true; P.noFire = true; P.hideVM = true;
  m7HullFire(v); k808Hatch(v, false, 0.25);
  { const o0 = P.ride.off.slice(), fall = [0.25, 0.66, 1.45]; S.tween(0.5, (k) => { for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(o0[j], fall[j], k * k); P.prone = k * 0.7; }, (k) => k).then(() => { G.shake += 1.1; SFX.impact(P.pos.clone()); }); }
  const env0 = Object.assign({}, G.env); S.env({ exposure: (env0.exposure ?? 1) * 0.6 }); S.fade(0.93, 0.15); S.blur(10, 0.2); SFX.ring && SFX.ring(9); G.ringT = 8;
  /* out: lying on the floor looking up at the burning roof, the view drifting */
  { const y0 = P.yaw, p0 = P.pitch; let t = 0; G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / 5), w = (1 - k * 0.6) * 0.07; P.yaw = y0 + angDiff(y0, v.yaw + 0.5) * smooth(k) + Math.sin(t * 1.3) * w; P.pitch = lerp(p0, 0.8, smooth(k)) + Math.sin(t * 0.7 + 1) * w * 0.7; return t >= 5.2; }); }
  await S.wait(1.7); S.fade(0.5, 0.9); S.blur(7, 0.9); await S.wait(1.1);
  /* a hand comes up, flat on the floor, tries to push up; the arm gives and down we go again */
  handsSet('floor'); HANDS.strain = 1; S.tween(0.9, (k) => { HANDS.k = smooth(k) * 0.6; }); await S.wait(0.95);
  G.shake += 0.35; SFX.impact(P.pos.clone()); HANDS.strain = 0; S.tween(0.2, (k) => { HANDS.k = 0.6 * (1 - k); }); S.fade(0.82, 0.3); S.blur(10, 0.3); await S.wait(1.0);
  S.fade(0.35, 1.2); S.blur(4, 1.4); await S.wait(0.7);
  await S.say('서한준', '콜록… 콜록…', { dur: 1.6 });
  /* outside, a fist on the rear door; 한지운's voice through the steel */
  for (let i = 0; i < 4; i++) { SFX.metal(r.localToWorld(v3(0.15, 1.2, 3.7))); G.shake += 0.06; await S.wait(i === 1 ? 0.5 : 0.26); }
  S.sayBg('한지운 하사', '서한준! 살아 있으면 뒷문 열어! 불붙는다, 빨리!', { dur: 3.2 });
  S.fade(0.12, 1.4); S.blur(1.5, 1.6);
  /* rolled over onto the hands, the view comes round to the door at the far end */
  HANDS.k = 0.3; await turnTo(() => aimAt(lv.handle(), 0, 0.08), 1.3); HANDS.k = 0.6; await S.wait(0.3);
  /* along the floor between the benches on the forearms, a cough halfway */
  handsSet('crawl'); { const stop = track(() => aimAt(lv.handle(), 0, 0.12)); S.later(0.9, () => S.sayBg('서한준', '콜록…', { dur: 1 })); await pathTo([0.3, 0.66, 2.55], 2.2, 0.5); stop(); }
  /* up on the knees at the door: the right hand on the lever, the left flat on the plate */
  /* the grip goes where the lever is on screen: its point in the view, carried into the hands' own camera at arm's length */
  const onLever = () => { let on = true; G.updaters.push(() => { if (!on || HANDS.mode !== 'grip') return true; const n = lv.handle().project(camera), d = 0.4, ty = Math.tan(THREE.MathUtils.degToRad(vmCam.fov / 2)) * d;
    HANDS.target = (HANDS.target || v3()).set(n.x * ty * vmCam.aspect, n.y * ty, -d); }); return () => { on = false; }; };
  handsSet('grip'); { const stop = track(() => aimAt(lv.handle(), 0.15, 0.2)), stopL = onLever(); await pathTo([0.3, 0.66, 2.8], 0.6, 0.22);
    /* the first pull: it does not move; the hand strains and slips back */
    HANDS.strain = 1; await S.tween(0.6, (k) => { HANDS.k = k * 0.25; lv.pv.rotation.x = -k * 0.12; }); SFX.metal(lv.handle()); G.shake += 0.1;
    S.sayBg('서한준', '크윽…', { dur: 1 }); await S.wait(0.5); await S.tween(0.3, (k) => { HANDS.k = 0.25 - k * 0.18; lv.pv.rotation.x = -0.12 + k * 0.1; }); HANDS.strain = 0; await S.wait(0.35);
    /* the second: weight on it, it gives all at once, down to the stop; the bolts in the corners draw in with a clank */
    HANDS.strain = 0.6; await S.tween(0.25, (k) => { HANDS.k = 0.07 + k * 0.2; lv.pv.rotation.x = -0.02 - k * 0.2; });
    HANDS.strain = 0; await S.tween(0.3, (k) => { HANDS.k = 0.27 + k * 0.73; lv.pv.rotation.x = -0.22 - k * 1.1; }, (k) => k * k);
    SFX.impact(lv.handle()); G.shake += 0.25; S.tween(0.25, (k) => { lv.bolts.forEach((b) => { b.position.x = b.userData.x0 * (1 - 0.35 * k); }); }); SFX.metal(ramp.localToWorld(v3(0, 1.18, 0))); await S.wait(0.45); stop(); stopL(); }
  /* both hands flat on the door: shove; it swings out a hand's width and the light and the air come in, the smoke goes out past us */
  /* 한지운 hears the bolts go and comes round to the foot of the door, to be there when it drops */
  { const h = S.sq && S.sq.han; if (h && h.alive) { const f = r.localToWorld(v3(0.95, 0, 6.3)); h.follow = null; h.hold = false; S.route(h, [[f.x, f.z, { run: true }]]).then(() => { if (h.alive) h.yaw = v.yaw + Math.PI; }); } }
  handsSet('shove'); { const mid = () => ramp.localToWorld(v3(0, 0.75, 0)); const stop = track(() => aimAt(mid(), 0, 0.02));
    await S.tween(0.55, (k) => { HANDS.k = k * 0.3; ramp.rotation.x = smooth(k) * 0.16; }); SFX.metal(ramp.localToWorld(v3(0, 0.6, 0))); G.shake += 0.12;
    S.env({ exposure: (env0.exposure ?? 1) * 0.85 }); flashLight(ramp.localToWorld(v3(0, 0.8, 0.6)), 0xffd0a0, 40, 18, 0.5);
    for (let i = 0; i < 26; i++) { const p = ramp.localToWorld(v3(rand(-0.6, 0.6), rand(0.9, 1.3), rand(0.1, 0.4))); particle({ x: p.x, y: p.y, z: p.z, vx: rand(-0.5, 0.5), vy: rand(0.6, 1.8), vz: rand(-0.3, 0.3), life: rand(1.6, 3), size: 0.4, size1: 1.8, alpha: 0.34, color: [0.17, 0.16, 0.15], drag: 0.8 }); }
    await S.wait(0.4);
    /* the weight of the body into it: the door goes past the balance and falls flat onto the road */
    await S.tween(0.4, (k) => { HANDS.k = 0.3 + k * 0.7; ramp.rotation.x = 0.16 + k * k * 0.5; }); stop(); }
  await k808Ramp(v, true, 0.5); G.shake += 0.45; SFX.impact(v.pos); S.env({ exposure: env0.exposure ?? 1 });
  for (let i = 0; i < 20; i++) { const p = r.localToWorld(v3(rand(-0.6, 0.6), rand(1, 1.8), 4.5)); particle({ x: p.x, y: p.y, z: p.z, vx: rand(-0.6, 0.6), vy: rand(0.5, 1.6), vz: 0, life: rand(2, 4), size: 0.5, size1: 2.2, alpha: 0.35, color: [0.18, 0.17, 0.16], drag: 0.8 }); }
  /* 한지운 at the foot of it: a hand out to him, he takes it and hauls; down the ramp on the knees and out into the air */
  S.sayBg('한지운 하사', '잡아!', { dur: 1.2 }); handsSet('reach'); await S.tween(0.6, (k) => { HANDS.k = k; P.pitch = lerp(P.pitch, -0.05, 0.1); });
  G.shake += 0.15; handsSet('crawl'); const out = v.pos.clone().add(v3(Math.sin(v.yaw) * (v.size[2] + 2.4), 0, Math.cos(v.yaw) * (v.size[2] + 2.4))); out.y = G.groundAt(out.x, out.z);
  const loc = r.worldToLocal(out.clone()); const way = [P.ride.off.slice(), [0.12, 0.6, 4.0], [0.12, 0.1, 4.9], [loc.x, loc.y, loc.z]];
  await S.tween(1.7, (k) => { HANDS.k = (k * 4) % 1; const f = k * (way.length - 1), i = Math.min(way.length - 2, Math.floor(f)), u = smooth(f - i); for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(way[i][j], way[i + 1][j], u); P.prone = lerp(0.38, 0.6, k); if (Math.random() < 0.06) SFX.step(false); }, (k) => k);
  P.ride = null; setPlayer(out.x, out.z, v.yaw + Math.PI); P.pitch = 0.1; P.prone = 0.6; handsSet('brace'); await S.tween(0.9, (k) => { HANDS.k = k; P.prone = lerp(0.6, 0, smooth(k)); });
  handsSet(null); P.crouchOn = false; P.prone = 0; P.locked = false; P.noFire = false; P.hideVM = false; S.env({ exposure: env0.exposure ?? 1 });
  S.fade(0, 1.2); S.blur(0, 1.4); /* the daze clears once we are out (the last of it stayed on for the rest of the mission: the whole screen went milky) */
  S.give('rifle');
}

/* ---------------- helicopters of our own: we fly them by hand (path, speed, heading, bank), not through Vehicle ---------------- */
function m7HeliObj(mesh, o = {}) {
  const H = { m: mesh, root: mesh.root, pos: mesh.root.position, yaw: o.yaw || 0, roll: 0, pitch: 0, vel: v3(), sp: 0, yawRate: 0, spin: 1, alive: true };
  mesh.root.rotation.order = 'YXZ'; G.world.add(mesh.root); if (mesh.rotor) mesh.rotor.traverse((o) => { if (o.isMesh) o.castShadow = false; }); /* blades turning at speed leave no crisp cross on the ground */ H.snd = makeLoop('rotor');
  G.updaters.push((dt) => { if (!H.alive || G.mode !== 'play' || !H.root.parent) { H.snd.stop(); return true; }
    const rs = dt * 28 * H.spin; if (mesh.rotor) mesh.rotor.rotation.y += rs; if (mesh.tail) mesh.tail.rotation.x += dt * 40 * H.spin; if (mesh.rotors) mesh.rotors.forEach((ro, i) => { ro.rotation.y += rs * (i ? -1 : 1) * 0.8; });
    H.snd.at(H.pos, 90, 1.3 * Math.max(0.2, H.spin), 46); });
  return H;
}
/* the flight: along a curve at a speed that builds and bleeds off with weight; the nose swings onto the new heading first and the
   body rolls into the turn after it, the nose dips as she accelerates and comes up to slow; each airframe drifts and bobs on its own */
/* what a transport's crew asks of her with people in the back: measured off the Goseong flight (2026-12-27 user: every take-off and every braking as
   gentle as there). m7Fly and flyPath never pull or brake harder, whatever a mission asks */
const HELI_ACC = 3, HELI_DEC = 2.4;
function m7Fly(H, pts, o = {}) {
  const cur = new THREE.CatmullRomCurve3(pts.map((p) => p.clone()), false, 'centripetal', 0.5), L = cur.getLength(), cruise = o.speed || 38, acc = Math.min(o.acc || HELI_ACC, HELI_ACC), dec = Math.min(o.dec || HELI_DEC, HELI_DEC);
  let u = 0, sp = H.sp || 0, done = false, age = 0; const t0 = cur.getTangentAt(0), e0 = H.cp && H.cp.distanceTo(pts[0]) < 8 ? H.cp.clone().sub(pts[0]) : v3(); if (!sp && H.fl) sp = Math.max(0, H.fl.v.dot(t0)); /* from where she is, at the speed she has */ H.flying = true; const tok = G.token;
  return new Promise((res) => G.updaters.push((dt) => {
    if (G.token !== tok || G.mode !== 'play') { res(); return true; }
    const left = L - u, slow = o.slow ? Math.sqrt(o.slow[1] * o.slow[1] + 2 * dec * 0.75 * Math.max(0, left - o.slow[0])) : 1e9, vmax = Math.min(o.speedAt ? o.speedAt(u / L, cruise) : cruise, slow, Math.sqrt(Math.max(0, 2 * dec * 0.75 * Math.max(0, left - sp * 0.9))) + (o.endSpeed || 0.6));
    /* the pull itself builds and eases off (no step from coasting to full power): she gathers speed slowly, then harder, and settles onto cruise; braking comes in the same way, a little later than the stopping distance allows so she has room to ease it */
    const aCmd = clamp((vmax - sp) * 0.7, -dec, acc); H.acc = damp(H.acc || 0, aCmd, 1.3, dt); const a = H.acc; /* what the pilot asks for leads what she does: the attitude follows aCmd, the speed follows a */
    sp = Math.max(0.4, sp + a * dt); u = Math.min(L, u + sp * dt); H.sp = sp;
    age += dt; const p = cur.getPointAt(u / L).addScaledVector(e0, Math.exp(-age / 0.9)), tn = cur.getTangentAt(Math.min(0.999, u / L)), hl = Math.hypot(tn.x, tn.z), want = o.faceEnd !== undefined && left < (o.faceDist || 40) ? o.faceEnd : hl < 0.4 ? H.yaw : Math.atan2(-tn.x, -tn.z); /* going straight up or down she keeps her heading: the flat part of the tangent is too short to steer by */
    const rate = clamp(angDiff(H.yaw, want) * (o.turn || 1.3), -(o.maxRate || 0.7), o.maxRate || 0.7); H.yawRate = damp(H.yawRate, rate, 3.2, dt); H.yaw += H.yawRate * dt;
    H.pitchBias = damp(H.pitchBias || 0, 0, 2, dt);
    H.vel.subVectors(p, H.pos).divideScalar(Math.max(dt, 1e-4)); m7HeliPose(H, p, dt);
    if (u >= L - 0.05 && !done) { done = true; H.flying = false; res(); return !o.hold; }
    if (done) return true;
  }));
}
function m7HeliPose(H, p, dt) {
  const aboard = !!(P.ride && P.ride.obj === H.root);
  H.cp = (H.cp || v3()).copy(p); /* the clean position, before the drift and bob: hovering starts from it each frame (starting from the shaken one piled the shake up frame on frame) */
  const A = heliFeel(H, p, dt, { calm: H.calm ? 0.3 : aboard ? 0.75 : 1, down: H.landed }); H.pitch = A.pitch + (H.pitchBias || 0); H.roll = A.roll + (H.rollAdd || 0); H.dy = A.dy;
  H.root.position.set(p.x + Math.cos(H.yaw) * A.lat, p.y + A.dy, p.z - Math.sin(H.yaw) * A.lat);
  H.root.rotation.set(H.pitch, H.yaw, H.roll); /* roll: positive is the left side down */
  /* sat inside her: the view leans with her bank and nose, as at Goseong */
  /* sat in her, the head turns with her: a turn of the airframe turns the view by as much, so the door stays where it was in it */
  if (aboard && H.lastYaw !== undefined) P.yaw += angDiff(H.lastYaw, H.yaw); H.lastYaw = H.yaw;
  if (aboard) heliView(H.pitch, H.yaw, H.roll);
  else if (G.camTilt && (!P.ride || !P.ride.obj || !P.ride.obj.userData.m7heli)) G.camTilt = null;
}
/* hold her in a hover over a spot (settling onto it when low), until stop() */
function m7Hover(H, at, yaw, o = {}) {
  let on = true; const tok = G.token, land = at.y < 4 || o.land; const hv = H.fl && H.fl.v.length() < 60 ? H.fl.v.clone() : v3(), pull = v3(); /* she arrives with the speed she has: braked and brought over the spot by a pull she can make, never a jump to it */
  G.updaters.push((dt) => { if (!on || G.token !== tok || G.mode !== 'play') return true; H.yawRate = damp(H.yawRate, clamp(angDiff(H.yaw, yaw) * 0.8, -0.4, 0.4), 3, dt); H.yaw += H.yawRate * dt; H.pitchBias = damp(H.pitchBias || 0, o.pitch || 0, 2, dt); H.sp = 0; H.acc = 0;
    const p = (H.cp || H.pos).clone(); pull.set(at.x - p.x, 0, at.z - p.z).clampLength(0, 7).sub(hv).setY(0).multiplyScalar(3).clampLength(0, 4.5); hv.x += pull.x * dt; hv.z += pull.z * dt;
    { const cap = o.sink || 5, ty = land && (Math.hypot(at.x - p.x, at.z - p.z) > 0.8 || Math.hypot(hv.x, hv.z) > 0.7) ? Math.max(at.y, Math.min(p.y, at.y + 1.5)) : at.y /* over the spot and level first, then down the last of it */, dy = ty - p.y; hv.y += clamp((clamp(land && dy < 0 ? dy * 0.8 - 0.25 : dy * 0.8, -cap, cap) - hv.y) * 3, -4.5, 4.5) * dt; } p.addScaledVector(hv, dt); H.root.userData.landing = land && Math.hypot(p.x - at.x, p.z - at.z) < 12; if (land && p.y < at.y) { p.y = at.y; hv.y = Math.max(0, hv.y); }
    H.landed = land && Math.abs(p.y - at.y) < 0.12 && Math.hypot(p.x - at.x, p.z - at.z) < 0.3; /* skids down: she sits still, only the rotor turns */
    m7HeliPose(H, p, dt); });
  return { stop() { on = false; H.landed = false; H.root.userData.landing = false; } };
}
/* our Black Hawk (2026-12-23 user: not the 수리온), at its real size; mine: the one we ride, seen from inside, with the K4 bolted to her door (05i) */
const M7UH = { y: 1.87, /* the square's paving is laid 0.22 over the ground */ roof: 35.66, seat: [-0.5, -1.31, 0.13], men: [['han', '한지운 하사', [-0.45, -0.91, 2.0], 0], ['lee', '리선우 병장', [0.42, -0.91, 2.0], 0], ['yoon', '윤성호 중사', [0.62, -0.91, -0.4], Math.PI]] };
function m7Uh(x, y, z, yaw = 0, mine = false) { const m = makeBlackHawkMesh('rok', 'crew'); m.root.position.set(x, y, z); const H = m7HeliObj(m, { yaw }); H.root.userData.m7heli = true; if (mine) { bhInside(m); H.k4 = bhDoorK4(H.root); m.root.traverse((o) => { if (o.isMesh && o.material.transparent) o.castShadow = false; }); } m7HeliPose(H, v3(x, y, z), 0); return H; }
/* the one that lands to take us aboard is solid, nose to tail, wheels included: [x, z, half width] measured off the model. Call it before
   she comes down: whoever stands under her is walked out to the side by the wash (never shoved in one frame), the boxes go in once she is
   down and nobody is inside them, and H.unblock takes them out as she lifts (2026-12-24 user) */
const UH_HULL = [[0, -4.9, 0.45], [0, -4.2, 0.9], [0, -3.4, 1.1], [0.3, -2.4, 1.1], [-0.3, -2.4, 1.1], [0, -1.4, 1.25], [-1.7, -1.7, 0.3], [1.4, -1.7, 0.25], [0, -0.4, 1.1], [0, 0.6, 1.15], [0, 1.6, 1.2], [0, 2.6, 1.15], [0, 3.4, 0.9], [0, 4.2, 0.65], [0, 5.0, 0.55], [0, 5.9, 0.5], [0, 6.7, 0.45], [0, 7.4, 0.4], [0, 8.1, 0.4], [0, 8.8, 0.4]];
function m7UhBlock(H) {
  const L = [], q = v3(), d = v3(), tok = G.token; let on = true; H.unblock = () => { on = false; for (const c of L.splice(0)) removeCollider(c); };
  const inside = (p) => { q.copy(p); H.root.worldToLocal(q); return UH_HULL.some(([x, z, r]) => Math.abs(q.x - x) < r + 0.42 && Math.abs(q.z - z) < r + 0.42); };
  const out = (p, dt) => { d.set(q.x > 0 ? 1 : -1, 0, 0).applyQuaternion(H.root.quaternion).setY(0).normalize().multiplyScalar(3 * dt); moveCircle(p, d.x, d.z, 0.32, p.y, 1.8, 0.12); };
  G.updaters.push((dt) => { if (!on || G.token !== tok || G.mode !== 'play') return true; if (L.length) return true; const y = H.root.position.y - 1.65; let n = 0;
    if (!P.ride && y - P.pos.y < 3.4 && inside(P.pos)) { n++; out(P.pos, dt); } for (const a of G.actors) if (a.alive && y - a.pos.y < 3.4 && Math.abs(a.pos.x - H.root.position.x) < 11 && Math.abs(a.pos.z - H.root.position.z) < 11 && inside(a.pos)) { n++; out(a.pos, dt); }
    if (!H.landed || n || P.ride) return; H.root.updateMatrixWorld(true);
    for (const [x, z, r] of UH_HULL) { const p = H.root.localToWorld(q.set(x, 0, z)); L.push(addCollider(p.x - r, y - 0.2, p.z - r, p.x + r, y + 2.7, p.z + r, {})); } });
}
/* the way to her door for a man who stands on her far side: round the nose, clear of the tail rotor */
function bhRound(H, a, right = false) { const q = H.root.worldToLocal(a.pos.clone()), s = right ? -1 : 1; if (q.x * s < 0.6) return []; return [[s * 2.6, -6.4], [s * -2.6, -6.4]].map(([x, z]) => { const p = H.root.localToWorld(v3(x, 0, z)); return [p.x, p.z, { run: true }]; }); }
/* sat down: k 0..1 from whatever pose he is in */
function m7Sit(m, k) { m.hips.position.y = lerp(m.hips.position.y, 0.5, k); for (const l of [m.legL, m.legR]) l.rotation.x = lerp(l.rotation.x, 1.45, k); for (const l of [m.kneeL, m.kneeR]) l.rotation.x = lerp(l.rotation.x, -1.45, k); m.torso.rotation.x = lerp(m.torso.rotation.x, 0.1, k);
  if (m.gun) { m.gun.rotation.x = lerp(m.gun.rotation.x, -1.2, k); m.gun.position.lerp(v3(0.05, 0.2, -0.3), k); } }
/* men seated in the cabin (built when we climb in): their bodies sway with the airframe */
function m7Seated(parent, list, sc = 1) {
  const rigs = list.map(([name, x, y, z, ry]) => { const m = makeSoldierMesh(G.allyStyle || 'rok', { face: faceOf(name) }); poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0, skipIK: true }, 1);
    m7Sit(m, 1);
    m.root.scale.setScalar(sc); m.root.position.set(x, y, z); m.root.rotation.y = ry; parent.add(m.root); return m; });
  let t = rand(0, 4); G.updaters.push((dt) => { if (!rigs[0] || !rigs[0].root.parent) return true; t += dt; rigs.forEach((m, i) => { if (m.climb) return; m.torso.rotation.z = Math.sin(t * 1.6 + i) * 0.035; m.head.rotation.x = 0.08 + Math.sin(t * 0.9 + i * 2) * 0.06; m.head.rotation.y = Math.sin(t * 0.37 + i * 1.7) * 0.25; }); });
  return { rigs, remove() { for (const m of rigs) if (m.root.parent) m.root.parent.remove(m.root); } };
}
/* climbing in at the open door: up to the sill, a hand on the grab handle, stooped through, turn and sit facing out; then the gun is swung in and taken hold of */
async function m7HeliBoard(S, H, seat = M7UH.seat, arm = true) { /* arm false: a passenger, the door gun left folded */
  const r = H.root; r.updateMatrixWorld(true); const here = r.worldToLocal(P.pos.clone());
  const D = bhDoor(H); D.want = true; P.locked = true; P.noFire = true; { const t0 = G.time; await S.until(() => !D.l || G.time - t0 > 2); } D.mine = true; /* a man half-way through the door: a breath, no more */ r.updateMatrixWorld(true); here.copy(r.worldToLocal(P.pos.clone()));
  P.ride = { obj: r, off: [here.x, here.y, here.z] };
  const walk = async (pts, dur, look) => { const a = P.ride.off.slice(), segs = [a, ...pts], y0 = P.yaw, p0 = P.pitch; await S.tween(dur, (k) => { const f = k * (segs.length - 1), i = Math.min(segs.length - 2, Math.floor(f)), u = f - i; for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(segs[i][j], segs[i + 1][j], smooth(u)); if (look) { P.yaw = y0 + angDiff(y0, H.yaw + look[0]) * smooth(k); P.pitch = lerp(p0, look[1], smooth(k)); } }, (k) => k); };
  await walk([[-1.95, -1.65, 0.13]], 0.7, [-Math.PI / 2, -0.1]); P.crouchOn = true;
  handsSet('ladder'); HANDS.dir = 1; SFX.metal(P.pos.clone()); await walk([[-1.5, -1.3, 0.13], [-0.95, -0.835, 0.13]], 0.9, [-Math.PI / 2 + 0.3, 0.05]); handsSet(null); SFX.step(false);
  await walk([[-0.25, -0.835, 0.3], [seat[0], seat[1] + 0.62, seat[2]]], 1.0, [Math.PI / 2, 0]); /* turn round and drop onto the seat, looking out of the door */
  const off = P.ride.off = seat.slice(); P.ride = { obj: r, off, frame: true }; P.crouch = 0; P.crouchOn = false; P.hideVM = true; P.yawLim = [H.yaw + Math.PI / 2, 1.5];
  if (!arm) { P.locked = false; return; } await H.k4.swing(1); m7UhGrip(S, H); P.locked = false; P.noFire = false;
}
/* both hands on the door gun: his rifle is slung, the K4 is what he has */
function m7UhGrip(S, H) { if (H.k4.held) return; H.k4.k = 1; H.k4.grip(); S.give('doorgl'); P.hideVM = false; }
/* the squad in, one behind the other: each runs to the door, and where he stood his seated self climbs */
function m7SquadIn(S, H) {
  H.seated = m7Seated(H.root, M7UH.men.map(([, name, p, ry]) => [name, ...p, ry])); H.seated.rigs.forEach((m) => { m.root.visible = false; });
  return bhIn(S, H, M7UH.men.map(([key, , p, ry], i) => ({ a: S.sq[key], rig: H.seated.rigs[i], p, ry })));
}
/* men into a Black Hawk standing on the ground. Nobody has to be last (2026-12-27 user): the left door is ours the moment we want it, and
   whoever is not in yet goes round her nose to the right one. H.door: { want, mine: us at the left door or in it, l, r: a man in that door } */
const bhDoor = (H) => H.door || (H.door = { want: false, mine: false, l: false, r: false, shut: false });
function bhIn(S, H, list, gap = 0.8) {
  const D = bhDoor(H), at = (x, z) => H.root.localToWorld(v3(x, -1.65, z)), d2 = (a, p) => Math.hypot(a.pos.x - p.x, a.pos.z - p.z), ours = () => D.want || D.mine;
  return Promise.all(list.map(async ({ a, rig, p, ry }, i) => {
    if (!a || !a.alive) { rig.root.visible = true; return; } await S.wait(i * gap); a.follow = null; let right = false; const off = () => D.shut || !a.alive, turn = () => !right && ours();
    for (;;) {
      if (off()) return; right = ours(); const w = at(right ? 3.5 : -3.5, 0.13 + (i - 1) * 1.1), k = right ? 'r' : 'l'; S.route(a, [...bhRound(H, a, right), [w.x, w.z, { run: true }]]);
      await S.until(() => off() || turn() || d2(a, w) < 1.3); if (turn()) continue; await S.until(() => off() || turn() || !D[k]); if (off()) return; if (turn()) continue; D[k] = true; const d = at(right ? 2.1 : -2.1, 0.13);
      S.route(a, [[d.x, d.z, { run: true }]]); const t0 = G.time; await S.until(() => off() || d2(a, d) < 0.75 || G.time - t0 > 4); if (off()) { D[k] = false; return; } SFX.step(false); a.remove(); S.later(0.95, () => { D[k] = false; }); await bhClimb(H, rig, p, ry, m7Sit, 1, right); return;
    } }));
}
/* we are in: a last while for the rest, then anyone held up on the way is in his seat too, and she is free to go */
async function bhShut(S, H, all, men, sec = 9) { const D = bhDoor(H); await Promise.race([all, S.wait(sec)]); D.shut = true; men.forEach((a, i) => { if (a && a.alive) a.remove(); H.seated.rigs[i].root.visible = true; }); if (H.unblock) H.unblock(); }
/* and out again behind us, each to his place on the roof */
async function m7SquadOut(S, H, to) { m7Unsquad(S); /* started from the checkpoint, the ones 세종대로 was built with are still standing there */
  const all = []; for (const [i, [key, name, p, ry]] of M7UH.men.entries()) { const rig = H.seated.rigs[i]; all.push(bhClimb(H, rig, p, ry, m7Sit, -1).then(() => { rig.root.visible = false; H.root.updateMatrixWorld(true); const d = H.root.localToWorld(v3(-1.95, -1.65, 0.13)), [x, z] = to[i]; squad(S, [{ key, name, x: d.x, z: d.z, yaw: H.yaw + Math.PI / 2, o: { hold: true, y: 34 } }]); const a = S.sq[key]; a.goal = v3(x, 34, z); a.home = v3(x, 34, z); SFX.step(false); })); await S.wait(0.85); }
  await Promise.all(all); H.seated.remove();
}
/* out of the door again: the gun folded away, up off the seat, a hand on the frame, a step down onto whatever is under the wheels */
async function m7HeliOut(S, H, to) {
  const r = H.root; P.locked = true; P.noFire = true; P.hideVM = true; await H.k4.swing(0, 0.7); r.updateMatrixWorld(true); const loc = r.worldToLocal(to.clone());
  const a = P.ride.off.slice(), segs = [a, [-0.85, -1.05, 0.13], [-1.3, -1.25, 0.13], [loc.x, loc.y, loc.z]], y0 = P.yaw;
  handsSet('brace'); await S.tween(1.6, (k) => { HANDS.k = k; const f = k * (segs.length - 1), i = Math.min(segs.length - 2, Math.floor(f)), u = smooth(f - i); for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(segs[i][j], segs[i + 1][j], u); P.yaw = y0 + angDiff(y0, H.yaw + Math.PI / 2) * smooth(k); }, (k) => k);
  handsSet(null); P.ride = null; G.camTilt = null; P.yawLim = null; /* the door-side limit on the view goes with the seat (it stayed on, and up on the roof we could not turn round) */ setPlayer(to.x, to.z, H.yaw + Math.PI / 2, to.y); P.locked = false; P.noFire = false; SFX.step(false); P.landV = -0.8;
}

/* the ramp on its hydraulics: it takes up slowly, travels at an even speed and slows onto its stop; metal as it starts and as it seats */
function m7ChRamp(C, open, dur = 2) { const r = C.m.ramp, a0 = r.rotation.x, a1 = CH_RAMP[open ? 1 : 0], id = C.rampId = (C.rampId || 0) + 1, q = 0.28; let t = 0; SFX.metal(C.pos);
  /* k: the distance gone under a speed that rises over the first q of the time, holds, and falls over the last q */
  const run = (k) => { const A = (x) => q * (x / 2 - Math.sin(Math.PI * x) / (2 * Math.PI)), T = 1 - q; return (k < q ? A(k / q) : k <= T ? q / 2 + k - q : T - A((1 - k) / q)) / T; };
  return new Promise((res) => G.updaters.push((dt) => { if (C.rampId !== id || !C.root.parent) { res(); return true; } t += dt; const k = Math.min(1, t / dur); r.rotation.x = lerp(a0, a1, run(k)); if (k >= 1) { SFX.metal(C.pos); res(); return true; } })); }
/* off the road and away in one flight: straight up level while the wheels are near the ground, then over into the climb as she gathers
   speed. The camera is carried in the cabin's own space from the seat to the middle of it, turning to the open ramp (G.cut.follow) */
function m7ChDepart(C) {
  const p = (C.cp || C.pos).clone(), flight = m7Fly(C, [p, p.clone().setY(p.y + 5), p.clone().add(v3(0, 11, 7)), v3(10, 70, 640), v3(60, 150, 1100), v3(140, 220, 1700)], { speed: 30, acc: 2.4 });
  C.root.updateMatrixWorld(true); const a = C.root.worldToLocal(G.cut.pos.clone()), d0 = C.root.worldToLocal(G.cut.look.clone()).sub(a).normalize(), b = v3(0, -0.3, 2.3), d1 = v3(0, -0.11, 1).normalize(); let t = 0;
  const y0 = Math.atan2(d0.x, d0.z), h0 = Math.asin(clamp(d0.y, -1, 1)), h1 = Math.asin(d1.y); let e = 0;
  G.cut.follow = (dt) => { t += dt; const k = smooth(clamp(t / 3, 0, 1)), turn = smooth(clamp((t - 0.25) / 2.9, 0, 1)), y = y0 * (1 - turn), h = lerp(h0, h1, turn); /* up from the seat first, the head comes round after */
    C.root.updateMatrixWorld(true); G.cut.pos.lerpVectors(a, b, k); G.cut.pos.y += Math.sin(Math.PI * k) * 0.06;
    G.cut.look.set(Math.sin(y) * Math.cos(h), Math.sin(h), Math.cos(y) * Math.cos(h)).multiplyScalar(40).add(G.cut.pos);
    if (C.toPark) { e = Math.min(1, e + dt / 4.4); const q = smooth(e); G.cut.pos.lerp(v3(0.12, -0.22, 3.2), q); G.cut.look.lerp(v3(0.58, -0.3, 5.6).sub(G.cut.pos).normalize().multiplyScalar(40).add(G.cut.pos), q); } /* the last thing in the light: him at the door, the dead radio on his back */ C.root.localToWorld(G.cut.look); C.root.localToWorld(G.cut.pos); };
  return flight; }

/* ---------------- the rope down 용산역's glass drum ---------------- */
/* boots and shins in the world at our feet: looking down off the rope you see them braced on the glass */
function m7Boots() {
  const g = new THREE.Group(), bm = mat('m7boot', { color: 0x1e1d1a, rough: 0.9 }), pm = mat('m7leg', { map: 'rok' });
  const legs = [-1, 1].map((s) => { const leg = new THREE.Group(); g.add(leg); const shin = new THREE.Mesh(boxGeo(0.13, 0.13, 0.62), pm); shin.position.z = -0.31; leg.add(shin); const boot = new THREE.Mesh(boxGeo(0.12, 0.14, 0.3), bm); boot.position.set(0, -0.02, -0.68); leg.add(boot); return leg; });
  G.world.add(g); return { g, legs };
}
async function m7Rappel(S, o) {
  /* o: top (anchor on the roof edge), out (unit vector away from the wall), yGlass (where the glass ends; below it the rope hangs free), ground */
  const out = o.out, side = v3(-out.z, 0, out.x), ropeX = o.top.x + out.x * 0.35, ropeZ = o.top.z + out.z * 0.35;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), mat('m7rope', { color: 0x2c4a2a, rough: 0.8 })); G.world.add(rope);
  const anchor = new THREE.Group(); G.world.add(anchor); const B = m7Boots();
  const lean = { d: 0.85, y: o.top.y + 0.6 }; let swing = 0, contact = 1;
  const yaw = Math.atan2(out.x, out.z); /* facing the wall */
  const place = () => { const eye = v3(ropeX + out.x * lean.d, lean.y, ropeZ + out.z * lean.d); anchor.position.set(eye.x, eye.y - 1.62, eye.z);
    const ropeTop = lean.d < 0.4 ? v3(ropeX - out.x * 0.3, o.inn ? o.yGlass - 0.9 : o.top.y, ropeZ - out.z * 0.3) /* bent over the lip of the glass */ : v3(ropeX, o.top.y + 0.2, ropeZ), ropeBot = v3(ropeX + out.x * lean.d * 0.7, Math.max(o.ground + 0.05, lean.y - 30), ropeZ + out.z * lean.d * 0.7), mid = ropeTop.clone().add(ropeBot).multiplyScalar(0.5);
    rope.position.copy(mid); rope.scale.y = ropeTop.distanceTo(ropeBot); rope.quaternion.setFromUnitVectors(v3(0, 1, 0), ropeTop.clone().sub(ropeBot).normalize());
    /* the legs from the hips (under the eye) out to the glass: feet planted on it while there is glass, hanging below once there is none */
    const hip = eye.clone().add(v3(0, -0.95, 0)), wallD = o.free && lean.y < o.yGlass + 1.2 ? lean.d + 0.2 : 0.02, foot = v3(ropeX + out.x * wallD - out.x * 0.35, hip.y - (contact ? 0.25 : 0.85), ropeZ + out.z * wallD - out.z * 0.35);
    B.g.position.copy(hip); B.legs.forEach((l, i) => { const f = foot.clone().addScaledVector(side, (i ? 1 : -1) * 0.17 + Math.sin(swing + i) * 0.02), off = side.clone().multiplyScalar((i ? 1 : -1) * 0.12); l.position.copy(off); const loc = f.sub(hip).sub(off), len = loc.length(); l.quaternion.setFromUnitVectors(v3(0, 0, -1), loc.normalize()); l.scale.set(1, 1, Math.max(0.6, len / 0.8)); }); };
  place(); P.ride = { obj: anchor, off: [0, 0, 0] }; P.locked = true; P.noFire = true; P.yaw = yaw; P.pitch = -0.35; handsSet('rope'); HANDS.k = 0;
  const tween = (dur, fn) => S.tween(dur, (k) => { fn(k); place(); }, (k) => k);
  /* clip in at the edge, then step back off it: lean out over the drop until the body is near flat, feet on the glass */
  SFX.metal(o.top.clone()); await S.wait(0.5);
  { const y0 = P.pitch; await tween(1.6, (k) => { lean.d = lerp(0.85, 1.05, smooth(k)); lean.y = o.top.y + lerp(0.6, -0.55, smooth(k)); P.pitch = lerp(y0, -0.95, smooth(k)); }); }
  if (!o.inn) await S.say('윤성호 중사', '브레이크 손 놓지 마. 천천히 끊어서 내려가.', { dur: 2.6 });
  /* bounds: push off the glass, let the rope run through the brake hand for a couple of metres, plant the feet again; take up, settle */
  let y = lean.y; const drops = o.drops || [3.2, 4.4, 4.6, 4.8, 4.2];
  for (let i = 0; i < drops.length && y > o.yGlass + 1; i++) { const h = Math.min(drops[i], y - o.yGlass - 0.5), y0 = y;
    await tween(0.35, (k) => { lean.d = 1.05 + Math.sin(k * Math.PI / 2) * 0.55; contact = 1 - k; HANDS.k = k * 0.4; P.pitch = lerp(-0.95, -0.7, k); }); SFX.step(false);
    await tween(0.7 + h * 0.06, (k) => { const e = k < 0.75 ? (k / 0.75) * (k / 0.75) * 0.9 : 0.9 + (1 - Math.pow(1 - (k - 0.75) / 0.25, 2)) * 0.1; lean.y = y0 - h * e; lean.d = 1.6 - smooth(k) * 0.55; swing += 0.05; HANDS.k = 0.4 + Math.sin(k * Math.PI) * 0.6; P.pitch = lerp(-0.7, -1.05, k); if (Math.random() < 0.12) SFX.click(); });
    contact = 1; y = y0 - h; G.shake += 0.08; SFX.step(false); HANDS.k = 0; await tween(0.35 + rand(0, 0.15), (k) => { P.pitch = lerp(-1.05, -0.92, smooth(k)); lean.d = 1.05; }); }
  /* o.inn: the floor behind broken glass. A hard push off, the rope let run, and in through the gap */
  if (o.inn) { const fl = o.inn.floor, y0 = y; if (o.inn.go) o.inn.go();
    await tween(0.3, (k) => { lean.d = 1.05 - Math.sin(k * Math.PI) * 0.3; HANDS.k = k * 0.4; P.pitch = lerp(-0.92, -0.7, k); }); SFX.step(false);
    await tween(0.75, (k) => { contact = 0; lean.d = 1.05 + Math.sin(k * Math.PI / 2) * 2.5; lean.y = lerp(y0, fl + 2.6, k * k); P.pitch = lerp(-0.7, -0.3, k); HANDS.k = 1; }); SFX.click(); o.free = false;
    await tween(0.7, (k) => { const e = k * k * (1.6 - 0.6 * k); lean.d = lerp(3.55, -3.4, e); lean.y = fl + 2.6 - Math.sin(k * Math.PI * 0.5) * 0.92; P.pitch = lerp(-0.3, -0.06, k); swing += 0.08; });
    SFX.step(false); SFX.impact(anchor.position.clone()); P.landV = -2.2; G.shake += 0.25; HANDS.k = 0; handsSet(null); G.world.remove(B.g); P.ride = null; const q = anchor.position.clone(); setPlayer(q.x, q.z, yaw, fl); P.locked = false; P.noFire = false; return { rope }; }
  /* under the drum the glass ends: feet come off, a slow free hang down the last metres, turning a little on the rope */
  o.free = true; contact = 0; const yf = y;
  await tween(Math.max(1.6, (yf - o.ground - 1.62) * 0.32), (k) => { lean.y = lerp(yf, o.ground + 1.62, smooth(k)); lean.d = lerp(1.05, 0.55, smooth(k)); P.yaw = yaw + Math.sin(k * 5) * 0.12; P.pitch = lerp(-0.92, -0.2, smooth(k)); HANDS.k = 0.3; });
  SFX.step(false); P.landV = -1; G.shake += 0.1; HANDS.k = 0; await S.wait(0.3);
  /* unclip, step back off the rope */
  handsSet(null); G.world.remove(B.g); P.ride = null; const fp = anchor.position.clone(); setPlayer(fp.x, fp.z, yaw + Math.PI); P.locked = false; P.noFire = false;
  return { rope };
}
/* a man of ours going down his own rope beside us: a puppet hanging off the line, feet on the glass, bounding; at the bottom he is a soldier again */
function m7RopeMan(S, name, top, out, yGlass, ground, delay, done, inn = false) {
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), mat('m7rope', { color: 0x2c4a2a, rough: 0.8 })); G.world.add(rope);
  const m = makeSoldierMesh(G.allyStyle || 'rok', { face: faceOf(name) }); G.world.add(m.root); poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0, skipIK: true }, 1);
  const yaw = Math.atan2(out.x, out.z); let y = top.y - 0.6, t = -delay, ph = 'wait', d = 0.9; const drops = []; let hT = 0, h0 = y, hh = 0;
  G.updaters.push((dt) => { if (G.mode !== 'play') return true; t += dt; if (t < 0) { m.root.visible = false; return; } m.root.visible = true;
    if (ph === 'wait' || ph === 'stand') { ph = 'stand'; if (t > 0.9) { ph = 'hang'; hT = 0; } }
    else if (ph === 'hang') { hT += dt; if (hT > 0.5) { ph = 'drop'; hT = 0; h0 = y; hh = Math.min(rand(3.6, 5.2), y - ground - 0.2); } }
    else if (ph === 'drop') { hT += dt; const k = Math.min(1, hT / (0.75 + hh * 0.06)); y = h0 - hh * (k * k * (3 - 2 * k)); d = 0.9 + Math.sin(k * Math.PI) * 0.6; if (k >= 1) { ph = y > ground + 0.3 ? 'hang' : inn ? 'swing' : 'down'; hT = 0; SFX.step(false); } }
    else if (ph === 'swing') { hT += dt; const k = Math.min(1, hT / 1.1); y = ground + 1.05 + Math.sin(k * Math.PI) * 0.5; if (k >= 1) { G.world.remove(m.root); done(v3(top.x - out.x * 2.6, ground, top.z)); return true; } m.root.position.set(top.x + out.x * (k < 0.35 ? lerp(0.4, 2, smooth(k / 0.35)) : lerp(2, -2.6, smooth((k - 0.35) / 0.65))), y - 1.05, top.z); m.legL.rotation.x = 0.9; m.legR.rotation.x = 0.6; m.kneeL.rotation.x = -0.9; m.kneeR.rotation.x = -0.5; return; }
    else if (ph === 'down') { G.world.remove(m.root); G.world.remove(rope); if (done) done(v3(top.x + out.x * 1.3, ground, top.z + out.z * 1.3)); return true; }
    const free = y < yGlass, px = top.x + out.x * (free ? 0.4 : d), pz = top.z + out.z * (free ? 0.4 : d);
    m.root.position.set(px, Math.max(ground, y - 1.05), pz); m.root.rotation.set(0, yaw, 0);
    /* sat back in the harness: legs out level to the wall while on the glass, hanging under him below it */
    m.legL.rotation.x = m.legR.rotation.x = free ? 0.3 : 1.35; m.kneeL.rotation.x = m.kneeR.rotation.x = free ? -0.2 : -0.25; m.torso.rotation.x = free ? 0.05 : -0.35; m.hips.position.y = 0.9;
    if (m.armL) { m.armL.quaternion.setFromAxisAngle(v3(1, 0, 0), -2.6); m.armR.quaternion.setFromAxisAngle(v3(1, 0, 0), -0.4); }
    rope.position.set(top.x + out.x * 0.35, (top.y + Math.max(ground, y - 0.4)) / 2, top.z + out.z * 0.35); rope.scale.y = Math.max(0.1, top.y - Math.max(ground, y - 0.4)); });
  return rope;
}

/* ---------------- 2026-12-16: 경부선 flight set pieces (user) ---------------- */
/* concrete falling off a hit façade: chunks of wall tumbling down (one instanced mesh, 320 pieces, the oldest reused), each with a
   streak of dust; they settle on the ground and stay a while */
function m7Debris(p, nrm, n = 12, size = 1) {
  let D = G.m7deb; if (!D || D.tok !== G.token) { const geo = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(geo, mat('m7debris', { map: 'concrete', color: 0x9a948a, rough: 0.95 }), 320);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 320; im.castShadow = true; im.frustumCulled = false; const M0 = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 320; i++) im.setMatrixAt(i, M0); G.world.add(im);
    D = G.m7deb = { tok: G.token, im, k: 0, P: [], q: new THREE.Quaternion(), e: new THREE.Euler(), m: new THREE.Matrix4(), s: v3() };
    G.updaters.push((dt) => { if (G.m7deb !== D || G.token !== D.tok) return true; if (!dt) return; let dirty = false;
      for (const a of D.P) { if (!a.on) continue; dirty = true; a.t += dt;
        if (!a.rest) { a.v.y -= 9.8 * dt; a.p.addScaledVector(a.v, dt); a.r.x += a.w.x * dt; a.r.y += a.w.y * dt; a.r.z += a.w.z * dt; const g = G.groundAt(a.p.x, a.p.z) + a.sc * 0.4;
          if (a.p.y < g) { a.p.y = g; if (Math.abs(a.v.y) > 4) { a.v.y *= -0.25; a.v.x *= 0.5; a.v.z *= 0.5; a.w.multiplyScalar(0.4); particle({ x: a.p.x, y: g, z: a.p.z, vy: 1, life: 1.6, size: a.sc * 1.5, size1: a.sc * 4, alpha: 0.35, color: [0.6, 0.57, 0.52] }); } else a.rest = true; }
          else if (Math.random() < 0.35) particle({ x: a.p.x, y: a.p.y, z: a.p.z, vy: -1, life: 1.2, size: a.sc * 0.8, size1: a.sc * 2.2, alpha: 0.22, color: [0.62, 0.6, 0.55], grav: 2 }); }
        const s = a.t > a.life ? Math.max(0, 1 - (a.t - a.life)) : 1; if (s <= 0) a.on = false;
        D.e.set(a.r.x, a.r.y, a.r.z); D.q.setFromEuler(D.e); D.m.compose(a.p, D.q, D.s.set(a.sx * s, a.sy * s, a.sz * s)); D.im.setMatrixAt(a.i, D.m); }
      if (dirty) D.im.instanceMatrix.needsUpdate = true; }); }
  for (let j = 0; j < n; j++) { const i = D.k; D.k = (D.k + 1) % 320; const sc = rand(0.35, 1.5) * size;
    const a = D.P[i] || (D.P[i] = { i, p: v3(), v: v3(), r: v3(), w: v3() }); a.on = true; a.rest = false; a.t = 0; a.life = rand(14, 24); a.sc = sc; a.sx = sc * rand(0.6, 1.4); a.sy = sc * rand(0.4, 1); a.sz = sc * rand(0.6, 1.4);
    a.p.set(p.x + rand(-2, 2), p.y + rand(-1.5, 2.5), p.z + rand(-2, 2)).addScaledVector(nrm, 0.8); a.v.set(nrm.x * rand(2, 9) + rand(-2, 2), rand(-1, 4), nrm.z * rand(2, 9) + rand(-2, 2)); a.r.set(rand(0, 6), rand(0, 6), rand(0, 6)); a.w.set(rand(-4, 4), rand(-4, 4), rand(-4, 4)); }
  /* the cloud of dust and the cascade of grit down the face */
  for (let j = 0; j < 14; j++) particle({ x: p.x + rand(-2, 2), y: p.y + rand(-1, 2), z: p.z + rand(-2, 2), vx: nrm.x * rand(1, 4), vy: rand(-0.5, 1.5), vz: nrm.z * rand(1, 4), life: rand(2.5, 4.5), size: 2, size1: rand(7, 11), alpha: 0.4, color: [0.55, 0.52, 0.47], drag: 0.6 });
  for (let j = 0; j < 10; j++) particle({ x: p.x + rand(-3, 3), y: p.y, z: p.z + rand(-3, 3), vy: -rand(2, 6), life: rand(2, 3.5), size: 0.6, size1: 2.5, alpha: 0.3, color: [0.6, 0.58, 0.53], grav: 6, drag: 0.2 });
}
/* an enemy self-propelled howitzer on a tank hull: a big boxy turret and a long gun (2S19 build) */
function m7Spg(v) { const t = v.m.turret, b = v.m.barrel; if (!t || !b) return v; const m = mat('m7spg', { color: 0x666b62, rough: 0.85, metal: 0.1 });
  const box = (w, h, d, x, y, z) => { const me = new THREE.Mesh(boxGeo(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; t.add(me); };
  box(2.5, 1.15, 3.3, 0, 0.55, 0.55); box(2.3, 0.25, 0.9, 0, 1.2, 1.4); box(0.5, 0.5, 0.5, 0.7, 1.35, -0.2); b.scale.z = 1.45; b.position.y += 0.25; v.spg = true; return v; }
/* their armour packs 한강대로 and shells the blocks either side: a muzzle flash and a round slamming into a façade, the wall blowing out
   and coming down. Only near us (within 700 m of the helicopter) */
function m7AvenueGuns(S, H, list) {
  const tok = G.token; let cd = 0, nShot = 0, nHit = 0;
  return S.every(0.12, () => { if (G.token !== tok || !H.root.parent) return true; if ((cd -= 0.12) > 0) return;
    const near = list.filter((v) => v.alive && v.pos.distanceTo(H.pos) < 700); if (!near.length) return; const v = pick(near); cd = rand(0.6, 1.2);
    const side = Math.random() < 0.5 ? -1 : 1, fwd = v3(-Math.sin(v.yaw), 0, -Math.cos(v.yaw)), d = v3(-fwd.z * side, 0, fwd.x * side).addScaledVector(fwd, rand(-0.6, 0.6)).normalize();
    const mz = (v.m.muzzle ? v.m.muzzle.getWorldPosition(v3()) : v.pos.clone().add(v3(0, 2.4, 0))); d.y = rand(0.05, 0.4); d.normalize();
    const h = rayWorld(mz, d, 220, true); if (!h.c || !h.c.max || h.c.max.y < 7) return; const p = mz.clone().addScaledVector(d, h.t), nrm = (h.n ? h.n.clone() : d.clone().negate()); nrm.y = 0; nrm.normalize();
    if (v.m.turret) v.m.turret.rotation.y = Math.atan2(-d.x, -d.z) - v.yaw; /* the turret swings onto it */
    FX.muzzle && FX.muzzle(mz, d, v.spg ? 3.2 : 2.4); flashLight(mz.clone(), 0xffc070, v.spg ? 9 : 6); if (mz.distanceTo(camera.position) < 200 || ++nShot % 3 === 0) SFX.shot('cannon', mz); /* not every gun: a boom every few tenths of a second kept the mix compressor down and the rotor, voices and everything else came and went (2026-12-16 user) */ for (let i = 0; i < 8; i++) particle({ x: mz.x, y: mz.y, z: mz.z, vx: d.x * rand(4, 12) + rand(-3, 3), vy: rand(0, 3), vz: d.z * rand(4, 12) + rand(-3, 3), life: rand(1, 2.2), size: 1.2, size1: 5, alpha: 0.35, color: [0.7, 0.68, 0.64] });
    tracer(mz.clone(), p.clone(), [1, 0.75, 0.4], 900);
    setGameTimeout(() => { if (G.token !== tok) return; G.m7hit = { p: p.clone(), from: mz.clone(), t: G.time }; FX.explosion(p.clone(), v.spg ? 3.4 : 2.4); if (p.distanceTo(camera.position) < 150 && ++nHit % 2 === 0) SFX.explosion(p.clone(), v.spg ? 1.6 : 1.1, true); m7Debris(p, nrm, v.spg ? 18 : 11, v.spg ? 1.3 : 1);
      if (Math.random() < 0.3) addEmitter(p.clone().addScaledVector(nrm, 0.5), 'smoke', 1.4, 6, 40); }, h.t / 900); });
}
/* their jets and ours, low and right beside the door, head-on past us: their pair first, guns going at us as they come, ours on
   their tails firing; one of theirs comes apart as it goes by. Their wake hits us a moment after the last one passes */
function m7Dogfight(S, H) {
  const tok = G.token, fwd = v3(-Math.sin(H.yaw), 0, -Math.cos(H.yaw)), left = v3(-Math.cos(H.yaw), 0, Math.sin(H.yaw)), h0 = H.pos.clone(), hv = 38;
  const sp = 215, meet = 1500 / (sp + hv), mp = h0.clone().addScaledVector(fwd, hv * meet); /* where we will be when they go by */
  /* the first pair: ours behind theirs; the second: theirs behind ours (2026-12-28 user) */
  const jets = [['enemy', 18, 1, 0, 0], ['ally', 30, 5, 0.45, 1], ['ally', 16, -1, 1.25, 0], ['enemy', 28, 4, 1.6, 1]].map(([team, lat, up, lag, pair], i) => { /* right by the door (2026-12-16 user): 16-30 m off */
    const j = makeJetMesh(team === 'enemy' ? 0x5a6066 : 0x6e747a); j.root.rotation.order = 'YXZ'; G.world.add(j.root); const yaw = Math.atan2(fwd.x, fwd.z); /* flying the other way */
    return { j, team, lat, up, lag, i, pair, yaw, ph: rand(0, 6), t: -lag, voice: null, fire: 0, dead: false, vy: 0, spin: 0 }; });
  S.later(meet - 1.2, () => { if (G.token === tok) S.sayBg('한지운 하사', '전투기! 바로 옆!', { dur: 1.4 }); });
  let T = 0, upset = false, fy = H.yaw; G.m7dog = jets; /* for the test shots */
  G.updaters.push((dt) => {
    if (G.token !== tok || G.mode !== 'play') { for (const q of jets) { G.world.remove(q.j.root); if (q.voice) q.voice.stop(); } return true; } if (!dt) return; T += dt; let alive = 0;
    /* they fly on our frame: from our heading (followed slowly) and where we are now, so however the route bends they go by right at the door */
    if (!upset) fy = fy + angDiff(fy, H.yaw) * (1 - Math.exp(-dt / 1.2)); /* held once she is thrown: the others do not swing round with our spin */ fwd.set(-Math.sin(fy), 0, -Math.cos(fy)); left.set(-Math.cos(fy), 0, Math.sin(fy)); mp.copy(H.pos).addScaledVector(fwd, -hv * (T - meet)); /* mp: where we will be at the pass, from where we are */
    for (const q of jets) { q.t += dt; const r = q.j.root; if (q.t < -0.2 && !r.visible) continue;
      const s = (q.t - meet) * sp, wk = clamp(Math.abs(s) / 400, 0.15, 1), w = Math.sin(q.t * 1.7 + q.ph) * wk, wv = Math.cos(q.t * 1.3 + q.ph) * wk; /* the weave settles as they go by us, so they pass close but clear */
      if (!q.dead) { r.position.copy(mp).addScaledVector(fwd, -s).addScaledVector(left, q.lat + w * 9).add(v3(0, q.up + wv * 4, 0)); /* jinking: weaving and bobbing as they fight */
        { let top = 0; for (let d = 0; d <= 400; d += 50) top = Math.max(top, skyTop(r.position.x - fwd.x * d, r.position.z - fwd.z * d, 18) + 10 - Math.max(0, d - 100) * 0.4); /* pulling up in good time, on a slope, not at the wall */ q.lift = Math.max(top, q.lift > r.position.y ? q.lift - 25 * dt : 0); if (r.position.y < q.lift) r.position.y = q.lift; } /* never through a block: up over the tall ones, from the first frame */
        r.rotation.set(-wv * 0.12, Math.atan2(fwd.x, fwd.z), -Math.cos(q.t * 1.7 + q.ph) * 0.9); /* nose the way it flies (it had them flying tail first) */ }
      else { q.vy -= 9.8 * dt; r.position.addScaledVector(fwd, -sp * 0.8 * dt); r.position.y += q.vy * dt; q.spin += dt * 5; r.rotation.z = q.spin; r.rotation.x = Math.min(0.9, r.rotation.x + dt * 0.4);
        if (Math.random() < 0.9) particle({ x: r.position.x, y: r.position.y, z: r.position.z, life: 2.5, size: 2, size1: 7, alpha: 0.5, color: [0.2, 0.2, 0.2] }); if (Math.random() < 0.7) particle({ add: true, x: r.position.x, y: r.position.y, z: r.position.z, life: 0.4, size: 2, size1: 3, color: [1, 0.6, 0.25] });
        if (r.position.y < G.groundAt(r.position.x, r.position.z) + 2) { explode(r.position.clone(), { noPlayer: true, size: 5, dmg: 0, vdmg: 0 }); addEmitter(r.position.clone(), 'fire', 2, 20, 100); addEmitter(r.position.clone().add(v3(0, 4, 0)), 'smoke', 2.5, 4, 140); G.world.remove(r); if (q.voice) q.voice.stop(); q.gone = true; } }
      if (q.gone) continue; if (Math.abs(s) < 2500) alive++;
      if (!q.voice && r.position.distanceTo(P.pos) < 1400) q.voice = jetVoice(); if (q.voice) q.voice.update(r.position, dt);
      if (!q.dead && Math.random() < 0.7) particle({ x: r.position.x, y: r.position.y, z: r.position.z, life: 0.5, size: 1.2, size1: 2.6, alpha: 0.12, color: [0.85, 0.85, 0.85] });
      /* guns: theirs at us as they close (rounds going past the door), ours at their pair ahead of them */
      if (!q.dead && (q.fire -= dt) <= 0) { const ahead = r.position.clone().addScaledVector(fwd, -1), nose = r.position.clone().addScaledVector(fwd, -6);
        let aim = null; if (q.team === 'enemy' && q.pair === 0 && s < -200 && s > -1200) aim = H.pos.clone().add(v3(rand(-14, 14), rand(-6, 10), rand(-14, 14)));
        else { const e = jets.find((x) => x.team !== q.team && !x.dead && !x.gone && x.pair === q.pair && x.lag < q.lag); /* the one it is behind */ if (e && Math.abs(s) < 1500) aim = e.j.root.position.clone().add(v3(rand(-6, 6), rand(-4, 4), rand(-6, 6))); }
        if (aim) { q.fire = rand(0.9, 1.6); for (let k = 0; k < 14; k++) setGameTimeout(() => { if (G.token !== tok || q.dead) return; const a = q.j.root.position.clone().addScaledVector(fwd, -6); tracer(a, aim.clone().add(v3(rand(-3, 3), rand(-3, 3), rand(-3, 3))), q.team === 'enemy' ? [1, 0.45, 0.3] : [1, 0.85, 0.45], 1100); if (k === 0 || k === 8) SFX.shot('hmg', a); }, k * 0.035); /* two reports a burst, not seven: they kept the mix compressor down */ }
        else q.fire = 0.2; }
      /* the near enemy comes apart right as it is level with the door: our lead's burst catches it */
      if (q.team === 'enemy' && q.pair === 0 && !q.dead && s > 15) { q.dead = true; q.vy = 3; r.userData.noGuard = true; explode(r.position.clone(), { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); SFX.explosion(r.position.clone(), 2); G.shake += 0.5; S.sayBg('리선우 병장', '하나 떨어졌습니다!', { dur: 1.5 }); }
    }
    /* the wake: the moment the last of them is past */
    if (!upset && jets.some((q) => !q.gone && (q.t - meet) * sp > 8)) { upset = true; G.shake += 0.6; setGameTimeout(() => { if (G.token === tok) m7Wake(S, H); }, 0.15); } /* the moment the first pair is past the door (2026-12-16 user: the spin came too late) */
    if (T > 26 || (upset && !alive)) { for (const q of jets) if (!q.gone) { G.world.remove(q.j.root); if (q.voice) q.voice.stop(); } return true; }
  });
}
/* thrown by their wake: she snaps round, rolls hard and drops, the caution tone going 삑삑삑삑, then the pilot catches her */
function m7Wake(S, H) {
  const tok = G.token, dir = Math.random() < 0.5 ? -1 : 1; H.upset = { t: 0, T: 4.6, spin: dir * Math.PI * 2 * 1.15, roll: 0.5 * dir, drop: 9 };
  G.shake += 1.2; S.blur && S.blur(0.8, 0.4); SFX.impact && SFX.impact(H.pos); S.radio('헬릭스 2-1', '후류다! 꽉 잡아!', { dur: 1.6 });
  let t = 0, nb = 0; G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt; if (t > 6.4) { if (S.blur) S.blur(0, 0.6); return true; }
    if (t >= nb) { for (let k = 0; k < 4; k++) setGameTimeout(() => jvBeep(1480, 0.075, 1.3), k * 0.12); nb += 0.72; } G.shake = Math.max(G.shake, t < 4.6 ? 0.35 : 0); });
  S.later(5.2, () => { if (G.token === tok) S.radio('헬릭스 2-1', '…잡았다. 기체 이상 없다, 계속 간다.', { dur: 2.4 }); });
}

/* the 기동수색 K808s that take us off at 용산역: in from 삼각지 down 한강대로 and round into 23길, stopping one behind the other */
function m7K808In(S, hold) {
  const enter = [[-9, -2060], [-9, -1730], [-14, -1676], [-30, -1658], [-70, -1655], [-93, -1651], [-103, -1640]], stops = [-1590, -1610, -1631];
  /* a wreck left on 한강대로 by the roof fight would sit across the column's way in, and the ones killed on the station front across 23길: cleared while our back is to them */
  for (const v of [...G.vehicles]) if (v.team === 'enemy' && ((Math.abs(v.pos.x + 9) < 9 && v.pos.z < -1720 && v.pos.z > -2140) || (!hold && v.pos.x > -100 && v.pos.x < 25 && v.pos.z < -1600 && v.pos.z > -1720))) v.remove();
  const ks = stops.map((sz, i) => { const p0 = v3(-9, 0, -1812 - i * 20); const pts = [...enter.slice(1), [-104, sz]]; /* close enough to be turning in by the time we are off the rope */
    const v = S.allyBMP(p0.x, p0.z, Math.PI, { k808: true, invuln: true, speed: 17, sam: false, rpg: false, path: pts, armed: true }); v.o.acc = 1.8; v.o.noDetour = true; giArrivalFX(v); v.m7stop = sz; return v; });
  M7.k3 = ks; M7.k3tok = G.token;
  /* hold: they wait on 한강대로 short of 23길 (the wrecks on the station front go when our back is turned on the rope); M7.k3go sends them on */
  if (hold) { M7.k3go = false; ks.forEach((v, i) => G.updaters.push(() => { if (!v.alive || M7.k3go) { v.stopped = false; return true; } if (v.pos.z > -1704 - i * 13) v.stopped = true; })); }
  else M7.k3go = true;
  S.until(() => M7.k3go || G.token !== M7.k3tok).then(() => { if (G.token === M7.k3tok) S.later(1.5, () => S.radio('기동수색 1호차', '용산역, 여기 수색 1호차. 23길 진입 중. 곧 도착.', { dur: 2.6 })); });
  return ks;
}

/* the set-piece shells (2026-12-16 user: "the SPGs barely show - just fix it so rounds come in and slam into buildings"): every few
   seconds a round from their guns on 한강대로 comes in over the street and hits a block we can see from the door - the target is the
   first wall a line from the door finds, so it is always in view - a glowing shell with a smoke trail, about a second in the air,
   then the façade blows out and comes down */
function m7Shells(S, H, list, o = {}) {
  const tok = G.token, every = o.every || 3, shells = [], home = H.pos.clone();
  const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd090 }));
  const fire = () => { if (G.token !== tok || !H.root.parent || Math.hypot(H.pos.x + 160, H.pos.z + 1662) < 350 || H.pos.distanceTo(home) < 400) return; /* not on 용산역 as we come in to land, nor on 서울역 while we watch it go */
    const fwd = v3(-Math.sin(H.yaw), 0, -Math.cos(H.yaw)), left = v3(-Math.cos(H.yaw), 0, Math.sin(H.yaw)), eye = H.pos.clone().add(v3(0, 1, 0));
    let tg = null; for (let k = 0; k < 10 && !tg; k++) { const a = rand(-0.5, 0.9), d = left.clone().multiplyScalar(Math.cos(a)).addScaledVector(fwd, Math.sin(a)); d.y = -rand(0.12, 0.38); d.normalize();
      const h = rayWorld(eye, d, 260, true); if (h.c && h.c.max && h.t > 60 && h.c.max.y > 9) { const p = eye.clone().addScaledVector(d, h.t), n = h.n ? h.n.clone() : d.clone().negate(); n.y = 0; if (n.lengthSq() < 0.01) continue; n.normalize(); tg = { p, n }; } }
    if (!tg) return;
    /* the gun: the nearest of theirs on 한강대로 (a self-propelled gun if one is near), its turret swung onto the target; none near, the round still comes from up the avenue */
    const near = list.filter((v) => v.alive).sort((a, b) => (a.spg ? 0 : 80) + a.pos.distanceTo(tg.p) - (b.spg ? 0 : 80) - b.pos.distanceTo(tg.p))[0];
    let from; if (near && near.pos.distanceTo(tg.p) < 500) { from = near.m.muzzle ? near.m.muzzle.getWorldPosition(v3()) : near.pos.clone().add(v3(0, 2.6, 0)); const dd = tg.p.clone().sub(from); if (near.m.turret) near.m.turret.rotation.y = Math.atan2(-dd.x, -dd.z) - near.yaw;
      FX.muzzle && FX.muzzle(from, dd.normalize(), 3.2); flashLight(from.clone(), 0xffc070, 9); if (from.distanceTo(camera.position) < 260) SFX.shot('cannon', from); }
    else from = tg.p.clone().addScaledVector(tg.n, 170).add(v3(rand(-40, 40), -tg.p.y + 6, rand(-40, 40)));
    const L = from.distanceTo(tg.p), T = L / 160, me = sm.clone(); G.world.add(me); shells.push(G.m7sh = { me, from, to: tg.p, n: tg.n, t: 0, T, arc: Math.min(18, L * 0.05) }); }; /* G.m7sh: for the test shots */
  const ev = S.every(every, fire); S.later(0.6, fire);
  G.updaters.push((dt) => { if (G.token !== tok) { for (const q of shells) G.world.remove(q.me); return true; } if (!dt) return;
    for (let i = shells.length - 1; i >= 0; i--) { const q = shells[i]; q.t += dt; const k = Math.min(1, q.t / q.T), p = q.from.clone().lerp(q.to, k); p.y += Math.sin(Math.PI * k) * q.arc;
      const prev = q.me.position.clone(); q.me.position.copy(p); if (q.t > dt) q.me.lookAt(prev.lerp(p, 2)); 
      particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.25, size: 1.6, size1: 0.4, color: [1, 0.7, 0.35] }); particle({ x: p.x, y: p.y, z: p.z, vy: 0.3, life: 2.2, size: 0.6, size1: 2.8, alpha: 0.35, color: [0.75, 0.73, 0.7] });
      if (k >= 1) { q.hit = G.time; G.world.remove(q.me); shells.splice(i, 1); FX.explosion(q.to.clone(), 4.2); flashLight(q.to.clone(), 0xffb060, 12); SFX.explosion(q.to.clone(), 1.8, true); G.shake += 0.15;
        m7Debris(q.to, q.n, 30, 1.5); addEmitter(q.to.clone().addScaledVector(q.n, 0.6), 'smoke', 1.8, 8, 50); if (Math.random() < 0.5) addEmitter(q.to.clone().addScaledVector(q.n, 0.4), 'fire', 0.8, 10, 30); } } });
  return { stop() { S.stop(ev); } };
}

/* off the square: as she lifts and noses south our head is turned for us (G.lookAt: the mouse does nothing, the aircraft keeps its course)
   back over the open door to 서울역 while their jets come in low and it comes down; a few seconds of it, then the head comes round to the
   door again and is ours. Letterboxed like a cut. 2026-12-18 user */
function m7LookBack(S, H) {
  const tok = G.token, c = G.ssC || rtAt(RT.sSta + 10, -110), tgt = v3(c.x, 16, c.z), door = v3(); let t0 = null, down = null, back = null;
  G.updaters.push(() => { if (G.token !== tok || G.mode === 'menu') { G.lookAt = null; document.body.classList.remove('cine'); return true; }
    if (!P.ride || P.ride.obj !== H.root) { if (t0 != null) { G.lookAt = null; document.body.classList.remove('cine'); P.god = false; return true; } return; }
    if (t0 == null) { const rel = angDiff(H.yaw, Math.atan2(-(tgt.x - H.pos.x), -(tgt.z - H.pos.z))); if ((H.cp || H.pos).y < 6 || rel < 1.75 || rel > 2.75) return; /* once it has come round behind the door */ /* only once it is out of the open door: the other way is the cabin wall */ t0 = G.time; G.lookK = 2.2;
      /* (2026-12-18 user, with a picture) the head turned back out of the door at about 145 degrees off the nose, a little down: the
         cabin wall and the door post on the left, 서울역 out on the right. It follows the station only inside that window */
      G.lookAt = () => { const a = Math.atan2(-(tgt.x - H.pos.x), -(tgt.z - H.pos.z)), r = clamp(angDiff(H.yaw, a), 2.2, 2.65), y = H.yaw + r, e = camera.position, d = Math.hypot(tgt.x - e.x, tgt.z - e.z), p = clamp(Math.atan2(tgt.y - e.y, d), -0.36, -0.2);
        return door.set(e.x - Math.sin(y) * 100, e.y + Math.tan(p) * 100, e.z - Math.cos(y) * 100); };  P.god = true; }
    if (down == null && typeof SS !== 'undefined' && SS.down) down = G.time;
    if (back == null && ((down != null && G.time - down > 5) || G.time - t0 > 19)) { back = G.time; G.lookK = 2.8; G.lookAt = () => door.set(H.pos.x + Math.cos(H.yaw) * -100, H.pos.y - 25, H.pos.z - Math.sin(H.yaw) * -100); }
    if (back != null && G.time - back > 1.5) { G.lookAt = null; G.lookK = 0; document.body.classList.remove('cine'); P.god = false; return true; } });
}

/* the way out down the 경부선 (2026-12-18 user "헬기 후퇴때 고속 유탄발사기 쏘면서 건물 옥상에 있는 적군의 박격포나 적군 옥상 진지,
   철길 위에 고정된 자주포 등을 격파하면서 가는거야"): along the east side of the tracks, every ~170 m, a mortar crew on a roof, an MG nest
   on a roof, or a self-propelled gun parked on the rails, all firing north at the city we left. Called out as we come up on them; nothing
   waits for them (what we miss we leave behind) */
function m7RetreatTargets(S, H, z0, z1) {
  const tok = G.token, list = [], yong = v3(-145, 0, -1660);
  const roofAt = (z) => { const rx = hrX(-143.5, z); let best = null;
    for (const c of colsIn(rx + 30, z - 70, rx + 150, z + 70, [])) { const top = c.max.y, w = c.max.x - c.min.x, d = c.max.z - c.min.z; if (top < 9 || top > 24 || w < 13 || d < 10 || c.min.x < rx + 34) continue; /* well below our 38-50 m: from level the parapet hides the whole roof */
      const cz = clamp(z, c.min.z + 4, c.max.z - 4), x = c.min.x + 6.5, score = (x - rx) + Math.abs(cz - z) * 0.6; if (!best || score < best.s) best = { s: score, x, y: top, z: cz }; }
    return best; };
  const kinds = ['mortar', 'spg', 'nest'];
  for (let z = z0, k = 0; z < z1; z += rand(150, 190), k++) {
    if (Math.hypot(hrX(-143.5, z) - yong.x, z - yong.z) < 620) continue; /* the roof fight at 용산 is its own */
    let kind = kinds[k % 3], at = null;
    if (kind !== 'spg') { at = roofAt(z); if (!at) kind = 'spg'; }
    if (kind === 'spg') { const x = hrX(-143.5 + rand(18, 25), z); at = { x, y: G.groundAt(x, z), z }; }
    list.push({ kind, at, z, called: false, done: false });
  }
  for (const T of list) {
    const tag = 'rt' + list.indexOf(T), face = v3(T.at.x, T.at.y, T.at.z - 100);
    if (T.kind === 'nest') T.men = m10Nest(tag, T.at.x, T.at.y, T.at.z, v3(hrX(-143.5, T.at.z), T.at.y, T.at.z - 40));
    else if (T.kind === 'mortar') { T.mort = m7Mortar(T.at.x, T.at.y, T.at.z); T.men = []; for (let i = 0; i < 3; i++) { const a = enemy(T.at.x + rand(-1.6, 1.6), T.at.z + rand(0.6, 2.2), { tag, y: T.at.y, hold: true, view: 300, noShoot: i < 2, crouch: i === 0 }); a.yaw = Math.atan2(-(face.x - a.pos.x), -(face.z - a.pos.z)); T.men.push(a); } }
    else { const v = new Vehicle('tank', T.at.x, T.at.z, { team: 'enemy', speed: 0, armed: false, hp: 600, noDetour: true, spg: true, color: 0x666b62 }); v.yaw = rand(-0.2, 0.2); v.m.root.rotation.y = v.yaw; v.stopped = true; v.path = null; m7Spg(v); if (v.m.turret) v.m.turret.rotation.y = rand(-0.25, 0.25); T.v = v; } }
  /* each one: fires north while we are near; called out once as we come up on it; a mortar's crew gone, its ammunition goes up */
  const lines = { mortar: [['윤성호 중사', '왼쪽 옥상! 박격포입니다!'], ['리선우 병장', '저 옥상, 박격포 사수입니다!']], nest: [['한지운 하사', '왼쪽 건물 옥상, 기관총 진지!'], ['윤성호 중사', '옥상 진지! 쓸어버려!']], spg: [['한지운 하사', '철길 위에 자주포! 쏴, 한준아!'], ['리선우 병장', '선로에 자주포입니다! 박살 내십시오!']] };
  const used = { mortar: 0, nest: 0, spg: 0 };
  G.updaters.push((dt) => { if (G.token !== tok || G.mode === 'menu') return true; if (G.mode !== 'play') return; const hz = (H.cp || H.pos).z, aboard = P.ride && P.ride.obj === H.root; let mk = null;
    for (const T of list) { const alive = T.kind === 'spg' ? T.v.alive : T.men.some((a) => a.alive), ahead = T.at.z - hz;
      if (!alive && !T.done) { T.done = true; if (T.kind === 'mortar') m7MortarBlow(T.mort); }
      if (!alive) continue;
      if (aboard && ahead > -60 && ahead < 520 && (!mk || ahead < mk.ahead)) mk = { ahead, T };
      if (aboard && !T.called && ahead < 380 && ahead > 40) { T.called = true; const l = lines[T.kind][used[T.kind]++ % 2]; if (!G.lookAt) S.sayBg(l[0], l[1], { dur: 2 }); }
      if (Math.abs(ahead) < 700 && Math.random() < dt / (T.kind === 'nest' ? 99 : T.kind === 'mortar' ? 4.5 : 6)) m7TargetFire(T); }
    S.mark(mk ? v3(mk.T.at.x, mk.T.at.y + 1, mk.T.at.z) : null);
    if (!aboard || hz > z1 + 200) { S.mark(null); return true; } });
  G.m7rt = list; return list;
}
/* a 82 mm mortar dug in on a roof: base plate, tube at 50°, bipod, a ring of sandbags, ammunition boxes */
function m7Mortar(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); G.world.add(g); const m = mat('m7mort', { color: 0x3c4236, rough: 0.7, metal: 0.3 }), sb = mat('m10Sand', { color: 0x8a7d5e, rough: 1 }), box = mat('m7ammo', { color: 0x4e5638, rough: 0.9 });
  const add = (geo, mm, px, py, pz, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, mm); me.position.set(px, py, pz); me.rotation.set(rx, ry, rz); me.castShadow = true; g.add(me); return me; };
  add(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 12), m, 0, 0.03, 0);
  const tube = new THREE.Group(); tube.position.set(0, 0.06, 0); tube.rotation.x = 0.7; g.add(tube); /* leaning north (-z): the tube's top end toward the city */
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.3, 10), m); t.position.y = 0.65; t.castShadow = true; tube.add(t); }
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 5), m, sx * 0.22, 0.4, -0.5, -0.35, 0, sx * 0.3);
  for (const [dx, dz, r] of [[0, 1.4, 0], [-1.3, 0.4, 1.3], [1.3, 0.4, -1.3], [-0.9, -1.1, 0.6]]) add(new THREE.BoxGeometry(2.0, 0.5, 0.7), sb, dx, 0.25, dz, 0, r, 0);
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.55, 0.28, 0.32), box, 0.8 + i * 0.1, 0.14 + (i === 2 ? 0.28 : 0), 0.9 - (i % 2) * 0.35, 0, rand(-0.3, 0.3), 0);
  return { g, tube, muzzle: () => tube.localToWorld(v3(0, 1.3, 0)) };
}
function m7MortarBlow(M) { if (!M || M.blown) return; M.blown = true; const p = M.g.position.clone().add(v3(0, 0.6, 0)); explode(p, { noPlayer: true, size: 3, dmg: 0, vdmg: 0, radius: 1 }); M.tube.rotation.set(1.5, rand(0, TAU), 0.4); M.tube.position.y = 0.2;
  for (let i = 1; i <= 3; i++) setGameTimeout(() => { const q = p.clone().add(v3(rand(-1.5, 1.5), rand(0, 1), rand(-1.5, 1.5))); explode(q, { noPlayer: true, size: 1.6, dmg: 0, vdmg: 0, radius: 1 }); FX.sparks && FX.sparks(q, 10); }, i * rand(0.35, 0.6)); addEmitter(p.clone(), 'smoke', 1.4, 6, 30); }
/* one round off: the mortar's thump and a puff out of the tube; the SPG's flash and gout of smoke (sound only near, the mix is compressed) */
function m7TargetFire(T) {
  if (T.kind === 'mortar') { const mz = T.mort.muzzle(); FX.muzzle && FX.muzzle(mz, v3(0, 0.77, -0.64), 1.4); particle({ x: mz.x, y: mz.y, z: mz.z, vx: 0, vy: 1.5, vz: -1, life: 2.2, size: 0.6, size1: 3, alpha: 0.5, color: [0.75, 0.73, 0.7], drag: 1 }); if (mz.distanceTo(camera.position) < 350) SFX.shot('gl', mz); return; }
  if (T.kind === 'spg' && T.v.alive) { const v = T.v, b = v.m.barrel; if (!b) return; const mz = v.m.muzzle ? v.m.muzzle.getWorldPosition(v3()) : b.localToWorld(v3(0, 0, -4)), d = b.getWorldDirection(v3()).negate(); d.y = Math.max(d.y, 0.45); d.normalize();
    FX.muzzle && FX.muzzle(mz, d, 3.6); flashLight(mz.clone(), 0xffc070, 10); addEmitter(mz.clone(), 'smoke', 1.2, 10, 24); if (mz.distanceTo(camera.position) < 420) SFX.shot('cannon', mz); }
}
