// Focused unit and Format-2 persistence check for js/halden-services.js.
import { register } from 'node:module';
import assert from 'node:assert/strict';

const noop = () => {};
class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this.parent = null;
    this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = '';
    this.ls = {};
    this.classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
  }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  set textContent(v) { this._t = String(v); }
  get textContent() { return this._t; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  querySelectorAll() { return []; }
  getContext() { return null; }
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = () => doc.uiRoot;
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });

const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');
const S = await import('../js/saves.js');
const RPGUI = await import('../js/rpgui.js');
const { cleanHaldenServices, haldenServiceStatus } = await import('../js/halden-services.js');

assert.equal(cleanHaldenServices(null), null);
assert.equal(cleanHaldenServices([]), null);
assert.equal(cleanHaldenServices({ spareKey: 2, washTier: 3, washUntil: -5, lockKitUntil: Infinity }), null);
assert.deepEqual(
  cleanHaldenServices({ spareKey: 1, lockKitUntil: 700, washUntil: 900, washTier: 2, keysCount: 2, washesCount: 1, junk: 'x' }),
  { spareKey: 1, lockKitUntil: 700, washUntil: 900, washTier: 2, keysCount: 2, washesCount: 1 }
);

Object.assign(G, { flags: {}, credits: 500, cargo: {}, mods: [], ship: 'kestrel', story: 1, fleet: {}, last: 'halden', lastZone: 'city', heat: 0 });
R.rpgLoad(undefined);

const baseLoot = R.stat('lootMul', 1);
const baseRegen = R.stat('hpRegen', 14);
const baseDash = R.stat('dashCooldown', 1.1);
const baseDmg = R.stat('dmgTaken', 1);

assert.deepEqual(haldenServiceStatus(), { spareKey: false, lockKitLeft: 0, washTier: 0, washLeft: 0, keysCount: 0, washesCount: 0 });

G.flags.econ = { clock: 100 };
G.flags.haldenServices = { spareKey: 1, lockKitUntil: 700, washUntil: 1000, washTier: 2, keysCount: 2, washesCount: 1 };
assert.ok(Math.abs(R.stat('lootMul', 1) - (baseLoot + .25)) < 1e-6);
assert.ok(Math.abs(R.stat('hpRegen', 14) - (baseRegen + 5)) < 1e-6);
assert.ok(R.stat('dashCooldown', 1.1) < baseDash);
assert.ok(R.stat('dmgTaken', 1) < baseDmg);

// Expiry when econ.clock advances past lockKitUntil and washUntil.
G.flags.econ.clock = 750;
assert.ok(Math.abs(R.stat('lootMul', 1) - (baseLoot + .1)) < 1e-6);
assert.ok(Math.abs(R.stat('hpRegen', 14) - (baseRegen + 5)) < 1e-6);

G.flags.econ.clock = 1001;
assert.ok(Math.abs(R.stat('lootMul', 1) - (baseLoot + .1)) < 1e-6);
assert.ok(Math.abs(R.stat('hpRegen', 14) - baseRegen) < 1e-6);
assert.ok(Math.abs(R.stat('dashCooldown', 1.1) - baseDash) < 1e-6);
assert.ok(Math.abs(R.stat('dmgTaken', 1) - baseDmg) < 1e-6);

// Format-2 save round-trip preserves valid haldenServices and does not mutate old saves.
const map = new Map();
const disk = S.createSaves({ ls: { getItem: k => map.get(k) || null, setItem: (k, v) => map.set(k, v) }, ships: { kestrel: 1 } });
G.flags.econ.clock = 200;
assert.ok(disk.write(1, S.stow({ v: 2, story: 1, last: 'halden', lastZone: 'city', credits: G.credits, flags: G.flags, cargo: {}, ship: 'kestrel', owned: ['kestrel'], rpgx: RPGUI.rpgToSave() })));
const restored = disk.read(1);
assert.deepEqual(restored.flags.haldenServices, G.flags.haldenServices);

assert.ok(disk.write(2, S.stow({ v: 2, story: 1, last: 'halden', lastZone: 'city', credits: 100, flags: {}, cargo: {}, ship: 'kestrel', owned: ['kestrel'], rpgx: RPGUI.rpgToSave() })));
const oldSave = disk.read(2);
assert.equal(oldSave.flags.haldenServices, undefined);

console.log('ok all halden-services unit and format-2 persistence checks passed');
