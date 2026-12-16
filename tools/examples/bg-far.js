/* 5단계 보완: the background crowd seen from the private where the map origin is far away (InstancedMesh origin at 0,0,0) */
module.exports = [{ name: 'bg_far_origin', when: `window.__bgG && G.time > 8 && !G.cut && (console.log('PROBE ORIGIN ' + Math.round(P.pos.length()) + ' m, far ' + Math.round(camera.far) + ', men alive ' + BG.troops.filter((q) => q.alive).length), true)`, cam: null }];
