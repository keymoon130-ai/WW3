/* ---------------- renderer ---------------- */
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: SET.quality === 'high', powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;
renderer.debug.checkShaderErrors = !!window.__shaderCheck; /* asking the driver for its log stops the game until the program is done (0.1 s each time something new shows); the test tools turn it on */
renderer.shadowMap.enabled = SET.quality !== 'low';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const QK = { k: 1 }; /* the automatic setting's share of the full resolution (11b-auto-quality.js) */
function applyQuality() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, SET.quality === 'low' ? 1 : SET.quality === 'ultra' ? 1.0 : 1.5) * QK.k);
  renderer.shadowMap.enabled = SET.quality !== 'low';
}
applyQuality();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(SET.fov, innerWidth / innerHeight, 0.05, 3000);
camera.rotation.order = 'YXZ';
scene.add(camera);
const vmScene = new THREE.Scene();
const vmCam = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.01, 20);
const vmHemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1.4);
const vmDir = new THREE.DirectionalLight(0xffffff, 1.6);
vmDir.position.set(1.5, 2, 1);
const vmFlash = new THREE.PointLight(0xffb060, 0, 3, 2);
vmFlash.position.set(0.1, -0.05, -0.9);
vmScene.add(vmHemi, vmDir, vmFlash);

/* ---------------- post-processing ('ultra' quality): ambient occlusion, bloom, filmic grade, vignette, grain, FXAA ---------------- */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uVig: { value: 0.38 }, uGrain: { value: 0.035 }, uSat: { value: 0.96 }, uCon: { value: 1.12 }, uTint: { value: new THREE.Vector3(1.0, 0.99, 0.96) }, uLift: { value: new THREE.Vector3(0.0, 0.004, 0.01) }, uCA: { value: 0.0016 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uSat, uCon, uCA; uniform vec2 uRes; uniform vec3 uTint, uLift; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d, d);
      vec3 c; c.r = texture2D(tDiffuse, vUv - d * uCA * r2 * 8.0).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv + d * uCA * r2 * 8.0).b;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, uSat);                          // a little less saturated: dust and smoke
      c = (c - 0.5) * uCon + 0.5;                         // a touch more contrast
      c = c * uTint + uLift * (1.0 - l);                  // warm highlights, cool lifted shadows
      c *= 1.0 - uVig * smoothstep(0.12, 0.62, r2 * 1.6);  // vignette
      c += (h(vUv * uRes + fract(uTime * 13.0) * 91.7) - 0.5) * uGrain; // film grain
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};
const POST = { comp: null, on: false };
function postOn() { return SET.quality === 'ultra'; }
function buildPost() {
  const w = innerWidth, h = innerHeight, pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 0 });
  const comp = new EffectComposer(renderer, rt);
  const rp = new RenderPass(scene, camera); comp.addPass(rp);
  const ao = new GTAOPass(scene, camera, Math.ceil(w / 2), Math.ceil(h / 2)); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 1.0;
  { const ss = ao.setSize.bind(ao); ao.setSize = (sw, sh) => ss(Math.ceil(sw / 2), Math.ceil(sh / 2)); } // the occlusion is worked out at half resolution: it is soft anyway, and it costs a whole second pass of the scene
  ao.updateGtaoMaterial({ radius: 2.5, distanceExponent: 2, thickness: 3, scale: 1.6, samples: 10, distanceFallOff: 1, screenSpaceRadius: false });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 6 });
  comp.addPass(ao);
  /* it fades out with distance: flat ground some 65 m off turned darker all at once, a line straight across the open fields */
  { const f = ao.gtaoMaterial.fragmentShader, k = 'gl_FragColor = FRAGMENT_OUTPUT'; if (f.includes(k)) { ao.gtaoMaterial.fragmentShader = f.replace(k, 'ao = mix(ao, 1.0, smoothstep(22.0, 62.0, -viewPos.z)); ' + k); ao.gtaoMaterial.needsUpdate = true; } else console.warn('AO fade: shader changed'); }
  /* what is painted on both sides (cabin linings, sheet metal) counts from both sides here too: with only its front drawn, the wall we sit against
     was missing from this pass and the landscape behind it was shaded onto it. Glass, smoke and cut-out leaves stay as they were */
  const two = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending }), draw0 = renderer.renderBufferDirect;
  const twoSided = function (cam, sc, geo, m, o, group) { if (m === ao.normalMaterial) { const q = Array.isArray(o.material) ? o.material[group ? group.materialIndex : 0] : o.material; if (o.isSprite || (q && q.transparent && (q.blending === THREE.AdditiveBlending || !q.depthWrite))) return; /* light, glow, smoke and stains are no surface, wherever they hang: shaded as one they came out solid black */ if (q && q.side === THREE.DoubleSide && !q.transparent && !q.alphaTest) m = two; } return draw0.call(renderer, cam, sc, geo, m, o, group); };
  // the AO pass sees a short camera (0.2 .. 380 m): good depth precision up close, and nothing far away gets darkened
  { const r0 = ao.render.bind(ao); ao.render = (...args) => { const hid = (G.noAO || []).filter((o) => o.visible); for (const root of [scene, G.world]) if (root) for (const o of root.children) if ((o.isSprite || o.isPoints) && o.visible) hid.push(o); /* sprites and particles have no normals: drawn into the AO pass they come out NaN and get painted as black squares */ const cp = camera.position; for (const a of G.actors || []) if (a.m && a.m.root.visible && a.pos.distanceToSquared(cp) > 1600) hid.push(a.m.root); for (const v of G.vehicles || []) if (v.m && v.m.root.visible && v.pos.distanceToSquared(cp) > 8100) hid.push(v.m.root); /* the AO only darkens what is close (and it re-draws everything it sees): men past 40 m and vehicles past 90 m stay out of it */ for (const o of hid) o.visible = false; const n = camera.near, f = camera.far; camera.near = 0.2; camera.far = 380; camera.updateProjectionMatrix();
      try { ao.gtaoMaterial.uniforms.cameraNear.value = 0.2; ao.gtaoMaterial.uniforms.cameraFar.value = 380; ao.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(camera.projectionMatrix); ao.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse); renderer.renderBufferDirect = twoSided; r0(...args); }
      finally { renderer.renderBufferDirect = draw0; camera.near = n; camera.far = f; camera.updateProjectionMatrix(); for (const o of hid) o.visible = true; } }; }
  // half-float overflow (stacked additive flashes right at the lens) and NaNs would be smeared over the whole screen by the bloom: clamp them here
  const clean = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: GradeShader.vertexShader,
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); bool bad = !(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b); gl_FragColor = bad ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(clamp(c.rgb, 0.0, 48.0), 1.0); }' });
  comp.addPass(clean);
  const vp = new RenderPass(vmScene, vmCam); vp.clear = false; vp.clearDepth = true; comp.addPass(vp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.4, 1.25); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const fx = new ShaderPass(FXAAShader); fx.material.uniforms.resolution.value.set(1 / (w * pr), 1 / (h * pr)); comp.addPass(fx);
  const gr = new ShaderPass(GradeShader); gr.uniforms.uRes.value.set(w, h); comp.addPass(gr);
  Object.assign(POST, { comp, rp, ao, vp, bloom, fx, gr, on: true });
}
/* ---------------- the picture gone soft: a blow, ringing ears, rounds close by, coming round ----------------
   This used to be a CSS filter on the canvas (and two backdrop-filters over it). The browser then has to build another way of putting the
   page together the moment it goes on and take it down when it goes off: a 25-40 ms frame each time. Here the finished picture is copied,
   made small, blurred there and laid back, with everything ready since the first frame; when nothing is soft it costs nothing.
   scrFx(px, colour, brightness, seconds) eases to a state; SCR.hud is a blur in px asked for each frame by the HUD. */
