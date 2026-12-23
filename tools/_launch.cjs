/* shared launcher for the test tools: local Playwright Chromium on this machine's GPU (set SOFTGL=1 on a machine without one) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const three = fs.readFileSync(path.join(ROOT, 'node_modules/three/build/three.module.js'), 'utf8');
/* A page that really locks the pointer holds the machine's own mouse, even from a test window nobody looks at (on Windows the user's cursor
   sat trapped in the screen's top left corner). So before any of the game's code runs the lock is replaced by a stand-in: it reports itself
   locked and fires the same events, and never touches the real cursor. Tests only; the game itself is unchanged. */
function fakePointerLock() {
  let el = null; const set = (v) => { if (el === v) return; el = v; queueMicrotask(() => document.dispatchEvent(new Event('pointerlockchange'))); };
  Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get: () => el });
  Element.prototype.requestPointerLock = function () { set(this); return Promise.resolve(); };
  Document.prototype.exitPointerLock = function () { set(null); };
  window.__fakeLock = true;
}
async function open({ width = 1280, height = 720, headless = process.env.SHOW ? false : true } = {}) {
  const args = process.env.SOFTGL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=default'];
  args.push('--autoplay-policy=no-user-gesture-required');
  if (process.env.GC) args.push('--js-flags=--trace-gc'); /* GC=1 with DEBUG=pw:browser*: the collector's pauses in the browser's log */
  const browser = await chromium.launch({ headless, args, executablePath: process.env.CHROME || undefined });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(fakePointerLock);
  // the page imports three from a CDN: serve the local copy so tests run offline
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.includes('three.module.js')) return r.fulfill({ body: three, contentType: 'application/javascript' }); if (u.startsWith('file:')) return r.continue(); return r.abort(); });
  await page.addInitScript(([q, fast]) => { try { localStorage.setItem('tumen_set', JSON.stringify({ quality: q, gfx: q })); } catch (e) {} window.__skipNews = true; window.__shaderCheck = fast ? false : true; }, [process.env.QUALITY || 'low', !!process.env.NOLOG]); /* NOLOG=1: as players run it, without the shader log (stall measurements) */
  if (process.env.SEED) await page.addInitScript((sd) => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED); /* SEED=n: the same random map and the same run every time (before/after shots) */
  await page.goto('file://' + path.join(ROOT, 'dist', process.env.FILE || 'WW3.html'));
  await page.waitForFunction(() => window.__T, null, { timeout: 60000 });
  return { browser, page, ROOT };
}
/* mission by index or id ('m9b') */
async function start(page, mi, ph = 0) {
  await page.evaluate(([mi, ph]) => { window.__err = null; const i = typeof mi === 'string' && isNaN(+mi) ? __T.MISSIONS.findIndex((m) => m.id === mi) : +mi; __T.startMission(i, ph); }, [mi, ph]); // never await startMission: it hangs evaluate
  await page.waitForFunction(() => __T.G.mode === 'play' && document.getElementById('loading').hidden, null, { timeout: 240000 });
}
module.exports = { open, start, ROOT, fakePointerLock };
