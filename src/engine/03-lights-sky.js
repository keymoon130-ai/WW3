/* lights (constant count to avoid shader recompiles) */
const hemi = new THREE.HemisphereLight(0xbfd0e0, 0x404040, 0.6);
const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 });
sun.shadow.bias = -0.0005; sun.shadow.camera.layers.enable(1); /* layer 1 = drawn into shadows only (a cabin shell we sit inside) */
sun.shadow.normalBias = 0.04;
scene.add(hemi, sun, sun.target);
const PLIGHTS = [];
for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffaa55, 0, 30, 2); l.userData = { t: 0, life: 0, peak: 0 }; scene.add(l); PLIGHTS.push(l); }
let plightI = 0;
const lampLight = new THREE.PointLight(0xffb870, 0, 10, 1.6); scene.add(lampLight);
const flashlight = new THREE.SpotLight(0xfff0d8, 0, 38, 0.42, 0.55, 1.4);
flashlight.position.set(0.25, -0.2, 0); flashlight.target.position.set(0, -0.3, -6);
camera.add(flashlight); camera.add(flashlight.target);
function flashLight(pos, color, peak, range, life) {
  let l = PLIGHTS[plightI++ % PLIGHTS.length]; for (let i = 0; i < PLIGHTS.length && l.userData.held; i++) l = PLIGHTS[plightI++ % PLIGHTS.length]; if (l.userData.held) return;
  l.position.copy(pos); l.color.set(color); l.distance = range;
  l.userData.t = 0; l.userData.life = life; l.userData.peak = peak; l.intensity = peak;
}
/* A lamp on something that arrives in the middle of a mission (a cabin, a ship's well deck). The number of lights in the scene must never
   change during play: three keys every program with it, so one lamp more rebuilds every material in view, and all that the loading screen
   made ready is worth nothing. They hang in the world dark from the start (reserveLamps, before the preload), and one is lent out here:
   it follows its host, and goes dark and back into the drawer when the host is gone. */
const LAMPS = { al: 5, m2: 7, m7: 6, m4: 4, m5: 5, m9: 6, m9b: 1, m10a: 9, m10s: 9, m10: 5, m10b: 6, m10c: 9, m11: 5 }; /* how many each mission borrows at once */
function reserveLamps(n) { G.spareLamps = []; for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 5, 2); l.position.y = 900; G.world.add(l); G.spareLamps.push(l); } }
function hostLamp(host, color, I, dist, decay, x, y, z) {
  const L = G.spareLamps || (G.spareLamps = []), w = G.world, at = v3(x, y, z); let l = L.pop(); while (l && l.parent !== w) l = L.pop(); if (!l) { l = new THREE.PointLight(); w.add(l); if (G.mode === 'play' && !G.loading) console.warn('lamp not reserved', G.mission && G.mission.id); }
  l.color.set(color); l.distance = dist; l.decay = decay; l.intensity = 0; l.userData.I = I; /* set this to dim it */ l.userData.at = at; /* and this to move it (the host's own coordinates) */ let seen = false, t = 0;
  G.updaters.push((dt) => { if (G.world !== w) return true; let o = host, vis = true; while (o.parent) { if (!o.visible) vis = false; o = o.parent; }
    if (o !== scene) { t += dt; l.intensity = 0; if (seen || t > 20) { L.push(l); return true; } return; } seen = true; l.intensity = vis ? l.userData.I : 0; host.localToWorld(l.position.copy(at)); });
  return l;
}
/* a long-burning light (an illumination flare) takes one pool light for itself; at most two at a time so explosions still have four */
function holdLight() { if (PLIGHTS.filter((l) => l.userData.held).length >= 2) return null; const l = PLIGHTS.find((x) => !x.userData.held && x.userData.life <= 0) || PLIGHTS.find((x) => !x.userData.held); if (!l) return null; l.userData.held = true; l.userData.life = 0; return l; }
function releaseLight(l) { if (!l) return; l.intensity = 0; l.decay = 2; l.userData.held = false; }
function updateLights(dt) {
  for (const l of PLIGHTS) { const u = l.userData; if (u.held || u.life <= 0) continue; u.t += dt; const k = 1 - u.t / u.life; l.intensity = k > 0 ? u.peak * k * k : 0; if (k <= 0) u.life = 0; }
}