const SCR = { a: [0, 1, 1], b: [0, 1, 1], t0: 0, d: 0, hud: 0, on: null };
function scrNow() { const k = SCR.d ? clamp((performance.now() - SCR.t0) / SCR.d, 0, 1) : 1, s = k * k * (3 - 2 * k); return SCR.b.map((v, i) => SCR.a[i] + (v - SCR.a[i]) * s); }
function scrFx(blur = 0, sat = 1, bri = 1, dur = 0) { SCR.a = scrNow(); SCR.b = [blur || 0, sat, bri]; SCR.t0 = performance.now(); SCR.d = dur * 1000; }
function scrBuild() {
  const q = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); m.frustumCulled = false; sc.add(m);
  const V = () => ({ value: new THREE.Vector2() });
  SCR.on = { cam, sc, m, w: 0, h: 0, rt: [],
    down: q('uniform sampler2D t; uniform vec2 e; varying vec2 vUv; void main(){ gl_FragColor = 0.25 * (texture2D(t, vUv + e * vec2(-1.0, -1.0)) + texture2D(t, vUv + e * vec2(1.0, -1.0)) + texture2D(t, vUv + e * vec2(-1.0, 1.0)) + texture2D(t, vUv + e)); }', { t: { value: null }, e: V() }),
    gauss: q('uniform sampler2D t; uniform vec2 d; uniform float s; varying vec2 vUv; void main(){ vec3 c = vec3(0.0); float w = 0.0, st = max(1.0, s * 0.43); for (int i = -6; i <= 6; i++) { float x = float(i) * st, k = exp(-0.5 * x * x / (s * s)); c += texture2D(t, vUv + d * x).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.0); }', { t: { value: null }, d: V(), s: { value: 1 } }),
    lay: q('uniform sampler2D a, b; uniform float k, sat, bri; varying vec2 vUv; void main(){ vec3 c = mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, k); c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, sat) * bri; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }', { a: { value: null }, b: { value: null }, k: { value: 0 }, sat: { value: 1 }, bri: { value: 1 } }) };
}
function scrSize(w, h) {
  const T = SCR.on; T.w = w; T.h = h; if (T.shot) T.shot.dispose(); for (const r of T.rt) r.dispose();
  T.shot = new THREE.FramebufferTexture(w, h); T.shot.minFilter = T.shot.magFilter = THREE.LinearFilter; T.shot.generateMipmaps = false;
  T.rt = [2, 2, 4, 4].map((k) => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { depthBuffer: false, generateMipmaps: false }));
}
const _scrO = new THREE.Vector2();
function scrPass(blur, sat, bri) {
  const T = SCR.on, w = canvas.width, h = canvas.height; if (T.w !== w || T.h !== h) scrSize(w, h);
  renderer.copyFramebufferToTexture(_scrO, T.shot);
  const px = blur * w / innerWidth, lv = px <= 4 ? 0 : 2, k = lv ? 4 : 2, A = T.rt[lv], B = T.rt[lv + 1], draw = (mt, to) => { T.m.material = mt; renderer.setRenderTarget(to); renderer.render(T.sc, T.cam); };
  if (px > 0.05) {
    T.down.uniforms.t.value = T.shot; T.down.uniforms.e.value.set(k / 4 / w, k / 4 / h); draw(T.down, A);
    const G1 = T.gauss.uniforms; G1.s.value = Math.max(0.35, px / k); G1.t.value = A.texture; G1.d.value.set(1 / A.width, 0); draw(T.gauss, B); G1.t.value = B.texture; G1.d.value.set(0, 1 / A.height); draw(T.gauss, A); }
  const L = T.lay.uniforms; L.a.value = T.shot; L.b.value = A.texture; L.k.value = clamp(px / 1.2, 0, 1); L.sat.value = sat; L.bri.value = bri; draw(T.lay, null);
}
function renderFrame(withVM) {
  renderScene(withVM);
  if (!SCR.on) { scrBuild(); scrPass(2, 1, 1); scrPass(8, 1, 1); return; } /* the very first frame, behind the loading screen: its programs and textures are ready from here on */
  if (SCR.on.w !== canvas.width || SCR.on.h !== canvas.height) scrSize(canvas.width, canvas.height);
  const [b, s, l] = scrNow(), px = Math.max(b, SCR.hud); if (px > 0.05 || s < 0.99 || Math.abs(l - 1) > 0.01) scrPass(px, s, l);
}
function renderScene(withVM) {
  bgPack();
  if (postOn()) {
    if (!POST.comp) buildPost();
    POST.vp.enabled = !!withVM; POST.gr.uniforms.uTime.value = performance.now() / 1000;
    POST.ao.enabled = !(G && G.cut && G.cut.noAO);
    POST.comp.render();
    return;
  }
  renderer.clear(); renderer.render(scene, camera);
  if (withVM) { renderer.clearDepth(); renderer.render(vmScene, vmCam); }
}
function resizePost() {
  if (!POST.comp) return; const w = innerWidth, h = innerHeight, pr = renderer.getPixelRatio();
  POST.comp.setPixelRatio(pr); POST.comp.setSize(w, h); POST.fx.material.uniforms.resolution.value.set(1 / (w * pr), 1 / (h * pr)); POST.gr.uniforms.uRes.value.set(w, h);
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = vmCam.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix(); vmCam.updateProjectionMatrix();
  updateParticleScale(); resizePost();
}
