/* close-up of the crowd's real figures in the lying/cowering poses: three cower variants (top row), face-down, face-up, face-down dead (bottom row); the rest of the crowd is cleared */
const spawn = "(window.__p || (window.__p = (function () { var C = JK.crowd, bx = 30, bz = 60;"
  + " C.p.forEach(function (q) { q.gone = true; });"
  + " [0.01, 0.21, 0.41].forEach(function (ph, k) { var i = C.add(bx - 4 + k * 2.2, bz, { mode: 'cower', yaw: 0 }); C.p[i].ph = ph; C.p[i].fixed = true; });"
  + " [1, -1, 1].forEach(function (fd, k) { var i = C.add(bx - 4 + k * 2.6, bz - 3.5, { mode: 'stand', yaw: 0 }); C.p[i].fixed = true; C.p[i].ph = k * 0.33; C.kill(i, null); C.p[i].fd = fd; C.p[i].fyaw = Math.PI / 2; });"
  + " return G.time; })())) && G.time > window.__p + 4";
module.exports = [
  { name: 'pose_side', when: 'G.phaseI === 1 && ' + spawn, cam: '[33.5, 1.3, 60, 26, 0.5, 60]', fov: 45 },
  { name: 'pose_front', when: 'G.phaseI === 1 && window.__p && G.time > window.__p + 5', cam: '[28.2, 2.0, 63.5, 28.2, 0.4, 59]', fov: 55 },
  { name: 'pose_dead', when: 'G.phaseI === 1 && window.__p && G.time > window.__p + 5.5', cam: '[28.6, 2.6, 52.5, 28.6, 0.1, 56.5]', fov: 55 },
];
