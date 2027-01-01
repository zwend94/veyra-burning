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


// An offworld archive never detaches the source on partial work, and only
// accepts explicit packed Kit output. Retain exact array types/bit patterns,
// count, bounds, ray hits and geometry/attribute identity on return.
const { createStaticDormancy, markStaticGeometry } = await import('../js/static-buffers.js');
if (frees) {
  const scene = new THREE.Scene(), district = new THREE.Group(), elsewhere = new THREE.Group();
  scene.add(district, elsewhere);
  const build = () => { const kit=new Kit();for(let i=0;i<300;i++)kit.box(i*2,0,0,1,1,1,0x886644,{flat:true});return kit.build({staticBuffers:true,pack:true}); };
  const packed = build(); district.add(packed);
  const mesh=packed.userData.lit,geometry=mesh.geometry; geometry.computeBoundingBox();geometry.computeBoundingSphere();
  scene.updateMatrixWorld(true);const ray=new THREE.Raycaster(new THREE.Vector3(0,10,0),new THREE.Vector3(0,-1,0));
  const hits=()=>ray.intersectObject(mesh,true).map(h=>h.distance), originalHits=hits();
  assert(originalHits.length, 'native ray hits before departure');
  const attributes=[...Object.entries(geometry.attributes),['index',geometry.index]].filter(([,a])=>a);
  const witness=attributes.map(([name,a])=>({name,a,buffer:a.array.buffer,type:a.array.constructor,count:a.count,normalized:a.normalized,bytes:Buffer.from(new Uint8Array(a.array.buffer).slice())}));
  const box=geometry.boundingBox,sphere=geometry.boundingSphere;
  // Same geometry on a foreign mesh, distinct geometry sharing a backing
  // attribute, non-static geometry and dynamic attributes are never retired.
  const shared=build();district.add(shared);elsewhere.add(new THREE.Mesh(shared.userData.lit.geometry,shared.userData.lit.material));
  const sharedArray=build(), g2=sharedArray.userData.lit.geometry, other=new THREE.BufferGeometry().setAttribute('position',g2.attributes.position);
  district.add(sharedArray);elsewhere.add(new THREE.Mesh(other));
  const ordinary=cube().build();district.add(ordinary);
  const dynamic=build();dynamic.userData.lit.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);district.add(dynamic);
  const exclusions=[shared.userData.lit.geometry.attributes.position,g2.attributes.position,ordinary.userData.lit.geometry.attributes.position,dynamic.userData.lit.geometry.attributes.position].map(a=>[a,a.array]);
  // A marked but arbitrary typed buffer also exercises NaN payload, signed
  // zero, literal runs, byte-plane strides and multiple archive blocks.
  const bits=new Uint32Array(90000);bits.fill(0x80000000);bits[0]=0x7fc12345;
  for(let i=51200;i<51328;i++)bits[i]=Math.imul(i, 123456789)>>>0;
  const special=markStaticGeometry(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(bits.buffer),3)));
  const specialAttribute=special.attributes.position,specialBytes=Buffer.from(new Uint8Array(bits.buffer).slice());
  district.add(new THREE.Mesh(special));
  let offworld=true,id=0,returned=0;const callbacks=new Map(),retired=new Map();
  const archive=createStaticDormancy({canSuspend:()=>offworld,releaseGpu:g=>{retired.set(g,(retired.get(g)||0)+1);g.dispose();},schedule:f=>(callbacks.set(++id,f),id),cancel:id=>callbacks.delete(id)});
  const one=()=>{const [k,f]=callbacks.entries().next().value;callbacks.delete(k);f();};
  const finish=()=>{for(let count=0;callbacks.size&&count<30000;count++)one();assert.equal(callbacks.size,0,'archive drain bounded');};
  archive.suspend([district],scene);const stale=callbacks.values().next().value;one();
  offworld=false;archive.resume();
  for(const x of witness){assert.equal(x.a.count,x.count);assert.deepEqual(Buffer.from(x.a.array.buffer),x.bytes,'cancelled packing restores all bytes');}
  // A stale timer cannot cancel a newer visit.
  offworld=true;archive.suspend([district],scene);stale();finish();let metrics=archive.stats();
  assert(metrics.attributes>0&&metrics.originalBytes>metrics.archiveBytes,'substantial backing actually compressed');
  assert.equal(specialAttribute.array.byteLength,0);assert.equal(bits.buffer.byteLength,0,'original backing detached');
  for(const [a,original] of exclusions)assert.equal(a.array,original,'excluded backing remains owned');
  assert.equal(retired.get(geometry)<=2,true,'one disposal per geometry per archive generation');
  // Fast return, repeat departure, and stale scheduler all preserve state.
  offworld=false;archive.resume();returned++;assert.equal(archive.stats().originalBytes,0);
  assert.equal(geometry.boundingBox,box);assert.equal(geometry.boundingSphere,sphere);assert.deepEqual(hits(),originalHits);
  assert.deepEqual(Buffer.from(specialAttribute.array.buffer),specialBytes);
  for(const x of witness){assert.equal(x.name==='index'?geometry.index:geometry.attributes[x.name],x.a);assert.equal(x.a.array.constructor,x.type);assert.equal(x.a.normalized,x.normalized);assert.equal(x.a.count,x.count);assert.deepEqual(Buffer.from(x.a.array.buffer),x.bytes);}
  offworld=true;archive.suspend([district],scene);finish();assert.equal(archive.stats().originalBytes,metrics.originalBytes);
  offworld=false;archive.resume();returned++;assert.equal(returned,2);assert.deepEqual(hits(),originalHits);
  for(const x of witness)assert.deepEqual(Buffer.from(x.a.array.buffer),x.bytes);
  // A mesh or backing alias acquired after the plan, while this large
  // attribute is still being incrementally encoded, prevents its retirement.
  const lateRoot=new THREE.Group(), lateOther=new THREE.Group(), lateScene=new THREE.Scene();lateScene.add(lateRoot,lateOther);
  const a1=new THREE.BufferAttribute(new Float32Array(120000).fill(1),3),a2=new THREE.BufferAttribute(new Float32Array(120000).fill(2),3);
  const late1=markStaticGeometry(new THREE.BufferGeometry().setAttribute('position',a1)),late2=markStaticGeometry(new THREE.BufferGeometry().setAttribute('position',a2));
  lateRoot.add(new THREE.Mesh(late1),new THREE.Mesh(late2));
  let lateId=0;const pending=new Map(),lateArchive=createStaticDormancy({canSuspend:()=>offworld,releaseGpu:g=>g.dispose(),schedule:f=>(pending.set(++lateId,f),lateId),cancel:k=>pending.delete(k)});
  offworld=true;lateArchive.suspend([lateRoot],lateScene);
  const [k,f]=pending.entries().next().value;pending.delete(k);f(); // plan + initial blocks, never complete 480 KB attr in one task
  lateOther.add(new THREE.Mesh(late1),new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',a2)));
  for(let count=0;pending.size&&count<10000;count++){const [k,f]=pending.entries().next().value;pending.delete(k);f();}
  assert.equal(pending.size,0);assert.equal(lateArchive.stats().attributes,0);assert.equal(a1.array.byteLength,480000);assert.equal(a2.array.byteLength,480000);
  offworld=false;lateArchive.resume();
  // A marked attribute explicitly updated during packing must not archive
  // the earlier version, even when it retains the same backing object.
  lateOther.clear();offworld=true;lateArchive.suspend([lateRoot],lateScene);
  {const [k,f]=pending.entries().next().value;pending.delete(k);f();}
  a1.array[0]=12;a1.needsUpdate=true;
  for(let count=0;pending.size&&count<10000;count++){const [k,f]=pending.entries().next().value;pending.delete(k);f();}
  assert.equal(a1.array.byteLength,480000);assert.equal(a1.array[0],12);
  // The other attribute has been fully archived. A replacement by a newer
  // owner while its asynchronous decode is in progress is not overwritten.
  assert.equal(a2.array.byteLength,0);offworld=false;
  const newest=lateArchive.resumeAsync();
  {const [k,f]=pending.entries().next().value;pending.delete(k);f();}
  const replacement=new Float32Array(120000).fill(9);a2.array=replacement;a2.needsUpdate=true;
  for(let count=0;pending.size&&count<10000;count++){const [k,f]=pending.entries().next().value;pending.delete(k);f();}
  assert.equal(await newest,true);assert.equal(a2.array,replacement);assert.equal(a2.array[500],9);
  // The normal flight path restores in bounded asynchronous blocks;
  // synchronous recovery can supersede a partially decoded return.
  offworld=true;archive.suspend([district],scene);finish();
  const interrupted=archive.resumeAsync();assert(interrupted instanceof Promise);one();
  offworld=false;archive.resume();assert.equal(await interrupted,false);
  for(const x of witness)assert.deepEqual(Buffer.from(x.a.array.buffer),x.bytes);
  offworld=true;archive.suspend([district],scene);finish();
  const asynchronous=archive.resumeAsync();finish();assert.equal(await asynchronous,true);
  assert.equal(archive.stats().attributes,0);assert.equal(archive.active,false);
  for(const x of witness)assert.deepEqual(Buffer.from(x.a.array.buffer),x.bytes);
  assert.deepEqual(hits(),originalHits);
  // Older browsers keep normal scene buffers, without starting an archive.
  const transfer=ArrayBuffer.prototype.transfer;ArrayBuffer.prototype.transfer=undefined;
  offworld=true;archive.suspend([district],scene);assert.equal(callbacks.size,0);assert.equal(archive.active,false);
  ArrayBuffer.prototype.transfer=transfer;
  // Exercise the real default task queue (rather than simulated callbacks),
  // including cancelling a posted message before a synchronous return and
  // the portable no-MessageChannel timer fallback.
  const channelRoot=new THREE.Group(),channelScene=new THREE.Scene();channelScene.add(channelRoot);
  const channelAttr=new THREE.BufferAttribute(new Float32Array(300000).fill(2.5),3);
  channelRoot.add(new THREE.Mesh(markStaticGeometry(new THREE.BufferGeometry().setAttribute('position',channelAttr))));
  const channelBytes=Buffer.from(new Uint8Array(channelAttr.array.buffer).slice());
  const actual=createStaticDormancy({canSuspend:()=>offworld,releaseGpu:g=>g.dispose()});
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const leave=async()=>{offworld=true;actual.suspend([channelRoot],channelScene);
    for(let i=0;i<500&&actual.stats().pending;i++)await sleep(10);
    assert.equal(actual.stats().pending,false);assert.equal(channelAttr.array.byteLength,0);offworld=false;};
  await leave();const posted=actual.resumeAsync();actual.resume();assert.equal(await posted,false);
  await sleep(10);assert.deepEqual(Buffer.from(channelAttr.array.buffer),channelBytes);assert.equal(actual.active,false);
  await leave();assert.equal(await actual.resumeAsync(),true);assert.deepEqual(Buffer.from(channelAttr.array.buffer),channelBytes);
  const priorChannel=globalThis.MessageChannel;
  try { globalThis.MessageChannel=undefined;await leave();assert.equal(await actual.resumeAsync(),true);
    assert.deepEqual(Buffer.from(channelAttr.array.buffer),channelBytes);assert.equal(actual.active,false); }
  finally { globalThis.MessageChannel=priorChannel; }
  console.log('PASS static dormancy: exact bit patterns/bounds/rays, shared/dynamic refusal, cancellation, task channel/fallback and repeated restoration');
}
