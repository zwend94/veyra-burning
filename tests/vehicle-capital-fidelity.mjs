// Owned-corvette cosmetic variants: actual native builder, no changes to
// ordinary capital travel, collision, gameplay or existing packed colors.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
const root=new URL('../js/',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(new URL('vendor/three/build/three.module.min.js',root).href)},shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {THREE,G}=await import('../js/core.js'),{buildCapital}=await import('../js/capitals.js');
const base={ownedSentinel:30652,ownedWayfarer:32812,ownedBastion:33172};
for(const [id,original] of Object.entries(base)){
 const variants=[0,1,2].map(q=>{G.quality=q;const m=buildCapital(id),bounds=new THREE.Box3(),hash=createHash('sha256');let draws=0,bytes=0,tris=0;
  for(const group of [m.fore,m.aft]){bounds.union(new THREE.Box3().setFromObject(group));group.traverse(o=>{
   if(!o.geometry)return;draws++;const g=o.geometry;tris+=(g.index?.count||g.attributes.position.count)/3;
   assert.ok(g.attributes.color.array instanceof Uint16Array,'original packed color path retained');
   assert.ok(g.attributes.color.normalized||g.attributes.color.isFloat16BufferAttribute,'color normalization or boosted half float retained');
   hash.update(Buffer.from(g.attributes.position.array.buffer,g.attributes.position.array.byteOffset,g.attributes.position.array.byteLength));
   for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;if(g.index)bytes+=g.index.array.byteLength;
  });}
  assert.equal(draws,4,'unchanged model batch count');assert.ok(bytes<8*1024*1024);assert.ok(tris<=original+1000);
  return {tris,bytes,draws,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},r:m.r,boxes:m.boxes,dock:m.dock,subs:m.subs,length:m.length,hash:hash.digest('hex')};});
 const [low,med,high]=variants;assert.equal(low.tris,original,'exact original Low triangle count');assert.ok(low.tris<med.tris&&med.tris<high.tris);assert.equal(new Set(variants.map(v=>v.hash)).size,3);
 for(const p of ['bounds','r','boxes','dock','subs','length']){assert.deepEqual(med[p],low[p],id+' '+p+' unchanged');assert.deepEqual(high[p],low[p],id+' '+p+' unchanged');}
 console.log(id,variants.map(({tris,bytes,draws})=>({tris,bytes,draws})), 'exact collision/dock/bounds preserved');
}
console.log('PASS: native default quality, three original owned corvettes, packed-color batches, bounded cosmetic tiers, exact original physical contract.');
