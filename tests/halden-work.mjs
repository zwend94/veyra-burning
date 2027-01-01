// The working shift at Odessa's bay: the real Halden district, crowd update and
// poses. No GPU or device result is inferred. node tests/halden-work.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);
}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
const element = () => ({ style: {}, children: [], appendChild: noop, append: noop, addEventListener: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop }, getContext: () => ctx, querySelector: () => null });
globalThis.document = { createElement: element, getElementById: element, querySelector: () => null, body: element(), head: element(), addEventListener: noop };
globalThis.window = globalThis; globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.innerWidth = 1280; globalThis.innerHeight = 720;

const { G, V3, THREE } = await import('../js/core.js');
const { DISTRICTS, buildDistrict } = await import('../js/districts.js');
const { linkNodes, populate, updateCrowd, initCrowd } = await import('../js/crowd.js');
const { addProvider, solid } = await import('../js/world.js');
const { ODESSA_BAY_SOLIDS } = await import('../js/odessa-bay-data.js');
const D2 = await import('../js/halden-work-data.js');
const W = await import('../js/halden-work.js');
const { CH, env } = await import('../js/city.js');

const D = DISTRICTS.find(q => q.id === 'halden'), built = buildDistrict(D, { surfaceRoads: true }), X = (D.cx + .5) * CH, Z = (D.cz + .5) * CH;
const pl = { ...built, id: D.id, zone: 'city', x: X, y: D.y, z: Z, pos: V3(X, D.y, Z), seed: 11 };
pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); G.places.push(pl);
addProvider('city', (x, z, r, out) => { for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); });
const crowd = pl.people.length, layout = JSON.stringify(pl.people.map(a => [a.name, a.n, a.to, a.co]));

// the bay's frame, derived from Odessa's post exactly as odessa-workshop.js does
const npc = pl.npcs.find(n => n.id === 'odessa'), c = Math.cos(npc.yaw), s = Math.sin(npc.yaw);
const site = { x: npc.x - (c + 7 * s), y: npc.y, z: npc.z - (-s + 7 * c), yaw: npc.yaw };
const local = (x, z) => [site.x + x * c + z * s, site.z - x * s + z * c];

// Every post and the whole patrol beat is clear of what was already solid.
const posts = [D2.WORK_POSTS.repair.at, D2.WORK_POSTS.stock.at, ...D2.STACKS];
for (let t = 0; t <= 1; t += .02) posts.push(D2.WORK_POSTS.patrol.from.map((v, i) => v + (D2.WORK_POSTS.patrol.to[i] - v) * t));
for (const p of posts) { const [x, z] = local(...p); assert.equal(solid(x, site.y + .9, z, .22, .7).length, 0, `clear at bay ${p.map(v => v.toFixed(1))}`); }
// and the new crates sit on no townsfolk route
for (const stack of D2.STACKS) {
  const [x, z] = local(...stack);
  pl.nodes.forEach((a, i) => pl.links[i].forEach(j => {
    const b = pl.nodes[j], dx = b[0] - a[0], dz = b[2] - a[2], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / L));
    if (Math.abs(a[1] - site.y) < 2) assert.ok(Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z) > .8, 'crates clear the walk graph');
  }));
}
assert.ok(ODESSA_BAY_SOLIDS.length);

const camera = new THREE.PerspectiveCamera(60, 16 / 9, .1, 500), scene = new THREE.Scene();
const spawn = V3(pl.spots.spawn.x, 0, pl.spots.spawn.z);
camera.position.set(spawn.x, 3, spawn.z); camera.lookAt(site.x, 1, site.z); camera.updateMatrixWorld();
Object.assign(G, { zone: 'city', cam: camera, quality: 0, mode: 'foot', time: 1, player: { pos: spawn }, flags: {}, handles: [] }); env.t = 0;
initCrowd(scene);
const work = W.initHaldenWork(pl, site);
assert.equal(pl.people.length, crowd + 3, 'three workers join the instanced crowd');
assert.equal(JSON.stringify(pl.people.slice(0, crowd).map(a => [a.name, a.n, a.to, a.co])), layout, 'nobody else is reseeded');
assert.ok(pl.people.length <= 230, 'within the crowd buffers');
assert.equal(solid(work.stacks[0][0], .5, work.stacks[0][2], .1, .3).length, 1, 'the stacks are solid through a provider');

