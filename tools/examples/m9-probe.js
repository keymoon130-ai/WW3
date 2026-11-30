module.exports = [
  { name: 'f4_probe', when: `G.phaseI === 1 && P.pos.z < -400 && (() => { const rc = new THREE.Raycaster(new THREE.Vector3(-30, 30, -442), new THREE.Vector3(0, -1, 0)); const hs = rc.intersectObjects([G.world, G.staticRoot], true).slice(0, 4); console.log('PROBE ' + hs.map((h) => h.object.geometry.type + JSON.stringify(h.object.geometry.parameters||{}).slice(0,80) + ' col=' + (h.object.material.color&&h.object.material.color.getHexString()) + ' pos=' + h.object.position.toArray().map(v=>v.toFixed(0)) + ':' + (h.object.material && (h.object.material.userData.mapName || (h.object.material.map ? 'map' : '-'))) + ':' + h.point.y.toFixed(2) + ':' + (h.object.material.onBeforeCompile + '').slice(0, 30)).join(' | ')); return true; })()`, cam: null },
];


