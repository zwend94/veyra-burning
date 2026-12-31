// Native lifecycle regression: the production transport mount, copied interaction
// handles and actual ground entity, with bounded fake model leases only.
import './node-dom.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { G, THREE, V3 } = await import('../js/core.js');
const { zoneRoot } = await import('../js/world.js');
const { initPlayer } = await import('../js/player.js');
const { ui } = await import('../js/ui.js');
const { mountTransport } = await import('../js/transport-runtime.js');
const { withTransport, isPromoted } = await import('../js/transport.js');
const { ASHWATER_PLACES } = await import('../js/khdressing.js');

const zone = 'habes', root = zoneRoot(zone), flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
G.zone = zone; G.quality = 0; G.mode = 'foot'; G.flags = {}; G.credits = 10000; G.vehicles = []; G.handles = []; G.places = [];
G.sceneAdd = o => root.add(o);
initPlayer(new THREE.PerspectiveCamera(), root);
let choice, acquired = 0, released = 0;
ui.toast = () => {}; ui.choose = o => { choice = o; };
G.api = { save() {}, interact(o) { const h = { ...o, pos: V3().copy(o.pos), remove() { G.handles = G.handles.filter(x => x !== h); } }; G.handles.push(h); return h; } };
const assets = JSON.parse(readFileSync(new URL('../assets/manifest-ground-vehicles.json', import.meta.url))).assets;
const manifest = ids => assets.filter(a => ids.includes(a.id));
const acquire = async id => { acquired++; const scene = new THREE.Group(); scene.name = id; return { scene, release() { scene.removeFromParent(); released++; } }; };
const row = withTransport({ id: 'ground-street-taxi', at: [0, 0] });
const mount = mountTransport({ zone, rows: [row], ground: () => 0, support: () => 0, acquire, manifest });
mount.update(0, V3(0, 0, 0)); await flush();
const v = mount.live()[0], h = G.handles[0];
assert.ok(v && h, 'nearby ground vehicle promoted once');
assert.equal(v.transportVisual.id, row.id);
G.quality = 2; mount.update(0, v.pos); await flush();
assert.equal(v.transportVisual.id, row.id + '-high', 'active vehicle uses the approved High asset');
assert.equal(acquired - released, 1, 'old quality lease released');
G.quality = 0; mount.update(0, v.pos); await flush();
assert.equal(v.transportVisual.id, row.id, 'Low returns to base despite the player owning the same vehicle entity');
assert.equal(acquired - released, 1);
const before = G.credits; h.f(); choice.opts.find(x => /^Hire for/.test(x.t)).f();
assert.equal(G.veh, v); assert.ok(G.credits < before); const paid = G.credits;
// Move and leave the existing ground entity; production disembark makes it parked.
v.pos.set(25, v.pos.y, 0); v.parked = true; G.veh = null; G.mode = 'foot';
mount.update(0, v.pos);
assert.deepEqual(h.pos.toArray(), v.pos.toArray(), 'parked vehicle prompt follows the actual vehicle');
h.f(); assert.ok(choice.opts.some(x => x.t === 'Board'), 'active hire can be boarded without paying again');
choice.opts.find(x => x.t === 'Board').f(); assert.equal(G.credits, paid); assert.equal(G.veh, v);
v.parked = true; G.veh = null; G.mode = 'foot';
G.flags.econ = { clock: 901 }; mount.update(0, v.pos);
assert.equal(mount.live().length, 0); assert.equal(released, acquired);
// Old interaction choices must not charge or board a removed entity.
const old = choice.opts.find(x => x.t === 'Board'); old.f(); assert.equal(G.veh, null); assert.equal(G.credits, paid);
mount.dispose(); assert.equal(G.handles.length, 0); assert.equal(G.vehicles.length, 0);
const sand = ASHWATER_PLACES.find(r => r.id === 'ashwater-sand-hauler');
assert.deepEqual(sand.at, [-24, 31]); assert.equal(sand.transport, true);
G.zone = 'kharuun'; G.flags = {}; const ashwater = mountTransport({ zone: 'kharuun', rows: [sand], ground: () => 0, support: () => 0, acquire, manifest });
ashwater.update(0, V3(-24, 0, 31)); await flush();
assert.equal(ashwater.live()[0]?.type, 'transport-ashwater-sand-hauler'); assert.equal(isPromoted(sand), true);
ashwater.dispose(); assert.equal(isPromoted(sand), false); assert.equal(acquired, released);
console.log('transport lifecycle: Low/High swap, copied handle, current hire reboard, stale choice, Ashwater placement and eviction safe');
