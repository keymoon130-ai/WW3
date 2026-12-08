/* 남쪽으로 rework beats: run once per phase, e.g. MI=7 PH=1 SHOTS=tools/examples/m7-beats.js node tools/shots.cjs */
const at = (k, cond, dt) => `(${cond}) && (window.${k} || (window.${k} = G.time)) && G.time > window.${k} + ${dt}`;
const ALL = [
  { name: 'm7_rpg_hull', when: at('__a', "G.phaseI === 1 && G.m7hit && P.prone", 3.5), cam: null },
  { name: 'm7_rpg_ramp', when: at('__b', "G.phaseI === 1 && HANDS.mode === 'push'", 1.6), cam: null },
  { name: 'm7_heli_bank', when: at('__c', "G.phaseI === 3 && G.m7heli && P.ride", 14), cam: null },
  { name: 'm7_heli_ext', when: at('__d', "G.phaseI === 3 && G.m7heli && P.ride", 22), cam: "(() => { const r = G.m7heli.root.position; return [r.x + 30, r.y + 8, r.z + 26, r.x, r.y, r.z]; })()", fov: 55 },
  { name: 'm7_roof_atgm', when: at('__e', "G.phaseI === 4", 14), cam: null },
  { name: 'm7_rappel', when: at('__f', "G.phaseI === 5 && HANDS.mode === 'rope'", 4), cam: null },
  { name: 'm7_k808s', when: at('__g', "G.phaseI === 6 && M7.k3 && M7.k3[0].stopped", 1), cam: null },
  { name: 'm7_ch47', when: at('__h', "G.phaseI === 7 && G.m7ch", 26), cam: "(() => { const r = G.m7ch.root.position; return [r.x - 26, 6, r.z - 34, r.x, r.y + 2, r.z]; })()", fov: 55 },
];
ALL.push(
  { name: 'm7_rpg_crawl', when: at('__i', "G.phaseI === 1 && HANDS.mode === 'crawl'", 0.9), cam: null },
  { name: 'm7_k808s_ext', when: at('__j', "G.phaseI === 6 && M7.k3 && M7.k3[0].pi >= 5", 0.5), cam: "(() => { const r = M7.k3[1].pos; return [-60, 7, -1628, r.x, 1.5, r.z]; })()", fov: 55 },
  { name: 'm7_ch47_land', when: at('__k', "G.phaseI === 7 && G.m7ch && G.m7ch.root.position.y < 4", 4), cam: "(() => { const r = G.m7ch.root.position; return [r.x - 22, 5, r.z - 30, r.x, r.y + 2, r.z]; })()", fov: 55 });
module.exports = process.env.ONLY ? ALL.filter((s) => process.env.ONLY.split(',').includes(s.name)) : ALL;
