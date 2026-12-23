import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* =========================================================
   WW3 — core: utils, renderer, audio, particles, world
   ========================================================= */
const TAU = Math.PI * 2;
const DICE = { fn: null }, rnd = () => (DICE.fn ? DICE.fn() : Math.random());
const rand = (a = 0, b = 1) => a + rnd() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const pick = (a) => a[Math.floor(rnd() * a.length)];
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* the same dice every time: what fn lays out comes out alike on every load, on every machine and in every mission that uses the same key.
   Only rnd / rand / randi / pick follow it. Math.random itself is left alone: three.js numbers its materials with it, and pictures drawn on
   the way (canvasTex) use the ordinary dice too, being made on the first load only: they must not move the row along */
function diceOf(key) { let a = 2166136261; for (const c of 'ww3:' + key) a = Math.imul(a ^ c.charCodeAt(0), 16777619); a >>>= 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function fixedDice(key, fn) { const was = DICE.fn; DICE.fn = diceOf(key); try { return fn(); } finally { DICE.fn = was; } }
/* a fresh row for one plot, so that what became of the plots before it does not matter (only while a fixed row is running) */
function reDice(key) { if (DICE.fn) DICE.fn = diceOf(key); }
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const smooth = (t) => t * t * (3 - 2 * t);
const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
class Abort extends Error { constructor() { super('abort'); } }

const SET = Object.assign({ sens: 1, vol: 0.8, music: 0.5, quality: 'high', fov: 75, diff: 1, adsToggle: true, xhair: 0.5, xdot: true, rdot: 0.3, sparks: true, bright: 1, gfx: 'auto', auto: null, fps: false }, store.get('tumen_set', {})); /* gfx: what the player picked; quality: what it comes to now (11b-auto-quality.js) */
const DIFF = [
  { name: '신병', dmg: 0.45, acc: 0.6 },
  { name: '정규군', dmg: 1, acc: 1 },
  { name: '역전용사', dmg: 1.7, acc: 1.35 },
];
/* Copying an object: three writes its whole userData out as text and reads it back. A part that keeps a link to another part (or a
   texture) there was written out with every vertex and picture it led to: 5-10 ms a soldier, a fifth of a second when a squad appeared.
   Plain values are copied; links to live objects are left behind (they came out as lifeless text before). */
{ const live = (v) => !!v && typeof v === 'object' && (Array.isArray(v) ? v.some(live) : v.isObject3D || v.isMaterial || v.isTexture || v.isBufferGeometry || (Object.getPrototypeOf(v) === Object.prototype && Object.values(v).some(live)));
  const base = THREE.Object3D.prototype.copy; THREE.Object3D.prototype.copy = function (src, rec) {
    const u = src.userData, k = {}; for (const q in u) if (!live(u[q])) k[q] = u[q]; else if (window.__liveUD) window.__liveUD(q); src.userData = k; try { return base.call(this, src, rec); } finally { src.userData = u; } }; }
