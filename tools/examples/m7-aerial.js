/* 남쪽으로 (PH=0): high views over the landmarks, to see that the dummy blocks stay outside the real city */
const A = (n, P, dx, dy, dz) => ({ name: n, step: 2, when: 'G.time > 2', cam: `(() => { const p = ${P}; return [p.x + ${dx}, ${dy}, p.z + ${dz}, p.x, 0, p.z]; })()`, fov: 60 });
module.exports = [A('m7a_gate', 'RT.gatePos', 260, 220, 260), A('m7a_station', 'rtAt(RT.sSta, -60)', -300, 240, 200), A('m7a_gwang', 'M7.L(0, 0)', 250, 260, -250), A('m7a_yongsan', 'v3(-112, 0, -1655)', 280, 240, 200)];
