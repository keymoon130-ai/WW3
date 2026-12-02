/* close-ups of the named faces: the camera a metre in front of each face, looking at it */
const face = (n) => `(() => { const a = G.actors.find((x) => x.alive && x.name && x.name.startsWith('${n}')); a.m.lod = 1; soldierLod(a.m, 0); a.lodT = 99; const h = a.m.head.getWorldPosition(v3()); h.y += 0.1; const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); return [h.x + fx * 0.85 + fz * 0.25, h.y + 0.05, h.z + fz * 0.85 - fx * 0.25, h.x, h.y, h.z]; })()`;
const ready = `G.time > 4 && G.actors.some((x) => x.alive && x.name && x.name.startsWith('한지운'))`;
module.exports = [
  { name: 'f_park', when: ready, cam: face('박도현'), fov: 40 },
  { name: 'f_han', when: ready, cam: face('한지운'), fov: 40 },
  { name: 'f_yoon', when: ready, cam: face('윤하린'), fov: 40 },
  { name: 'f_lee', when: ready, cam: face('리선우'), fov: 40 },
];