const { mechanic, porter, warden, mesh } = work, seen = { arm: new Set(), crate: new Set(), z: [], yaw: new Set() };
for (let i = 0; i < 30 * 40; i++) {
  G.time += 1 / 30; W.updateHaldenWork(camera.position, 1 / 30); updateCrowd(spawn, 1 / 30);
  for (const a of [mechanic, porter, warden]) assert.ok(!a.in, 'on shift');
  seen.arm.add(mechanic.work.arms[3].toFixed(1)); seen.crate.add(D2.stockBeat(porter.work.t).crate); seen.yaw.add(porter.yaw.toFixed(1)); seen.z.push(warden.z);
}
assert.ok(mechanic.work.posed && mechanic.work.arms[2] < -.5 && mechanic.work.arms[4] > .25, 'the mechanic leans in with an arm out');
assert.ok(seen.arm.size > 3, 'the spanner arm moves');
assert.deepEqual([...seen.crate].sort(), [0, 1, 2], 'the crate is picked up, carried and set down');
assert.ok(seen.yaw.size > 3, 'the porter turns between stacks');
assert.ok(Math.max(...seen.z) - Math.min(...seen.z) > 18, 'the warden walks the whole beat');
assert.ok(mesh.visible && mesh.count > 10 && mesh.count <= 16, `one instanced prop draw (${mesh.count})`);

// hands are where a tool can be held: forward of the body, above the knee
const h = D2.handAt(-1, mechanic.work.arms[2], mechanic.work.arms[3], mechanic.work.arms[4]);
assert.ok(h[2] > .25 && h[1] > .7 && h[1] < 1.6, `hand ${h.map(v => v.toFixed(2))}`);

// motion stops for reduced motion or the title, and the warden waits for the player
let z = warden.z, t = mechanic.work.t; W.updateHaldenWork(camera.position, 1, true);
assert.deepEqual([warden.z, mechanic.work.t], [z, t]);
work.rest = 0; const to = work.ends[work.leg];
G.player.pos = V3(warden.x, 0, warden.z + Math.sign(to[2] - warden.z)); z = warden.z;
W.updateHaldenWork(camera.position, .1); assert.equal(warden.z, z, 'does not walk through the player');
// talking stops the work and far cameras drop the props
mechanic.talk = 2; updateCrowd(spawn, 1 / 30); assert.equal(mechanic.work.posed, false);
W.updateHaldenWork(V3(site.x + 500, 0, site.z), .1); assert.equal(mesh.visible, false);

