/* 청라하늘대교: the parapet and median follow the deck's rise (seen from the side of the climb) */
module.exports = [
  { name: 'pp_side', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 2 && G.time > 4)`, cam: `[60, 30, -2300, 0, 14, -2250]`, fov: 40 },
  { name: 'pp_deck', when: `G.phaseI === 2 && G.time > 4.5`, cam: `[10, 22, -2205, 0, 18, -2320]`, fov: 50 },
];
