/* 북쪽으로 문 무장(K4 고속유탄발사기)·근접 비행·경부선 이탈 — PRE로 $TEMP/agl-pre.js(가까운 적 차량을 겨누고 연사)를 같이 쓰면 사격 장면 */
module.exports = [
  { name: 'agl_avenue', when: 'G.time > 64', cam: null },
  { name: 'agl_breakoff', when: 'G.time > 136', cam: null },
  { name: 'agl_rail', when: 'G.time > 168', cam: null },
];
