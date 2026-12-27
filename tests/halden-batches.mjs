// Compare the original triangle stream with the submitted street batches.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t,k) => k in t ? t[k] : k === 'measureText' ? () => ({ width:10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop:noop }) : k === 'getImageData' ? () => ({ data:new Uint8ClampedArray(4) }) : noop, set: (t,k,v) => (t[k]=v,true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) };
const {Kit} = await import('../js/core.js');
const {buildDistrict,DISTRICTS} = await import('../js/districts.js');
const raw = new Map(), build = Kit.prototype.build;
Kit.prototype.build = function(opts) {
  const root = build.call(this,opts);
  root.traverse(m => { if (m.isMesh) raw.set(m, m.geometry.clone()); });
  return root;
};
const pl = buildDistrict(DISTRICTS.find(d=>d.id==='halden'),{surfaceRoads:true});
Kit.prototype.build = build;
const size = g => Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength||0);
let bytes = 0, before = 0, indexed = 0;
pl.group.traverse(m => {
  if (!m.isMesh) return;
  const g=m.geometry, ref=raw.get(m);
  bytes+=size(g); before+=size(ref||g);
  if (!ref || !g.index) return;
  indexed++;
  const expanded=g.toNonIndexed();
  for (const [k,a] of Object.entries(ref.attributes)) {
    if (k==='normal' && m.material.isMeshBasicMaterial) continue;
    assert.deepEqual(expanded.attributes[k].array,a.array);
    assert.equal(expanded.attributes[k].normalized,a.normalized);
  }
});
assert.ok(indexed>0 && bytes<before);
console.log({before,bytes,indexed,boxes:pl.boxes.length,nodes:pl.nodes.length});
