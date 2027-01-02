// Exact former tram geometry, actual local frame and deterministic shared batch.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.addEventListener = noop;
import {createHash} from 'node:crypto';
const {THREE}=await import('../js/core.js'),{sevenKit}=await import('../js/chandra-seven-scene.js'),{STREET}=await import('../js/chandra-seven-data.js'),{dressSevenbridgeTram}=await import('../js/chandra-seven-tram-art.js');
const T={ivory:0xe9dfca,persimmon:0xc87a50,ink:0x44617f,jade:0x3f7d72,bronze:0x8a6a45,dark:0x2c3036,plum:0x6e5673,lampW:0xffe2b8};
const original=(F,T)=>{F.box(2, .5, -9.4, 24, 3.5, 2.8, T.persimmon, true); F.box(2, .9, -7.95, 23, .3, .1, T.ivory); for (let i = 0; i < 8; i++) F.glow(-7.6 + i * 2.8, 2, -7.96, 2, 1.4, .08, T.lampW, 1.3); F.box(2, 4, -9.4, 24.4, .4, 3.1, T.plum);};
function inspect(fn){
 const boxes=[],Z=sevenKit(boxes),F=Z.frame(-39.6,-180,STREET,1);fn(F,T);
 const g=Z.K.build({cast:false}),bound=new THREE.Box3().setFromObject(g),hash=createHash('sha256');let tris=0,bytes=0,draws=0;
 g.traverse(o=>{if(!o.isMesh)return;draws++;for(const a of Object.values(o.geometry.attributes)){assert.ok(a.array.every(Number.isFinite));bytes+=a.array.byteLength;}const a=o.geometry.attributes.position;tris+=(o.geometry.index?.count??a.count)/3;hash.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));});
 let disposed=0;g.traverse(o=>{if(o.geometry){o.geometry.addEventListener('dispose',()=>disposed++);o.geometry.dispose();}});assert.equal(disposed,draws);
 return {boxes,bounds:[...bound.min.toArray(),...bound.max.toArray()],tris,bytes,draws,hash:hash.digest('hex'),nextR:Z.R(),greens:Z.greens.length};
}
const before=inspect(original),after=inspect(dressSevenbridgeTram);console.log(JSON.stringify({before,after}));
assert.deepEqual(after.boxes,before.boxes);assert.deepEqual(after.bounds,before.bounds);assert.equal(after.draws,2);assert.equal(after.draws,before.draws);assert.equal(after.nextR,before.nextR);assert.equal(after.greens,before.greens);assert.notEqual(after.hash,before.hash);assert.deepEqual(after,inspect(dressSevenbridgeTram));assert.ok(after.tris>before.tris&&after.tris<=before.tris+1000);assert.ok(after.bytes<=before.bytes+108000);
console.log('Tram exact old solids, bounds, regional seeded layout and shared batch disposal PASS');