// the ship question reads the real hull and opens Odessa's own services
const handle = G.handles.find(q => /about your ship/.test(q.label)), opened = [];
G.api = { shop: (...a) => opened.push(a) }; G.ship = 'kestrel';
const { ui } = await import('../js/ui.js'), said = []; ui.toast = msg => said.push(msg);
G.vehicles = [{ type: 'kestrel', hull: 5, hullMax: 100 }, { type: 'kestrel', owned: true, hull: 100, hullMax: 100 }]; G.veh = G.vehicles[0]; handle.f(); assert.deepEqual(opened, []);
G.vehicles[1].hull = 40; assert.equal(W.shipDamage(), 60); handle.f(); assert.deepEqual(opened, [['odessa', 'serve']]);
// Croy's keeper restocks the shelves, and turns back to serve whoever walks up
const S = await import('../js/storefronts.js'), { roots } = await import('../js/world.js');
G.npcs ??= {}; S.initStorefronts(() => { });
const front = S.merchantSpot({ id: 's_halden' }).clone(), people = [];
roots.city.traverse(o => { if (o.userData.j && o.parent) people.push(o); });
const keeper = people.find(o => o.getWorldPosition(V3()).distanceTo(front) < 3);
assert.ok(keeper, 'the stall has a keeper');
const tendFor = (secs, player) => { const turns = [], arms = []; G.player.pos = player; for (let i = 0; i < secs * 30; i++) { S.updateStorefronts(front, 1 / 30); turns.push(keeper.rotation.y); arms.push(keeper.userData.j.armL.rotation.x); } return { turns, arms }; };
const alone = tendFor(22, V3(front.x + 20, front.y, front.z));
assert.ok(Math.max(...alone.turns.map(Math.abs)) > 2.8 && Math.min(...alone.arms) < -1.2, 'turns to the shelves and lifts stock');
const { figureMat } = await import('../js/people.js');
const { syncRigShadow, clearRigShadow } = await import('../js/rig-shadow.js');
const bodyMeshes = () => { const a = []; keeper.traverseVisible(m => { if (m.isMesh && m.material === figureMat) a.push(m); }); return a; };
const shadowShape = () => {
  const geo = keeper.getObjectByName('namedRigShadow').geometry;
  return [...geo.index.array.slice(0, geo.drawRange.count)].map(i =>
    [...geo.attributes.position.array.slice(i*3, i*3+3)].map(x => x.toFixed(4)).join());
};
assert.equal(bodyMeshes().length, 13, 'original authored stall person has its thirteen opaque meshes');
syncRigShadow(keeper); const unbatchedShadow = shadowShape(); clearRigShadow(keeper);
S.prepareStreetStallShadows();
const batch = bodyMeshes()[0];
assert.equal(bodyMeshes().length, 1, 'actual stall keeper uses one exact rigid color batch');
assert.equal(batch.isSkinnedMesh, true);
assert.deepEqual(shadowShape(), unbatchedShadow, 'stocking pose casts the identical original shadow');
const casters = () => { let n = 0; keeper.traverseVisible(m => { if (m.isMesh && m.castShadow) n++; }); return n; };
assert.equal(casters(), 1, 'actual stall keeper casts once instead of thirteen times');
roots.city.updateMatrixWorld(true); batch.skeleton.update();
const position = batch.geometry.attributes.position, skin = batch.geometry.attributes.skinIndex;
for (let i = 0; i < position.count; i++) {
  const part = batch.skeleton.bones[skin.getX(i)].parent;
  const expected = V3().fromBufferAttribute(position,i).applyMatrix4(part.matrixWorld);
  const local = V3().fromBufferAttribute(position,i); batch.applyBoneTransform(i,local);
  assert.ok(batch.boundingSphere.containsPoint(local), 'actual stocking vertex is inside the conservative rig bound');
  assert.ok(local.applyMatrix4(batch.matrixWorld).distanceTo(expected)<1e-4,'actual stocking vertex matches original joint pose');
}

const served = tendFor(3, front);
assert.ok(Math.abs(served.turns.at(-1)) < .05 && served.arms.at(-1) > -1, 'faces a customer');
S.prepareStreetStallShadows(); assert.equal(bodyMeshes()[0], batch, 'ordinary service animation reuses the exact color batch');
assert.equal(casters(), 1);
S.updateStorefronts(V3(front.x + 1000, front.y, front.z), .1); S.prepareStreetStallShadows();
assert.equal(bodyMeshes().length, 13, 'hidden stall releases its private batch and restores all authored body parts');
assert.equal(keeper.getObjectByName('namedRigShadow'), undefined, 'hidden stall releases shadow resource');

console.log('ok halden work: 3 workers, 1 prop draw, clear posts, moving poses, existing shop, stocking keeper');
process.exit(0);
