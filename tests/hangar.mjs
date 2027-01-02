// Node check of the hangar screen (no browser): builds it on a tiny fake DOM and clicks through buying, switching, fitting and painting.
// node tests/hangar.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
const noop = () => {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = '';
    this.classList = { add: c => { if (!this.className.split(' ').includes(c)) this.className += ' ' + c; }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => on ? this.classList.add(c) : this.classList.remove(c), contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(' '); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.body || e === doc.uiRoot || e === doc.head; }
  get offsetParent() { return this.isConnected ? this.parent : null; }
  get clientWidth() { return 320; } get clientHeight() { return 200; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { const a = this.all(); if (sel === '[data-k]') return a.filter(e => e.dataset.k); return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; this.onfocus?.(); }
  click() { if (this.disabled) return; let stop = false; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.(); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.tagName === 'BUTTON') return e; return null; }
  get firstChild() { return this.children[0]; } animate() {} getContext() { return null; } blur() {}
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = id => doc.uiRoot;

const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; const keys = []; globalThis.addEventListener = (k, f) => { if (k === 'keydown') keys.push(f); }; globalThis.removeEventListener = (k, f) => { const i = keys.indexOf(f); if (i >= 0) keys.splice(i, 1); };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });
const H = await import(new URL('js/hangar.js', root)), { G, V3 } = await import(new URL('js/core.js', root)), Pl = await import(new URL('js/player.js', root)), R = await import(new URL('js/rpg.js', root));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const pad = { x: 100, y: 10, z: 50 }, place = { id: 'halden', name: 'Halden Terrace', zone: 'city', pads: [pad], spots: { spawn: V3(100, 10, 70) } };
let saves = 0; G.api = { place: id => id === 'halden' ? place : null, dockedAt: () => 'halden', save: () => saves++ };
const W = await import(new URL('js/world.js', root)); W.addProvider('city', (x, z, r, out) => out.push({ x0: 0, x1: 200, y0: 9, y1: 10, z0: 0, z1: 200 }));
const far = []; place.group = { userData: { far } };
G.handles = []; G.places = [place]; H.initHangar(); ok(G.handles.length === 1 && G.handles[0].label === 'Open the hangar', 'one hangar handle for one place');
const hp = G.handles[0].pos; ok(Math.abs(hp.x - pad.x) < .01 && hp.z - pad.z >= 9 && hp.z - pad.z <= 13 && far.length === 2 && W.roots.city.children.length >= 2, 'kiosk stands 9 to 13 m from the pad toward the arrival spot, hidden with far detail');
ok(W.solid(hp.x, pad.y + 1, hp.z, .2).some(b => b.y1 - b.y0 > 1), 'kiosk is solid');
G.mode = 'fly'; ok(G.handles[0].zone === '', 'handle hidden in flight'); G.mode = 'foot'; ok(G.handles[0].zone === 'city', 'handle shown on foot');
G.owned = ['kestrel']; G.ship = 'kestrel'; G.credits = 40000; G.paint = 1;
Pl.makeVehicle('kestrel', 'city', V3(pad.x, pad.y + 1.9, pad.z), 0, true); Pl.myShip().hull = 60;
const btn = k => doc.uiRoot.all().find(e => e.dataset.k === k), click = k => { const b = btn(k); if (!b) { ok(false, 'no button ' + k); return; } b.click(); };
H.openHangar(); ok(G.frozen && doc.uiRoot.children.length === 1, 'screen opens and freezes the game');
ok(/Kestrel/.test(doc.uiRoot.textContent) && /Top speed/.test(doc.uiRoot.textContent), 'fleet page lists the kestrel with numbers');
click('tab-yard'); ok(btn('buy-heron') && btn('buy-stiletto') && btn('buy-mule'), 'shipyard sells stiletto, mule and heron');
const c0 = G.credits; click('buy-heron'); ok(G.owned.includes('heron') && G.credits < c0 && G.fleet.heron.preset === 1, 'buying a heron takes credits and gives it the current scheme');
click('tab-fleet'); click('fly-heron'); const h = Pl.myShip();
ok(G.ship === 'heron' && h.type === 'heron' && G.vehicles.filter(v => v.owned).length === 1 && Math.abs(h.pos.x - pad.x) < .01, 'flying the heron puts it on the pad and stores the kestrel');
ok(G.fleet.kestrel.wear === .5, 'the stored kestrel remembers its damage');
click('fly-kestrel'); ok(Math.abs(Pl.myShip().hull / Pl.myShip().hullMax - .5) < 1e-6 && !G.fleet.kestrel.wear, 'switching back brings the damage back');
click('tab-mods'); const m0 = G.credits; click('mod-lance');
ok(G.mods.includes('lance') && G.fleet.kestrel.mods.weapon === 'lance' && G.credits < m0 && Pl.myShip().D.gun.cd === .3, 'buying the lance driver fits it to the parked kestrel');
ok(Math.abs(Pl.myShip().hull / Pl.myShip().hullMax - .5) < 1e-6, 'refitting keeps damage');
click('mod-cargo'); ok(R.HOLD === 20, 'cargo pod raises the hold to 20');
click('mod-bay'); ok(R.HOLD === 12 && G.fleet.kestrel.mods.utility === 'bay', 'taking it out drops the hold back');
const m1 = G.credits; click('mod-cargo'); ok(G.credits === m1, 'a bought module refits for free');
click('tab-paint'); click('scheme-3'); ok(G.fleet.kestrel.preset === 1, 'trying a scheme does not change the ship');
const p0 = G.credits; click('apply'); ok(G.fleet.kestrel.preset === 3 && G.paint === 3 && G.credits === p0 - 150, 'applying a scheme charges and repaints');
click('c0-' + 0x8e2a2e + ''); click('pat-2'); click('apply'); ok(G.fleet.kestrel.colors?.[0] === 0x8e2a2e && G.fleet.kestrel.pattern === 2 && Pl.myShip().inner.children[0].geometry !== Pl.makeVehicle('kestrel', 'space', V3(), 0).inner.children[0].geometry, 'custom primary and pattern applied');
ok(btn('apply').disabled, 'nothing left to apply');
click('tab-fleet'); click('fly-heron'); click('tab-mods'); ok(/Fitting the Heron/.test(doc.uiRoot.textContent) && G.fleet.heron.mods.weapon === 'pulse', 'heron keeps its own fitting');
click('mod-lance'); ok(G.fleet.heron.mods.weapon === 'lance', 'an owned module fits a second ship too');
try { for (const f of [...keys]) f({ code: 'Escape', stopPropagation: noop, preventDefault: noop }); } catch (e) { console.log('escape threw', e.message); }
ok(!G.frozen && !doc.uiRoot.children.some(e => /hangar/.test(e.className)) && saves > 0, 'Escape closes, unfreezes and saves');
ok(JSON.stringify(G.fleet).length < 2000, 'fleet stays small in the save');
// Current hold capacity includes the live RPG bonus on every comparative card,
// but inspecting a different fleet member cannot change the active hold.
R.extraBonus.push(key => key === 'holdCap' ? 4 : 0);
H.openHangar(); click('tab-fleet');
const holdDisplayed = () => doc.uiRoot.all().find(e => e.className === 'bar' && e.title === 'Cargo hold')?.children[2]?.textContent;
const realHold = R.holdSize();
ok(holdDisplayed() === String(realHold), 'active ship cargo rating agrees with live inventory after RPG capacity bonus');
const boostDisplayed = () => doc.uiRoot.all().find(e => e.className === 'bar' && e.title === 'Boost endurance')?.children[2]?.textContent;
ok(boostDisplayed() === String(R.stat('boostTime',Pl.myShip().D.boostTime).toFixed(1)*1)+' s', 'active ship boost endurance agrees with actual fitted and RPG tank');
click('look-kestrel');
ok(holdDisplayed() === '24' && R.holdSize() === realHold, 'stored ship compares its own fitted hold plus RPG bonus without changing active capacity');
ok(/Flight speeds are nominal/.test(doc.uiRoot.textContent) && /no walkable cabin or passenger service/.test(doc.uiRoot.textContent), 'ship comparison distinguishes nominal speed and actual access');
R.extraBonus.pop();
for (const f of [...keys]) f({code:'Escape',stopPropagation:noop,preventDefault:noop});

