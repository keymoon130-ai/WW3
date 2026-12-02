module.exports = [
  { name: 'sg', when: `G.time > 240 && (window.__sgLog('m' + G.missionIdx), true)`, cam: null },
];
