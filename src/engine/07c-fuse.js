/* ---------------- fewer draws for what never moves (a mission turns it on with fuse: true) ----------------
   mergeStatic leaves one mesh for each material, and a long map has hundreds of materials that differ only in a number. Here the plain ones of one
   kind (same side, shadow, blending) become one mesh whose colour, roughness, metal and glow ride on the vertices, and self-lit signs whose pictures
   are the same size become one mesh over a stack of those pictures (a texture array: each keeps its own mip levels, nothing bleeds as in an atlas).
   The sums in the shader are the same, so the picture is the same. Runs after applyRealism (that sets the materials' last values), and only on the
   meshes mergeStatic itself made: nobody else holds them. A material whose numbers a mission changes later must be marked userData.live */
const FZ_MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'bumpMap', 'envMap', 'lightMap', 'displacementMap'];
function fuseKey(o) {
  const m = o.material; if (!o.userData.fz || Array.isArray(m) || m.type !== 'MeshStandardMaterial' || m.transparent || m.alphaTest || m.polygonOffset || m.vertexColors || m.userData.live || !m.visible || (G.noAO || []).includes(o)) return null;
  if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return null; const L = FZ_MAPS.filter((k) => m[k]); let pic = '';
  if (L.length) { const t = m.map; if (!t || L.length > 2 || (L.length === 2 && m.emissiveMap !== t) || !t.isCanvasTexture || !t.image || t.image.width * t.image.height > 512 * 128 || t.wrapS !== THREE.RepeatWrapping || t.wrapT !== t.wrapS) return null; pic = [t.image.width, t.image.height, t.anisotropy, t.colorSpace, t.minFilter, t.magFilter, L.length].join('x'); }
  return [m.side, m.flatShading, m.depthWrite, m.depthTest, m.fog, m.toneMapped, m.envMapIntensity, m.dithering, o.castShadow, o.receiveShadow, m.shadowSide, o.renderOrder, pic].join('|');
}
function fuseStatic() {
  let first = Infinity; for (const o of G.world.children) if (o.userData.fz && Object.prototype.hasOwnProperty.call(o.material, 'onBeforeCompile') && o.material.id < first) first = o.material.id;
  for (const o of G.world.children) if (o.userData.fz && o.material.map && !o.material.normalMap && !o.material.transparent && !Object.prototype.hasOwnProperty.call(o.material, 'onBeforeCompile')) o.renderOrder = 1; /* a sign whose picture is one of its size */
  const by = new Map(); for (const o of G.world.children) { if (!o.isMesh) continue; let k = fuseKey(o); if (k) { if (o.material.id < first) k += '|early'; if (!by.has(k)) by.set(k, []); by.get(k).push(o); } }
  for (const L of by.values()) { if (L.length < 2) continue; L.sort((a, b) => a.material.id - b.material.id); /* the order they were drawn in: of two faces in one plane the later one shows */ const m0 = L[0].material, early = m0.id < first, t0 = m0.map; let n = 0; for (const o of L) n += o.geometry.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), rm = new Float32Array(n * 2), em = new Float32Array(n * 3), uv = t0 ? new Float32Array(n * 3) : null, pics = []; let i = 0;
    for (const o of L) { const m = o.material, g = o.geometry.attributes, c = g.position.count, e = m.emissive, q = m.emissiveIntensity; pos.set(g.position.array, i * 3); nor.set(g.normal.array, i * 3); let lay = 0, M = null;
      if (t0) { lay = pics.indexOf(m.map); if (lay < 0) lay = pics.push(m.map) - 1; m.map.updateMatrix(); M = m.map.matrix.elements; }
      for (let j = 0; j < c; j++, i++) { col[i * 3] = m.color.r; col[i * 3 + 1] = m.color.g; col[i * 3 + 2] = m.color.b; rm[i * 2] = m.roughness; rm[i * 2 + 1] = m.metalness; em[i * 3] = e.r * q; em[i * 3 + 1] = e.g * q; em[i * 3 + 2] = e.b * q;
        if (t0) { const u = g.uv.array[j * 2], v = g.uv.array[j * 2 + 1]; uv[i * 3] = M[0] * u + M[3] * v + M[6]; uv[i * 3 + 1] = 1 - (M[1] * u + M[4] * v + M[7]); uv[i * 3 + 2] = lay; } } }
    const geo = new THREE.BufferGeometry(), A = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s)); A('position', pos, 3); A('normal', nor, 3); A('color', col, 3); A('fRM', rm, 2); A('fEm', em, 3); if (t0) A('fUv', uv, 3); geo.computeBoundingSphere();
    const mt = new THREE.MeshStandardMaterial({ vertexColors: true, side: m0.side, flatShading: m0.flatShading, depthWrite: m0.depthWrite, depthTest: m0.depthTest, fog: m0.fog, toneMapped: m0.toneMapped, envMapIntensity: m0.envMapIntensity, dithering: m0.dithering }); mt.shadowSide = m0.shadowSide;
    if (t0) mt.fuseTex = fuseStack(pics); const glow = t0 && !!m0.emissiveMap, U = { value: mt.fuseTex };
    shaderPatch(mt, (s) => { if (t0) s.uniforms.fzT = U;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 fRM; attribute vec3 fEm; varying vec2 vfRM; varying vec3 vfEm;${t0 ? ' attribute vec3 fUv; varying vec3 vfUv;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvfRM = fRM; vfEm = fEm;${t0 ? ' vfUv = fUv;' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vfRM; varying vec3 vfEm;${t0 ? ' uniform highp sampler2DArray fzT; varying vec3 vfUv;' : ''}`).replace('#include <map_fragment>', t0 ? 'vec4 fzC = texture(fzT, vec3(vfUv.xy, floor(vfUv.z + 0.5))); diffuseColor *= fzC;' : '')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vfRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vfRM.y;').replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = vfEm${glow ? ' * fzC.rgb' : ''};`); }, 'fuse' + (t0 ? glow ? 2 : 1 : 0));
    const me = new THREE.Mesh(geo, mt); me.castShadow = L[0].castShadow; me.receiveShadow = L[0].receiveShadow; me.renderOrder = t0 ? 1 : early ? -1 : 0; /* a face in one plane with another shows only if it is drawn later: what was made before the first facade, the facades, the plain walls, the signs */ me.userData.fused = L.length; G.world.add(me); for (const o of L) { G.world.remove(o); o.geometry.dispose(); } }
}
/* pictures of one size, one on another; the rows run from the top (the mesh's v is turned to match) */
function fuseStack(L) {
  const { width: w, height: h } = L[0].image, D = new Uint8Array(w * h * 4 * L.length); L.forEach((t, i) => D.set(t.image.getContext('2d').getImageData(0, 0, w, h).data, i * w * h * 4)); const a = new THREE.DataArrayTexture(D, w, h, L.length), t = L[0];
  a.colorSpace = t.colorSpace; a.wrapS = a.wrapT = THREE.RepeatWrapping; a.minFilter = t.minFilter; a.magFilter = t.magFilter; a.anisotropy = t.anisotropy; a.generateMipmaps = true; a.onUpdate = () => { a.image.data = null; a.onUpdate = null; }; a.needsUpdate = true; return a; /* sent once, behind the loading screen */
}
