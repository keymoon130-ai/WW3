module.exports = [ { name: 't_crawl', when: `HANDS.mode === 'crawl' && (P.yaw = 0, P.pitch = -0.05, true)`, cam: null }, { name: 't_dust', when: `HANDS.mode === 'brace'`, cam: null } ];
