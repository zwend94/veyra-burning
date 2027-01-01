// Zenith's outer sphere: five separate belts, everything ships and walkers use left clear, signs turned to the pilot.
// node tests/zenith-exterior.mjs   (no browser)
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { THREE, V3, G } = await imp('core.js');
const { buildZenithExterior, ZENITH_LEVELS, SHELL } = await imp('zenith-exterior.js');
const { buildZenith, ZENITH_POS, zenithFlightPath } = await imp('zenith.js');
const { HUB_DISTRICTS } = await imp('zenith-hub.js');
const { SPINDLE } = await imp('orbittraffic.js');
const { createBeltLod, farRock } = await imp('belt-lod.js'), { asteroidGeos } = await imp('capitals.js');
const shell = buildZenithExterior(), station = buildZenith();

// Levels: the same five, in the same order as the decks, each in its own stretch of the sphere with a trench between.
assert.deepEqual(ZENITH_LEVELS.map(l => l.id), HUB_DISTRICTS.map(d => d.id));
ZENITH_LEVELS.forEach((l, i) => { assert.equal(l.floor, HUB_DISTRICTS[i].y); assert.ok(l.y1 - l.y0 >= 14, l.id + ' is tall enough to read from a distance'); if (i) assert.ok(l.y0 - ZENITH_LEVELS[i - 1].y1 >= 2, l.id + ' stands apart from the level below'); });
assert.equal(new Set(ZENITH_LEVELS.map(l => l.hull)).size, 5); assert.equal(new Set(ZENITH_LEVELS.map(l => l.lamp)).size, 5);
// Each belt has its own hull faces, its own lamps and its own windows or plating in the built meshes.
const parts = {}; shell.group.traverse(m => { if (m.isMesh && !m.isInstancedMesh) parts[m.name] = m.geometry.attributes; });
for (const l of ZENITH_LEVELS) for (const [name, least] of [['shell hull', 300], ['shell lamps', 90]]) { const y = parts[name].position; let n = 0; for (let i = 1; i < y.array.length; i += 9) if (y.array[i] >= l.y0 - .1 && y.array[i] <= l.y1 + .1) n++; assert.ok(n >= least, `${l.id}: ${n} faces in ${name}`); }
for (const [name, a] of Object.entries(parts)) { assert.ok(a.position.array.every(Number.isFinite), name); if (name !== 'shell lamps' && name !== 'shell windows' && a.normal) assert.ok(a.normal.array.every(Number.isFinite)); }
assert.ok(shell.tris.far <= 19000 && shell.tris.near <= 9000, JSON.stringify(shell.tris));

// Nothing of it stands in the landing bay, the covered walk, the tether, or the decks.
const hit = (b, q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0 && b.z0 < q.z1 && b.z1 > q.z0, clear = (what, q) => { const b = shell.boxes.find(k => hit(k, q)); assert.ok(!b, `${what} is blocked by ${JSON.stringify(b)}`); };
clear('landing bay', { x0: -46, x1: 46, y0: 0, y1: 26, z0: 18, z1: 420 });
clear('covered walk', { x0: 46, x1: 134, y0: 0, y1: 12, z0: -26, z1: -8 }); clear('price-board walk', { x0: 116, x1: 134, y0: -2, y1: 12, z0: -26, z1: 224 });
clear('decks', { x0: -47, x1: 47, y0: -26, y1: 72, z0: -88, z1: 14 });
clear('tether hub', { x0: -150 - 45, x1: -105, y0: -57, y1: 61, z0: -45, z1: 45 }); clear('tether', { x0: -156, x1: -144, y0: -400, y1: 700, z0: -6, z1: 6 });
for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, x = -150 + Math.cos(a) * 85, z = Math.sin(a) * 85; clear('transit ring', { x0: x - 5, x1: x + 5, y0: 20, y1: 30, z0: z - 5, z1: z + 5 }); }

