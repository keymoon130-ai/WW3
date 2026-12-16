/* 5단계 보완: consecutive frames while the camera pans across the far ridge line (squeezed depth) — m5 on foot, m7 from the helicopter.
   Compare frame to frame: a far shape that flickers between frames is z-fighting */
const base = process.env.ZF === 'heli' ? `(P.ride && camera.position.y - G.groundAt(camera.position.x, camera.position.z) > 20)` : `(G.time > 6 && !G.cut)`;
const cam = `(() => { window.__z0 = window.__z0 || G.time; const k = (G.time - window.__z0) * 0.06; if (!window.__zd) { const d = new THREE.Vector3(); camera.getWorldDirection(d); window.__zy = Math.atan2(-d.x, -d.z); window.__zp = camera.position.clone(); } window.__zd = 1;
  const y = window.__zy, c = ${process.env.ZF === 'heli' ? 'P.ride.obj.getWorldPosition(new THREE.Vector3()).addScaledVector(new THREE.Vector3(-Math.sin(y), 0, -Math.cos(y)), 9)' : 'camera.position'}; return [c.x, c.y, c.z, c.x - Math.sin(y + k) * 100, c.y - 6, c.z - Math.cos(y + k) * 100]; })()`;
module.exports = [0, 1, 2, 3, 4, 5].map((i) => ({ name: 'zf' + i, when: `${base} && (window.__z0 = window.__z0 || G.time, G.time > window.__z0 + ${i * 0.12})`, cam, fov: 40 }));
