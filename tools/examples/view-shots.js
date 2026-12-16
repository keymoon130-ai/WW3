/* 5단계: aboard the 남쪽으로 helicopter — the door view (the air view: long sight) and a camera off the side looking down at the
   helicopter and its shadow on the ground (shadow box over the ground ahead) */
const up = `(P.ride && camera.position.y - G.groundAt(camera.position.x, camera.position.z) > 20 && (window.__a = window.__a || G.time) && G.time > window.__a + 20)`;
const inAir = `(() => { if (!${up}) return false; window.__camOut = true; return true; })()`;
const side = '(() => { const o = P.ride.obj, p = new THREE.Vector3(); o.getWorldPosition(p); return [p.x + 38, p.y + 14, p.z + 30, p.x, p.y - 12, p.z]; })()';
module.exports = [
  { name: 'view_door', when: up, cam: null },
  { name: 'view_heli_shadow', when: inAir, cam: side, fov: 50 },
];
