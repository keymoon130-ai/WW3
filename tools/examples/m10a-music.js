/* the music should start when the first of our helicopters comes into sight over the tunnel */
module.exports = [
  { name: 'm_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3)`, cam: null },
  { name: 'm_wave', when: `G.tunStep === 'wave' && (window.__w0 = window.__w0 || G.time, false) || (MUSIC.playing === GI.bgm && (console.log('PROBE music at +' + (G.time - window.__w0).toFixed(1), 'nearest heli z', Math.min(...G.vehicles.filter((v) => v.air && v.team === 'ally').map((v) => v.pos.z)).toFixed(0), 'player z', P.pos.z.toFixed(0)), true))`, cam: null },
];