/* sky */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x101820) }, mid: { value: new THREE.Color(0x303840) }, bot: { value: new THREE.Color(0x404850) }, glowDir: { value: v3(0, 0.1, -1).normalize() }, glowCol: { value: new THREE.Color(0x000000) }, dusk: { value: 0 }, sunP: { value: v3(0, 0, 1) }, sunC: { value: new THREE.Color(0xffa060) } }, /* dusk 1: a disc for the sun and cloud lit from under (수도); every other sky pays one comparison */
  vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top,mid,bot,glowDir,glowCol,sunP,sunC; uniform float dusk; varying vec3 vP;
    float sh(vec2 p){ p=fract(p*vec2(0.1031,0.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y*3.7); }
    float sn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 V=normalize(vP); float h=V.y; vec3 c = h>0.0 ? mix(mid,top,smoothstep(0.0,0.55,h)) : mix(mid,bot,smoothstep(0.0,-0.2,h));
      float g=max(dot(V,glowDir),0.0); c+=glowCol*pow(g,6.0)*1.2 + glowCol*pow(g,40.0);
      if(dusk>0.5){
        float s=max(dot(V,sunP),0.0), az=pow(max(dot(normalize(V.xz+1e-5),normalize(sunP.xz)),0.0),3.0);
        c+=sunC*(pow(s,7.0)*0.085+pow(s,70.0)*0.24)*smoothstep(-0.14,0.03,sunP.y+0.10);
        c+=sunC*az*exp(-abs(h)*11.0)*0.17;
        if(h>0.006){ vec2 q=V.xz/(h+0.09); vec2 w=vec2(q.x*0.55+q.y*0.12,q.y*1.1); float n=sn(w*1.5)*0.5+sn(w*3.7+7.0)*0.27+sn(w*8.9+3.0)*0.15+sn(w*19.0)*0.08;
          float dy=smoothstep(0.10,0.42,sunP.y), cl=smoothstep(0.47+0.05*dy,0.74+0.06*dy,n)*smoothstep(0.006,0.10,h)*(1.0-0.45*smoothstep(0.45,0.95,h)), th=smoothstep(0.52,0.82,n);
          vec3 lit=sunC*(0.10+0.62*pow(s,3.0))+mid*(0.42+0.75*dy), dk=mix(top,mid,0.35+0.35*dy)*(0.62+0.42*dy); c=mix(c,mix(lit,dk,th*0.75),cl*0.80); }
        float d=acos(min(s,1.0)); vec2 e=vec2(V.x*sunP.z-V.z*sunP.x,V.y-sunP.y); float r=0.5+0.5*sin(atan(e.y,e.x)*9.0+1.3)*sin(atan(e.y,e.x)*5.0); c+=sunC*r*exp(-d*6.0)*0.10;
        float up=smoothstep(-0.012,0.004,h); c+=mix(sunC,vec3(1.0,0.86,0.62),0.45)*(1.0-smoothstep(0.0185,0.0215,d))*3.2*up;
      }
      gl_FragColor=vec4(c,1.); }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), skyMat);
sky.renderOrder = -10;
scene.add(sky);
const starGeo = new THREE.BufferGeometry();
{ const a = []; for (let i = 0; i < 1500; i++) { const t = rand(0, TAU), p = Math.acos(rand(0.05, 1)); a.push(Math.cos(t) * Math.sin(p) * 1600, Math.cos(p) * 1600, Math.sin(t) * Math.sin(p) * 1600); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
scene.add(stars);