// The autopilot reaches the bay from every side, and leaves it, without crossing the sphere.
const pl = { mouth: V3(...ZENITH_POS).add(V3(...station.dock.mouth)), pads: station.dock.pads.map(p => V3(...ZENITH_POS).add(V3(...p))) }, D = { rest: 2 };
for (let i = 0; i <= 24; i++) for (const y of [-160, 20, 120]) {
  const a = i / 24 * Math.PI * 2, depart = i === 24, start = depart ? pl.pads[0].clone().add(V3(0, 2, 0)) : V3(...ZENITH_POS).add(V3(Math.sin(a) * 420, y, Math.cos(a) * 420));
  const path = new THREE.CatmullRomCurve3(zenithFlightPath({ pos: start, D }, pl, depart), false, 'centripetal');
  for (let k = 0; k <= 300; k++) { const p = path.getPoint(k / 300).sub(V3(...ZENITH_POS)), b = shell.boxes.find(q => hit(q, { x0: p.x - 4, x1: p.x + 4, y0: p.y - 2, y1: p.y + 2, z0: p.z - 4, z1: p.z + 4 })); assert.ok(!b, `path ${depart ? 'out' : Math.round(a * 57) + ' deg, ' + y} meets the shell at ${p.toArray().map(Math.round)}`); }
}
// Near underside approaches were absent from the radius-420 sweep. Check the
// actual route curve at the same envelope, including the lower-front mouth.
const nearStarts=[[0,-180,-40],[0,-180,0],[0,-200,-90],[90,-150,-40],[-90,-150,-40],[0,-130,100],[15,-20,122],[0,190,-40]];
for(let i=0;i<24;i++)for(const r of [140,220])for(const y of [-150,-90]){
  const a=i/24*Math.PI*2;nearStarts.push([Math.sin(a)*r,y,SHELL.center[2]+Math.cos(a)*r]);
}
for (const start of nearStarts) {
  const path=new THREE.CatmullRomCurve3(zenithFlightPath({pos:V3(...ZENITH_POS).add(V3(...start)),D},pl,false),false,'centripetal');
  for(let k=0;k<=600;k++){const p=path.getPoint(k/600).sub(V3(...ZENITH_POS));const b=shell.boxes.find(q=>hit(q,{x0:p.x-4,x1:p.x+4,y0:p.y-2,y1:p.y+2,z0:p.z-4,z1:p.z+4}));assert.ok(!b,'near approach '+start+' meets shell at '+p.toArray().map(Math.round));}
}
// The visible central keel must not be ghost geometry below the works decks.
for(const y of [-110,-105,-99,-90,-80])assert.ok(shell.boxes.some(q=>hit(q,{x0:-.5,x1:.5,y0:y-.5,y1:y+.5,z0:-40.5,z1:-39.5})),'solid keel at '+y);
assert.equal(ZENITH_POS[0] - SPINDLE.x, 150, 'the station still hangs beside the tether');

// Every sign outside faces a pilot: away from the sphere's middle, toward the approach, and one-sided.
const signs = shell.near.children.find(m => m.material.map), P = signs.geometry.attributes.position, I = signs.geometry.index; assert.equal(P.count, 5 * 4, 'five level boards');
for (let i = 0; i < I.count; i += 3) { const [a, b, c] = [0, 1, 2].map(k => V3().fromBufferAttribute(P, I.getX(i + k))), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); assert.ok(n.z > .99 && a.z > SHELL.center[2] + 40, 'faces the approach'); }

// Drawn when it can be seen, not from inside.
shell.update(V3(0, 1.7, -40)); assert.equal(shell.group.visible, false); shell.update(V3(0, 1.7, 54)); assert.equal(shell.group.visible, false, 'nor from the landing bay');
shell.update(V3(0, 65, 418), 2); assert.ok(shell.group.visible && shell.near.visible); shell.update(V3(0, 65, 2500), 2); assert.ok(shell.group.visible && !shell.near.visible, 'far off, only the hull and its lamps'); shell.update(V3(0, 65, 900), 0); assert.ok(!shell.near.visible, 'sooner on Low');

// The belt: only rocks close to the eye, for their size, are whole. Every rock stays in its place.
{ const root = new THREE.Group(), geo = asteroidGeos()[0], n = 200, m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), n), M = new THREE.Matrix4(), places = new Set(); root.add(m);
  for (let i = 0; i < n; i++) { const s = 6 + i % 40; M.compose(V3(i * 60, (i % 7) * 30, 0), new THREE.Quaternion(), V3(s, s, s)); m.setMatrixAt(i, M); places.add(i * 60); }
  const lod = createBeltLod(); lod.watch([m]); const seen = () => { const out = []; root.children.forEach(o => { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); out.push(Math.round(M.elements[12])); } }); return out; };
  lod.update(V3(0, 0, 0)); const [whole, coarse] = lod.shown; assert.ok(whole > 2 && whole < 20 && whole + coarse === n); assert.deepEqual(new Set(seen()), places); assert.equal(seen().length, n);
  lod.update(V3(6000, 0, 0)); assert.deepEqual(new Set(seen()), places, 'moving swaps models, not rocks'); assert.ok(lod.shown[0] > 2); lod.update(V3(0, 90000, 0)); assert.equal(lod.shown[0], 0); assert.equal(m.visible, false);
  lod.update(V3(0, 0, 0)); assert.deepEqual(lod.shown, [whole, coarse]); assert.ok(farRock(geo).attributes.position.count * 3.9 <= geo.attributes.position.count); }
console.log('Zenith exterior: five belts, clear routes, pilot-facing signs, range culling and belt detail passed', JSON.stringify(shell.tris), shell.boxes.length, 'boxes');
