// Builds hand their working memory back at once instead of leaving it to the
// collector (js/static-buffers.js). Nothing still in use may be among it.
import assert from 'node:assert/strict';
import { HULL_TYPES } from '../tools/build-hull-plans.mjs'; // also resolves 'three' and supplies the browser globals the builders read
const { THREE, Kit } = await import('../js/core.js');
const { freeBuffer, freeReplaced, indexStaticBatch } = await import('../js/static-buffers.js');
const { makePerson, LOOKS } = await import('../js/people.js');
const { reserveHull, mountHull } = await import('../js/hull-stream.js');
const { createMountScope } = await import('../js/world-lifecycle.js');
const { createSevenScene } = await import('../js/chandra-seven-scene.js');

const detached = b => b.detached ?? b.byteLength === 0, frees = typeof ArrayBuffer.prototype.transfer === 'function';
const arrays = root => { const out = []; root.traverse(o => { const g = o.geometry; if (g) for (const [k, a] of [...Object.entries(g.attributes), ['index', g.index]]) if (a) out.push([`${o.name || o.parent?.name || o.type} ${k}`, (a.array ?? a.data.array).buffer]); }); return out; };
const whole = (root, label) => { const all = arrays(root); assert(all.length, label + ' has geometry'); assert.deepEqual(all.filter(([, b]) => detached(b)).map(([n]) => n), [], label + ' keeps every array it draws'); return all; };

// a replaced array goes, a kept one stays
const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9000), 3)).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(9000), 3));
const was = g.attributes.position.array.buffer, stays = g.attributes.color.array.buffer;
freeReplaced(g, q => q.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9000).fill(2), 3)));
if (frees) assert(detached(was), 'the replaced array is freed'); assert(!detached(stays) && g.attributes.position.array[8999] === 2, 'the others are untouched');
const cube = () => { const k = new Kit(); for (let i = 0; i < 300; i++) k.box(1, 1, 1, i, 0, 0, 0x886644); return k; };
for (const o of [{}, { staticBuffers: true }, { pack: true }, { staticBuffers: true, pack: true }, { compact: true, staticBuffers: true }]) whole(cube().build(o), 'a kit built with ' + JSON.stringify(o));
const transfer = ArrayBuffer.prototype.transfer; // a browser without it only loses the saving
if (frees) { ArrayBuffer.prototype.transfer = undefined; const b = new ArrayBuffer(8192); freeBuffer(b); assert.equal(b.byteLength, 8192); whole(cube().build({ staticBuffers: true }), 'a kit on an older browser'); ArrayBuffer.prototype.transfer = transfer; }

// people share arrays with each other through a pool
const people = [makePerson(LOOKS.hero), makePerson({ ...LOOKS.hero, coat: 0x2b6e73 }), makePerson({ ...LOOKS.hero, coat: 0xa63f27 })];
people.forEach((p, i) => whole(p, 'person ' + i));

// hulls are freed when an orbit is left, and return whole
for (const type of HULL_TYPES) for (let trip = 0; trip < 2; trip++) {
  const hull = reserveHull(type, new THREE.Vector3()), scope = createMountScope('test ' + type); mountHull(hull, scope);
  const held = whole(hull.group, `${type}, visit ${trip + 1}`); scope.dispose();
  if (frees) assert(held.filter(([, b]) => detached(b)).length > held.length / 2, type + ' gives its memory back');
}
// hulls of a repeated type share arrays: releasing one must leave the other
const a = reserveHull('station', new THREE.Vector3()), b = reserveHull('station', new THREE.Vector3()), A = createMountScope('a'), B = createMountScope('b');
mountHull(a, A); mountHull(b, B); A.dispose(); const rest = whole(b.group, 'the second station'); B.dispose();
if (frees) assert(rest.filter(([, q]) => detached(q)).length > rest.length / 2, 'the last station frees what they shared');

const root = new THREE.Group(), seven = createSevenScene(root); seven.complete(); whole(root, 'Sevenbridge');
console.log('PASS working memory is handed back at once and nothing in use goes with it');
