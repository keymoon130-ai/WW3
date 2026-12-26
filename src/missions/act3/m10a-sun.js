/* ================= 수도: one afternoon, from the expressway to the river =================
   The sun is up over 인천 when the column rolls and gone when we stand by the 한강. It moves by where we are in the mission, never by a cut:
   gold behind us on the expressway, copper over 국회대로, a red disc beside the dome as we turn into 의사당대로, and only embers on the steps.
   West lies to +z here. Seen from the gate the sun comes down from the left towards the dome.
   Scripts keep the fog's thickness and the exposure to themselves (S.env); this only owns the colours and the light. */
/* k, height°, degrees left of the dome, sky top / middle / foot, glow, fog, hemisphere sky / ground / strength, sunlight colour / strength, cloud light */
const CS_KEY = [
  [0.00, 25, 50, 0x6286b2, 0xd2bd9c, 0xa8957a, 0x7a5428, 0x8a7a66, 0xc6cfdc, 0x6a5c4c, 1.15, 0xffdcae, 2.3, 0xffe2bc],
  [0.30, 16, 43, 0x5676a4, 0xd2ab80, 0xa58868, 0x8c5a26, 0x86705a, 0xbcc6d8, 0x66543f, 1.12, 0xffca8c, 2.3, 0xffd09a],
  [0.60, 8.0, 34, 0x37507c, 0xc8875a, 0x94705a, 0xa85c22, 0x75594a, 0xaab4d0, 0x5e4636, 1.10, 0xffa860, 2.2, 0xffa866],
  [0.78, 3.8, 25, 0x2e4672, 0xbe8462, 0x7c6052, 0x9a5c28, 0x6a5148, 0x8e9cc6, 0x523c30, 0.96, 0xff9650, 2.3, 0xffa058],
  [0.88, 1.2, 19, 0x233863, 0x9c6a5e, 0x5e4a4a, 0x964c22, 0x55433f, 0x7e8ec0, 0x42302c, 0.84, 0xff7c3c, 1.9, 0xff8444],
  [1.00, -3.5, 15, 0x142448, 0x5c4c62, 0x3e3646, 0x74341c, 0x38303c, 0x6c80ba, 0x34282c, 0.82, 0xd07a5c, 0.7, 0xe86a44],
  [1.15, -6.0, 13, 0x18264e, 0x565478, 0x3a384e, 0x7a3c26, 0x383648, 0x8496cc, 0x3c3640, 1.3, 0xa49cc4, 0.75, 0xc86450],
];
const CS_DEG = Math.PI / 180;
const _csA = new THREE.Color(), _csB = new THREE.Color();
const csMix = (a, b, k) => _csA.set(a).lerp(_csB.set(b), k).getHex();
function csApply(k) {
  const L = CS_KEY; let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], t = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), n = (j) => lerp(a[j], b[j], t), c = (j) => csMix(a[j], b[j], t);
  const el = n(1) * CS_DEG, az = n(2) * CS_DEG, dir = (e) => [Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)], E = G.env, U = skyMat.uniforms, w = G.csFire || 0;
  E.sky = [c(3), c(4), c(5)]; E.glow = c(6); E.glowDir = dir(Math.max(el, 0.5 * CS_DEG)); E.sunDir = dir(Math.max(el, 7 * CS_DEG)); E.sun = [c(11), n(12)]; E.dusk = 1; E.duskSun = dir(el); E.duskCol = c(13);
  const g = csMix(c(9), 0x6a3a22, w * 0.5), fog = csMix(c(7), 0x5e3624, w * 0.4); E.hemi = [c(8), g, n(10)];
  U.top.value.set(E.sky[0]); U.mid.value.set(E.sky[1]); U.bot.value.set(E.sky[2]); U.glowCol.value.set(E.glow); U.glowDir.value.set(...E.glowDir).normalize(); U.dusk.value = 1; U.sunP.value.set(...E.duskSun).normalize(); U.sunC.value.set(E.duskCol);
  hemi.color.set(E.hemi[0]); hemi.groundColor.set(g); hemi.intensity = Math.max(E.hemi[2] * 1.35, 0.75); G.hemiBase = hemi.intensity; G.hemiGround = hemi.groundColor.clone(); sun.color.set(E.sun[0]); sun.intensity = E.sun[1];
  vmHemi.color.set(E.hemi[0]); vmHemi.intensity = 0.6 + E.hemi[2] * 1.4; vmDir.color.set(E.sun[0]); vmDir.intensity = 0.4 + E.sun[1] * 1.2;
  /* the air: only while no script has put its own colour in it (the dust of the tunnel) */
  const own = G.csFog || (G.csFog = new Set([0x4e423b])); if (own.has(E.fog)) { own.add(fog); E.fog = fog; if (scene.fog) scene.fog.color.set(fog); for (const s of [PS.add, PS.norm]) s.mat.uniforms.fogColor.value.set(fog); }
  if (MATS.asPane) { for (const q of MATS.asPane) q.color.set(csMix(E.sky[1], E.sky[0], 0.45)).multiplyScalar(0.62); }
}
/* how far the afternoon has got, from where we are */
function csWant() {
  const p = P.pos, f = (a, b, t) => lerp(a, b, clamp(t, 0, 1)), t = G.time - G.csT0; switch (G.phaseI) {
    case 0: return f(0, 0.2, (-60 - p.z) / 800); case 1: return f(0.2, 0.3, (-859 - p.z) / 215); case 2: return f(0.3, 0.46, (-1074 - p.z) / 650); case 3: return f(0.46, 0.58, t / 170);
    case 4: return f(0.58, 0.88, ((-1834 - p.z) + (-8 - p.x)) / 1246); default: return f(0.88, 1, t / 110); }
}
function cpSun() {
  G.csT0 = G.time; G.csNight = 0; if (G.phaseI < 4) G.csFire = 0; const k0 = csWant(); G.csK = Math.max(G.csTok === G.token ? G.csK : 0, k0); csApply(G.csK); if (G.csTok === G.token) return; G.csTok = G.token; const tok = G.token; let t = 0;
  /* the glare: haze between us and the sun, gone as soon as something solid stands in front of it */
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: csGlare(), color: 0xff9a50, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); gl.scale.set(900, 900, 1); gl.renderOrder = 5; gl.frustumCulled = false; G.world.add(gl); let vis = 0, see = 0, vt = 0; const d = v3();
  G.updaters.push((dt) => {
    if (G.token !== tok) return true; t += dt; vt -= dt;
    if (t > 0.3) { t = 0; const w = G.csNight ? 1.15 : csWant(); if (w > G.csK) { G.csK = Math.min(w, G.csK + 0.3 * 0.012); csApply(G.csK); } }
    d.set(...(G.env.duskSun || [0, 1, 0])).normalize(); if (vt <= 0) { vt = 0.12; const c = camera.position; see = d.y > -0.01 && P.pos.y > -20 ? (rayWorld(c, d, 420, true).t >= 419 ? 1 : 0.3) : 0; } vis += (see - vis) * Math.min(1, dt * 5);
    gl.position.copy(camera.position).addScaledVector(d, 700); gl.material.opacity = vis * 0.42 * clamp(G.env.fogD ? 1 : 0, 0, 1); gl.material.color.set(G.env.duskCol || 0xff9a50); gl.visible = vis > 0.01;
  });
}
function csGlare() { return TX.csGlare || (TX.csGlare = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [k, a] of [[0, 0.95], [0.05, 0.6], [0.14, 0.3], [0.35, 0.1], [0.7, 0.025], [1, 0]]) r.addColorStop(k, `rgba(255,255,255,${a})`); g.clearRect(0, 0, w, w); g.fillStyle = r; g.fillRect(0, 0, w, w); })); }
