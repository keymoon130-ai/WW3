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
const CS_DEG = Math.PI / 180, CS_MOON = [0.62, 0.5, 0.6];
const _csA = new THREE.Color(), _csB = new THREE.Color();
const csMix = (a, b, k) => _csA.set(a).lerp(_csB.set(b), k).getHex();
function csApply(k) {
  const L = CS_KEY; let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], t = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), n = (j) => lerp(a[j], b[j], t), c = (j) => csMix(a[j], b[j], t);
  const el = n(1) * CS_DEG, az = n(2) * CS_DEG, dir = (e) => [Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)], E = G.env, U = skyMat.uniforms, w = G.csFire || 0;
  E.sky = [c(3), c(4), c(5)]; E.glow = c(6); E.glowDir = dir(Math.max(el, 0.5 * CS_DEG)); E.sunDir = dir(Math.max(el, 7 * CS_DEG)); E.sun = [c(11), n(12)]; E.dusk = 1; E.duskSun = dir(el); E.duskCol = c(13);
  const g = csMix(c(9), 0x5c3018, w * 0.8), fog = csMix(c(7), 0x38271d, w * 0.92); E.hemi = [csMix(c(8), 0x64789e, w), g, lerp(n(10), 0.62, w)];
  /* under the smoke of the burning Assembly the evening is over: the lid of cloud is lit from below by the fires, and what light there is comes cold from
     a gap high on the left, behind the building, and lies along the wet grass */
  if (w > 0) { E.sky = [csMix(E.sky[0], 0x15141a, w), csMix(E.sky[1], 0x6a4632, w), csMix(E.sky[2], 0x5a3c2a, w)]; E.glow = csMix(E.glow, 0x5c3a24, w); E.glowDir = [lerp(E.glowDir[0], 0, w), lerp(E.glowDir[1], 0.09, w), lerp(E.glowDir[2], 1, w)]; E.sunDir = E.sunDir.map((q, j) => lerp(q, CS_MOON[j], w)); E.sun = [csMix(E.sun[0], 0xa8c0ea, w), lerp(E.sun[1], 1.35, w)]; E.duskCol = csMix(E.duskCol, 0xae7044, w); E.duskSun = dir(lerp(el, Math.min(el, -3.5 * CS_DEG), Math.min(1, w * 1.5))); }
  U.top.value.set(E.sky[0]); U.mid.value.set(E.sky[1]); U.bot.value.set(E.sky[2]); U.glowCol.value.set(E.glow); U.glowDir.value.set(...E.glowDir).normalize(); U.dusk.value = 1; U.sunP.value.set(...E.duskSun).normalize(); U.sunC.value.set(E.duskCol);
  hemi.color.set(E.hemi[0]); hemi.groundColor.set(g); hemi.intensity = Math.max(E.hemi[2] * 1.35, 0.75); G.hemiBase = hemi.intensity; G.hemiGround = hemi.groundColor.clone(); sun.color.set(E.sun[0]); sun.intensity = E.sun[1];
  vmHemi.color.set(E.hemi[0]); vmHemi.intensity = 0.6 + E.hemi[2] * 1.4; vmDir.color.set(E.sun[0]); vmDir.intensity = 0.4 + E.sun[1] * 1.2;
  /* the air: only while no script has put its own colour in it (the dust of the tunnel) */
  const own = G.csFog || (G.csFog = new Set([0x4e423b])); if (own.has(E.fog)) { own.add(fog); E.fog = fog; if (scene.fog) scene.fog.color.set(fog); for (const s of [PS.add, PS.norm]) s.mat.uniforms.fogColor.value.set(fog); }
  if (MATS.asPane) { for (const q of MATS.asPane) q.color.set(csMix(E.sky[1], E.sky[0], 0.45)).multiplyScalar(0.62); }
}
/* 「의사당」 goes on where 「상실」 stops: its two stages are the fifth and the sixth of the one evening (cut in two, it began the afternoon again: the sun came back up over the lawn and the rain broke off) */
const csPh = () => (G.mission && G.mission.id === 'm10s' ? G.phaseI + 4 : G.phaseI);
/* how far the afternoon has got, from where we are */
function csWant() {
  const p = P.pos, f = (a, b, t) => lerp(a, b, clamp(t, 0, 1)), t = G.time - G.csT0; switch (csPh()) {
    case 0: return f(0, 0.2, (-60 - p.z) / 800); case 1: return f(0.2, 0.3, (-859 - p.z) / 215); case 2: return f(0.3, 0.46, (-1074 - p.z) / 650); case 3: return f(0.46, 0.58, t / 170);
    case 4: if (G.mission.id === 'm10s') return f(0.8, 1, t / 26); return f(0.58, 0.88, ((-1834 - p.z) + (-8 - p.x)) / 1246); default: return G.mission.id === 'm10s' ? 1 : f(0.88, 1, t / 110); }
}
function cpSun() { const tok0 = G.token;
  G.csT0 = G.time; G.csNight = 0; csRain(); G.updaters.push(() => { if (G.token !== tok0) { G.smokeDark = 0; return true; } G.smokeDark = G.csFire || 0; }); if (csPh() < 4 || (csPh() === 4 && G.csTok !== G.token)) G.csFire = 0; else if (csPh() > 4) G.csFire = AS.from === 5 || (G.cpSub && G.cpSub.key === G.missionIdx + ':' + G.phaseI && G.cpSub.v >= 5) ? 0.85 : 1; const k0 = csWant(); G.csK = Math.max(G.csTok === G.token ? G.csK : 0, k0); csApply(G.csK); if (G.csTok === G.token) return; G.csTok = G.token; const tok = G.token; let t = 0;
  /* the glare: haze between us and the sun, gone as soon as something solid stands in front of it */
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: csGlare(), color: 0xff9a50, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); gl.scale.set(900, 900, 1); gl.renderOrder = 5; gl.frustumCulled = false; G.world.add(gl); let vis = 0, see = 0, vt = 0; const d = v3();
  G.updaters.push((dt) => {
    if (G.token !== tok) return true; t += dt; vt -= dt;
    if (t > 0.3) { t = 0; const w = G.csNight ? 1.15 : csWant(); if (w > G.csK) { G.csK = Math.min(w, G.csK + 0.3 * 0.012); csApply(G.csK); } }
    const mw = G.csFire || 0, moon = mw > 0.5; d.set(...(moon ? CS_MOON : G.env.duskSun || [0, 1, 0])).normalize(); vis = Math.min(vis, Math.abs(mw * 2 - 1)); gl.scale.setScalar(moon ? 620 : 900); if (vt <= 0) { vt = 0.12; const c = camera.position; see = d.y > -0.01 && P.pos.y > -20 ? (rayWorld(c, d, 420, true).t >= 419 ? 1 : 0.3) : 0; } vis += (see - vis) * Math.min(1, dt * 5);
    gl.position.copy(camera.position).addScaledVector(d, 700); gl.material.opacity = vis * 0.42 * clamp(G.env.fogD ? 1 : 0, 0, 1); gl.material.color.set(moon ? 0xb8ccf0 : G.env.duskCol || 0xff9a50); gl.visible = vis > 0.01;
  });
}
/* bring the smoke and the rain on, or let them go: 0 the evening as it was, 1 the storm of it */
function csStorm(to, sec) { const tok = G.token, a = G.csFire || 0, id = (G.csStormId = (G.csStormId || 0) + 1); let t = 0, n = 0; if (sec <= 0) { G.csFire = G.smokeDark = to; csApply(G.csK); return; } G.updaters.push((dt) => { if (G.token !== tok || G.csStormId !== id) return true; t += dt; n += dt; if (n < 0.2 && t < sec) return; n = 0; G.csFire = G.smokeDark = lerp(a, to, smooth(Math.min(1, t / sec))); if (!(G.asm && G.asm.in)) csApply(G.csK); return t >= sec; }); }
/* rain: one box of streaks that goes with the eye, moved in the shader; its sound with it. Nothing falls where there is a roof over us */
function csRain() {
  if (G.csRainT === G.token) return; G.csRainT = G.token; const n = SET.quality === 'low' ? 700 : 1500, p = new Float32Array(n * 6), e = new Float32Array(n * 2); fixedDice('csrain', () => { for (let i = 0; i < n; i++) { const x = rnd() * 36, y = rnd() * 22, z = rnd() * 36; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 0.5 + rnd() * 0.5; } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1)); const m = csRainMat(), q = new THREE.LineSegments(g, m); q.frustumCulled = false; q.renderOrder = 6; q.visible = false; G.world.add(q); (G.noAO ||= []).push(q); const tok = G.token; let k = 0, roof = 0, rt = 0; m.uniforms.t.value = 0;
  let snd = null;
  G.updaters.push((dt) => { if (G.token !== tok) { if (snd) snd.stop(); return true; } const w = clamp(((G.csFire || 0) - 0.45) / 0.5, 0, 1); rt -= dt; if (rt <= 0) { rt = 0.25; const c = camera.position; roof = G.asm && G.asm.in || (w > 0 && rayWorld(c, v3(0, 1, 0), 60).t < 59) ? 1 : 0; } k = damp(k, w * (1 - roof), 4, dt); q.visible = k > 0.02; const u = m.uniforms; u.t.value += dt; u.k.value = k; u.c.value.copy(camera.position);
    if (w > 0 && !snd && AU.ctx) snd = makeLoop('fire'); if (snd) { snd.set(w * (roof ? 0.018 : 0.05)); if (w <= 0) { snd.stop(); snd = null; } } });
}
const csRainMat = () => MATS.csRain || (MATS.csRain = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 }, c: { value: v3() } },
  vertexShader: 'attribute float e; uniform float t; uniform vec3 c; varying float a; void main(){ float f = e > 0.0 ? 1.0 : 0.0; vec3 d = vec3(-2.2, -21.0, -3.0); vec3 b = vec3(36.0, 22.0, 36.0); vec3 p = mod(position + d * t - c + b * 0.5, b) - b * 0.5; p += c - d * 0.034 * f; vec4 v = viewMatrix * vec4(p, 1.0); a = (0.35 + 0.65 * f) * smoothstep(0.6, 2.5, -v.z) * (1.0 - smoothstep(9.0, 18.0, -v.z)); gl_Position = projectionMatrix * v; }',
  fragmentShader: 'uniform float k; varying float a; void main(){ gl_FragColor = vec4(vec3(0.55, 0.6, 0.7) * a * k * 0.5, 1.0); }' }));
function csGlare() { return TX.csGlare || (TX.csGlare = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [k, a] of [[0, 0.95], [0.05, 0.6], [0.14, 0.3], [0.35, 0.1], [0.7, 0.025], [1, 0]]) r.addColorStop(k, `rgba(255,255,255,${a})`); g.clearRect(0, 0, w, w); g.fillStyle = r; g.fillRect(0, 0, w, w); })); }
