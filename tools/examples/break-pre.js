window.__brk = () => { const mk = new Map(Object.entries(MATS).map(([k, v]) => [v, k])); const by = new Map(), roots = new Map(); let n = 0;
  scene.traverse((o) => { if (!(o.isMesh || o.isInstancedMesh || o.isSprite || o.isPoints) || !o.visible) return; let v = true, p = o; while (p) { if (!p.visible) { v = false; break; } p = p.parent; } if (!v) return; n++;
    const m = Array.isArray(o.material) ? o.material[0] : o.material, key = (o.isSprite ? 'SPRITE ' : o.isInstancedMesh ? 'INST ' : '') + (m && (mk.get(m) || m.name || m.type + '#' + (m.color ? m.color.getHexString() : ''))); by.set(key, (by.get(key) || 0) + 1);
    let r = o; while (r.parent && r.parent !== G.world && r.parent !== G.staticRoot && r.parent !== scene) r = r.parent; const rk = (r.parent === G.staticRoot ? 'static:' : r.parent === G.world ? 'world:' : 'scene:') + (r.name || r.type) + (r.userData && r.userData.k ? r.userData.k : ''); roots.set(rk, (roots.get(rk) || 0) + 1); });
  console.log('PROBE total', n, 'staticKids', G.staticRoot.children.length, 'worldKids', G.world.children.length);
  console.log('PROBE mats ' + [...by].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => k + '=' + v).join(' | '));
  console.log('PROBE roots ' + [...roots].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + '=' + v).join(' | ')); };
