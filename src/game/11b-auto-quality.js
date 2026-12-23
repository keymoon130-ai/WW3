/* ---------------- picture quality: the player's choice (SET.gfx) and what it comes to (SET.quality) ----------------
   Everything in the game reads SET.quality (low / medium / high / ultra). SET.gfx is what was picked in the settings: 'auto' or one of those.
   'auto' keeps 60 frames a second in two ways:
   1. in play only the resolution moves, a small step at a time (QK.k, a share of the full pixel ratio): nothing in the picture appears or goes;
   2. when even the smallest picture is not enough, the next mission loads one quality down (never in play: shadows and models would pop).
   A smaller picture only helps where the graphics card is the slow part. If two steps down gain nothing, the processor is: the steps are taken back */
const AQ = { steps: [1, 0.92, 0.85, 0.78, 0.71, 0.65, 0.59, 0.54], i: 0, sum: 0, fr: [], good: 0, need: 8, upAt: -99, base: 0, tried: 0, hold: 0, wait: 40, slow: 0, fast: 0, t: 0, log: null };
const GFX_ORDER = ['low', 'medium', 'high', 'ultra'];
/* a laptop's built-in graphics start one quality lower */
function gfxFirst() {
  let r = ''; try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); r = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) {}
  if (/swiftshader|llvmpipe|basic render/i.test(r)) return 'low';
  return (/intel/i.test(r) && !/\barc\b/i.test(r)) || /radeon(\(tm\))?\s+(graphics|vega \d+|\d{3}m\b)/i.test(r) ? 'medium' : 'high';
}
const gfxWant = () => (SET.gfx === 'auto' ? SET.auto || (SET.auto = gfxFirst()) : SET.gfx);
/* low has no shadows: going to or from it changes every material, so in play it waits for the next load */
const gfxWaits = () => G.mode === 'play' && gfxWant() !== SET.quality;
function gfxApply(q) {
  const sh = renderer.shadowMap.enabled; SET.quality = q; QK.k = SET.gfx === 'auto' ? AQ.steps[AQ.i] : 1; applyQuality();
  if (sh !== renderer.shadowMap.enabled) { const seen = new Set(Object.values(MATS)); scene.traverse((o) => { for (const m of [].concat(o.material || [])) seen.add(m); }); for (const m of seen) if (m && m.isMaterial) m.needsUpdate = true; }
  updateParticleScale(); resizePost();
}
function gfxSet() {
  if (SET.gfx === 'auto') { SET.auto = null; AQ.i = 0; } /* picked again: measured afresh */
  const q = gfxWant(); aqReset(); if (G.mode === 'play' && (q === 'low') !== (SET.quality === 'low')) gfxApply(SET.quality); else gfxApply(q); store.set('tumen_set', SET);
}
/* at the start of every mission's loading: what last mission taught us, and any choice that was waiting */
function gfxOnLoad() {
  if (SET.gfx === 'auto' && AQ.slow + AQ.fast > 60 && AQ.slow > 0.25 * (AQ.slow + AQ.fast)) { const i = GFX_ORDER.indexOf(gfxWant()); if (i > 0) { SET.auto = GFX_ORDER[i - 1]; AQ.i = Math.max(0, AQ.i - 2); } }
  AQ.slow = AQ.fast = 0; aqReset(); const q = gfxWant(); if (q !== SET.quality || QK.k !== (SET.gfx === 'auto' ? AQ.steps[AQ.i] : 1)) gfxApply(q); store.set('tumen_set', SET);
}
function aqReset() { AQ.sum = AQ.good = 0; AQ.fr = []; AQ.need = 8; AQ.tried = 0; AQ.hold = 0; AQ.wait = 40; AQ.t = 0; AQ.upAt = -99; }
function aqStep(i) { AQ.i = clamp(i, 0, AQ.steps.length - 1); QK.k = AQ.steps[AQ.i]; applyQuality(); updateParticleScale(); resizePost(); if (AQ.log) AQ.log.push([+AQ.t.toFixed(1), QK.k]); }
/* every drawn frame of play, with the real time since the last one (seconds). Judged a second at a time; single hitches do not count */
function aqFrame(raw) {
  if (SET.gfx !== 'auto' || document.hidden || raw > 0.6) return; AQ.t += raw; if (AQ.t < 3) return; /* the first moments after loading are never typical */
  AQ.fr.push(raw); AQ.sum += raw; if (AQ.sum < 1) return; const F = AQ.fr.sort((a, b) => a - b), m = Math.max(1, Math.ceil(F.length * 0.9)); let ms = 0; for (let j = 0; j < m; j++) ms += F[j] * 1000 / m; AQ.fr = []; AQ.sum = 0; /* the slowest tenth is left out */
  if (ms > 18.5) AQ.slow++; else AQ.fast++;
  if (AQ.hold > 0) { AQ.hold--; return; }
  if (ms > 18) { AQ.good = 0;
    if (AQ.t - AQ.upAt < 4) { AQ.need = Math.min(120, AQ.need * 2); AQ.upAt = -99; aqStep(AQ.i + 1); return; } /* the step up was too much: back, and wait longer before the next try */
    if (AQ.tried === 0) AQ.base = ms;
    if (AQ.tried >= 2 && ms > AQ.base * 0.95) { aqStep(AQ.i - AQ.tried); AQ.tried = 0; AQ.hold = AQ.wait; AQ.wait = Math.min(480, AQ.wait * 3); return; }
    if (AQ.tried >= 2) { AQ.tried = 0; AQ.base = ms; }
    if (AQ.i < AQ.steps.length - 1) { AQ.tried++; aqStep(AQ.i + 1); } }
  else { AQ.tried = 0; if (++AQ.good >= (ms < 12 ? 3 : AQ.need) && AQ.i > 0) { AQ.good = 0; AQ.upAt = AQ.t; aqStep(AQ.i - 1); } }
}
function fpsBoxTick() { const b = $('fpsBox'); b.hidden = !SET.fps || G.mode !== 'play'; if (!b.hidden) b.textContent = `${Math.round(fpsEl.v)} FPS  ${renderer.domElement.width}×${renderer.domElement.height}`; }
