// js/gpu.js frees what cannot be seen, once: no work or garbage for things that stay out of sight.
import assert from 'node:assert/strict';
import '../tools/build-hull-plans.mjs'; // resolves 'three' and supplies the browser globals core.js reads
const { THREE } = await import('../js/core.js'), { sweepGpu, retireGpuResource } = await import('../js/gpu.js');
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
const frees = new Map(), sweep = (times = 1) => { for (let i = 0; i < times; i++) sweepGpu(scene, cam, 1); };
// What the renderer does: listen for dispose on upload, stop listening once freed.
const upload = r => { const f = () => { r.removeEventListener('dispose', f); frees.set(r, (frees.get(r) || 0) + 1); }; r.addEventListener('dispose', f); };
const disposed = new Map(), watch = r => { const own = r.dispose; r.dispose = function () { disposed.set(r, (disposed.get(r) || 0) + 1); own.call(this); }; return r; };
const mesh = () => { const m = new THREE.Mesh(watch(new THREE.BoxGeometry()), new THREE.MeshBasicMaterial({ map: watch(new THREE.Texture()) })); scene.add(m); return m; };
const both = m => [m.geometry, m.material.map];

const a = mesh(); sweep(); both(a).forEach(upload); sweep(4);
for (const r of both(a)) assert.equal(frees.get(r), undefined, 'something in view is kept');
a.visible = false; sweep(3);
for (const r of both(a)) assert.equal(frees.get(r), 1, 'something hidden is freed');
sweep(20);
for (const r of both(a)) assert.equal(disposed.get(r), 1, 'and is then left alone while it stays hidden');

both(a).forEach(upload); sweep(3); // drawn between two sweeps, then hidden again
for (const r of both(a)) assert.equal(frees.get(r), 2, 'an upload the sweep never saw is still freed');
a.visible = true; sweep(); both(a).forEach(upload); sweep(5);
for (const r of both(a)) assert.equal(frees.get(r), 2, 'back in view, it is kept');

const b = mesh(); sweep(); both(b).forEach(upload); b.removeFromParent(); sweep(3);
for (const r of both(b)) assert.equal(frees.get(r), 1, 'something taken out of the scene is freed');
const c = mesh(); sweep(); upload(c.geometry); c.removeFromParent(); retireGpuResource(c.geometry); sweep(4);
assert.equal(disposed.get(c.geometry), 1, 'a retired resource is not freed twice');
console.log('gpu sweep: ok');
