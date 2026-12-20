/* model pipeline: makes the compressed .glb files the game loads from src/assets/ (see src/engine/04c-assets.js)
     node tools/assets.mjs pack <in.glb|.gltf> <name> [--tris N]   weld, dedup, prune, optional simplify to ~N triangles,
                                                                   quantize + meshopt (EXT_meshopt_compression); textures to KTX2
                                                                   when KTX-Software's toktx is on the PATH (else left as they are)
     node tools/assets.mjs standin                                   src/assets/k2_tp.glb: the code K2 a soldier carries, as a GLB
     node tools/assets.mjs info <file.glb>                           triangles, materials, bytes */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const OUT = path.join(ROOT, 'src', 'assets');
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

function hasToktx() { try { execSync('toktx --version', { stdio: 'ignore' }); return true; } catch (e) { return false; } }
async function compress(doc, o = {}) {
  await doc.transform(dedup(), prune(), weld());
  if (o.tris) { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
    if (t > o.tris) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: o.tris / t, error: 0.002 })); }
  /* textures go to KTX2 in a second pass after this one (KTX-Software's toktx does the encoding; @gltf-transform/cli drives it):
       npx @gltf-transform/cli etc1s <out.glb> <out.glb> --slots "{baseColorTexture,emissiveTexture,occlusionTexture,metallicRoughnessTexture}"
       npx @gltf-transform/cli uastc <out.glb> <out.glb> --slots "normalTexture" --zstd 18 */
  if (doc.getRoot().listTextures().length) console.warn(hasToktx() ? 'textures: run the KTX2 pass (see tools/assets.mjs)' : 'textures: toktx (KTX-Software) not installed: left as they are, not KTX2');
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  return doc;
}
function info(doc, file) {
  let tris = 0; const mats = doc.getRoot().listMaterials().map((m) => m.getName());
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
  console.log(path.basename(file), '| triangles', tris, '| materials', mats.join(', ') || '-', '| textures', doc.getRoot().listTextures().length, '|', fs.statSync(file).size, 'bytes');
}

/* the code model's parts, exactly as buildSoldierMesh builds them (part = soft-edged box, rot = rotation after) */
function standinParts() {
  const P = [], part = (w, h, d, m, x, y, z, r = [0, 0, 0]) => P.push({ w, h, d, m, p: [x, y, z], r });
  part(0.055, 0.085, 0.36, 'gunM', 0, 0, -0.1); part(0.058, 0.07, 0.26, 'gunM2', 0, 0, -0.42);
  part(0.045, 0.15, 0.07, 'gunM', 0, -0.1, -0.2, [0.25, 0, 0]); part(0.04, 0.1, 0.045, 'gunM2', 0, -0.07, -0.0, [-0.3, 0, 0]);
  part(0.045, 0.075, 0.2, 'gunM2', 0, -0.02, 0.19); part(0.05, 0.1, 0.04, 'gunM2', 0, -0.03, 0.29);
  part(0.022, 0.022, 0.16, 'gunM', 0, 0.0, -0.63); part(0.035, 0.04, 0.09, 'gunM', 0, 0.065, -0.12); part(0.018, 0.012, 0.3, 'gunM', 0, 0.048, -0.24);
  return P;
}
async function standin() {
  const by = {};
  for (const q of standinParts()) {
    const mn = Math.min(q.w, q.h, q.d), g0 = mn >= 0.045 ? new RoundedBoxGeometry(q.w, q.h, q.d, 2, mn * 0.34) : new THREE.BoxGeometry(q.w, q.h, q.d);
    const g = g0.index ? g0.toNonIndexed() : g0; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...q.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.r)), new THREE.Vector3(1, 1, 1)));
    (by[q.m] ||= []).push(g);
  }
  const doc = new Document(), buf = doc.createBuffer(), mesh = doc.createMesh('k2_tp'), col = { gunM: [0.1, 0.105, 0.11, 1], gunM2: [0.17, 0.175, 0.165, 1] };
  for (const [mn, gs] of Object.entries(by)) {
    const cat = (k, n) => { const out = new Float32Array(gs.reduce((s, g) => s + g.attributes[k].count * n, 0)); let o = 0; for (const g of gs) { out.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } return out; };
    const acc = (k, n, t) => doc.createAccessor().setType(t).setArray(cat(k, n)).setBuffer(buf);
    const m = doc.createMaterial(mn).setBaseColorFactor(col[mn]).setRoughnessFactor(mn === 'gunM' ? 0.5 : 0.7).setMetallicFactor(mn === 'gunM' ? 0.4 : 0);
    mesh.addPrimitive(doc.createPrimitive().setAttribute('POSITION', acc('position', 3, 'VEC3')).setAttribute('NORMAL', acc('normal', 3, 'VEC3')).setAttribute('TEXCOORD_0', acc('uv', 2, 'VEC2')).setMaterial(m));
  }
  doc.createScene().addChild(doc.createNode('k2_tp').setMesh(mesh));
  await compress(doc); fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, 'k2_tp.glb'); await io.write(f, doc); info(doc, f);
}

const [cmd, a1, a2, ...rest] = process.argv.slice(2);
if (cmd === 'standin') await standin();
else if (cmd === 'pack' && a1 && a2) { const ti = rest.indexOf('--tris'); const doc = await io.read(a1); await compress(doc, { tris: ti >= 0 ? +rest[ti + 1] : 0 }); fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, a2 + '.glb'); await io.write(f, doc); info(doc, f); }
else if (cmd === 'info' && a1) info(await io.read(a1), a1);
else console.log('usage: node tools/assets.mjs pack <in> <name> [--tris N] | standin | info <file>');
