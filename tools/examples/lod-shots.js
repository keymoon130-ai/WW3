/* 4단계: telephoto from where the camera stands at a far, moving soldier drawn as an instance (legs mid-stride), and the same kind of
   man at mid range on his own model; the long lens keeps the camera far, so the LOD it shows is the one in play */
const far = `(() => { if (G.cut || G.time < 30) return false; const c = camera.position; const a = G.actors.filter((a) => a._inst && a.alive && Math.hypot(a.mvx || 0, a.mvz || 0) > 1.5).sort((x, y) => x.pos.distanceTo(c) - y.pos.distanceTo(c))[0]; if (!a) return false; window.__la = a; return true; })()`;
module.exports = [
  { name: 'lod_far_a', when: far, cam: '(() => { const c = camera.position, a = window.__la.pos; return [c.x, c.y + 0.4, c.z, a.x, a.y + 0.9, a.z]; })()', fov: 4 },
  { name: 'lod_far_b', when: far, cam: '(() => { const c = camera.position, a = window.__la.pos; return [c.x, c.y + 0.4, c.z, a.x, a.y + 0.9, a.z]; })()', fov: 7 },
];
