/* admin T in 인천: the patrol boats off our left as we come onto the bridge, then the blast */
module.exports = [
  { name: 'y_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 2 && G.time > 3)`, cam: null },
  { name: 'y_boats', when: `G.ygPkgRun`, cam: `[P.pos.x, camera.position.y, P.pos.z, -400, 2, P.pos.z - 200]`, fov: 55 },
  { name: 'y_blast', when: `G.yjDownT > 0 && G.time > G.yjDownT + 1.2`, cam: `[P.pos.x, camera.position.y, P.pos.z, -1350, 60, -2800]`, fov: 50 },
];