// Exercise the existing Zenith shipyard/garage surface through the same UI
// fixture; this is a card/transaction test, not a rendered travel claim.
const zenith = {...place,id:'zenith',name:'Zenith',zone:'space'};
G.api.place = id => id === 'zenith' ? zenith : place;
G.api.dockedAt = () => 'zenith';
G.credits = 1000000; G.heat = 0;
H.openHangar('yard');
const {CAPITAL_HULLS} = await import(new URL('js/capital-catalog.js',root)), {CAPITAL_AVAILABLE} = await import(new URL('js/capital-state.js',root));
ok(Object.keys(CAPITAL_HULLS).every(id=>Boolean(btn('buy-capital-'+id))===CAPITAL_AVAILABLE.includes(id)), 'only runtime-available capital vessels are offered, not registry-only commitments');
ok(/Flown from her own bridge\. Modules, fighters, escorts and repairs are on the Squadron page/.test(doc.uiRoot.textContent), 'capital card says where the ship is flown and fitted');
click('tab-garage');
const Cars = await import(new URL('js/garage.js', root)), { carSpec } = await import(new URL('js/ships.js', root));
for (let i=0; i<Cars.MODELS; i++) {
 const d = carSpec(i), card = btn('buy-car-'+i)?.parent;
 ok(card?.textContent.includes(Cars.carName({m:i})+' • '+Cars.carBuyPrice(i)+' cr') &&
    card.textContent.includes('Stock: top '+d.max+' m/s, boost '+d.boost+' m/s') &&
    card.textContent.includes('hull '+d.hull+', shield '+d.shield) &&
    card.textContent.includes('boost tank '+(d.boostTime??6.5)+' s') &&
    card.textContent.includes('City only'), 'Zenith garage '+i+' lists exact price, flight stats and access');
}
const garageCredits = G.credits; click('buy-car-0');
ok(G.credits === garageCredits-Cars.carBuyPrice(0) && Cars.garage().cars.some(c=>c.m===0), 'garage card purchase still charges the actual stock price and persists its model');
const { claimGround } = await import(new URL('js/vehicle-state.js',root));
await import(new URL('js/khrover.js', root));
claimGround(G.flags,'kharuun','dustrunner','rover');
click('tab-garage');
ok(/Dustrunner/.test(doc.uiRoot.textContent) && /Stock: top 30 m\/s, boost 46 m\/s • hull 60, shield 0/.test(doc.uiRoot.textContent) && /Surface transport only/.test(doc.uiRoot.textContent) && /boost tank 4\.5 s/.test(doc.uiRoot.textContent), 'owned ground card lists actual local-only stock stats');
for (const f of [...keys]) f({code:'Escape',stopPropagation:noop,preventDefault:noop});

console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
