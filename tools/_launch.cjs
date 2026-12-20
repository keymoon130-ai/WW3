/* shared launcher for the test tools: local Playwright Chromium on this machine's GPU (set SOFTGL=1 on a machine without one) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const three = fs.readFileSync(path.join(ROOT, 'node_modules/three/build/three.module.js'), 'utf8');
const ASSET_HOST = 'http://ww3-assets.test/', MIME = { '.glb': 'model/gltf-binary', '.ktx2': 'image/ktx2', '.wasm': 'application/wasm', '.js': 'application/javascript' };
function serveAsset(r, u) { const f = path.join(ROOT, 'dist', decodeURIComponent(new URL(u).pathname)); if (!f.startsWith(path.join(ROOT, 'dist')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
  return r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*' } }); }
async function open({ width = 1280, height = 720, headless = process.env.SHOW ? false : true } = {}) {
  const args = process.env.SOFTGL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=default'];
  args.push('--autoplay-policy=no-user-gesture-required');
  const browser = await chromium.launch({ headless, args, executablePath: process.env.CHROME || undefined });
  const page = await browser.newPage({ viewport: { width, height } });
  // the page imports three from a CDN: serve the local copy so tests run offline
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.includes('three.module.js')) return r.fulfill({ body: three, contentType: 'application/javascript' }); if (u.startsWith('file:')) return r.continue(); if (u.startsWith(ASSET_HOST)) return serveAsset(r, u); return r.abort(); });
  /* a file:// page cannot fetch files: the models (dist/assets) come from a stand-in host the page is pointed at; NOASSETS=1 = none (the code models) */
  await page.addInitScript((h) => { window.__ASSET_BASE = h; }, process.env.NOASSETS ? 'http://no-assets.invalid/' : ASSET_HOST);
  await page.addInitScript((q) => { try { localStorage.setItem('tumen_set', JSON.stringify({ quality: q })); } catch (e) {} window.__skipNews = true; }, process.env.QUALITY || 'low');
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
module.exports = { open, start, ROOT };
