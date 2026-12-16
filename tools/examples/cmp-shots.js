/* before/after at the same spot: SEED=7 NOBOT=1 QUALITY=high FILE=... MI=… PH=… T=… PRE="$(cat tools/examples/skipvid-pre.js)" SHOTS=tools/examples/cmp-shots.js node tools/shots.cjs
   the private's own view T seconds into the phase (after any intro film), then a look along the road from a little higher */
const T = +(process.env.T || 12);
module.exports = [
  { name: 'cmp_view', when: `!G.inVideo && G.time > ${T}`, cam: null },
  { name: 'cmp_road', when: `!G.inVideo && G.time > ${T + 0.5}`, cam: `(() => { const d = new THREE.Vector3(); camera.getWorldDirection(d); d.y = 0; d.normalize(); const c = camera.position; return [c.x, c.y + 1.2, c.z, c.x + d.x * 60, c.y - 6, c.z + d.z * 60]; })()`, fov: 60 },
];
